import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatCallDuration,
  normalizeBinaryPcmToArrayBuffer,
} from './pcmWorkletUtils';

test('formatCallDuration formats seconds, minutes, and hours cleanly', () => {
  assert.equal(formatCallDuration(0), '00:00');
  assert.equal(formatCallDuration(7), '00:07');
  assert.equal(formatCallDuration(75), '01:15');
  assert.equal(formatCallDuration(3665), '1:01:05');
});

test('normalizeBinaryPcmToArrayBuffer handles ArrayBuffers, typed views, and rejects invalid payloads', () => {
  assert.equal(normalizeBinaryPcmToArrayBuffer(null), null);
  assert.equal(normalizeBinaryPcmToArrayBuffer([0.1, 0.2]), null);
  assert.equal(normalizeBinaryPcmToArrayBuffer(new ArrayBuffer(0)), null);
  assert.equal(normalizeBinaryPcmToArrayBuffer(new ArrayBuffer(3)), null);

  const src = new Float32Array([0.25, -0.5, 0.75]);
  const copy = normalizeBinaryPcmToArrayBuffer(src);
  assert.ok(copy instanceof ArrayBuffer);
  assert.equal(copy.byteLength, 12);

  // Ensure copy is isolated from source view mutation
  src[0] = 0.99;
  const decoded = new Float32Array(copy);
  assert.equal(decoded[0], 0.25);
  assert.equal(decoded[1], -0.5);
  assert.equal(decoded[2], 0.75);

  // Unaligned byteOffset Uint8Array view
  const raw = new Uint8Array(17);
  new Uint8Array(new Float32Array([-0.25, 0.5]).buffer).forEach((b, idx) => {
    raw[idx + 1] = b;
  });
  const unalignedView = raw.subarray(1, 9);
  const aligned = normalizeBinaryPcmToArrayBuffer(unalignedView);
  assert.ok(aligned instanceof ArrayBuffer);
  const alignedFloats = new Float32Array(aligned);
  assert.equal(alignedFloats[0], -0.25);
  assert.equal(alignedFloats[1], 0.5);
});
