"""Generate contact facts from Roman (1987), B1875 data; no star figures."""
from pathlib import Path
from collections import deque, defaultdict
from decimal import Decimal as D
import hashlib, json, sys
src=Path(sys.argv[1]); raw=src.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="17407174f8d1e2771e4e693bc007d542b69ae0b604cec311774c7e91e146f196"
r=[(D(a),D(b),D(d),c.upper()) for a,b,d,c in (l.split() for l in raw.decode().splitlines() if l.strip() and not l.startswith('#'))]
xs=sorted({x for a,b,d,c in r for x in (a,b)}); ys=sorted({d for a,b,d,c in r}|{D(-90),D(90)})
m,n=len(ys)-1,len(xs)-1
cells={(i,j):next(c for a,b,d,c in r if a<=(xs[j]+xs[j+1])/2<b and d<=(ys[i]+ys[i+1])/2) for i in range(m) for j in range(n)}
def neighbors(i,j):
    yield i,(j+1)%n; yield i,(j-1)%n
    if i: yield i-1,j
    if i+1<m: yield i+1,j
components=defaultdict(list); seen=set()
for p in cells:
    if p in seen:continue
    label=cells[p]; q=deque([p]); seen.add(p); region=[]
    while q:
        t=q.popleft();region.append(t)
        for u in neighbors(*t):
            if cells[u]==label and u not in seen:seen.add(u); q.append(u)
    components[label].append(region)
assert len(components)==88 and sum(map(len,components.values()))==89
ports={}
for label,groups in components.items():
    for region in groups:
        p=label
        if label=='SER':
            nbrs={cells[u] for t in region for u in neighbors(*t)}
            p='SER1' if 'LIB' in nbrs else 'SER2'
        for t in region:ports[t]=p
edges=sorted({tuple(sorted((ports[t],ports[u]))) for t in ports for u in neighbors(*t) if ports[t]!=ports[u]})
assert len(edges)==256
output={'schema':'aes.roman-boundary-ports/1','frame':'B1875','source_sha256':hashlib.sha256(raw).hexdigest(),'source':'Roman 1987, CDS VI/42; Astropy pinned transcription 859c5de8489f6e115d2672aff21be24dacd377b3','edges':edges}
print(json.dumps(output,separators=(',',':')))
