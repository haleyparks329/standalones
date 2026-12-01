// The agent state model.
//
// An agent has a stable identity (personality and role) and evolution
// dimensions that change only when interactions arrive. Each kind of
// interaction moves its own dimension and nothing else:
//
//   direct   (conversations, check-ins)      -> sharpness
//   indirect (data the agent reads or gets)  -> density
//
// The state updates one event at a time. Nothing changes without an event, so
// an agent you stop using stays in its last state.

/** Which evolution dimension each interaction kind moves. */
export const DIMENSION_FOR = Object.freeze({ direct: "sharpness", indirect: "density" });

/**
 * How far one event moves its dimension toward 1. Each event closes a fixed
 * share of the remaining gap, so growth has diminishing returns and never
 * passes 1. (Placeholder until the "does anything go down?" question is answered.)
 */
export const RATE = Object.freeze({ direct: 0.03, indirect: 0.035 });

export function createAgent(identity) {
  return Object.freeze({
    identity,
    evolution: Object.freeze({ density: 0, sharpness: 0 }),
    seen: new Set(),
    eventCount: 0,
  });
}

/**
 * Apply one interaction event and return the next state. The input is not
 * changed. An event whose ID was already applied is ignored, so a source that
 * delivers the same interaction twice (a retried sync, say) counts it once.
 *
 * @param {{id: string, kind: "direct" | "indirect"}} event
 */
export function applyEvent(agent, event) {
  const dimension = DIMENSION_FOR[event.kind];
  if (!dimension) throw new Error(`Unknown interaction kind: ${event.kind}`);
  if (agent.seen.has(event.id)) return agent;

  const current = agent.evolution[dimension];
  return Object.freeze({
    identity: agent.identity,
    evolution: Object.freeze({
      ...agent.evolution,
      [dimension]: current + RATE[event.kind] * (1 - current),
    }),
    seen: new Set(agent.seen).add(event.id),
    eventCount: agent.eventCount + 1,
  });
}

/** Build an agent's state by applying events in order. */
export function replay(identity, events) {
  return events.reduce(applyEvent, createAgent(identity));
}

/** How grown the agent is overall, from 0 (new) toward 1. */
export function maturity({ density, sharpness }) {
  return 1 - (1 - density) * (1 - sharpness);
}
