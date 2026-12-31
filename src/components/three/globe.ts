import {
  BufferAttribute,
  BufferGeometry,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  Group,
  Mesh,
  PlaneGeometry,
  Points,
  RingGeometry,
  ShaderMaterial,
  SphereGeometry,
  TubeGeometry,
  Vector3,
  type IUniform,
} from "three";

/**
 * Which of 9000 evenly spread points lie on land, one bit each. Made from the public domain map of
 * Natural Earth (package world-atlas, land-110m), without Antarctica. `landPoints` spreads them in the same way.
 */
const POINTS = 9000;
const LAND =
  "AAAAAICQEJJCBkJICggIIUMg5gAMhIADMnIAJszMkJhxEvP2ZlNee4t/f+Xt7/2dv7329v73ytp9f3t/f+2tvL2Vt/v3Vt7Oyln5Oysz5+ak3J2VlTNzWmbOyMm5OSE75+70zJyQnzNzen5OzM25OTk35+b03JyWm3Nzem5Oze25OTUn5+b0nJyak3Nzek5Oze25OTUnp+Z23Jyak3Nzam5Ozci4OT0nJ2bUnJyYkzEyek5Pzag4GTGn5ubUnJyYU3FyYkZNyKk4OTGnZsTknJiQUzFiYkZNyYkYMTGnZuTEjJyQkTNiakZMyOgZOSWjZ8TUjJiQUTNiSkZPiKkZMSWjJsSUjJ6SUXNiSkZNyCk5NSWnpsSUnJqSU3NqSk5BiSk5JSWnpMSUnJISU3NKSk5BqSkpJSWjoJSUnJISU1BKSk5BKSkoJSWipJQUnJJSUVJKCkxJKSkoJYWippQUkJJSQ0FKCgxJKSkgNYWCpJQUmJJSQUBqCgwJKSkgJYWCgNQUEBJSQUBKCg8BqSkgJIWCgNQUEIJSUkBoCgkBqSkgFIWAgNAUFoJSQkAoCgkBKSggBIWEgBAUEgJSQEAoCgsBIaAgBIWEgpAQEgJSUlEoKgkBIaEgBKSEghBQEgpSUkEIKAkFIaAoBJSEghBQEApSUkEIKAlFIaAgBJSEggBQEAoKUEEAKEhFBaAgABSAggBQEIoKUEEAKEgFBaAgEBWgggBQEIoKQFEgKkAFAaAgFBWggkBUAAoKQEEgKkJFBaAAFBWggkJUAAqKQAEhKkJFRaCAFBShAkJQAIqKQAEhKABFxaCAFBSBAmJQQAqKQAEhKAAHxaiAFBSBAmJQQAqKQAEhKgBFhKCAFBSAAmJQAAoKQAEpKAAFhKAAFBSAAkJQAAoKQAEpKAAFhKAIFBSBIlJQAAoIQFEoKAAFhKAAFBSBIlBQAIoIQFEoKAJFpaAIFBGBolBQAIoIQBEoIgJFIaAIFBGBolBABIoIQBEoIgJFIagIFBGBIlBEBIoCUBEoIgJFoIgIFAWhIlBEBIoCUBEoAkJFoIgIFAWhIlAEBIrAEREoAkJFoAgIFAEhIlAEBIpAEREoAkJFoAgIFAEjIlAEBIpAERAoAkJEoAgIFAEjIFAEhIhAERAoAEZAoAAIEAAiIFAAhIBAARAgAARAgAAIAAACIEAACAAAARAgAARAgAAIAAACIEAACAAAARAAAAQCAAAQAAACAAAACAAAABAAAAQCAAAQAAACIAAACAAAAAAAAAQAAAAQAAAAACAACAAAACAAAAAAAAAQAAAAQAAACAAAACAAAAAAAAAQAAAAQAAAAAAAACAAAAAAAAAAAAAAQAAAAAAAACAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

const HOME = [23.81, 90.41]; // Dhaka
/** Where the lines start: large cities on every side of the globe. They are decoration, not a list of clients. */
const CITIES = [
  [51.5, -0.1], // London
  [40.7, -74], // New York
  [-33.9, 151.2], // Sydney
  [25.2, 55.3], // Dubai
  [35.7, 139.7], // Tokyo
  [52.5, 13.4], // Berlin
  [1.35, 103.8], // Singapore
  [43.7, -79.4], // Toronto
  [-33.9, 18.4], // Cape Town
  [37.8, -122.4], // San Francisco
];
const TRAVEL = 2.6; // seconds for one line to arrive
const ROUND = 9; // seconds until the same line starts again

