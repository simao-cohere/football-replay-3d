import * as THREE from "./public/three.module.js";

const canvas = document.querySelector("#scene");
function getViewportSize() {
  const bounds = canvas.getBoundingClientRect();
  return {
    width: Math.max(1, bounds.width),
    height: Math.max(1, bounds.height),
  };
}

const initialViewport = getViewportSize();
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: false });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(initialViewport.width, initialViewport.height, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x071015);
scene.fog = new THREE.FogExp2(0x071015, 0.0085);

const camera = new THREE.PerspectiveCamera(42, initialViewport.width / initialViewport.height, 0.1, 400);
camera.position.set(45, 32, 23);

const hemi = new THREE.HemisphereLight(0xb9d8e8, 0x132519, 2.25);
scene.add(hemi);

const keyLight = new THREE.DirectionalLight(0xf5f0dd, 3.5);
keyLight.position.set(-25, 50, 15);
keyLight.castShadow = true;
keyLight.shadow.mapSize.set(2048, 2048);
keyLight.shadow.camera.left = -55;
keyLight.shadow.camera.right = 55;
keyLight.shadow.camera.top = 65;
keyLight.shadow.camera.bottom = -65;
scene.add(keyLight);

const rimLight = new THREE.DirectionalLight(0x80b8d8, 2.1);
rimLight.position.set(35, 28, -65);
scene.add(rimLight);

const materials = {
  grass: new THREE.MeshStandardMaterial({ color: 0x174b2e, roughness: 0.9 }),
  grassAlt: new THREE.MeshStandardMaterial({ color: 0x1b5433, roughness: 0.9 }),
  white: new THREE.MeshStandardMaterial({ color: 0xf1eee3, roughness: 0.72 }),
  argentina: new THREE.MeshStandardMaterial({ color: 0x172c44, roughness: 0.64 }),
  argentinaTrim: new THREE.MeshStandardMaterial({ color: 0x8fcbd7, roughness: 0.64 }),
  england: new THREE.MeshStandardMaterial({ color: 0xe9e6dc, roughness: 0.68 }),
  englandTrim: new THREE.MeshStandardMaterial({ color: 0xb83f45, roughness: 0.65 }),
  keeper: new THREE.MeshStandardMaterial({ color: 0xf2b92f, roughness: 0.64 }),
  skin: new THREE.MeshStandardMaterial({ color: 0xb87855, roughness: 0.86 }),
  darkSkin: new THREE.MeshStandardMaterial({ color: 0x4f2f26, roughness: 0.86 }),
  black: new THREE.MeshStandardMaterial({ color: 0x101419, roughness: 0.7 }),
};

function mesh(geometry, material, cast = true, receive = true) {
  const object = new THREE.Mesh(geometry, material);
  object.castShadow = cast;
  object.receiveShadow = receive;
  return object;
}

function addField() {
  const field = new THREE.Group();
  const stripeDepth = 105 / 12;
  for (let i = 0; i < 12; i += 1) {
    const stripe = mesh(
      new THREE.PlaneGeometry(68, stripeDepth + 0.03),
      i % 2 ? materials.grass : materials.grassAlt,
      false,
      true,
    );
    stripe.rotation.x = -Math.PI / 2;
    stripe.position.set(0, 0, -52.5 + stripeDepth * (i + 0.5));
    field.add(stripe);
  }

  const lineMaterial = new THREE.LineBasicMaterial({ color: 0xe8eee7, transparent: true, opacity: 0.92 });
  const addLine = (points) => {
    const geometry = new THREE.BufferGeometry().setFromPoints(points.map(([x, z]) => new THREE.Vector3(x, 0.025, z)));
    field.add(new THREE.Line(geometry, lineMaterial));
  };
  addLine([
    [-34, -52.5],
    [34, -52.5],
    [34, 52.5],
    [-34, 52.5],
    [-34, -52.5],
  ]);
  addLine([
    [-20.16, -52.5],
    [-20.16, -36],
    [20.16, -36],
    [20.16, -52.5],
  ]);
  addLine([
    [-9.16, -52.5],
    [-9.16, -47],
    [9.16, -47],
    [9.16, -52.5],
  ]);
  addLine([
    [-34, 0],
    [34, 0],
  ]);

  const arc = new THREE.EllipseCurve(0, -41.5, 9.15, 9.15, Math.PI * 0.2, Math.PI * 0.8);
  const arcPoints = arc.getPoints(32).map((point) => new THREE.Vector3(point.x, 0.03, point.y));
  field.add(new THREE.Line(new THREE.BufferGeometry().setFromPoints(arcPoints), lineMaterial));

  const spot = mesh(new THREE.CircleGeometry(0.11, 18), materials.white, false, false);
  spot.rotation.x = -Math.PI / 2;
  spot.position.set(0, 0.035, -41.5);
  field.add(spot);

  const cornerArc = new THREE.EllipseCurve(34, -52.5, 1, 1, Math.PI / 2, Math.PI);
  field.add(
    new THREE.Line(
      new THREE.BufferGeometry().setFromPoints(
        cornerArc.getPoints(18).map((point) => new THREE.Vector3(point.x, 0.03, point.y)),
      ),
      lineMaterial,
    ),
  );

  scene.add(field);
}

