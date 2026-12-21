"""Leave one book out. Use only single numeric lexical annotations with a morphology code."""
from collections import Counter,defaultdict
from pathlib import Path
import re,json
books={}
forms=defaultdict(Counter)
tags=defaultdict(Counter)
for path in sorted((Path(__file__).parent/'data').glob('*.json')):
    if not re.fullmatch('[A-Za-z0-9]+',path.stem):continue
    tokens=books[path.stem]=Counter()
    for verse,words in json.loads(path.read_text())['rows']:
        for raw,lemma,morph in words:
            if not morph or not re.fullmatch('[0-9]+',lemma or ''):continue
            f=re.sub('[^א-ת]','',raw)
            if not f:continue
            tokens[f,morph,lemma]+=1
            forms[f][lemma]+=1
            tags[f,morph][lemma]+=1
assert len(books)==39
def adjust(tokens,sign):
    for (f,m,l),n in tokens.items():
        forms[f][l]+=sign*n
        tags[f,m][l]+=sign*n
def pick(c):
    return min(c,key=lambda l:(-c[l],l))
total=Counter()
for book,tokens in books.items():
    adjust(tokens,-1)
    out=Counter()
    for (f,m,l),n in tokens.items():
        out['eligible']+=n
        a=+forms[f]
        if not a:
            out['unseen']+=n
            continue
        if len(a)<2:continue
        out['ambiguous']+=n
        b=+tags[f,m]
        x=pick(a)
        y=pick(b or a)
        out['form']+=n*(x==l)
        out['grammar']+=n*(y==l)
        out['fixed']+=n*(x!=l==y)
        out['hurt']+=n*(x==l!=y)
        if len(b)==1 and sum(b.values())>=5:
            out['habit']+=n
            out['habit_error']+=n*(y!=l)
            if y!=l:print('MISS',book,f,m,y,l,n,sum(b.values()))
    adjust(tokens,1)
    total.update(out)
    print(book,dict(out))
print(total)
