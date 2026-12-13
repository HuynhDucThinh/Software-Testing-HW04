#!/usr/bin/env python3
"""
summary.py — Automatically compute HW04 Test Summary metrics from official reports/*/results.json
and git commit history (counting commits touching tests/*.spec.ts), updating the
<!-- SUMMARY:BEGIN --> ... <!-- SUMMARY:END --> block in README.md without touching student self-assessment cells.
"""
from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path


def count_spec_commits(repo_root: Path) -> int:
    try:
        out = subprocess.check_output(
            ["git", "log", "--oneline", "--", "tests/*.spec.ts", "tests/*.spec.js"],
            cwd=repo_root,
            text=True,
            encoding="utf-8",
        )
        return len([ln for ln in out.splitlines() if ln.strip()])
    except Exception:
        return 0


def count_automated_tcs(data_dir: Path) -> dict[str, int]:
    counts: dict[str, int] = {}
    for feat in ("FR03", "FR08", "FR14"):
        p = data_dir / f"{feat}.json"
        if p.exists():
            payload = json.loads(p.read_text(encoding="utf-8"))
            counts[feat] = len(payload.get("testcases", []))
        else:
            counts[feat] = 0
    return counts


def collect_specs(suite: dict, out: list[dict]) -> None:
    for sp in suite.get("specs", []):
        out.append(sp)
    for ch in suite.get("suites", []):
        collect_specs(ch, out)


def load_open_question_ids(data_dir: Path) -> set[str]:
    """TC có trường `open_question` trong data/<FR>.json: nếu Fail thì thống kê riêng, không tính là lỗi SUT."""
    ids: set[str] = set()
    for feat in ("FR03", "FR08", "FR14"):
        p = data_dir / f"{feat}.json"
        if p.exists():
            payload = json.loads(p.read_text(encoding="utf-8"))
            ids.update(t["tc_id"] for t in payload.get("testcases", []) if t.get("open_question"))
    return ids


def scan_official_reports(reports_dir: Path, open_ids: set[str] | None = None) -> list[dict]:
    open_ids = open_ids or set()
    runs: list[dict] = []
    if not reports_dir.exists():
        return runs
    for sub in sorted(reports_dir.iterdir()):
        res_file = sub / "results.json"
        if not sub.is_dir() or not res_file.exists():
            continue
        raw = json.loads(res_file.read_text(encoding="utf-8"))
        meta = (raw.get("config", {}) or {}).get("metadata", {}) or {}
        specs: list[dict] = []
        for s in raw.get("suites", []):
            collect_specs(s, specs)

        passed = failed = blocked = failed_open = 0
        for sp in specs:
            tc_id = (sp.get("title", "").split(" ") or [""])[0]
            for t in sp.get("tests", []):
                results = t.get("results", [])
                last = results[-1] if results else {}
                st = last.get("status", "")
                anns = t.get("annotations", []) or last.get("annotations", []) or []
                if any(a.get("type") == "Blocked" for a in anns):
                    blocked += 1
                elif st == "passed":
                    passed += 1
                elif st in ("failed", "timedOut"):
                    failed += 1
                    if tc_id in open_ids or any(a.get("type") == "Open question" for a in anns):
                        failed_open += 1

        runs.append(
            {
                "folder": f"reports/{sub.name}/",
                "feature": meta.get("Feature", sub.name.split("_")[0]),
                "browser": meta.get("Browser", sub.name.split("_")[1] if "_" in sub.name else ""),
                "run_by": meta.get("Run by", ""),
                "executed": passed + failed + blocked,
                "passed": passed,
                "failed": failed,
                "failed_open": failed_open,
                "blocked": blocked,
            }
        )
    return runs


def main() -> int:
    repo_root = Path(__file__).resolve().parents[1]
    readme_path = repo_root / "README.md"
    tc_counts = count_automated_tcs(repo_root / "data")
    total_automated = sum(tc_counts.values())
    spec_commits = count_spec_commits(repo_root)
    runs = scan_official_reports(repo_root / "reports", load_open_question_ids(repo_root / "data"))

    tot_exec = sum(r["executed"] for r in runs)
    tot_pass = sum(r["passed"] for r in runs)
    tot_fail = sum(r["failed"] for r in runs)
    tot_fail_open = sum(r["failed_open"] for r in runs)
    tot_block = sum(r["blocked"] for r in runs)
    bugs_dir = repo_root / "bugs"
    bug_count = len(list(bugs_dir.glob("BUG-*.md"))) if bugs_dir.exists() else 0

    block_lines = [
        "<!-- SUMMARY:BEGIN -->\n",
        "_Bảng sinh tự động bởi `python tools/summary.py` từ dữ liệu `reports/*/results.json` và `git log`._\n\n",
        "| Chỉ số | Giá trị |\n",
        "|---|---|\n",
        "| Số lượng tính năng (Features) | 3 (`FR-03`, `FR-08`, `FR-14`) |\n",
        f"| Số Test Cases tự động hóa (Data-Driven) | {total_automated} (`FR-03`: {tc_counts['FR03']}, `FR-08`: {tc_counts['FR08']}, `FR-14`: {tc_counts['FR14']}) |\n",
        f"| Số lượt chạy trình duyệt chính thức (Browser Runs) | {len(runs)} / 9 |\n",
        f"| Tổng lượt thực thi (Executed / Passed / Failed / Blocked) | {tot_exec} / {tot_pass} / {tot_fail} / {tot_block} |\n",
        f"| Phân rã lượt Failed | {tot_fail - tot_fail_open} do lỗi SUT (đã lập Bug Report) · {tot_fail_open} chờ làm rõ đặc tả (câu hỏi mở, không lập bug) |\n",
        f"| Số lượng Bug đã báo cáo (Markdown & GitHub Issues) | {bug_count} ([bugs/README.md](./bugs/README.md)) |\n",
        f"| Số commit chạm file test script (`tests/*.spec.ts`) | {spec_commits} (yêu cầu ≥ 8) |\n",
        "| Demo Video (Task 2 — ≥ 5 phút, Unlisted) | https://www.youtube.com/watch?v=oZPd4vldC_A (`11:22`) |\n",
        "| Agent Skill Demo Video (Task 3 — Unlisted) | https://youtu.be/G7bRfTQBaK8 (`05:10`) |\n",
    ]

    if runs:
        block_lines.extend(
            [
                "\n| Feature | Browser | Executed | Passed | Failed (SUT / câu hỏi mở) | Blocked | Report · `Run by` |\n",
                "|---|---|---:|---:|---:|---:|---|\n",
            ]
        )
        for r in runs:
            block_lines.append(
                f"| `{r['feature']}` | `{r['browser']}` | {r['executed']} | {r['passed']} | {r['failed']} ({r['failed'] - r['failed_open']} / {r['failed_open']}) | {r['blocked']} | `{r['folder']}` · `{r['run_by']}` |\n"
            )

    block_lines.append("<!-- SUMMARY:END -->")
    new_block = "".join(block_lines)

    content = readme_path.read_text(encoding="utf-8")
    updated, n = re.subn(
        r"<!-- SUMMARY:BEGIN -->.*?<!-- SUMMARY:END -->",
        lambda _: new_block,
        content,
        flags=re.DOTALL,
    )
    if n == 0:
        raise RuntimeError("Markers <!-- SUMMARY:BEGIN --> / <!-- SUMMARY:END --> not found in README.md")
    readme_path.write_text(updated, encoding="utf-8")
    print(f"Updated README.md summary (automated={total_automated}, runs={len(runs)}, spec_commits={spec_commits})")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
