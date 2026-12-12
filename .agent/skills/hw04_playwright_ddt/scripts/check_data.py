#!/usr/bin/env python3
"""
check_data.py — Validate data/<FR>.json against HW04 DDT rules and HW02 SHA-1 baseline.
Runs 100% standalone inside the repo using appendix/hw02_baseline_tcs.json.
Supports --require-approved (L7) to enforce human review sign-off before Step 3 & Step 6.
"""
from __future__ import annotations

import argparse
import hashlib
import json
import sys
from pathlib import Path

VALID_FEATURES = {"FR03", "FR08", "FR14"}
VALID_SOURCES = {"HW02", "HW04-NEW"}
VALID_TYPES = {"Positive", "Negative", "Boundary", "Edge"}
APPROVED_STATUSES = {"SV đã duyệt", "approved"}


def sha1_text(text: str) -> str:
    return hashlib.sha1(text.encode("utf-8")).hexdigest()


def load_baseline_map(baseline_path: Path) -> dict[tuple[str, str], dict]:
    if not baseline_path.exists():
        raise FileNotFoundError(
            f"Baseline file not found: {baseline_path}. Run hw02_tc.py first."
        )
    raw = json.loads(baseline_path.read_text(encoding="utf-8"))
    mapping: dict[tuple[str, str], dict] = {}
    for feat, rows in raw.get("features", {}).items():
        for row in rows:
            mapping[(feat, row["hw02_tc_id"])] = row
    return mapping


def validate_data_file(
    data_path: Path,
    baseline_path: Path,
    min_tcs: int,
    require_approved: bool = False,
) -> list[str]:
    errors: list[str] = []
    if not data_path.exists():
        return [f"Data file does not exist: {data_path}"]

    try:
        payload = json.loads(data_path.read_text(encoding="utf-8"))
    except json.JSONDecodeError as exc:
        return [f"Invalid JSON in {data_path}: {exc}"]

    feature = payload.get("feature")
    if feature not in VALID_FEATURES:
        errors.append(
            f"Invalid or missing top-level 'feature': {feature!r} (expected one of {sorted(VALID_FEATURES)})"
        )

    if not isinstance(payload.get("feature_name"), str) or not payload["feature_name"].strip():
        errors.append("Missing or empty top-level 'feature_name'.")

    assumptions = payload.get("assumptions")
    if not isinstance(assumptions, dict):
        errors.append("Top-level 'assumptions' must be a JSON object.")
    elif require_approved and len(assumptions) > 0:
        a_status = str(payload.get("assumptions_status", "")).strip()
        if a_status not in APPROVED_STATUSES:
            errors.append(
                f"Top-level 'assumptions_status' is {a_status!r}; must be 'SV đã duyệt' when --require-approved is set."
            )

    tcs = payload.get("testcases")
    if not isinstance(tcs, list):
        errors.append("Top-level 'testcases' must be a JSON array.")
        return errors

    if len(tcs) < min_tcs:
        errors.append(f"Dataset contains {len(tcs)} test cases; minimum required is {min_tcs}.")

    baseline_map = load_baseline_map(baseline_path)
    seen_ids: set[str] = set()
    seen_hw02_ids: set[str] = set()

    for idx, tc in enumerate(tcs, start=1):
        prefix = f"TC #{idx}"
        if not isinstance(tc, dict):
            errors.append(f"{prefix}: entry must be an object.")
            continue

        tc_id = tc.get("tc_id")
        if not isinstance(tc_id, str) or not tc_id.strip():
            errors.append(f"{prefix}: missing or empty 'tc_id'.")
            continue
        prefix = f"TC {tc_id}"

        if tc_id in seen_ids:
            errors.append(f"{prefix}: duplicate tc_id.")
        seen_ids.add(tc_id)

        source = tc.get("source")
        if source not in VALID_SOURCES:
            errors.append(f"{prefix}: invalid 'source'={source!r} (must be 'HW02' or 'HW04-NEW').")

        tc_type = tc.get("type")
        if tc_type not in VALID_TYPES:
            errors.append(f"{prefix}: invalid 'type'={tc_type!r} (must be one of {sorted(VALID_TYPES)}).")

        if not isinstance(tc.get("title"), str) or not tc["title"].strip():
            errors.append(f"{prefix}: missing or empty 'title'.")

        if not isinstance(tc.get("technique"), str) or not tc["technique"].strip():
            errors.append(f"{prefix}: missing or empty 'technique'.")

        if not isinstance(tc.get("inputs"), dict) or len(tc["inputs"]) == 0:
            errors.append(f"{prefix}: 'inputs' must be a non-empty JSON object.")

        if not isinstance(tc.get("ui_oracle"), str) or not tc["ui_oracle"].strip():
            errors.append(f"{prefix}: missing or empty 'ui_oracle'.")

        oracle_status = str(tc.get("ui_oracle_status", "")).strip()
        if not oracle_status:
            errors.append(f"{prefix}: missing 'ui_oracle_status' (e.g. 'AI suy ra – chờ SV duyệt' or 'SV đã duyệt').")
        elif require_approved and oracle_status not in APPROVED_STATUSES:
            errors.append(
                f"{prefix}: 'ui_oracle_status' is {oracle_status!r}; human approval ('SV đã duyệt') is required."
            )

        expected_sha1 = tc.get("expected_sha1")
        if not isinstance(expected_sha1, str) or len(expected_sha1) != 40:
            errors.append(f"{prefix}: 'expected_sha1' must be a 40-char hex SHA-1 digest.")

        if source == "HW02":
            hw02_id = tc.get("hw02_tc_id")
            if not isinstance(hw02_id, str) or not hw02_id.strip():
                errors.append(f"{prefix}: source='HW02' requires 'hw02_tc_id' (e.g. 'EP-TC01').")
                continue
            if hw02_id in seen_hw02_ids:
                errors.append(f"{prefix}: duplicate hw02_tc_id '{hw02_id}' in {feature}.")
            seen_hw02_ids.add(hw02_id)

            ref = baseline_map.get((feature, hw02_id))
            if ref is None:
                errors.append(
                    f"{prefix}: ({feature}, {hw02_id}) not found in appendix/hw02_baseline_tcs.json."
                )
                continue

            exp_hw02 = tc.get("expected_hw02")
            if not isinstance(exp_hw02, str):
                errors.append(f"{prefix}: missing 'expected_hw02'.")
                continue

            if exp_hw02 != ref["expected_hw02"]:
                errors.append(
                    f"{prefix}: 'expected_hw02' differs from HW02 baseline!\n"
                    f"    data file : {exp_hw02!r}\n"
                    f"    HW02 base : {ref['expected_hw02']!r}"
                )

            computed = sha1_text(exp_hw02)
            if expected_sha1 != computed:
                errors.append(
                    f"{prefix}: expected_sha1 mismatch (got {expected_sha1}, computed {computed})."
                )

        elif source == "HW04-NEW":
            exp_srs = tc.get("expected_srs")
            if not isinstance(exp_srs, str) or not exp_srs.strip():
                errors.append(
                    f"{prefix}: source='HW04-NEW' requires non-empty 'expected_srs' quoting SRS basis."
                )
                continue
            computed = sha1_text(exp_srs)
            if expected_sha1 != computed:
                errors.append(
                    f"{prefix}: expected_sha1 mismatch for expected_srs (got {expected_sha1}, computed {computed})."
                )

    return errors


