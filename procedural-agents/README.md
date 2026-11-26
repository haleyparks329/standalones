# Procedural Agents

An agent's appearance, generated from how its user interacts with it.

Each agent is a multidimensional state model: a vector of independently evolving
parameters. Different kinds of interaction move different dimensions, and
parametric mapping turns each dimension into a visual trait.

- **Identity** parameters stay relatively stable: color, base geometry, curvature,
  symmetry, seed.
- **Evolution** parameters change with use: density, complexity, size, layers,
  connectivity.

The agent grows only from outside input, never on its own, and the model is
agent-agnostic.

Status: designing. First demo: an interactive page with two synthetic profiles and
sliders to watch an agent grow.
