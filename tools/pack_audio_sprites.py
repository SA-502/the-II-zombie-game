#!/usr/bin/env python3
"""Pack all 275+ MP3 files in 3d/audio/ into 4 Howler-ready Audio Sprites + sprites/manifest.json."""
import json
import os
import subprocess
import tempfile
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
AUDIO_DIR = ROOT / "3d" / "audio"
OUT_DIR = AUDIO_DIR / "sprites"
MANIFEST_IN = AUDIO_DIR / "manifest.json"

CORE_CATS = {"footsteps", "ui", "inventory", "survival"}
COMBAT_CATS = {"melee", "guns", "weapons", "combat", "zombies", "player", "damage"}
AMBIENT_IDS = {"amb_wind_day", "amb_wind_strong", "amb_birds_day", "amb_night", "rain_loop", "fire_crackle_loop"}

GAP_SEC = 0.12

def probe_duration_ms(path: Path) -> int:
    out = subprocess.check_output(
        [
            "ffprobe", "-v", "error", "-show_entries", "format=duration",
            "-of", "default=noprint_wrappers=1:nokey=1", str(path),
        ],
        text=True,
    ).strip()
    return max(10, int(round(float(out) * 1000)))

def classify(snd_id: str, meta: dict) -> str:
    if snd_id in AMBIENT_IDS or meta.get("loop"):
        return "ambient"
    cat = (meta.get("category") or "").lower()
    if cat in CORE_CATS:
        return "core"
    if cat in COMBAT_CATS or any(k in snd_id for k in ("gun", "hit", "swing", "zombie", "punch", "explosion", "player_")):
        return "combat"
    return "world"

def build_sprite(bank: str, entries: list[tuple[str, int, Path]], tmpdir: Path):
    if not entries:
        return None
    is_amb = bank == "ambient"
    sample_rate = "44100"
    channels = "2" if is_amb else "1"
    bitrate = "80k" if is_amb else "64k"

    # Normalize every clip to WAV in tmpdir first for exact millisecond concatenation
    wavs = []
    gap_wav = tmpdir / f"gap_{bank}.wav"
    subprocess.run(
        ["ffmpeg", "-y", "-f", "lavfi", "-i", f"anullsrc=r={sample_rate}:cl={'stereo' if is_amb else 'mono'}",
         "-t", f"{GAP_SEC:.3f}", str(gap_wav)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )

    sprite_map = {}
    list_file = tmpdir / f"list_{bank}.txt"
    cursor_ms = 0
    lines = []

    for idx, (snd_id, var_i, src_path) in enumerate(entries):
        wav = tmpdir / f"{bank}_{idx}.wav"
        subprocess.run(
            ["ffmpeg", "-y", "-i", str(src_path), "-ar", sample_rate, "-ac", channels, "-c:a", "pcm_s16le", str(wav)],
            check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
        )
        dur_ms = probe_duration_ms(wav)
        key = f"{snd_id}__{var_i}"
        sprite_map[key] = [cursor_ms, dur_ms, is_amb]
        lines.append(f"file '{wav}'")
        lines.append(f"file '{gap_wav}'")
        cursor_ms += dur_ms + int(round(GAP_SEC * 1000))

    list_file.write_text("\n".join(lines), encoding="utf-8")
    out_mp3 = OUT_DIR / f"{bank}.mp3"
    subprocess.run(
        ["ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", str(list_file),
         "-ar", sample_rate, "-ac", channels, "-b:a", bitrate, str(out_mp3)],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL,
    )
    return {
        "src": f"audio/sprites/{bank}.mp3",
        "size": out_mp3.stat().st_size,
        "durationMs": cursor_ms,
        "sprite": sprite_map,
    }

def main():
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    manifest = json.loads(MANIFEST_IN.read_text(encoding="utf-8"))
    banks = {"core": [], "combat": [], "world": [], "ambient": []}
    sounds_meta = {}

    for snd_id, meta in manifest.items():
        bank = classify(snd_id, meta)
        files = meta.get("files") or []
        valid_keys = []
        for i, fname in enumerate(files):
            fpath = AUDIO_DIR / fname
            if fpath.exists():
                banks[bank].append((snd_id, i, fpath))
                valid_keys.append(f"{snd_id}__{i}")
        if valid_keys:
            sounds_meta[snd_id] = {
                "bank": bank,
                "keys": valid_keys,
                "gain": meta.get("gain", 0.5),
                "pitch": meta.get("pitch", 0.0),
                "loop": bool(meta.get("loop") or snd_id in AMBIENT_IDS),
            }

    result = {"version": 1, "banks": {}, "sounds": sounds_meta}
    with tempfile.TemporaryDirectory() as td:
        tmp = Path(td)
        for bank_name, entries in banks.items():
            print(f"Packing {bank_name} ({len(entries)} clips)...")
            info = build_sprite(bank_name, entries, tmp)
            if info:
                result["banks"][bank_name] = info
                print(f"  -> {info['src']}: {info['size']/1024:.1f} KB ({info['durationMs']/1000:.1f}s)")

    out_json = OUT_DIR / "manifest.json"
    out_json.write_text(json.dumps(result, separators=(",", ":")), encoding="utf-8")
    total_kb = sum(b["size"] for b in result["banks"].values()) / 1024
    print(f"Done! 4 sprites total: {total_kb:.1f} KB -> {out_json}")

if __name__ == "__main__":
    main()
