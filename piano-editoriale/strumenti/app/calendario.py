"""Calendario dell'app dai piani del repo. Uso (dalla radice): python3 piano-editoriale/strumenti/app/calendario.py . <cartella uscita>"""
import re,json,os,sys,glob,time,datetime as DT
root=sys.argv[1];out=sys.argv[2]
P=os.path.join(root,'piano-editoriale')
week='\n'.join(open(f).read() for f in sorted(glob.glob(os.path.join(P,'SETTIMANA-*.md'))))
rows={}
for l in week.splitlines():
    m=re.match(r'\|\s*([^|]+?)\s*\|\s*`(giorno-\d+)`\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|',l)
    if m: rows[m.group(2)]=dict(post=m.group(3),video=m.group(5),reel=m.group(6))
clean=lambda s:re.sub(r'\s+',' ',re.sub(r'\*\*|`','',s)).strip()
MESI={m:i+1 for i,m in enumerate('gennaio febbraio marzo aprile maggio giugno luglio agosto settembre ottobre novembre dicembre'.split())}
today=DT.date.today()
def year_for(mm,dd):
    c=[DT.date(y,mm,dd) for y in (today.year-1,today.year,today.year+1)]
    return min(c,key=lambda x:abs((x-today).days)).year
def human(w):
    b=os.path.basename(w)[:-4]
    b=re.sub(r'^(?:storia|post)(?:-\d+)?-?|-?(?:storia|post)(?:-\d+)?$','',b)
    t=b.replace('-',' ').strip()
    return (t[:1].upper()+t[1:]) if t else 'Grafica pronta'
def rel(p): return os.path.relpath(p,root).replace(os.sep,'/')
def find(d,name):
    for base in (os.path.join(P,d),P,root):
        f=os.path.join(base,name)
        if os.path.isfile(f): return rel(f)
NOCOPY={'Posizione','Domande','Sondaggio','Conto alla rovescia','Slider emoji','Aggiungi alla storia','Aggiungi opzione','Classico'}
def copies(*txt):
    r=[]
    for s in txt:
        for q in re.findall(r'«([^»]{2,80})»|`([^`]{2,80})`',s or ''):
            q=(q[0] or q[1]).strip()
            if q not in NOCOPY and not re.search(r'\.(jpg|png|mp4|mov)$',q) and q not in r: r.append(q)
    return r
def steps_for(t,hhmm):
    m=re.search(r'^\*\*'+re.escape(hhmm)+r' · ([^*]+)\*\*\n((?:- .*\n?)+)',t,re.M)
    return [x[2:] for x in m.group(2).strip().splitlines()] if m else []
def phone_video(label):
    m=re.search(r'\(([0-9a-f]{8})',label)
    if m:
        f=glob.glob(os.path.join(root,'foto-dal-telefono','*',m.group(1)+'*'))
        if f: return rel(f[0])
def reel_for(date):
    dd=int(date[8:])
    for f in sorted(glob.glob(os.path.join(root,'reel','settimana-*','video','reel-%02d-*.mp4'%dd))):
        a,b=map(int,re.search(r'settimana-(\d+)-(\d+)',f).groups())
        if a<=dd<=b: return rel(f)
