import { test } from "node:test";
import assert from "node:assert/strict";
import { applyEvent, createAgent, replay } from "../src/state.js";

const identity = { role: {}, personality: {} };

test("each kind of interaction moves only its own dimension", () => {
  const talked = replay(identity, [{ id: "a", kind: "direct" }]);
  assert.ok(talked.evolution.sharpness > 0);
  assert.equal(talked.evolution.density, 0);

  const logged = replay(identity, [{ id: "b", kind: "indirect" }]);
  assert.ok(logged.evolution.density > 0);
  assert.equal(logged.evolution.sharpness, 0);
});

test("the same event delivered twice counts once", () => {
  const once = applyEvent(createAgent(identity), { id: "w1", kind: "indirect" });
  assert.equal(applyEvent(once, { id: "w1", kind: "indirect" }), once);
});

test("growth slows and stays below the maximum", () => {
  const events = Array.from({ length: 1000 }, (_, i) => ({ id: `e${i}`, kind: "direct" }));
  const { sharpness } = replay(identity, events).evolution;
  assert.ok(sharpness < 1 && sharpness > 0.99);
});
