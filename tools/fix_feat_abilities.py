"""Fight Club 5e splits feats like Observant into one entry per ability ("Observant (Intelligence)").
The earlier import kept only the first, so the text named one ability. This restores the full choice and
stores it as FT[id].ab, e.g. ['int','wis']."""
import json, re, glob, sys
import xml.etree.ElementTree as ET
FC, SRC = sys.argv[1], sys.argv[2]
AB = {'Strength':'str','Dexterity':'dex','Constitution':'con','Intelligence':'int','Wisdom':'wis','Charisma':'cha'}
ORDER = ['Strength','Dexterity','Constitution','Intelligence','Wisdom','Charisma']
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
def join(xs): return xs[0] if len(xs)==1 else (' or '.join(xs) if len(xs)==2 else ', '.join(xs[:-1])+', or '+xs[-1])
rep = {}
for y, root in (('2014','Sources/DND_5e/WizardsOfTheCoast'),('2024','Sources/DND_5.5e/WizardsOfTheCoast_5.5e')):
    var = {}
    for f in glob.glob(f'{FC}/{root}/**/*.xml', recursive=True):
        if 'Deprecated' in f or 'Backup' in f: continue
        try: r = ET.parse(f).getroot()
        except Exception: continue
        for ft in r.iter('feat'):
            n = (ft.findtext('name') or '').replace('[5.5e]','').strip()
            m = re.match(r'^(.*?) \((Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma)\)$', n)
            if m: var.setdefault(slug(m.group(1)), set()).add(m.group(2))
    path = f'{SRC}/data/srd{y}.json'; D = json.load(open(path)); FT = D['FT']; fixed = []
    for k, v in FT.items():
        abil = var.get(k)
        if not abil or len(abil) < 2: continue
        names = [a for a in ORDER if a in abil]; d = v['d']
        if len(names) == 6 or k == 'resilient':
            d2 = re.sub(r'Increase your (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) score by 1', 'Increase the chosen ability score by 1', d)
            d2 = re.sub(r'saving throw proficiency with (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma)', 'saving throw proficiency with the chosen ability', d2)
        else:
            d2 = re.sub(r'Increase your (Strength|Dexterity|Constitution|Intelligence|Wisdom|Charisma) score by 1', 'Increase your '+join(names)+' score by 1', d)
        v['d'] = d2; v['ab'] = [AB[a] for a in names]; fixed.append(k)
    json.dump(D, open(path,'w'), separators=(',',':'), ensure_ascii=False)
    rep[y] = fixed
print(json.dumps({k:(len(v),v) for k,v in rep.items()})[:1500])
