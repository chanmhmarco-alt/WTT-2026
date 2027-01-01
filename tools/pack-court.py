"""Build lossless court transport files. Run from the repository root with Python 3."""
import gzip, hashlib, json, struct, zlib
from pathlib import Path
from collections import defaultdict

sources=json.loads(Path('tools/court-sources.json').read_text(encoding='utf8'))
out=Path('assets/court')
out.mkdir(exist_ok=True)
groups=defaultdict(dict)
for key,path in sorted(sources.items()):
    group='la28' if 'arena_la28/' in path else 'arena' if 'arena/' in path else key
    groups[group][key]=Path(path).read_bytes()

def encode(data):
    assert data[:4]==b'glTF'
    n=struct.unpack_from('<I',data,12)[0]
    j=json.loads(data[20:20+n])
    spans=[]
    encoded=bytearray(data)
    for i,view in enumerate(j['bufferViews']):
        a=next((a for a in j['accessors'] if a.get('bufferView')==i),None)
        if not a or view['byteLength']<256: continue
        start=28+n+view.get('byteOffset',0)
        length=view['byteLength']
        if not a['count'] or length%a['count']: continue
        width=length//a['count']
        if width>64: continue
        raw=data[start:start+length]
        planar=b''.join(raw[k::width] for k in range(width))
        delta=bytes((x-y)&255 for x,y in zip(planar,b'\0'+planar))
        options=[raw,planar,delta]
        mode=min(range(3),key=lambda k:len(zlib.compress(options[k],6)))
        if mode:
            encoded[start:start+length]=options[mode]
            spans.append([start,length,width,mode])
    return encoded,spans

manifest={}
for group,items in groups.items():
    data=bytearray()
    entries={}
    for key,raw in items.items():
        body,spans=encode(raw)
        entries[key]=[len(data),len(raw),spans]
        data.extend(body)
    packed=gzip.compress(bytes(data),compresslevel=9,mtime=0)
    digest=hashlib.sha256(packed).hexdigest()
    (out/(digest+'.bin')).write_bytes(packed)
    original=b''.join(items.values())
    manifest[group]=[digest,hashlib.sha256(original).hexdigest(),entries]
    print(group,len(original),len(packed))

# Only replace the embedded manifest. Leave all original GLBs available for fallback.
index=Path('index.html')
html=index.read_bytes()
marker=b'  const groups = '
assert html.count(marker)==1
start=html.index(marker)+len(marker)
end=html.index(b';',start)
index.write_bytes(html[:start]+json.dumps(manifest,separators=(',',':')).encode()+html[end:])
