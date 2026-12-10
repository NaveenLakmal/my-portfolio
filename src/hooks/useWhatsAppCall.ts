import { useCallback, useEffect, useRef, useState } from 'react';
import { io, type Socket } from 'socket.io-client';
import {
  VoiceCallAudioEngine,
  type AudioOutputDevice,
} from '../audio/voiceCallAudioEngine';
import {
  fetchPortfolioCallToken,
  getVoiceBackendBaseUrl,
  initPortfolioSession,
} from '../services/portfolioChatApi';

export type WhatsAppCallState =
  | 'idle'
  | 'requesting_mic'
  | 'initializing'
  | 'calling'
  | 'ringing'
  | 'connecting'
  | 'connected'
  | 'reconnecting'
  | 'ending'
  | 'ended'
  | 'failed';

interface ServerCallStatusPayload {
  callId?: string;
  state: WhatsAppCallState;
  reason?: string;
  error?: string;
  muted?: boolean;
  connectedAt?: string;
}

interface CallAckResponse {
  ok: boolean;
  callId?: string;
  state?: WhatsAppCallState;
  muted?: boolean;
  code?: string;
  error?: string;
}

const ACTIVE_STATES = new Set<WhatsAppCallState>([
  'requesting_mic',
  'initializing',
  'calling',
  'ringing',
  'connecting',
  'connected',
  'reconnecting',
  'ending',
]);

