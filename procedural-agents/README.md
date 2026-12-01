# Procedural Agents

**Status:** First demo built

What would your AI agent look like if its shape came from how you actually use it?

## The problem

We all use agents differently. Some of us talk to them all day; some mostly hand
them data and check in now and then. Today none of that shows. Every agent looks
the same no matter how it's been used, so there's no way to *see* the
relationship between a person and their agent.

## Who it's for

Anyone who uses an AI agent. To draw their agent, I need to know:

- which agent they use
- how they interact with it, directly and indirectly
- what data they give it
- any other patterns in how they use it

## The idea

I believe unique shapes can be derived from agent-user interaction patterns,
because we all have different ways of using agents.

## What I'm building

An agent that grows and develops from what happens to it: its personality, its
memories, its tasks and goals. Direct and indirect interactions each shape it in
their own way.

The first version is an interactive page with two example users. Move the sliders
to change how each one uses their agent, and watch the agent grow.

## What it has to do

- **Grow with its user, and only with its user.** It changes depending on how it's
  used. It never develops on its own, and it can't grow without outside input.
- **Use only the user's own data** and the way they use it.
- **Work with any agent.** ChatGPT, Gemini or Claude: the model doesn't depend on
  which one you use.

## How it works

Most systems would keep one number for "how much has this agent been used." That
squashes very different habits into the same thing. Instead, each agent is a
**multidimensional state model**: a set of independent parameters, where each
kind of interaction moves its own dimension. A **parametric mapping** then turns
each dimension into something you can see.

| What happens | What it changes |
|---|---|
| Indirect interactions (for example, logging a workout) | Density |
| Direct interactions (for example, a conversation) | Sharpness |
| The agent's personality | Its base geometry |
| The agent's role | Its color and structural boundaries |

The parameters fall into two groups:

- **Identity** stays relatively stable and makes the agent recognizably *itself*:
  color, base geometry, curvature, symmetry and a seed.
- **Evolution** changes with use and shows the relationship growing: density,
  complexity, size, layers and connectivity.

The split is there so agents don't end up as the same shape in different colors:
identity sets the shape, and use decides how that shape develops.

```mermaid
flowchart TD
  A["Interactions and inputs<br/>direct, indirect, data the user gives"] --> B["Stored and labeled<br/>direct / indirect / other"]
  B --> C["Procedural generation<br/>each dimension mapped to a visual trait"]
  C --> D["The agent you see"]
```

## What it won't do (yet)

- It won't change on its own, by design.
- The first version uses two example users, not your real data. Letting you bring
  your own agent's history comes later.

## Try it

Run a static server from the repo root and open `/procedural-agents/`:

```bash
python3 -m http.server 8000
```

Two synthetic users with opposite habits: Maya talks to her agent most days and
rarely connects data; Sam lets his agent read every workout and checks in now and
then. Move the sliders, or press **Grow from new** to watch an agent build up one
interaction at a time.

## How the code is laid out

No dependencies and no build step.

| File | What it does |
|---|---|
| [`src/state.js`](src/state.js) | The state model. `applyEvent` takes one interaction and returns the next state; each kind moves only its own dimension. Duplicate event IDs are ignored, and growth has diminishing returns. |
| [`src/shape.js`](src/shape.js) | The parametric mapping. Pure functions from state to SVG outlines: personality sets lobes, curvature and symmetry; density adds layers; sharpness narrows lobes into points. |
| [`src/profiles.js`](src/profiles.js) | The two synthetic users and a deterministic stream of their interactions. |
| [`src/app.js`](src/app.js) | The page: sliders rebuild the agent from its event stream; play applies events one at a time. |
| [`test/state.test.js`](test/state.test.js) | Independence of dimensions, duplicate events, bounded growth. Run `npm test` in this folder. |

## Where this comes from

I run a small group of personal AI agents that help with my training, writing,
job search and engineering. They don't have faces yet. This project is where
I work out how they should, and the design comes back into that system once it's
proven here.