def main() -> int:
    repo_root = Path(__file__).resolve().parents[4]
    default_baseline = repo_root / "appendix" / "hw02_baseline_tcs.json"

    parser = argparse.ArgumentParser(description="Validate HW04 data/<FR>.json integrity.")
    parser.add_argument("data_file", type=Path, help="Path to data/<FR>.json")
    parser.add_argument("--baseline", type=Path, default=default_baseline, help="Path to hw02_baseline_tcs.json")
    parser.add_argument("--min", type=int, default=12, help="Minimum required TC count (default: 12)")
    parser.add_argument(
        "--require-approved",
        action="store_true",
        help="Require ui_oracle_status and assumptions_status == 'SV đã duyệt' (mandatory before Step 3 & Step 6)",
    )
    args = parser.parse_args()

    errs = validate_data_file(args.data_file, args.baseline, args.min, args.require_approved)
    if errs:
        print(f"FAIL: {args.data_file} has {len(errs)} validation error(s):", file=sys.stderr)
        for e in errs:
            print(f"  - {e}", file=sys.stderr)
        return 1

    payload = json.loads(args.data_file.read_text(encoding="utf-8"))
    by_type: dict[str, int] = {}
    by_src: dict[str, int] = {}
    for tc in payload["testcases"]:
        by_type[tc["type"]] = by_type.get(tc["type"], 0) + 1
        by_src[tc["source"]] = by_src.get(tc["source"], 0) + 1

    approval_tag = ", human-approved" if args.require_approved else ""
    print(
        f"OK: {args.data_file} ({payload['feature']}: {len(payload['testcases'])} TCs, "
        f"types={by_type}, sources={by_src}, SHA-1 verified{approval_tag})"
    )
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