export function useWhatsAppCall() {
  const [callState, setCallState] = useState<WhatsAppCallState>('idle');
  const [isCallScreenOpen, setIsCallScreenOpen] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [isSpeakerMuted, setIsSpeakerMuted] = useState(false);
  const [durationSeconds, setDurationSeconds] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [endReason, setEndReason] = useState<string | null>(null);
  const [micLevel, setMicLevel] = useState(0);
  const [remoteLevel, setRemoteLevel] = useState(0);
  const [supportsSinkSelection, setSupportsSinkSelection] = useState(false);
  const [outputDevices, setOutputDevices] = useState<AudioOutputDevice[]>([]);
  const [selectedOutputDeviceId, setSelectedOutputDeviceId] = useState('');

  const callStateRef = useRef<WhatsAppCallState>('idle');
  const isMutedRef = useRef(false);
  const socketRef = useRef<Socket | null>(null);
  const audioEngineRef = useRef<VoiceCallAudioEngine | null>(null);
  const durationTimerRef = useRef<number | null>(null);
  const autoCloseTimerRef = useRef<number | null>(null);
  const hangupFallbackTimerRef = useRef<number | null>(null);
  const callSessionTokenRef = useRef(0);

  const updateState = useCallback((next: WhatsAppCallState) => {
    callStateRef.current = next;
    setCallState(next);
  }, []);

  const stopDurationTimer = useCallback(() => {
    if (durationTimerRef.current !== null) {
      window.clearInterval(durationTimerRef.current);
      durationTimerRef.current = null;
    }
  }, []);

  const clearScheduledTimers = useCallback(() => {
    stopDurationTimer();
    if (autoCloseTimerRef.current !== null) {
      window.clearTimeout(autoCloseTimerRef.current);
      autoCloseTimerRef.current = null;
    }
    if (hangupFallbackTimerRef.current !== null) {
      window.clearTimeout(hangupFallbackTimerRef.current);
      hangupFallbackTimerRef.current = null;
    }
  }, [stopDurationTimer]);

  const startDurationTimer = useCallback(
    (connectedAtIso?: string) => {
      stopDurationTimer();
      const parsedStart = connectedAtIso ? Date.parse(connectedAtIso) : NaN;
      const anchorMs = Number.isFinite(parsedStart) ? parsedStart : Date.now();

      const updateElapsed = () => {
        const elapsed = Math.max(0, Math.floor((Date.now() - anchorMs) / 1000));
        setDurationSeconds(elapsed);
      };

      updateElapsed();
      durationTimerRef.current = window.setInterval(updateElapsed, 1000);
    },
    [stopDurationTimer],
  );

  const cleanupMediaAndSocket = useCallback(async () => {
    clearScheduledTimers();

    const sock = socketRef.current;
    socketRef.current = null;
    if (sock) {
      sock.removeAllListeners();
      sock.disconnect();
    }

    const engine = audioEngineRef.current;
    audioEngineRef.current = null;
    if (engine) {
      await engine.dispose();
    }

    setMicLevel(0);
    setRemoteLevel(0);
  }, [clearScheduledTimers]);

  const scheduleAutoClose = useCallback(() => {
    if (autoCloseTimerRef.current !== null) {
      window.clearTimeout(autoCloseTimerRef.current);
    }
    autoCloseTimerRef.current = window.setTimeout(() => {
      autoCloseTimerRef.current = null;
      if (callStateRef.current === 'ended') {
        updateState('idle');
        setIsCallScreenOpen(false);
        setDurationSeconds(0);
        setEndReason(null);
        setError(null);
      }
    }, 1800);
  }, [updateState]);

  const finishTerminalState = useCallback(
    async (
      terminalState: 'ended' | 'failed',
      opts: { reason?: string; error?: string; autoDismiss?: boolean } = {},
    ) => {
      await cleanupMediaAndSocket();
      updateState(terminalState);
      setEndReason(opts.reason ?? null);
      if (opts.error) {
        setError(opts.error);
      }
      if (terminalState === 'ended' && opts.autoDismiss !== false) {
        scheduleAutoClose();
      }
    },
    [cleanupMediaAndSocket, scheduleAutoClose, updateState],
  );

  const connectCallingSocket = useCallback(
    async (sessionToken: number): Promise<void> => {
      const baseUrl = getVoiceBackendBaseUrl();

      const openSocket = (callToken?: string | null) =>
        io(`${baseUrl}/calling`, {
          withCredentials: true,
          ...(callToken ? { auth: { callToken } } : {}),
          transports: ['websocket', 'polling'],
          reconnection: false,
        });

      const attachListeners = (sock: Socket, allowCookieRetry: boolean) => {
        sock.on('connect', () => {
          if (callSessionTokenRef.current !== sessionToken) {
            sock.disconnect();
            return;
          }
          updateState('initializing');
          sock.emit('call:start', {}, (ack?: CallAckResponse) => {
            if (callSessionTokenRef.current !== sessionToken) return;
            if (ack && !ack.ok) {
              void finishTerminalState('failed', {
                reason: ack.code?.toLowerCase() ?? 'failed',
                error: ack.error ?? 'Unable to start WhatsApp call.',
              });
            }
          });
        });

        sock.on('connect_error', async () => {
          if (callSessionTokenRef.current !== sessionToken) return;
          sock.removeAllListeners();
          sock.disconnect();

          if (allowCookieRetry) {
            try {
              await initPortfolioSession();
              const callToken = await fetchPortfolioCallToken();
              if (callSessionTokenRef.current !== sessionToken) return;
              const retrySock = openSocket(callToken);
              socketRef.current = retrySock;
              attachListeners(retrySock, false);
              return;
            } catch {
              // Fall through to terminal failure.
            }
          }

          void finishTerminalState('failed', {
            reason: 'socket_auth_error',
            error: 'Unable to connect to the calling service. Please try again.',
          });
        });

        sock.on('auth-error', (payload?: { message?: string }) => {
          if (callSessionTokenRef.current !== sessionToken) return;
          void finishTerminalState('failed', {
            reason: 'unauthorized',
            error: payload?.message ?? 'Session expired. Please retry.',
          });
        });

        sock.on('call:status', (payload: ServerCallStatusPayload) => {
          if (callSessionTokenRef.current !== sessionToken || !payload?.state) {
            return;
          }

          if (typeof payload.muted === 'boolean') {
            isMutedRef.current = payload.muted;
            setIsMuted(payload.muted);
            audioEngineRef.current?.setMicMuted(payload.muted);
          }

          if (payload.state === 'connected') {
            void audioEngineRef.current?.resume();
            updateState('connected');
            startDurationTimer(payload.connectedAt);
            return;
          }

          if (payload.state === 'connecting') {
            void audioEngineRef.current?.resume();
          }

          if (payload.state === 'ended') {
            void finishTerminalState('ended', {
              reason: payload.reason ?? 'ended',
              error: payload.error,
              autoDismiss: !payload.error,
            });
            return;
          }

          if (payload.state === 'failed') {
            void finishTerminalState('failed', {
              reason: payload.reason ?? 'failed',
              error: payload.error ?? 'Call failed.',
            });
            return;
          }

          updateState(payload.state);
        });

        sock.on('call:audio-in', (chunk: unknown) => {
          if (callSessionTokenRef.current !== sessionToken) return;
          audioEngineRef.current?.pushRemoteAudio(chunk);
        });

        sock.on('disconnect', () => {
          if (callSessionTokenRef.current !== sessionToken) return;
          const current = callStateRef.current;
          if (current === 'ending') {
            void finishTerminalState('ended', { reason: 'hangup' });
          } else if (ACTIVE_STATES.has(current)) {
            void finishTerminalState('failed', {
              reason: 'socket_disconnected',
              error: 'Connection to the calling server was lost.',
            });
          }
        });
      };

      const sock = openSocket();
      socketRef.current = sock;
      attachListeners(sock, true);
    },
    [finishTerminalState, startDurationTimer, updateState],
  );

  const startCall = useCallback(async () => {
    if (ACTIVE_STATES.has(callStateRef.current)) {
      return;
    }

    // Clear any lingering previous session synchronously so AudioContext creation
    // remains inside the user's click gesture for strict browser autoplay policies.
    clearScheduledTimers();
    if (socketRef.current) {
      socketRef.current.removeAllListeners();
      socketRef.current.disconnect();
      socketRef.current = null;
    }
    if (audioEngineRef.current) {
      const staleEngine = audioEngineRef.current;
      audioEngineRef.current = null;
      void staleEngine.dispose();
    }

    const sessionToken = ++callSessionTokenRef.current;
    isMutedRef.current = false;
    setIsMuted(false);
    setIsSpeakerMuted(false);
    setDurationSeconds(0);
    setError(null);
    setEndReason(null);
    setIsCallScreenOpen(true);
    updateState('requesting_mic');

    const audioEngine = new VoiceCallAudioEngine();
    audioEngineRef.current = audioEngine;

    try {
      const audioInfo = await audioEngine.initialize({
        onCaptureFrame: (buffer) => {
          if (callSessionTokenRef.current !== sessionToken) return;
          if (callStateRef.current !== 'connected' || isMutedRef.current) {
            return;
          }
          socketRef.current?.emit('call:audio-out', buffer);
        },
        onMicLevel: (level) => {
          if (callSessionTokenRef.current === sessionToken) {
            setMicLevel(level);
          }
        },
        onRemoteLevel: (level) => {
          if (callSessionTokenRef.current === sessionToken) {
            setRemoteLevel(level);
          }
        },
        onAudioError: (msg) => {
          if (callSessionTokenRef.current !== sessionToken) return;
          socketRef.current?.emit('call:hangup');
          void finishTerminalState('failed', {
            reason: 'audio_error',
            error: msg,
          });
        },
      });

      if (callSessionTokenRef.current !== sessionToken) {
        await audioEngine.dispose();
        return;
      }

      setSupportsSinkSelection(audioInfo.supportsSinkSelection);
      setOutputDevices(audioInfo.outputDevices);
      setSelectedOutputDeviceId(audioInfo.outputDevices[0]?.deviceId ?? '');
    } catch (err) {
      if (callSessionTokenRef.current !== sessionToken) return;
      await finishTerminalState('failed', {
        reason: 'mic_error',
        error:
          err instanceof Error
            ? err.message
            : 'Unable to access microphone.',
      });
      return;
    }

    try {
      updateState('initializing');
      await initPortfolioSession();
      if (callSessionTokenRef.current !== sessionToken) {
        await cleanupMediaAndSocket();
        return;
      }
      await connectCallingSocket(sessionToken);
    } catch (err) {
      if (callSessionTokenRef.current !== sessionToken) return;
      await finishTerminalState('failed', {
        reason: 'session_error',
        error:
          err instanceof Error
            ? err.message
            : 'Unable to initialize calling session.',
      });
    }
  }, [
    cleanupMediaAndSocket,
    connectCallingSocket,
    finishTerminalState,
    updateState,
  ]);

  const toggleMute = useCallback(() => {
    if (!ACTIVE_STATES.has(callStateRef.current)) return;
    const nextMuted = !isMutedRef.current;
    isMutedRef.current = nextMuted;
    setIsMuted(nextMuted);
    audioEngineRef.current?.setMicMuted(nextMuted);
    socketRef.current?.emit('call:mute', { muted: nextMuted });
  }, []);

  const toggleSpeaker = useCallback(() => {
    setIsSpeakerMuted((prev) => {
      const next = !prev;
      audioEngineRef.current?.setSpeakerMuted(next);
      return next;
    });
  }, []);

  const selectOutputDevice = useCallback(async (deviceId: string) => {
    setSelectedOutputDeviceId(deviceId);
    try {
      await audioEngineRef.current?.setOutputDevice(deviceId);
    } catch {
      // Ignore device switch failures on unsupported sinks.
    }
  }, []);

  const hangup = useCallback(() => {
    const current = callStateRef.current;
    if (current === 'idle' || current === 'ended' || current === 'failed') {
      updateState('idle');
      setIsCallScreenOpen(false);
      return;
    }

    const sessionToken = callSessionTokenRef.current;
    updateState('ending');
    stopDurationTimer();
    audioEngineRef.current?.setMicMuted(true);

    if (socketRef.current?.connected) {
      socketRef.current.emit('call:hangup');
      if (hangupFallbackTimerRef.current !== null) {
        window.clearTimeout(hangupFallbackTimerRef.current);
      }
      hangupFallbackTimerRef.current = window.setTimeout(() => {
        if (
          callSessionTokenRef.current === sessionToken &&
          callStateRef.current === 'ending'
        ) {
          void finishTerminalState('ended', { reason: 'hangup' });
        }
      }, 1500);
    } else {
      void finishTerminalState('ended', { reason: 'hangup' });
    }
  }, [finishTerminalState, stopDurationTimer, updateState]);

  const dismissCallScreen = useCallback(() => {
    if (ACTIVE_STATES.has(callStateRef.current)) {
      hangup();
      return;
    }
    callSessionTokenRef.current += 1;
    void cleanupMediaAndSocket();
    updateState('idle');
    setIsCallScreenOpen(false);
    setDurationSeconds(0);
    setError(null);
    setEndReason(null);
  }, [cleanupMediaAndSocket, hangup, updateState]);

  useEffect(() => {
    return () => {
      callSessionTokenRef.current += 1;
      if (socketRef.current?.connected && ACTIVE_STATES.has(callStateRef.current)) {
        socketRef.current.emit('call:hangup');
      }
      void cleanupMediaAndSocket();
    };
  }, [cleanupMediaAndSocket]);

  return {
    callState,
    isCallScreenOpen,
    isMuted,
    isSpeakerMuted,
    durationSeconds,
    error,
    endReason,
    micLevel,
    remoteLevel,
    supportsSinkSelection,
    outputDevices,
    selectedOutputDeviceId,
    startCall,
    toggleMute,
    toggleSpeaker,
    selectOutputDevice,
    hangup,
    dismissCallScreen,
  };
}
