"""Tạo giọng nói cho nhà bác học, chạy hoàn toàn trên máy.

Chỉ cần chạy lại khi sửa hoặc thêm lời thoại (test professor.test.ts sẽ báo câu thiếu giọng):

    python3 -m venv /tmp/voice && /tmp/voice/bin/pip install piper-tts
    # Tải vi_VN-vais1000-medium.onnx và .onnx.json từ https://huggingface.co/rhasspy/piper-voices
    # vào thư mục ~/.cache/piper-voices
    npx vite-node scripts/voice-lines.ts | /tmp/voice/bin/python scripts/make-voice.py

Cần có ffmpeg. Giọng gốc: VAIS-1000, giấy phép CC BY 4.0.
"""

import json
import re
import subprocess
import sys
import tempfile
import wave
from concurrent.futures import ThreadPoolExecutor
from pathlib import Path

from piper_tts import PiperVoice, SynthesisConfig

MODEL = Path.home() / ".cache/piper-voices/vi_VN-vais1000-medium.onnx"
OUTPUT = Path(__file__).resolve().parent.parent / "src/simulations/reaction/voice"

# Giọng đọc chỉ biết tiếng Việt, nên tên hóa chất phải phiên âm.
SPOKEN = {
    "copper": "cóp pơ", "zinc": "din", "magnesium": "mác nê di um", "sodium": "xô đi um",
    "potassium": "pô tát xi um", "chlorine": "clo rin", "bromide": "brô mai", "iodide": "ai ô đai",
    "fluoride": "phờ lo rai", "halogen": "ha lô gen", "electron": "ê lếch trôn", "acid": "a xít",
    "HCl": "hát xê eo", "benzene": "ben zen", "phenol": "phê non", "sapphire": "xa phia",
    "flash": "phờ lát", "Halloween": "ha lô uyn", "X-quang": "ích quang", "IIA": "hai a",
    "lab": "láp", "ga": "ga",
}
# Hạ tông cho ra giọng ông già.
PITCH = 0.84


def spoken(line: str) -> str:
    for word, sound in SPOKEN.items():
        line = re.sub(rf"\b{re.escape(word)}\b", sound, line, flags=re.IGNORECASE)
    return line.replace("…", "...")


def encode(raw: Path, target: Path, rate: int) -> None:
    effects = ",".join([
        "silenceremove=start_periods=1:start_threshold=-45dB",
        f"asetrate={round(rate * PITCH)}", f"atempo={1 / PITCH:.4f}", f"aresample={rate}",
        "areverse", "silenceremove=start_periods=1:start_threshold=-45dB", "areverse",
        "loudnorm=I=-16:TP=-1.5", f"aresample={rate}", "apad=pad_dur=0.08",
    ])
    subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-y", "-i", raw, "-af", effects,
         "-ac", "1", "-b:a", "40k", target],
        check=True,
    )


def main() -> None:
    lines = json.load(sys.stdin)
    voice = PiperVoice.load(MODEL)
    config = SynthesisConfig(length_scale=1.55, noise_scale=0.55, noise_w_scale=0.4)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory() as folder, ThreadPoolExecutor(4) as pool:
        jobs = []
        for item in lines:
            target = OUTPUT / f"{item['id']}.mp3"
            if target.exists():
                continue
            raw = Path(folder) / f"{item['id']}.wav"
            with wave.open(str(raw), "wb") as file:
                voice.synthesize_wav(spoken(item["line"]), file, syn_config=config)
            jobs.append(pool.submit(encode, raw, target, voice.config.sample_rate))
        for job in jobs:
            job.result()
        print(f"Tạo mới {len(jobs)} file, tổng cộng {len(lines)} câu.")
    unused = {file.stem for file in OUTPUT.glob("*.mp3")} - {item["id"] for item in lines}
    if unused:
        print("Không còn dùng, có thể xóa:", ", ".join(sorted(unused)))


main()
