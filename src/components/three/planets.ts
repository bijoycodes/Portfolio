import {
  DodecahedronGeometry,
  DoubleSide,
  Group,
  IcosahedronGeometry,
  InstancedMesh,
  MathUtils,
  Mesh,
  Object3D,
  PlaneGeometry,
  RingGeometry,
  ShaderMaterial,
  SphereGeometry,
  type BufferGeometry,
  type IUniform,
} from "three";

export type PlanetKind =
  | "storm"
  | "crater"
  | "marble"
  | "lava"
  | "ice"
  | "ocean"
  | "crystal"
  | "desert"
  | "mist"
  | "saturn"
  | "eclipse";
export type RingKind = "bands" | "thin" | "belt";

const noise3 = /* glsl */ `
  float hash3(vec3 p) { p = fract(p * vec3(0.1031, 0.1030, 0.0973)); p += dot(p, p.yxz + 33.33); return fract((p.x + p.y) * p.z); }
  float noise3(vec3 p) {
    vec3 i = floor(p), f = fract(p);
    f = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(mix(hash3(i), hash3(i + vec3(1, 0, 0)), f.x), mix(hash3(i + vec3(0, 1, 0)), hash3(i + vec3(1, 1, 0)), f.x), f.y),
      mix(mix(hash3(i + vec3(0, 0, 1)), hash3(i + vec3(1, 0, 1)), f.x), mix(hash3(i + vec3(0, 1, 1)), hash3(i + 1.0), f.x), f.y),
      f.z);
  }
  float fbm3(vec3 p) { return noise3(p) * 0.52 + noise3(p * 2.03 + 5.1) * 0.27 + noise3(p * 4.1 + 11.3) * 0.14 + noise3(p * 8.3 + 23.0) * 0.07; }
  // Lines where the noise changes sides: cracks and rivers
  float vein(vec3 p) { return 1.0 - abs(noise3(p) * 2.0 - 1.0); }
  // Round holes with a raised edge
  float craters(vec3 p) {
    vec3 cell = floor(p), f = fract(p);
    float height = 0.0;
    for (int x = -1; x <= 1; x++) for (int y = -1; y <= 1; y++) for (int z = -1; z <= 1; z++) {
      vec3 g = vec3(x, y, z);
      vec3 id = cell + g;
      vec3 centre = g + 0.2 + 0.6 * vec3(hash3(id), hash3(id + 7.7), hash3(id + 15.1));
      float d = length(f - centre) / (0.22 + 0.3 * hash3(id + 3.3));
      height += smoothstep(1.35, 1.0, d) * 0.45 - smoothstep(1.0, 0.55, d);
    }
    return height;
  }
`;

type Surface = {
  /** `float relief(vec3 p)`: height of the ground. Mountains and holes catch the light. */
  relief?: string;
  bump?: number;
  /** Sets colour, glow (0 to 1, shines on the dark side too) and shine (wet or icy) */
  paint: string;
  /** Colour of the air around the planet, and how strong it glows */
  air: string;
  halo: number;
};