function addGoal() {
  const goal = new THREE.Group();
  const postMaterial = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 });
  const postGeometry = new THREE.CylinderGeometry(0.065, 0.065, 2.44, 12);
  const crossbarGeometry = new THREE.CylinderGeometry(0.065, 0.065, 7.32, 12);
  const leftPost = mesh(postGeometry, postMaterial);
  const rightPost = mesh(postGeometry, postMaterial);
  leftPost.position.set(-3.66, 1.22, -52.5);
  rightPost.position.set(3.66, 1.22, -52.5);
  const crossbar = mesh(crossbarGeometry, postMaterial);
  crossbar.rotation.z = Math.PI / 2;
  crossbar.position.set(0, 2.44, -52.5);
  goal.add(leftPost, rightPost, crossbar);

  const netPoints = [];
  for (let x = -3.66; x <= 3.67; x += 0.46) {
    netPoints.push(x, 0, -52.5, x, 2.44, -52.5, x, 0, -54.55, x, 2.44, -52.5);
  }
  for (let y = 0; y <= 2.45; y += 0.31) {
    netPoints.push(-3.66, y, -52.5, 3.66, y, -52.5);
    netPoints.push(-3.66, y, -52.5 - (2.05 * (1 - y / 2.44)), 3.66, y, -52.5 - (2.05 * (1 - y / 2.44)));
  }
  for (let z = -54.55; z <= -52.49; z += 0.35) {
    netPoints.push(-3.66, 0, z, 3.66, 0, z);
  }
  const netGeometry = new THREE.BufferGeometry();
  netGeometry.setAttribute("position", new THREE.Float32BufferAttribute(netPoints, 3));
  const netMaterial = new THREE.LineBasicMaterial({ color: 0xd9e0dd, transparent: true, opacity: 0.45 });
  const net = new THREE.LineSegments(netGeometry, netMaterial);
  net.userData.basePositions = Float32Array.from(netGeometry.attributes.position.array);
  goal.add(net);
  goal.userData.net = net;
  scene.add(goal);
  return goal;
}

