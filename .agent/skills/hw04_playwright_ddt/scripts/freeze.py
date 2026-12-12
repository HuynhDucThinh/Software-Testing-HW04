#!/usr/bin/env python3
"""
freeze.py — Freeze AI-generated artifacts BEFORE human review/edits into
appendix/ai-outputs/<FR>/step<k>/ (converting *.ts/*.js -> *.ts.txt/*.js.txt so Playwright never loads them).
"""
from __future__ import annotations

import argparse
import datetime as dt
import hashlib
import shutil
import sys
from pathlib import Path

CODE_SUFFIXES = {".ts", ".js", ".tsx", ".jsx", ".mjs", ".cjs"}


def sha256_file(p: Path) -> str:
    return hashlib.sha256(p.read_bytes()).hexdigest()


def is_subpath(child: Path, parent: Path) -> bool:
    try:
        child.resolve().relative_to(parent.resolve())
        return True
    except ValueError:
        return False


def update_index(out_root: Path, entries: list[tuple[str, str, str, str]]) -> None:
    index_path = out_root / "INDEX.md"
    if not index_path.exists():
        header = (
            "# Frozen AI Outputs Manifest — HW04\n\n"
            "> Bản đóng băng nguyên trạng output của AI trước khi sinh viên review/chỉnh sửa.\n"
            "> Tuyệt đối không chỉnh sửa các tệp trong thư mục này.\n\n"
            "| Timestamp (+07:00) | Feature | Step | Frozen File | SHA-256 |\n"
            "|---|---|---|---|---|\n"
        )
        index_path.write_text(header, encoding="utf-8")

    tz_vn = dt.timezone(dt.timedelta(hours=7))
    now_str = dt.datetime.now(tz_vn).isoformat(timespec="seconds")
    lines = []
    for feat, step_str, rel_dest, digest in entries:
        lines.append(f"| `{now_str}` | `{feat}` | `step{step_str}` | `{rel_dest}` | `{digest[:16]}…` |\n")
    with index_path.open("a", encoding="utf-8") as f:
        f.writelines(lines)


def main() -> int:
    repo_root = Path(__file__).resolve().parents[4]
    default_out = repo_root / "appendix" / "ai-outputs"
    default_testdir = repo_root / "tests"

    parser = argparse.ArgumentParser(description="Freeze AI outputs prior to human review.")
    parser.add_argument("--feature", required=True, help="Feature code, e.g. FR03, FR08, FR14")
    parser.add_argument("--step", required=True, help="Workflow step number, e.g. 1, 2, 3")
    parser.add_argument("--out", type=Path, default=default_out, help="Frozen root directory")
    parser.add_argument("--testdir", type=Path, default=default_testdir, help="Playwright testDir (forbidden target)")
    parser.add_argument("files", nargs="+", type=Path, help="Files to freeze")
    args = parser.parse_args()

    if is_subpath(args.out, args.testdir):
        print(
            f"ERROR: --out ({args.out}) cannot be inside Playwright --testdir ({args.testdir})!",
            file=sys.stderr,
        )
        return 1

    dest_dir = args.out / args.feature.upper() / f"step{args.step}"
    for src in args.files:
        if not src.exists():
            print(f"ERROR: Source file to freeze does not exist: {src}", file=sys.stderr)
            return 1
        out_name = f"{src.name}.txt" if src.suffix.lower() in CODE_SUFFIXES else src.name
        target = dest_dir / out_name
        if target.exists():
            print(
                f"ERROR: Frozen artifact already exists and is immutable: {target}",
                file=sys.stderr,
            )
            return 1

    dest_dir.mkdir(parents=True, exist_ok=True)
    manifest_rows: list[tuple[str, str, str, str]] = []
    for src in args.files:
        out_name = f"{src.name}.txt" if src.suffix.lower() in CODE_SUFFIXES else src.name
        target = dest_dir / out_name
        shutil.copy2(src, target)
        rel_dest = target.resolve().relative_to(args.out.resolve()).as_posix()
        digest = sha256_file(target)
        manifest_rows.append((args.feature.upper(), str(args.step), rel_dest, digest))
        print(f"Frozen: {src} -> {target} (sha256={digest[:12]})")

    update_index(args.out, manifest_rows)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
