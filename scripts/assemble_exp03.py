#!/usr/bin/env python3
"""Experiment #03 (Deutsch's octave illusion): splice a 5-second STEREO tone test into Pip's
narration right after the countdown ("Three... two... one...").

    python3 scripts/assemble_exp03.py <TAKE>
    python3 scripts/prepare_audio.py public/episodes/exp03

The stimulus (Deutsch 1974): two pure tones an octave apart (400 Hz and 800 Hz), 250 ms each,
alternating with no gaps, and the two ears always get OPPOSITE tones: left = low-high-low-high...,
right = high-low-high-low.... Most people hear ONE tone hopping between the ears, high in one ear and
low in the other. Right-handers tend to hear the high tone on the right, and reversing the
headphones usually does not move it.

Reads  public/episodes/exp03/takes/<TAKE>.mp3 + .words.json
Writes public/episodes/exp03/
    vo.mp3 / vo.wav   the voice only (silence where the tones go): timing.json, lip sync, mix
    words.raw.json    word timings on the assembled timeline
    stim.wav          STEREO, same length: silent except the tones (a separate layer in the mix,
                      so the voice track and Pip's lip sync never see the tones)
    stim.json         {at, dur, tone, n, lo, hi, total}
"""
import json
import subprocess
import sys
from pathlib import Path

import numpy as np

sys.path.insert(0, str(Path(__file__).parent))
from pitch import load  # noqa: E402

ROOT = Path(__file__).resolve().parent.parent / 'public' / 'episodes' / 'exp03'
TAKE = sys.argv[1]
SR = 48000
LO, HI = 400.0, 800.0
TONE = 0.25
N = 20  # 5 seconds
PRE, POST = 0.45, 0.8  # silence before / after the tones
TONE_VS_VOICE = 0.75  # tone rms relative to the voice's rms (pure tones sound loud in headphones)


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


def pcm(path):
    r = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(path), '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True).stdout
    return np.frombuffer(r, dtype=np.float32).astype(np.float64)


x = load(str(ROOT / 'takes' / f'{TAKE}.mp3'), SR)
words = [w for w in json.loads((ROOT / 'takes' / f'{TAKE}.words.json').read_text())['words'] if w.get('type', 'word') == 'word']
# the countdown's last word ("one") -> cut in the quietest 10 ms before the next word
idx = max(i for i, w in enumerate(words) if w['text'].lower().strip('.,!?…') == 'one')
# (the transcript's word ends are approximate, so search from well inside "one" to just past the next word's start)
lo_t, hi_t = words[idx]['start'] + 0.3, words[idx + 1]['start'] + 0.1
a, b = int(lo_t * SR), int(hi_t * SR)
w10 = int(0.01 * SR)
energy = [np.sum(x[i:i + w10] ** 2) for i in range(a, max(a + 1, b - w10), w10 // 2)]
CUT = (a + int(np.argmin(energy)) * (w10 // 2) + w10 // 2) / SR

head, tail = x[:int(CUT * SR)], x[int(CUT * SR):]
f = int(0.006 * SR)
head[-f:] *= np.linspace(1, 0, f)
tail[:f] *= np.linspace(0, 1, f)
gap = PRE + N * TONE + POST
AT = len(head) / SR + PRE
voice = np.concatenate([head, np.zeros(int(round(gap * SR))), tail, np.zeros(int(0.6 * SR))])
TOTAL = len(voice) / SR

out_words = [wd if wd['start'] < CUT else {**wd, 'start': round(wd['start'] + gap, 3), 'end': round(wd['end'] + gap, 3)} for wd in words]
raw = (np.clip(voice, -1, 1) * 32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '1', '-i', '-', '-c:a', 'libmp3lame', '-q:a', '2', str(ROOT / 'vo.mp3')], input=raw, check=True)
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(ROOT / 'vo.mp3'), '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11', '-ar', str(SR), str(ROOT / 'vo.wav')], check=True)
(ROOT / 'words.raw.json').write_text(json.dumps({'words': out_words}))

# tone level from the loudness-normalised voice (speech parts only)
v = pcm(ROOT / 'vo.wav')
frames = v[:len(v) // 480 * 480].reshape(-1, 480)
fr = np.sqrt(np.mean(frames ** 2, axis=1))
voice_rms = float(np.sqrt(np.mean(fr[fr > 0.02] ** 2)))
amp = voice_rms * TONE_VS_VOICE * np.sqrt(2)
L, R = sequence()
st = np.zeros((len(v), 2))
i0 = int(round(AT * SR))
st[i0:i0 + len(L), 0] = L * amp
st[i0:i0 + len(R), 1] = R * amp
raw = (np.clip(st, -1, 1) * 32767).astype('<i2').tobytes()
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 's16le', '-ar', str(SR), '-ac', '2', '-i', '-', str(ROOT / 'stim.wav')], input=raw, check=True)
(ROOT / 'stim.json').write_text(json.dumps({'at': round(AT, 3), 'dur': N * TONE, 'tone': TONE, 'n': N, 'lo': LO, 'hi': HI, 'total': round(len(v) / SR, 3)}, indent=1))
print(f'cut at {CUT:.3f}s; tones at {AT:.3f}s for {N * TONE:.2f}s; total {TOTAL:.2f}s; tone amp {amp:.3f} (voice rms {voice_rms:.3f})')
