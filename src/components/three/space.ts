import {
  BufferAttribute,
  BufferGeometry,
  Color,
  LineSegments,
  MathUtils,
  Mesh,
  PerspectiveCamera,
  PlaneGeometry,
  Points,
  Scene,
  ShaderMaterial,
  Vector2,
  WebGLRenderer,
} from "three";
import { planetMaker } from "./planets";

export type SpaceColours = { main: string; gold: string; ink: string; paper: string; dark: boolean };
export type Space = { setColours: (colours: SpaceColours) => void; dispose: () => void };

const DEPTH = 90; // how far the stars reach
const PLANET_Z = -26;

const noise = /* glsl */ `
  float hash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
  float noise(vec2 p) {
    vec2 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
  }
  float fbm(vec2 p) { return noise(p) * 0.55 + noise(p * 2.1 + 4.0) * 0.3 + noise(p * 4.3 + 9.0) * 0.15; }
`;

// Stars fly towards the camera. Those near the pointer are pushed aside and grow.
const starVertex = /* glsl */ `
  attribute float aSize;
  attribute float aTone;
  attribute float aSeed;
  attribute float aEnd;
  uniform float uTravel, uTime, uWarp, uScale, uAspect, uHover;
  uniform vec2 uPointer;
  varying float vAlpha;
  varying float vTone;
  void main() {
    vec3 p = position;
    p.z = mod(p.z + uTravel, ${DEPTH.toFixed(1)}) - ${DEPTH.toFixed(1)};
    float fade = smoothstep(-${DEPTH.toFixed(1)}, -58.0, p.z) * (1.0 - smoothstep(-20.0, -9.0, p.z));
    p.z -= aEnd * uWarp;
    vec4 mv = viewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    vec2 away = (gl_Position.xy / gl_Position.w - uPointer) * vec2(uAspect, 1.0);
    float near = exp(-dot(away, away) * 11.0) * uHover;
    gl_Position.xy += normalize(away + 0.0001) / vec2(uAspect, 1.0) * near * 0.09 * gl_Position.w;
    gl_PointSize = min(aSize * uScale / -mv.z, uScale * 0.009) * (1.0 + near * 1.8);
    vAlpha = fade * (0.7 + 0.3 * sin(uTime * (0.6 + aSeed * 1.8) + aSeed * 40.0)) * (1.0 + near);
    vTone = aTone;
  }
`;
const tone = /* glsl */ `
  uniform vec3 uStar, uMain, uGold;
  vec3 tone(float t) { return t < 0.68 ? uStar : t < 0.86 ? uGold : uMain; }
`;

const makeStars = (count: number) => {
  const random = MathUtils.seededRandom;
  random(11);
  const points = { position: [] as number[], aSize: [] as number[], aTone: [] as number[], aSeed: [] as number[], aEnd: [] as number[] };
  const lines = { position: [] as number[], aSize: [] as number[], aTone: [] as number[], aSeed: [] as number[], aEnd: [] as number[] };
  const add = (to: typeof points, star: number[], end: number) => {
    to.position.push(star[0], star[1], star[2]);
    to.aSize.push(star[3]);
    to.aTone.push(star[4]);
    to.aSeed.push(star[5]);
    to.aEnd.push(end);
  };
  for (let i = 0; i < count; i++) {
    const star = [(random() - 0.5) * 84, (random() - 0.5) * 46, random() * DEPTH, 0.075 + random() ** 4 * 0.2, random(), random()];
    add(points, star, 0);
    if (i % 3 === 0) {
      add(lines, star, 0);
      add(lines, star, 1);
    }
  }
  return [points, lines].map((data) => {
    const geometry = new BufferGeometry();
    Object.entries(data).forEach(([name, values]) =>
      geometry.setAttribute(name, new BufferAttribute(new Float32Array(values), name === "position" ? 3 : 1)),
    );
    return geometry;
  });
};

