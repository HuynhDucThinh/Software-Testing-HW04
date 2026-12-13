#!/usr/bin/env python3
"""
export_pdfs.py — Render HW04 Markdown deliverables to clean A4 PDFs using python-markdown
and the locally installed Playwright Chromium engine (supports full UTF-8 Vietnamese, tables,
wrapped fenced code blocks, and embedded local PNG/JPG screenshots).
"""
from __future__ import annotations

import shutil
import subprocess
import sys
from pathlib import Path

import markdown

TARGETS = [
    ("23120199_HW04_Report.md", "23120199_HW04_Report.pdf", "HW04 Automation Testing Report — 23120199"),
    ("AI_Audit_Report.md", "AI_Audit_Report.pdf", "HW04 AI Audit Report — 23120199"),
    ("AI_Critique.md", "AI_Critique.pdf", "HW04 AI Critique (200-300 words) — 23120199"),
    ("Bug_Report.md", "Bug_Report.pdf", "HW04 Consolidated Bug Report — 23120199"),
]

CSS = """
@page {
  size: A4;
  margin: 18mm 16mm 18mm 16mm;
}
body {
  font-family: "Segoe UI", "Roboto", "Helvetica Neue", Arial, sans-serif;
  font-size: 10.5pt;
  line-height: 1.55;
  color: #1f2937;
  max-width: 100%;
  margin: 0;
}
h1 {
  font-size: 17pt;
  color: #0f172a;
  border-bottom: 2px solid #2563eb;
  padding-bottom: 6px;
  margin-top: 0;
  page-break-after: avoid;
}
h2 {
  font-size: 13.5pt;
  color: #1e3a8a;
  border-bottom: 1px solid #cbd5e1;
  padding-bottom: 4px;
  margin-top: 18px;
  page-break-after: avoid;
}
h3 {
  font-size: 11.5pt;
  color: #1e40af;
  margin-top: 14px;
  page-break-after: avoid;
}
p, li {
  text-align: left;
  overflow-wrap: break-word;
}
blockquote {
  border-left: 4px solid #2563eb;
  background: #f8fafc;
  margin: 10px 0;
  padding: 8px 12px;
  color: #334155;
}
table {
  width: 100%;
  border-collapse: collapse;
  margin: 10px 0 14px 0;
  font-size: 9pt;
  table-layout: auto;
}
th, td {
  border: 1px solid #cbd5e1;
  padding: 5px 7px;
  vertical-align: top;
  overflow-wrap: break-word;
  word-break: break-word;
}
th {
  background: #eff6ff;
  color: #0f172a;
  font-weight: 600;
  text-align: left;
}
tr:nth-child(even) td {
  background: #f8fafc;
}
code {
  font-family: "Cascadia Code", Consolas, "Courier New", monospace;
  font-size: 8.8pt;
  background: #f1f5f9;
  padding: 1px 4px;
  border-radius: 3px;
  color: #0f172a;
}
pre {
  background: #f8fafc;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  padding: 8px 10px;
  overflow-x: hidden;
  white-space: pre-wrap;
  word-break: break-word;
  font-size: 8.3pt;
  line-height: 1.4;
}
pre code {
  background: transparent;
  padding: 0;
  font-size: inherit;
}
img {
  max-width: 100%;
  height: auto;
  display: block;
  margin: 8px auto;
  border: 1px solid #cbd5e1;
  border-radius: 4px;
  page-break-inside: avoid;
}
hr {
  border: none;
  border-top: 1px solid #e2e8f0;
  margin: 16px 0;
}
a {
  color: #1d4ed8;
  text-decoration: none;
  word-break: break-all;
}
"""

NODE_RENDER_SCRIPT = r"""
const { chromium } = require('playwright');
const path = require('node:path');
const fs = require('node:fs');

(async () => {
  const jobs = JSON.parse(fs.readFileSync(process.argv[2], 'utf-8'));
  const browser = await chromium.launch();
  try {
    const page = await browser.newPage();
    for (const job of jobs) {
      const fileUrl = 'file:///' + job.html.replace(/\\/g, '/');
      await page.goto(fileUrl, { waitUntil: 'networkidle' });
      await page.pdf({
        path: job.pdf,
        format: 'A4',
        printBackground: true,
        displayHeaderFooter: true,
        headerTemplate: `<div style="font-size:8px;color:#64748b;width:100%;padding:0 16mm;display:flex;justify-content:space-between;"><span>${job.title}</span><span>MSSV: 23120199</span></div>`,
        footerTemplate: `<div style="font-size:8px;color:#64748b;width:100%;padding:0 16mm;display:flex;justify-content:space-between;"><span>Huynh Duc Thinh - HW04 Automation Testing</span><span>Page <span class="pageNumber"></span> / <span class="totalPages"></span></span></div>`,
        margin: { top: '18mm', right: '14mm', bottom: '18mm', left: '14mm' },
      });
      const kb = (fs.statSync(job.pdf).size / 1024).toFixed(1);
      console.log(`Rendered PDF: ${path.basename(job.pdf)} (${kb} KB)`);
    }
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
"""


def main() -> int:
    repo_root = Path(__file__).resolve().parents[1]
    build_dir = repo_root / "_demo" / "pdf_build"
    if build_dir.exists():
        shutil.rmtree(build_dir)
    build_dir.mkdir(parents=True, exist_ok=True)

    import json

    jobs: list[dict] = []
    try:
        for md_rel, pdf_rel, doc_title in TARGETS:
            md_path = repo_root / md_rel
            if not md_path.exists():
                print(f"ERROR: Missing source Markdown: {md_path}", file=sys.stderr)
                return 1
            raw_md = md_path.read_text(encoding="utf-8")
            body_html = markdown.markdown(
                raw_md,
                extensions=["tables", "fenced_code", "sane_lists", "nl2br"],
            )
            base_href = f"file:///{repo_root.as_posix().rstrip('/')}/"
            full_html = (
                "<!DOCTYPE html>\n<html lang=\"vi\">\n<head>\n"
                "<meta charset=\"utf-8\">\n"
                f"<base href=\"{base_href}\">\n"
                f"<title>{doc_title}</title>\n"
                f"<style>{CSS}</style>\n"
                "</head>\n<body>\n"
                f"{body_html}\n"
                "</body>\n</html>\n"
            )
            html_file = build_dir / f"{md_path.stem}.html"
            html_file.write_text(full_html, encoding="utf-8")
            jobs.append(
                {
                    "html": str(html_file),
                    "pdf": str(repo_root / pdf_rel),
                    "title": doc_title,
                }
            )

        jobs_json = build_dir / "jobs.json"
        jobs_json.write_text(json.dumps(jobs, ensure_ascii=False, indent=2), encoding="utf-8")
        runner_js = build_dir / "render.cjs"
        runner_js.write_text(NODE_RENDER_SCRIPT, encoding="utf-8")

        subprocess.check_call(["node", str(runner_js), str(jobs_json)], cwd=repo_root)
    finally:
        shutil.rmtree(build_dir, ignore_errors=True)

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