const surfaces: Record<PlanetKind, Surface> = {
  storm: {
    air: "uRose",
    halo: 0.55,
    paint: `
      float w = fbm3(vec3(p.x * 1.8, p.y * 4.0, p.z * 1.8) + uSeed);
      float w2 = fbm3(p * 3.2 + w * 2.8);
      float y = p.y * 8.0 + (w - 0.5) * 3.2 + (w2 - 0.5) * 1.2;
      float wide = sin(y) * 0.5 + 0.5, fine = sin(y * 3.3 + w2 * 6.0) * 0.5 + 0.5;
      colour = mix(uMain * 0.62, uMain, smoothstep(0.1, 0.55, wide));
      colour = mix(colour, mix(uMain, uGold, 0.55), smoothstep(0.6, 1.0, wide) * 0.75);
      colour = mix(colour, uPale, smoothstep(0.72, 1.0, fine) * wide * 0.4);
      vec3 from = (p - normalize(vec3(0.45, -0.3, 0.8))) * vec3(1.0, 1.8, 1.0);
      float eye = length(from);
      float swirl = sin(eye * 34.0 - atan(from.y, from.x) * 2.0) * 0.5 + 0.5;
      colour = mix(colour, mix(uGold, uPale, swirl * 0.7), smoothstep(0.42, 0.3, eye) * 0.85);`,
  },
  crater: {
    air: "uGold",
    halo: 0.25,
    bump: 0.09,
    relief: `return craters(p * 2.6 + uSeed) + craters(p * 5.5 + 3.0) * 0.4 + fbm3(p * 5.0) * 0.6;`,
    paint: `colour = mix(mix(uGold, uInk, 0.45), mix(uGold, uPale, 0.45), smoothstep(-0.7, 0.8, h));`,
  },
  marble: {
    air: "uRose",
    halo: 0.45,
    paint: `
      // Ink stirred in water: the noise bends itself twice
      vec3 q = p * vec3(0.9, 1.5, 0.9) + uSeed;
      vec3 one = vec3(noise3(q * 1.3 + uTime * 0.015), noise3(q * 1.3 + 5.2), noise3(q * 1.3 + 9.7));
      vec3 two = vec3(noise3(q + one * 2.6 + 1.7), noise3(q + one * 2.6 + 8.3), one.x);
      float flow = noise3(q + two * 3.0) * 0.8 + fbm3(q * 3.0 + two * 2.0) * 0.2;
      float ribbon = sin(flow * 24.0) * 0.5 + 0.5;
      colour = mix(uPale, mix(uGold, uPale, 0.35), smoothstep(0.2, 0.42, flow));
      colour = mix(colour, mix(uMain, uRose, 0.5), smoothstep(0.42, 0.56, flow));
      colour = mix(colour, mix(uDusk, uInk, 0.35), smoothstep(0.6, 0.74, flow));
      colour = mix(colour, uPale, smoothstep(0.86, 1.0, ribbon) * 0.45);
      shine = 0.6;`,
  },
  lava: {
    air: "mix(uMain, uGold, 0.35)",
    halo: 0.75,
    bump: 0.12,
    relief: `return fbm3(p * 3.6 + uSeed) - pow(vein(p * 2.4 + uSeed + fbm3(p * 3.0) * 0.8), 9.0) * 0.6;`,
    paint: `
      float warp = fbm3(p * 3.0) * 0.8;
      float crack = pow(vein(p * 2.4 + uSeed + warp), 11.0) + pow(vein(p * 5.0 + 9.0 + warp), 16.0) * 0.55;
      float pulse = 0.8 + 0.2 * sin(uTime * 1.3 + noise3(p * 2.0) * 9.0);
      float heat = clamp(crack * pulse, 0.0, 1.0);
      colour = mix(uInk * 0.8, mix(uInk, uMain, 0.4), fbm3(p * 5.0 + 2.0));
      colour = mix(colour, mix(uMain, uGold, smoothstep(0.35, 0.95, heat)), smoothstep(0.08, 0.5, heat));
      glow = smoothstep(0.08, 0.6, heat);`,
  },
  ice: {
    air: "mix(uPale, mix(uDusk, uGold, step(0.1, uNight) * 0.75), 0.45)",
    halo: 0.6,
    bump: 0.018,
    relief: `return -pow(vein(p * 1.7 + uSeed + fbm3(p * 3.0) * 0.25), 30.0) * 1.4 + fbm3(p * 5.0) * 0.8;`,
    paint: `
      vec3 cold = mix(uDusk, uGold, step(0.1, uNight) * 0.75); // ivory with amber cracks in white mode
      float bend = fbm3(p * 3.0) * 0.25;
      float deep = pow(vein(p * 1.7 + uSeed + bend), 30.0);
      float thin = pow(vein(p * 3.7 + 6.0 + bend), 44.0) * 0.6 + pow(vein(p * 7.0 + 2.0), 50.0) * 0.3;
      float sheet = fbm3(p * 1.5 + 3.0);
      colour = mix(mix(cold, uPale, 0.38), mix(cold, uPale, 0.86), smoothstep(0.3, 0.62, sheet));
      colour = mix(colour, mix(cold, uRose, 0.35), clamp(deep + thin, 0.0, 1.0) * 0.8);
      colour = mix(colour, vec3(1.0), smoothstep(0.6, 0.78, abs(p.y) + sheet * 0.25 - 0.1) * 0.9);
      shine = 0.9;`,
  },
  ocean: {
    air: "mix(uDusk, uPale, 0.25)",
    halo: 0.85,
    bump: 0.045,
    relief: `float land = fbm3(p * 1.5 + uSeed); return smoothstep(0.52, 0.56, land) * (0.4 + fbm3(p * 5.0));`,
    paint: `
      float land = fbm3(p * 1.5 + uSeed);
      float coast = smoothstep(0.52, 0.53, land);
      vec3 sea = mix(uDusk * 0.42, mix(uDusk, uPale, 0.12), smoothstep(0.36, 0.52, land));
      vec3 ground = mix(mix(uGold, uPale, 0.15), mix(uMain, uInk, 0.2), smoothstep(0.54, 0.68, land));
      colour = mix(sea, ground, coast);
      colour = mix(colour, uPale, smoothstep(0.84, 0.9, abs(p.y) + (land - 0.5) * 0.3));
      // Clouds in long streaks, driven by the wind
      vec3 wind = p * vec3(1.5, 4.4, 1.5) + vec3(uTime * 0.04, 3.0, uTime * 0.02);
      float cloud = smoothstep(0.54, 0.72, fbm3(wind + noise3(wind * 0.8) * 1.4));
      colour = mix(colour, vec3(1.0), cloud * 0.8);
      shine = (1.0 - coast) * (1.0 - cloud) * 1.3;`,
  },
  crystal: {
    air: "uGold",
    halo: 0.5,
    paint: `
      float facet = noise3(vFlat * 4.3 + uSeed);
      colour = facet < 0.36 ? uMain : facet < 0.52 ? mix(uMain, uGold, 0.5) : facet < 0.68 ? uRose : mix(uGold, uPale, 0.25);
      colour *= 0.85 + 0.3 * noise3(vFlat * 11.0);
      shine = 1.0;`,
  },
  desert: {
    air: "mix(uGold, uMain, 0.4)",
    halo: 0.5,
    bump: 0.02,
    relief: `
      float bend = fbm3(p * 1.5 + uSeed);
      float dunes = sin((p.y * 1.5 + p.x * 0.35 + bend * 0.9) * 30.0) * 0.5 + 0.5;
      return dunes * smoothstep(0.4, 0.56, bend) - smoothstep(0.93, 1.0, vein(p * 1.2 + bend * 0.7 + 2.0)) * 2.5;`,
    paint: `
      float bend = fbm3(p * 1.5 + uSeed);
      float dunes = sin((p.y * 1.5 + p.x * 0.35 + bend * 0.9) * 30.0) * 0.5 + 0.5;
      float canyon = smoothstep(0.9, 1.0, vein(p * 1.2 + bend * 0.7 + 2.0));
      colour = mix(mix(uGold, uMain, 0.62), mix(uGold, uPale, 0.35), smoothstep(0.34, 0.62, bend));
      colour *= 0.9 + 0.14 * dunes * smoothstep(0.4, 0.56, bend);
      colour = mix(colour, mix(uMain, uInk, 0.6), canyon * 0.85);
      colour = mix(colour, uPale, smoothstep(0.93, 0.97, abs(p.y) + bend * 0.08) * 0.85);`,
  },
  mist: {
    air: "uDusk",
    halo: 0.95,
    paint: `
      float soft = fbm3(p * vec3(1.2, 2.6, 1.2) + vec3(uTime * 0.03, 0.0, 0.0) + uSeed);
      colour = mix(uDusk, uRose, smoothstep(-0.7, 0.6, p.y + (soft - 0.5) * 1.6));
      colour = mix(colour, uPale, smoothstep(0.5, 0.8, soft) * 0.45);`,
  },
  saturn: {
    air: "uGold",
    halo: 0.4,
    paint: `
      float y = p.y + (noise3(p * vec3(1.5, 6.0, 1.5)) - 0.5) * 0.05;
      float bands = noise3(vec3(y * 11.0, 2.0, 7.0)) * 0.65 + noise3(vec3(y * 29.0, 5.0, 1.0)) * 0.35;
      colour = mix(mix(uGold, uMain, 0.32), mix(uGold, uPale, 0.7), smoothstep(0.25, 0.75, bands));
      colour *= 0.93 + 0.14 * fbm3(p * vec3(3.0, 16.0, 3.0));`,
  },
  eclipse: {
    air: "mix(uGold, uMain, 0.4)",
    halo: 1.7,
    paint: `
      colour = mix(uInk * 0.55, uInk, fbm3(p * 3.0 + uSeed));
      // Lights of cities on the night side
      float town = smoothstep(0.55, 0.7, fbm3(p * 2.6 + 4.0)) * smoothstep(0.72, 0.86, noise3(p * 34.0));
      colour = mix(colour, uGold, town);
      glow = town;`,
  },
};

