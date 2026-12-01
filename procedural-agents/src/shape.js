// Parametric mapping: agent state -> shape.
//
// Identity sets the base outline: personality gives the number of lobes, how
// deep they are (curvature) and how regular they are (symmetry); the seed
// gives each agent its own irregularities. Evolution changes how that outline
// develops: density adds layers, sharpness turns rounded lobes into points,
// and overall maturity sets the size.
//
// Everything here is pure and deterministic: the same state and time always
// give the same shape.

import { maturity } from "./state.js";

const TAU = Math.PI * 2;
const MAX_LAYERS = 16;

/** Small seeded random number generator (mulberry32). */
function seededRandom(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const wobbleCache = new Map();

/** Low-frequency harmonics that make an agent irregular in its own way. */
function wobbles(seed) {
  if (!wobbleCache.has(seed)) {
    const random = seededRandom(seed);
    wobbleCache.set(
      seed,
      [2, 3, 5].map((frequency) => ({ frequency, amplitude: random(), phase: random() * TAU })),
    );
  }
  return wobbleCache.get(seed);
}

/**
 * A lobe wave in [-1, 1]. At sharpness 0 it is a plain cosine; as sharpness
 * grows, the peaks narrow into points and a finer ripple appears.
 */
function lobeWave(x, sharpness) {
  const exponent = 1 + 7 * sharpness;
  const peaked = 2 * ((1 + Math.cos(x)) / 2) ** exponent - 1;
  return peaked + 0.12 * sharpness * Math.cos(3 * x);
}

/** How many outline layers to draw at this density. */
export function layerCount(density) {
  return 1 + Math.round(density * (MAX_LAYERS - 1));
}

/**
 * Points of one layer's outline, in unit coordinates centered on 0.
 *
 * @param {number} layer   0 is the outermost layer
 * @param {number} time    seconds, for the slow breathing motion (0 = still)
 */
export function outline(identity, evolution, layer, time = 0, steps = 240) {
  const { lobes, curvature, symmetry, seed } = identity.personality;
  const size = 0.55 + 0.45 * maturity(evolution);
  const scale = size * (1 - (0.45 * layer) / MAX_LAYERS);
  const twist = layer * (0.04 + 0.1 * (1 - symmetry));
  const breath = 1 + 0.015 * Math.sin(time * 0.9 + layer * 0.35);
  const irregular = 0.18 * (1 - symmetry);

  const points = [];
  for (let i = 0; i < steps; i++) {
    const angle = (i / steps) * TAU;
    let radius = 1 + 0.32 * curvature * lobeWave(lobes * (angle + twist), evolution.sharpness);
    for (const w of wobbles(seed)) {
      radius += irregular * w.amplitude * Math.sin(w.frequency * angle + w.phase + time * 0.05);
    }
    radius *= scale * breath;
    points.push([radius * Math.cos(angle), radius * Math.sin(angle)]);
  }
  return points;
}

/** SVG path data for every layer of the agent, outermost first. */
export function agentPaths(agent, time = 0) {
  const paths = [];
  for (let layer = 0; layer < layerCount(agent.evolution.density); layer++) {
    const points = outline(agent.identity, agent.evolution, layer, time);
    const d = points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(4)} ${y.toFixed(4)}`).join("");
    paths.push(`${d}Z`);
  }
  return paths;
}
