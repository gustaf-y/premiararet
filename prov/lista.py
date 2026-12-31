# Klippen i filmlistan: rätt form, inga dubbletter och filmerna räcker till de vanliga urvalen
import re
ids=[];yt=0;utan=0
for l in open('filmer.txt').read().split('\n'):
    if not l or l[0]=='#':continue
    r=l.split('|');k=r[6].split();y=[v for v in k if not v.startswith(('fri:','vimeo:'))];u=[v for v in k if v not in y]
    for v in y:
        m=re.fullmatch(r'([\w-]{11})(?:@(\d+)-(\d+))?',v);assert m,l
        if m[2]:assert 8<=int(m[2])<=60 and int(m[3])-int(m[2])>=20,l
    # klipp utan titel: 20 till 60 sekunder, formen kontrolleras i bygg.py
    for v in u:a,z=map(int,v.split('@')[1].split('-'));assert 20<=z-a<=60,l
    assert len(y)<=3 and len(u)<=1,l;ids+=[v[:11] for v in y]+[v.split('@')[0] for v in u];yt+=bool(y);utan+=bool(u)
assert len(ids)==len(set(ids)) and yt>=120 and utan>=60,(len(ids),yt,utan);print('LISTAN OK,',yt,'filmer med klipp från YouTube och',utan,'med klipp utan titel')
