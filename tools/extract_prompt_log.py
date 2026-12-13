#!/usr/bin/env python3
"""
extract_prompt_log.py — On-demand, selective extractor for HW04 AI Audit Report (§9).

Policy:
- NEVER runs automatically on every turn.
- By default, exports ONLY curated interactions relevant to HW04 deliverables:
  either turns marked `include = true` in `appendix/prompt_log_notes.toml`
  or explicit turn numbers passed via `--turns 1,2,6` (use `--all` only if full dump is requested).
- Reads `transcript_full.jsonl` verbatim, converts timestamps to Asia/Ho_Chi_Minh (+07:00),
  and scrubs `%USERPROFILE%` paths.
"""
from __future__ import annotations

import argparse
import datetime as dt
import json
import os
import re
import sys
import tomllib
from pathlib import Path

TZ_VN = dt.timezone(dt.timedelta(hours=7))

MODEL_DISPLAY_MAP = {
    "gemini-4-neon-medium": "Gemini 4 Neon (Medium)",
    "gemini-4-carbon-medium": "Gemini 4 Carbon (Medium)",
    "claude-opus-5-5-high": "Claude Opus 5.5 (High)",
    "claude-opus-5-5-medium": "Claude Opus 5.5 (Medium)",
}

USER_REQ_RE = re.compile(r"<USER_REQUEST>\s*(.*?)\s*</USER_REQUEST>", re.DOTALL)


def humanize_model(raw_model: str) -> str:
    if not raw_model:
        return "Google Antigravity Model"
    if raw_model in MODEL_DISPLAY_MAP:
        return MODEL_DISPLAY_MAP[raw_model]
    parts = raw_model.replace("_", "-").split("-")
    return " ".join(p.capitalize() for p in parts)


def parse_iso_to_vn(iso_str: str) -> str:
    if not iso_str:
        return "UNKNOWN"
    s = iso_str.replace("Z", "+00:00")
    parsed = dt.datetime.fromisoformat(s)
    if parsed.tzinfo is None:
        parsed = parsed.replace(tzinfo=dt.timezone.utc)
    local_dt = parsed.astimezone(TZ_VN)
    return local_dt.strftime("%Y-%m-%d %H:%M:%S +07:00")


def scrub_personal_paths(text: str) -> str:
    user_profile = os.environ.get("USERPROFILE", "")
    if not user_profile:
        return text
    variants = [
        user_profile,
        user_profile.replace("\\", "/"),
        user_profile.replace("\\", "\\\\"),
    ]
    out = text
    for v in sorted(set(variants), key=len, reverse=True):
        if v:
            out = re.sub(re.escape(v), "%USERPROFILE%", out, flags=re.IGNORECASE)
    return out


def extract_user_prompt(raw_content: str) -> str:
    m = USER_REQ_RE.search(raw_content)
    extracted = m.group(1) if m else raw_content.strip()
    return scrub_personal_paths(extracted.strip())


def resolve_transcript_file(conv_id: str) -> Path | None:
    user_profile = os.environ.get("USERPROFILE", "")
    if not user_profile:
        return None
    logs_dir = (
        Path(user_profile)
        / ".gemini"
        / "antigravity"
        / "brain"
        / conv_id
        / ".system_generated"
        / "logs"
    )
    full_path = logs_dir / "transcript_full.jsonl"
    if full_path.exists():
        return full_path
    compact_path = logs_dir / "transcript.jsonl"
    if compact_path.exists():
        return compact_path
    return None


def parse_session_turns(transcript_path: Path, tool_label: str, session_idx: int) -> list[dict]:
    lines = [
        json.loads(line)
        for line in transcript_path.read_text(encoding="utf-8").splitlines()
        if line.strip()
    ]

    turns: list[dict] = []
    current: dict | None = None

    for row in lines:
        r_type = row.get("type")
        r_source = row.get("source")

        if r_source == "USER_EXPLICIT" and r_type == "USER_INPUT":
            if current is not None:
                turns.append(current)
            current = {
                "session_index": session_idx,
                "tool": tool_label,
                "created_at": parse_iso_to_vn(row.get("created_at", "")),
                "raw_iso": row.get("created_at", ""),
                "prompt": extract_user_prompt(row.get("content", "")),
                "models": [],
                "tool_names": [],
                "responses": [],
            }
        elif current is not None and r_type == "PLANNER_RESPONSE":
            m_name = row.get("model", "")
            if m_name:
                h_name = humanize_model(m_name)
                if h_name not in current["models"]:
                    current["models"].append(h_name)
            for tc in row.get("tool_calls", []) or []:
                t_name = tc.get("name", "")
                if t_name:
                    current["tool_names"].append(t_name)
            content = (row.get("content") or "").strip()
            if content:
                current["responses"].append(scrub_personal_paths(content))

    if current is not None:
        turns.append(current)

    return turns


