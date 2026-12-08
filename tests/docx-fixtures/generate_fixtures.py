#!/usr/bin/env python3
"""Generate deterministic synthetic DOCX fixtures for Images Format Converter Phase 10.

Install the isolated test dependency first:
    python -m pip install -r tests/requirements-docx-fixtures.txt

Run from the repository root:
    python tests/docx-fixtures/generate_fixtures.py
"""
from __future__ import annotations

import json
import struct
import zlib
from pathlib import Path

from docx import Document
from docx.enum.section import WD_SECTION
from docx.enum.table import WD_TABLE_ALIGNMENT, WD_CELL_VERTICAL_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.shared import Inches, Pt, RGBColor

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "generated"
OUTPUT.mkdir(parents=True, exist_ok=True)


def set_cell_text(cell, text: str, bold: bool = False) -> None:
    cell.text = text
    for paragraph in cell.paragraphs:
        for run in paragraph.runs:
            run.bold = bold
            run.font.size = Pt(9)
    cell.vertical_alignment = WD_CELL_VERTICAL_ALIGNMENT.CENTER


def add_footer_page_number(section) -> None:
    paragraph = section.footer.paragraphs[0]
    paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
    paragraph.add_run("Phase 10 fixture | Page ")
    field = paragraph.add_run()
    field._r.append(
        __import__("docx").oxml.OxmlElement("w:fldChar")
    )
    field._r[-1].set(
        __import__("docx").oxml.ns.qn("w:fldCharType"), "begin"
    )
    instruction = __import__("docx").oxml.OxmlElement("w:instrText")
    instruction.set(
        __import__("docx").oxml.ns.qn("xml:space"), "preserve"
    )
    instruction.text = " PAGE "
    field._r.addnext(instruction)
    end = __import__("docx").oxml.OxmlElement("w:fldChar")
    end.set(__import__("docx").oxml.ns.qn("w:fldCharType"), "end")
    instruction.addnext(end)


def png_chunk(kind: bytes, data: bytes) -> bytes:
    payload = kind + data
    return (
        struct.pack(">I", len(data))
        + payload
        + struct.pack(">I", zlib.crc32(payload) & 0xFFFFFFFF)
    )


