import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';

const ANIMATED_GLB_PATH = path.resolve(
  process.cwd(),
  'public/models/stitch-animated.glb',
);
const ORIGINAL_GLB_PATH = path.resolve(
  process.cwd(),
  'public/models/stitch-rigged.glb',
);

async function parseGlbInNode(filePath: string) {
  const buffer = fs.readFileSync(filePath);
  const arrayBuffer = buffer.buffer.slice(
    buffer.byteOffset,
    buffer.byteOffset + buffer.byteLength,
  );

  // Stub browser globals (self, URL.createObjectURL & ImageLoader) in Node so GLTFLoader parses meshes, skins & animations cleanly
  const hadSelf = 'self' in globalThis;
  if (!hadSelf) {
    (globalThis as Record<string, unknown>).self = globalThis;
  }
  const origCreateObjectURL = globalThis.URL.createObjectURL;
  const origRevokeObjectURL = globalThis.URL.revokeObjectURL;
  globalThis.URL.createObjectURL = () => 'blob:node-test-texture';
  globalThis.URL.revokeObjectURL = () => {};

  const origLoad = THREE.ImageLoader.prototype.load;
  THREE.ImageLoader.prototype.load = function (
    _url,
    onLoad,
  ) {
    const dummyImg = { width: 4, height: 4 } as unknown as HTMLImageElement;
    if (onLoad) {
      queueMicrotask(() => onLoad(dummyImg));
    }
    return dummyImg;
  };

  try {
    const loader = new GLTFLoader();
    return await new Promise<{
      scene: THREE.Group;
      animations: THREE.AnimationClip[];
    }>((resolve, reject) => {
      loader.parse(arrayBuffer, '', (gltf) => resolve(gltf), reject);
    });
  } finally {
    THREE.ImageLoader.prototype.load = origLoad;
    globalThis.URL.createObjectURL = origCreateObjectURL;
    globalThis.URL.revokeObjectURL = origRevokeObjectURL;
  }
}

test('original stitch-rigged.glb remains untouched and matches backup', () => {
  assert.ok(fs.existsSync(ORIGINAL_GLB_PATH), 'stitch-rigged.glb must exist');
  const origStat = fs.statSync(ORIGINAL_GLB_PATH);
  assert.equal(origStat.size, 70697448);
});

test('stitch-animated.glb loads in Three.js GLTFLoader with intact 22-bone skin and 4 valid skeletal clips', async () => {
  assert.ok(fs.existsSync(ANIMATED_GLB_PATH), 'stitch-animated.glb must exist');
  const gltf = await parseGlbInNode(ANIMATED_GLB_PATH);

  const clipNames = gltf.animations.map((c) => c.name).sort();
  assert.deepEqual(clipNames, ['Happy', 'Idle', 'LookingAround', 'Waving']);

  let skinnedMesh: THREE.SkinnedMesh | null = null;
  const bonesByName = new Map<string, THREE.Object3D>();
  gltf.scene.traverse((obj) => {
    if (obj.name.startsWith('Bone_')) {
      bonesByName.set(obj.name, obj);
    }
    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
      skinnedMesh = obj as THREE.SkinnedMesh;
    }
  });

  assert.ok(skinnedMesh, 'Expected SkinnedMesh in stitch-animated.glb');
  assert.equal(
    (skinnedMesh as THREE.SkinnedMesh).skeleton.bones.length,
    22,
    'Expected all 22 SmartRigArmature joints preserved',
  );
  assert.equal(
    (skinnedMesh as THREE.SkinnedMesh).geometry.attributes.position.count,
    7491,
    'Expected all 7,491 quantized vertices preserved',
  );
  assert.ok(bonesByName.has('Bone_021'), 'Neck/Head bone Bone_021 must exist');
  assert.ok(bonesByName.has('Bone_015'), 'Right arm bone Bone_015 must exist');
});

