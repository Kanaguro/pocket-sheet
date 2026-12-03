"""Fills short info for gear that has no SRD prose. 2014: container capacities (PHB/SRD 5.1 Container Capacity table,
checked against two sources), ammunition and plain one-line summaries. 2024: tool Ability/Utilize/Craft data from SRD 5.2.1."""
import json, re, sys
DB, SRC = sys.argv[1], sys.argv[2]
CAP = {'Backpack':'Holds 1 cubic foot or 30 pounds of gear. You can also strap items, such as a bedroll or a coil of rope, to the outside.',
 'Barrel':'Holds 40 gallons of liquid or 4 cubic feet of solids.','Basket':'Holds 2 cubic feet or 40 pounds of gear.','Bottle, glass':'Holds 1½ pints of liquid.',
 'Bucket':'Holds 3 gallons of liquid or ½ cubic foot of solids.','Chest':'Holds 12 cubic feet or 300 pounds of gear.','Flask or tankard':'Holds 1 pint of liquid.',
 'Jug or pitcher':'Holds 1 gallon of liquid.','Pot, iron':'Holds 1 gallon of liquid.','Sack':'Holds 1 cubic foot or 30 pounds of gear.','Vial':'Holds 4 ounces of liquid.',
 'Waterskin':'Holds 4 pints of liquid.'}
PLAIN = {'Abacus':'A counting frame for doing sums.','Bedroll':'A padded roll to sleep on while camping.','Bell':'A small bell. Often hung on a string as a simple alarm.',
 'Blanket':'A wool blanket for warmth.','Chalk (1 piece)':'For marking walls, floors or a trail.','Clothes, common':'Everyday working clothes.','Clothes, costume':'A costume for performing or disguise work.',
 'Clothes, fine':'Fancy clothes for nobles and formal events.',"Clothes, traveler's":'Sturdy clothes for life on the road.','Grappling hook':'A hook to tie to a rope for climbing or snagging things.',
 'Hammer':'A small hammer, for driving pitons or spikes.','Hammer, sledge':'A heavy two-handed hammer for breaking things.','Hourglass':'Measures a set amount of time.',
 'Ink (1 ounce bottle)':'Ink for writing with an ink pen.','Ink pen':'A wooden pen with a metal nib.','Ladder (10-foot)':'A 10-foot wooden ladder.','Mirror, steel':'A small polished steel mirror.',
 'Paper (one sheet)':'A sheet of paper.','Parchment (one sheet)':'A sheet of parchment.','Perfume (vial)':'A small vial of perfume.',"Pick, miner's":'A pick for digging through rock.',
 'Piton':'A metal spike driven into rock or wood to anchor a rope.','Pole (10-foot)':'A 10-foot wooden pole, handy for poking at things from a distance.','Robes':'Loose robes, as worn by priests and scholars.',
 'Sealing wax':'Wax for sealing letters, usually stamped with a signet ring.','Shovel':'For digging.','Signal whistle':'A loud whistle for signalling.','Signet ring':'A ring carved with a personal or family seal.',
 'Soap':'A bar of soap.','Spike, iron':'An iron spike for wedging doors or anchoring things.','Whetstone':'A stone for sharpening blades.'}
AMMO = {'Arrow':'Ammunition for a shortbow or longbow. Sold in bundles of 20.','Blowgun needle':'Ammunition for a blowgun. Sold in bundles of 50.','Crossbow bolt':'Ammunition for a crossbow. Sold in bundles of 20.',
 'Sling bullet':'Ammunition for a sling. Sold in bundles of 20.','Arrows':'Ammunition for a shortbow or longbow. Sold in bundles of 20 and stored in a Quiver.',
 'Bolts':'Ammunition for a crossbow. Sold in bundles of 20 and stored in a Case.','Bullets, Sling':'Ammunition for a sling. Sold in bundles of 20 and stored in a Pouch.',
 'Bullets, Firearm':'Ammunition for firearms. Sold in bundles of 10 and stored in a Pouch.','Needles':'Ammunition for a blowgun. Sold in bundles of 50 and stored in a Pouch.'}
def slug(s): return re.sub(r'[^a-z0-9]+','-',s.lower()).strip('-')
out = {}
for y in ('2014','2024'):
    path=f'{SRC}/data/srd{y}.json'; D=json.load(open(path)); E=D['E']
    eq={slug(e['name']):e for e in json.load(open(f'{DB}/src/{y}/en/5e-SRD-Equipment.json'))}
    n=0
    for k,v in E.items():
        if k.startswith('x-') or v.get('t'): continue
        nm=v['n']; s=eq.get(k) or eq.get(slug(nm)); t=''
        if nm in CAP: t=CAP[nm]
        elif nm in AMMO: t=AMMO[nm]
        elif nm in PLAIN: t=PLAIN[nm]
        if s and s.get('special'): t=' '.join(s['special'])
        if y=='2024' and s and s.get('ability'):
            bits=['Ability: '+s['ability']['name']+'.']
            for u in s.get('utilize',[]):
                bits.append('Utilize: '+u['name']+(' (DC %d)'%u['dc']['dc_value'] if u.get('dc') else '')+'.')
            if s.get('craft'): bits.append('Craft: '+', '.join(c['name'] for c in s['craft'])+'.')
            t=' '.join(bits)
        if y=='2024' and s and not t:
            cats=[c['name'] for c in s.get('equipment_categories',[])]
            if 'Arcane Foci' in cats: t='An Arcane Focus. A Sorcerer, Warlock or Wizard can use it as a Spellcasting Focus.'
            elif 'Druidic Foci' in cats: t='A Druidic Focus. A Druid or Ranger can use it as a Spellcasting Focus.'
            elif 'Holy Symbols' in cats: t='A Holy Symbol. A Cleric or Paladin can use it as a Spellcasting Focus.'
        if t: v['t']=t; n+=1
    json.dump(D,open(path,'w'),separators=(',',':'),ensure_ascii=False)
    out[y]=(n,[v['n'] for k,v in E.items() if not v.get('t') and not k.startswith('x-') and v['k']=='g'])
print(json.dumps(out))
