import hashlib, time

P = '/home/z/my-project/src/app/page.tsx'

def ukur(tanda):
    b = open(P, 'rb').read()
    lines = b.split(b'\n')
    rusak = [i + 1 for i, x in enumerate(lines) if b'const emuat' in x]
    benar = [i + 1 for i, x in enumerate(lines) if b'const [memuat, setMemuat] = useState(false)' in x]
    lain = [i + 1 for i, x in enumerate(lines) if b'setMemuat] = useState' in x]
    print(f'[{tanda}] md5={hashlib.md5(b).hexdigest()[:10]} size={len(b)} lines={len(lines)}')
    print(f'  baris_rusak={rusak} baris_benar={benar} semua_setMemuat={lain}')
    for n in lain:
        print(f'  L{n}: {repr(lines[n-1])}')

ukur('T1')
time.sleep(3)
ukur('T2')
