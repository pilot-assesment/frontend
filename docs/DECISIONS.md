# Approved product decisions

These decisions record the user's answers on 2026-11-16. They supplement the supplied specification; future tuning must preserve the fixed requirements.

| Topic | Decision |
|---|---|
| Controls | The November 26 reference sets P to clockwise and W to counterclockwise. Each press gives one impulse, with a 0.65 rad/s default. Reversed and Mixed swap the directions. |
| Balance difficulty | Medium to slightly harder than medium, to be refined through playtesting. One physics configuration for all four modes. |
| Ball entry | A random position above the central segment, falling onto the board. Confirmed explicitly in follow-up. |
| New ball | Every distinct Space press starts a new randomized central drop. The board keeps its angle and angular velocity. A voluntary replacement counts toward the new-ball count, while falls count edge departures or irrecoverable airborne losses. |
| Focus loss | Pause clock and physics, clear keys, resume by explicit button. Cancel the current color stimulus and exclude it from scoring. Confirmed explicitly in follow-up. |
| Color difficulty | Pre-session slider changes waiting intervals and visibility together. |
| Wrong color | First R/G/Y response closes the stimulus, even if wrong. |
| Concurrent colors | Only one active stimulus across the two sides. |
| Severe stall | Interrupted mode must restart; completed Full Practice modes remain available. |
| Ball size | Updated by the user: diameter approximately one board segment; initial tuning is 90% (radius 0.9, segment width 2). |
| Full rotation and bounce | The board rotates freely through complete turns in either direction. The ball can detach, rebound and land on either face. Initial restitution tuning is 0.45, with low-speed settling. Rebounds count as off-board time and count as a fall only if the ball is lost. |
| Visual style | Minimal menus with drawn buttons. The playfield follows the November 26 reference: gray background, orange ball, blue target, central pivot, level indicator and progress bar. The plank changes color when the ball is on target. |

## Fixed invariants

Seven equal segments with target order `[3,2,4,1,5,0,6]`. Each is active for exactly 30 seconds. Each mode lasts 210 seconds; Full Practice has 630 seconds of active play across Normal, Multitasking and Adaptability. Mixed is a separate extra. Falls and respawns do not reset or suspend the clock. Colors continue while the ball is off the board. User pauses and inter-mode instructions do not count as active play. The three time categories are mutually exclusive and exhaustive.

## Concrete implementation defaults

These are configurable tuning values, rather than additional promises about a real aptitude examination:

- Color difficulty levels 1–10, default 6; linear interpolation of the following endpoints.
- Level 1: 4–6 seconds after the preceding stimulus closes; visible/respondable for 2.2 seconds.
- Level 10: 0.8–1.5 seconds after the preceding stimulus closes; visible/respondable for 0.65 seconds.
- One color at a time, equal left/right and red/green/yellow probabilities.
- No stimulus starts when its complete response window cannot fit before the mode ends.
- Frame gaps greater than 2 seconds cause a technical interruption and offer mode restart.
- The initial airborne drop is off-board time but does not count as a fall. Respawn does not count as a second fall.
- Physics values and geometry are listed in the versioned configuration and physics documentation.

Configuration schema 2 introduced the impulse control and larger ball. Flyway V4 supplies configuration version 3 with the stronger impulse. V5 supplies version 4 with restitution and removes the obsolete angle limit. Older schema-2 configurations remain readable.

## Stage 1 expansion, 2026-11-27

- The user confirmed that a negative first component is joined to the second digit: −3 and 7 become **−37**. Concentration preserves signed subtraction.
- The user approved English machine speech. Voice identity and exact original delivery speed are not reproduced.
- Full-frame video checks established total limits of 20 minutes for arithmetic, 10 for cube turns, 15 for visual perception and 30 for acoustic memory. Arithmetic additionally has a 20-second answer phase after speech; visual perception has a four-second condition and five-second exposure.
- Flyway V6 enables all 12 new exercises with separately validated assessment configurations, without changing applied historical migrations. Content inventory and other limits are in the frontend README.
- The old hand-eye `colorWeights.blue` JSON field now weights the yellow stimulus. The historical field name remains for schema compatibility; the visible color and answer key are yellow/Y. Hand-eye route names `concentration` and `reversed` likewise retain compatibility while their display names become Multitasking and Adaptability.
- Pause stops active time. A paused audio/visual attempt is discarded and replaced at the same sequence position, retaining its difficulty; it does not earn or lose points. Continue is explicit.
- Mathematics' final two questions have three independent answers each. Visual perception earns one point per instrument. These practice scores do not reconstruct unknown official weighting or pass thresholds.
- The user requested an easier cube exercise with a cube that visibly rotates during the spoken commands. An opt-in Visual help mode now shows the marked cube, current face and completed turns; it retains the standard question generator/timers and labels its results as assisted. The default auditory mode remains unchanged. Hidden faces use a dashed mark; reduced-motion preferences disable tweening.

The application is independent and original. No official logos, protected test screens, accounts, saved player records or real advertising are included.
