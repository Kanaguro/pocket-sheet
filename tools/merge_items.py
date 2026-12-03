"""Adds SRD gear descriptions, weapon property rules and SRD magic items to src/data/srd2014.json and srd2024.json.
Source: 5e-bits/5e-database (MIT), which packages SRD 5.1 and SRD 5.2.1 (CC BY 4.0) text."""
import json, re, sys
DB = sys.argv[1]; SRC = sys.argv[2]
SCROLL = [('cantrip','Cantrip','Common',13,5),('1','1st','Common',13,5),('2','2nd','Uncommon',13,5),('3','3rd','Uncommon',15,7),('4','4th','Rare',15,7),
          ('5','5th','Rare',17,9),('6','6th','Very rare',17,9),('7','7th','Very rare',18,10),('8','8th','Very rare',18,10),('9','9th','Legendary',19,11)]
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
def clean(t): return re.sub(r'[ \t]+',' ',t).strip()
report = {}
for y, srdname in (('2014','SRD 5.1'),('2024','SRD 5.2.1')):
    path = f'{SRC}/data/srd{y}.json'; D = json.load(open(path)); E = D['E']
    eq = json.load(open(f'{DB}/src/{y}/en/5e-SRD-Equipment.json'))
    mi = json.load(open(f'{DB}/src/{y}/en/5e-SRD-Magic-Items.json'))
    wp = json.load(open(f'{DB}/src/{y}/en/5e-SRD-Weapon-Properties.json'))
    added_t = 0
    byname = {slug(e['name']): e for e in eq}
    for k, v in E.items():
        if k.startswith('x-'):
            v.setdefault('src', 'Background gear'); continue
        v['src'] = srdname
        src = byname.get(k) or byname.get(slug(v['n']))
        if not src: continue
        if not v.get('t'):
            t = src.get('desc') if y == '2014' else src.get('description')
            if isinstance(t, list): t = '\n'.join(clean(x) for x in t if x.strip())
            if t and t.strip(): v['t'] = clean(t) if '\n' not in t else t.strip(); added_t += 1
    # weapon property rules (shown in item info)
    D['WP'] = {p['name']: clean(' '.join(p['desc']) if isinstance(p.get('desc'), list) else (p.get('desc') or p.get('description') or '')) for p in wp}
    if y == '2024':
        wm = json.load(open(f'{DB}/src/{y}/en/5e-SRD-Weapon-Mastery-Properties.json'))
        D['WM'] = {p['name']: clean(p['description'] if isinstance(p.get('description'), str) else ' '.join(p.get('desc', []))) for p in wm}
    # magic items
    names = {slug(v['n']) for v in E.values()}
    n_mi = 0
    for m in mi:
        if m['index'] == 'spell-scroll' or m['index'].startswith('spell-scroll-'): continue
        if y == '2014':
            first = m['desc'][0]; body = '\n'.join(clean(x) for x in m['desc'][1:] if x.strip())
            mt = first.split(',')[0].strip(); att = re.search(r'\(requires attunement([^)]*)\)', first)
            at = ('Requires attunement' + att.group(1)) if att else ''
        else:
            parts = [p for p in re.split(r'\s{2}\n', m['desc']) if p.strip()]
            first = parts[0]; body = '\n'.join(clean(p) for p in parts[1:])
            mt = m['equipment_category']['name'].rstrip('s') if m['equipment_category']['name'] != 'Wondrous Items' else 'Wondrous Item'
            att = re.search(r'\(Requires Attunement([^)]*)\)', first, re.I)
            at = ('Requires attunement' + att.group(1)) if att else ('Requires attunement' if m.get('attunement') else '')
            first_clean = clean(re.sub(r'\(Requires Attunement[^)]*\)', '', first, flags=re.I))
            if first_clean and first_clean.lower() not in (mt.lower(), 'wondrous item'): body = first_clean + '\n' + body
        if y == '2014' and m.get('variant') is False and m.get('variants'):
            pass  # keep the parent entry too: it carries the shared rules
        key = 'mi-' + m['index']
        if slug(m['name']) in names and not m['name'].lower().startswith(('armor','weapon','ammunition')):
            # same item already in the gear list (e.g. Potion of Healing in 2024): enrich it instead of duplicating
            for v in E.values():
                if slug(v['n']) == slug(m['name']):
                    v.setdefault('r', m['rarity']['name']); v.setdefault('mt', mt)
                    if at: v.setdefault('at', at)
                    if not v.get('t'): v['t'] = body
            continue
        E[key] = {'n': m['name'], 'w': 0, 'c': '', 'k': 'm', 'r': m['rarity']['name'], 'mt': mt, 'at': at, 't': body,
                  'g': ['magic-item', slug(mt)], 'src': srdname}
        n_mi += 1
    # spell scrolls at every level, built from the official table
    base = next(m for m in mi if m['index'] == 'spell-scroll')
    if y == '2014':
        rules = [clean(x).replace('If the casting is uninterrupted, the scroll is not lost.', 'If the casting is interrupted, the scroll is not lost.') for x in base['desc'][1:4]]  # source typo fixed to match SRD 5.1
        copy = 'A wizard spell on a spell scroll can be copied just as spells in spellbooks can be copied. When a spell is copied from a spell scroll, the copier must succeed on an Intelligence (Arcana) check with a DC equal to 10 + the spell\'s level. If the check succeeds, the spell is successfully copied. Whether the check succeeds or fails, the spell scroll is destroyed.'
    else:
        parts = [p for p in re.split(r'\s{2}\n', base['desc']) if p.strip()]
        rules = [clean(parts[1]), clean(parts[2].replace('plusthe', 'plus the'))]
        copy = clean(parts[4].replace('spellbook.When', 'spellbook. When'))
    for lv, lab, rar, dc, atk in SCROLL:
        key = 'mi-spell-scroll-' + lv
        nm = ('Spell Scroll (Cantrip)' if lv == 'cantrip' else ('Spell Scroll (%s Level)' % lab if y == '2014' else 'Spell Scroll (Level %s)' % lv))
        if y == '2024' and lv in ('cantrip', '1'):
            for gk in ('spell-scroll-cantrip', 'spell-scroll-level-1'):
                pass
        lvtxt = 'a cantrip' if lv == 'cantrip' else ('a %s-level spell' % lab if y == '2014' else 'a level %s spell' % lv)
        t = '\n'.join(rules) + '\nThis scroll holds %s. Its spell save DC is %d and its attack bonus is +%d.' % (lvtxt, dc, atk) + ('' if lv == 'cantrip' else '\n' + copy)
        E[key] = {'n': nm, 'w': 0, 'c': '', 'k': 'm', 'r': rar, 'mt': 'Scroll', 'at': '', 't': t, 'g': ['magic-item', 'scroll'], 'src': srdname}
    json.dump(D, open(path, 'w'), separators=(',', ':'), ensure_ascii=False)
    noT = sum(1 for k, v in E.items() if not v.get('t') and not k.startswith('x-') and v['k'] == 'g')
    report[y] = dict(added_text=added_t, magic=n_mi + len(SCROLL), gear_without_text=noT, total=len(E))
print(json.dumps(report))
