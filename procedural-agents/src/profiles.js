// Two synthetic users with opposite habits, so each dimension is easy to see.
// Their identities are set by hand for now.

export const PROFILES = [
  {
    id: "maya",
    name: "Maya, the talker",
    blurb: "Uses her agent as a thinking partner. Talks to it most days; rarely connects any data.",
    identity: {
      role: { name: "Companion", color: "#7d3c6b", boundary: "dashed" },
      personality: { lobes: 5, curvature: 0.55, symmetry: 0.85, seed: 2417 },
    },
    defaults: { direct: 80, indirect: 10 },
  },
  {
    id: "sam",
    name: "Sam, the quiet logger",
    blurb: "Connects a fitness tracker and lets the agent read every workout. Checks in now and then.",
    identity: {
      role: { name: "Coach", color: "#4f5d2f", boundary: "solid" },
      personality: { lobes: 3, curvature: 0.8, symmetry: 0.55, seed: 9083 },
    },
    defaults: { direct: 12, indirect: 85 },
  },
];

/**
 * A synthetic stream of interactions: `direct` conversations and `indirect`
 * data events, spread evenly through each other, with stable IDs.
 */
export function syntheticEvents(profileId, direct, indirect) {
  const events = [];
  const total = direct + indirect;
  let d = 0;
  let n = 0;
  for (let step = 0; step < total; step++) {
    // Pick whichever kind is furthest behind its share so far.
    if (d * total <= step * direct && d < direct) {
      events.push({ id: `${profileId}-direct-${d++}`, kind: "direct" });
    } else {
      events.push({ id: `${profileId}-indirect-${n++}`, kind: "indirect" });
    }
  }
  return events;
}
