// Three.js hero backdrop: a drifting particle network ("retrieval graph").
// Loads as an ES module with the "three" import mapped in index.html.

import * as THREE from "three";

const canvas = document.getElementById("bg");
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

if (canvas) {
  try {
    start();
  } catch (err) {
    canvas.style.display = "none";
  }
}

function start() {
  const renderer = new THREE.WebGLRenderer({
    canvas,
    antialias: true,
    alpha: true,
    powerPreference: "low-power",
  });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x06080c, 0.05);

  const camera = new THREE.PerspectiveCamera(60, 1, 0.1, 100);
  camera.position.set(0, 0, 13);

  const small = window.innerWidth < 768;
  const COUNT = small ? 44 : 84;
  const MAX_LINES = small ? 260 : 480;
  const BOUND = { x: 15, y: 9, z: 8 };
  const LINK_DIST = 4.4;

  const palette = [
    new THREE.Color("#4ade80"),
    new THREE.Color("#38bdf8"),
    new THREE.Color("#a78bfa"),
  ];

  const nodes = [];
  const pointPositions = new Float32Array(COUNT * 3);
  const pointColors = new Float32Array(COUNT * 3);

  for (let i = 0; i < COUNT; i++) {
    const nx = (Math.random() - 0.5) * BOUND.x * 2;
    const ny = (Math.random() - 0.5) * BOUND.y * 2;
    const nz = (Math.random() - 0.5) * BOUND.z * 2;
    nodes.push({
      x: nx, y: ny, z: nz,
      vx: (Math.random() - 0.5) * 0.012,
      vy: (Math.random() - 0.5) * 0.012,
      vz: (Math.random() - 0.5) * 0.008,
    });
    pointPositions[i * 3] = nx;
    pointPositions[i * 3 + 1] = ny;
    pointPositions[i * 3 + 2] = nz;
    const c = palette[i % palette.length];
    pointColors[i * 3] = c.r;
    pointColors[i * 3 + 1] = c.g;
    pointColors[i * 3 + 2] = c.b;
  }

  const pointsGeo = new THREE.BufferGeometry();
  pointsGeo.setAttribute("position", new THREE.BufferAttribute(pointPositions, 3));
  pointsGeo.setAttribute("color", new THREE.BufferAttribute(pointColors, 3));

  const pointsMat = new THREE.PointsMaterial({
    size: 0.11,
    sizeAttenuation: true,
    vertexColors: true,
    transparent: true,
    opacity: 0.95,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const points = new THREE.Points(pointsGeo, pointsMat);
  scene.add(points);

  const linePositions = new Float32Array(MAX_LINES * 2 * 3);
  const linesGeo = new THREE.BufferGeometry();
  const lineAttr = new THREE.BufferAttribute(linePositions, 3);
  lineAttr.setUsage(THREE.DynamicDrawUsage);
  linesGeo.setAttribute("position", lineAttr);

  const linesMat = new THREE.LineBasicMaterial({
    color: 0x4ade80,
    transparent: true,
    opacity: 0.16,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
  });
  const lines = new THREE.LineSegments(linesGeo, linesMat);
  scene.add(lines);

  const pointer = { x: 0, y: 0 };
  const camTarget = { x: 0, y: 0 };

  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  resize();
  window.addEventListener("resize", resize, { passive: true });

  window.addEventListener(
    "pointermove",
    (e) => {
      pointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      pointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );

  function step() {
    // Move the nodes and bounce them inside the box.
    for (let i = 0; i < COUNT; i++) {
      const n = nodes[i];
      n.x += n.vx;
      n.y += n.vy;
      n.z += n.vz;
      if (n.x > BOUND.x || n.x < -BOUND.x) n.vx *= -1;
      if (n.y > BOUND.y || n.y < -BOUND.y) n.vy *= -1;
      if (n.z > BOUND.z || n.z < -BOUND.z) n.vz *= -1;
      pointPositions[i * 3] = n.x;
      pointPositions[i * 3 + 1] = n.y;
      pointPositions[i * 3 + 2] = n.z;
    }
    pointsGeo.attributes.position.needsUpdate = true;

    // Rebuild the links between close nodes.
    let lineCount = 0;
    const maxDistSq = LINK_DIST * LINK_DIST;
    for (let i = 0; i < COUNT && lineCount < MAX_LINES; i++) {
      const a = nodes[i];
      for (let j = i + 1; j < COUNT && lineCount < MAX_LINES; j++) {
        const b = nodes[j];
        const dx = a.x - b.x;
        const dy = a.y - b.y;
        const dz = a.z - b.z;
        if (dx * dx + dy * dy + dz * dz < maxDistSq) {
          const o = lineCount * 6;
          linePositions[o] = a.x;
          linePositions[o + 1] = a.y;
          linePositions[o + 2] = a.z;
          linePositions[o + 3] = b.x;
          linePositions[o + 4] = b.y;
          linePositions[o + 5] = b.z;
          lineCount++;
        }
      }
    }
    linesGeo.setDrawRange(0, lineCount * 2);
    lineAttr.needsUpdate = true;

    // Ease the camera toward the pointer for a subtle parallax.
    camTarget.x += (pointer.x * 1.6 - camTarget.x) * 0.035;
    camTarget.y += (-pointer.y * 0.9 - camTarget.y) * 0.035;
    camera.position.x = camTarget.x;
    camera.position.y = camTarget.y;
    camera.lookAt(0, 0, 0);

    // Slow ambient drift.
    points.rotation.y += 0.0004;
    lines.rotation.y = points.rotation.y;
  }

  let rafId = 0;
  let running = false;

  function frame() {
    if (!running) return;
    step();
    renderer.render(scene, camera);
    rafId = requestAnimationFrame(frame);
  }

  function play() {
    if (running) return;
    running = true;
    rafId = requestAnimationFrame(frame);
  }

  function pause() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) pause();
    else play();
  });

  if (reduceMotion) {
    // Draw one still frame, no animation loop.
    step();
    renderer.render(scene, camera);
  } else {
    play();
  }
}