function addStadium() {
  const standMaterial = new THREE.MeshStandardMaterial({ color: 0x111e28, roughness: 0.92 });
  const railMaterial = new THREE.MeshStandardMaterial({ color: 0x243b48, roughness: 0.7 });
  const back = mesh(new THREE.BoxGeometry(92, 15, 14), standMaterial, false, false);
  back.position.set(0, 7.5, -64);
  back.rotation.x = -0.08;
  scene.add(back);

  const sides = [
    [-45, 8, -2, 12, 16, 115],
    [45, 8, -2, 12, 16, 115],
  ];
  sides.forEach(([x, y, z, w, h, d]) => {
    const stand = mesh(new THREE.BoxGeometry(w, h, d), standMaterial, false, false);
    stand.position.set(x, y, z);
    scene.add(stand);
  });

  const adBoard = mesh(new THREE.BoxGeometry(80, 1.2, 0.25), railMaterial, false, false);
  adBoard.position.set(0, 0.6, -56.2);
  scene.add(adBoard);

  const crowdGeometry = new THREE.SphereGeometry(0.12, 5, 4);
  const crowdMaterial = new THREE.MeshBasicMaterial({ color: 0x9ba2a1 });
  const crowd = new THREE.InstancedMesh(crowdGeometry, crowdMaterial, 1400);
  const dummy = new THREE.Object3D();
  const crowdColor = new THREE.Color();
  for (let i = 0; i < 1400; i += 1) {
    const row = Math.floor(i / 100);
    dummy.position.set(-43 + (i % 100) * 0.87, 2.3 + row * 0.52, -57.2 - row * 0.52);
    dummy.scale.setScalar(0.75 + Math.random() * 0.55);
    dummy.updateMatrix();
    crowd.setMatrixAt(i, dummy.matrix);
    crowdColor.setHSL(0.54 + Math.random() * 0.1, 0.08 + Math.random() * 0.25, 0.35 + Math.random() * 0.48);
    crowd.setColorAt(i, crowdColor);
  }
  scene.add(crowd);

  const floodMaterial = new THREE.MeshBasicMaterial({ color: 0xe7f3ff });
  [-32, 0, 32].forEach((x) => {
    const lightBank = mesh(new THREE.BoxGeometry(12, 0.35, 0.15), floodMaterial, false, false);
    lightBank.position.set(x, 26, -68);
    lightBank.rotation.x = -0.4;
    scene.add(lightBank);
  });
}

function createPlayer(team, number, darkSkin = false) {
  const group = new THREE.Group();
  const kit = team === "argentina" ? materials.argentina : team === "england" ? materials.england : materials.keeper;
  const trim = team === "argentina" ? materials.argentinaTrim : team === "england" ? materials.englandTrim : materials.black;
  const skin = darkSkin ? materials.darkSkin : materials.skin;

  const torso = mesh(new THREE.CapsuleGeometry(0.31, 0.66, 5, 10), kit);
  torso.position.y = 1.35;
  group.add(torso);

  const stripe = mesh(new THREE.BoxGeometry(0.12, 0.72, 0.035), trim, false, false);
  stripe.position.set(0, 1.36, -0.31);
  group.add(stripe);

  const shorts = mesh(new THREE.SphereGeometry(0.35, 12, 8), kit);
  shorts.scale.set(1, 0.62, 0.9);
  shorts.position.y = 0.88;
  group.add(shorts);

  const head = mesh(new THREE.SphereGeometry(0.23, 14, 10), skin);
  head.position.y = 2.05;
  group.add(head);

  const hair = mesh(new THREE.SphereGeometry(0.235, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.48), materials.black);
  hair.position.y = 2.09;
  group.add(hair);

  const limbGeometry = new THREE.CapsuleGeometry(0.095, 0.58, 4, 8);
  const armGeometry = new THREE.CapsuleGeometry(0.075, 0.52, 4, 8);
  const leftLeg = mesh(limbGeometry, skin);
  const rightLeg = mesh(limbGeometry, skin);
  leftLeg.position.set(-0.17, 0.36, 0);
  rightLeg.position.set(0.17, 0.36, 0);
  const leftArm = mesh(armGeometry, skin);
  const rightArm = mesh(armGeometry, skin);
  leftArm.position.set(-0.43, 1.35, 0);
  rightArm.position.set(0.43, 1.35, 0);
  group.add(leftLeg, rightLeg, leftArm, rightArm);
  group.userData = { torso, head, leftLeg, rightLeg, leftArm, rightArm, team, number, start: new THREE.Vector3() };
  return group;
}

function setPlayerPose(player, runCycle = 0, jump = 0, lean = 0) {
  const { leftLeg, rightLeg, leftArm, rightArm, torso } = player.userData;
  const swing = Math.sin(runCycle) * 0.58;
  leftLeg.rotation.x = swing;
  rightLeg.rotation.x = -swing;
  leftArm.rotation.x = -swing * 0.8;
  rightArm.rotation.x = swing * 0.8;
  leftArm.rotation.z = 0.1 + jump * 0.5;
  rightArm.rotation.z = -0.1 - jump * 0.5;
  torso.rotation.x = lean;
}

