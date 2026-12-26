# Klippen i filmlistan: rätt form, inga dubbletter och filmerna räcker till de vanliga urvalen
import re
ids=[];fri=0
for l in open('filmer.txt').read().split('\n'):
    if not l or l[0]=='#':continue
    k=l.split('|')[6].split()
    for v in k:
        m=re.fullmatch(r'([\w-]{11})(?:@(\d+)-(\d+))?',v);assert m,l
        if m[2]:assert 8<=int(m[2])<=60 and int(m[3])-int(m[2])>=20,l
    assert len(k)<=3,l;ids+=[v[:11] for v in k];fri+=bool(k)
assert len(ids)==len(set(ids)) and fri>=120,(len(ids),fri);print('LISTAN OK,',fri,'filmer med klipp')
