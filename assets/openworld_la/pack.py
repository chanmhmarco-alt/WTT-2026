"""Run in assets/openworld_la. Rebuild byte-exact transport copies, keeping source GLBs."""
from pathlib import Path
from collections import Counter
import gzip, hashlib, json, struct

def digest(b):
    return hashlib.sha256(b).hexdigest()

def images(b):
    n = struct.unpack_from('<I', b, 12)[0]
    meta = json.loads(b[20:20+n])
    for image in meta.get('images', []):
        if 'bufferView' in image:
            view = meta['bufferViews'][image['bufferView']]
            start = 28 + n + view.get('byteOffset', 0)
            yield start, b[start:start+view['byteLength']]

files = sorted(Path('models').glob('skyscraper_*.glb'))
freq = Counter(digest(im) for f in files for _, im in images(f.read_bytes()))
out = Path('packed')
out.mkdir(exist_ok=True)
manifest = {}
total = 0
used = set()
def save(b):
    name = digest(b) + '.bin'
    (out / name).write_bytes(b)
    used.add(name)
    return name

for f in files:
    data = f.read_bytes()
    total += len(data)
    pieces, shared, cursor = [], [], 0
    for start, im in sorted(images(data)):
        if freq[digest(im)] > 1 and len(im) >= 65536 and start >= cursor:
            pieces.append(data[cursor:start])
            shared.append([start, save(im)])
            cursor = start + len(im)
    pieces.append(data[cursor:])
    packed = gzip.compress(b''.join(pieces), compresslevel=6, mtime=0)
    check = gzip.decompress(packed)
    for offset, name in shared:
        check = check[:offset] + (out / name).read_bytes() + check[offset:]
    assert check == data, f
    manifest[f.name] = dict(file=save(packed), images=shared, sha=digest(data), size=len(data))
assert manifest
js = Path('la_openworld.js')
source = js.read_text()
line = next(x for x in source.splitlines() if x.startswith('  const MODEL_PACKS = '))
js.write_text(source.replace(line, '  const MODEL_PACKS = ' + json.dumps(manifest, sort_keys=True) + ';'))
print(total, 'bytes ->', sum((out / f).stat().st_size for f in used), 'bytes')
