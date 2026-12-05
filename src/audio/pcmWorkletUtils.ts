export const TARGET_PCM_SAMPLE_RATE = 16000;
export const CAPTURE_FRAME_SAMPLES = 320;
export const CAPTURE_FRAME_BYTES = CAPTURE_FRAME_SAMPLES * 4;

/**
 * Formats elapsed call duration seconds into `MM:SS` (or `H:MM:SS` if >= 1 hour).
 */
export function formatCallDuration(totalSeconds: number): string {
  const clamped = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(clamped / 3600);
  const minutes = Math.floor((clamped % 3600) / 60);
  const seconds = clamped % 60;
  const mm = minutes < 10 && hours > 0 ? `0${minutes}` : String(minutes).padStart(2, '0');
  const ss = String(seconds).padStart(2, '0');
  return hours > 0 ? `${hours}:${mm}:${ss}` : `${mm}:${ss}`;
}

/**
 * Normalizes an incoming Socket.IO binary audio payload into a tightly packed,
 * 4-byte-aligned ArrayBuffer containing Float32 PCM samples.
 */
export function normalizeBinaryPcmToArrayBuffer(
  payload: unknown,
): ArrayBuffer | null {
  if (!payload) return null;

  let bytes: Uint8Array;
  if (payload instanceof ArrayBuffer) {
    if (payload.byteLength === 0 || payload.byteLength % 4 !== 0) return null;
    return payload.slice(0);
  }
  if (ArrayBuffer.isView(payload)) {
    bytes = new Uint8Array(payload.buffer, payload.byteOffset, payload.byteLength);
  } else {
    return null;
  }

  if (bytes.byteLength === 0 || bytes.byteLength % 4 !== 0) {
    return null;
  }

  const copy = new Uint8Array(bytes.byteLength);
  copy.set(bytes);
  return copy.buffer;
}

/**
 * Maps browser MediaDevices / Web Audio errors into actionable user messages.
 */
export function mapMicrophoneErrorMessage(err: unknown): string {
  if (typeof window !== 'undefined' && !window.isSecureContext) {
    return 'Microphone access requires HTTPS or localhost.';
  }

  const name = err instanceof Error ? err.name : '';
  const msg = err instanceof Error ? err.message : '';

  if (name === 'NotAllowedError' || name === 'PermissionDeniedError') {
    return 'Microphone permission was denied. Please allow microphone access and try again.';
  }
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return 'No microphone was detected on this device.';
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return 'Your microphone is currently in use by another app.';
  }
  if (name === 'OverconstrainedError') {
    return 'Microphone constraints could not be satisfied by your audio device.';
  }

  return msg || 'Unable to access microphone or initialize browser audio.';
}
