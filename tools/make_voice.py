#!/usr/bin/env python3
"""Tạo gói thuyết minh: mỗi đoạn trong voice/phrases.json -> img/vo/<mã>.mp3 (giọng vi-VN-HoaiMyNeural).
Mã = FNV-1a 32 bit của đoạn (UTF-8), giống hàm fnv() trong core.js. Chạy trên GitHub Actions."""
import asyncio, json, os, subprocess, sys, tempfile
import edge_tts

VOICE, RATE, PITCH = 'vi-VN-HoaiMyNeural', '-8%', '+6Hz'
OUT = 'img/vo'

def fnv(s):
    h = 0x811c9dc5
    for b in s.encode('utf-8'):
        h ^= b; h = (h * 0x01000193) & 0xffffffff
    return f'{h:08x}'

async def make(text, path, sem):
    async with sem:
        for attempt in range(4):
            try:
                with tempfile.NamedTemporaryFile(suffix='.mp3', delete=False) as t:
                    tmp = t.name
                await edge_tts.Communicate(text, VOICE, rate=RATE, pitch=PITCH).save(tmp)
                # cắt khoảng lặng đầu/cuối, mono 40 kbps cho nhẹ
                p = await asyncio.create_subprocess_exec('ffmpeg', '-y', '-loglevel', 'error', '-i', tmp, '-af',
                    'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,apad=pad_dur=0.05',
                    '-ac', '1', '-b:a', '40k', path)
                await p.wait(); os.unlink(tmp)
                if p.returncode == 0 and os.path.getsize(path) > 500:
                    return True
            except Exception as e:
                print('retry', attempt, text, e, file=sys.stderr)
                await asyncio.sleep(2 + attempt * 3)
        print('FAILED', text, file=sys.stderr)
        return False

async def main():
    phrases = json.load(open('voice/phrases.json', encoding='utf-8'))
    os.makedirs(OUT, exist_ok=True)
    want = {fnv(p): p for p in phrases}
    for f in os.listdir(OUT):  # xoá đoạn không còn dùng
        if f.endswith('.mp3') and f[:-4] not in want:
            os.remove(os.path.join(OUT, f))
    todo = [(h, p) for h, p in want.items() if not os.path.exists(os.path.join(OUT, h + '.mp3'))]
    print(f'{len(want)} đoạn, cần tạo {len(todo)}')
    sem = asyncio.Semaphore(8)
    await asyncio.gather(*(make(p, os.path.join(OUT, h + '.mp3'), sem) for h, p in todo))
    have = sorted(h for h in want if os.path.exists(os.path.join(OUT, h + '.mp3')))
    with open('voice-index.js', 'w', encoding='utf-8') as f:
        f.write('/* Danh sách mã các đoạn thuyết minh đã thu sẵn (tự sinh bởi tools/make_voice.py, đừng sửa tay) */\n')
        f.write('window.VOICE_HASHES = ' + json.dumps(have) + ';\n')
    print(f'Đã có {len(have)}/{len(want)} đoạn')

asyncio.run(main())
