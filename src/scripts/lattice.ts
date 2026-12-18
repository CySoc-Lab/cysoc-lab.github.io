import * as THREE from 'three';

type Options = {
  canvas: HTMLCanvasElement;
  hero: HTMLElement;
  reducedMotion: boolean;
};

type P = {
  x: number; y: number; z: number;
  vx: number; vy: number; vz: number;
  size: number; alpha: number; seed: number;
  shell: number; angle: number; speed: number;
  isAmbient: boolean;
};

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const smooth = (t: number) => t * t * (3 - 2 * t);

function makeRng(seed: number) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

const SHELLS = [
  { rx: 1.25, ry: 1.25, tiltX: 0.55, tiltY: 0.0, tiltZ: 0.25, count: 14, speed: 0.42 },
  { rx: 2.15, ry: 0.85, tiltX: -0.35, tiltY: 0.7, tiltZ: 0.15, count: 16, speed: 0.28 },
  { rx: 2.85, ry: 1.05, tiltX: 0.85, tiltY: -0.45, tiltZ: -0.25, count: 18, speed: 0.2 },
];

function shellPosition(def: typeof SHELLS[number], angle: number, out: THREE.Vector3) {
  out.set(Math.cos(angle) * def.rx, Math.sin(angle) * def.ry, 0);
  out.applyAxisAngle(new THREE.Vector3(1, 0, 0), def.tiltX);
  out.applyAxisAngle(new THREE.Vector3(0, 1, 0), def.tiltY);
  out.applyAxisAngle(new THREE.Vector3(0, 0, 1), def.tiltZ);
  return out;
}



