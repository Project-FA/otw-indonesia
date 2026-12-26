"""Synthesized layered music & SFX stems for 'OTW' Ala Indonesia (77.33s @ 48kHz).
Writes music.wav and sfx.wav. Mixed with mix.py to preserve exact -6.0 dB ratio.
"""
import numpy as np, wave

SR = 48000
DUR = 77.33
N = int(round(DUR * SR))
rng = np.random.default_rng(2026)

def save_wav(path, x):
    x = np.clip(x, -0.99, 0.99)
    pcm = (x * 32767.0).astype(np.int16)
    with wave.open(path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes(pcm.tobytes())

def add(buf, t0, sig, gain=1.0):
    i0 = int(round(t0 * SR))
    if i0 >= len(buf) or i0 + len(sig) <= 0:
        return
    a = max(0, i0); b = min(len(buf), i0 + len(sig))
    buf[a:b] += gain * sig[a - i0:b - i0]

def env_exp(n, decay):
    return np.exp(-np.arange(n) / (decay * SR))

def tone(freq, dur, wave_type='sine', decay=0.25):
    t = np.arange(int(dur * SR)) / SR
    if wave_type == 'tri':
        s = 2 * np.abs(2 * (t * freq - np.floor(t * freq + 0.5))) - 1
    elif wave_type == 'sq':
        s = np.tanh(3.0 * np.sin(2 * np.pi * freq * t))
    elif wave_type == 'saw':
        s = 2 * (t * freq - np.floor(t * freq + 0.5))
    else:
        s = np.sin(2 * np.pi * freq * t)
    return s * env_exp(len(t), decay)

def pluck(freq, dur=0.28):
    t = np.arange(int(dur * SR)) / SR
    s = np.sin(2*np.pi*freq*t) + 0.45*np.sin(2*np.pi*2*freq*t)*np.exp(-t*18) + 0.15*np.sin(2*np.pi*3*freq*t)*np.exp(-t*30)
    return s * np.minimum(1, t/0.005) * np.exp(-t * 9.0)

def kick_drum(dur=0.18, f0=120, f1=44):
    t = np.arange(int(dur * SR)) / SR
    f = f1 + (f0 - f1) * np.exp(-t * 32)
    ph = np.cumsum(2 * np.pi * f / SR)
    return np.sin(ph) * np.exp(-t * 18)

def hat(dur=0.055):
    n = int(dur * SR)
    return rng.normal(0, 1, n) * np.exp(-np.arange(n) / (0.012 * SR)) * 0.35

def snare(dur=0.14):
    t = np.arange(int(dur * SR)) / SR
    body = np.sin(2 * np.pi * 195 * t) * np.exp(-t * 24)
    noi = rng.normal(0, 1, len(t)) * np.exp(-t * 22) * 0.65
    return (body * 0.55 + noi * 0.6)

# ==================== MUSIC BED ====================
# Sections:
#   0.00 - 30.50: Chill quirky Indonesian night comedy groove (pizzicato bass + electric piano chords + light rim/hat) ~104 BPM
#  30.50 - 57.59: PANIC MODE! Tempo accelerates to frantic ~148 BPM bouncy chase bass + offbeat chords + driving hats
#  57.59 - 58.93: Quick tense mute drop leading into twist!
#  58.93 - 65.80: *** TOTAL MUSIC STOP! *** Complete silence on "meja mereka kosong." + tense wait!
#  65.80 - 77.33: Goofy ultra-chill victorious reveal groove (bouncy bass + cheeky marimba melody) on Dani's room!

music = np.zeros(N, dtype=np.float64)

# Helper chords (C major -> A minor -> F major -> G7)
CHORDS_CHILL = [
    [261.63, 329.63, 392.00],  # C
    [220.00, 261.63, 329.63],  # Am
    [174.61, 220.00, 261.63],  # F
    [196.00, 246.94, 293.66],  # G
]
BASS_CHILL = [130.81, 110.00, 87.31, 98.00]
MEL_CHILL = [523.25, 0, 587.33, 659.25, 523.25, 0, 392.00, 440.00]

# Section 1: 0.00 -> 30.40 (chill comedic hook & lying in bed)
t = 0.0; beat = 0; spb = 60.0 / 104.0
while t < 30.35:
    bar = (beat // 4) % 4
    b = beat % 4
    # Walking bouncy bass
    if b in (0, 2):
        add(music, t, pluck(BASS_CHILL[bar] * (1.0 if b == 0 else 1.5 if bar != 1 else 1.2), 0.36), 0.42)
    # Soft Rhodes-ish pad chord on beat 0 & offbeat stab on beat 2.5
    if b == 0:
        for fr in CHORDS_CHILL[bar]:
            add(music, t, tone(fr, 0.72, 'sine', 0.38), 0.12)
    if b == 2:
        for fr in CHORDS_CHILL[bar]:
            add(music, t + spb * 0.5, tone(fr * 1.0, 0.25, 'tri', 0.12), 0.08)
    # Quirky plucked melody
    mn = MEL_CHILL[beat % len(MEL_CHILL)]
    if mn > 0 and (beat % 8 != 3):
        add(music, t + (spb * 0.25 if b == 1 else 0), pluck(mn, 0.2), 0.14)
    # Light groove percussion
    if b in (0, 2): add(music, t, kick_drum(0.14, 95, 42), 0.26)
    if b in (1, 3): add(music, t, snare(0.08), 0.16)
    add(music, t + spb * 0.5, hat(0.04), 0.2)
    t += spb; beat += 1

# Section 2: 30.50 -> 57.50 (PANIC MODE chase! ~148 BPM bouncy comedy frantic!)
BASS_PANIC = [146.83, 146.83, 130.81, 164.81]  # Dm - Dm - C - E7 cheeky chase
CHORD_PANIC = [
    [293.66, 349.23, 440.00],
    [293.66, 349.23, 440.00],
    [261.63, 329.63, 392.00],
    [329.63, 415.30, 493.88],
]
t = 30.50; beat = 0; spb = 60.0 / 148.0
while t < 57.45:
    bar = (beat // 4) % 4
    b = beat % 4
    add(music, t, pluck(BASS_PANIC[bar] * (1.0 if b % 2 == 0 else 1.5), 0.22), 0.44)
    if b % 2 == 1:
        for fr in CHORD_PANIC[bar]:
            add(music, t, tone(fr, 0.14, 'tri', 0.06), 0.12)
    # frantic staccato marimba ticks
    if b in (0, 1, 2, 3):
        add(music, t, pluck(CHORD_PANIC[bar][b % 3] * 2.0, 0.12), 0.14)
    add(music, t, kick_drum(0.14, 135, 48), 0.34 if b in (0, 2) else 0.22)
    if b in (1, 3): add(music, t, snare(0.11), 0.26)
    add(music, t, hat(0.04), 0.22)
    add(music, t + spb * 0.5, hat(0.035), 0.16)
    t += spb; beat += 1

# Smooth tiny fade-out right before "Tapi pas masuk..." stops dead!
i_cut = int(57.55 * SR)
music[i_cut:int(66.15 * SR)] = 0.0  # TOTAL SILENCE during "meja mereka kosong." & panicked chat & ringtone!

# Section 3: 66.20 -> 77.33 (Goofy chill victorious reveal in Dani's bedroom!)
CHORD_REVEAL = [[261.63, 329.63, 392.00], [233.08, 293.66, 349.23], [174.61, 220.00, 261.63], [196.00, 246.94, 293.66]]
BASS_REVEAL = [130.81, 116.54, 87.31, 98.00]
t = 66.20; beat = 0; spb = 60.0 / 108.0
while t < 76.95:
    bar = (beat // 4) % 4
    b = beat % 4
    if b in (0, 2): add(music, t, pluck(BASS_REVEAL[bar], 0.34), 0.45)
    if b == 1:
        for fr in CHORD_REVEAL[bar]: add(music, t, tone(fr, 0.26, 'sine', 0.15), 0.16)
    if b in (0, 3):
        add(music, t, pluck(CHORD_REVEAL[bar][(beat) % 3] * 2.0, 0.18), 0.18)
    if b == 0: add(music, t, kick_drum(0.14, 100, 42), 0.28)
    if b == 2: add(music, t, snare(0.08), 0.20)
    add(music, t + spb * 0.5, hat(0.04), 0.16)
    t += spb; beat += 1

# ==================== SFX TRACK ====================
sfx = np.zeros(N, dtype=np.float64)

def whoosh(dur=0.25, f0=900, f1=240):
    t = np.arange(int(dur * SR)) / SR
    noi = rng.normal(0, 1, len(t))
    # simple moving average modulated by envelope
    win = np.sin(np.pi * t / dur) ** 1.5
    return noi * win * 0.38

def ui_ping(f1=880, f2=1320):
    a = tone(f1, 0.08, 'sine', 0.06)
    b = tone(f2, 0.16, 'sine', 0.11)
    out = np.zeros(int(0.26 * SR))
    out[:len(a)] += a * 0.7
    i = int(0.07 * SR)
    out[i:i+len(b)] += b * 0.85
    return out

def ui_sent():
    t = np.arange(int(0.16 * SR)) / SR
    f = np.linspace(520, 1180, len(t))
    return np.sin(np.cumsum(2 * np.pi * f / SR)) * np.sin(np.pi * t / 0.16) * 0.5

def boing(f0=180, f1=420, dur=0.28):
    t = np.arange(int(dur * SR)) / SR
    f = f0 + (f1 - f0) * np.sin(2 * np.pi * 6 * t) * np.exp(-t * 5) + 120 * (t / dur)
    return np.sin(np.cumsum(2 * np.pi * f / SR)) * np.exp(-t * 7) * 0.6

def spray_pssht(dur=0.14):
    n = int(dur * SR)
    noi = rng.normal(0, 1, n)
    # high-pass feel via diff
    hp = np.diff(noi, prepend=0)
    return hp * np.exp(-np.arange(n) / (0.045 * SR)) * 0.55

def slurp(dur=0.35):
    t = np.arange(int(dur * SR)) / SR
    noi = np.diff(rng.normal(0, 1, len(t)), prepend=0)
    mod = 0.5 + 0.5 * np.sin(2 * np.pi * 22 * t)
    return noi * mod * np.sin(np.pi * t / dur) * 0.35

def scooter_put(t0, dur=2.6):
    t = t0
    while t < t0 + dur:
        add(sfx, t, tone(68 + rng.uniform(-6, 6), 0.08, 'saw', 0.03), 0.25)
        t += 0.11

def marimba_ring(t0):
    notes = [587.33, 739.99, 880.0, 587.33, 987.77, 880.0]
    for i, fr in enumerate(notes):
        add(sfx, t0 + i * 0.095, pluck(fr, 0.22), 0.65)

# Cue SFX directly on frame times (f / 30)!
add(sfx, 4.17, boing(160, 480, 0.3), 0.6)             # f125 shock cut to Riko room
add(sfx, 9.20, tone(1100, 0.04, 'sq', 0.015), 0.35)   # f276 clock tick 1
add(sfx, 9.80, tone(950, 0.04, 'sq', 0.015), 0.35)    # clock tick 2
add(sfx, 10.40, tone(1100, 0.04, 'sq', 0.015), 0.35)  # clock tick 3
add(sfx, 16.53, ui_ping(932, 1396), 0.9)              # f496 incoming "Bro, di mana?"
for k in range(6): add(sfx, 18.4 + k * 0.13, tone(720 + k*40, 0.03, 'sq', 0.01), 0.22) # typing
add(sfx, 20.60, ui_sent(), 0.8)                       # f618 sent "OTW nih"
add(sfx, 26.60, whoosh(0.28), 0.65)                   # f797 whip search
add(sfx, 30.50, kick_drum(0.32, 150, 32), 0.95)       # f915 PANIC MODE BOOM!
add(sfx, 30.55, tone(740, 0.35, 'saw', 0.18), 0.45)   # alarm sting
add(sfx, 33.00, whoosh(0.22), 0.6)                    # f986 cut to sink
for k in range(5): add(sfx, 35.6 + k * 0.46, spray_pssht(0.14), 0.85) # f1068 5x parfum!
add(sfx, 38.4, boing(220, 420, 0.22), 0.5)            # hop 1
add(sfx, 39.2, boing(220, 420, 0.22), 0.5)            # hop 2
add(sfx, 41.30, ui_sent(), 0.8)                       # f1239 sent "Macet banget"
scooter_put(43.8, 3.2)                                # f1311 manasin motor di teras!
add(sfx, 46.75, ui_sent(), 0.8)                       # f1402 sent "Aman udah kelihatan"
add(sfx, 50.45, tone(240, 0.45, 'saw', 0.28), 0.35)   # sad trombone wah
add(sfx, 53.0, whoosh(0.3), 0.6)                      # f1589 cut to warkop run
add(sfx, 55.6, tone(587, 0.18, 'sine', 0.14), 0.35)   # melas tiny ping

# *** TWIST 1 STING: f1768 (58.93s) "meja mereka kosong." ***
add(sfx, 58.93, kick_drum(0.65, 95, 28), 1.0)
add(sfx, 58.93, tone(73.42, 1.35, 'tri', 0.65), 0.82)  # low dramatic D2 bass sting!
add(sfx, 58.93, tone(146.83, 1.1, 'sine', 0.5), 0.45)

add(sfx, 61.73, ui_sent(), 0.85)                      # f1852 Riko chats "Bro, lu di mana?"
marimba_ring(64.68)                                   # f1940 incoming video call ring!
marimba_ring(65.38)

# *** TWIST 2 REVEAL: f1986 (66.20s) Dani video call reveal! ***
add(sfx, 66.20, ui_ping(659, 1318), 0.9)
add(sfx, 68.5, slurp(0.35), 0.8)                      # noodle slurp
add(sfx, 72.1, tone(420, 0.12, 'tri', 0.06), 0.75)    # helmet bonk!
add(sfx, 75.5, slurp(0.38), 0.8)                      # final slurp
# Final cheeky rimshot!
add(sfx, 76.92, kick_drum(0.14, 130, 48), 0.85)
add(sfx, 77.04, snare(0.14), 0.85)
add(sfx, 77.14, hat(0.22), 0.9)

save_wav('music.wav', music * 0.65)
save_wav('sfx.wav', sfx * 0.75)
print(f"Wrote music.wav & sfx.wav ({DUR:.2f}s @ {SR}Hz)")
