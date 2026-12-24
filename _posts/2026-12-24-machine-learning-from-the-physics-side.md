---
layout: post
title: Machine learning from the physics side
description: I once planned to move from mechanical engineering to machine learning. I ended up using it inside physics instead.
redirect_from: /career/2024/01/15/from-engineering-to-ml.html
---

An earlier post on this page said that I was moving from mechanical engineering to machine learning. That was not entirely wrong, but it turned out differently: I did not leave the physics. In July 2026 I started an Industrial PhD at IFF and Aarhus University, on food rheology, with simulations and machine learning.

## From solids to food

It looks like quite a change. My earlier work was on [thin shells](/projects/thin-shells/), [cracks in rock](/projects/xfem/), [metal tubes](/projects/nuclear/) and [foam panels](/projects/thermoforming/). Rheology is about how materials flow and deform, and many foods do both: they hold their shape until something pushes hard enough, and then they flow.

The questions stay the same, though. How does the material respond to a load? Which model describes that, and which experiment would show that the model is wrong?

## Where machine learning fits

In the [thermoforming project](/projects/thermoforming/), every new set of parameters needed another simulation. A surrogate model learns from the runs that exist and answers quickly for the ones that do not. It does not replace the physics. It makes the physics cheap enough to use for a decision.

That is the angle that I am interested in now: machine learning next to a physical model, not in its place. A simulation says what must hold, such as the conservation of mass. Data say what the simulation leaves out.

## What still holds from the old post

- **Validation is the same habit.** A finer mesh and a test set ask the same question: does the answer survive when I change something that should not matter?
- **Physics helps to spot nonsense.** A prediction can fit the data and still be impossible.

One thing I would add today: agreement is not proof. Two tools can agree and both be wrong. That is why [BLOSS](/projects/bloss/) compares open simulation tools with exact solutions and experiments, and not only with each other.
