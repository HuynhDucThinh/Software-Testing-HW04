#!/usr/bin/env python3
"""
demo.py — End-to-End isolated demonstration runner for Agent Skill `hw04_playwright_ddt` (v2.1).
Executes the full skill workflow (SHA-1 data validation -> immutable freeze -> 3-browser Playwright
Data-Driven execution -> multi-browser report merging) inside `_demo/skill_e2e/` without modifying
official `data/`, `reports/`, or `appendix/ai-outputs/`.
"""
from __future__ import annotations

import argparse
import json
import os
import shutil
import subprocess
import sys
from pathlib import Path

VALID_FEATURES = ("FR03", "FR08", "FR14")
BROWSERS = ("chromium", "firefox", "webkit")


def banner(title: str) -> None:
    line = "=" * 78
    print(f"\n{line}\n[HW04 SKILL DEMO] {title}\n{line}", flush=True)


def pick_representative_subset(testcases: list[dict], limit: int) -> list[dict]:
    if limit <= 0 or limit >= len(testcases):
        return list(testcases)

    picked: list[dict] = []
    seen_ids: set[str] = set()
    # Pick 1 representative from each category (Positive, Negative, Boundary, Edge) first
    for wanted_type in ("Positive", "Negative", "Boundary", "Edge"):
        for tc in testcases:
            if tc.get("type") == wanted_type and tc["tc_id"] not in seen_ids:
                picked.append(tc)
                seen_ids.add(tc["tc_id"])
                break
        if len(picked) >= limit:
            return picked[:limit]

    for tc in testcases:
        if tc["tc_id"] not in seen_ids:
            picked.append(tc)
            seen_ids.add(tc["tc_id"])
            if len(picked) >= limit:
                break
    return picked


def run_step(cmd: list[str], cwd: Path, env: dict[str, str] | None = None, allow_test_fail: bool = False) -> int:
    print(f"> {' '.join(cmd)}", flush=True)
    proc = subprocess.run(cmd, cwd=cwd, env=env)
    if proc.returncode != 0 and not allow_test_fail:
        raise RuntimeError(f"Command failed with exit code {proc.returncode}: {' '.join(cmd)}")
    return proc.returncode


