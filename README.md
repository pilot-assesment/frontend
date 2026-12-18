# Free Pilot Test — pilot aptitude practice

An independent, free browser-based practice platform. No account, leaderboard, score persistence, analytics or third-party advertising scripts. It is not affiliated with any airline and does not predict selection outcomes.

## Search and packages

The home page lists preparation packages. WAPA is at `/wapa`, with all four stages beneath it. Public pages are prerendered for search engines, with per-page metadata, sitemap and permanent redirects from the former URLs. See [SEO and package maintenance](docs/SEO.md).

## Production

The Ubuntu deployment uses Docker Compose and Cloudflare Tunnel for `freepilottest.com`. Pushing `main` triggers an automatic server update after tests and a health check. Deployment operations and recovery are documented in the sibling `database/deploy/README.md`. The active source revisions are available at `/deployment.json`.

## Repositories and prerequisites

Keep `frontend`, `backend`, and `database` as sibling directories. Frontend: Node.js 22.12+ (Node 24 recommended), npm. Backend: Java 21, included Maven wrapper. Database: MariaDB 11.4. Docker Compose can run the complete stack without installing the language runtimes.

```powershell
# From frontend
npm ci
npm run dev
```

Open http://localhost:5173. Vite proxies `/api` to http://localhost:8080. Start MariaDB and the backend as described in the sibling READMEs. Copy `.env.example` to `.env.local` only when overriding settings. The default configuration uses the real API. An API outage is displayed as an error with Retry; there is no automatic fallback.

For explicitly isolated UI development, `VITE_DEMO_MODE=true` uses the bundled catalogue/configuration. This mode is labelled in the UI and is not the default. The physics and results are always real client-side calculations.

```powershell
# From database (after copying .env.example to .env)
docker compose up --build
```

The complete application is available at http://localhost:8088. Direct links to SPA routes are supported by nginx. No external fonts or imagery need to load while playing.

## Checks

```powershell
npm test
npm run build
npm run preview
```

Tests exercise configuration rejection, physics, input, timing boundaries, color responses and statistics. Build includes strict TypeScript checking. Tests use injected clocks and random sources; a 210-second run can be checked without waiting 210 seconds.

## Product flow

Home → Stage → exercise → instructions → play → results. All 13 Stage 1 and four Stage 2 catalogue entries are playable. The hand-eye entry contains Normal, Multitasking and Adaptability; Full Practice runs these three in order with manual transitions (10:30 active play). Mixed remains a separate extra. Stages 3–4 are Coming Soon.

In Normal and Multitasking, tap P to rotate clockwise or W to rotate counterclockwise. Each press adds one angular impulse of 0.65 rad/s. Adaptability and Mixed swap these directions. The ball diameter is 90% of one segment's width. Every Space press drops a new ball above the middle segment, preserving board motion and elapsed time. The blue segment marks the target. The board turns green while the ball's center is inside it. Use R/G/Y to answer red, green or yellow in Multitasking and Mixed. Existing `concentration` and `reversed` hand-eye route identifiers are retained.

The board can rotate through full turns in either direction. The ball detaches when support is lost, rebounds on either face, and settles as impacts lose energy. Its default restitution is 0.45. Airborne hops count as off-board time.

The UI deliberately uses simple, flat, cartoon-like buttons and only essential text. The menu has no promotional copy or decorative hero section.

All results live in React context memory only. Reloading or closing the page discards the current practice. Opening results without an in-memory result gives a safe empty state. Refresh/leave during active practice is guarded where the browser permits.

## Stage 1 question inventory

| Exercise | Questions per run | Content | Time |
|---|---:|---|---|
| Mental Arithmetics | 20 | Eight expression templates, two or three operations | 20 minutes total; 20 seconds after speech per answer |
| Concentration | 150 | Sample without repetition from 400 digit/rule combinations | 9 minutes |
| Analytical Thinking | 25 | Generated patterns, five options, select all matches | 10 minutes |
| Spatial Orientation II | 50 | Generated rotated clocks | 10 minutes |
| Spatial Orientation III | 20 | Generated spoken cube turns | 10 minutes |
| Visual Perception | 30 | Six generated instruments each; 180 scoring positions | 15 minutes; condition 4 seconds, instruments 5 seconds |
| Acoustic Memory | 20 | Ten 7-digit, five 8-digit and five 9-digit sequences, 155 positions | 30 minutes |
| English Vocabulary | 20 | 60 authored questions, shuffled | 4 minutes |
| English Grammar | 20 | 60 authored questions, shuffled | 4 minutes |
| English Comprehension | 5 | 15 authored passages with questions | 90 seconds reading + 30 seconds answering each |
| Mathematics and Logics | 11 | 33 templates with mixed numeric and conceptual questions; final two have three parts each | 35 minutes |
| Physics | 15 | 45 templates with mixed numeric and conceptual questions | 40 minutes |
| Hand-Eye / Multitasking / Adaptability | 7 levels each | Existing balance engine; three modes | 30 seconds per level, 3:30 per mode |

