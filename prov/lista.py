# Klippen i filmlistan: rätt form, inga dubbletter och reklamfria filmer räcker till de vanliga urvalen
import re
ids=[];fri=0
for l in open('filmer.txt').read().split('\n'):
    if not l or l[0]=='#':continue
    k=l.split('|')[6].split()
    assert all(re.fullmatch(r'[\w-]{11}!?',v) for v in k),l
    ids+=[v[:11] for v in k];fri+=any(len(v)==11 for v in k)
assert len(ids)==len(set(ids)) and fri>=120,(len(ids),fri);print('LISTAN OK,',fri,'filmer med reklamfritt klipp')
