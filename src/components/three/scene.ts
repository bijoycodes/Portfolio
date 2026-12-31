import {
  Color,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  MathUtils,
  Mesh,
  MeshPhysicalMaterial,
  NeutralToneMapping,
  Object3D,
  PerspectiveCamera,
  Plane,
  PMREMGenerator,
  Raycaster,
  Scene,
  Vector2,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";
import { SVGLoader } from "three/examples/jsm/loaders/SVGLoader.js";
import { bar, box, letters } from "@/lib/wordmark";
import { createGlobe, type GlobeColours } from "./globe";

const [X, Y, WIDTH, HEIGHT] = box;
const DEPTH = 46;
const BITS = 48; // small bars in orbit around the name
const TAU = Math.PI * 2;

export type SceneColours = GlobeColours;
export type HeroScene = { setColours: (colours: SceneColours) => void; dispose: () => void };

type Piece = {
  mesh: Mesh;
  home: Vector3;
  start: number; // seconds before it enters
  isBar: boolean;
  turn: Vector2; // current turn towards the pointer
  lift: number;
  spin: number; // left to turn after a click
  spinWait: number;
};

/** The main colour, made lighter where it is too dark to read on the globe */
const nameColour = (main: string) => {
  const colour = new Color(main);
  const white = new Color("#ffffff");
  while (0.2126 * colour.r + 0.7152 * colour.g + 0.0722 * colour.b < 0.2) colour.lerp(white, 0.02);
  return colour;
};

const easeOutBack = (t: number) => 1 + 2.1 * (t - 1) ** 3 + 1.1 * (t - 1) ** 2;
const bounce = (t: number) => {
  if (t < 0.45) return (t / 0.45) ** 2;
  if (t < 0.78) return 1 - 0.16 * (1 - ((t - 0.615) / 0.165) ** 2);
  return 1 - 0.035 * (1 - ((t - 0.89) / 0.11) ** 2);
};

/** SVG coordinates run down the page. A half turn around x fixes that without mirroring the letters. */
const extrude = (d: string) => {
  const { paths } = new SVGLoader().parse(`<svg xmlns="http://www.w3.org/2000/svg"><path d="${d}"/></svg>`);
  const geometry = new ExtrudeGeometry(
    paths.flatMap((path) => SVGLoader.createShapes(path)),
    { depth: DEPTH, bevelEnabled: true, bevelThickness: 4, bevelSize: 2.4, bevelOffset: -1.2, bevelSegments: 5, curveSegments: 18 },
  );
  geometry.rotateX(Math.PI);
  return geometry;
};

/** The name in 3D in front of a globe. Letters turn towards the pointer, spin when clicked and drift apart on scroll. */
export const createHeroScene = (
  canvas: HTMLCanvasElement,
  colours: SceneColours,
  still: boolean,
  /** Called with the place of Dhaka on the canvas in px */
  onPin: (x: number, y: number) => void,
): HeroScene => {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = NeutralToneMapping;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = pmrem.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = room.texture;
  scene.environmentIntensity = 0.42;
  const key = new DirectionalLight(0xffffff, 2.1);
  key.position.set(-6, 8, 7);
  scene.add(key);

  const camera = new PerspectiveCamera(28, 1, 0.1, 100);
  camera.position.z = 15;

  const mainColour = nameColour(colours.main);
  const goldColour = new Color(colours.gold);
  const lacquer = new MeshPhysicalMaterial({ color: mainColour, roughness: 0.5, specularIntensity: 0.45, clearcoat: 0.18, clearcoatRoughness: 0.3 });
  const metal = new MeshPhysicalMaterial({ color: goldColour, roughness: 0.3, metalness: 0.35, clearcoat: 0.5 });

  const word = new Group();
  scene.add(word);
  const globe = createGlobe(colours, renderer.getPixelRatio());
  scene.add(globe.group);

  const pieces: Piece[] = [];
  const addPiece = (mesh: Mesh, start: number, isBar: boolean) => {
    // Each piece turns around its own centre
    mesh.geometry.computeBoundingBox();
    const centre = mesh.geometry.boundingBox!.getCenter(new Vector3());
    mesh.geometry.translate(-centre.x, -centre.y, -centre.z);
    const home = new Vector3(centre.x - (X + WIDTH / 2), centre.y + (Y + HEIGHT / 2), 0);
    word.add(mesh);
    pieces.push({ mesh, home, start, isBar, turn: new Vector2(), lift: 0, spin: 0, spinWait: 0 });
  };
  letters.forEach(({ d }, i) => addPiece(new Mesh(extrude(d), lacquer), 0.35 + i * 0.09, false));
  const barGeometry = new RoundedBoxGeometry(bar.width, bar.height, DEPTH + 10, 4, bar.radius);
  barGeometry.translate(bar.x + bar.width / 2, -(bar.y + bar.height / 2), 0);
  addPiece(new Mesh(barGeometry, metal), 1.05, true);

  // Small bars at different depths
  const bitGeometry = new RoundedBoxGeometry(0.42, 0.12, 0.12, 3, 0.04);
  const bits = [lacquer, metal].map((material) => {
    const mesh = new InstancedMesh(bitGeometry, material, BITS / 2);
    mesh.frustumCulled = false;
    scene.add(mesh);
    return mesh;
  });
  const random = MathUtils.seededRandom;
  random(7);
  const bitData = Array.from({ length: BITS }, (_, i) => ({
    angle: ((i + random() * 0.2) / BITS) * TAU,
    reach: 0.64 + random() * 0.03, // distance from the middle, in word widths
    rise: (random() - 0.5) * 0.02,
    speed: 0.4 + random() * 0.5,
    turn: random() * TAU,
    size: 0.5 + random() * 0.4,
  }));
  const dummy = new Object3D();
  const ahead = new Vector3();
  const heading = new Vector3();
  const sideways = new Vector3(1, 0, 0);

  let viewWidth = 1;
  let viewHeight = 1;
  let scale = 1;
  let radius = 1; // of the globe
  let away = 0;
  const pinPlace = new Vector3();
  let baseX = 0;
  let baseY = 0;
  const resize = () => {
    const { clientWidth: w, clientHeight: h } = canvas;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    viewHeight = 2 * camera.position.z * Math.tan(MathUtils.degToRad(camera.fov / 2));
    viewWidth = viewHeight * camera.aspect;
    const wide = window.matchMedia("(min-width: 1024px), (min-width: 640px) and (orientation: landscape)").matches; // as `split` in tailwind.config.ts
    const tablet = !wide && w >= 768;
    // Beside the text on large screens, above it on small ones. There the canvas is taller than the screen.
    const screen = viewHeight * Math.min(1, window.innerHeight / h);
    radius = wide ? Math.min(viewWidth * 0.19, screen * 0.34) : Math.min(viewWidth * 0.36, screen * (tablet ? 0.185 : 0.145));
    baseX = wide ? viewWidth * 0.245 : 0;
    baseY = viewHeight / 2 - screen * (wide ? 0.53 : tablet ? 0.285 : 0.255);
    scale = (radius * 1.2) / WIDTH;
    // The globe stands behind the name. It is larger there, so it looks as large as `radius`.
    away = radius * 1.35;
    const further = (camera.position.z + away) / camera.position.z;
    globe.group.scale.setScalar(radius * further);
    globe.group.position.set(baseX * further, baseY * further, -away);
    globe.resize((radius / viewHeight) * h);
    word.scale.setScalar(scale);
  };

  const pointer = new Vector2(0, 0);
  const smooth = new Vector2(0, 0);
  const touchPoint = new Vector3();
  const raycaster = new Raycaster();
  const plane = new Plane(new Vector3(0, 0, 1), 0);
  let hovering = false;

  // The mouse is kept in screen px, because the canvas moves under it when the page scrolls
  const mouse = new Vector2();
  const setPointer = () => {
    const rect = canvas.getBoundingClientRect();
    const x = ((mouse.x - rect.left) / rect.width) * 2 - 1;
    const y = 1 - ((mouse.y - rect.top) / rect.height) * 2;
    pointer.set(MathUtils.clamp(x, -1, 1), MathUtils.clamp(y, -1, 1));
  };
  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    mouse.set(event.clientX, event.clientY);
    hovering = true;
  };
  const onLeave = () => {
    hovering = false;
    pointer.set(0, 0);
  };
  const onClick = (event: PointerEvent) => {
    mouse.set(event.clientX, event.clientY);
    setPointer();
    raycaster.setFromCamera(pointer, camera);
    const hit = raycaster.intersectObjects(word.children)[0];
    if (event.pointerType !== "mouse") pointer.set(0, 0);
    if (!hit) return;
    // The turn travels outwards from the letter that was pressed
    const from = pieces.find((piece) => piece.mesh === hit.object)!.home.x;
    pieces.forEach((piece) => {
      piece.spin += TAU;
      piece.spinWait = Math.abs(piece.home.x - from) * 0.0016;
    });
  };

  let time = still ? 10 : 0;
  let last = 0;
  let frame = 0;
  let visible = true;
  const targetMain = mainColour.clone();
  const targetGold = goldColour.clone();

  const draw = (delta: number) => {
    time += delta;
    const ease = 1 - Math.exp(-delta * 7);
    if (hovering) setPointer();
    smooth.lerp(pointer, still ? 1 : ease);
    lacquer.color.lerp(targetMain, still ? 1 : ease * 0.6);
    metal.color.lerp(targetGold, still ? 1 : ease * 0.6);

    const scroll = still ? 0 : MathUtils.clamp(window.scrollY / Math.max(canvas.clientHeight, 1), 0, 1);
    raycaster.setFromCamera(smooth, camera);
    raycaster.ray.intersectPlane(plane, touchPoint);

    word.position.set(baseX, baseY + (still ? 0 : Math.sin(time * 0.8) * 0.06) + scroll * 1.2, 0);
    word.rotation.set(-0.08 - smooth.y * 0.12 + scroll * 0.5, -0.16 + smooth.x * 0.26, 0);

    pieces.forEach((piece, i) => {
      const { mesh, home, isBar } = piece;
      const raw = MathUtils.clamp((time - piece.start) / (isBar ? 0.95 : 1.1), 0, 1);
      const enter = isBar ? bounce(raw) : easeOutBack(raw);

      // Closer to the pointer means a stronger turn
      const dx = touchPoint.x - (baseX + home.x * scale);
      const dy = touchPoint.y - (baseY + home.y * scale);
      const near = hovering && !still ? Math.exp(-(dx * dx + dy * dy) / 1.1) : 0;
      piece.turn.x += (MathUtils.clamp(-dy, -1, 1) * near * 0.55 - piece.turn.x) * ease;
      piece.turn.y += (MathUtils.clamp(dx, -1, 1) * near * 0.75 - piece.turn.y) * ease;
      piece.lift += (near * 34 - piece.lift) * ease;

      if (piece.spinWait > 0) piece.spinWait -= delta;
      else piece.spin -= piece.spin * (1 - Math.exp(-delta * 4.2));

      const side = i % 2 ? 1 : -1;
      mesh.position.set(
        home.x * (1 + scroll * 0.55),
        home.y + (isBar ? (1 - enter) * 420 : (enter - 1) * 330) + scroll * side * 70,
        piece.lift + scroll * side * 160,
      );
      mesh.rotation.set(
        piece.turn.x + (isBar ? piece.spin : (1 - enter) * -1.9) + scroll * side * 0.9,
        piece.turn.y + (isBar ? 0 : piece.spin) + scroll * side * 0.7,
        isBar ? (1 - enter) * 0.5 : 0,
      );
    });

    // Swings from side to side, so Bangladesh always stays in view
    globe.turning.rotation.set(
      -0.12 - smooth.y * 0.1 + scroll * 0.4,
      (still ? 0 : Math.sin(time * 0.16) * 0.3) + smooth.x * 0.22 - scroll * 0.6,
      0,
    );
    globe.update(time, still ? 1 : ease * 0.6, still);
    globe.pin.getWorldPosition(pinPlace).project(camera);
    onPin(((pinPlace.x + 1) / 2) * canvas.clientWidth, ((1 - pinPlace.y) / 2) * canvas.clientHeight);

    // A tilted belt around the globe: in front it passes below the name, at the back it is hidden
    const belt = (radius * 1.12) / 0.655;
    const tilt = 0.5 - smooth.y * 0.12;
    const onBelt = (angle: number, reach: number, target: Vector3) => {
      const near = Math.sin(angle) * reach;
      const x = Math.cos(angle) * reach;
      const y = -near * Math.sin(tilt);
      return target.set(x - y * 0.12, y + x * 0.12, near * Math.cos(tilt));
    };
    bitData.forEach((bit, i) => {
      const angle = bit.angle + time * 0.09 + scroll * 1.6;
      const reach = belt * bit.reach * (1 + scroll * 0.8);
      onBelt(angle, reach, dummy.position);
      // Each bar points along its path
      heading.copy(onBelt(angle + 0.02, reach, ahead)).sub(dummy.position).normalize();
      dummy.quaternion.setFromUnitVectors(sideways, heading);
      dummy.rotateX(bit.turn + time * bit.speed);
      dummy.position.x += baseX;
      dummy.position.y += baseY + bit.rise * belt;
      dummy.scale.setScalar(bit.size * radius * 0.2 * MathUtils.smoothstep(time, 0.6 + i * 0.02, 1.8 + i * 0.02));
      dummy.updateMatrix();
      bits[i % 2].setMatrixAt(i >> 1, dummy.matrix);
    });
    bits.forEach((mesh) => (mesh.instanceMatrix.needsUpdate = true));
    renderer.render(scene, camera);
  };

  const loop = (now: number) => {
    draw(Math.min((now - (last || now)) / 1000, 0.05));
    last = now;
    frame = requestAnimationFrame(loop);
  };
  const run = () => {
    cancelAnimationFrame(frame);
    last = 0;
    if (visible && !still) frame = requestAnimationFrame(loop);
  };

  resize();
  draw(0);
  run();

  const sizes = new ResizeObserver(() => {
    resize();
    if (still) draw(0);
  });
  sizes.observe(canvas);
  // No work while the hero is off screen
  const seen = new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    run();
  });
  seen.observe(canvas);
  if (!still) {
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
    canvas.addEventListener("click", onClick as EventListener);
  }

  return {
    setColours: (next) => {
      targetMain.copy(nameColour(next.main));
      targetGold.set(next.gold);
      globe.setColours(next);
      if (still) draw(0);
    },
    dispose: () => {
      cancelAnimationFrame(frame);
      sizes.disconnect();
      seen.disconnect();
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      canvas.removeEventListener("click", onClick as EventListener);
      pieces.forEach(({ mesh }) => mesh.geometry.dispose());
      bits.forEach((mesh) => mesh.dispose());
      bitGeometry.dispose();
      globe.dispose();
      lacquer.dispose();
      metal.dispose();
      room.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
};