const RADIANS = Math.PI / 180;
/** Place on a globe with radius 1. Dhaka's meridian faces the camera. */
const place = (lat: number, lon: number) => {
  const turn = (lon - HOME[1]) * RADIANS;
  return new Vector3(
    Math.cos(lat * RADIANS) * Math.sin(turn),
    Math.sin(lat * RADIANS),
    Math.cos(lat * RADIANS) * Math.cos(turn),
  );
};

const landPoints = () => {
  const bits = atob(LAND);
  const spots: number[] = [];
  for (let i = 0; i < POINTS; i++) {
    if (!(bits.charCodeAt(i >> 3) & (1 << (i & 7)))) continue;
    const lat = Math.asin(1 - (2 * (i + 0.5)) / POINTS) / RADIANS;
    spots.push(...place(lat, i * 137.50776405003785).toArray());
  }
  return new Float32Array(spots);
};

/** The shortest way over the globe. Longer ways rise higher. */
const route = (from: Vector3, to: Vector3) => {
  const angle = from.angleTo(to);
  const height = 0.07 + angle * 0.1;
  const steps = Array.from({ length: 41 }, (_, i) => {
    const t = i / 40;
    return from
      .clone()
      .multiplyScalar(Math.sin((1 - t) * angle))
      .addScaledVector(to, Math.sin(t * angle))
      .divideScalar(Math.sin(angle))
      .multiplyScalar(1.004 + height * Math.sin(Math.PI * t));
  });
  return new TubeGeometry(new CatmullRomCurve3(steps), 90, 0.0062, 6);
};

export type GlobeColours = { main: string; gold: string; ink: string; paper: string; dark: boolean };