The 12 new exercises contain **386 questions per complete set of runs**, in addition to the three coordination modes. This is a per-run count, not a claim of 386 distinct authored templates. English draws 45 items from 135, with shuffled answers. Vocabulary and grammar each mix seven original and thirteen newer questions. Reading mixes two original and three newer passages. Maths and physics select one variant per slot, retaining three and five original questions respectively. Mathematics has 15 separately scored parts across its 11 questions.

Acoustic Memory awards one point for each digit in its original position. A question mark reserves an unknown position. Results separately count perfect sequences. The intro slider controls both preview and practice from 0.60× to 1.40× in 0.05 steps. Default 1× uses a speech rate of 1 and a 300 ms gap (previously 0.9 and 350 ms). The actual voice duration depends on the device.

English browser speech reads arithmetic, cube turns and digit sequences. Test sound before starting. Browser voice availability and speech speed vary; machine speech was approved by the user. The spoken content is hidden during answers. Focus loss pauses active time and requires Continue. Interrupted audio/visual attempts are replaced at the same difficulty and excluded from scoring. Results include answers and explanations; no official pass threshold is inferred.

### Cube visual help

Spatial Orientation III now offers **Visual help (easy)** on its intro screen, off by default. It shows a flat illustrated cube with a marked face. Each spoken turn animates a real quarter-turn around the same fixed viewer axes used by the answer key. The hidden mark is dashed and its face is labelled. The final cube remains visible while answering. This is an assisted learning mode, labelled in the HUD and results; the standard auditory task remains unchanged. Both modes retain 20 questions, 4–7 turns per question, the same speech speed and ten-minute total. No camera zoom, replay, or new backend configuration is introduced.

The animation starts after each direction finishes speaking and lasts 360 ms within the existing 450 ms inter-command gap. Pausing hides the cube, cancels speech/animation and replaces the question on Continue. Reduced-motion preferences show completed orientations without animation.

### Historical difficulty review, 2026-11-27

These are engineering/content estimates, not normed difficulty ratings or a measured comparison with the reference exam. Timing, memory load and question complexity contribute separately.

| Exercise | Difficulty and limitation before the December expansion |
|---|---|
| Mental Arithmetics | Easy arithmetic, with listening/order-of-operations load: four templates, two operations, mostly single-digit operands and 20 seconds to answer. Two templates simplify to the sum of two single digits. |
| Acoustic Memory | Substantial recall load: 7 → 8 → 9 digits, no replay, leading zeros preserved. The shared 30-minute limit is generous; recall length drives difficulty. |
| Spatial Orientation III | Moderate to harder without assistance: 4 → 5 → 6 → 7 turns. Random reversals and rotations around the marked face's own axis make effective difficulty uneven. Visual help turns this into a guided learning exercise. |
| Concentration | Simple calculations under strong time pressure: 150 questions in 540 seconds, averaging 3.6 seconds per question. Switching among four rules adds load. |
| Analytical Thinking | Moderate: five alternatives, one or two matches, 5–8 characters; 24 seconds per question on average. |
| Spatial Orientation II | Moderate spatial/time load: one numeral, arbitrary rotation, 12 seconds per clock on average. |
| Visual Perception | Moderate to harder: filtering six dials and recalling selected values after five seconds; positional partial credit reduces all-or-nothing scoring. |
| English Vocabulary / Grammar | Basic to intermediate authored content, 12 seconds per question on average. A fixed 20-item bank in each becomes easier with repetition. No formal CEFR calibration. |
| English Comprehension | Moderate reading, with generally explicit evidence in five fixed passages. Repetition makes the bank familiar. |
| Mathematics and Logics | Uneven: mostly one-step basics with generous time, followed by one substantially harder algebra question and multipart geometry. |
| Physics | Mostly basic formula application and unit handling, with generous time; force diagrams add interpretation. |
| Coordination | Motor control difficulty depends on the existing physics and color-speed slider; it cannot be calibrated from the question bank. |

A reproducible audit using seeds 0–99 sampled 2,000 cube questions: 11,000 turns, of which 3,681 (33.5%) leave the marked face in place; 2,304 of 9,000 adjacent command pairs (25.6%) undo each other. 363 questions (18.2%) finish at their starting face. These are valid rotations, not scoring errors, but turn count alone does not ensure steadily increasing difficulty. The same seeds generated 2,000 arithmetic questions: answers ranged from −8 to 90, 648 (32.4%) had a single-digit absolute value and 66 (3.3%) were negative. Existing standard generators were retained to keep this requested assistance change separate from a difficulty retuning.

