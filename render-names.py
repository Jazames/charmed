"""<summary>Generate the American voice for name cards with Kokoro and explicit pronunciations.</summary>"""

import json
from pathlib import Path
import subprocess
import sys

import lameenc
import numpy as np
import onnxruntime as ort
from piper_tts.phonemize_espeak import EspeakPhonemizer

ort.disable_telemetry_events()
folder = Path(sys.argv[1])
vocab = json.loads((folder / 'tokenizer.json').read_text(encoding='utf8'))['model']['vocab']
voice = np.fromfile(folder / 'voices/af_heart.bin', dtype=np.float32).reshape(-1, 256)
options = ort.SessionOptions()
options.intra_op_num_threads = 3
session = ort.InferenceSession(str(folder / 'onnx/model_quantized.onnx'), sess_options=options, providers=['CPUExecutionProvider'])
speech = EspeakPhonemizer()
sampleRate = 24000
script = json.loads(subprocess.check_output([
    'node', '--input-type=module', '-e', """
import {petNames} from './game/pictures.mjs'
import {princes} from './game/town.mjs'
import {guestNames} from './game/ball.mjs'
import {animals,word} from './game/rules.mjs'
import {readings} from './game/pronunciation.mjs'
import {warning,demand,protest} from './game/campaign.mjs'
const names=[...new Set([...petNames,...princes.map(p=>p.name),...guestNames,...animals.map(a=>word(a.label))])]
console.log(JSON.stringify({names,readings,story:[warning,demand,protest]}))
"""
]))


def phonemes(name):
    """<summary>Translate an explicit reading or US English transcription to Kokoro tokens.</summary>"""
    reading = script['readings'].get(name)
    phones = reading[0] if reading else ''.join(speech.phonemize('en-us', name)[0])
    for source, token in [('əʊ','O'), ('oʊ','O'), ('eɪ','A'), ('aɪ','I'), ('aʊ','W'), ('ɔɪ','Y'),
                          ('tʃ','ʧ'), ('dʒ','ʤ'), ('ɜː','ɜɹ'), ('ɐ','ə'), ('ɚ','əɹ'), ('ː',''),
                          ('̩',''), ('ᵻ','ɪ'), ('ʲ','')]:
        phones = phones.replace(source, token)
    return phones


softEndings = set('Mei Sora Kai Aya Koa Jaya Rowan Echo Cow Lion Rhino Zuri Davi'.split())


def record(name):
    """<summary>Encode a whole name as one independently playable clip, retaining quiet consonants.</summary>"""
    # A carrier phrase gives short words natural stress. Keep only the name between the pauses.
    text = 'hˈiɹ wɪ ɡˈO... ' + phonemes(name) + '... nˈɛkst wˌʌn.'
    ids = np.array([[0] + [vocab[ch] for ch in text] + [0]], np.int64)
    style = voice[55:56] if name in softEndings else voice[27:28]
    samples = session.run(None, dict(input_ids=ids, style=style, speed=np.array([1], np.float32)))[0][0]
    frames = samples[:samples.size//240*240].reshape(-1, 240)
    energy = np.mean(frames**2, axis=1)
    quiet = np.convolve(energy, np.ones(4)/4, mode='same')
    start = 94 + np.argmin(quiet[94:111])
    end = len(quiet)-112 + np.argmin(quiet[-112:-103])
    if max(quiet[start], quiet[end]) > .005**2:
        print('Check pauses:', name, start, len(quiet)-end, flush=True)
    samples = samples[start*240:end*240]
    # Keep the final voiced vowel or nasal and fade before any trailing breath on these takes.
    if name in softEndings:
        frames = samples[:samples.size//120*120].reshape(-1, 120)
        low = np.abs(np.fft.rfft(frames, axis=1)[:, 1:6]).max(axis=1)
        end = (np.flatnonzero(low > low.max()*.04)[-1]+1)*120
        samples = samples[:end+240]
        samples[-360:] *= np.linspace(1, 0, 360)
    active = np.flatnonzero(abs(samples) > .003)
    samples = samples[max(0, active[0]-700):active[-1]+2100]
    samples = np.pad(samples, (250, 900))
    samples *= .87 / max(abs(samples))
    encoder = lameenc.Encoder()
    encoder.set_bit_rate(64)
    encoder.set_in_sample_rate(sampleRate)
    encoder.set_channels(1)
    encoder.set_quality(2)
    return encoder.encode((samples * 32767).astype('<i2').tobytes()) + encoder.flush()


# Retain the original spoken story beats. Optional name arguments replace only the requested takes.
bank = Path('game/names.mp3')
manifest = bank.with_suffix('.json')
old = json.loads(manifest.read_text(encoding='utf8'))
prior = bank.read_bytes()
requested = set(sys.argv[2:])
if requested.difference(script['names']):
    raise ValueError('Unknown name in requested takes')
index = {}
audio = bytearray()
for name in script['names'] + script['story']:
    start = len(audio)
    if name in script['story'] or requested and name not in requested and name in old:
        a, b = old[name]
        audio.extend(prior[a:b])
    else:
        audio.extend(record(name))
    index[name] = [start, len(audio)]
    if len(index) % 50 == 0:
        print(len(index), 'clips', flush=True)
bank.write_bytes(audio)
manifest.write_text(json.dumps(index, ensure_ascii=False, separators=(',', ':')).replace('],', '],\n')+'\n', encoding='utf8')
print(len(index), 'clips recorded')
