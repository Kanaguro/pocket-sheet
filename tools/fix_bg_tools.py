"""Restore the tool and language choices on 2014 backgrounds (e.g. Criminal: one type of gaming set).
The open data dropped "choose one" tools and most language counts. Source: FightClub5eXML background text.
Usage: python3 tools/fix_bg_tools.py <FightClub5eXML clone> src"""
import re,glob,json,html,sys,os
fcdir,src=sys.argv[1],sys.argv[2]
fc={}
for f in glob.glob(os.path.join(fcdir,'Sources','DND_5e','**','*.xml'),recursive=True):
    s=open(f,encoding='utf-8',errors='ignore').read()
    if '<background>' not in s:continue
    for m in re.finditer(r'<background>(.*?)</background>',s,re.S):
        b=m.group(1);n=re.search(r'<name>(.*?)</name>',b)
        if not n:continue
        t=re.search(r'Tool Proficienc(?:y|ies):\s*([^\n<]+)',b);l=re.search(r'Languages?:\s*([^\n<]+)',b)
        fc.setdefault(html.unescape(n.group(1)).strip().lower(),(html.unescape(t.group(1)).strip() if t else None,html.unescape(l.group(1)).strip() if l else None))
def lang_n(s):
    if not s or re.match(r'(none|—|-)$',s,re.I):return 0
    if re.search(r'\btwo\b',s,re.I):return 2
    return 1
path=os.path.join(src,'data','srd2014.json');D=json.load(open(path));ch=[]
for b in D['backgrounds']:
    v=fc.get(b['name'].lower())
    if not v:continue
    tl,ll=v
    if tl and not re.match(r'(none|—|-)\.?$',tl,re.I):
        parts=[p.strip().rstrip('.') for p in re.split(r',\s*(?:and\s+)?|\s+and\s+(?=vehicles)',tl) if p.strip()]
        parts=[p for p in parts if not re.match(r'likely',p,re.I)]
        if [p.lower() for p in parts]!=[p.lower() for p in b['tools']]:ch.append((b['id'],'tools',b['tools'],parts));b['tools']=parts
    n=lang_n(ll)
    if n>b.get('lang',0):ch.append((b['id'],'lang',b.get('lang',0),n));b['lang']=n
json.dump(D,open(path,'w'),separators=(',',':'),ensure_ascii=False)
for c in ch:print(c)
print(len(ch),'changes')
