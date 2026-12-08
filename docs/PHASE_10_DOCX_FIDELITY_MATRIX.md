# Phase 10 — DOCX Fidelity Test Matrix

**Status:** Corpus specification and generator committed; reference exports and conversion comparisons pending.  
**Owner:** Andra  
**Branch:** `phase-10-docx-engine`

## 1. Purpose

Define a repeatable comparison between each synthetic DOCX source, a reference PDF, and the PDF produced by the browser-local candidate engine. This matrix does not declare the candidate engine accurate or production-ready.

## 2. Corpus

Generate the eight source files with `tests/docx-fixtures/generate_fixtures.py`. Coverage details and reference-export instructions are in `tests/docx-fixtures/README.md`.

| ID | Fixture | Main checks | Reference PDF |
|---|---|---|---|
| F01 | 01-basic-text | Text flow, headings, wrapping, spacing | Pending |
| F02 | 02-lists | Numbering, bullets, nesting, indentation | Pending |
| F03 | 03-tables | Column widths, wrapping, cell alignment, row flow | Pending |
| F04 | 04-images | Image presence, scale, aspect ratio, placement | Pending |
| F05 | 05-headers-footers | Repeating content, page-number field | Pending |
| F06 | 06-sections-pagination | Section size/orientation, page breaks, page count | Pending |
| F07 | 07-fonts-unicode | Font metrics, substitutions, scripts, glyph coverage | Pending |
| F08 | 08-complex-content | Combined formatting and pagination interactions | Pending |

## 3. Reference environment record

Complete this before comparing results:

| Field | Value |
|---|---|
| Reference renderer | Pending, Microsoft Word preferred |
| Renderer version/build | Pending |
| Operating system/version | Pending |
| Installed fonts | Pending |
| Export method/settings | Pending |
| Test date | Pending |
| Operator | Pending |

Do not compare a Word-rendered reference for some fixtures with a LibreOffice-rendered reference for others without labelling the renderer difference. A LibreOffice reference does not establish Microsoft Word equivalence.

## 4. Per-fixture result record

Copy this section for each fixture:

| Field | Result |
|---|---|
| Fixture ID / source file | Pending |
| Reference PDF file | Pending |
| Browser and version | Pending |
| Device / OS | Pending |
| Input size | Pending |
| Reference page count and dimensions | Pending |
| Output page count and dimensions | Pending |
| Conversion duration | Pending |
| Output size | Pending |
| Peak process memory observation | Pending |
| Text and line-wrap differences | Pending |
| Table differences | Pending |
| Image differences | Pending |
| Header/footer differences | Pending |
| Pagination / blank-page differences | Pending |
| Font / Unicode differences | Pending |
| Content loss / clipping | Pending |
| Result | Not tested |

## 5. Scoring guidance

Do not invent a numeric pass threshold before the project owners agree on one. Initially classify each observation as:

- **Pass:** no visually meaningful difference for the feature under test.
- **Minor difference:** small layout variation that does not hide, remove, or materially reorder content.
- **Major difference:** content moves materially, layout breaks, or important visual structure differs.
- **Failure:** content is missing/corrupt, clipped, unreadable, or page structure is unusable.
- **Not applicable:** the fixture does not exercise the feature.

The final acceptance threshold must be agreed by Andra and Farrel and recorded here before a Go/No-Go decision. Do not average away a critical failure such as missing text or an omitted image.

## 6. Current result

No reference PDFs have been generated and no fixture has been compared with the candidate engine yet. The existing smoke test proves only that one unspecified DOCX produced an openable PDF. It is not a fidelity result.
