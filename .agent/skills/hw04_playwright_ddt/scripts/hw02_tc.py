#!/usr/bin/env python3
"""
hw02_tc.py — Extract baseline test cases for FR-03, FR-08, FR-14 (excluding Pool D FR-20.3)
from HW02 Main_Report.md into appendix/hw02_baseline_tcs.json with SHA-1 hashes of expected_hw02.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import re
import sys
from pathlib import Path

ALLOWED_FEATURES = ("FR03", "FR08", "FR14")
HEADING_TO_FEATURE = {
    "FR-03": "FR03",
    "FR-08": "FR08",
    "FR-14": "FR14",
    "FR-20.3": "STOP",
}


def sha1_text(text: str) -> str:
    return hashlib.sha1(text.encode("utf-8")).hexdigest()


def split_md_row(line: str) -> list[str]:
    """Split a Markdown table row on unescaped pipes."""
    stripped = line.strip()
    if stripped.startswith("|"):
        stripped = stripped[1:]
    if stripped.endswith("|") and not stripped.endswith(r"\|"):
        stripped = stripped[:-1]
    parts = re.split(r"(?<!\\)\|", stripped)
    return [p.replace(r"\|", "|").strip() for p in parts]


def clean_md_token(val: str) -> str:
    val = val.strip()
    # Strip bold/code wrappers around TC ID or status like **EP-TC01** or `EP-TC01` or **Fail**
    val = re.sub(r"^(\*\*|`)+|(\*\*|`)+$", "", val).strip()
    return val


def infer_technique(tc_id: str) -> str:
    if tc_id.startswith("EP-"):
        return "EP"
    if tc_id.startswith(("BV-", "OB-")):
        return "BVA"
    if tc_id.startswith("SR-"):
        return "EG"
    return "OTHER"


def parse_hw02_report(report_path: Path) -> dict:
    raw_bytes = report_path.read_bytes()
    source_sha256 = hashlib.sha256(raw_bytes).hexdigest()
    lines = raw_bytes.decode("utf-8").splitlines()

    current_feature: str | None = None
    in_exec_table = False
    features_data: dict[str, list[dict]] = {f: [] for f in ALLOWED_FEATURES}

    for line_no, line in enumerate(lines, start=1):
        # Top-level feature heading: # FR-03 — ...
        m_feat = re.match(r"^#\s+(FR-\d+(?:\.\d+)?)\b", line)
        if m_feat:
            code = m_feat.group(1)
            mapped = HEADING_TO_FEATURE.get(code)
            if mapped == "STOP":
                break
            current_feature = mapped
            in_exec_table = False
            continue

        if current_feature not in ALLOWED_FEATURES:
            continue

        # Section 3.1 execution table heading
        if re.match(r"^###\s+3\.1\s+Bảng thực thi", line):
            in_exec_table = True
            continue

        if in_exec_table:
            if re.match(r"^#{1,3}\s+", line):
                in_exec_table = False
                continue
            s = line.strip()
            if not s.startswith("|"):
                continue
            cols = split_md_row(s)
            if len(cols) < 7:
                continue
            raw_id = clean_md_token(cols[0])
            # Skip header and separator rows
            if not re.match(r"^(EP|BV|OB|SR)-TC\d+$", raw_id):
                continue

            description = cols[1]
            expected_hw02 = cols[3]
            status = clean_md_token(cols[6])
            bug_raw = cols[7] if len(cols) > 7 else ""
            m_bug = re.search(r"BUG-\d+", bug_raw)
            bug_id = m_bug.group(0) if m_bug else ""

            features_data[current_feature].append(
                {
                    "feature": current_feature,
                    "hw02_tc_id": raw_id,
                    "canonical_id": f"{current_feature}-{raw_id}",
                    "technique": infer_technique(raw_id),
                    "description": description,
                    "expected_hw02": expected_hw02,
                    "expected_sha1": sha1_text(expected_hw02),
                    "hw02_status": status,
                    "hw02_bug": bug_id,
                    "hw02_bug_note": bug_raw,
                    "source_line": line_no,
                }
            )

    counts = {k: len(v) for k, v in features_data.items()}
    return {
        "assignment_source": "HW02 — 23120199 — Huỳnh Đức Thịnh",
        "source_relpath": "../eshop-sut/23120199_HW02_AI_DomainTesting_100/Main_Report.md",
        "source_sha256": source_sha256,
        "counts": counts,
        "total_tcs": sum(counts.values()),
        "features": features_data,
    }


def main() -> int:
    repo_root = Path(__file__).resolve().parents[4]
    default_report = (
        repo_root.parent
        / "eshop-sut"
        / "23120199_HW02_AI_DomainTesting_100"
        / "Main_Report.md"
    )
    default_out = repo_root / "appendix" / "hw02_baseline_tcs.json"

    parser = argparse.ArgumentParser(description="Extract HW02 baseline TCs into JSON.")
    parser.add_argument("--report", type=Path, default=default_report, help="Path to HW02 Main_Report.md")
    parser.add_argument("--out", type=Path, default=default_out, help="Output JSON baseline path")
    parser.add_argument("--feature", choices=ALLOWED_FEATURES, help="Optional: print summary/candidates for 1 feature")
    args = parser.parse_args()

    if not args.report.exists():
        print(f"ERROR: HW02 Main_Report.md not found at {args.report}", file=sys.stderr)
        return 1

    data = parse_hw02_report(args.report)
    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(data, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")

    print(f"Extracted HW02 baseline -> {args.out}")
    print(f"Counts: {data['counts']} (Total = {data['total_tcs']})")

    if args.feature:
        rows = data["features"][args.feature]
        for r in rows:
            print(f"  {r['canonical_id']:14s} | {r['hw02_status']:7s} | {r['hw02_bug']:7s} | {r['description'][:70]}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