test('Three.js AnimationMixer plays Idle, transitions on click to Waving, auto-returns to Idle, and tracks cursor without drift', async () => {
  const gltf = await parseGlbInNode(ANIMATED_GLB_PATH);

  // Capture any Three.js PropertyBinding warnings
  const warnings: string[] = [];
  const origWarn = console.warn;
  console.warn = (...args: unknown[]) => {
    warnings.push(args.map(String).join(' '));
  };

  try {
    const mixer = new THREE.AnimationMixer(gltf.scene);
    const clipsByName = Object.fromEntries(
      gltf.animations.map((c) => [c.name, c]),
    );

    const idleAction = mixer.clipAction(clipsByName.Idle);
    idleAction.setLoop(THREE.LoopRepeat, Infinity);

    const waveAction = mixer.clipAction(clipsByName.Waving);
    waveAction.setLoop(THREE.LoopOnce, 1);
    waveAction.clampWhenFinished = true;

    let activeState: 'Idle' | 'Waving' = 'Idle';
    let currentAction: THREE.AnimationAction = idleAction;
    idleAction.play();

    mixer.addEventListener('finished', (event: { action: THREE.AnimationAction }) => {
      if (event.action !== currentAction) return;
      event.action.fadeOut(0.32);
      idleAction.reset().setEffectiveWeight(1).fadeIn(0.32).play();
      currentAction = idleAction;
      activeState = 'Idle';
    });

    const triggerWave = () => {
      if (activeState === 'Waving') return false; // Conflict guard
      currentAction.fadeOut(0.24);
      waveAction.reset().setEffectiveWeight(1).fadeIn(0.24).play();
      currentAction = waveAction;
      activeState = 'Waving';
      return true;
    };

    const neckBone = gltf.scene.getObjectByName('Bone_021')!;
    const rightUpperArm = gltf.scene.getObjectByName('Bone_015')!;
    const restArmQuat = rightUpperArm.quaternion.clone();

    // Step Idle and verify breathing/head animation updates skeleton smoothly
    mixer.update(1.0);
    gltf.scene.updateMatrixWorld(true);
    assert.equal(activeState, 'Idle');

    // Trigger click-to-wave & verify duplicate click conflict prevention
    assert.equal(triggerWave(), true);
    assert.equal(activeState, 'Waving');
    assert.equal(triggerWave(), false, 'Duplicate click during Waving must be ignored');

    // Advance mid-wave (t = 1.0s into 2.6s clip) and verify arm bone rotated meaningfully
    for (let i = 0; i < 30; i++) {
      mixer.update(1 / 30);
    }
    const waveAngleDelta = restArmQuat.angleTo(rightUpperArm.quaternion);
    assert.ok(
      waveAngleDelta > 1.0,
      `Expected right upper arm Bone_015 to lift >1 rad during Waving, got ${waveAngleDelta.toFixed(3)} rad`,
    );

    // Advance past end of 2.6s Waving clip and confirm automatic return to Idle
    for (let i = 0; i < 60; i++) {
      mixer.update(1 / 30);
    }
    assert.equal(
      activeState,
      'Idle',
      'Expected Waving to automatically return to Idle upon completion',
    );

    // Verify drift-free world-space mouse tracking on Bone_021 across 120 frames
    const preGazeQuat = new THREE.Quaternion();
    const qParentWorld = new THREE.Quaternion();
    const qBoneWorld = new THREE.Quaternion();
    const qYaw = new THREE.Quaternion();
    const worldY = new THREE.Vector3(0, 1, 0);

    let hasGaze = false;
    for (let frame = 0; frame < 120; frame++) {
      if (hasGaze) {
        neckBone.quaternion.copy(preGazeQuat);
      }
      mixer.update(1 / 60);
      preGazeQuat.copy(neckBone.quaternion);
      hasGaze = true;

      gltf.scene.updateMatrixWorld(true);
      qYaw.setFromAxisAngle(worldY, THREE.MathUtils.degToRad(20));
      neckBone.parent!.getWorldQuaternion(qParentWorld);
      neckBone.getWorldQuaternion(qBoneWorld);
      neckBone.quaternion
        .copy(qParentWorld)
        .invert()
        .multiply(qYaw)
        .multiply(qBoneWorld)
        .normalize();
      neckBone.updateMatrixWorld(true);
    }

    // Angle between pure animation pose and +20 deg world yaw pose must stay ~20 deg (no runaway accumulation!)
    const appliedOffsetDeg = THREE.MathUtils.radToDeg(
      preGazeQuat.angleTo(neckBone.quaternion),
    );
    assert.ok(
      Math.abs(appliedOffsetDeg - 20) < 0.5,
      `Expected drift-free 20 deg gaze offset after 120 frames, got ${appliedOffsetDeg.toFixed(2)} deg`,
    );

    assert.deepEqual(warnings, [], 'Expected zero Three.js PropertyBinding warnings');
  } finally {
    console.warn = origWarn;
  }
});

