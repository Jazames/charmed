"""<summary>Build the prince speech bank with Piper Ryan medium, lameenc, numpy and Node.</summary>"""

import json
from pathlib import Path
import subprocess
import sys

import lameenc
import numpy as np
import onnxruntime
from piper_tts import PiperVoice, SynthesisConfig

onnxruntime.disable_telemetry_events()
voice = PiperVoice.load(sys.argv[1])
sampleRate = voice.config.sample_rate
bank = 'voyage' if '--voyage' in sys.argv else 'prince'
script = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e',
    "import {voyageLines} from './game/dialogue.mjs'; console.log(JSON.stringify(Object.values(voyageLines)))"
    if bank == 'voyage' else
    "import {voiceScript} from './prince-lines.mjs'; console.log(JSON.stringify(voiceScript()))"
]))
pronunciations = {
    'PB and J': 'peanut butter and jelly', 'Town & trail': 'Town and Trail'
}


def record(text):
    """<summary>Encode one complete sentence with its own MP3 frames for independent decoding.</summary>"""
    for name, spoken in pronunciations.items():
        text = text.replace(name, spoken)
    samples = np.concatenate([chunk.audio_float_array for chunk in voice.synthesize(
        text, syn_config=SynthesisConfig(length_scale=1.07, noise_scale=.55, noise_w_scale=.33))])
    active = np.flatnonzero(abs(samples) > .006)
    samples = samples[max(0, active[0]-1200):active[-1]+2400]
    samples = np.pad(samples, (400, 1900))
    samples *= .88 / max(abs(samples))
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(56)
    encoder.set_in_sample_rate(sampleRate)
    encoder.set_channels(1)
    encoder.set_quality(2)
    return encoder.encode((samples*32767).astype('<i2').tobytes()) + encoder.flush()


# Keep the existing takes when expanding the cast. Omit --reuse to change voices.
reuse = '--reuse' in sys.argv[2:]
prior = json.loads(Path(f'game/{bank}.json').read_text(encoding='utf8')) if reuse else {}
audio = Path(f'game/{bank}.mp3').read_bytes() if reuse else b''
if reuse:
    wanted = set(script)
    script = [line for line in prior if line in wanted] + [line for line in script if line not in prior]
index = {}
data = bytearray()
for i, text in enumerate(script):
    start = len(data)
    if text in prior:
        first, last = prior[text]
        data.extend(audio[first:last])
    else:
        data.extend(record(text))
    index[text] = [start, len(data)]
    if i % 25 == 0:
        print(i, 'of', len(script), flush=True)
Path(f'game/{bank}.mp3').write_bytes(data)
Path(f'game/{bank}.json').write_text(json.dumps(index, ensure_ascii=False, separators=(',', ':')).replace('],', '],\n')+'\n', encoding='utf8')
print(len(index), 'sentences recorded')
