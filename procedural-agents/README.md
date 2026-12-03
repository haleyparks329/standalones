# Procedural Agents

**What would your AI agent look like if its shape came from how you use it?**

I run several personal AI agents. They have different personalities, different
responsibilities, and different relationships with me.

But visually? They don't have much of an identity.

I wanted to see whether I could generate an agent's appearance from its personality
and how someone interacts with it, rather than designing an avatar for every agent.

[**Try the interactive demo**](https://haleyparks329.github.io/standalones/procedural-agents/)

## The idea

Two people can use the same kind of agent in completely different ways.

One might talk to their agent constantly. Another might connect a fitness tracker, let
the agent process data in the background, and rarely have a conversation with it.

I wanted those differences to be visible.

My approach is to give each agent a stable visual identity and a set of properties
that change through interaction. Its personality determines its starting geometry. Its
role influences its appearance. How it's used determines how it grows.

The result is a procedurally generated shape that develops alongside the relationship
between the user and agent.

## The prototype

The first version uses two fictional users with different interaction patterns.

**Maya** talks to her agent frequently but rarely connects external data.

**Sam** uses his agent primarily for workout tracking, with fewer direct conversations.

The demo lets you adjust their interaction histories and see how their shapes change.
You can also replay interactions one at a time to watch each agent develop.

For now, the inputs are synthetic. I'm testing the visual model before connecting it
to real agent histories.

## How it works

The system separates an agent's identity from its evolving state.

**Identity** describes the characteristics that make an agent recognizable:
personality, role, base geometry, symmetry, and a seed.

**Evolution** describes what changes as the agent is used.

Currently, the prototype maps interactions to two independent dimensions:

| Input | State change | Visual effect |
|---|---|---|
| Direct interactions | Sharpness | Rounded lobes become more pointed |
| Indirect interactions | Density | Additional outline layers appear |
| Personality | Base geometry | Changes the shape's structure |
| Role | Color and boundary | Changes its visual presentation |

The distinction is important. Two agents shouldn't become identical simply because
they've processed the same number of interactions.

```mermaid
flowchart LR
  A["Interaction events<br/>id + kind"] --> B["State model<br/>applyEvent"]
  B --> C["Agent state<br/>identity + evolution"]
  C --> D["Renderer<br/>state to SVG"]
  D --> E["The agent you see"]
```

### State updates

Each interaction is treated as an event.

The state model applies events individually and tracks their IDs, so the same
interaction isn't counted twice if it's delivered again. Each accepted event produces
a new state object; the previous one is never modified.

Growth also has diminishing returns. Each new interaction moves its corresponding
dimension a fraction closer to its maximum, preventing the shape from growing
indefinitely.

An agent that stops receiving interactions stops developing.

### Rendering

The renderer converts agent state into SVG geometry.

A seeded random generator introduces consistent irregularities into the base shape.
Density controls the number of layers, sharpness changes the geometry of each lobe, and
overall maturity influences size. A slow breathing animation runs on top.

Given the same identity, state, and animation time, the generated geometry is
reproducible.

The state model and renderer are separate, so changing the visualization doesn't
require changing how interactions are processed.

## Engineering decisions

**Why independent state dimensions?**

A single activity score loses information about how the agent is being used. Separate
dimensions let different kinds of interactions affect different visual properties.

**Why event IDs?**

Interactions might eventually come from external systems, where retries and duplicate
deliveries are normal. Tracking IDs prevents duplicate events from changing the state
twice.

**Why bounded growth?**

Without limits, the visualization could become increasingly complex as interaction
counts grow. Diminishing returns allow it to develop over time without growing
uncontrollably.

**Why plain JavaScript and SVG?**

This is a small experiment. I wanted to keep the implementation simple and make the
state-to-shape transformation easy to inspect.

## Running it locally

There are no runtime dependencies or build steps.

From the repository root:

```bash
python3 -m http.server 8000
```

Open `http://localhost:8000/procedural-agents/`.

To run the state-model tests:

```bash
cd procedural-agents
npm test
```

| File | What it does |
|---|---|
| [`src/state.js`](src/state.js) | The state model: `applyEvent`, duplicate IDs, bounded growth |
| [`src/shape.js`](src/shape.js) | The renderer: pure functions from state to SVG outlines |
| [`src/profiles.js`](src/profiles.js) | The two synthetic users and their interaction streams |
| [`src/app.js`](src/app.js) | The page: sliders, replay and drawing |
| [`test/state.test.js`](test/state.test.js) | The state-model tests |

## What I've validated

The current automated tests check that:

- Direct and indirect interactions update only their respective dimensions.
- Duplicate event IDs don't advance the state.
- Growth slows and remains bounded, even after 1,000 interactions.

This is an early prototype, not a production agent system. It currently uses synthetic
data and predefined personality parameters.

## What's next

The next step is connecting the visualization to actual interaction histories from my
personal agents.

There are also a few questions I haven't answered yet.

Should an agent's appearance change when it learns something important, rather than
simply processing another interaction? Should unused characteristics fade? How much of
an agent's identity should remain stable?

I want to work through those questions before treating the model as finished.

## Where this fits

This is part of a larger project exploring personal AI agents that adapt to their users
over time.

I already have agents helping with training, writing, and engineering. This experiment
is about giving them a visual identity that reflects their individual histories.

They don't have faces yet. I'm working on it.
