import {
  AmbientLight,
  DirectionalLight,
  ExtrudeGeometry,
  Fog,
  Group,
  InstancedMesh,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  Object3D,
  PerspectiveCamera,
  PMREMGenerator,
  Raycaster,
  Scene,
  Shape,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { LOGO_SIZE, logoColors, logoShapes, type Point } from "@/lib/logo";

const UNIT = 3.7 / LOGO_SIZE; // the logo grid is 3.7 world units tall
const NAVY = 0x0a1433;
const FLIGHT = 1.05; // seconds a bracket is in the air
const INTRO_END = 2.4;

type Piece = {
  mesh: Mesh<ExtrudeGeometry, MeshPhysicalMaterial>;
  home: Vector3;
  from: Vector3; // where it flies in from
  fromSpin: Vector3;
  away: Vector3; // where scrolling and clicking push it
  awaySpin: Vector3;
  start: number; // seconds
  blinks?: boolean;
};

const toShape = (points: Point[], cx: number, cy: number) => {
  const shape = new Shape();
  points.forEach(([x, y], i) => {
    const px = (x - cx) * UNIT;
    const py = (cy - y) * UNIT;
    if (i === 0) shape.moveTo(px, py);
    else shape.lineTo(px, py);
  });
  shape.closePath();
  return shape;
};

const centre = (points: Point[]): Point => {
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2];
};

const easeOutBack = (t: number) => {
  const c = 1.35;
  return 1 + (c + 1) * Math.pow(t - 1, 3) + c * Math.pow(t - 1, 2);
};

/**
 * Real-time 3D logo for the hero.
 * Intro: the cursor blinks, then the two brackets fly in and lock on to it.
 * After that it follows the pointer, can be dragged, bursts on click and comes apart on scroll.
 * With `still` it is drawn once, finished, and does not move.
 */
