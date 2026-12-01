#!/usr/bin/env python3
"""UP or DOWN? (tritone paradox) rounds: synthesize a Shepard-tone pair half an octave apart and
splice it, played twice, into Pip's narration right after the first "DOWN?".

    python3 scripts/assemble_updown.py <episode dir name> <TAKE> <first pitch class> <second pitch class>
    python3 scripts/assemble_updown.py exp04 <TAKE> 11 5      # round 2: B then F
    python3 scripts/prepare_audio.py public/episodes/exp04

Pitch classes: C=0, C#=1, D=2 ... B=11. Round 1 (exp02) was D -> G# (2 -> 8).
Shepard tones are octave-ambiguous (every octave of the pitch class at once, under a fixed
bell-shaped spectral envelope), so a tritone step has no "shorter way round": listeners hear it
rise or fall, and which one depends on the pitch classes and on the listener (Deutsch 1986, 1991).
Same synthesis and levels as round 1 (scripts/assemble_exp02.py).

Reads  public/episodes/<dir>/takes/<TAKE>.mp3 + .words.json
Writes public/episodes/<dir>/vo.mp3, vo.wav, words.raw.json, tones.json
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from pitch import load  # noqa: E402

NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
EP, TAKE, PA, PB = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
ROOT = Path(__file__).resolve().parent.parent / 'public' / 'episodes' / EP
SR = 44100
CENTER, SIGMA = 392.0, 1.15  # spectral envelope: centre (Hz) and width (octaves), same for every tone
TONE, ISI = 0.5, 0.05


def shepard(pc: int, dur=TONE):
    t = np.arange(int(dur * SR)) / SR
    base = 440.0 * 2 ** ((pc - 9) / 12)
    y = np.zeros_like(t)
    for k in range(-6, 6):
        f = base * 2.0 ** k
        if not 30 <= f <= 9000:
            continue
        a = np.exp(-0.5 * (np.log2(f / CENTER) / SIGMA) ** 2)
        y += a * np.sin(2 * np.pi * f * t)
    n = int(0.015 * SR)
    ramp = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, n))
    y[:n] *= ramp
    y[-n:] *= ramp[::-1]
    return y / np.max(np.abs(y))


x = load(str(ROOT / 'takes' / f'{TAKE}.mp3'), SR)
words = [w for w in json.loads((ROOT / 'takes' / f'{TAKE}.words.json').read_text())['words'] if w.get('type', 'word') == 'word']
# cut in the quietest 10 ms after the first "DOWN?" (transcript word ends are approximate, so search
# from well inside the word to just past the next word's start)
idx = next(i for i, w in enumerate(words) if w['text'].lower().strip('.,!?…') == 'down')
lo, hi = int((words[idx]['start'] + 0.3) * SR), int((words[idx + 1]['start'] + 0.1) * SR)
w10 = int(0.01 * SR)
energy = [np.sum(x[i:i + w10] ** 2) for i in range(lo, hi - w10, w10 // 2)]
CUT = (lo + int(np.argmin(energy)) * (w10 // 2) + w10 // 2) / SR

speech = x[int(0.5 * SR):int(CUT * SR)]
voice_rms = np.sqrt(np.mean(speech[np.abs(speech) > 0.01] ** 2)) * 0.8
tone_gain = voice_rms * 0.72 / np.sqrt(0.5 * 0.35)  # same balance as round 1
pair = np.concatenate([shepard(PA) * tone_gain, np.zeros(int(ISI * SR)), shepard(PB) * tone_gain])
sil = lambda s: np.zeros(int(s * SR))

parts, out_words, tones = [], [], []
t = 0.0


def add(y, src0=None):
    global t
    if src0 is not None:
        for wd in words:
            if src0 <= wd['start'] < src0 + len(y) / SR:
                out_words.append({**wd, 'start': round(wd['start'] - src0 + t, 3), 'end': round(wd['end'] - src0 + t, 3)})
    parts.append(y.astype(np.float64))
    t += len(y) / SR


head = x[:int(CUT * SR)].copy()
tail = x[int(CUT * SR):].copy()
f = int(0.006 * SR)
head[-f:] *= np.linspace(1, 0, f)
tail[:f] *= np.linspace(0, 1, f)
add(head, 0)
add(sil(0.5))
for rep in range(2):
    tones.append({'at': round(t, 3), 'pc': PA, 'note': NAMES[PA]})
    tones.append({'at': round(t + TONE + ISI, 3), 'pc': PB, 'note': NAMES[PB]})
    add(pair)
    add(sil(0.95 if rep == 0 else 0.85))
add(tail, CUT)
add(sil(0.6))
audio = np.concatenate(parts)
raw = (np.clip(audio, -1, 1) * 32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '2', str(ROOT / 'vo.mp3')], input=raw, check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(ROOT / 'vo.mp3'), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', '48000', str(ROOT / 'vo.wav')], check=True)
(ROOT / 'words.raw.json').write_text(json.dumps({'words': out_words}))
(ROOT / 'tones.json').write_text(json.dumps({'tones': tones, 'tone': TONE}, indent=1))
print(f'cut at {CUT:.3f}s, duration {t:.2f}s, tones {[(x["note"], x["at"]) for x in tones]}')