const players = {};
function addPlayers() {
  const definitions = [
    ["winger", "argentina", 7, [27, 0, -39], false],
    ["lautaro", "argentina", 22, [8, 0, -43], false],
    ["arg2", "argentina", 10, [-8, 0, -42], false],
    ["arg3", "argentina", 8, [-15, 0, -35], true],
    ["keeper", "keeper", 1, [0, 0, -50.7], false],
    ["def1", "england", 5, [5.5, 0, -46], false],
    ["def2", "england", 6, [-2, 0, -47], true],
    ["def3", "england", 2, [12, 0, -44], true],
    ["def4", "england", 3, [-8, 0, -47], false],
    ["def5", "england", 4, [-13, 0, -41], false],
    ["def6", "england", 8, [17, 0, -39], false],
  ];
  definitions.forEach(([name, team, number, position, darkSkin]) => {
    const player = createPlayer(team, number, darkSkin);
    player.position.set(...position);
    player.userData.start.copy(player.position);
    player.rotation.y = team === "england" || team === "keeper" ? Math.PI : 0;
    players[name] = player;
    scene.add(player);
  });
}

addField();
const goal = addGoal();
addStadium();
addPlayers();

const ballTexture = (() => {
  const textureCanvas = document.createElement("canvas");
  textureCanvas.width = 256;
  textureCanvas.height = 128;
  const ctx = textureCanvas.getContext("2d");
  ctx.fillStyle = "#e8e5db";
  ctx.fillRect(0, 0, 256, 128);
  ctx.strokeStyle = "#17212a";
  ctx.lineWidth = 5;
  for (let x = -20; x < 280; x += 42) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x + 48, 128);
    ctx.stroke();
  }
  const texture = new THREE.CanvasTexture(textureCanvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
})();

const ball = mesh(
  new THREE.SphereGeometry(0.22, 24, 16),
  new THREE.MeshStandardMaterial({ map: ballTexture, roughness: 0.5 }),
);
scene.add(ball);

const trailMaterial = new THREE.LineBasicMaterial({ color: 0x99e0d0, transparent: true, opacity: 0.66 });
const trailGeometry = new THREE.BufferGeometry();
const trail = new THREE.Line(trailGeometry, trailMaterial);
scene.add(trail);

const crossStart = new THREE.Vector3(27, 0.28, -39);
const headerPoint = new THREE.Vector3(3.2, 2.28, -48.4);
const goalPoint = new THREE.Vector3(-2.1, 2.05, -53.1);
const tempA = new THREE.Vector3();
const tempB = new THREE.Vector3();

function cubicBezier(p0, p1, p2, p3, t, target) {
  const oneMinusT = 1 - t;
  return target
    .copy(p0)
    .multiplyScalar(oneMinusT ** 3)
    .addScaledVector(p1, 3 * oneMinusT ** 2 * t)
    .addScaledVector(p2, 3 * oneMinusT * t ** 2)
    .addScaledVector(p3, t ** 3);
}

function ballPositionAt(time, target = new THREE.Vector3()) {
  if (time < 1.15) {
    return target.copy(crossStart).add(new THREE.Vector3(0, Math.abs(Math.sin(time * 6)) * 0.06, 0));
  }
  if (time < 5.25) {
    const t = (time - 1.15) / 4.1;
    return cubicBezier(
      crossStart,
      new THREE.Vector3(21, 7.2, -43),
      new THREE.Vector3(9, 5.1, -47.5),
      headerPoint,
      t,
      target,
    );
  }
  if (time < 6.7) {
    const t = (time - 5.25) / 1.45;
    return cubicBezier(
      headerPoint,
      new THREE.Vector3(1.4, 3.15, -49.8),
      new THREE.Vector3(-1.2, 2.9, -51.7),
      goalPoint,
      t,
      target,
    );
  }
  if (time < 7.8) {
    const t = (time - 6.7) / 1.1;
    target.copy(goalPoint);
    target.y = THREE.MathUtils.lerp(goalPoint.y, 0.25, t * t);
    target.z = -53.1 - Math.sin(t * Math.PI) * 0.8;
    return target;
  }
  return target.set(-2.1, 0.23, -53.5);
}

function updateTrail(time) {
  const points = [];
  const start = Math.max(1.15, time - 1.25);
  for (let t = start; t <= time; t += 0.08) {
    if (t <= 7.2) points.push(ballPositionAt(t));
  }
  trailGeometry.setFromPoints(points);
  trailMaterial.opacity = time > 1.15 && time < 7.4 ? 0.56 : 0;
}