export function createLogoScene(canvas: HTMLCanvasElement, { still }: { still: boolean }) {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1;

  const scene = new Scene();
  scene.fog = new Fog(NAVY, 9, 21);
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const environment = pmrem.fromScene(room, 0.03);
  scene.environment = environment.texture;
  scene.environmentIntensity = 0.32;

  const camera = new PerspectiveCamera(30, 1, 0.1, 40);
  camera.position.z = 11;

  const key = new DirectionalLight(0xffffff, 2.6);
  key.position.set(-3, 5, 7);
  const rim = new DirectionalLight(0x3d7bff, 3.2);
  rim.position.set(6, -2, -4);
  scene.add(new AmbientLight(0xffffff, 0.45), key, rim);

  // --- The logo ---------------------------------------------------------------
  const logo = new Group();
  scene.add(logo);

  const makePiece = (name: keyof typeof logoShapes, motion: Omit<Piece, "mesh" | "home">): Piece => {
    const [cx, cy] = centre(logoShapes[name]);
    const geometry = new ExtrudeGeometry(toShape(logoShapes[name], cx, cy), {
      depth: 0.85,
      bevelEnabled: true,
      bevelThickness: 0.055,
      bevelSize: 0.05,
      bevelOffset: -0.05,
      bevelSegments: 5,
    });
    geometry.translate(0, 0, -0.425);
    const material = new MeshPhysicalMaterial({
      color: logoColors[name],
      roughness: 0.42,
      metalness: 0,
      clearcoat: 0.55,
      clearcoatRoughness: 0.12,
    });
    const mesh = new Mesh(geometry, material);
    logo.add(mesh);
    const home = new Vector3((cx - LOGO_SIZE / 2) * UNIT, (LOGO_SIZE / 2 - cy) * UNIT, 0);
    return { mesh, home, ...motion };
  };

  const stem = makePiece("stem", {
    from: new Vector3(),
    fromSpin: new Vector3(),
    away: new Vector3(-1.5, 0.5, 0.6),
    awaySpin: new Vector3(0.3, -0.9, 0.35),
    start: 0,
    blinks: true,
  });
  const top = makePiece("top", {
    from: new Vector3(7, 3.4, 3),
    fromSpin: new Vector3(2.2, 3.4, -1.4),
    away: new Vector3(1.5, 1.6, 1.3),
    awaySpin: new Vector3(-0.9, 1.1, 0.7),
    start: 1,
  });
  const bottom = makePiece("bottom", {
    from: new Vector3(7.5, -3.6, -2),
    fromSpin: new Vector3(-2.4, -3.2, 1.6),
    away: new Vector3(1.2, -1.7, -1.1),
    awaySpin: new Vector3(0.8, -1.2, -0.8),
    start: 1.22,
  });
  const pieces = [stem, top, bottom];

  // --- Small brackets drifting in the distance ----------------------------------
  const [bx, by] = centre(logoShapes.top);
  const dustGeometry = new ExtrudeGeometry(toShape(logoShapes.top, bx, by), { depth: 0.35, bevelEnabled: false });
  const dustMaterial = new MeshStandardMaterial({ color: 0x2b4fc4, roughness: 0.6 });
  let seed = 7;
  const between = (min: number, max: number) => {
    seed = (seed * 16807) % 2147483647;
    return MathUtils.lerp(min, max, seed / 2147483647);
  };
  const motes = Array.from({ length: 54 }, () => ({
    x: between(-9, 9),
    y: between(-6, 6),
    z: between(-9, -2.5),
    size: between(0.07, 0.2),
    spin: between(-0.5, 0.5),
    rise: between(0.05, 0.22),
    phase: between(0, Math.PI * 2),
  }));
  const dust = new InstancedMesh(dustGeometry, dustMaterial, motes.length);
  dust.frustumCulled = false;
  scene.add(dust);

  // --- Interaction ----------------------------------------------------------------
  const layout = { x: 0, y: 0, scale: 1 };
  const pointer = new Vector2();
  const tilt = new Vector2();
  const drag = { active: false, id: -1, x: 0, y: 0, moved: 0, yaw: 0, pitch: 0 };
  const burst = { value: 0, speed: 0 };
  const raycaster = new Raycaster();

  const hits = (event: PointerEvent) => {
    const box = canvas.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * 2 - 1;
    const y = -((event.clientY - box.top) / box.height) * 2 + 1;
    raycaster.setFromCamera(new Vector2(x, y), camera);
    return raycaster.intersectObject(logo).length > 0;
  };

  const onMove = (event: PointerEvent) => {
    if (event.pointerType === "mouse") {
      pointer.set((event.clientX / window.innerWidth) * 2 - 1, (event.clientY / window.innerHeight) * 2 - 1);
    }
    if (drag.active && event.pointerId === drag.id) {
      const dx = event.clientX - drag.x;
      const dy = event.clientY - drag.y;
      drag.x = event.clientX;
      drag.y = event.clientY;
      drag.moved += Math.abs(dx) + Math.abs(dy);
      drag.yaw += dx * 0.011;
      drag.pitch = MathUtils.clamp(drag.pitch + dy * 0.007, -0.9, 0.9);
    } else if (event.target === canvas) {
      canvas.style.cursor = hits(event) ? "grab" : "";
    }
  };
  const onDown = (event: PointerEvent) => {
    if (!hits(event)) return;
    Object.assign(drag, { active: true, id: event.pointerId, x: event.clientX, y: event.clientY, moved: 0 });
    canvas.setPointerCapture(event.pointerId);
    canvas.style.cursor = "grabbing";
  };
  const onUp = (event: PointerEvent) => {
    if (!drag.active || event.pointerId !== drag.id) return;
    drag.active = false;
    canvas.style.cursor = "grab";
    if (event.type === "pointerup" && drag.moved < 6) burst.speed = 7.5;
  };

  // --- One frame --------------------------------------------------------------------
  const helper = new Object3D();
  const draw = (time: number, dt: number) => {
    const scroll = still ? 0 : MathUtils.clamp(window.scrollY / (canvas.clientHeight * 0.85), 0, 1.4);

    // Spring that throws the pieces out and pulls them back
    burst.speed += (-52 * burst.value - 7.5 * burst.speed) * dt;
    burst.value += burst.speed * dt;
    const apart = scroll * 1.5 + burst.value;

    for (const { mesh, home, from, fromSpin, away, awaySpin, start, blinks } of pieces) {
      const t = MathUtils.clamp((time - start) / FLIGHT, 0, 1);
      const left = 1 - easeOutBack(t);
      mesh.position.copy(home).addScaledVector(from, left).addScaledVector(away, apart);
      mesh.rotation.set(
        fromSpin.x * left + awaySpin.x * apart,
        fromSpin.y * left + awaySpin.y * apart,
        fromSpin.z * left + awaySpin.z * apart,
      );
      const blinkedOff = (time > 0.28 && time < 0.5) || (time > 0.74 && time < 0.94);
      mesh.visible = blinks ? !blinkedOff : t > 0;
    }
    // The cursor takes a small knock as each bracket lands
    const knock = (at: number) => (time > at ? Math.exp((at - time) * 7) * Math.sin((time - at) * 26) * 0.07 : 0);
    stem.mesh.position.x -= knock(1.55) + knock(1.77);

    const ease = 1 - Math.exp(-dt * 5);
    tilt.lerp(pointer, ease);
    if (!drag.active) {
      const fullTurns = Math.round(drag.yaw / (Math.PI * 2)) * Math.PI * 2;
      drag.yaw = MathUtils.lerp(drag.yaw, fullTurns, ease * 0.5);
      drag.pitch = MathUtils.lerp(drag.pitch, 0, ease * 0.5);
    }
    const settle = MathUtils.smoothstep(time, 0.6, INTRO_END);
    const sway = still ? 0 : Math.sin(time * 0.55) * 0.1 * settle;
    const bob = still ? 0 : Math.sin(time * 0.8) * 0.06 * settle;
    logo.rotation.set(
      0.12 + tilt.y * 0.2 + drag.pitch + sway * 0.4,
      -0.08 - 0.5 * settle + tilt.x * 0.32 + drag.yaw + sway,
      0,
    );
    logo.position.set(layout.x, layout.y + bob + scroll * 0.5, 0);
    logo.scale.setScalar(layout.scale);

    motes.forEach((mote, i) => {
      const y = MathUtils.euclideanModulo(mote.y + time * mote.rise + scroll * 2.4 + 6, 12) - 6;
      const near = mote.z + 11; // closer brackets move more with the pointer
      helper.position.set(mote.x - tilt.x * 0.05 * near, y + tilt.y * 0.04 * near, mote.z);
      helper.rotation.set(time * mote.spin + mote.phase, time * mote.spin * 0.8, mote.phase);
      helper.scale.setScalar(mote.size);
      helper.updateMatrix();
      dust.setMatrixAt(i, helper.matrix);
    });
    dust.instanceMatrix.needsUpdate = true;

    renderer.render(scene, camera);
  };

  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    const viewH = 2 * Math.tan(MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const viewW = viewH * camera.aspect;
    if (w >= 1024) {
      layout.x = Math.min(viewW * 0.262, 2.75);
      layout.y = -0.05;
      layout.scale = Math.min(0.9, viewW / 10.6);
    } else {
      layout.x = 0;
      layout.y = viewH * 0.235;
      layout.scale = Math.min(viewH * 0.3, viewW * 0.62) / 3.7;
    }
    // setSize clears the canvas, so draw again at once
    draw(still ? INTRO_END : elapsed, 0);
  };

  let last = performance.now();
  let elapsed = 0;
  let frame = 0;
  let onScreen = true;
  const tick = (now: number) => {
    const dt = MathUtils.clamp((now - last) / 1000, 0, 1 / 30);
    last = now;
    elapsed += dt;
    draw(elapsed, dt);
    frame = requestAnimationFrame(tick);
  };
  // Only render while the hero is on screen and the tab is in front
  const update = () => {
    cancelAnimationFrame(frame);
    if (still || !onScreen || document.hidden) return;
    last = performance.now();
    frame = requestAnimationFrame(tick);
  };

  const sizeWatcher = new ResizeObserver(resize);
  sizeWatcher.observe(canvas);
  const viewWatcher = new IntersectionObserver(([entry]) => {
    onScreen = entry.isIntersecting;
    update();
  });
  viewWatcher.observe(canvas);
  document.addEventListener("visibilitychange", update);
  if (!still) {
    window.addEventListener("pointermove", onMove, { passive: true });
    canvas.addEventListener("pointerdown", onDown);
    canvas.addEventListener("pointerup", onUp);
    canvas.addEventListener("pointercancel", onUp);
  }

  return () => {
    cancelAnimationFrame(frame);
    sizeWatcher.disconnect();
    viewWatcher.disconnect();
    document.removeEventListener("visibilitychange", update);
    window.removeEventListener("pointermove", onMove);
    canvas.removeEventListener("pointerdown", onDown);
    canvas.removeEventListener("pointerup", onUp);
    canvas.removeEventListener("pointercancel", onUp);
    pieces.forEach(({ mesh }) => {
      mesh.geometry.dispose();
      mesh.material.dispose();
    });
    dustGeometry.dispose();
    dustMaterial.dispose();
    dust.dispose();
    environment.dispose();
    room.dispose();
    pmrem.dispose();
    renderer.dispose();
  };
}
