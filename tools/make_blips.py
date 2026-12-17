"""Generate original 8-bit dialogue voice blips (WAV, 44.1 kHz mono 16-bit).
Usage: python3 tools/make_blips.py public/assets/audio/sfx
"""
import sys, wave, numpy as np
SR = 44100
def tone(freq, dur, kind="square", duty=0.5, slide=0.0, vibrato=0.0):
    n = int(SR*dur); t = np.arange(n)/SR
    f = freq*(1+slide*t/dur)                     # pitch slide over the blip
    f = f*(1+vibrato*np.sin(2*np.pi*30*t))       # slight wobble
    ph = np.cumsum(f)/SR % 1.0
    if kind == "square":   w = np.where(ph < duty, 1.0, -1.0)
    elif kind == "triangle": w = 4*np.abs(ph-0.5)-1
    else: raise ValueError(kind)
    a = int(0.002*SR); r = int(dur*0.45*SR)       # 2 ms attack, smooth release
    env = np.ones(n); env[:a] = np.linspace(0,1,a); env[-r:] = np.linspace(1,0,r)**1.5
    return w*env
def save(path, x, vol):
    x = np.clip(x*vol, -1, 1); d = (x*32767).astype('<i2')
    with wave.open(path, 'wb') as f:
        f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes(d.tobytes())
out = sys.argv[1] if len(sys.argv) > 1 else "."
blips = {
  # Grinch: low, slightly nasal (narrow duty), tiny downward slide = grumbly
  "blip_grinch":   lambda: tone(165, 0.055, "square", duty=0.3, slide=-0.08, vibrato=0.01),
  # Santa: high, round, small upward slide = jolly
  "blip_santa":    lambda: tone(620, 0.045, "square", duty=0.5, slide=0.06),
  # Narrator: soft neutral triangle tick
  "blip_narrator": lambda: tone(440, 0.035, "triangle"),
}
for name, fn in blips.items():
    save(f"{out}/{name}.wav", fn(), 0.6)
# Variants for less robotic speech: play a random one per letter
for i, k in enumerate([0.94, 1.0, 1.06]):
    save(f"{out}/blip_grinch_{i+1}.wav", tone(165*k, 0.055, "square", 0.3, -0.08, 0.01), 0.6)
    save(f"{out}/blip_santa_{i+1}.wav",  tone(620*k, 0.045, "square", 0.5, 0.06), 0.6)
print("done")
