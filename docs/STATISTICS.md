# Statistics definitions

Time is measured in seconds internally; reaction times are recorded in milliseconds. Display rounding never feeds back into calculations.

For each 30-second target interval:

- **In target:** ball is on the board and its center lies in the active segment in board-local coordinates.
- **Outside target:** ball is on the board and its center lies outside the active segment.
- **Off board:** initial drop, respawn drop, airborne rebounds, falling or waiting for Space.

These are disjoint and sum to 30 seconds for each completed interval. A target boundary divides the measured interval; no elapsed time is attributed to both targets. The board has seven equal logical segments. A point on an internal boundary belongs to one segment by a consistent half-open interval convention.

Balance accuracy = `inTarget / 210 * 100` for one completed mode, and `sum(inTarget) / 630 * 100` for Full Practice. Per-segment accuracy always divides by 30. Falls count edge departures once, or a detached ball passing below the full rotation envelope. Recoverable rebounds do not add falls. Respawns count each fresh Space press during active play, including voluntary replacements. The renderer uses the scoring condition to display the on-target board color.

Longest streak measures uninterrupted target occupancy. Leaving the target, falling or changing to a target that does not contain the ball breaks the streak. Paused time never adds to the streak.

Mean target-center deviation is the time-weighted absolute board-local distance from the active segment center, only while on the board. It is reported in segment widths. If there is no on-board time, it is unavailable. Falling time remains visible independently rather than being hidden in a made-up distance penalty.

## Color task

Each displayed stimulus has exactly one final outcome: correct, wrong, missed, or cancelled by pause/interruption. One active stimulus across both sides. The first non-repeat R/G/Y event closes it; further events cannot change the outcome. With no active stimulus these keys have no scoring effect. The visibility and response windows are equal, and a response at or after expiry is too late.

`scoredStimuli = correct + wrong + missed = presented - cancelled`

Color accuracy = `correct / scoredStimuli * 100`. With no scored stimuli, display an unavailable value, not a fabricated percentage. A cancelled stimulus is excluded from the scored color totals as well.

Reaction time starts when the stimulus is actually submitted for drawing and ends at the valid answer event on the monotonic clock. Scheduling a future stimulus does not start its reaction timer. Only correct responses contribute to mean, median, fastest and slowest response. With no correct answers, those metrics are unavailable. Browser timestamps measure application timing; they are not a calibrated hardware measurement of display and keyboard latency.

Full Practice concatenates the valid reaction samples before calculating these metrics. It sums counts before dividing for accuracy; it never averages mode-level percentages or mode-level medians. Normal/Reversed and Concentration/Mixed comparisons preserve the per-mode results and seven-segment breakdowns.