function lerpPlayer(name, from, to, alpha, facingTarget = null) {
  const player = players[name];
  player.position.lerpVectors(tempA.set(...from), tempB.set(...to), THREE.MathUtils.smoothstep(alpha, 0, 1));
  if (facingTarget) {
    const look = tempA.set(...facingTarget);
    player.rotation.y = Math.atan2(look.x - player.position.x, look.z - player.position.z);
  }
}

function updatePlayers(time) {
  const attackProgress = THREE.MathUtils.clamp(time / 5.25, 0, 1);
  const celebration = THREE.MathUtils.clamp((time - 6.7) / 3.3, 0, 1);

  lerpPlayer("winger", [27, 0, -39], [29, 0, -42], Math.min(time / 1.4, 1), [2, 0, -48]);
  setPlayerPose(players.winger, time * 7, 0, time < 1.3 ? -0.12 : 0);
  players.winger.userData.rightLeg.rotation.x += time > 0.85 && time < 1.4 ? -0.9 : 0;

  lerpPlayer("lautaro", [8, 0, -43], [3.2, 0, -48.4], attackProgress, [0, 0, -53]);
  const jump = Math.max(0, 1 - Math.abs(time - 5.25) / 0.72);
  players.lautaro.position.y = Math.sin(jump * Math.PI * 0.52) * 0.78;
  setPlayerPose(players.lautaro, time * 8, jump, -jump * 0.38);
  if (celebration > 0) {
    players.lautaro.position.x -= celebration * 7.5;
    players.lautaro.position.z += celebration * 5;
    players.lautaro.userData.leftArm.rotation.z = 1.2;
    players.lautaro.userData.rightArm.rotation.z = -1.2;
    players.lautaro.rotation.y = -2.2;
  }

  lerpPlayer("arg2", [-8, 0, -42], [-4.5, 0, -47], attackProgress, [3, 0, -48]);
  lerpPlayer("arg3", [-15, 0, -35], [-10, 0, -41], attackProgress, [3, 0, -48]);

  const defenderTargets = {
    def1: [[5.5, 0, -46], [4, 0, -48.2]],
    def2: [[-2, 0, -47], [0.5, 0, -49]],
    def3: [[12, 0, -44], [8, 0, -47]],
    def4: [[-8, 0, -47], [-5, 0, -49]],
    def5: [[-13, 0, -41], [-10, 0, -45]],
    def6: [[17, 0, -39], [14, 0, -43]],
  };
  Object.entries(defenderTargets).forEach(([name, [from, to]], index) => {
    lerpPlayer(name, from, to, attackProgress, [3, 0, -48.4]);
    const defenderJump = name === "def1" ? jump * 0.72 : 0;
    players[name].position.y = defenderJump * 0.52;
    setPlayerPose(players[name], time * (6.5 + index * 0.1), defenderJump, 0);
  });

  const keeperDive = THREE.MathUtils.smoothstep((time - 5.4) / 1.4, 0, 1);
  players.keeper.position.set(-keeperDive * 1.9, keeperDive * 0.52, -50.7 - keeperDive * 0.55);
  players.keeper.rotation.z = keeperDive * 1.05;
  players.keeper.rotation.y = Math.PI - keeperDive * 0.4;
  players.keeper.userData.leftArm.rotation.z = 0.25 + keeperDive * 1.1;
  players.keeper.userData.rightArm.rotation.z = -0.25 - keeperDive * 1.1;
}

function updateNet(time) {
  const net = goal.userData.net;
  const positions = net.geometry.attributes.position.array;
  const base = net.userData.basePositions;
  const impact = time > 6.65 && time < 8.5 ? Math.sin((time - 6.65) * 11) * Math.exp(-(time - 6.65) * 1.8) : 0;
  for (let i = 0; i < positions.length; i += 3) {
    positions[i] = base[i];
    positions[i + 1] = base[i + 1];
    const distance = Math.abs(base[i] + 2.1) + Math.abs(base[i + 1] - 2.05) * 0.6;
    positions[i + 2] = base[i + 2] - impact * Math.max(0, 1.2 - distance * 0.12);
  }
  net.geometry.attributes.position.needsUpdate = true;
}