def fence_safe(text: str) -> tuple[str, str]:
    max_ticks = max((len(m.group(0)) for m in re.finditer(r"`+", text)), default=2)
    fence = "`" * max(3, max_ticks + 1)
    return fence, fence


def parse_turn_selector(raw: str | None) -> set[int]:
    if not raw:
        return set()
    selected: set[int] = set()
    for part in raw.split(","):
        part = part.strip()
        if not part:
            continue
        if "-" in part:
            a, b = part.split("-", 1)
            for k in range(int(a), int(b) + 1):
                selected.add(k)
        else:
            selected.add(int(part))
    return selected


def main() -> int:
    repo_root = Path(__file__).resolve().parents[1]
    default_sessions = repo_root / "appendix" / "ai_sessions.json"
    default_notes = repo_root / "appendix" / "prompt_log_notes.toml"
    default_out = repo_root / "appendix" / "prompt_log.md"

    parser = argparse.ArgumentParser(
        description="On-demand selective AI prompt log extractor for HW04 Audit Report."
    )
    parser.add_argument("--sessions", type=Path, default=default_sessions)
    parser.add_argument("--notes", type=Path, default=default_notes)
    parser.add_argument("--out", type=Path, default=default_out)
    parser.add_argument("--list", action="store_true", help="Inspect turns with INCLUDED/SKIPPED status")
    parser.add_argument(
        "--turns",
        type=str,
        default=None,
        help="Comma/range list of 1-based turn numbers to export, e.g. '1,2,6,11-13'",
    )
    parser.add_argument(
        "--all",
        action="store_true",
        help="Export all turns without filtering (default exports only curated turns)",
    )
    args = parser.parse_args()

    if not args.sessions.exists():
        print(f"ERROR: Sessions registry not found: {args.sessions}", file=sys.stderr)
        return 1

    meta = json.loads(args.sessions.read_text(encoding="utf-8"))
    notes_map: dict[str, dict] = {}
    if args.notes.exists():
        parsed_toml = tomllib.loads(args.notes.read_text(encoding="utf-8"))
        notes_map = parsed_toml.get("turns", {})

    all_turns: list[dict] = []
    for sess in meta.get("sessions", []):
        s_idx = sess.get("session_index", 1)
        conv_id = sess["conversation_id"]
        tool_name = sess.get("tool", "Google Antigravity IDE")
        t_path = resolve_transcript_file(conv_id)
        if t_path is None:
            print(
                f"WARNING: Transcript not found locally for conversation {conv_id}; skipping.",
                file=sys.stderr,
            )
            continue
        all_turns.extend(parse_session_turns(t_path, tool_name, s_idx))

    cli_selected = parse_turn_selector(args.turns)

    def is_turn_selected(turn_no: int) -> bool:
        if args.all:
            return True
        if cli_selected:
            return turn_no in cli_selected
        note = notes_map.get(f"turn_{turn_no:02d}", {})
        return bool(note.get("include", False))

    if args.list:
        for idx, t in enumerate(all_turns, start=1):
            m_str = ", ".join(t["models"]) or "In-progress"
            flag = "INCLUDE" if is_turn_selected(idx) else "skip   "
            preview = t["prompt"].splitlines()[0][:65] if t["prompt"] else ""
            print(f"#{idx:02d} [{flag}] | {t['created_at']} | {m_str:24s} | {preview}")
        return 0

    exported = [(idx, t) for idx, t in enumerate(all_turns, start=1) if is_turn_selected(idx)]
    skipped = [(idx, t) for idx, t in enumerate(all_turns, start=1) if not is_turn_selected(idx)]
    if not exported:
        print(
            "No turns selected for export. Mark `include = true` under `[turns.turn_XX]` in "
            "appendix/prompt_log_notes.toml, or pass `--turns 1,2,6` (use `--list` to inspect).",
            file=sys.stderr,
        )
        return 1

    md: list[str] = [
        "# AI Audit Prompt & Output Log — HW04 Automation Testing\n\n",
        f"**Sinh viên:** {meta.get('student_name', 'Huỳnh Đức Thịnh')} — **MSSV:** `{meta.get('student_id', '23120199')}`\n\n",
        '> *"I use AI tools for the following tasks,"* (Tuyên bố bắt buộc theo mục §9 đề bài HW04).\n\n',
        f"- **Số lượt tương tác thực hiện nhiệm vụ HW04 được trích xuất:** {len(exported)}\n\n",
        "## Phạm vi & phương pháp trích xuất\n\n",
        f"- **Nguồn:** transcript gốc của {len(meta.get('sessions', []))} phiên Google Antigravity IDE khai báo trong "
        "`appendix/ai_sessions.json`; prompt và output được chép nguyên văn, chỉ thay đường dẫn cá nhân bằng "
        "`%USERPROFILE%` và quy đổi giờ về `+07:00`.\n",
        f"- **Tổng số lượt người dùng trong transcript:** {len(all_turns)} — **đưa vào báo cáo:** {len(exported)} — "
        f"**lược bỏ:** {len(skipped)}.\n",
        "- **Cách chọn:** sinh viên đánh dấu từng lượt trong `appendix/prompt_log_notes.toml` (`include = true`). "
        "Mọi lượt bị lược bỏ được liệt kê ở bảng bên dưới (số lượt, thời điểm, dòng đầu của prompt) để người chấm "
        "đối chiếu; nội dung đầy đủ tái lập được bằng `--all`.\n",
        "- **Tái lập:** `python tools/extract_prompt_log.py` (bản chọn lọc) hoặc `--all` (toàn bộ lượt); "
        "`--list` in trạng thái INCLUDE/skip của từng lượt.\n\n",
    ]
    if skipped:
        md.append("<details><summary>Danh sách lượt đã lược bỏ (số lượt · thời điểm · dòng đầu của prompt)</summary>\n\n")
        md.append("| Turn | Thời điểm | Dòng đầu của prompt |\n|---:|---|---|\n")
        for idx, t in skipped:
            first = (t["prompt"].splitlines() or [""])[0][:90].replace("|", "\\|").replace("`", "'")
            md.append(f"| {idx:02d} | `{t['created_at']}` | {first} |\n")
        md.append("\n</details>\n\n")
    md.extend([
        "---\n\n",
    ])

    for log_no, (orig_idx, t) in enumerate(exported, start=1):
        turn_key = f"turn_{orig_idx:02d}"
        note = notes_map.get(turn_key, {})
        models_joined = ", ".join(t["models"]) if t["models"] else "Google Antigravity Model"
        ai_tool_full = f"{t['tool']} — {models_joined}"

        md.append(f"## Interaction #{log_no:02d} (Session #{t['session_index']} · Turn #{orig_idx:02d}) — `{t['created_at']}`\n\n")
        md.append(f"- **Name of the AI tool:** {ai_tool_full}\n")
        md.append(f"- **Date and time:** `{t['created_at']}`\n")
        if note.get("section"):
            md.append(f"- **Giai đoạn / Nhiệm vụ:** {note['section']}\n")
        if note.get("purpose"):
            md.append(f"- **Ghi chú rà soát:** {note['purpose']}\n")

        p_open, p_close = fence_safe(t["prompt"])
        md.append(f"\n### Your prompt\n\n{p_open}text\n{t['prompt']}\n{p_close}\n")

        output_body = (
            "\n\n---\n\n".join(t["responses"])
            if t["responses"]
            else "_(Turn in progress at extraction time.)_"
        )
        o_open, o_close = fence_safe(output_body)
        md.append(f"\n### The AI output\n\n{o_open}markdown\n{output_body}\n{o_close}\n\n---\n\n")

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text("".join(md), encoding="utf-8")
    print(f"Exported {len(exported)} curated interaction(s) -> {args.out}")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