/** Space behind the whole page. The mouse steers the camera and scrolling flies it forward. */
export const createSpace = (canvas: HTMLCanvasElement, colours: SpaceColours, still: boolean): Space => {
  const renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
  const small = window.innerWidth < 768;
  const ratio = Math.min(window.devicePixelRatio, small ? 1.5 : 1.75);
  renderer.setPixelRatio(ratio);

  const scene = new Scene();
  const camera = new PerspectiveCamera(26, 1, 0.1, 200);

  const shared = {
    uTime: { value: still ? 20 : 0 },
    uTravel: { value: 0 },
    uWarp: { value: 0 },
    uScale: { value: 1 },
    uAspect: { value: 1 },
    uHover: { value: 0 },
    uPointer: { value: new Vector2() },
    uScroll: { value: 0 },
    uStar: { value: new Color() },
    uMain: { value: new Color() },
    uGold: { value: new Color() },
    uShade: { value: new Color() }, // dark side of the planets
    // More colours for the planets, made from the four of the theme
    uRose: { value: new Color() },
    uDusk: { value: new Color() },
    uPale: { value: new Color() },
    uInk: { value: new Color() },
    uGlow: { value: 1 },
    uNight: { value: 0.1 }, // how much colour is left on the dark side
    uStrength: { value: 1 },
    uHaze: { value: 1 },
    uWarm: { value: 0.55 }, // how gold the warm clouds are
  };
  const material = (vertexShader: string, fragmentShader: string, extra = {}) =>
    new ShaderMaterial({ vertexShader, fragmentShader, uniforms: { ...shared, ...extra }, transparent: true, depthWrite: false });

  // Clouds of colour, far away
  const haze = new Mesh(
    new PlaneGeometry(2, 2),
    material(
      `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4(position.xy, 1.0, 1.0); }`,
      `${noise}
       uniform float uTime, uAspect, uScroll, uHaze, uWarm; uniform vec2 uPointer; uniform vec3 uMain, uGold;
       varying vec2 vUv;
       void main() {
         vec2 p = vec2(vUv.x * uAspect, vUv.y) * 1.5 + uPointer * -0.05 + vec2(uTime * 0.006, uScroll * -0.35);
         float bend = fbm(p + 3.0);
         float cloud = smoothstep(0.42, 0.95, fbm(p + bend * 1.6));
         float warm = smoothstep(0.95 - uWarm * 0.727, 0.85, fbm(p * 0.8 + 20.0 - bend));
         gl_FragColor = vec4(mix(uMain, uGold, warm * uWarm), cloud * uHaze);
         #include <colorspace_fragment>
       }`,
    ),
  );
  haze.frustumCulled = false;
  haze.renderOrder = -3;
  scene.add(haze);

  const [starPoints, starLines] = makeStars(small ? 1700 : 5200);
  const stars = new Points(
    starPoints,
    material(
      starVertex,
      `${tone} uniform float uStrength; varying float vAlpha; varying float vTone;
       void main() {
         float d = length(gl_PointCoord - 0.5);
         gl_FragColor = vec4(tone(vTone), smoothstep(0.5, 0.12, d) * vAlpha * uStrength);
         #include <colorspace_fragment>
       }`,
    ),
  );
  const streaks = new LineSegments(
    starLines,
    material(
      starVertex.replace("vAlpha = fade", "vAlpha = (1.0 - aEnd) * min(uWarp * 0.16, 0.75) * fade"),
      `${tone} uniform float uStrength; varying float vAlpha; varying float vTone;
       void main() { gl_FragColor = vec4(tone(vTone), vAlpha * uStrength);
       #include <colorspace_fragment>
       }`,
    ),
  );
  [stars, streaks].forEach((object) => {
    object.frustumCulled = false;
    object.renderOrder = -2;
    scene.add(object);
  });

  // A comet crosses the sky every few seconds
  const comet = {
    uHead: { value: new Vector2(9, 9) },
    uCourse: { value: new Vector2(1, 0) },
    uGlow: { value: 0 },
  };
  const cometMesh = new Mesh(
    new PlaneGeometry(1, 1),
    material(
      `uniform vec2 uHead, uCourse; uniform float uAspect; varying vec2 vUv;
       void main() {
         vUv = uv;
         vec2 side = vec2(-uCourse.y, uCourse.x);
         vec2 p = uHead - uCourse * (1.0 - uv.x) * 0.42 + side * (uv.y - 0.5) * 0.011;
         gl_Position = vec4(p.x / uAspect, p.y, 0.999, 1.0);
       }`,
      `uniform vec3 uStar, uGold; uniform float uGlow; varying vec2 vUv;
       void main() {
         float body = pow(vUv.x, 2.5) * smoothstep(0.5, 0.0, abs(vUv.y - 0.5) / max(vUv.x, 0.05));
         gl_FragColor = vec4(mix(uGold, uStar, vUv.x), body * uGlow);
         #include <colorspace_fragment>
       }`,
      comet,
    ),
  );
  cometMesh.frustumCulled = false;
  cometMesh.renderOrder = -2;
  scene.add(cometMesh);
  let cometAt = 3; // second at which the next one starts
  const cometFrom = new Vector2();
  const moveComet = (time: number) => {
    const age = (time - cometAt) / 1.5;
    if (age > 1) {
      cometAt = time + 4 + Math.random() * 5;
      const right = Math.random() < 0.5;
      comet.uCourse.value.set(right ? 0.86 : -0.86, -0.3 - Math.random() * 0.25).normalize();
      cometFrom.set((right ? -1 : 1) * (0.2 + Math.random() * 0.8) * shared.uAspect.value, 0.55 + Math.random() * 0.5);
    }
    const seen = age > 0 && age < 1 ? age : 0;
    comet.uHead.value.copy(cometFrom).addScaledVector(comet.uCourse.value, seen * 1.7);
    comet.uGlow.value = Math.sin(seen * Math.PI) * brightness * 0.9;
  };

  const makePlanet = planetMaker(material);
  const planets = [...document.querySelectorAll<HTMLElement>("[data-planet]")].map(makePlanet);
  planets.forEach(({ group }) => scene.add(group));
  // Every planet has its own shader. They are prepared in the background, so scrolling to one does not stutter.
  let ready = false;
  let gone = false;

  const targets = { uStar: new Color(), uMain: new Color(), uGold: new Color(), uShade: new Color(), uRose: new Color(), uDusk: new Color(), uPale: new Color(), uInk: new Color() };
  let brightness = 1;
  const setTargets = ({ main, gold, ink, paper, dark }: SpaceColours) => {
    // Dark stars look like dirt on a light sky. There they have the bright main colour.
    targets.uStar.set(dark ? paper : main);
    targets.uMain.set(main);
    targets.uGold.set(gold);
    targets.uPale.set(paper);
    targets.uInk.set(ink);
    // Neighbours of the main colour on the colour wheel. Closer ones on white, where far ones clash with the page.
    const { h, s, l } = new Color(main).getHSL({ h: 0, s: 0, l: 0 });
    if (dark) {
      targets.uRose.setHSL((h + 0.93) % 1, s * 0.85, Math.min(l * 1.2, 0.68));
      targets.uDusk.setHSL((h + 0.74) % 1, s * 0.62, 0.5);
      targets.uShade.set(ink).lerp(new Color("#000000"), 0.45);
    } else {
      targets.uRose.setHSL((h + 0.98) % 1, s * 0.9, 0.66);
      targets.uDusk.setHSL((h + 0.95) % 1, s * 0.7, 0.4);
      targets.uShade.set(ink).lerp(targets.uMain, 0.35);
    }
    shared.uNight.value = dark ? 0.06 : 0.22; // on white the dark side keeps more colour, so it is not a hole
    shared.uGlow.value = dark ? 1 : 0.7;
    brightness = dark ? 1 : 0.85;
    shared.uHaze.value = dark ? 0.24 : 0.27;
    shared.uWarm.value = dark ? 0.55 : 0.95;
  };
  setTargets(colours);
  (Object.keys(targets) as (keyof typeof targets)[]).forEach((name) => shared[name].value.copy(targets[name]));

  let halfHeight = 1;
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    shared.uAspect.value = camera.aspect;
    shared.uScale.value = h * ratio;
    halfHeight = -PLANET_Z * Math.tan(MathUtils.degToRad(camera.fov / 2));
  };

  const pointer = new Vector2();
  const steer = new Vector2();
  // Planets follow most of the camera's move. They shift about 30px at most, so they stay clear of the text.
  const keep = new Vector2(1.5 - 0.03 * PLANET_Z, 0.9 - 0.02 * PLANET_Z).multiplyScalar(0.82);
  let hover = 0;
  const onMove = (event: PointerEvent) => {
    if (event.pointerType !== "mouse") return;
    pointer.set((event.clientX / window.innerWidth) * 2 - 1, 1 - (event.clientY / window.innerHeight) * 2);
    hover = 1;
  };
  const onLeave = () => {
    hover = 0;
    pointer.set(0, 0);
  };

  let scroll = window.scrollY;
  let frame = 0;
  let last = 0;

  const draw = (delta: number) => {
    const ease = still ? 1 : 1 - Math.exp(-delta * 4);
    const before = scroll;
    scroll += (window.scrollY - scroll) * (still ? 1 : 1 - Math.exp(-delta * 7));
    const moved = (scroll - before) / window.innerHeight;
    const speed = delta ? Math.abs(moved) / delta : 0;

    shared.uTime.value += delta;
    shared.uTravel.value = (((shared.uTravel.value + delta * 1.1 + moved * 13) % DEPTH) + DEPTH) % DEPTH;
    shared.uWarp.value += (Math.min(speed * 2.4, 9) - shared.uWarp.value) * ease;
    shared.uScroll.value = scroll / window.innerHeight;
    // Bright at the top, calmer behind the text further down
    shared.uStrength.value = brightness * (1 - 0.5 * MathUtils.smoothstep(shared.uScroll.value, 0.2, 0.9));
    shared.uHover.value += (hover - shared.uHover.value) * ease;
    steer.lerp(pointer, ease);
    shared.uPointer.value.lerp(pointer, still ? 1 : 1 - Math.exp(-delta * 9));
    (Object.keys(targets) as (keyof typeof targets)[]).forEach((name) => shared[name].value.lerp(targets[name], ease));

    // The mouse moves and turns the ship, so near things shift more than far ones
    camera.position.set(steer.x * 1.5, steer.y * 0.9, 0);
    camera.rotation.set(steer.y * 0.02, -steer.x * 0.03, -steer.x * 0.02);

    const time = shared.uTime.value;
    planets.forEach(({ spot, group, turn, driftX, driftY }, i) => {
      const { left, top, width, height } = spot.getBoundingClientRect();
      const reach = width * 1.2 + driftY;
      group.visible = ready && width > 0 && top + height + reach > 0 && top - reach < window.innerHeight;
      if (!group.visible) return;
      const unit = (2 * halfHeight) / window.innerHeight; // one px at the distance of the planets
      group.position.set(
        (left + width / 2 - window.innerWidth / 2 + Math.sin(time * 0.32 + i * 1.9) * driftX) * unit + steer.x * keep.x,
        (window.innerHeight / 2 - top - height / 2 + Math.sin(time * 0.47 + i * 2.7) * driftY) * unit + steer.y * keep.y,
        PLANET_Z,
      );
      group.scale.setScalar((width / 2) * unit);
      group.rotation.set(0.15, 0, (i % 2 ? -0.3 : 0.32) + Math.sin(time * 0.17 + i) * 0.07);
      turn(time);
    });
    if (!still) moveComet(time);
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
    if (!still && !document.hidden) frame = requestAnimationFrame(loop);
  };

  resize();
  draw(0);
  run();
  renderer.compileAsync(scene, camera).then(() => {
    if (gone) return;
    ready = true;
    if (still) draw(0);
  });

  const sizes = new ResizeObserver(() => {
    resize();
    draw(0);
  });
  sizes.observe(canvas);
  document.addEventListener("visibilitychange", run);
  const redraw = () => draw(0);
  if (still) window.addEventListener("scroll", redraw, { passive: true });
  else {
    window.addEventListener("pointermove", onMove);
    document.documentElement.addEventListener("pointerleave", onLeave);
  }

  return {
    setColours: (next) => {
      setTargets(next);
      if (still) draw(0);
    },
    dispose: () => {
      gone = true;
      cancelAnimationFrame(frame);
      sizes.disconnect();
      document.removeEventListener("visibilitychange", run);
      window.removeEventListener("scroll", redraw);
      window.removeEventListener("pointermove", onMove);
      document.documentElement.removeEventListener("pointerleave", onLeave);
      scene.traverse((object) => {
        if (object instanceof Mesh || object instanceof Points || object instanceof LineSegments) {
          object.geometry.dispose();
          (object.material as ShaderMaterial).dispose();
        }
      });
      renderer.dispose();
    },
  };
};
