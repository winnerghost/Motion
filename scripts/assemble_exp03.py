#!/usr/bin/env python3
"""Experiment #03 (Deutsch's octave illusion): build the stereo test track.

    python3 scripts/assemble_exp03.py

The stimulus (Deutsch 1974): two pure tones an octave apart (400 Hz and 800 Hz), 250 ms each,
alternating with no gaps, and the two ears always get OPPOSITE tones: left = low-high-low-high...,
right = high-low-high-low.... Most people hear ONE tone hopping between the ears, high in one ear and
low in the other. Right-handers tend to hear the high tone on the right, and reversing the
headphones usually does not move it.

This episode has no narration (text on screen), so the whole soundtrack apart from music and sound
effects is this file. Writes public/episodes/exp03/stim.wav (STEREO, silent except the tones) and
stim.json. The timing must match src/episodes/exp03/Episode.tsx (STIM_AT, TOTAL).
"""
import json
import subprocess
from pathlib import Path

import numpy as np

ROOT = Path(__file__).resolve().parent.parent / 'public' / 'episodes' / 'exp03'
SR = 48000
LO, HI = 400.0, 800.0
TONE = 0.25
N = 20  # 5 seconds
STIM_AT = 4.9
TOTAL = 26.0
AMP = 0.08  # pure tones sound loud in headphones: keep them a little under the music after loudnorm


def sequence():
    """left/right channels; phase-continuous sines so the switches don't click"""
    n = int(round(N * TONE * SR))
    t = np.arange(n) / SR
    k = np.minimum((t / TONE).astype(int), N - 1)
    lo, hi = np.sin(2 * np.pi * LO * t), np.sin(2 * np.pi * HI * t)
    # w = how much the LEFT ear gets the high tone: 0 on even segments, 1 on odd ones
    # (left: low, high, low, high ...), with a 4 ms crossfade at each switch so it doesn't click
    w = (k % 2).astype(float)
    m = int(0.004 * SR)
    for b in range(1, N):
        i = int(round(b * TONE * SR))
        w[i - m:i + m] = np.linspace(0, 1, 2 * m) if b % 2 else np.linspace(1, 0, 2 * m)
    left = w * hi + (1 - w) * lo
    right = w * lo + (1 - w) * hi
    f = int(0.02 * SR)
    ramp = 0.5 - 0.5 * np.cos(np.linspace(0, np.pi, f))
    for ch in (left, right):
        ch[:f] *= ramp
        ch[-f:] *= ramp[::-1]
    return left, right


ROOT.mkdir(parents=True, exist_ok=True)
L, R = sequence()
out = np.zeros((int(TOTAL * SR), 2))
i0 = int(round(STIM_AT * SR))
out[i0:i0 + len(L), 0] = L * AMP
out[i0:i0 + len(R), 1] = R * AMP
raw = (np.clip(out, -1, 1) * 32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', str(ROOT / 'stim.wav')], input=raw, check=True)
(ROOT / 'stim.json').write_text(json.dumps({'at': STIM_AT, 'dur': N * TONE, 'tone': TONE, 'n': N, 'lo': LO, 'hi': HI, 'total': TOTAL}, indent=1))
print(f'tones at {STIM_AT}s for {N * TONE}s; file {TOTAL}s stereo')
