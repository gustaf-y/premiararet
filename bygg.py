import base64,hashlib,json,re
# Sätter ihop index.html av bas.html, stil.css, spel.js och filmer.txt
rader=[l.split('|') for l in open('filmer.txt').read().split('\n') if l and l[0]!='#']
for r in rader:
    assert len(r)>=8 and r[0] and r[1].isdigit() and r[2] and r[3] and all(re.fullmatch(r'[\w-]{11}(@\d+-\d+)?',k) for k in r[6].split()),r
assert len({r[0] for r in rader})==len(rader),'samma titel två gånger'
js=open('spel.js').read();a,b='/*FILMER*/','/*SLUT*/';assert js.count(a)==1 and js.count(b)==1
js=js[:js.index(a)]+json.dumps(rader,ensure_ascii=False).replace('], [','],\n[').replace('</','<\\/')+js[js.index(b)+len(b):]
assert js.count('%VER%')==1;js=js.replace('%VER%',hashlib.sha1((js+open('stil.css').read()).encode()).hexdigest()[:8])
typ="@font-face{font-family:'Libre Franklin';font-weight:100 900;font-display:swap;src:url(data:font/woff2;base64,"+base64.b64encode(open('typsnitt/libre-franklin.woff2','rb').read()).decode()+") format('woff2')}\n"
h=open('bas.html').read().replace('/*TYPSNITT*/',typ).replace('/*STIL*/',open('stil.css').read()).replace('/*SPEL*/',js)
open('index.html','w').write(h);print(len(rader),'filmer,',sum(bool(r[6]) for r in rader),'med klipp')
