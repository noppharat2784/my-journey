# My Journey

My Journey is a bilingual self- and career-exploration web application. It combines personality exploration, structured career knowledge, and activity-based career interests while keeping each source of information as a separate perspective instead of collapsing them into a single career-fit score.

## Live Demo

My Journey is available at:

https://my-journey.noppharat.workers.dev

## Current v1 status

- Personality exploration
- Career knowledge across 30 occupations
- Career Interests across six RIASEC domains
- Thai-first, Thai/English interface
- Responsive and accessible static interface
- Deterministic Cloudflare Workers Static Assets package
- Product analytics disabled

No permanent public deployment URL is included in this repository baseline.

## Overview

### Personality

- **Guided Type Discovery** uses an initial and adaptive question flow to help users explore the four MBTI preference dimensions.
- **Best-Fit Review** keeps assessment evidence separate from a type explicitly selected by the user.
- **Personality Types** provides a searchable, filterable explorer for all 16 types.
- **My Type Journey** connects current preference evidence with a user-reviewed best fit.
- **Type Dynamics** presents whole-type patterns as educational framework content.
- **Apply** offers reflection prompts for communication, learning, work, and personal growth.
- **Compare & Reflect** supports preference-based comparison without compatibility scores or rankings.

### Career

- **Career Explorer** presents structured occupational information across 30 curated occupations and 12 navigation families.
- **Career Detail** separates occupational facts, preparation context, considerations, and source provenance.
- **Career Interests** is an original 30-item activity-interest exploration organized across the six RIASEC domains.

## Product principles

- Exploration over verdicts
- Positive-first guidance
- No Career Fit percentage
- No MBTI-based career ranking
- User interpretation remains central
- Thai/English bilingual experience
- Personality, interests, and career information remain distinct perspectives

My Journey is an independent educational and exploratory project. It is not an official MBTI assessment, a diagnostic tool, or a scientifically validated career predictor.

## Technical highlights

- Vanilla HTML, CSS, and JavaScript
- Shared TH/EN translation catalog with persisted language preference
- Thai-first behavior for a first visit
- Local/session state for language, Guided Discovery context, Reviewed Best Fit, Journey, and Career Interests
- Data-driven 16-type explorer and type detail routes
- Channel-aware Guided Type Discovery engine with frozen prototype question banks
- Structured Career C1 occupation dataset
- Equal-weight Career C2 activity-interest engine
- Semantic HTML, keyboard-accessible controls, focus states, and responsive layouts
- Deterministic static production packaging
- Cloudflare Workers Static Assets target architecture

## Data and interpretation scope

### Personality framework

Personality content uses the MBTI preference framework for education and self-reflection. Guided Type Discovery questions and development thresholds are custom prototype content and are not validated psychometric measures. My Journey is not endorsed by The Myers-Briggs Company or the Myers & Briggs Foundation.

### Career knowledge

Career Explorer uses the **O\*NET Database 30.3** from the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA), licensed under **CC BY 4.0**, as its primary structured occupational reference. The **U.S. Bureau of Labor Statistics Occupational Outlook Handbook** is used as a secondary reference where applicable.

The current dataset contains 30 occupations and 12 project-defined navigation families. It does not include salary forecasts, labor-market localization for Thailand, or personality-based career rankings. My Journey translates, summarizes, combines, and reorganizes source information; USDOL/ETA and the source organizations have not approved, endorsed, or tested these modifications. O\*NET® is a trademark of USDOL/ETA.

### Career Interests

Career Interests is a custom original exploration with:

- 30 work-activity items
- Six RIASEC domains
- Five items per domain
- A 1–5 response scale
- Equal item weighting

It is not the official O\*NET Interest Profiler and is not presented as psychometrically validated.

## Production routes

| Area | Route |
| --- | --- |
| Home / MBTI Basics / Sources | `index.html` |
| Guided Type Discovery | `typing.html` |
| Personality Types | `types.html` |
| Type Detail | `type-detail.html?type=ENFP` |
| Compare Types | `compare.html?a=ENTP&b=INFJ` |
| My Type Journey | `journey.html` |
| Type Dynamics | `dynamics.html` |
| Apply | `apply.html` |
| Compare & Reflect | `reflect.html` |
| Career Explorer | `careers.html` |
| Career Detail | `career-detail.html?id=software-developer` |
| Career Interests | `career-interests.html` |

## Repository structure

```text
my-journey/
├── index.html
├── typing.html
├── types.html
├── type-detail.html
├── compare.html
├── journey.html
├── dynamics.html
├── apply.html
├── reflect.html
├── careers.html
├── career-detail.html
├── career-interests.html
├── assets/
│   ├── css/
│   ├── img/
│   ├── js/
│   └── vendor/
├── functions/
│   └── api/analytics/event.js
├── migrations/
│   └── 0001_analytics_foundation.sql
├── scripts/
│   └── build-dist.mjs
├── package.json
├── wrangler.jsonc
└── README.md
```

`functions/` and `migrations/` contain prepared analytics source. Analytics is disabled in the current v1 HTML and no D1 binding is configured or active.

## Build locally

Node.js is required. The current project declares no external package dependencies.

```powershell
npm run build
```

The build generates `dist/`, currently containing 13 HTML routes and 73 total files. These counts describe the current baseline and may change as the product evolves. Generated `dist/` content is intentionally excluded from Git.

If PowerShell resolves `npm.ps1` but local execution policy blocks it, use the Windows command shim without weakening the execution policy:

```powershell
npm.cmd run build
```

## Deployment architecture

- Target: Cloudflare Workers Static Assets
- Configuration: `wrangler.jsonc`
- Static output: `./dist`
- Worker project name: `my-journey`

Deployment, GitHub automation, D1, and analytics activation are intentionally outside this repository-freeze step.

## Roadmap after v1

- Work Values
- Career Perspectives
- Career × Type reflection
- Multi-Lens Career Exploration
- Career Compare
- Optional analytics activation

These are planned concepts only; no delivery dates are implied.

## Attribution and license status

- The interface began from the BootstrapMade **Mentor** template. The original template notice remains in `Readme.txt`, and the required BootstrapMade attribution is preserved in the website footer.
- O\*NET Database attribution and license context are documented above and within Career Explorer.
- Project software license: **not yet specified**. No open-source license is granted by this README.