export function initLattice({ canvas, hero, reducedMotion }: Options) {
  if (reducedMotion) {
    canvas.style.display = 'none';
    const hud = hero.querySelector<HTMLElement>('[data-orbital-hud]');
    if (hud) hud.style.display = 'none';
    return () => {};
  }

  let renderer: THREE.WebGLRenderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch {
    canvas.style.display = 'none';
    return () => {};
  }

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, 1, 0.1, 100);
  camera.position.set(0, 0, 8.8);
  const root = new THREE.Group();
  scene.add(root);

  const rand = makeRng(20260618);
  const particles: P[] = [];
  for (let s = 0; s < SHELLS.length; s++) {
    const def = SHELLS[s];
    for (let i = 0; i < def.count; i++) {
      const angle = (i / def.count) * Math.PI * 2 + rand() * 0.2;
      particles.push({
        x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0,
        size: 0.075, alpha: 0.9, seed: rand(),
        shell: s, angle, speed: def.speed * (1.05 + rand() * 0.4) * (s % 2 === 0 ? 1 : -1),
        isAmbient: false,
      });
    }
  }

  const electronCount = particles.filter(p => !p.isAmbient).length;
  const totalPoints = particles.length;

  const posArray = new Float32Array(totalPoints * 3);
  const colorArray = new Float32Array(totalPoints * 3);
  const baseColor = new THREE.Color('#4e5561');
  const accentColor = new THREE.Color('#2f54d8');
  const dimColor = new THREE.Color('#b8bec8');

  const pointGeo = new THREE.BufferGeometry();
  pointGeo.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  pointGeo.setAttribute('color', new THREE.BufferAttribute(colorArray, 3));
  const pointMat = new THREE.PointsMaterial({ size: 0.075, vertexColors: true, transparent: true, opacity: 0.95, sizeAttenuation: true, depthWrite: false });
  const points = new THREE.Points(pointGeo, pointMat);
  root.add(points);

  // Shell rings
  const ringSegments = 96;
  const ringPairTotal = SHELLS.length * ringSegments;
  const ringPairPos = new Float32Array(ringPairTotal * 2 * 3);
  const ringPairColor = new Float32Array(ringPairTotal * 2 * 3);
  const ringPairGeo = new THREE.BufferGeometry();
  ringPairGeo.setAttribute('position', new THREE.BufferAttribute(ringPairPos, 3));
  ringPairGeo.setAttribute('color', new THREE.BufferAttribute(ringPairColor, 3));
  const ringMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.35, depthWrite: false });
  const ringLines = new THREE.LineSegments(ringPairGeo, ringMat);
  root.add(ringLines);

  // Core axis crosshair
  const axisLen = 0.55;
  const axisPos = new Float32Array([-axisLen,0,0, axisLen,0,0, 0,-axisLen,0, 0,axisLen,0, 0,0,-axisLen, 0,0,axisLen]);
  const axisColorArr = new Float32Array(18);
  const axisGeo = new THREE.BufferGeometry();
  axisGeo.setAttribute('position', new THREE.BufferAttribute(axisPos, 3));
  axisGeo.setAttribute('color', new THREE.BufferAttribute(axisColorArr, 3));
  const axisMat = new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.25, depthWrite: false });
  const axisLines = new THREE.LineSegments(axisGeo, axisMat);
  root.add(axisLines);
  const axisBase = new THREE.Color('#aeb3bc');

  // State
  let width = 0, height = 0, scrollProgress = 0;
  let targetRotX = 0, targetRotY = 0, rotX = 0.45, rotY = -0.35;
  let pointerX = 0, pointerY = 0;
  let running = false, raf = 0, visible = true;
  let activeCluster: number | null = null;
  const startTime = performance.now();
  const elapsed = () => (performance.now() - startTime) / 1000;

  // Interaction
  const raycaster = new THREE.Raycaster();
  (raycaster.params as any).Points = { threshold: 0.18 };
  const pointerNdc = new THREE.Vector2();
  let hoveredIndex: number | null = null;
  let pinnedIndex: number | null = null;
  let pulseStart = -10;
  let pulseOrigin = new THREE.Vector3();
  let dragPointerId: number | null = null;
  let dragMoved = false;
  let dragLastX = 0, dragLastY = 0;
  let dragYaw = 0, dragPitch = 0, dragVelYaw = 0, dragVelPitch = 0;



  function measure() {
    const rect = hero.getBoundingClientRect();
    width = Math.max(1, Math.floor(rect.width));
    height = Math.max(1, Math.floor(rect.height));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.setPixelRatio(dpr);
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.z = width < 700 ? 10.5 : 8.6;
    camera.updateProjectionMatrix();
  }
  function computeScroll() {
    const rect = hero.getBoundingClientRect();
    const total = Math.max(1, rect.height - window.innerHeight * 0.35);
    const travelled = clamp(-rect.top, 0, total);
    scrollProgress = clamp(travelled / total, 0, 1);
  }
  function onPointer(e: PointerEvent) {
    const rect = hero.getBoundingClientRect();
    pointerX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
    pointerY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
  }
  function onPointerLeave() { pointerX = 0; pointerY = 0; }
  function setCanvasCursor() {
    if (dragPointerId !== null) { canvas.dataset.dragging = ''; delete canvas.dataset.hovering; }
    else if (hoveredIndex !== null) { canvas.dataset.hovering = ''; delete canvas.dataset.dragging; }
    else { delete canvas.dataset.hovering; delete canvas.dataset.dragging; }
  }
  function updateRayFromEvent(e: PointerEvent) {
    const rect = canvas.getBoundingClientRect();
    pointerNdc.set(((e.clientX - rect.left) / Math.max(1, rect.width)) * 2 - 1, -((e.clientY - rect.top) / Math.max(1, rect.height)) * 2 + 1);
    raycaster.setFromCamera(pointerNdc, camera);
  }
  function pickNode(e: PointerEvent) {
    updateRayFromEvent(e); root.updateMatrixWorld(true);
    const hits = raycaster.intersectObject(points, false);
    if (hits.length > 0 && typeof hits[0].index === 'number' && hits[0].index < electronCount) hoveredIndex = hits[0].index;
    else hoveredIndex = null;
    setCanvasCursor();
  }
  function onCanvasPointerDown(e: PointerEvent) {
    if (e.button !== 0) return;
    dragPointerId = e.pointerId; dragMoved = false; dragLastX = e.clientX; dragLastY = e.clientY;
    dragVelYaw = 0; dragVelPitch = 0; canvas.setPointerCapture(e.pointerId); setCanvasCursor();
  }
  function onCanvasPointerMove(e: PointerEvent) {
    if (dragPointerId === e.pointerId) {
      const dx = e.clientX - dragLastX, dy = e.clientY - dragLastY;
      if (!dragMoved && Math.hypot(dx, dy) > 4) dragMoved = true;
      if (dragMoved) {
        const yawDelta = dx * 0.005, pitchDelta = dy * 0.0035;
        dragYaw += yawDelta; dragPitch = clamp(dragPitch + pitchDelta, -0.85, 0.85);
        dragVelYaw = yawDelta; dragVelPitch = pitchDelta; dragLastX = e.clientX; dragLastY = e.clientY;
        hoveredIndex = null; setCanvasCursor(); return;
      }
    }
    if (e.pointerType !== 'touch') pickNode(e);
  }
  function onCanvasPointerUp(e: PointerEvent) {
    if (dragPointerId !== e.pointerId) return;
    const wasDrag = dragMoved; dragPointerId = null; dragMoved = false;
    canvas.releasePointerCapture(e.pointerId);
    if (!wasDrag) {
      pickNode(e);
      if (hoveredIndex !== null) { pinnedIndex = hoveredIndex === pinnedIndex ? null : hoveredIndex; pulseStart = elapsed(); pulseOrigin.copy(new THREE.Vector3(particles[hoveredIndex].x, particles[hoveredIndex].y, particles[hoveredIndex].z)); }
      else pinnedIndex = null;
    }
    setCanvasCursor();
  }
  function onCanvasPointerLeave() { if (dragPointerId === null) { hoveredIndex = null; setCanvasCursor(); } }
  function setActiveCluster(cluster: number | null) { activeCluster = cluster; }

  const tmp = new THREE.Vector3();
  function render() {
    if (!running) return;
    raf = window.requestAnimationFrame(render);
    if (!visible) return;

    const t = elapsed();
    computeScroll();
    const m = smooth(scrollProgress);
    const expand = 1 + m * 0.15;

    if (dragPointerId === null) {
      dragYaw += dragVelYaw; dragPitch = clamp(dragPitch + dragVelPitch, -0.85, 0.85);
      dragVelYaw *= 0.92; dragVelPitch *= 0.92;
      if (Math.abs(dragVelYaw) < 0.0001) dragVelYaw = 0;
      if (Math.abs(dragVelPitch) < 0.0001) dragVelPitch = 0;
    }

    targetRotY = pointerX * 0.18 + dragYaw;
    targetRotX = 0.42 - pointerY * 0.12 + dragPitch;
    rotX += (targetRotX - rotX) * 0.035; rotY += (targetRotY - rotY) * 0.035;
    root.rotation.x = rotX; root.rotation.y = rotY;
    camera.position.x += ((pointerX * 0.35) - camera.position.x) * 0.02;
    camera.position.y += ((-pointerY * 0.2) - camera.position.y) * 0.02;
    camera.lookAt(0, 0, 0);

    const focusIndex = hoveredIndex ?? pinnedIndex;
    const focusShell = focusIndex !== null && !particles[focusIndex].isAmbient ? particles[focusIndex].shell : (activeCluster !== null ? activeCluster : null);
    const pulseAge = t - pulseStart;
    const pulseActive = pulseAge >= 0 && pulseAge < 1.4;


    root.updateMatrixWorld(true);

    // Static particles on orbital shells (no background motion).
    for (let i = 0; i < particles.length; i++) {
      const p = particles[i];
      const def = SHELLS[p.shell];
      shellPosition(def, p.angle, tmp); tmp.multiplyScalar(expand);
      p.x = tmp.x; p.y = tmp.y; p.z = tmp.z;

      const idx = i * 3;
      posArray[idx] = p.x; posArray[idx + 1] = p.y; posArray[idx + 2] = p.z;

      let c: THREE.Color = baseColor;
      let boost = 1.05;
      if (focusIndex === i) { c = accentColor; boost = 1.8; }
      else if (focusShell !== null && p.shell === focusShell) { c = accentColor; boost = 1.1; }
      else if (focusShell !== null) { c = dimColor; boost = 0.22; }

      if (pulseActive) {
        const d = Math.hypot(p.x - pulseOrigin.x, p.y - pulseOrigin.y, p.z - pulseOrigin.z);
        const wave = Math.exp(-Math.pow(d - pulseAge * 2.8, 2) * 2.2) * (1 - pulseAge / 1.4);
        if (wave > 0.02) { c = accentColor; boost = Math.max(boost, 0.5 + wave * 1.2); }
      }
      colorArray[idx] = c.r * boost; colorArray[idx + 1] = c.g * boost; colorArray[idx + 2] = c.b * boost;
    }

    (pointGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    (pointGeo.getAttribute('color') as THREE.BufferAttribute).needsUpdate = true;

    // Shell rings
    let ptr = 0, cptr = 0;
    for (let sIdx = 0; sIdx < SHELLS.length; sIdx++) {
      const def = SHELLS[sIdx];
      const highlighted = focusShell === sIdx;
      const dimmed = focusShell !== null && !highlighted;
      const col = highlighted ? accentColor : (dimmed ? dimColor : axisBase);
      const fade = highlighted ? 0.95 : (dimmed ? 0.14 : 0.42);
      for (let i = 0; i < ringSegments; i++) {
        const a0 = (i / ringSegments) * Math.PI * 2;
        const a1 = ((i + 1) / ringSegments) * Math.PI * 2;
        shellPosition(def, a0, tmp); tmp.multiplyScalar(expand);
        ringPairPos[ptr++] = tmp.x; ringPairPos[ptr++] = tmp.y; ringPairPos[ptr++] = tmp.z;
        shellPosition(def, a1, tmp); tmp.multiplyScalar(expand);
        ringPairPos[ptr++] = tmp.x; ringPairPos[ptr++] = tmp.y; ringPairPos[ptr++] = tmp.z;
        for (let k = 0; k < 2; k++) { ringPairColor[cptr++] = col.r * fade; ringPairColor[cptr++] = col.g * fade; ringPairColor[cptr++] = col.b * fade; }
      }
    }
    (ringPairGeo.getAttribute('position') as THREE.BufferAttribute).needsUpdate = true;
    (ringPairGeo.getAttribute('color') as THREE.BufferAttribute).needsUpdate = true;
    ringMat.opacity = focusShell !== null ? 0.7 : 0.55;

    for (let i = 0; i < 6; i++) { axisColorArr[i * 3] = axisBase.r * 0.45; axisColorArr[i * 3 + 1] = axisBase.g * 0.45; axisColorArr[i * 3 + 2] = axisBase.b * 0.45; }
    (axisGeo.getAttribute('color') as THREE.BufferAttribute).needsUpdate = true;
    axisMat.opacity = 0.22;

    pointMat.size = focusIndex !== null ? 0.095 : 0.082;
    renderer.render(scene, camera);
  }

  function start() { if (running) return; running = true; raf = window.requestAnimationFrame(render); }
  function stop() { running = false; cancelAnimationFrame(raf); }
  const onResize = () => { measure(); };
  const onScroll = () => { computeScroll(); };
  const onVis = () => { if (document.hidden) { stop(); } else if (visible) { start(); } };

  measure(); computeScroll();

  const io = new IntersectionObserver((entries) => { visible = entries[0]?.isIntersecting ?? true; if (visible && !document.hidden) start(); else stop(); }, { threshold: 0.01 });
  io.observe(hero);

  window.addEventListener('resize', onResize, { passive: true });
  window.addEventListener('scroll', onScroll, { passive: true });
  document.addEventListener('visibilitychange', onVis);
  hero.addEventListener('pointermove', onPointer);
  hero.addEventListener('pointerleave', onPointerLeave);
  canvas.addEventListener('pointerdown', onCanvasPointerDown);
  canvas.addEventListener('pointermove', onCanvasPointerMove);
  canvas.addEventListener('pointerup', onCanvasPointerUp);
  canvas.addEventListener('pointercancel', onCanvasPointerUp);
  canvas.addEventListener('pointerleave', onCanvasPointerLeave);

  (window as any).__cysocSetCluster = setActiveCluster;
  start();

  return () => {
    stop(); io.disconnect();
    window.removeEventListener('resize', onResize); window.removeEventListener('scroll', onScroll);
    document.removeEventListener('visibilitychange', onVis);
    hero.removeEventListener('pointermove', onPointer); hero.removeEventListener('pointerleave', onPointerLeave);
    canvas.removeEventListener('pointerdown', onCanvasPointerDown); canvas.removeEventListener('pointermove', onCanvasPointerMove);
    canvas.removeEventListener('pointerup', onCanvasPointerUp); canvas.removeEventListener('pointercancel', onCanvasPointerUp);
    canvas.removeEventListener('pointerleave', onCanvasPointerLeave);
    delete (window as any).__cysocSetCluster;
    ringPairGeo.dispose(); pointGeo.dispose(); axisGeo.dispose();
    ringMat.dispose(); pointMat.dispose(); axisMat.dispose();
    renderer.dispose();
  };
}
