/**
 * AudioWorkletProcessor that captures microphone input at the browser
 * AudioContext sampleRate, downmixes to mono, applies a lightweight low-pass
 * anti-aliasing filter when downsampling, resamples continuously to 16 kHz,
 * and emits fixed 320-sample (20 ms) Float32Array frames as transferable
 * ArrayBuffers.
 */
const TARGET_SAMPLE_RATE = 16000;
const FRAME_SAMPLES = 320; // 20 ms @ 16 kHz

class PcmCaptureProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.muted = false;
    this.lastInputSample = 0;
    this.phase = 0;
    this.lpfState = 0;
    this.frameBuffer = new Float32Array(FRAME_SAMPLES);
    this.frameIndex = 0;
    this.levelAccum = 0;
    this.levelSamples = 0;

    this.port.onmessage = (event) => {
      const msg = event.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'mute') {
        this.muted = Boolean(msg.muted);
        if (this.muted) {
          this.frameIndex = 0;
        }
      } else if (msg.type === 'reset') {
        this.lastInputSample = 0;
        this.phase = 0;
        this.lpfState = 0;
        this.frameIndex = 0;
        this.levelAccum = 0;
        this.levelSamples = 0;
      }
    };
  }

  process(inputs) {
    const input = inputs[0];
    if (!input || input.length === 0 || !input[0] || input[0].length === 0) {
      return true;
    }

    const channelCount = input.length;
    const blockLen = input[0].length;

    if (this.muted) {
      this.levelAccum = 0;
      this.levelSamples = 0;
      return true;
    }

    // 1. Downmix to mono
    const mono = new Float32Array(blockLen);
    if (channelCount === 1) {
      mono.set(input[0]);
    } else {
      for (let i = 0; i < blockLen; i++) {
        let sum = 0;
        for (let ch = 0; ch < channelCount; ch++) {
          sum += input[ch][i] || 0;
        }
        mono[i] = sum / channelCount;
      }
    }

    // 2. Apply gentle 1-pole low-pass filter (~7 kHz) before downsampling
    const inRate = sampleRate;
    if (inRate > TARGET_SAMPLE_RATE) {
      const alpha = Math.min(1, (2 * Math.PI * 7000) / (inRate + 2 * Math.PI * 7000));
      let prev = this.lpfState;
      for (let i = 0; i < blockLen; i++) {
        prev = prev + alpha * (mono[i] - prev);
        mono[i] = prev;
      }
      this.lpfState = prev;
    }

    // 3. Stream-resample from browser AudioContext rate to 16 kHz
    const step = inRate / TARGET_SAMPLE_RATE;
    if (inRate === TARGET_SAMPLE_RATE) {
      for (let i = 0; i < blockLen; i++) {
        this.pushSample(mono[i]);
      }
    } else {
      const fullLen = blockLen + 1;
      let pos = 1 + this.phase;
      while (pos < fullLen - 1) {
        const idx = Math.floor(pos);
        const frac = pos - idx;
        const a = idx === 0 ? this.lastInputSample : mono[idx - 1];
        const b = idx < blockLen ? mono[idx] : a;
        this.pushSample(a + (b - a) * frac);
        pos += step;
      }
      this.lastInputSample = mono[blockLen - 1];
      this.phase = pos - fullLen;
    }

    // Emit approximate mic activity level roughly every ~80ms
    this.levelSamples += blockLen;
    if (this.levelSamples >= inRate * 0.08) {
      const rms = Math.sqrt(this.levelAccum / Math.max(1, this.levelSamples));
      this.port.postMessage({ type: 'level', level: Math.min(1, rms * 4) });
      this.levelAccum = 0;
      this.levelSamples = 0;
    } else {
      for (let i = 0; i < blockLen; i++) {
        this.levelAccum += mono[i] * mono[i];
      }
    }

    return true;
  }

  pushSample(sample) {
    const clamped = sample > 1 ? 1 : sample < -1 ? -1 : sample;
    this.frameBuffer[this.frameIndex++] = clamped;
    if (this.frameIndex >= FRAME_SAMPLES) {
      const out = this.frameBuffer;
      this.frameBuffer = new Float32Array(FRAME_SAMPLES);
      this.frameIndex = 0;
      this.port.postMessage({ type: 'audio', buffer: out.buffer }, [out.buffer]);
    }
  }
}

registerProcessor('pcm-capture-processor', PcmCaptureProcessor);
