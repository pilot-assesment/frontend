# Stage 2 reference and implementation plan

Source: user-supplied `2026-10-27 09-52-15.mp4`, 1:47:18, 3440 × 1440. Timestamps below refer to the recording, not assessment timers. Screens were extracted locally and instructions read at full resolution. No participant identity, meeting footage, or original proprietary assets are included in the app.

| Module | Evidence | Mechanics retained |
|---|---|---|
| Personality | 00:15 instructions, 01:30–54:40 items/sidebar | 326 items, eight sections of 30/146/10/6/18/16/20/80; five per page within each section; review and change; untimed |
| Flight multitasking | 58:00–59:50 instructions; 1:03 debrief; 1:04:30 Attempt 2 | Two attempts at the **same** 180-second flight; concurrent cockpit/scenery/radio monitoring, aircraft/waypoint reporting, vertical arrow-key obstacle avoidance, visual/audio/mixed rapid questions; ten debrief questions after each attempt, 12 seconds each |
| Cognitive Foundation | 1:10 instructions; 1:15:30–1:36:30 tasks | Six sections, six items each, shared 30 minutes, single-choice answers, previous/next; perceptual section separately timed with answers locked after leaving; memory stimulus shown once for five seconds or spoken once |
| Motivation | 1:38 instructions; 1:40:30 items | 36 bipolar items, six response positions, five per page, untimed, review/change |

Personality scales: sections 1/3/4 use four-position bipolar preferences; sections 2/6/8 use five-position agreement including neutral; section 5 uses Often/Sometimes/Rarely/Never; section 7 uses four-position agreement without neutral. Motivation has six positions, not four or five.

Cognitive sections: numerical reasoning (arithmetic, percentages, units, word problems); verbal reasoning (meaning, opposite, relationship); spatial relationships (reflection, cube nets, orientation/rotation); abstract reasoning (sequences and matrices); perceptual speed/accuracy (exact strings, compass heading, object counting, symbol-grid lookup, map legend); working memory (radar counts/positions, coloured-dot comparison, character sequence, spoken sequence).

Implementation uses original practice statements/questions and flat SVG scenes in the existing paper/cartoon UI. These are not the reference provider's question bank or a validated personality instrument. Questionnaire results show completion and chosen responses only. The recording does not expose proprietary score weights, norms, or pass thresholds, so objective tasks report raw correct counts, misses and collisions, without an invented pass/fail.

The flight's 180-second duration, two identical attempts and 12-second debrief limits are directly visible. Exact block trajectories, all rapid-question timings and aircraft hit windows cannot be recovered from instructional text; the practice scenario has explicit deterministic schedules, documented in code, shared across both attempts. English browser speech replaces the recorded speaker as previously agreed. Focus loss pauses practice (the user's standing requirement); an interrupted audio/visual memory stimulus is replaced, and an interrupted flight restarts its current attempt so no radio/event is silently skipped. No ads during timed play.