def create_test_png(path: Path, width: int = 320, height: int = 180) -> None:
    """Create a patterned RGB PNG using only the Python standard library."""
    rows = []
    for y in range(height):
        row = bytearray([0])
        for x in range(width):
            block = ((x // 20) + (y // 20)) % 2
            if x < width // 2:
                pixel = (30 + (x * 120 // width), 110 + (y * 90 // height), 190 if block else 225)
            else:
                pixel = (220 if block else 245, 90 + (y * 100 // height), 55 + (x * 80 // width))
            row.extend(pixel)
        rows.append(bytes(row))
    raw = b"".join(rows)
    data = (
        b"\x89PNG\r\n\x1a\n"
        + png_chunk(b"IHDR", struct.pack(">2I5B", width, height, 8, 2, 0, 0, 0))
        + png_chunk(b"IDAT", zlib.compress(raw, 9))
        + png_chunk(b"IEND", b"")
    )
    path.write_bytes(data)


def save(doc: Document, filename: str) -> None:
    path = OUTPUT / filename
    doc.save(path)
    print(f"Created {path.relative_to(ROOT.parent)}")


def fixture_01_basic_text() -> None:
    doc = Document()
    doc.add_heading("Basic text and paragraph flow", 0)
    doc.add_paragraph(
        "This synthetic document checks ordinary paragraph rendering, "
        "line wrapping, punctuation, and paragraph spacing."
    )
    doc.add_heading("A second-level heading", level=2)
    doc.add_paragraph(
        "The quick brown fox jumps over the lazy dog. "
        "0123456789 !?.,:;()[]{}"
    )
    doc.add_paragraph("A short paragraph.")
    doc.add_paragraph(
        "A deliberately longer paragraph " * 18
    )
    save(doc, "01-basic-text.docx")


def fixture_02_lists() -> None:
    doc = Document()
    doc.add_heading("Numbered and bulleted lists", 0)
    doc.add_heading("Numbered sequence", level=1)
    for text in ["Prepare the source document", "Run local conversion", "Inspect the PDF"]:
        doc.add_paragraph(text, style="List Number")
    doc.add_heading("Bulleted items", level=1)
    for text in ["Tables", "Images", "Headers and footers", "Unicode characters"]:
        doc.add_paragraph(text, style="List Bullet")
    doc.add_heading("Nested list indentation", level=1)
    doc.add_paragraph("Parent item", style="List Bullet")
    doc.add_paragraph("Nested item A", style="List Bullet 2")
    doc.add_paragraph("Nested item B", style="List Bullet 2")
    save(doc, "02-lists.docx")


def fixture_03_tables() -> None:
    doc = Document()
    doc.add_heading("Tables and cell layout", 0)
    doc.add_paragraph("A 4-column table with varied text lengths and multiple rows.")
    table = doc.add_table(rows=1, cols=4)
    table.style = "Table Grid"
    table.alignment = WD_TABLE_ALIGNMENT.CENTER
    headers = ["ID", "Feature", "Expected check", "Status"]
    for cell, value in zip(table.rows[0].cells, headers):
        set_cell_text(cell, value, bold=True)
    rows = [
        ("T-01", "Short text", "One line in a cell", "Pending"),
        ("T-02", "Long text", "A longer sentence that should wrap naturally inside the available column width.", "Pending"),
        ("T-03", "Unicode", "Karawang • café • naïve • Ελληνικά", "Pending"),
        ("T-04", "Numbers", "1234567890 / 12.50 / 2026-12-08", "Pending"),
    ]
    for values in rows:
        cells = table.add_row().cells
        for cell, value in zip(cells, values):
            set_cell_text(cell, value)
    doc.add_paragraph("Text immediately after the table.")
    save(doc, "03-tables.docx")


def fixture_04_images() -> None:
    doc = Document()
    doc.add_heading("Embedded image placement", 0)
    doc.add_paragraph("Inline image at a fixed width:")
    image_path = OUTPUT / "phase10-pattern.png"
    create_test_png(image_path)
    doc.add_picture(str(image_path), width=Inches(4.5))
    doc.add_paragraph(
        "The image above contains a two-part color pattern. Check its dimensions, "
        "aspect ratio, placement, and whether it remains inside the page margins."
    )
    save(doc, "04-images.docx")


def fixture_05_headers_footers() -> None:
    doc = Document()
    section = doc.sections[0]
    section.header.paragraphs[0].text = "PHASE 10 | SYNTHETIC TEST DOCUMENT"
    section.footer.paragraphs[0].text = "Confidentiality: synthetic data only | "
    add_footer_page_number(section)
    doc.add_heading("Headers, footers, and page fields", 0)
    doc.add_paragraph("The header and footer should repeat on every page.")
    for index in range(1, 7):
        doc.add_heading(f"Section {index}", level=1)
        doc.add_paragraph(("Repeated paragraph content for page flow. " * 8))
    save(doc, "05-headers-footers.docx")


def fixture_06_sections_pagination() -> None:
    doc = Document()
    doc.add_heading("Sections and pagination", 0)
    doc.add_paragraph("This first section uses portrait orientation.")
    for index in range(1, 4):
        doc.add_paragraph(f"Portrait content block {index}. " * 10)
    section = doc.add_section(WD_SECTION.NEW_PAGE)
    section.orientation = 1  # WD_ORIENT.LANDSCAPE
    section.page_width, section.page_height = section.page_height, section.page_width
    doc.add_heading("Landscape section", 0)
    doc.add_paragraph("The next table should fit better on the landscape page.")
    table = doc.add_table(rows=1, cols=6)
    table.style = "Table Grid"
    for index, cell in enumerate(table.rows[0].cells, start=1):
        set_cell_text(cell, f"Column {index}", bold=True)
    for row_index in range(1, 5):
        cells = table.add_row().cells
        for col_index, cell in enumerate(cells, start=1):
            set_cell_text(cell, f"R{row_index} C{col_index}")
    doc.add_page_break()
    doc.add_heading("Explicit page break", 0)
    doc.add_paragraph("This heading should begin after the explicit page break.")
    save(doc, "06-sections-pagination.docx")


def fixture_07_fonts_unicode() -> None:
    doc = Document()
    doc.add_heading("Fonts, scripts, and Unicode", 0)
    samples = [
        ("Arial", "Arial sample: The quick brown fox 1234567890"),
        ("Times New Roman", "Times New Roman sample: Serif text and punctuation."),
        ("Courier New", "Courier New sample: MONOSPACE 0123456789"),
        ("Calibri", "Calibri sample: mixed font metrics and wrapping."),
    ]
    for font_name, text in samples:
        paragraph = doc.add_paragraph()
        run = paragraph.add_run(text)
        run.font.name = font_name
        run.font.size = Pt(12)
    doc.add_heading("Unicode samples", level=1)
    doc.add_paragraph("Indonesian: Selamat pagi, dokumen ini berisi data sintetis.")
    doc.add_paragraph("Accents: café, naïve, façade, déjà vu.")
    doc.add_paragraph("Greek: Ελληνικά | Cyrillic: Привет | Japanese: 日本語")
    doc.add_paragraph("Symbols: €, £, ¥, ©, ®, ™, ✓, →, ≤, ≥")
    save(doc, "07-fonts-unicode.docx")


def fixture_08_complex_content() -> None:
    doc = Document()
    doc.add_heading("Mixed content and layout stress", 0)
    doc.add_paragraph(
        "This fixture combines headings, emphasis, links-like text, tables, "
        "lists, and long paragraphs to expose layout interactions."
    )
    paragraph = doc.add_paragraph()
    paragraph.add_run("Bold text. ").bold = True
    paragraph.add_run("Italic text. ").italic = True
    paragraph.add_run("Underlined text. ").underline = True
    doc.add_heading("Checklist", level=1)
    for item in ["Input validated", "Runtime loaded", "Output inspected"]:
        doc.add_paragraph(item, style="List Bullet")
    table = doc.add_table(rows=2, cols=3)
    table.style = "Table Grid"
    for index, value in enumerate(["Area", "Expected behavior", "Observation"]):
        set_cell_text(table.rows[0].cells[index], value, bold=True)
    values = ["Pagination", "No unexpected blank pages", "Record page count"]
    for index, value in enumerate(values):
        set_cell_text(table.rows[1].cells[index], value)
    doc.add_heading("Long text wrapping", level=1)
    doc.add_paragraph(
        "A long paragraph is useful for detecting differences in font metrics, "
        "line height, word wrapping, and page breaks. " * 14
    )
    save(doc, "08-complex-content.docx")


def main() -> None:
    fixtures = [
        ("01-basic-text.docx", "Basic text, headings, paragraph spacing"),
        ("02-lists.docx", "Numbered, bulleted, and nested lists"),
        ("03-tables.docx", "Multi-column tables, wrapping, Unicode in cells"),
        ("04-images.docx", "Embedded raster image, aspect ratio, placement"),
        ("05-headers-footers.docx", "Repeating header/footer and page number field"),
        ("06-sections-pagination.docx", "Portrait/landscape sections and explicit page break"),
        ("07-fonts-unicode.docx", "Font substitution, mixed scripts, Unicode symbols"),
        ("08-complex-content.docx", "Mixed formatting, lists, table, and long paragraphs"),
    ]
    for builder in (
        fixture_01_basic_text,
        fixture_02_lists,
        fixture_03_tables,
        fixture_04_images,
        fixture_05_headers_footers,
        fixture_06_sections_pagination,
        fixture_07_fonts_unicode,
        fixture_08_complex_content,
    ):
        builder()
    (OUTPUT / "manifest.json").write_text(
        json.dumps(
            [{"file": name, "coverage": coverage} for name, coverage in fixtures],
            indent=2,
            ensure_ascii=False,
        ) + "\n",
        encoding="utf-8",
    )
    print(f"\nGenerated {len(fixtures)} DOCX fixtures in: {OUTPUT}")


if __name__ == "__main__":
    main()