const vertex = /* glsl */ `
  varying vec3 vNormal2, vSpot, vView, vFlat;
  void main() {
    vec4 local = vec4(position, 1.0);
    vec3 n = normal;
    #ifdef USE_INSTANCING
      local = instanceMatrix * local;
      n = mat3(instanceMatrix) * n;
    #endif
    vNormal2 = normalize(mat3(modelMatrix) * n);
    vSpot = position;
    vFlat = normal;
    vec4 world = modelMatrix * local;
    vView = normalize(cameraPosition - world.xyz);
    gl_Position = projectionMatrix * viewMatrix * world;
  }
`;

const SUN = "normalize(vec3(-0.8, 0.7, 0.3))";
const colours = "uniform vec3 uMain, uGold, uShade, uRose, uDusk, uPale, uInk;";

const fragment = (kind: PlanetKind) => {
  const { relief, bump, paint, air } = surfaces[kind];
  return /* glsl */ `
    ${noise3} ${colours}
    uniform float uTime, uSeed, uNight;
    uniform mat4 modelMatrix;
    varying vec3 vNormal2, vSpot, vView, vFlat;
    ${relief ? `float relief(vec3 p) { ${relief} }` : ""}
    void main() {
      vec3 p = normalize(vSpot), view = normalize(vView), n = normalize(vNormal2);
      vec3 sun = ${SUN};
      float h = 0.0, glow = 0.0, shine = 0.0;
      ${
        relief
          ? `h = relief(p);
             const float e = 0.012;
             vec3 slope = (vec3(relief(p + vec3(e, 0, 0)), relief(p + vec3(0, e, 0)), relief(p + vec3(0, 0, e))) - h) / e;
             slope -= dot(slope, p) * p;
             n = normalize(mat3(modelMatrix) * (p - slope * ${bump!.toFixed(3)}));`
          : ""
      }
      vec3 colour;
      ${paint}
      float day = dot(normalize(vNormal2), sun);
      float light = smoothstep(-0.05, 0.9, dot(n, sun)) * smoothstep(-0.3, 0.12, day);
      float facing = max(dot(normalize(vNormal2), view), 0.0);
      float edge = pow(1.0 - facing, 2.6);
      vec3 body = ${kind === "eclipse" ? "colour" : "mix(mix(uShade, colour, uNight), colour, light)"};
      // Low sun colours the line between day and night
      ${kind === "eclipse" ? "" : `body = mix(body, ${air}, smoothstep(0.35, 0.0, abs(day - 0.05)) * 0.14);`}
      body += pow(max(dot(reflect(-sun, n), view), 0.0), 26.0) * shine * 0.55;
      body = mix(body, ${air}, edge * smoothstep(-0.2, 0.75, day) * 0.85);
      body = mix(body, colour, glow);
      gl_FragColor = vec4(body, ${kind === "crystal" ? "1.0" : "smoothstep(0.0, 0.1, facing)"});
      #include <colorspace_fragment>
    }`;
};

