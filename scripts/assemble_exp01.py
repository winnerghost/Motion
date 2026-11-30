#!/usr/bin/env python3
"""Experiment #01 (speech-to-song illusion): build the narration with ONE exact recording of the
phrase looped 8 times, plus word timings and the pitch of each syllable (the "hidden notes").

    python3 scripts/assemble_exp01.py

Reads  public/episodes/exp01/takes/<TAKE>.mp3 + .words.json
Writes public/episodes/exp01/vo.mp3, words.raw.json, loops.json
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from pitch import load, midi, name, yin  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent / 'public' / 'episodes' / 'exp01'
TAKE = 'MUudPVRtorYrButfciLf'
SR = 44100
REPS = 8
GAP = 0.55  # silence between repetitions
INTRO_END, P0, P1, OUTRO0 = 9.10, 9.10, 11.02, 11.52  # cut points (seconds, chosen in silences)

x = load(str(ROOT / 'takes' / f'{TAKE}.mp3'), SR)
words = [w for w in json.loads((ROOT / 'takes' / f'{TAKE}.words.json').read_text())['words'] if w.get('type', 'word') == 'word']
seg = lambda a, b: x[int(a * SR):int(b * SR)].copy()


def fade(y, ms=6):
    n = int(SR * ms / 1000)
    y[:n] *= np.linspace(0, 1, n)
    y[-n:] *= np.linspace(1, 0, n)
    return y


sil = lambda s: np.zeros(int(s * SR), dtype=np.float32)
intro, phrase, outro = fade(seg(0, INTRO_END)), fade(seg(P0, P1)), fade(seg(OUTRO0, len(x) / SR))
parts, out_words, loops = [], [], []
t = 0.0


def add(y, src0=None, w=None):
    """append audio; copy words whose source time lies in [src0, src0+len)"""
    global t
    if src0 is not None:
        for wd in words:
            if src0 <= wd['start'] < src0 + len(y) / SR:
                out_words.append({**wd, 'start': round(wd['start'] - src0 + t, 3), 'end': round(wd['end'] - src0 + t, 3)})
    parts.append(y)
    t += len(y) / SR


add(intro, 0)
add(sil(0.35))
for k in range(REPS):
    loops.append(round(t, 3))
    add(phrase, P0)
    add(sil(GAP))
add(outro, OUTRO0)
add(sil(0.25))
final = round(t, 3)
add(phrase, P0)
add(sil(0.7))
audio = np.concatenate(parts)

# the hidden notes: median pitch of each voiced syllable in the phrase
p22 = load(str(ROOT / 'takes' / f'{TAKE}.mp3'))
SYL = [('some', 9.38, 9.58), ('times', 9.70, 9.79), ('be', 9.85, 10.0), ('so', 10.29, 10.37), ('strange', 10.75, 10.93)]
notes = []
for s, a, b in SYL:
    f0, conf, rms, dt = yin(p22[int(a * 22050):int(b * 22050)], thresh=0.3, hop=128)
    v = f0[f0 > 0]
    m = float(np.median(midi(v))) if len(v) else float('nan')
    notes.append({'syl': s, 'at': round(a - P0, 3), 'end': round(b - P0, 3), 'midi': round(m, 2), 'note': name(m)})

raw = (np.clip(audio, -1, 1) * 32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '2', str(ROOT / 'vo.mp3')], input=raw, check=True)
(ROOT / 'words.raw.json').write_text(json.dumps({'words': out_words}))
# phrase amplitude envelope (for the "same recording" waveform)
env = [round(float(np.sqrt(np.mean(c ** 2))), 4) for c in np.array_split(phrase, 90)]
(ROOT / 'loops.json').write_text(json.dumps({'loops': loops, 'final': final, 'phraseDur': round(len(phrase) / SR, 3), 'notes': notes, 'wave': env}, indent=1))
print(f'duration {t:.2f}s, loops at {loops}, final at {final}')
print('notes', [(n['syl'], n['note'], n['midi']) for n in notes])
