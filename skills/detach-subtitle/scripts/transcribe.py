# /// script
# requires-python = ">=3.9,<3.14"
# dependencies = ["faster-whisper==1.2.1", "av<17"]  # newer av no longer accepts how faster-whisper opens a file
# ///
"""Turns speech into text with the time of each word, on this computer.

The only thing downloaded is the model, once. The sound is never sent anywhere.
Exit codes: 0 done, 1 nothing was heard, 2 could not run.
"""
import argparse, json, os, sys
from pathlib import Path

# Name: (repository, download in MB as listed by the host)
MODELS = {
    "tiny": ("Systran/faster-whisper-tiny", 78),
    "base": ("Systran/faster-whisper-base", 148),
    "small": ("Systran/faster-whisper-small", 486),
    "medium": ("Systran/faster-whisper-medium", 1531),
    "turbo": ("dropbox-dash/faster-whisper-large-v3-turbo", 1622),
    "large": ("Systran/faster-whisper-large-v3", 3091),
}
FILES = ["config.json", "preprocessor_config.json", "model.bin", "tokenizer.json", "vocabulary.*"]


def stop(message):
    print(message, file=sys.stderr)
    sys.exit(2)


def main():
    p = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    p.add_argument("media", nargs="?", help="video or audio file")
    p.add_argument("--out", help="transcript to write (default: <media>.words.json)")
    p.add_argument("--model", default="small", choices=MODELS, help="default: small")
    p.add_argument("--language", help="fr, en… (default: recognised from the sound)")
    p.add_argument("--terms", help="text file with one name or term per line, to help recognition")
    p.add_argument("--download", action="store_true", help="agree to download the model if it is missing")
    p.add_argument("--force", action="store_true", help="replace an existing transcript")
    a = p.parse_args()
    if not a.media:
        p.print_help(sys.stderr)
        sys.exit(2)
    media = Path(a.media)
    if not media.is_file():
        stop(f"Cannot read this file: {media}")
    out = Path(a.out) if a.out else media.with_suffix(".words.json")
    if out.exists() and not a.force:
        stop(f"{out} already exists. Choose another name with --out, or add --force.")
    terms = []
    if a.terms:
        try:
            lines = Path(a.terms).read_text(encoding="utf-8").splitlines()
        except (OSError, UnicodeDecodeError) as e:
            stop(f"Cannot read the terms: {e}")
        terms = [x.strip() for x in lines if x.strip() and not x.lstrip().startswith("#")]

    os.environ.setdefault("HF_HUB_DISABLE_TELEMETRY", "1")
    from huggingface_hub import snapshot_download
    repo, size = MODELS[a.model]
    try:
        folder = snapshot_download(repo, allow_patterns=FILES, local_files_only=True)
        if not (Path(folder) / "model.bin").exists():
            raise FileNotFoundError
    except Exception:
        if not a.download:
            stop(f"The model \"{a.model}\" is not on this computer: {size} MB to download once from huggingface.co/{repo}.\nRun the same command with --download to accept.")
        print(f"Downloading the model \"{a.model}\", {size} MB, once…", file=sys.stderr)
        try:
            folder = snapshot_download(repo, allow_patterns=FILES)
        except Exception as e:
            stop(f"The download failed: {e}\nRun the command again to resume.")

    import logging
    import ctranslate2
    ctranslate2.set_log_level(logging.ERROR)
    from faster_whisper import WhisperModel
    try:
        model = WhisperModel(folder, device="auto", compute_type="int8")
        segments, info = model.transcribe(
            str(media), language=a.language, word_timestamps=True, vad_filter=True,
            hotwords=", ".join(terms) or None, condition_on_previous_text=False,
        )
        words = []
        for s in segments:
            for w in s.words or []:
                words.append({"text": w.word, "start": round(w.start, 3), "end": round(w.end, 3), "sure": round(w.probability, 2)})
            print(f"\r{min(100, round(100 * s.end / max(info.duration, .1)))} %", end="", file=sys.stderr)
    except Exception as e:
        stop(f"The transcription failed: {e}")
    print(file=sys.stderr)
    if not words:
        print("No speech was found in this file.", file=sys.stderr)
        sys.exit(1)
    data = {"language": info.language, "duration": round(info.duration, 3), "model": a.model, "words": words}
    part = out.with_name(out.name + ".part")
    part.write_text(json.dumps(data, ensure_ascii=False, indent=1), encoding="utf-8")
    part.replace(out)
    print(f"{len(words)} words, language: {info.language}. Transcript: {out}")


if __name__ == "__main__":
    main()