def main() -> int:
    repo_root = Path(__file__).resolve().parents[4]
    scripts_dir = Path(__file__).resolve().parent
    sandbox_root = repo_root / "_demo" / "skill_e2e"

    parser = argparse.ArgumentParser(
        description="Run isolated E2E demonstration of Agent Skill hw04_playwright_ddt."
    )
    parser.add_argument(
        "--feature",
        choices=VALID_FEATURES,
        default="FR03",
        help="Target feature to demonstrate (default: FR03)",
    )
    parser.add_argument(
        "--limit",
        type=int,
        default=4,
        help="Number of representative TCs per browser for fast live demo (0 = all 15 TCs; default: 4)",
    )
    parser.add_argument(
        "--clean",
        action="store_true",
        help="Only remove `_demo/skill_e2e/` sandbox directory and exit",
    )
    args = parser.parse_args()

    if args.clean:
        if sandbox_root.exists():
            shutil.rmtree(sandbox_root)
            print(f"Cleaned demo sandbox: {sandbox_root}")
        else:
            print(f"Demo sandbox already clean: {sandbox_root}")
        return 0

    feature = args.feature.upper()
    if sandbox_root.exists():
        shutil.rmtree(sandbox_root)

    demo_data_dir = sandbox_root / "data"
    demo_frozen_dir = sandbox_root / "ai-outputs"
    demo_reports_dir = sandbox_root / "reports"
    demo_features_dir = sandbox_root / "features" / feature
    for d in (demo_data_dir, demo_frozen_dir, demo_reports_dir, demo_features_dir):
        d.mkdir(parents=True, exist_ok=True)

    # Step 1: Prepare isolated Data-Driven JSON slice from official dataset
    banner(f"Step 1/5 — Prepare Data-Driven JSON dataset for {feature} in isolated _demo/skill_e2e/")
    src_data_file = repo_root / "data" / f"{feature}.json"
    raw_payload = json.loads(src_data_file.read_text(encoding="utf-8"))
    subset = pick_representative_subset(raw_payload["testcases"], args.limit)
    raw_payload["testcases"] = subset
    demo_data_file = demo_data_dir / f"{feature}.json"
    demo_data_file.write_text(json.dumps(raw_payload, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print(f"Prepared {len(subset)} representative TCs -> {demo_data_file.relative_to(repo_root)}:")
    for tc in subset:
        print(f"  - {tc['tc_id']} [{tc['type']}/{tc['technique']}]: {tc['title']}")

    # Step 2: Validate SHA-1 oracle lock & human approval flag via check_data.py
    banner(f"Step 2/5 — Verify SHA-1 oracle integrity & human approval (`check_data.py`)")
    run_step(
        [
            sys.executable,
            str(scripts_dir / "check_data.py"),
            "--min",
            str(len(subset)),
            "--require-approved",
            str(demo_data_file),
        ],
        cwd=repo_root,
    )

    # Step 3: Freeze dataset & spec into immutable SHA-256 manifest via freeze.py
    banner(f"Step 3/5 — Freeze artifacts into immutable SHA-256 manifest (`freeze.py`)")
    spec_file = repo_root / "tests" / f"{feature}.spec.ts"
    run_step(
        [
            sys.executable,
            str(scripts_dir / "freeze.py"),
            "--feature",
            feature,
            "--step",
            "1",
            "--out",
            str(demo_frozen_dir),
            str(demo_data_file),
        ],
        cwd=repo_root,
    )
    run_step(
        [
            sys.executable,
            str(scripts_dir / "freeze.py"),
            "--feature",
            feature,
            "--step",
            "3",
            "--out",
            str(demo_frozen_dir),
            str(spec_file),
        ],
        cwd=repo_root,
    )

    # Step 4: Execute across all 3 browsers (Chromium, Firefox, WebKit) into isolated reports dir
    banner(f"Step 4/5 — Run Playwright Data-Driven suite across 3 browsers ({', '.join(BROWSERS)})")
    npx_cmd = "npx.cmd" if os.name == "nt" else "npx"
    generated_reports: list[Path] = []

    for browser in BROWSERS:
        print(f"\n--- Browser run: {feature} on {browser} ---", flush=True)
        env = os.environ.copy()
        env["HW04_DATA_DIR"] = demo_data_dir.relative_to(repo_root).as_posix()
        env["HW04_ALLOW_FEWER_TCS"] = "1"
        env["HW04_OUT"] = demo_reports_dir.relative_to(repo_root).as_posix()
        # Ensure fresh ISO timestamp per browser run
        env.pop("HW04_RUN_ISO", None)

        run_step(
            [
                npx_cmd,
                "playwright",
                "test",
                "--config=tests/playwright.config.ts",
                f"tests/{feature}.spec.ts",
                f"--project={browser}",
            ],
            cwd=repo_root,
            env=env,
            allow_test_fail=True,  # Failing assertions detect genuine SUT bugs
        )

        matches = sorted(demo_reports_dir.glob(f"{feature}_{browser}_*"))
        if not matches:
            raise RuntimeError(f"Expected HTML report directory for {browser} not found in {demo_reports_dir}")
        generated_reports.append(matches[-1])

    # Step 5: Merge 3 browser reports into multi-browser results.md & factual bug_groups.md
    banner(f"Step 5/5 — Merge 3 browser reports into multi-browser summary (`merge_reports.py`)")
    run_step(
        [
            sys.executable,
            str(scripts_dir / "merge_reports.py"),
            str(demo_data_file),
            str(demo_features_dir),
            *[str(r) for r in generated_reports],
        ],
        cwd=repo_root,
    )

    results_md = demo_features_dir / "results.md"
    print("\n" + results_md.read_text(encoding="utf-8"), flush=True)
    print(f"Demo artifacts saved cleanly inside: {sandbox_root.relative_to(repo_root).as_posix()}/")
    print("Official `data/`, `reports/`, and `appendix/ai-outputs/` were NOT modified.")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