type MakeMaterial = (vertexShader: string, fragmentShader: string, extra?: Record<string, IUniform>) => ShaderMaterial;
export type Planet = {
  spot: HTMLElement;
  group: Group;
  /** Moves the parts of the planet to where they are at this time */
  turn: (time: number) => void;
  driftX: number;
  driftY: number;
};

/** Builds planets. Every PlanetSpot on the page gets one. */
export const planetMaker = (material: MakeMaterial) => {
  const sphere = new SphereGeometry(1, 64, 48);
  const plane = new PlaneGeometry(2, 2);
  const disc = new RingGeometry(1.4, 2.25, 160, 1);
  // Without shared corners every side gets its own direction, so it stays flat
  const flat = (geometry: BufferGeometry) => {
    geometry.computeVertexNormals();
    return geometry;
  };
  const gem = flat(new IcosahedronGeometry(1, 1));
  const stone = flat(new DodecahedronGeometry(1, 0));

  const ball = (kind: PlanetKind, seed: number, geometry: BufferGeometry = sphere) => {
    const surface = material(vertex, fragment(kind), { uSeed: { value: seed } });
    surface.depthWrite = true;
    return new Mesh(geometry, surface);
  };

  /** Soft light in the air around the planet, stronger on the side of the sun */
  const halo = (kind: PlanetKind) => {
    const mesh = new Mesh(
      plane,
      material(
        `varying vec2 vPlace; void main() { vPlace = position.xy * 1.6; gl_Position = projectionMatrix * modelViewMatrix * vec4(position.xy * 1.6, 0.0, 1.0); }`,
        `${colours} uniform float uGlow, uNight; varying vec2 vPlace;
         void main() {
           float r = length(vPlace);
           float side = 0.35 + 0.65 * smoothstep(-0.7, 0.9, dot(vPlace / max(r, 0.01), normalize(vec2(-0.8, 0.7))));
           float air = exp(-max(r - 0.97, 0.0) * ${kind === "eclipse" ? "5.5" : "8.5"}) * smoothstep(1.6, 1.15, r);
           gl_FragColor = vec4(${surfaces[kind].air}, clamp(air * side * ${(surfaces[kind].halo * 0.55).toFixed(3)}, 0.0, 1.0) * uGlow);
           #include <colorspace_fragment>
         }`,
      ),
    );
    mesh.renderOrder = -1;
    return mesh;
  };

  const ring = (kind: Exclude<RingKind, "belt">) => {
    const bands =
      kind === "thin"
        ? `float a = smoothstep(0.035, 0.012, abs(vR - 1.62)) + smoothstep(0.02, 0.006, abs(vR - 1.78)) * 0.6;
           vec3 colour = mix(uPale, uRose, 0.3 + uNight * 2.0);`
        : `float grain = noise3(vec3(vR * 26.0, 1.0, 1.0)) * 0.6 + noise3(vec3(vR * 70.0, 4.0, 1.0)) * 0.4;
           float gap = smoothstep(0.012, 0.035, abs(vR - 1.93)); // dark gap between the two parts
           float a = (0.3 + 0.75 * grain) * gap * smoothstep(1.4, 1.5, vR) * smoothstep(2.25, 2.17, vR) * 0.85;
           a *= 0.75 + 0.35 * noise3(vec3(vPlace * 2.5, 3.0));
           vec3 colour = mix(mix(uGold, uMain, 0.35), uPale, smoothstep(1.5, 2.1, vR) * 0.6 * grain + 0.15);`;
    const surface = material(
      `varying float vR; varying vec2 vPlace; varying vec3 vOff;
       void main() {
         vR = length(position.xy); vPlace = position.xy;
         vOff = mat3(modelMatrix) * position / length(modelMatrix[0].xyz);
         gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
       }`,
      `${noise3} ${colours} uniform float uNight; varying float vR; varying vec2 vPlace; varying vec3 vOff;
       void main() {
         ${bands}
         // The planet throws its shadow on the ring
         float along = dot(vOff, ${SUN});
         float shadow = along < 0.0 ? smoothstep(0.92, 1.06, length(vOff - along * ${SUN})) : 1.0;
         gl_FragColor = vec4(mix(uShade, colour, 0.25 + 0.75 * shadow), a * (0.35 + 0.65 * shadow));
         #include <colorspace_fragment>
       }`,
    );
    surface.side = DoubleSide;
    return new Mesh(disc, surface);
  };

  /** Rocks in a wide circle instead of a ring */
  const belt = () => {
    const count = 130;
    const surface = material(vertex, fragment("crystal"), { uSeed: { value: 3 } });
    surface.depthWrite = true;
    const rocks = new InstancedMesh(stone, surface, count);
    const place = new Object3D();
    const random = MathUtils.seededRandom;
    random(5);
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2;
      const far = 1.5 + (random() + random()) * 0.33;
      place.position.set(Math.cos(angle) * far, (random() - 0.5) * 0.12, Math.sin(angle) * far);
      place.rotation.set(random() * 6, random() * 6, 0);
      place.scale.setScalar(0.014 + random() ** 3 * 0.055);
      place.updateMatrix();
      rocks.setMatrixAt(i, place.matrix);
    }
    rocks.frustumCulled = false;
    return rocks;
  };

  return (spot: HTMLElement, i: number): Planet => {
    const kind = spot.dataset.planet as PlanetKind;
    const group = new Group();
    const body = ball(kind, 3 + i * 1.7, kind === "crystal" ? gem : sphere);
    group.add(halo(kind), body);
    const parts: ((time: number) => void)[] = [(time) => (body.rotation.y = time * 0.22 + i)];

    const ringKind = spot.dataset.ring as RingKind | undefined;
    if (ringKind === "belt") {
      const rocks = belt();
      const tilt = new Group();
      tilt.rotation.set(0.32, 0, 0);
      tilt.add(rocks);
      group.add(tilt);
      parts.push((time) => (rocks.rotation.y = time * 0.14));
    } else if (ringKind) {
      const first = ring(ringKind);
      first.rotation.set(-1.25, 0.25, 0);
      group.add(first);
      parts.push((time) => (first.rotation.z = time * 0.16));
      if (ringKind === "thin") {
        // The second one crosses the first
        const second = ring("thin");
        second.scale.setScalar(1.12);
        group.add(second);
        parts.push((time) => second.rotation.set(-1.2 + Math.sin(time * 0.2) * 0.12, -0.75, 0));
      }
    }
    if (spot.dataset.moon) {
      const orbit = new Group();
      const moon = ball("crater", 9 + i);
      moon.scale.setScalar(0.13);
      moon.position.x = 1.5;
      orbit.rotation.x = 0.45;
      orbit.add(moon);
      group.add(orbit);
      parts.push((time) => (orbit.rotation.y = time * 0.45 + i));
    }

    const [driftX, driftY] = (spot.dataset.drift ?? "0,0").split(",").map(Number);
    return { spot, group, driftX, driftY, turn: (time) => parts.forEach((part) => part(time)) };
  };
};
