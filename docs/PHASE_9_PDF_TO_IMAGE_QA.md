# Phase 9 — PDF to Image QA Record

**Integrated branch:** `main`  
**Feature PR:** [#16](https://github.com/andra-gs/Images-Format-Converter/pull/16)  
**Merge commit:** `1843e9b`  
**Manual browser QA date:** 2026-11-30  
**Manual QA status:** Passed (project-owner reported)  
**Integration status:** Merged into `main`

## Automated and production checks

- [x] `npm test` — passed in the PR's GitHub Actions checks.
- [x] `npm run build` — passed in the PR's GitHub Actions checks.
- [x] Phase 4 validation — passed.
- [x] Phase 8 validation — passed.
- [x] Phase 9 validation — passed.
- [x] CodeQL Advanced — passed.
- [x] PR #16 merged into `main`; merge commit: `1843e9b`.

These CI results were checked during PR review. They are not a claim that the commands were rerun locally after merge.

## Manual browser QA

The project owner reported that all 12 QA categories passed against the integrated Phase 9 application on 2026-11-30.

- [x] Application preparation.
- [x] PDF upload and document management.
- [x] Page selection and rendering settings.
- [x] PNG output.
- [x] JPEG output.
- [x] WebP output.
- [x] Preview and download.
- [x] Progress reporting and cancellation.
- [x] Password handling and error handling.
- [x] Resource lifecycle and stability.
- [x] Responsive layout and presentation.
- [x] Final verification (`npm test`, production build, Console/Network checks).

**Owner-reported result:** all categories passed; no bugs or additional findings were reported.

## PDF.js compatibility finding

The initial `pdfjs-dist@6.5.438` runtime failed during page rendering in the tested browser because it called `Map.prototype.getOrInsertComputed`, which was unavailable in that runtime. Pinning `pdfjs-dist@5.4.624` resolved the observed preview failure.

The dependency and lockfile correction was committed as `1c78223`. The production PDF.js worker and supporting assets are served locally. Phase 9 does not send PDF content to a remote rendering service.

## Scope and verification notes

- The manual QA result above is reported by the project owner; it was not independently rerun by the reviewer.
- The reported responsive-layout pass is recorded as supplied. This record does not add unreported device models, browser versions, formal memory benchmarks, or independent-viewer measurements.
- Provisional PDF resource limits remain subject to dedicated real-device memory/performance measurement as stated in the Phase 9 technical decisions.
- Phase 9 is integrated into `main`. Publication in a future stable release remains a separate release decision.

## Completion status

Phase 9 implementation, PR review/merge, automated CI checks, and owner-reported manual browser QA are complete.
