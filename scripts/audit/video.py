#!/usr/bin/env python3
"""Prepare a personal video for an audit hero: compress, poster, auto subtitles.

Usage:
  python3 scripts/audit/video.py <data.json> <source video> [--name alex-video] [--lang ru|uk|en] [--model small]

What it does:
  1. Speech to text with word timings (faster-whisper, model cached in /tmp/whisper;
     needs huggingface.co + its file servers allowed in the environment network).
  2. Trims silence at the start and end, scales to 720x1280 (vertical), H.264 + AAC, loudness -16 LUFS,
     faststart: about 3 MB for 25 s. Writes shots/<name>.mp4 and shots/<name>-poster.jpg next to data.json.
  3. Splits the words into short subtitle chunks (max 4 words / 24 chars, break after punctuation)
     and writes data.json "hero_video": {file, poster, lang, subs}. Raw words go to raw/<name>-words.json.
Then rebuild the page with build.py. Fix a misheard word by editing "subs" in data.json.
A shared video (one for all businesses) can live in public/audit/_a/video/ and be referenced
by absolute path in "file"/"poster"; copy its "subs" into each data.json.
"""
import argparse, json, os, subprocess, wave

import numpy as np


def run(cmd):
    subprocess.run(cmd, check=True)


def transcribe(src, lang, model, tmp):
    wav = os.path.join(tmp, 'a.wav')
    run(['ffmpeg', '-v', 'error', '-y', '-i', src, '-vn', '-ac', '1', '-ar', '16000', wav])
    w = wave.open(wav)
    audio = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768.0
    from faster_whisper import WhisperModel
    m = WhisperModel(model, device='cpu', compute_type='int8', download_root='/tmp/whisper')
    segs, info = m.transcribe(audio, language=lang, word_timestamps=True, vad_filter=True, beam_size=5)
    words = []
    for s in segs:
        for x in s.words:
            if x.word.strip():
                words.append({'w': x.word.strip(), 's': round(x.start, 2), 'e': round(x.end, 2)})
    return words, info.language


def chunks(words, max_words=4, max_chars=26):
    # glue split tokens like "кое" + "-что"
    ws = []
    for w in words:
        if ws and w['w'].startswith('-'):
            ws[-1] = {'w': ws[-1]['w'] + w['w'], 's': ws[-1]['s'], 'e': w['e']}
        else:
            ws.append(dict(w))
    out, cur = [], []
    for i, w in enumerate(ws):
        cur.append(w)
        text = ' '.join(x['w'] for x in cur)
        nxt = ws[i + 1]['w'] if i + 1 < len(ws) else ''
        end_punct = w['w'][-1] in '.,!?;:'
        if not nxt or len(cur) >= max_words or len(text + ' ' + nxt) > max_chars or (end_punct and len(cur) >= 2):
            out.append(cur)
            cur = []
    # no one-word chunks: glue them to a neighbour
    merged = []
    for c in out:
        if merged and (len(c) == 1 or len(merged[-1]) == 1) and len(' '.join(x['w'] for x in merged[-1] + c)) <= 32:
            merged[-1] = merged[-1] + c
        else:
            merged.append(c)
    subs = []
    for c in merged:
        ws_ = [[x['w'].rstrip(',.;:'), x['s'], x['e']] for x in c]
        subs.append({'s': c[0]['s'], 'e': c[-1]['e'], 'w': ws_})
    # keep each chunk on screen until the next one starts (no flicker in short pauses)
    for a, b in zip(subs, subs[1:]):
        if b['s'] - a['e'] < 0.6:
            a['e'] = b['s']
    return subs


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('data')
    ap.add_argument('src')
    ap.add_argument('--name', default='alex-video')
    ap.add_argument('--lang', default=None)
    ap.add_argument('--model', default='small')
    a = ap.parse_args()

    data_dir = os.path.dirname(os.path.abspath(a.data))
    shots, raw = os.path.join(data_dir, 'shots'), os.path.join(data_dir, 'raw')
    os.makedirs(shots, exist_ok=True)
    os.makedirs(raw, exist_ok=True)
    tmp = '/tmp/audit-video'
    os.makedirs(tmp, exist_ok=True)

    words, lang = transcribe(a.src, a.lang, a.model, tmp)
    if not words:
        raise SystemExit('no speech found')
    t0 = max(0.0, words[0]['s'] - 0.35)
    t1 = words[-1]['e'] + 0.6
    for w in words:
        w['s'] = round(w['s'] - t0, 2)
        w['e'] = round(w['e'] - t0, 2)
    json.dump(words, open(os.path.join(raw, f'{a.name}-words.json'), 'w'), ensure_ascii=False, indent=1)

    mp4 = os.path.join(shots, f'{a.name}.mp4')
    poster = os.path.join(shots, f'{a.name}-poster.jpg')
    run(['ffmpeg', '-v', 'error', '-y', '-ss', f'{t0:.2f}', '-to', f'{t1:.2f}', '-i', a.src,
         '-vf', 'scale=720:1280:force_original_aspect_ratio=increase,crop=720:1280,fps=30',
         '-c:v', 'libx264', '-preset', 'slow', '-crf', '26', '-profile:v', 'high', '-pix_fmt', 'yuv420p',
         '-c:a', 'aac', '-b:a', '96k', '-ac', '1', '-af', 'loudnorm=I=-16:TP=-1.5:LRA=11',
         '-movflags', '+faststart', mp4])
    run(['ffmpeg', '-v', 'error', '-y', '-ss', '0.6', '-i', mp4, '-frames:v', '1', '-q:v', '3', poster])

    d = json.load(open(a.data, encoding='utf-8'))
    d['hero_video'] = {'file': f'img/{a.name}.mp4', 'poster': f'img/{a.name}-poster.jpg',
                       'lang': lang, 'dur': round(t1 - t0, 2), 'subs': chunks(words)}
    json.dump(d, open(a.data, 'w', encoding='utf-8'), ensure_ascii=False, indent=2)
    size = os.path.getsize(mp4) / 1e6
    print(f'{mp4} {size:.1f} MB, {t1 - t0:.1f} s, lang {lang}, {len(d["hero_video"]["subs"])} subtitle chunks')
    print(' / '.join(' '.join(w[0] for w in c['w']) for c in d['hero_video']['subs']))


if __name__ == '__main__':
    main()
