/**
 * AudioWorkletProcessor for smooth jitter-buffered playback of incoming 16 kHz
 * mono Float32 PCM audio from WhatsApp through the browser's output rate.
 */
const SOURCE_SAMPLE_RATE = 16000;
const RING_CAPACITY = SOURCE_SAMPLE_RATE * 2; // 2 seconds max capacity
const JITTER_PREBUFFER_SAMPLES = Math.round(SOURCE_SAMPLE_RATE * 0.06); // 60 ms pre-buffer
const MAX_QUEUED_SAMPLES = Math.round(SOURCE_SAMPLE_RATE * 0.45); // cap latency <= 450 ms

class PcmPlaybackProcessor extends AudioWorkletProcessor {
  constructor() {
    super();
    this.ring = new Float32Array(RING_CAPACITY);
    this.head = 0;
    this.tail = 0;
    this.count = 0;

    this.buffering = true;
    this.currentSample = 0;
    this.nextSample = 0;
    this.hasStartedInterp = false;
    this.srcFrac = 0;

    this.levelAccum = 0;
    this.levelTicks = 0;

    this.port.onmessage = (event) => {
      const msg = event.data;
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'audio' && msg.buffer instanceof ArrayBuffer) {
        const incoming = new Float32Array(msg.buffer);
        this.enqueueSamples(incoming);
      } else if (msg.type === 'flush') {
        this.resetBuffer();
      }
    };
  }

  resetBuffer() {
    this.head = 0;
    this.tail = 0;
    this.count = 0;
    this.buffering = true;
    this.currentSample = 0;
    this.nextSample = 0;
    this.hasStartedInterp = false;
    this.srcFrac = 0;
  }

  enqueueSamples(samples) {
    if (!samples || samples.length === 0) return;

    // Drop oldest samples if buffer exceeds latency cap to stay real-time
    if (this.count + samples.length > MAX_QUEUED_SAMPLES) {
      const excess = this.count + samples.length - MAX_QUEUED_SAMPLES;
      const toDrop = Math.min(this.count, excess);
      this.head = (this.head + toDrop) % RING_CAPACITY;
      this.count -= toDrop;
    }

    for (let i = 0; i < samples.length; i++) {
      if (this.count >= RING_CAPACITY) {
        this.head = (this.head + 1) % RING_CAPACITY;
        this.count--;
      }
      const s = samples[i];
      this.ring[this.tail] = Number.isFinite(s)
        ? s > 1
          ? 1
          : s < -1
            ? -1
            : s
        : 0;
      this.tail = (this.tail + 1) % RING_CAPACITY;
      this.count++;
    }

    if (this.buffering && this.count >= JITTER_PREBUFFER_SAMPLES) {
      this.buffering = false;
      if (!this.hasStartedInterp && this.count >= 2) {
        this.currentSample = this.pullOne();
        this.nextSample = this.pullOne();
        this.srcFrac = 0;
        this.hasStartedInterp = true;
      }
    }
  }

  pullOne() {
    if (this.count <= 0) return 0;
    const val = this.ring[this.head];
    this.head = (this.head + 1) % RING_CAPACITY;
    this.count--;
    return val;
  }

  process(_inputs, outputs) {
    const output = outputs[0];
    if (!output || output.length === 0) return true;

    const blockLen = output[0].length;
    const step = SOURCE_SAMPLE_RATE / sampleRate;
    let blockEnergy = 0;

    if (this.buffering) {
      for (let ch = 0; ch < output.length; ch++) {
        output[ch].fill(0);
      }
    } else {
      for (let i = 0; i < blockLen; i++) {
        while (this.srcFrac >= 1) {
          this.srcFrac -= 1;
          this.currentSample = this.nextSample;
          if (this.count > 0) {
            this.nextSample = this.pullOne();
          } else {
            // Buffer ran dry — re-enter short jitter pre-buffer mode
            this.buffering = true;
            this.hasStartedInterp = false;
            this.nextSample = 0;
            this.currentSample = 0;
            this.srcFrac = 0;
            break;
          }
        }

        const outSample = this.buffering
          ? 0
          : this.currentSample +
            (this.nextSample - this.currentSample) * this.srcFrac;

        if (!this.buffering) {
          this.srcFrac += step;
          blockEnergy += outSample * outSample;
        }

        for (let ch = 0; ch < output.length; ch++) {
          output[ch][i] = outSample;
        }
      }
    }

    this.levelAccum += blockEnergy / Math.max(1, blockLen);
    this.levelTicks++;
    if (this.levelTicks >= 30) {
      const rms = Math.sqrt(this.levelAccum / this.levelTicks);
      this.port.postMessage({ type: 'level', level: Math.min(1, rms * 4) });
      this.levelAccum = 0;
      this.levelTicks = 0;
    }

    return true;
  }
}

registerProcessor('pcm-playback-processor', PcmPlaybackProcessor);