const cameraPresets = {
  broadcast: {
    position: new THREE.Vector3(43, 30, 12),
    target: new THREE.Vector3(1, 1.6, -43),
    fov: 40,
  },
  goal: {
    position: new THREE.Vector3(-0.8, 3.2, -59.8),
    target: new THREE.Vector3(3, 1.6, -45),
    fov: 56,
  },
  tactical: {
    position: new THREE.Vector3(0, 63, -29),
    target: new THREE.Vector3(0, 0, -39),
    fov: 39,
  },
};

let cameraMode = "broadcast";
let orbitYaw = 0.85;
let orbitPitch = 0.45;
let orbitDistance = 44;
const cameraTarget = new THREE.Vector3();
const desiredPosition = new THREE.Vector3();
const desiredTarget = new THREE.Vector3();

function updateCamera(time, delta) {
  if (cameraMode === "orbit") {
    desiredTarget.set(0, 1.8, -45);
    desiredPosition.set(
      desiredTarget.x + Math.sin(orbitYaw) * Math.cos(orbitPitch) * orbitDistance,
      desiredTarget.y + Math.sin(orbitPitch) * orbitDistance,
      desiredTarget.z + Math.cos(orbitYaw) * Math.cos(orbitPitch) * orbitDistance,
    );
    camera.fov = THREE.MathUtils.lerp(camera.fov, 45, 0.08);
  } else {
    const preset = cameraPresets[cameraMode];
    desiredPosition.copy(preset.position);
    desiredTarget.copy(preset.target);
    if (cameraMode === "broadcast") {
      desiredPosition.x += Math.sin(time * 0.28) * 1.2;
      desiredTarget.copy(ball.position).lerp(new THREE.Vector3(1, 1.5, -46), 0.45);
    }
    camera.fov = THREE.MathUtils.lerp(camera.fov, preset.fov, 0.08);
  }
  const smoothing = 1 - Math.exp(-delta * 4.6);
  camera.position.lerp(desiredPosition, smoothing);
  cameraTarget.lerp(desiredTarget, smoothing);
  camera.lookAt(cameraTarget);
  camera.updateProjectionMatrix();
}

const phases = [
  { until: 1.15, number: "01", title: "The delivery", copy: "The winger shapes to cross from Argentina's right.", time: "00:00" },
  { until: 5.25, number: "02", title: "Across the six", copy: "The ball arcs beyond the first line of white shirts.", time: "00:01" },
  { until: 6.7, number: "03", title: "Lautaro rises", copy: "Martínez attacks the dropping ball and redirects it across goal.", time: "00:05" },
  { until: 8.1, number: "04", title: "Beyond the keeper", copy: "The header clears the goalkeeper and finds the far side.", time: "00:06" },
  { until: 11, number: "05", title: "Argentina lead", copy: "The net ripples. Martínez peels away to celebrate.", time: "00:08" },
];

const phaseNumber = document.querySelector("#phase-number");
const phaseTitle = document.querySelector("#phase-title");
const phaseCopy = document.querySelector("#phase-copy");
const phaseTime = document.querySelector("#phase-time");
let activePhase = -1;

function updatePhase(time) {
  const index = phases.findIndex((phase) => time < phase.until);
  if (index === activePhase) return;
  activePhase = index;
  const phase = phases[index];
  phaseNumber.textContent = phase.number;
  phaseTitle.textContent = phase.title;
  phaseCopy.textContent = phase.copy;
  phaseTime.textContent = phase.time;
}

let replayTime = 0;
let playing = true;
let speed = 1;
let lastFrame = performance.now();
const timeline = document.querySelector("#timeline");
const rangeProgress = document.querySelector("#range-progress");
const currentTime = document.querySelector("#current-time");
const playIcon = document.querySelector("#play-icon");

function formatTime(value) {
  return `00:${value.toFixed(1).padStart(4, "0")}`;
}

function updateReplay(time) {
  replayTime = THREE.MathUtils.clamp(time, 0, 10);
  ballPositionAt(replayTime, ball.position);
  ball.rotation.x = replayTime * 7.1;
  ball.rotation.z = replayTime * 4.3;
  updateTrail(replayTime);
  updatePlayers(replayTime);
  updateNet(replayTime);
  updatePhase(replayTime);
  timeline.value = replayTime;
  rangeProgress.style.width = `${replayTime * 10}%`;
  currentTime.textContent = formatTime(replayTime);
  window.dispatchEvent(new CustomEvent("replaytimeupdate", { detail: { time: replayTime } }));
}

