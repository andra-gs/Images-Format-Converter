# Phase 10 DOCX fixture corpus

This directory contains the generator for a synthetic, reproducible DOCX test corpus. The generated DOCX files and their reference PDFs are local test artifacts and are not committed by default.

## Generate the DOCX files

From the repository root:

```bash
python -m pip install -r tests/requirements-docx-fixtures.txt
python tests/docx-fixtures/generate_fixtures.py
```

Output is written to `tests/docx-fixtures/generated/`.

The generator uses synthetic text only. It creates a patterned PNG locally for the embedded-image fixture. It does not read personal documents or contact a remote service.

## Fixture inventory

| File | Primary coverage |
|---|---|
| `01-basic-text.docx` | Headings, paragraphs, line wrapping, spacing |
| `02-lists.docx` | Numbered, bulleted, and nested lists |
| `03-tables.docx` | Multi-column table, cell wrapping, Unicode |
| `04-images.docx` | Embedded raster image, dimensions, aspect ratio, placement |
| `05-headers-footers.docx` | Repeating header/footer and page-number field |
| `06-sections-pagination.docx` | Portrait/landscape sections and explicit page break |
| `07-fonts-unicode.docx` | Font substitution, accented text, Greek, Cyrillic, Japanese, symbols |
| `08-complex-content.docx` | Mixed formatting, lists, table, and long paragraphs |

These fixtures are a minimum repeatable corpus, not a complete representation of all Microsoft Word features. Charts, SmartArt, tracked changes, comments, embedded OLE objects, equations, RTL paragraphs, and floating/anchored images remain separate future test cases.

## Create reference PDFs

For each generated DOCX:

1. Open the DOCX in Microsoft Word on the designated reference machine.
2. Export/save it as PDF. Do not use screenshots or browser print-to-PDF as the reference.
3. Save the PDF beside the DOCX using the same basename, for example `01-basic-text.reference-word.pdf`.
4. Record Word version/build, operating system, installed fonts, export settings, and date in the test matrix.
5. Keep the DOCX and reference PDF unchanged for all candidate runs.

If Microsoft Word is unavailable, LibreOffice Desktop may create a separately labelled reference such as `01-basic-text.reference-libreoffice.pdf`. Do not mix Word and LibreOffice references in one comparison set or describe a LibreOffice reference as proof of Word equivalence.

## Run the browser harness

Use the existing isolated harness documented in `docs/PHASE_10_RUNTIME_HARNESS_QA.md`. Select each fixture separately. Save each generated PDF with a consistent name, such as `01-basic-text.output-chrome-<version>.pdf`. Keep output files local and do not commit personal documents.

## Comparison checklist

For each fixture, record:

- Page count and page dimensions/orientation.
- Text content, line wrapping, paragraph spacing, and heading positions.
- Table dimensions, column widths, cell wrapping, and row/page breaks.
- Image presence, dimensions, aspect ratio, and placement.
- Header/footer repetition and page-number field values.
- Font substitutions, missing glyphs, and Unicode rendering.
- Unexpected blank pages, clipping, overflow, or content loss.
- Conversion time, input/output sizes, browser/version, and memory observations.

A successful PDF signature or successful opening is not a fidelity pass. Agree on the acceptable threshold with both Andra and Farrel before scoring or making a Go/No-Go decision.

## Artifact policy

- Generated DOCX, PNG, reference PDF, and converted PDF files are test artifacts.
- Do not commit runtime binaries or private/confidential documents.
- Synthetic DOCX generation is reproducible from the committed script.
- Reference PDFs should be stored in a controlled test-artifact location only after the reference environment is recorded.
