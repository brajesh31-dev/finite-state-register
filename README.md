# Finite State Register

A local educational workbench for a three-state deterministic finite automaton over small fictional binary strings. Edit six transition targets, select accepting states, and see every exact transition from the fixed start state A. This is a toy mathematical model, not a real network, protocol, security or device control system.

![Original state diagram illustration](site/art/register.svg)

[Open the register](https://brajesh31-dev.github.io/finite-state-register/) · [Model](docs/MODEL.md) · [Sources](docs/PROVENANCE.md) · [Accessibility](docs/ACCESSIBILITY.md) · [Testing](docs/TESTING.md)

## Explore the machine
Three states A,B,C and symbols0,1 form a complete transition table of six editable targets. Each state has an independent accepting flag. Enter a binary string from zero through six characters; the empty string is valid. Start state is always A, and a string is accepted exactly when the last visited state has an accepting flag. Intermediate accepting states do not imply acceptance of the entire input.

| Machine | Word | Trace | Result |
|---|---|---|---|
| Initial | 101 | A → B → C → C | Rejected |
| Alternate | 01 | A → B → C | Accepted |
| Empty accepted | ε | A | Accepted |
| Three-cycle | 10101 | A → B → C → A → B → C | Accepted |

Actual applied and draft state diagrams contain all six directed transition paths with symbol labels. Solid reads0, dashed reads1; arrowheads show direction and double rings accepting states. Some paths can cross; crossings are not states. The applied trace table lists each read symbol, prior and next state, including step0 before any input. A native range control highlights the applied state and trace row at the selected step, without changing the applied input or acceptance result. The draft graph and full trace receipt update with native controls, Apply adopts a distinct valid snapshot, Undo restores previous state, and Reset returns to initial. Invalid strings leave applied values untouched and block Apply. Presets remain drafts until applied.

## Exact deterministic model
Represent each state by index0,1,2 and transition table by six targets in order A0,A1,B0,B1,C0,C1. Start at index0. For each binary symbol s update next=transitions[2×state+s], record one row and continue. At end accepted=accept[final]. Empty input creates just the initial row. State and flag arrays must have exactly six and three own entries respectively; sparse holes and invalid/null values are rejected. There are 3⁶=729 possible complete transition tables, 8 acceptance flag masks, and127 valid strings up to length6. The independent oracle checks every combination of those three dimensions, building a named-state lookup rather than the production indexing expression.

```mermaid
flowchart TD
 A[Draft table, flags, word] --> B{Valid complete state?}
 B -- No --> C[Applied trace preserved]
 B -- Yes --> D[Start at A]
 D --> E[Read next symbol and transition]
 E --> F{More symbols?}
 F -- Yes --> E
 F -- No --> G[Final accepting flag]
 G --> H[Draft graph and trace]
 H --> I[Apply distinct snapshot]
 I --> J[Applied step viewer and trace]
 J --> K[Undo or reset]
```

## Run and verify
Serve the static site over HTTP; runtime dependency-free. Node24 npm test checks every complete transition table × every acceptance flag mask × all binary words up to length6, 740664 cases. Independent named-state trace oracle verifies each transition, final state and acceptance. Validation tests include dense arrays, missing inputs, invalid symbols, bound and transaction isolation. Hosted browser gates inspect actual path attributes, node state, trace rows, acceptance toggles, editable transitions, step keyboard, invalid word, empty word, Apply/Undo/Reset, touch and responsive overflow. These are intended gates until hosted evidence completes.

## Sources and scope
Cornell's [finite automata introduction](https://www.cs.cornell.edu/courses/cs2800/2016sp/lectures/lec30-relations.html) provides the general mathematical definition of deterministic finite automata. No copied exercises, diagrams, code or prose. All machines, strings, diagrams, artwork and tests are independently authored synthetic examples. NASA Space Apps Create Your Own Challenge is broad educational inspiration only, not an official entry or affiliation. No real user data, protocol, login, network, device, security analysis, persistence, external runtime or audio.

See [security](SECURITY.md), [contributing](CONTRIBUTING.md), [support](SUPPORT.md) and [notice](NOTICE.md). Public source availability does not grant a distribution license.
