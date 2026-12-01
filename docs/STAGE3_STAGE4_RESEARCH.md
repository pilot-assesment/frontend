# WAPA Stage 3 / Stage 4 research and content audit

Reviewed: 2026-11-27. Scope: Wizz Air Pilot Academy ab-initio selection, with priority given to the Budapest route. This is a public-web research snapshot, not an exhaustive crawl of the internet, all Reddit comments, private groups or paid preparation libraries.

## Delivery

- `/stages/3`: expectations, teamwork/English guidance, four complete original group drills, debrief prompts, a seven-day plan and sources.
- `/stages/4`: expectations, answer-building guidance, 48 original question prompts in eight categories, follow-up questions and explanations, a 20-minute mock interview, the same seven-day plan and sources.
- English matches the existing product. Pastel drawn buttons lead to collapsible content; an ad placeholder remains below the guide.
- `src/features/preparation/sources.ts` is the source register; `content.ts`, `questions.ts` and `drills.ts` hold the authored material. Each factual report links to its source in the UI.
- Query-string navigation supports direct links, e.g. `/stages/4?section=questions`. No candidate answers are collected, stored or transmitted by these guides.
- Backend V8 makes stages 3 and 4 available. They are editorial guides rather than timed exercise registrations, so the catalogue still contains 17 exercises, 21 modes and 20 configurations.

## Evidence method

Searches combined WAPA / Wizz Air Pilot Academy with stage 3, stage 4, group exercise, interview, questions, preparation, Lego, felvételi, interjú and csoportos. Domain searches covered Reddit, PPRuNe, SkyTest, PilotAssessments and LatestPilotJobs. Links from discussions and secondary guides were followed to original accounts and official documents.

Representative queries:

```text
"Wizz Air Pilot Academy" "group exercise" preparation
"Wizz Air" "Stage 4" interview questions reddit
"WAPA" "interview" questions preparation
"Wizz Air Pilot Academy" felvételi interjú csoportos
"WAPA" "group" "lego"
site.pprune.org "Wizzair Pilot Academy" "car" "group"
site.latestpilotjobs.com Wizz Air Pilot Academy interview preparation
site.skytest.com "Wizz"
site.pilotassessments.com "Wizz"
```

Official information, unverified candidate accounts, commercial descriptions and our own practice advice have separate labels. The sources are not equally authoritative. Dates attached to forum reports refer to the visible post where available; relative Reddit ages were not converted into invented exact dates.

## Findings and editorial decisions

