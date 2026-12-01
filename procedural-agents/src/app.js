import { applyEvent, createAgent, replay } from "./state.js";
import { agentPaths, layerCount } from "./shape.js";
import { PROFILES, syntheticEvents } from "./profiles.js";

const SVG_NS = "http://www.w3.org/2000/svg";
const MAX_EVENTS = 100;
const PLAY_EVENTS_PER_SECOND = 45;
const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const template = document.getElementById("agent-card");
const grid = document.getElementById("agents");

const cards = PROFILES.map((profile) => {
  const node = template.content.firstElementChild.cloneNode(true);
  node.style.setProperty("--role", profile.identity.role.color);
  node.querySelector("[data-name]").textContent = profile.name;
  node.querySelector("[data-blurb]").textContent = profile.blurb;
  node.querySelector("[data-role]").textContent = profile.identity.role.name;

  const svg = node.querySelector("svg");
  const boundary = document.createElementNS(SVG_NS, "circle");
  boundary.setAttribute("r", "1.26");
  boundary.setAttribute("class", `boundary boundary-${profile.identity.role.boundary}`);
  svg.append(boundary);
  const layers = document.createElementNS(SVG_NS, "g");
  layers.setAttribute("class", "layers");
  svg.append(layers);

  const card = {
    profile,
    node,
    layers,
    agent: null,
    playback: null,
    sliders: {
      direct: node.querySelector('[data-slider="direct"]'),
      indirect: node.querySelector('[data-slider="indirect"]'),
    },
  };

  for (const [kind, slider] of Object.entries(card.sliders)) {
    slider.max = MAX_EVENTS;
    slider.value = profile.defaults[kind];
    slider.addEventListener("input", () => {
      stopPlayback(card);
      rebuild(card);
    });
  }
  node.querySelector("[data-play]").addEventListener("click", () => play(card));

  grid.append(node);
  rebuild(card);
  return card;
});

/** Rebuild the agent from scratch from the slider counts. */
function rebuild(card) {
  const { direct, indirect } = counts(card);
  card.agent = replay(card.profile.identity, syntheticEvents(card.profile.id, direct, indirect));
  update(card);
}

function counts(card) {
  return { direct: Number(card.sliders.direct.value), indirect: Number(card.sliders.indirect.value) };
}

/**
 * Grow the agent from new, one event at a time, the way the real system
 * would as interactions arrive.
 */
function play(card) {
  stopPlayback(card);
  const { direct, indirect } = counts(card);
  const events = syntheticEvents(card.profile.id, direct, indirect);
  card.agent = createAgent(card.profile.identity);
  card.node.classList.add("playing");
  const started = performance.now();
  let applied = 0;

  const tick = (now) => {
    const due = Math.min(events.length, Math.floor(((now - started) / 1000) * PLAY_EVENTS_PER_SECOND));
    while (applied < due) card.agent = applyEvent(card.agent, events[applied++]);
    update(card);
    if (applied < events.length) card.playback = requestAnimationFrame(tick);
    else stopPlayback(card);
  };
  card.playback = requestAnimationFrame(tick);
}

function stopPlayback(card) {
  if (card.playback) cancelAnimationFrame(card.playback);
  card.playback = null;
  card.node.classList.remove("playing");
}

function update(card) {
  const { evolution, eventCount } = card.agent;
  const { direct, indirect } = counts(card);
  const node = card.node;
  node.querySelector('[data-count="direct"]').textContent = direct;
  node.querySelector('[data-count="indirect"]').textContent = indirect;
  node.querySelector('[data-stat="density"]').textContent = percent(evolution.density);
  node.querySelector('[data-stat="sharpness"]').textContent = percent(evolution.sharpness);
  node.querySelector('[data-stat="layers"]').textContent = plural(layerCount(evolution.density), "layer");
  node.querySelector('[data-stat="events"]').textContent = plural(eventCount, "interaction");
  node.querySelector('[data-bar="density"]').style.width = percent(evolution.density);
  node.querySelector('[data-bar="sharpness"]').style.width = percent(evolution.sharpness);
  draw(card, reduceMotion ? 0 : performance.now() / 1000);
}

function draw(card, time) {
  const paths = agentPaths(card.agent, time);
  const existing = card.layers.children;
  while (existing.length > paths.length) existing[existing.length - 1].remove();
  while (existing.length < paths.length) card.layers.append(document.createElementNS(SVG_NS, "path"));
  paths.forEach((d, i) => existing[i].setAttribute("d", d));
}

function plural(count, word) {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}

function percent(value) {
  return `${Math.round(value * 100)}%`;
}

if (!reduceMotion) {
  const breathe = (now) => {
    for (const card of cards) if (!card.playback) draw(card, now / 1000);
    requestAnimationFrame(breathe);
  };
  requestAnimationFrame(breathe);
}