function setPlaying(next) {
  playing = next;
  playIcon.className = playing ? "pause-icon" : "play-icon";
  document.querySelector("#play-button").setAttribute("aria-label", playing ? "Pause replay" : "Play replay");
  window.dispatchEvent(new CustomEvent("replaystatechange", { detail: { playing } }));
}

window.goalReplay = {
  seek: updateReplay,
  play: () => setPlaying(true),
  pause: () => setPlaying(false),
  toggle: () => setPlaying(!playing),
  getTime: () => replayTime,
  isPlaying: () => playing,
  getSpeed: () => speed,
};

document.querySelector("#play-button").addEventListener("click", () => {
  if (replayTime >= 9.99) updateReplay(0);
  setPlaying(!playing);
});

timeline.addEventListener("input", (event) => {
  setPlaying(false);
  updateReplay(Number(event.target.value));
});

const speeds = [0.5, 1, 1.5];
document.querySelector("#speed-button").addEventListener("click", (event) => {
  speed = speeds[(speeds.indexOf(speed) + 1) % speeds.length];
  event.currentTarget.textContent = `${speed}×`;
  window.dispatchEvent(new CustomEvent("replayspeedchange", { detail: { speed } }));
});

document.querySelectorAll(".camera-button").forEach((button) => {
  button.addEventListener("click", () => {
    cameraMode = button.dataset.camera;
    document.querySelectorAll(".camera-button").forEach((item) => item.classList.toggle("active", item === button));
  });
});

let dragging = false;
let pointerX = 0;
let pointerY = 0;
canvas.addEventListener("pointerdown", (event) => {
  dragging = true;
  pointerX = event.clientX;
  pointerY = event.clientY;
  canvas.setPointerCapture(event.pointerId);
  if (cameraMode !== "orbit") {
    cameraMode = "orbit";
    document.querySelectorAll(".camera-button").forEach((item) => item.classList.toggle("active", item.dataset.camera === "orbit"));
  }
});
canvas.addEventListener("pointermove", (event) => {
  if (!dragging) return;
  orbitYaw -= (event.clientX - pointerX) * 0.006;
  orbitPitch = THREE.MathUtils.clamp(orbitPitch + (event.clientY - pointerY) * 0.004, 0.08, 1.35);
  pointerX = event.clientX;
  pointerY = event.clientY;
});
canvas.addEventListener("pointerup", () => {
  dragging = false;
});
canvas.addEventListener(
  "wheel",
  (event) => {
    orbitDistance = THREE.MathUtils.clamp(orbitDistance + event.deltaY * 0.025, 13, 90);
  },
  { passive: true },
);

const infoPanel = document.querySelector("#info-panel");
const referencePanel = document.querySelector("#reference-panel");
const referenceVideo = document.querySelector("#reference-video");
function togglePanel(panel, open) {
  panel.classList.toggle("open", open);
  panel.setAttribute("aria-hidden", String(!open));
}
document.querySelector("#info-toggle").addEventListener("click", () => togglePanel(infoPanel, true));
document.querySelector("#info-close").addEventListener("click", () => togglePanel(infoPanel, false));
document.querySelector("#reference-toggle").addEventListener("click", () => {
  togglePanel(infoPanel, false);
  togglePanel(referencePanel, true);
  setPlaying(false);
});
document.querySelector("#reference-close").addEventListener("click", () => {
  togglePanel(referencePanel, false);
  referenceVideo.pause();
});

function animate(now) {
  const delta = Math.min((now - lastFrame) / 1000, 0.05);
  lastFrame = now;
  if (playing) {
    let nextTime = replayTime + delta * speed;
    if (nextTime >= 10) nextTime = 0;
    updateReplay(nextTime);
  }
  updateCamera(replayTime, delta);
  renderer.render(scene, camera);
  requestAnimationFrame(animate);
}

window.addEventListener("resize", () => {
  const viewport = getViewportSize();
  camera.aspect = viewport.width / viewport.height;
  camera.updateProjectionMatrix();
  renderer.setSize(viewport.width, viewport.height, false);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
});

updateReplay(0);
requestAnimationFrame(animate);