Verification of visual help: 38 assessment tests passed, including agreement between rendered cube geometry and answer-key rotations across 400 generated sequences, speech synchronization, default-off behaviour, pause/replacement and result labelling. Production build passed. Six static SVG orientations were visually inspected; live browser animation/audio inspection was unavailable in this chat.

Verified on 2026-11-27: 156 frontend tests and production build passed; backend verification passed 53 unit/MVC tests and nine native MariaDB integration tests. Browser checks covered catalogue, clock navigation/pause and a spoken arithmetic session through results. Automated UI tests additionally cover visual exposure, stale speech callbacks and multipart answers.

## Structure

- `src/ui`: routes, session context, shared layout, results and responsive design.
- `src/i18n`: centralized English UI copy.
- `src/services`: validated catalogue API client and explicit development fixtures.
- `src/features/handEye`: typed configuration, engine, rendering and tests.
- `src/features/assessment`: 12 exercise definitions, generators, English question bank, timed sessions, speech, SVGs, results and tests.
- `docs`: architecture, decisions, statistics and extension instructions.

See [architecture](docs/ARCHITECTURE.md), [approved decisions](docs/DECISIONS.md), [statistics](docs/STATISTICS.md), [physics](src/features/handEye/engine/README.md) and [adding an exercise](docs/ADDING_AN_EXERCISE.md).

The [Stage 1 video analysis](docs/STAGE1_VIDEO_ANALYSIS.md) records source evidence, verified rules and timing, and limits of the reconstruction. The inventory above describes the implemented content.

## Stage 2 inventory

Available at `/stages/2`; implementation in `src/features/stageTwo`. See [Stage 2 video analysis](docs/STAGE2_VIDEO_ANALYSIS.md) for timestamped source evidence and reconstruction limits.

| Exercise | Implemented content | Timing |
|---|---|---|
| Personality Questionnaire | 326 original practice items in eight sections, section-specific four/five-point scales | Untimed; five items per page |
| Flight Multitasking | One authored flight scenario repeated twice; each attempt has 12 rapid questions, six passing aircraft, four waypoints, three warning-light events, four radio messages, four ground landmarks, obstacle avoidance and ten debrief questions | 180 seconds per flight; 12 seconds per debrief question |
| Cognitive Foundation | 36 questions, six each: numerical, verbal, spatial, abstract, perceptual, working memory. Parameter variations for selected numerical/memory questions; shuffled choice positions. Includes cube net, mirror/rotation, street map, dot logic/colour matrices, compass, symbol search and radar memory | Shared 30 minutes; image memory exposed once for five seconds; audio once; perceptual answers lock after departure |
| Motivation Questionnaire | 36 original bipolar preference items with six response positions | Untimed; five items per page |

The questionnaires are practice content, not validated psychological instruments; results contain completion and responses without pass/fail or suitability scores. Answers remain in session memory. Flight scores report collisions, reporting hits/false reports and correct rapid/debrief answers separately. Both attempts use the same schedule so improvement is comparable. The authored flight uses a 15-second rapid-question cycle (five-second presentation followed by ten-second answering), four-second report windows and a new block every three seconds; those are explicit practice settings, not claimed measurements of undocumented reference internals.

Focus loss hides tasks and stops time. Interrupted working-memory stimuli are replaced; interrupted flights restart only the current attempt. Finished flight results are retained. English speech uses the browser's available voice, and the instructions require a successful sound check before starting audio tasks. Ads remain outside play.

Stage 2 verification on 2026-11-27: model and React lifecycle tests cover full questionnaire submission, cognitive section navigation, five-second exposure, audio completion/stale callback handling, deadline submission, both flight attempts, debrief timeouts, reporting windows, obstacle collisions and pause/restart. Actual SVG components were rendered and visually inspected. Live browser inspection/audio playback was unavailable to automation in this chat; the live catalogue/config endpoints were verified through the running Vite proxy and native MariaDB API.

## Stage 3 and Stage 4 preparation

Stage 3 contains group-work guidance and four original group exercises. Stage 4 contains 48 interview questions across eight categories, answer guidance, follow-ups and a 20-minute mock interview. Both include a seven-day preparation plan and a shared register of 28 official, candidate, commercial and learning sources reviewed on 2026-11-27.

The existing English paper/cartoon design uses topic buttons and collapsed sections. Deep links such as `/stages/3?section=practice` and `/stages/4?section=questions` are supported. Guides load separately from the main application bundle. No personal answers or suitability scores are stored. These content pages do not add timed exercise configurations.

See [Stage 3/4 research and limitations](docs/STAGE3_STAGE4_RESEARCH.md) for search scope, evidence distinctions, inaccessible material and editorial decisions. Implementation lives in `src/features/preparation`; backend migration V8 activates both stages in the catalogue.