/** A globe of dots with lines that travel from other countries to Bangladesh. Radius 1. */
export const createGlobe = (colours: GlobeColours, pixelRatio: number) => {
  const group = new Group();
  const shared: Record<string, IUniform> = {
    uMain: { value: new Color() },
    uGold: { value: new Color() },
    uBody: { value: new Color() },
    uLand: { value: new Color() },
    uSize: { value: 1 },
    uDay: { value: 0 }, // 1 in white mode
  };
  const targets = { uMain: new Color(), uGold: new Color(), uBody: new Color(), uLand: new Color() };
  const setColours = ({ main, gold, ink, paper, dark }: GlobeColours) => {
    targets.uMain.set(main);
    targets.uGold.set(gold);
    // Dark in both modes: the name, the land and the gold lines stand out on it. On white it is a little warmer.
    targets.uBody.set(ink).lerp(dark ? new Color("#000000") : targets.uMain, dark ? 0.35 : 0.04);
    targets.uLand.set(main).lerp(new Color(paper), dark ? 0.25 : 0.4);
    shared.uDay.value = dark ? 0 : 1;
  };
  setColours(colours);
  const fade = (amount: number) =>
    (Object.keys(targets) as (keyof typeof targets)[]).forEach((key) => shared[key].value.lerp(targets[key], amount));
  fade(1);

  const material = (vertexShader: string, fragmentShader: string, extra: Record<string, IUniform> = {}) =>
    new ShaderMaterial({
      vertexShader,
      fragmentShader: `uniform vec3 uMain, uGold, uBody, uLand; uniform float uDay; ${fragmentShader}`,
      uniforms: { ...shared, ...extra },
      transparent: true,
      depthWrite: false,
    });

  // The body hides what is behind the globe
  const body = new Mesh(
    new SphereGeometry(0.995, 72, 48),
    material(
      `varying vec3 vN, vV; void main() {
         vec4 at = modelViewMatrix * vec4(position, 1.0);
         vN = normalize(normalMatrix * normal); vV = normalize(-at.xyz);
         gl_Position = projectionMatrix * at; }`,
      `varying vec3 vN, vV; void main() {
         float facing = max(dot(normalize(vN), normalize(vV)), 0.0);
         float sun = smoothstep(-0.5, 1.0, dot(normalize(vN), normalize(vec3(-0.6, 0.7, 0.4))));
         vec3 colour = mix(uBody, uMain, pow(1.0 - facing, 3.4) * (0.2 + 0.6 * sun));
         gl_FragColor = vec4(colour, smoothstep(0.0, 0.12, facing));
         #include <colorspace_fragment>
       }`,
    ),
  );
  body.material.depthWrite = true;
  body.renderOrder = -3;

  // Light in the air around it. Turned back by the scene, so it always faces the camera.
  const air = new Mesh(
    new PlaneGeometry(3, 3),
    material(
      `varying vec2 vAt; void main() { vAt = position.xy; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      `varying vec2 vAt; void main() {
         float r = length(vAt);
         float side = 0.3 + 0.7 * smoothstep(-0.8, 0.9, dot(vAt / max(r, 0.01), normalize(vec2(-0.6, 0.7))));
         gl_FragColor = vec4(uMain, exp(-max(r - 1.0, 0.0) * 9.0) * smoothstep(1.45, 1.1, r) * side * mix(0.42, 0.16, uDay));
         #include <colorspace_fragment>
       }`,
    ),
  );
  air.renderOrder = -4;

  const dots = new BufferGeometry();
  dots.setAttribute("position", new BufferAttribute(landPoints(), 3));
  const land = new Points(
    dots,
    material(
      `uniform float uSize; varying float vFacing; void main() {
         vec4 at = modelViewMatrix * vec4(position, 1.0);
         vFacing = dot(normalize(normalMatrix * position), normalize(-at.xyz));
         gl_PointSize = uSize * (0.55 + 0.45 * max(vFacing, 0.0));
         gl_Position = projectionMatrix * at; }`,
      `varying float vFacing; void main() {
         float round = smoothstep(0.5, 0.36, length(gl_PointCoord - 0.5));
         gl_FragColor = vec4(uLand, round * smoothstep(0.02, 0.4, vFacing) * 0.9);
         #include <colorspace_fragment>
       }`,
    ),
  );
  land.renderOrder = -2;

  const home = place(HOME[0], HOME[1]);
  const lines = CITIES.map(([lat, lon], i) => {
    const mesh = new Mesh(
      route(place(lat, lon), home),
      material(
        `varying float vAlong; void main() { vAlong = uv.x; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
        `uniform float uHead, uFade; varying float vAlong; void main() {
           float gone = uHead - vAlong; // how long ago the light passed here
           float way = step(0.0, gone) * mix(0.34, 0.5, uDay);
           float tail = step(0.0, gone) * exp(-gone * 7.0);
           vec3 colour = mix(uGold, vec3(1.0), smoothstep(0.75, 1.0, tail) * 0.6);
           gl_FragColor = vec4(colour, max(way, tail) * uFade);
           #include <colorspace_fragment>
         }`,
        { uHead: { value: 0 }, uFade: { value: 0 } },
      ),
    );
    mesh.renderOrder = -1;
    return { mesh, start: (i * ROUND) / CITIES.length };
  });

  // Bangladesh: a gold point, and a ring that spreads each time a line arrives
  const pin = new Mesh(
    new SphereGeometry(0.026, 20, 14),
    material(
      `void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      `void main() { gl_FragColor = vec4(uGold, 1.0);
         #include <colorspace_fragment>
       }`,
    ),
  );
  pin.position.copy(home);
  const ringShape = new RingGeometry(0.86, 1, 48);
  const ring = new Mesh(
    ringShape,
    material(
      `void main() { gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
      `uniform float uFade; void main() { gl_FragColor = vec4(uGold, uFade);
         #include <colorspace_fragment>
       }`,
      { uFade: { value: 0 } },
    ),
  );
  ring.material.side = DoubleSide;
  ring.position.copy(home).multiplyScalar(1.006);
  ring.lookAt(home.clone().multiplyScalar(2));

  const turning = new Group();
  turning.add(body, land, pin, ring, ...lines.map(({ mesh }) => mesh));
  group.add(air, turning);

  return {
    group,
    turning,
    /** Dhaka, for the label */
    pin,
    setColours,
    /** `size` is the radius on screen in px */
    resize: (size: number) => (shared.uSize.value = Math.max(size * 0.0165, 2) * pixelRatio),
    update: (time: number, ease: number, still: boolean) => {
      fade(ease);
      let since = ROUND;
      lines.forEach(({ mesh, start }) => {
        const { uHead, uFade } = mesh.material.uniforms;
        // On a still picture every line is complete
        const now = still ? TRAVEL : time - 1.6 - start;
        const t = now < 0 ? 0 : now % ROUND;
        const way = Math.min(t / TRAVEL, 1);
        // Slows down before landing. Runs on past the end, so the tail also arrives.
        uHead.value = still ? 1.6 : (1 - (1 - way) ** 2) + Math.max(t - TRAVEL, 0) * 0.5;
        uFade.value = still ? 1 : Math.min(t * 4, 1) * Math.min(Math.max((ROUND - 2.5 - t) / 1.5, 0), 1);
        if (now >= TRAVEL && t >= TRAVEL) since = Math.min(since, t - TRAVEL);
      });
      const spread = still ? 0.5 : Math.min(since / 0.9, 1);
      ring.scale.setScalar(0.03 + spread * 0.15);
      ring.material.uniforms.uFade.value = (1 - spread) * 0.9;
    },
    dispose: () =>
      group.traverse((part) => {
        if (part instanceof Mesh || part instanceof Points) {
          part.geometry.dispose();
          part.material.dispose();
        }
      }),
  };
};