The main route is established by the [official FAQ](https://careers.wizzair.com/go/Pilot-Academy/5382601/) and [programme guidebook](https://careers.wizzair.com/content/WAPA_Brochure/?locale=en_US). The product summarises only the Stage 3/4 facts needed for preparation. Current personal arrangements come from the invitation.

Concrete report families informed different drills. The product clearly marks the older Egnatia account as historical. The four drills are new tasks, with original names, constraints, timings and solutions; none is presented as a reconstructed confidential assessment. The distributed-clue puzzle is checked for a unique solution. The survival-style discussion has no claimed official ranking. The resource-allocation exercise has an explicit feasible answer after the scenario changes.

Interview reports support topic-level preparation, not a ranked list of frequent questions. The question bank distinguishes a reported topic from our own extensions. Follow-ups and answer-building advice are original. Numeric examples have worked answers; personal questions intentionally have frameworks rather than invented autobiographical answers.

We did not infer a pass probability from small cohorts. Claims about why someone passed or failed remain interpretations, not assessor feedback. We did not treat an incorrect task answer as proof that accuracy is unimportant. No official marking weights, fixed interview duration, fixed group size or retake interval were established.

Several commercial pages combine academy preparation with licensed-pilot interviews, ATPL banks or simulator selection. Those parts were excluded from the WAPA requirement list. Commercial descriptions are evidence of advertised coverage only; no paid service was purchased or evaluated. The product links Wizz Air’s own preparation-course statement.

Current costs, eligibility lists, course dates, fleet totals and contractual conditions were deliberately not frozen into the guide. Disagreements and historical figures occur even between official pages; these require current confirmation, not a synthesized guess.

## Source register and access coverage

The complete in-product register contains 28 sources, linked individually in `sources.ts` and visible under **Sources & prep sites**. Main evidence groups:

| Group | Access and use |
|---|---|
| Wizz Air Academy FAQ, HTML guidebook, recruitment-process page | Read relevant public sections. Current FAQ/guidebook used; older recruitment wording not treated as a current fee schedule. |
| Wizz Air values and pilot jobs pages | Read values and the third-party-course statement. Historical company totals not used. |
| Tréner Hungarian programme page | Read public training information; discrepancies in recruitment details noted. |
| Reddit `1numwhu` accepted-applicant account | Read the original post and visible discussion. It mixes first-person experience and other people’s advice. |
| Reddit `1n844it`, `1kg03cn`, `1fgiu8d` | Read relevant comments; followed the specific interview-comment permalink to verify its content. |
| Reddit `1tw43hm`, `1rrbd55` | Read relevant public comments; the latter led to the detailed accepted-applicant post. |
| PPRuNe WAPA thread pages 25, 33, 34, 43 | Read relevant print-view posts. Page 34 was useful for distinguishing routes, not for expanding the question bank. |
| PPRuNe October 2025 intake thread | Read the assessment account and surrounding context. |
| PilotAptitudeTest, PilotinQ, Easyflight | Read public WAPA group/interview offering descriptions; paid content untested. |
| PASS/PilotAssessments, LatestPilotJobs, SkyTest | Read public scope descriptions. WAPA-specific coverage should be checked before purchase. |
| CADETPRO and Rotate | Read relevant preparation sections and compared their route descriptions with official information. |
| FAA, NASA and EASA | Introductory technical references, separate from evidence about selection questions. EASA material is linked for European rules. |

Deduplication: the detailed accepted-applicant post was cross-posted to [r/flying](https://www.reddit.com/r/flying/comments/1nuofly); it is one account. The beginner question also appears in r/ATPL (`1twjgs8`); it is not an independent report. A commercial summary repeating a forum story is not extra corroboration.

Additional discovery was screened for relevance, without treating snippets as complete accounts: other WAPA Reddit application/aptitude/financing threads; PPRuNe pages 42, 46 and 47; ATC preparation/review pages; SetStandard; AirlineBridge; Glassdoor; AviationInterviews; Scribd; and public YouTube listings. Much of this concerned other stages or licensed-pilot selection. No full video-viewing or transcript review is claimed in this research.

Access limitations:

- [PilotPrep Academy](https://www.pilotprep-academy.com/) returned no readable page text. It was discovered through candidate recommendations; its coverage was not verified and it is not recommended in the product.
- Member-only preparation forums and paid interview banks were not accessed. Public product previews are labelled accordingly.
- Direct retrieval of the current FAA chapter PDFs for aerodynamics, controls and instruments exceeded the web tool’s size limit. The handbook index was read, indexed handbook excerpts were checked for foundational concepts, and the smaller angle-of-attack addendum was read. Do not describe the large PDFs as fully reviewed.
- Search results are incomplete and can change. This document does not claim every thread, every comment, all deleted posts or every preparation provider was inspected.

## Maintenance

Before updating an exam claim, record the source, date, route and whether the writer is describing their own experience. Prefer official invitation/process material for logistics. Keep authored practice settings separate from observed exam timings. Retain source-specific notes rather than turning anecdotal examples into guarantees.

Verification covers guide navigation/deep links, question filtering, cross-stage navigation, evidence links, source limitations and the clue puzzle. Database integration checks verify stages 3/4 become available without adding fake game configurations. Live browser rendering remains a separate check when browser access is available.

Completed verification on 2026-11-27: production build and 190 frontend tests passed; the final content/reference edits were followed by another build and all six guide tests. Backend verification passed 55 unit/MVC and 10 native MariaDB integration tests (the 10 Docker equivalents were skipped). After V8 was applied to the running local database, both guide URLs returned HTTP 200 and the proxied catalogue showed stages 3/4 as available. Interactive browser rendering could not be inspected because local browser access was unavailable in this chat.
