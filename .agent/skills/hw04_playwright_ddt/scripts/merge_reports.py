#!/usr/bin/env python3
"""
merge_reports.py — Merge 3 multi-browser Playwright JSON reports (results.json)
for a feature into:
  - features/<FR>/results.md (per-TC multi-browser status + HW02 comparison)
  - features/<FR>/bug_groups.md (factual grouping of failing TCs by first error line; NO AI-written bug descriptions)
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

ANSI_RE = re.compile(r"\x1b\[[0-9;]*m")


def strip_ansi(text: str) -> str:
    return ANSI_RE.sub("", text)


def collect_specs(suite: dict, out: list[dict]) -> None:
    for spec in suite.get("specs", []):
        out.append(spec)
    for child in suite.get("suites", []):
        collect_specs(child, out)


def parse_report_dir(report_dir: Path) -> dict:
    json_path = report_dir / "results.json" if report_dir.is_dir() else report_dir
    if not json_path.exists():
        raise FileNotFoundError(f"results.json not found at {json_path}")

    raw = json.loads(json_path.read_text(encoding="utf-8"))
    cfg = raw.get("config", {})
    meta = cfg.get("metadata", {}) or {}
    run_by = meta.get("Run by", "UNKNOWN")
    browser = meta.get("Browser", "")

    specs: list[dict] = []
    for s in raw.get("suites", []):
        collect_specs(s, specs)

    tc_results: dict[str, dict] = {}
    detected_project = browser
    for sp in specs:
        title: str = sp.get("title", "")
        tc_id = title.split()[0] if title else ""
        for t in sp.get("tests", []):
            proj = t.get("projectName") or detected_project or "unknown"
            detected_project = proj
            results = t.get("results", [])
            last = results[-1] if results else {}
            raw_status = last.get("status", "not_run")
            annotations = t.get("annotations", []) or last.get("annotations", []) or []
            is_blocked = any(a.get("type") == "Blocked" for a in annotations)

            if is_blocked:
                verdict = "Blocked"
            elif raw_status == "passed":
                verdict = "Pass"
            elif raw_status in ("failed", "timedOut"):
                verdict = "Fail"
            elif raw_status == "skipped":
                verdict = "Blocked" if is_blocked else "Not run"
            else:
                verdict = "Not run"

            errors = last.get("errors", []) or []
            first_err = ""
            if errors:
                msg = errors[0].get("message", "") or ""
                cleaned = [ln.strip() for ln in strip_ansi(msg).splitlines() if ln.strip()]
                first_err = cleaned[0] if cleaned else ""

            tc_results[tc_id] = {
                "verdict": verdict,
                "duration_ms": last.get("duration", 0),
                "first_error": first_err,
                "annotations": annotations,
            }

    return {
        "browser": detected_project or report_dir.name.split("_")[1],
        "report_rel": report_dir.as_posix(),
        "run_by": run_by,
        "results": tc_results,
    }


def normalize_signature(err: str) -> str:
    if not err:
        return "(no error message)"
    s = re.sub(r"http://localhost:\d+", "http://localhost:<port>", err)
    s = re.sub(r"hw04\.[a-z0-9.]*@eshop\.test", "<fresh_email>", s)
    # Normalize dynamic OTP / token numbers so identical failures across 3 browsers group together
    s = re.sub(r'(resetToken|OTP)="\d+"', r'\1="<otp>"', s)
    return s[:160]


def main() -> int:
    parser = argparse.ArgumentParser(description="Merge 3 browser Playwright reports for a feature.")
    parser.add_argument("data_file", type=Path, help="Path to data/<FR>.json")
    parser.add_argument("feature_dir", type=Path, help="Output directory features/<FR>")
    parser.add_argument("reports", nargs=3, type=Path, help="3 report directories (e.g. chromium firefox webkit)")
    args = parser.parse_args()

    dataset = json.loads(args.data_file.read_text(encoding="utf-8"))
    parsed_reports = [parse_report_dir(r) for r in args.reports]
    browsers = [r["browser"] for r in parsed_reports]

    args.feature_dir.mkdir(parents=True, exist_ok=True)
    results_md = args.feature_dir / "results.md"
    groups_md = args.feature_dir / "bug_groups.md"

    # Build results.md
    lines: list[str] = [
        f"# Kết quả chạy đa trình duyệt — {dataset['feature']} ({dataset['feature_name']})\n\n",
        "| Trình duyệt | Thư mục HTML Report | Định danh `Run by` |\n",
        "|---|---|---|\n",
    ]
    for r in parsed_reports:
        lines.append(f"| `{r['browser']}` | `{r['report_rel']}` | `{r['run_by']}` |\n")

    lines.append("\n## Bảng kết quả từng Test Case\n\n")
    hdr_browsers = " | ".join(f"`{b}`" for b in browsers)
    lines.append(f"| TC ID | Loại | Nguồn | HW02 | {hdr_browsers} |\n")
    lines.append("|---|---|---|---|" + "|".join(["---"] * len(browsers)) + "|\n")

    totals = {b: {"Pass": 0, "Fail": 0, "Blocked": 0, "Not run": 0} for b in browsers}
    fail_buckets: dict[str, list[dict]] = {}

    for tc in dataset["testcases"]:
        tc_id = tc["tc_id"]
        hw02_col = tc.get("hw02_status") or "—"
        cells = []
        for r in parsed_reports:
            b = r["browser"]
            entry = r["results"].get(tc_id, {"verdict": "Not run", "first_error": ""})
            v = entry["verdict"]
            totals[b][v] = totals[b].get(v, 0) + 1
            cells.append(v)
            if v == "Fail":
                sig = normalize_signature(entry["first_error"])
                fail_buckets.setdefault(sig, []).append(
                    {
                        "tc_id": tc_id,
                        "browser": b,
                        "hw02_bug": tc.get("hw02_bug", ""),
                        "first_error": entry["first_error"],
                    }
                )
        lines.append(
            f"| `{tc_id}` | {tc['type']} | {tc['source']} | {hw02_col} | {' | '.join(cells)} |\n"
        )

    lines.append("\n## Tổng hợp theo trình duyệt\n\n")
    lines.append(f"| Trạng thái | {hdr_browsers} |\n")
    lines.append("|---|" + "|".join(["---:"] * len(browsers)) + "|\n")
    for state in ("Pass", "Fail", "Blocked", "Not run"):
        row_vals = " | ".join(str(totals[b][state]) for b in browsers)
        lines.append(f"| **{state}** | {row_vals} |\n")

    results_md.write_text("".join(lines), encoding="utf-8")

    # Build factual bug_groups.md (strictly factual, no AI bug prose)
    g_lines: list[str] = [
        f"# Gom nhóm dữ kiện Test Case Fail — {dataset['feature']}\n\n",
        "> Chỉ liệt kê dữ kiện thất bại thực tế từ `results.json` để sinh viên tự phân tích nguyên nhân gốc và viết Bug Report (`🔒`).\n\n",
    ]
    if not fail_buckets:
        g_lines.append("_Không có Test Case nào ở trạng thái Fail._\n")
    else:
        for idx, (sig, items) in enumerate(fail_buckets.items(), start=1):
            tcs_unique = sorted({it["tc_id"] for it in items})
            hw02_bugs = sorted({it["hw02_bug"] for it in items if it["hw02_bug"]})
            g_lines.append(f"## Nhóm G{idx} ({len(tcs_unique)} TC)\n\n")
            g_lines.append(f"- **Chữ ký assertion đầu tiên:** `{sig}`\n")
            g_lines.append(f"- **Các TC bị Fail:** {', '.join(f'`{t}`' for t in tcs_unique)}\n")
            g_lines.append(
                f"- **Đối chiếu mã Bug HW02 (nếu có):** {', '.join(f'`{b}`' for b in hw02_bugs) or 'Chưa có / Mở rộng mới'}\n\n"
            )

    groups_md.write_text("".join(g_lines), encoding="utf-8")
    print(f"Merged 3 reports -> {results_md} & {groups_md}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
