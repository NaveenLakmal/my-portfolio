import {
  mapMicrophoneErrorMessage,
  normalizeBinaryPcmToArrayBuffer,
} from './pcmWorkletUtils';

export interface AudioOutputDevice {
  deviceId: string;
  label: string;
}

export interface VoiceCallAudioCallbacks {
  onCaptureFrame: (buffer: ArrayBuffer) => void;
  onMicLevel?: (level: number) => void;
  onRemoteLevel?: (level: number) => void;
  onAudioError?: (message: string) => void;
}

type AudioContextWithSinkId = AudioContext & {
  setSinkId?: (sinkId: string) => Promise<void>;
  sinkId?: string;
};

function resolveWorkletUrl(relativePath: string): string {
  const base = import.meta.env.BASE_URL || '/';
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${relativePath.replace(/^\/+/, '')}`;
}

export class VoiceCallAudioEngine {
  private audioContext: AudioContextWithSinkId | null = null;
  private mediaStream: MediaStream | null = null;
  private sourceNode: MediaStreamAudioSourceNode | null = null;
  private captureNode: AudioWorkletNode | null = null;
  private silentGainNode: GainNode | null = null;
  private playbackNode: AudioWorkletNode | null = null;
  private outputGainNode: GainNode | null = null;
  private micTrackEndedHandler: (() => void) | null = null;
  private disposed = false;

  async initialize(callbacks: VoiceCallAudioCallbacks): Promise<{
    supportsSinkSelection: boolean;
    outputDevices: AudioOutputDevice[];
  }> {
    this.disposed = false;

    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      throw new Error(
        typeof window !== 'undefined' && !window.isSecureContext
          ? 'Microphone access requires HTTPS or localhost.'
          : 'Browser microphone capture is not supported.',
      );
    }

    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx || typeof AudioWorkletNode === 'undefined') {
      throw new Error('Web Audio AudioWorklet is not supported in this browser.');
    }

    // Create & resume AudioContext immediately inside click flow to satisfy autoplay policies.
    const ctx = new AudioCtx({
      latencyHint: 'interactive',
    }) as AudioContextWithSinkId;
    this.audioContext = ctx;

    try {
      if (ctx.state === 'suspended') {
        await ctx.resume();
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
          channelCount: { ideal: 1 },
        },
        video: false,
      });

      if (this.disposed) {
        stream.getTracks().forEach((t) => t.stop());
        throw new Error('Call cancelled before audio initialization completed.');
      }

      this.mediaStream = stream;

      const micTrack = stream.getAudioTracks()[0];
      if (micTrack) {
        this.micTrackEndedHandler = () => {
          callbacks.onAudioError?.('Microphone was disconnected during the call.');
        };
        micTrack.addEventListener('ended', this.micTrackEndedHandler);
      }

      await Promise.all([
        ctx.audioWorklet.addModule(
          resolveWorkletUrl('worklets/pcm-capture-processor.js'),
        ),
        ctx.audioWorklet.addModule(
          resolveWorkletUrl('worklets/pcm-playback-processor.js'),
        ),
      ]);

      if (this.disposed) {
        throw new Error('Call cancelled before audio worklets attached.');
      }

      const source = ctx.createMediaStreamSource(stream);
      const capture = new AudioWorkletNode(ctx, 'pcm-capture-processor', {
        numberOfInputs: 1,
        numberOfOutputs: 1,
        channelCountMode: 'explicit',
        channelCount: 1,
      });
      const silentGain = ctx.createGain();
      silentGain.gain.value = 0;

      const playback = new AudioWorkletNode(ctx, 'pcm-playback-processor', {
        numberOfInputs: 0,
        numberOfOutputs: 1,
        outputChannelCount: [1],
      });
      const outputGain = ctx.createGain();
      outputGain.gain.value = 1;

      capture.port.onmessage = (event: MessageEvent) => {
        const msg = event.data as {
          type?: string;
          buffer?: ArrayBuffer;
          level?: number;
        };
        if (!msg) return;
        if (msg.type === 'audio' && msg.buffer instanceof ArrayBuffer) {
          callbacks.onCaptureFrame(msg.buffer);
        } else if (msg.type === 'level' && typeof msg.level === 'number') {
          callbacks.onMicLevel?.(msg.level);
        }
      };

      playback.port.onmessage = (event: MessageEvent) => {
        const msg = event.data as { type?: string; level?: number };
        if (msg?.type === 'level' && typeof msg.level === 'number') {
          callbacks.onRemoteLevel?.(msg.level);
        }
      };

      // Route mic -> capture worklet -> 0-gain sink (keeps AudioWorklet graph active without echo)
      source.connect(capture);
      capture.connect(silentGain);
      silentGain.connect(ctx.destination);

      // Route playback worklet -> output gain -> speakers
      playback.connect(outputGain);
      outputGain.connect(ctx.destination);

      this.sourceNode = source;
      this.captureNode = capture;
      this.silentGainNode = silentGain;
      this.playbackNode = playback;
      this.outputGainNode = outputGain;

      const supportsSinkSelection = typeof ctx.setSinkId === 'function';
      const outputDevices = supportsSinkSelection
        ? await this.enumerateOutputDevices()
        : [];

      return { supportsSinkSelection, outputDevices };
    } catch (err) {
      await this.dispose();
      throw new Error(mapMicrophoneErrorMessage(err));
    }
  }

  pushRemoteAudio(payload: unknown): void {
    if (this.disposed || !this.playbackNode) return;
    const buffer = normalizeBinaryPcmToArrayBuffer(payload);
    if (!buffer) return;
    this.playbackNode.port.postMessage({ type: 'audio', buffer }, [buffer]);
  }

  flushRemoteAudio(): void {
    this.playbackNode?.port.postMessage({ type: 'flush' });
  }

  async resume(): Promise<void> {
    if (this.disposed || !this.audioContext) return;
    if (this.audioContext.state === 'suspended') {
      await this.audioContext.resume().catch(() => undefined);
    }
  }

  setMicMuted(muted: boolean): void {
    if (this.mediaStream) {
      for (const track of this.mediaStream.getAudioTracks()) {
        track.enabled = !muted;
      }
    }
    this.captureNode?.port.postMessage({ type: 'mute', muted });
  }

  setSpeakerMuted(muted: boolean): void {
    if (!this.outputGainNode || !this.audioContext) return;
    this.outputGainNode.gain.setTargetAtTime(
      muted ? 0 : 1,
      this.audioContext.currentTime,
      0.015,
    );
  }

  async setOutputDevice(deviceId: string): Promise<void> {
    if (
      !this.audioContext ||
      typeof this.audioContext.setSinkId !== 'function'
    ) {
      return;
    }
    await this.audioContext.setSinkId(deviceId);
  }

  private async enumerateOutputDevices(): Promise<AudioOutputDevice[]> {
    if (
      typeof navigator === 'undefined' ||
      !navigator.mediaDevices?.enumerateDevices
    ) {
      return [];
    }
    try {
      const devices = await navigator.mediaDevices.enumerateDevices();
      return devices
        .filter((d) => d.kind === 'audiooutput' && d.deviceId)
        .map((d, index) => ({
          deviceId: d.deviceId,
          label: d.label || `Speaker ${index + 1}`,
        }));
    } catch {
      return [];
    }
  }

  async dispose(): Promise<void> {
    this.disposed = true;

    if (this.mediaStream) {
      for (const track of this.mediaStream.getAudioTracks()) {
        if (this.micTrackEndedHandler) {
          track.removeEventListener('ended', this.micTrackEndedHandler);
        }
        try {
          track.stop();
        } catch {
          // Ignore track stop errors during cleanup.
        }
      }
      this.mediaStream = null;
    }
    this.micTrackEndedHandler = null;

    try {
      this.captureNode?.port.postMessage({ type: 'reset' });
      this.playbackNode?.port.postMessage({ type: 'flush' });
    } catch {
      // Ignore postMessage errors if AudioWorklet already closed.
    }

    if (this.captureNode) {
      this.captureNode.port.onmessage = null;
      try {
        this.captureNode.disconnect();
      } catch {}
      this.captureNode = null;
    }

    if (this.playbackNode) {
      this.playbackNode.port.onmessage = null;
      try {
        this.playbackNode.disconnect();
      } catch {}
      this.playbackNode = null;
    }

    try {
      this.sourceNode?.disconnect();
    } catch {}
    this.sourceNode = null;

    try {
      this.silentGainNode?.disconnect();
    } catch {}
    this.silentGainNode = null;

    try {
      this.outputGainNode?.disconnect();
    } catch {}
    this.outputGainNode = null;

    if (this.audioContext) {
      const ctx = this.audioContext;
      this.audioContext = null;
      if (ctx.state !== 'closed') {
        await ctx.close().catch(() => undefined);
      }
    }
  }
}