days=[]
for d in sorted(x for x in os.listdir(P) if x.startswith('giorno-')):
    t=open(os.path.join(P,d,'PIANO.md')).read()
    h=re.search(r'^# Giorno \d+ · (\S+) (\d+) (\w+)(?: · (.+))?$',t,re.M)
    dd,mm=int(h.group(2)),MESI[h.group(3).lower()]
    date=DT.date(year_for(mm,dd),mm,dd).isoformat()
    items=[]
    pm=re.search(r'^## Il post \(verso le (\d{1,2}[:.]\d{2})\)',t,re.M)
    r=rows.get(d,{})
    if pm:
        ps=t[pm.end():].split('\n## ',1)[0]
        it={"t":pm.group(1).replace('.',':'),"type":"Post","what":re.sub(r'\s*\(\d{1,2}:\d{2}\)$','',clean(r.get('post','Post del giorno')))}
        names=re.findall(r'`([\w/.-]+\.jpg)`',ps)
        if '…' in ps and len(names)==2 and re.match(r'post-\d+\.jpg$',os.path.basename(names[0])):
            fs=sorted(glob.glob(os.path.join(P,d,'post-*.jpg')),key=lambda f:int(re.search(r'post-(\d+)',f).group(1)))
            files=[rel(f) for f in fs]
        else: files=[x for x in (find(d,n) for n in names) if x]
        it["files"]=files
        cm=re.search(r'\*\*Didascalia[^*\n]*\*\*[^\n]*\n+```[^\n]*\n(.*?)\n```',ps,re.S)
        if cm: it["cap"]=cm.group(1).strip()
        lm=re.search(r'\*\*Luogo:\*\*\s*(.+?)\.?\s*$',ps,re.M)
        if lm: it["loc"]=clean(lm.group(1))
        items.append(it)
    rs=re.search(r'^## Il reel di Ugo e Cornelio \(verso le (\d{1,2}[:.]\d{2})\)\n(.*?)(?=\n## |\Z)',t,re.M|re.S)
    rm=re.search(r'Reel di Ugo e Cornelio:\*\*[^*]*\*\*(\d{1,2}[:.]\d{2})\*\*',t)
    rt=rs.group(1) if rs else rm.group(1) if rm else (r.get('reel','').strip() if re.match(r'\d',r.get('reel','')) else None)
    if rt:
        it={"t":rt.replace('.',':'),"type":"Reel","what":"Reel di Ugo e Cornelio"}
        f=None
        if rs:
            body=rs.group(2)
            vm=re.search(r'`([^`]+\.(?:mp4|mov))`',body)
            if vm: f=find(d,vm.group(1)) or (None if '/' in vm.group(1) else next((rel(x) for x in glob.glob(os.path.join(root,'reel','**',vm.group(1)),recursive=True)),None))
            cm=re.search(r'\*\*Didascalia[^*\n]*\*\*[^\n]*\n+```[^\n]*\n(.*?)\n```',body,re.S)
            if cm: it["cap"]=cm.group(1).strip()
            lm=re.search(r'\*\*Luogo:\*\*\s*([^.\n]+)',body)
            if lm: it["loc"]=clean(lm.group(1))
            if vm and not f: it["phone"]=1
        f=f or reel_for(date)
        if f: it["files"]=[f]
        if rs: # la copertina sta accanto al video
            km=re.search(r'copertina: `([^`]+\.jpg)`',body)
            k=km and (find(d,km.group(1)) or find(d,km.group(1)[:-4]+'-copertina.jpg'))
            if k: it.setdefault("files",[]).append(k)
        items.append(it)
    sec=t.split('## Le storie',1)[1].split('\n## ',1)[0] if '## Le storie' in t else ''
    for l in sec.splitlines():
        m=re.match(r'\|\s*(\d{1,2}[:.]\d{2})\s*\|\s*([^|]+?)\s*\|(.*)',l)
        if not m: continue
        hhmm=m.group(1).replace('.',':'); raw=m.group(2)
        what=clean(raw); what=re.sub(r'\s*\([^)]*\)','',what) if len(what)>60 else what
        fm=re.match(r'^([\w/-]+\.jpg)\s*(.*)$',what)
        if fm: # `file.jpg` «Nome da mostrare» (note): vale il nome fra virgolette
            nm=re.match(r'«([^»]+)»',fm.group(2)); resto=re.sub(r'\s*\([^)]*\)','',fm.group(2)).strip()
            what=nm.group(1) if nm else (human(fm.group(1))+(' '+resto if resto else '')).strip()
        rest=[clean(x) for x in m.group(3).split('|') if clean(x)]
        how=rest[-1] if rest else ''
        it={"t":hhmm,"type":"Storia","what":what[:110],"how":how[:140]}
        files=[x for x in (find(d,n) for n in re.findall(r'`([\w/.-]+\.jpg)`',raw)) if x]
        steps=[]
        if how=='Vedi sotto':
            steps=steps_for(t,m.group(1))
            v=phone_video(raw)
            if v: files.append(v)
            elif re.search(r'video',raw,re.I): it["phone"]=1
        if files: it["files"]=files
        cp=copies(m.group(3),*steps)
        if steps: it["steps"]=[clean(x) for x in steps]
        if cp: it["copy"]=cp
        items.append(it)
    items.sort(key=lambda i:tuple(int(x) for x in i['t'].split(':')))
    for i,it in enumerate(items): it['k']=f"{date}-{i}"
    days.append({"date":date,"title":(h.group(4) or '').strip(),"folder":d,"items":items})
weeks={}
for d in days:
    dt=DT.date.fromisoformat(d['date']);mon=(dt-DT.timedelta(days=dt.weekday())).isoformat()
    weeks.setdefault(mon,[]).append(d)
docs=[{"id":"ig-week-"+m,"kind":"igweek","from":m,"repo":"cristianalviti25-sys/instagram-dant-s","days":ds,"at":int(time.time()*1000)} for m,ds in sorted(weeks.items())]
os.makedirs(out,exist_ok=True)
for x in docs: json.dump(x,open(os.path.join(out,x['id']+'.json'),'w'),ensure_ascii=False)
print([(x['id'],[(d['date'],len(d['items'])) for d in x['days']]) for x in docs])