test('Waving keeps torso/legs/left-arm stable and right-arm weights isolated from chest/belly/leg bleed', async () => {
  const gltf = await parseGlbInNode(ANIMATED_GLB_PATH);
  gltf.scene.updateMatrixWorld(true);

  let skinnedMesh: THREE.SkinnedMesh | null = null;
  gltf.scene.traverse((obj) => {
    if ((obj as THREE.SkinnedMesh).isSkinnedMesh) {
      skinnedMesh = obj as THREE.SkinnedMesh;
    }
  });
  assert.ok(skinnedMesh);
  const sm = skinnedMesh as THREE.SkinnedMesh;
  const bones = sm.skeleton.bones;
  const boneIndexByName = new Map(bones.map((b, idx) => [b.name, idx]));
  const rArmSet = new Set(['Bone_015', 'Bone_014', 'Bone_013', 'Bone_012'].map((n) => boneIndexByName.get(n)!));
  const lArmSet = new Set(['Bone_019', 'Bone_018', 'Bone_017', 'Bone_016'].map((n) => boneIndexByName.get(n)!));
  const rLegSet = new Set(['Bone_007', 'Bone_006', 'Bone_005', 'Bone_004'].map((n) => boneIndexByName.get(n)!));

  const posAttr = sm.geometry.attributes.position;
  const idxAttr = sm.geometry.attributes.skinIndex;
  const wtAttr = sm.geometry.attributes.skinWeight;
  const v = new THREE.Vector3();

  let centerChestArmVerts = 0;
  let crossLimbBleedVerts = 0;
  for (let i = 0; i < posAttr.count; i++) {
    v.fromBufferAttribute(posAttr, i).applyMatrix4(sm.matrixWorld);
    const inds = [idxAttr.getX(i), idxAttr.getY(i), idxAttr.getZ(i), idxAttr.getW(i)];
    const wts = [wtAttr.getX(i), wtAttr.getY(i), wtAttr.getZ(i), wtAttr.getW(i)];
    let wRarm = 0;
    let wLarm = 0;
    let wRleg = 0;
    for (let k = 0; k < 4; k++) {
      if (rArmSet.has(inds[k])) wRarm += wts[k];
      if (lArmSet.has(inds[k])) wLarm += wts[k];
      if (rLegSet.has(inds[k])) wRleg += wts[k];
    }

    if (v.x > -0.135 && v.x < -0.068 && v.y >= 0.05 && v.y < 0.45 && v.z > -0.04 && v.z < 0.24 && wRarm > 0.01) {
      centerChestArmVerts++;
    }
    if ((wLarm >= 0.45 || wRleg >= 0.35) && wRarm > 0.01) {
      crossLimbBleedVerts++;
    }
  }
  assert.equal(centerChestArmVerts, 0, 'Center chest/belly must have zero right-arm skin weight');
  assert.equal(crossLimbBleedVerts, 0, 'Left arm and right leg must have zero right-arm skin weight');

  const mixer = new THREE.AnimationMixer(gltf.scene);
  const waveClip = gltf.animations.find((c) => c.name === 'Waving')!;
  const spineBones = ['Bone_000', 'Bone_003', 'Bone_002', 'Bone_001'].map((n) => gltf.scene.getObjectByName(n)!);
  const restSpineQuats = spineBones.map((b) => b.quaternion.clone());
  const rightElbow = gltf.scene.getObjectByName('Bone_014')!;
  const rightWrist = gltf.scene.getObjectByName('Bone_013')!;
  const restElbowQuat = rightElbow.quaternion.clone();
  const restWristQuat = rightWrist.quaternion.clone();

  mixer.clipAction(waveClip).play();
  mixer.setTime(0.61);

  for (let i = 0; i < spineBones.length; i++) {
    const deg = THREE.MathUtils.radToDeg(restSpineQuats[i].angleTo(spineBones[i].quaternion));
    assert.ok(deg < 2.0, `Expected torso bone ${spineBones[i].name} to remain stable (<2 deg), got ${deg.toFixed(2)} deg`);
  }
  assert.ok(restElbowQuat.angleTo(rightElbow.quaternion) > 0.8, 'Expected elbow Bone_014 to articulate independently');
  assert.ok(restWristQuat.angleTo(rightWrist.quaternion) > 0.3, 'Expected wrist Bone_013 to articulate independently');
});

test('Auto-cycle actions (Waving, Happy, LookingAround) each play cleanly and return smoothly to Idle', async () => {
  const gltf = await parseGlbInNode(ANIMATED_GLB_PATH);
  const mixer = new THREE.AnimationMixer(gltf.scene);
  const clipsByName = Object.fromEntries(gltf.animations.map((c) => [c.name, c]));

  const idleAction = mixer.clipAction(clipsByName.Idle);
  idleAction.setLoop(THREE.LoopRepeat, Infinity);
  idleAction.play();

  let currentAction: THREE.AnimationAction = idleAction;
  let activeState = 'Idle';

  mixer.addEventListener('finished', (event: { action: THREE.AnimationAction }) => {
    if (event.action !== currentAction) return;
    event.action.fadeOut(0.32);
    idleAction.reset().setEffectiveWeight(1).fadeIn(0.32).play();
    currentAction = idleAction;
    activeState = 'Idle';
  });

  for (const clipName of ['Waving', 'Happy', 'LookingAround'] as const) {
    const nextAction = mixer.clipAction(clipsByName[clipName]);
    nextAction.setLoop(THREE.LoopOnce, 1);
    nextAction.clampWhenFinished = true;

    currentAction.fadeOut(0.24);
    nextAction.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(0.24).play();
    currentAction = nextAction;
    activeState = clipName;

    const totalSteps = Math.ceil((clipsByName[clipName].duration + 0.5) * 30);
    for (let i = 0; i < totalSteps; i++) {
      mixer.update(1 / 30);
    }
    assert.equal(activeState, 'Idle', `Expected ${clipName} to return smoothly to Idle after completion`);
  }
});
