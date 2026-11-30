#!/usr/bin/env python3
"""Pitch analysis helpers (YIN-style f0 tracking, numpy only).

    python3 scripts/pitch.py <audio> <t0> <t1>   -> prints f0 contour + syllable notes
"""
import subprocess
import sys

import numpy as np

SR = 22050


def load(path, sr=SR):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-f", "f32le", "-ac", "1", "-ar", str(sr), "-"], capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def yin(x, sr=SR, fmin=70, fmax=500, hop=128, win=1024, thresh=0.15):
    taus = np.arange(int(sr / fmax), int(sr / fmin))
    f0, conf, rms = [], [], []
    for i in range(0, len(x) - win - taus[-1], hop):
        fr = x[i:i + win + taus[-1]]
        rms.append(float(np.sqrt(np.mean(fr[:win] ** 2))))
        d = np.array([np.sum((fr[:win] - fr[t:t + win]) ** 2) for t in taus])
        cmnd = d * np.arange(1, len(d) + 1) / np.maximum(np.cumsum(d), 1e-12)
        idx = np.where(cmnd < thresh)[0]
        if len(idx):
            j = idx[0]
            while j + 1 < len(cmnd) and cmnd[j + 1] < cmnd[j]:
                j += 1
            f0.append(sr / taus[j]); conf.append(1 - cmnd[j])
        else:
            f0.append(0.0); conf.append(0.0)
    return np.array(f0), np.array(conf), np.array(rms), hop / sr


NAMES = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B']
def midi(f):
    return 69 + 12 * np.log2(f / 440.0)
def name(m):
    m = int(round(m)); return f"{NAMES[m % 12]}{m // 12 - 1}"


if __name__ == '__main__':
    path, t0, t1 = sys.argv[1], float(sys.argv[2]), float(sys.argv[3])
    x = load(path)[int(t0 * SR):int(t1 * SR)]
    f0, conf, rms, dt = yin(x)
    voiced = (f0 > 0) & (rms > rms.max() * 0.08)
    m = np.where(voiced, midi(np.maximum(f0, 1)), np.nan)
    print('frames', len(f0), 'voiced', int(voiced.sum()))
    for k in range(0, len(m), 4):
        print(f"{t0 + k * dt:6.2f} {'' if np.isnan(m[k]) else f'{m[k]:5.1f} {name(m[k])}'}")
