#!/usr/bin/env python3
"""Experiment #02 (tritone paradox): synthesize a Shepard-tone pair a half-octave apart
(D then G#) and splice it, played twice, into Pip's narration right after "UP... or DOWN?".

    python3 scripts/assemble_exp02.py

Shepard tones are octave-ambiguous (every octave of the pitch class at once, under a fixed
bell-shaped spectral envelope), so a tritone step has no "shorter way round": listeners hear it
as rising or falling, and which one is consistent per person but differs between people
(Deutsch 1986, 1991).
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from pitch import load  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent / 'public' / 'episodes' / 'exp02'
TAKE = 'f5fo30t1Q3UDNIc0KtWy'
SR = 44100
CENTER, SIGMA = 392.0, 1.15  # spectral envelope: centre (Hz) and width (octaves), same for every tone
TONE, ISI = 0.5, 0.05


def shepard(pc: int, dur=TONE):
    t = np.arange(int(dur * SR)) / SR
    base = 440.0 * 2 ** ((pc - 9) / 12)  # pitch class -> frequency near A4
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
# cut in the quietest 10 ms between "DOWN?" and "Got"
lo, hi = int(5.82 * SR), int(6.02 * SR)
w10 = int(0.01 * SR)
energy = [np.sum(x[i:i + w10] ** 2) for i in range(lo, hi - w10, w10 // 2)]
CUT = (lo + int(np.argmin(energy)) * (w10 // 2) + w10 // 2) / SR

voice_rms = np.sqrt(np.mean(x[int(1 * SR):int(5.8 * SR)] ** 2))
tone_gain = voice_rms * 0.72 / np.sqrt(0.5 * 0.35)  # roughly as loud as the voice
pair = np.concatenate([shepard(2) * tone_gain, np.zeros(int(ISI * SR)), shepard(8) * tone_gain])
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


add(x[:int(CUT * SR)], 0)
add(sil(0.55))
for rep in range(2):
    tones.append({'at': round(t, 3), 'pc': 2, 'note': 'D'})
    tones.append({'at': round(t + TONE + ISI, 3), 'pc': 8, 'note': 'G#'})
    add(pair)
    add(sil(1.0 if rep == 0 else 0.95))
add(x[int(CUT * SR):], CUT)
add(sil(0.6))
audio = np.concatenate(parts)
raw = (np.clip(audio, -1, 1) * 32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '2', str(ROOT / 'vo.mp3')], input=raw, check=True)
(ROOT / 'words.raw.json').write_text(json.dumps({'words': out_words}))
(ROOT / 'tones.json').write_text(json.dumps({'tones': tones, 'tone': TONE}, indent=1))
print(f'cut at {CUT:.3f}s, duration {t:.2f}s, tones {[(x["note"], x["at"]) for x in tones]}')
