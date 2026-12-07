/* ---------- character builder (wizard) ---------- */
var WSTEPS=['Basics','Species','Class','Background','Guild','Scores','Choices','Gear','Spells','Review'];
function newW(){var pbv={},man={};ABILS.forEach(function(a){pbv[a]=8;man[a]=10});
  return{did:uid(),step:0,guild:'',gw:'',gpw:'',gs:'',gopt:'',ed:'2014',name:'',player:'',align:'',lvl:1,sp:'',ssub:'',aso:[],spk:[],spfeat:'',ksk:'',anc:'',tool:'',cls:'',sk:[],sub:'',bg:'',bgf:'',bp:[{t:'',v:''},{t:'',v:''}],cbg:'',cbs:[],bgmode:'21',bga:[],method:'std',pool:STD.slice(),asg:{},pb:pbv,man:man,asi:{},ch:{},eq:{},eqp:{},spc:{cn:[],sp:[],pr:[],x:[]},extra:'',rolled:true,rpool:null}}
function wSp(){var p=edSplit(W.sp);if(!p[1])return null;return srd(p[0]||W.ed).species.filter(function(x){return x.id===p[1]})[0]||null}
function spEd(){return edSplit(W.sp)[0]||W.ed}
function bgEd(){if(!W.bg||W.bg==='custom')return 'custom';return edSplit(W.bg)[0]||W.ed}
function asiFrom(){return spEd()==='2014'&&bgEd()!=='2024'?'sp':'bg'}
function wSub(sp){return sp?(sp.subs.filter(function(x){return x.id===W.ssub})[0]||null):null}

/* ---------- guilds and short descriptions (character builder) ---------- */
var GUILDS=[
 {id:'flame',name:'The Heavenly Flame',gp:200,items:[['Cold weather clothes',1],['4th grade Qi pill (150 exp)',1],['Potion of climbing',1]],
  gear:'200 gold, cold weather clothes, a 4th grade Qi pill (150 exp) and a potion of climbing.',
  ben:'Qi pills and Heavenly swords cost their base price instead of double.'},
 {id:'blue',name:'Grand Blue',gp:100,weapon:1,pw:1,items:[['Potion of watchful rest',1]],
  gear:'100 gold, one simple or martial weapon and a potion of watchful rest.',
  ben:'Proficiency with one weapon of your choice, and one Giant Seahorse (mount).'},
 {id:'hand',name:'The Unseen Hand',gp:50,weapon:1,items:[['dungeoneers-pack',1]],skill:1,
  gear:"A dungeoneer's pack, 50 gold and one simple or martial weapon.",
  ben:'You can make Persuasion checks with Pit Merchants, and you gain proficiency in Persuasion. If you are already proficient, choose another Charisma skill.'},
 {id:'deep',name:"Crack'n Deep",gp:40,weapon:1,items:[['Diving gear (for creatures no larger than Large)',1]],
  gear:'Diving gear for creatures no larger than Large, 40 gold and one simple or martial weapon.',
  ben:"Proficiency with water vehicles, connections in the merchant district, and a 50% discount on fishing gear (harpoons, bait, fishing rods, water vehicles).",prof:'Water vehicles'},
 {id:'arc',name:'Arcwrights',gp:50,weapon:1,items:[['Personal Glider',1]],opt:['Air Vehicles',"Navigator's Tools"],
  gear:'50 gold, one simple or martial weapon, a Personal Glider and Glider Training.',
  ben:'Free airship transportation to and from Aeralis. Proficiency with Air Vehicles or Navigator\u2019s Tools (your choice). The Arcwright Field Kit: basic exploration supplies from the guild at 50% of the base price. The Personal Glider can be used to travel around Aeralis or descend from the floating kingdom, but cannot be used to ascend.',
  extra:'Glider Training'}];
var BLURB={
 'Aarakocra':'Bird-folk of the high peaks who fly on feathered wings.','Aasimar':'Mortals touched by a celestial power, carrying a spark of divine radiance.','Autognome':'Small self-built constructs that think and tinker like gnomes.',
 'Boggart':'Mischievous goblin-kin of the fey wilds.','Bugbear':'Long-limbed goblinoids built for stealth and ambush.','Centaur':'Half-horse wanderers, swift and sturdy.','Changeling':'Shapeshifters who can alter their face and voice.',
 'Dhampir':'Half-vampire folk with supernatural agility and a hunger to match.','Dragonborn':'Proud, dragon-blooded humanoids with a breath weapon.','Dwarf':'Stout, tough mountain-folk known for resilience and craft.',
 'Elf':'Graceful, long-lived folk with keen senses and a bond to magic.','Faerie':'Fey folk with wings and innate magic.','Fairy':'Tiny fey with wings, magic and a love of mischief.','Firbolg':'Gentle giant-kin of the forests with subtle nature magic.',
 'Flamekin':'Fire-touched people with an ember in their blood.','Genasi':'Descendants of elemental forces: air, earth, fire or water.','Giff':'Hippo-headed soldiers who love firearms and military order.','Gith':'Planar warrior-people with psionic gifts.',
 'Gnome':'Small, curious inventors and illusionists with sharp minds.','Goblin':'Small, quick, opportunistic goblinoids who excel at slipping away.','Goliath':'Mountain-born giant-blooded people of great strength and endurance.','Grung':'Tiny poisonous frog-folk with a strict caste society.',
 'Hadozee':'Simian sailors who glide on skin membranes.','Half-Elf':'Folk between two worlds: adaptable and charismatic.','Half-Orc':'Strong and enduring, fierce when pushed.','Halfling':'Small, nimble and lucky.','Harengon':'Rabbit-folk who are quick and hard to surprise.',
 'Hexblood':'Mortals marked by a hag\u2019s pact, with fey magic in their blood.','Hobgoblin':'Disciplined goblinoid soldiers.','Human':'Versatile and ambitious, found everywhere.','Kalashtar':'Mortals bonded to a spirit from the plane of dreams.',
 'Kender':'Fearless, endlessly curious small folk.','Kenku':'Flightless raven-folk who speak in mimicked sounds.','Khoravar':'Descendants of elves who mixed with other peoples.','Kithkin':'Small, close-knit folk with quick wit and strong community.',
 'Kobold':'Small, crafty dragon-kin who fight best in packs.','Leonin':'Lion-folk with great pride and a powerful roar.','Lizardfolk':'Cold-blooded survivors with natural armor and a bite.','Locathah':'Fish-folk of the deep sea.',
 'Loxodon':'Elephant-headed folk: calm, wise and tough-skinned.','Lupin':'Wolf-like folk with sharp senses.','Minotaur':'Horned warriors with a brutal charge.','Orc':'Strong, enduring warriors driven by relentless energy.','Owlin':'Silent owl-folk who fly and see in the dark.',
 'Plasmoid':'Amorphous ooze-people who can reshape their bodies.','Reborn':'Souls returned to life in a body that is not their own.','Rimekin':'Frost-touched folk adapted to the cold.','Satyr':'Fey revelers, nimble and resistant to magic.',
 'Shifter':'Folk with lycanthropic blood who can briefly take on beastly features.','Simic Hybrid':'Experimental fusions of humanoid and animal traits.','Tabaxi':'Cat-folk who are curious, agile and fast.','Thri-kreen':'Insectoid desert nomads with extra limbs and a camouflaging carapace.',
 'Tiefling':'Descendants of a fiendish bloodline with fire resistance and innate magic.','Tortle':'Turtle-folk with a natural shell and a calm, wandering nature.','Triton':'Sea-dwelling guardians of the ocean depths.','Vedalken':'Blue-skinned, analytical folk who prize logic.',
 'Verdan':'Goblin-kin transformed by magic, with greater size and charisma.','Warforged':'Living constructs built for war, now finding their own purpose.','Yuan-ti':'Serpent-blooded folk with innate magic and venom resistance.',
 'Barbarian':'A fierce warrior who fights in a battle rage.','Bard':'A performer whose music and words work magic and inspire allies.','Cleric':'A priest who channels divine power to heal, protect and smite.','Druid':'A nature-bound caster who calls on primal magic and can shapeshift.',
 'Fighter':'A master of weapons and armor, reliable in any fight.','Monk':'A martial artist who channels ki for speed and unarmed strikes.','Paladin':'A holy knight bound by an oath, mixing heavy armor with divine magic.','Ranger':'A wilderness hunter and tracker with martial skill and nature magic.',
 'Rogue':'A stealthy expert in skills, precision strikes and slipping away.','Sorcerer':'A caster born with innate magic and flexible spell power.','Warlock':'A caster empowered by a pact with an otherworldly patron.','Wizard':'A scholar who studies spellbooks for the widest range of spells.','Artificer':'An inventor who infuses items with magic and casts through tools.'};
function blurb(n){return BLURB[String(n||'').replace(/\s*\(Legacy\)\s*$/,'')]||''}
function firstSent(t,max){var x=clean(t).replace(/\s+/g,' ').trim();if(!x)return '';var m=x.match(/^.*?[.!?](?=\s|$)/);var r=m?m[0]:x;if(r.length>(max||150)){r=r.slice(0,(max||150)-1).replace(/\s+\S*$/,'')+'\u2026'}return r}
function benList(items){items=items.filter(function(x){return x&&x[0]});return items.length?'<ul class="ben">'+items.map(function(x){return '<li><b>'+esc(x[0])+'</b>'+(x[1]?' '+esc(x[1]):'')+'</li>'}).join('')+'</ul>':''}
function wGuild(){for(var i=0;i<GUILDS.length;i++)if(GUILDS[i].id===W.guild)return GUILDS[i];return null}
function weaponOpts(){var E=srd(W.ed).E;return Object.keys(E).filter(function(id){return E[id].k==='w'}).map(function(id){return[id,E[id].n+(E[id].wc?' ('+E[id].wc+')':'')]}).sort(function(a,b){return a[1].localeCompare(b[1])})}
function guildHTML(){
  var h='<h4>Guild</h4><p class="hint">Required. Your guild adds gold and gear on top of your class and background equipment, plus a guild benefit.</p>'+csel('w','guild','Guild *',GUILDS.map(function(g){return[g.id,g.name]}),W.guild||'','Choose...'),G=wGuild();
  if(!G)return h;
  h+='<div class="card"><b>'+esc(G.name)+'</b><p class="hint" style="margin:0"><b>Start with:</b> '+esc(G.gear)+'</p><p class="hint" style="margin:0"><b>Guild benefits:</b> '+esc(G.ben)+'</p></div>';
  if(G.weapon)h+=csel('w','gw','Starting weapon (simple or martial)',weaponOpts(),W.gw||'');
  if(G.pw)h+=csel('w','gpw','Weapon proficiency (one weapon)',weaponOpts(),W.gpw||'');
  if(G.opt)h+=csel('w','gopt','Guild proficiency',G.opt.map(function(x){return[x,x]}),W.gopt||'');
  if(G.skill){var kn=proficientMap('w');
    if(!kn.Persuasion)h+='<p class="hint">You gain proficiency in Persuasion.</p>';
    else h+=csel('w','gs','Charisma skill (you are already proficient in Persuasion)',['Deception','Intimidation','Performance'].filter(function(x){return !kn[x]}).map(function(x){return[x,x]}),W.gs||'')}
  return h}
function guildIssues(is){var G=wGuild();if(!G){is.push('Choose your guild.');return}
  if(G.weapon&&!W.gw)is.push('Pick your guild starting weapon.');
  if(G.pw&&!W.gpw)is.push('Pick your guild weapon proficiency.');
  if(G.opt&&!W.gopt)is.push('Pick your guild proficiency.');
  if(G.skill){var kn=proficientMap('w');if(kn.Persuasion&&!W.gs)is.push('Pick a Charisma skill for the Unseen Hand bonus.')}}
function guildApply(c){var G=wGuild();if(!G)return;var E=srd(c.ed).E,lines=[];
  var wn=function(id){return E[id]?E[id].n:id};
  var txt='Starting gear: '+G.gear+(W.gw?' Weapon: '+wn(W.gw)+'.':'')+'\nGuild benefits: '+G.ben;
  if(G.extra)txt+='\n'+G.extra+'.';
  c.feats.push({n:'Guild: '+G.name,d:txt});c.adv={q:[],guild:G.name};
  if(G.pw&&W.gpw){c.wpro=(c.wpro||[]).concat([wn(W.gpw)]);lines.push('weapon proficiency: '+wn(W.gpw))}
  if(G.prof)lines.push('proficiency: '+G.prof);
  if(G.opt&&W.gopt)lines.push('proficiency: '+W.gopt);
  if(G.skill){var sk=c.skills.Persuasion?W.gs:'Persuasion';if(sk){c.skills[sk]=Math.max(1,N(c.skills[sk]));lines.push('skill: '+sk)}}
  if(lines.length)c.prof=(c.prof?c.prof+'\n':'')+'Guild ('+G.name+'): '+lines.join('; ')+'.'}
var BPT=[['skill','Skill'],['tool','Tool'],['vehicle','Vehicle'],['simple','Simple weapon'],['martial','Martial weapon'],['lang','Language']];
function bpInit(){if(!W.bp||W.bp.length!==2)W.bp=[{t:'',v:''},{t:'',v:''}];W.cbg=W.cbg||''}
function bpSk(){bpInit();return W.bp.filter(function(x){return x.t==='skill'&&x.v}).map(function(x){return x.v})}
function wSrdBg(){if(!W.bg||W.bg==='custom')return null;var p=edSplit(W.bg);return srd(p[0]||W.ed).backgrounds.filter(function(x){return x.id===p[1]})[0]||null}
var BG_GAME=['Dice set','Dragonchess set','Playing card set','Three-Dragon Ante set'],BG_INST=['Bagpipes','Drum','Dulcimer','Flute','Horn','Lute','Lyre','Pan flute','Shawm','Viol'],
  BG_ART=["Alchemist's supplies","Brewer's supplies","Calligrapher's supplies","Carpenter's tools","Cartographer's tools","Cobbler's tools","Cook's utensils","Glassblower's tools","Jeweler's tools","Leatherworker's tools","Mason's tools","Painter's supplies","Potter's tools","Smith's tools","Tinker's tools","Weaver's tools","Woodcarver's tools"];
function bgRules(){return DB.bgrules==='house'?'house':'book'}
function bgToolSlots(o){var out=[],cat=function(x){var l=x.toLowerCase();return /gaming/.test(l)?BG_GAME:/instrument/.test(l)?BG_INST:/artisan/.test(l)?BG_ART:null},cap=function(x){x=x.trim().replace(/^(one type of|one kind of|one|any one|choose one kind of|choose one)\s+/i,'');return x.charAt(0).toUpperCase()+x.slice(1)};
  ((o&&o.tools)||[]).forEach(function(t){var s=String(t),l=s.toLowerCase();
    if(/choose two from among/.test(l)){var op=["Thieves' tools"].concat(BG_GAME,BG_INST);out.push({lbl:'Tool (1 of 2)',opts:op},{lbl:'Tool (2 of 2)',opts:op});return}
    var subs=/\band\b/.test(l)&&s.split(/\s+and\s+/i).every(function(x){return cat(x)})?s.split(/\s+and\s+/i):[s];
    subs.forEach(function(p){var pl=p.toLowerCase();
      if(/\bor\b/.test(pl)){var op=[];p.split(/\s+or\s+/i).forEach(function(a){var c=cat(a);op=op.concat(c?c:[cap(a)])});out.push({lbl:p,opts:uniq(op)});return}
      var c=cat(p);if(c){out.push({lbl:p,opts:c});return}
      if(/house tool|special|likely something|of your choice/.test(pl)){out.push({lbl:p,free:1});return}
      out.push({fixed:p})})});return out}
function bgFeatOf(o,y){if(!o)return null;if(o.feat)return o.feat;var t=String(o.ft?o.ft[1]:''),FT=srd(y).FT,m=t.match(/You gain the ([A-Z][^.]*?) feat\b([^.]*)/);if(!m)return null;
  var names=m[1].split(/,\s*(?:or\s+)?|\s+or\s+/).map(function(x){return x.trim()}).filter(Boolean),must=(m[2].match(/must choose (\w+)/i)||[])[1]||'';
  var find=function(n){var want=n.toLowerCase()+(must&&/initiate/i.test(n)&&FT[n.toLowerCase().replace(/\s+/g,'-')+'-'+must.toLowerCase()]?' ('+must.toLowerCase()+')':'');var k=Object.keys(FT).filter(function(id){return String(FT[id].n).toLowerCase()===want})[0];
    if(!k)k=Object.keys(FT).filter(function(id){return String(FT[id].n).toLowerCase()===n.toLowerCase()})[0];
    return k?[k]:Object.keys(FT).filter(function(id){return String(FT[id].n).toLowerCase().indexOf(n.toLowerCase()+' (')===0})};
  var ids=[];names.forEach(function(n){find(n).forEach(function(k){if(ids.indexOf(k)<0)ids.push(k)})});if(!ids.length)return null;
  if(ids.length>1){var pk=W.bgfc&&ids.indexOf(W.bgfc)>=0?W.bgfc:'';return{choose:ids,id:pk,n:pk?FT[pk].n:'',note:must}}
  return{id:ids[0],n:FT[ids[0]].n,note:must&&!/\(/.test(FT[ids[0]].n)?must:''}}
function bgTaken(){return W.sk.concat(W.spk,W.ksk?[W.ksk]:[])}
function bgBookSkills(o){var base=o.skc?(W.bgsk||[]).filter(function(s){return o.sk.indexOf(s)>=0}).slice(0,o.skc):o.sk.slice(),tk=bgTaken();W.bgrep=W.bgrep||{};
  return base.map(function(s){return tk.indexOf(s)>=0?(W.bgrep[s]||''):s}).filter(Boolean)}
function wBg(){bpInit();if(!W.bg)return null;var o=wSrdBg();
  if(!o)return{id:'custom',name:W.cbg||'Background',sk:bpSk(),tools:[],ab:ABILS.slice(),custom:1,house:1,eq:[],eqf:[],srd:null};
  var r={};Object.keys(o).forEach(function(k){r[k]=o[k]});r.srd=o;
  if(bgRules()==='house'){r.sk=bpSk();r.tools=[];r.lang=0;r.house=1;return r}
  W.bgt=W.bgt||{};var bf0=bgFeatOf(o,edSplit(W.bg)[0]||W.ed);if(bf0&&!o.feat)r.feat=bf0.id?bf0:null;r.sk=bgBookSkills(o);r.tools=bgToolSlots(o).map(function(sl,i){return sl.fixed||String(W.bgt[i]||'').trim()}).filter(Boolean);r.lang=N(o.lang);r.house=0;return r}
function bpWeapons(cat){var E=srd(W.ed).E;return Object.keys(E).filter(function(id){return E[id].k==='w'&&E[id].wc===cat}).map(function(id){return E[id].n}).sort()}
function bx0(){return bpExtra()}
function bpExtra(){bpInit();var o={tools:[],veh:[],wpn:[],lang:[]};if(W.bg&&W.bg!=='custom'&&bgRules()==='book')return o;W.bp.forEach(function(x){if(!x.v)return;var v=String(x.v).trim();if(x.t==='tool')o.tools.push(v);else if(x.t==='vehicle')o.veh.push(v);else if(x.t==='simple'||x.t==='martial')o.wpn.push(v);else if(x.t==='lang')o.lang.push(v)});return o}
function wTraits(){var sp=wSp(),sb=wSub(sp);return sp?sp.tr.concat(sb?sb.tr:[]):[]}
function wSpecSkillCount(sp){if(!sp)return 0;if(spEd()==='2014')return sp.skillPick||0;return sp.tr.indexOf('skillful')>=0?1:0}
function wBase(){var r={},ok=true,msg='';
  if(W.method==='pb'){var tot=0;ABILS.forEach(function(a){r[a]=W.pb[a];tot+=PBC[W.pb[a]]});if(tot>PBMAX){ok=false;msg='Over budget'}else if(tot<PBMAX){msg=(PBMAX-tot)+' points left'}else msg='All '+PBMAX+' points spent'}
  else if(W.method==='man'){ABILS.forEach(function(a){r[a]=Math.max(1,Math.min(20,N(W.man[a])))});msg='Type any scores your table allows'}
  else{var used={};ABILS.forEach(function(a){var i=W.asg[a];if(i===undefined||i===''||W.pool[+i]===undefined){ok=false;r[a]=0;return}if(used[i]){ok=false}used[i]=1;r[a]=W.pool[+i]});if(!ok)msg='Assign every value once'}
  return{r:r,ok:ok,msg:msg}}
function wBonus(){var b={};ABILS.forEach(function(a){b[a]=0});var sp=wSp(),a;
  if(asiFrom()==='sp'&&sp){for(a in sp.asi)b[a]+=sp.asi[a];var sb=wSub(sp);if(sb)for(a in sb.asi)b[a]+=sb.asi[a];if(sp.aso)W.aso.forEach(function(x){b[x]+=sp.aso.b})}
  if(asiFrom()==='bg'&&wBg()){if(W.bgmode==='21'){if(W.bga[0])b[W.bga[0]]+=2;if(W.bga[1])b[W.bga[1]]+=1}else W.bga.slice(0,3).forEach(function(x){if(x)b[x]+=1})}
  return b}
function wFinal(){var base=wBase().r,bon=wBonus(),f={};ABILS.forEach(function(a){f[a]=Math.min(20,N(base[a])+bon[a])});return f}
function wLangFixed(){var sp=wSp();return uniq(['Common'].concat(sp?sp.lf||[]:[]))}
function wLangN(){var sp=wSp(),sb=wSub(sp),bg=wBg();if(spEd()==='2024')return sp?2:0;var n=0;if(sp&&sp.lc)n+=sp.lc;if(sb&&sb.lc)n+=sb.lc;if(bg&&bg.lang)n+=bg.lang;return n}
function wChoicesAll(){
  var out=[],cd=cdef(W.ed,W.cls),n=wLangN();
  if(n>0)out.push({key:'lang',title:'Languages',k:'lang',n:n,pool:'std',info:'You know '+wLangFixed().join(', ')+' already. Pick the rest from the list.'});
  if(cd)for(var l=1;l<=W.lvl;l++)classChoices(W.ed,cd,l,(W.sub&&l>=cd.sublvl)?W.sub:'','w').forEach(function(c){out.push(c)});
  return out}
function wGearSlots(){var cd=cdef(W.ed,W.cls),bg=wBg(),r=[];
  if(cd)cd.eq.forEach(function(sl,i){r.push({id:'c'+i,sl:sl,src:cd.name})});
  if(bg&&!bg.custom)(bg.eq||[]).forEach(function(sl,i){r.push({id:'b'+i,sl:sl,src:bg.name})});
  return r}
function wGearInit(){wGearSlots().forEach(function(g){if(W.eq[g.id]===undefined)W.eq[g.id]='0'})}
function wGear(){
  var cd=cdef(W.ed,W.cls),bg=wBg(),items=[],gp=0,missing=0;if(!cd||!bg)return{items:items,gp:0,missing:0};
  wGearInit();
  function add(parts,sid,oi){parts.forEach(function(p,pi){
    if(p.id)items.push([p.id,p.c]);else if(p.gp)gp+=p.gp;
    else for(var k=0;k<p.n;k++){var v=W.eqp[sid+'_'+oi+'_'+pi+'_'+k];if(v)items.push([v,1]);else missing++}})}
  (cd.eqf||[]).forEach(function(p){items.push([p.id,p.c])});
  (bg.eqf||[]).forEach(function(p){items.push([p.id,p.c])});
  wGearSlots().forEach(function(g){var oi=+W.eq[g.id];if(g.sl.o[oi])add(g.sl.o[oi],g.id,oi)});
  var G=wGuild();if(G){gp+=G.gp;G.items.forEach(function(it){items.push([srd(W.ed).E[it[0]]||it[0].indexOf('-')<0?it[0]:"Dungeoneer's Pack",it[1]])});if(G.weapon&&W.gw)items.push([W.gw,1])}
  return{items:items,gp:gp,missing:missing}}
function wSpellInfo(){
  var cd=cdef(W.ed,W.cls),pv=wPreview();if(!cd||!pv||!cd.sc)return null;
  var m=mod(pv.ab[cd.sc.ab]),plan=planFor(W.ed,cd,W.lvl,m),extra=0,all=W.ch;
  Object.keys(all).forEach(function(k){if(/divine-order|primal-order/.test(k)&&all[k].some(function(v){return/thaumaturge|magician/.test(v)}))extra=1});
  var sb=wSub(wSp()),xc=(spEd()==='2014'&&sb&&sb.cantrip)?1:0;
  return{cd:cd,plan:plan,cn:plan.cn+extra,xc:xc}}
function wHasSpells(){var i=wSpellInfo();return!!i&&(i.cn>0||i.plan.known>0||i.plan.book>0||i.plan.prep>0||i.xc>0)}
function wSkip(i){if(i===6)return wChoicesAll().length===0;if(i===8)return!wHasSpells();return false}
function wSpellPools(){
  var i=wSpellInfo();if(!i)return null;var cd=i.cd,ed=W.ed,spc=W.spc,r={};
  var lin=lineageSpells(spEd(),wTraits(),W.lvl).map(function(x){return x[0]}).concat(apForNew(ed,cd.id,W.lvl,W.sub));
  r.cn=spellPool(ed,cd.id,0,true,lin);
  r.sp=spellPool(ed,cd.id,i.plan.maxLvl,false,lin);
  if(cd.id==='wizard'){var bk=spc.sp.slice();r.pr=r.sp.filter(function(s){return bk.indexOf(s.n)>=0})}
  else r.pr=r.sp;
  r.x=spellPool(ed,'wizard',0,true,lin).filter(function(s){return spc.cn.indexOf(s.n)<0});
  return r}
function wizIssues(){
  var is=[],sp=wSp(),cd=cdef(W.ed,W.cls),bg=wBg();is.st=[];function P(n,m){is.push(m);is.st.push(n)}
  if(!String(W.name||'').trim())P(0,'Enter a character name.');
  if(!W.align)P(0,'Pick an alignment.');
  if(!(W.lvl>=1&&W.lvl<=20))P(0,'Starting level must be 1 to 20.');
  if(!sp)P(1,'Pick a species.');
  else{if(sp.subs.length&&!W.ssub)P(1,'Pick a '+(sp.subs[0].group||'subrace').toLowerCase()+' for '+sp.name+'.');
    if(sp.aso&&W.aso.length!==sp.aso.n)P(1,'Pick '+sp.aso.n+' ability scores for '+sp.name+'.');
    if(W.spk.length!==wSpecSkillCount(sp))P(1,'Pick '+wSpecSkillCount(sp)+' species skill(s).');
    if(sp.anc&&!W.anc)P(1,'Pick a draconic ancestry.');
    if(sp.tc&&!W.tool)P(1,'Pick a tool proficiency for '+sp.name+'.');
    if(spEd()==='2024'&&sp.tr.indexOf('keen-senses')>=0&&!W.ksk)P(1,'Pick a Keen Senses skill.');
    if(spEd()==='2024'&&sp.tr.indexOf('versatile')>=0&&!W.spfeat)P(1,'Pick the origin feat from Versatile.')}
  if(!cd)P(2,'Pick a class.');
  else{if(W.sk.length!==cd.skills.n)P(2,'Pick '+cd.skills.n+' class skills.');
    if(W.lvl>=cd.sublvl&&!W.sub)P(2,'Pick a subclass (your level is high enough).');
    for(var l=1;l<=W.lvl;l++){var k=slotKind(W.ed,cd,l);if(k&&!asiValid(W.asi[cd.id+':'+l]))P(2,'Finish the level '+l+' improvement choice.')}}
  if(!bg)P(3,'Pick a background.');
  else{if(bg.house){var bwords=String(W.cbg||'').trim().split(/\s+/).filter(Boolean);
      if(W.bg==='custom'&&(!bwords.length||bwords.length>3))P(3,'Describe your background in 1 to 3 words.');
      if(W.bp.some(function(x){return !x.t||!String(x.v||'').trim()}))P(3,'Pick 2 background proficiencies.');
      var bps=bpSk(),dupS=W.sk.concat(W.spk,W.ksk?[W.ksk]:[]);
      if(uniq(bps).length!==bps.length||bps.some(function(x){return dupS.indexOf(x)>=0}))P(3,'A background skill duplicates one you already have. Pick a different one.')}
    else if(bg.srd){var bo=bg.srd;if(bo.skc&&(W.bgsk||[]).filter(function(s){return bo.sk.indexOf(s)>=0}).length!==bo.skc)P(3,'Pick '+bo.skc+' background skills.');
      var bb=(bo.skc?(W.bgsk||[]):bo.sk),tk3=bgTaken();if(bb.some(function(s){return tk3.indexOf(s)>=0&&!(W.bgrep||{})[s]}))P(3,'A background skill is one you already have: pick a replacement skill.');
      if(bgToolSlots(bo).some(function(sl,i){return !sl.fixed&&!String((W.bgt||{})[i]||'').trim()}))P(3,'Pick your background tool proficiency.');
      var bfc=bgFeatOf(bo,edSplit(W.bg)[0]||W.ed);if(bfc&&bfc.choose&&!bfc.id)P(3,'Pick the feat your background gives.')}
    if(asiFrom()==='bg'){var need=W.bgmode==='21'?2:3,got=W.bga.slice(0,need).filter(Boolean);if(got.length!==need||uniq(got).length!==need)P(3,'Assign the background ability increases to different scores.');if(bg.fpick&&!W.bgf)P(3,'Pick the origin feat from your background.')}}
  (function(n){guildIssues(is);while(is.st.length<is.length)is.st.push(4)})();
  var bs=wBase();if(!bs.ok)P(5,W.method==='pb'?'Point buy is over '+PBMAX+' points.':'Finish assigning ability scores.');
  if(cd&&bg&&sp){var all=W.sk.concat(bg.sk||[],W.spk,W.ksk?[W.ksk]:[]);if(uniq(all).length!==all.length)P(3,'A skill is picked twice (class, background or species). Change one so you get all your proficiencies.');
    choicesDone(W,wChoicesAll(),proficientMap('w'),wLangFixed(),W.ed).forEach(function(t){P(6,'Finish: '+t+'.')});
    var g=wGear();if(g.missing)P(7,'Pick the item'+(g.missing>1?'s':'')+' in Gear ('+g.missing+' left).');
    var si=wSpellInfo();
    if(si){var pl=wSpellPools(),p=si.plan,c=W.spc,bad=function(cur,need,pool){return cur.length!==Math.min(need,pool.length)};
      if(bad(c.cn,si.cn,pl.cn))P(8,'Pick your cantrips ('+si.cn+').');
      var big=p.known||p.book;if(big&&bad(c.sp,big,pl.sp))P(8,'Pick your '+(p.book?'spellbook':'known')+' spells ('+big+').');
      if(p.prep&&bad(c.pr,p.prep,pl.pr))P(8,'Pick your prepared spells ('+p.prep+').');
      if(si.xc&&bad(c.x,1,pl.x))P(8,'Pick the extra cantrip from your High Elf trait.')}}
  return is}

function wStepBlocked(n){var is=wizIssues();for(var i=0;i<is.length;i++)if(is.st[i]===n)return true;return false}
function wS0(){
  return '<p class="hint">Every list in the builder shows both the 2014 and 2024 versions, tagged by year, and each pick follows the rules of its own year. Ability score increases come from a 2014 species, or from your background when you pick a 2024 species or a 2024 background.</p>'
    +'<div class="grid2">'+'<div class="wname">'+cinp('w','name','Character name *',W.name,false,' required')+'<button class="btn" data-act="wrname" aria-label="Random name">Random</button></div>'+cinp('w','player','Player (optional)',W.player)+csel('w','align','Alignment *',['Lawful Good','Neutral Good','Chaotic Good','Lawful Neutral','True Neutral','Chaotic Neutral','Lawful Evil','Neutral Evil','Chaotic Evil'].map(function(x){return[x,x]}),W.align)+cinp('w','lvl','Starting level * (1 to 20)',W.lvl,true,' required min="1" max="20"')+'</div>'
    +'<p class="hint">Starting above level 1 uses average hit points and asks for each ability score improvement and feature choice. You can also start at 1 and use Level up later.</p>'
    +'<div class="btns" style="margin-top:14px"><button class="btn" data-act="blanksheet">Skip the builder: blank sheet</button></div>'}

function wS1(){
  var D=srd(spEd()),sp=wSp(),opts=[];['2014','2024'].forEach(function(y){srd(y).species.forEach(function(x){opts.push([y+':'+x.id,x.name+' ('+y+')',[x.sz,(x.sp||30)+' ft',asiTxt(x.asi),x.subs&&x.subs.length?x.subs.length+' '+String(x.subs[0].group||'subraces').toLowerCase():'',x.src&&/★/.test(x.name)?x.src:''].filter(Boolean).join(' · '),y])})});opts.sort(function(a,b){return a[1].localeCompare(b[1])});
  var h=wPick('sp','Species *',opts,W.sp&&W.sp.indexOf(':')<0?W.ed+':'+W.sp:W.sp);
  if(!sp)return h;
  if(sp.subs.length)h+=csel('w','ssub',sp.subs[0].group||'Subrace',sp.subs.map(function(x){return[x.id,x.name]}),W.ssub);
  var sb=wSub(sp);
  (function(){var as=[],it=[];if(asiFrom()==='sp'){for(var a in sp.asi)as.push('+'+sp.asi[a]+' '+a.toUpperCase());if(sb)for(a in sb.asi)as.push('+'+sb.asi[a]+' '+a.toUpperCase());if(sp.aso)as.push('+'+sp.aso.b+' to '+sp.aso.n+' scores of your choice')}
    it.push(['Ability scores',asiFrom()==='sp'?(as.join(', ')||'none'):spEd()==='2014'?'From your 2024 background (this species\' own increases are not used)':'From your background (2024 rules)']);
    it.push(['Size and speed',sp.sz+', '+sp.sp+' ft.']);
    var lg=(sp.lf||[]).concat(sb&&sb.lf?sb.lf:[]);if(lg.length||sp.lc)it.push(['Languages',uniq(['Common'].concat(lg)).join(', ')+(sp.lc?' + '+sp.lc+' of your choice':'')]);
    sp.tr.concat(sb?sb.tr:[]).forEach(function(id){var t=D.T[id]||[id,''];it.push([t[0]+':',firstSent(t[1],140)])});
    h+='<div class="card"><b>'+esc(sp.name)+(sb?' ('+esc(sb.name)+')':'')+'</b>'+(blurb(sp.name)?'<p class="hint" style="margin:0">'+esc(blurb(sp.name))+'</p>':'')+'<p class="hint" style="margin:0"><b>What you get</b></p>'+benList(it)+'</div>'})();
  if(asiFrom()==='sp'){var as=[];for(var a in sp.asi)as.push('+'+sp.asi[a]+' '+a.toUpperCase());if(sb)for(a in sb.asi)as.push('+'+sb.asi[a]+' '+a.toUpperCase());
    if(sp.aso)h+='<p class="hint">Choose '+sp.aso.n+' different scores for +'+sp.aso.b+' each.</p>'+chipsPick('w','aso',sp.aso.from.map(function(x){return[x,AN[x]]}),sp.aso.n)}
  var need=wSpecSkillCount(sp);
  if(need)h+='<p class="hint">'+esc(sp.name)+' lets you pick '+need+' skill'+(need>1?'s':'')+'.</p>'+chipsPick('w','spk',SKILLS.map(function(s){return[s[0],s[0]]}),need);
  if(spEd()==='2024'&&sp.tr.indexOf('keen-senses')>=0)h+=csel('w','ksk','Keen Senses skill',[['Insight','Insight'],['Perception','Perception'],['Survival','Survival']],W.ksk);
  if(sp.anc)h+=csel('w','anc','Draconic ancestry',sp.anc.map(function(id){return[id,(D.T[id]||[id])[0].replace(/^Draconic Ancestry \(|\)$/g,'')]}),W.anc);
  if(sp.tc)h+=csel('w','tool','Tool proficiency',sp.tc.from.map(function(x){return[x,x]}),W.tool);
  if(spEd()==='2024'&&sp.tr.indexOf('versatile')>=0){var fo=Object.keys(D.FT).filter(function(id){return D.FT[id].t==='origin'}).map(function(id){return[id,D.FT[id].n]});h+=csel('w','spfeat','Origin feat (Versatile)',fo,W.spfeat)+(W.spfeat?featSpellUI('w~vf',D.FT[W.spfeat],spEd(),''):'')}
  h+='<h4>Full trait text</h4>'+sp.tr.concat(sb?sb.tr:[]).map(function(id){var t=D.T[id]||[id,''];return '<details><summary>'+esc(t[0])+'</summary><p class="txt">'+esc(clean(t[1])||'No description in the SRD data.')+'</p></details>'}).join('');
  return h}

function wS2(){
  var D=srd(W.ed),cd=W.cls?cdef(W.ed,W.cls):null,copts=[];['2014','2024'].forEach(function(y){srd(y).classes.forEach(function(c){copts.push([y+':'+c.id,c.name+' ('+y+')',['Hit die d'+c.hd,'Saves '+c.saves.map(function(x){return x.toUpperCase()}).join(', '),c.sc?'Spellcaster ('+c.sc.ab.toUpperCase()+')':'',(c.pro||[]).filter(function(p){return /armor|shield/i.test(p)}).join(', ').replace(/ Armor/g,'')].filter(Boolean).join(' · '),y])})});copts.sort(function(a,b){return a[1].localeCompare(b[1])});
  var h=wPick('cls','Class *',copts,W.cls?W.ed+':'+W.cls:'');
  if(!cd)return h;
  (function(){var it=[['Hit die','d'+cd.hd+' per level'],['Saving throws',cd.saves.map(function(x){return x.toUpperCase()}).join(', ')],['Proficiencies',cd.pro.join(', ')]];
    if(cd.sc)it.push(['Spellcasting','Uses '+cd.sc.ab.toUpperCase()+(cd.sc.kind==='pact'?' (Pact Magic)':'')]);
    ((cd.lv[1]||{}).f||[]).forEach(function(id){var f=D.F[id];if(f)it.push([f[0].replace(/\s*\(.*$/,'')+':',firstSent(f[1],130)])});
    it.push(['Subclass','chosen at level '+cd.sublvl]);
    h+='<div class="card"><b>'+esc(cd.name+' ('+W.ed+')')+'</b>'+(blurb(cd.name)?'<p class="hint" style="margin:0">'+esc(blurb(cd.name))+'</p>':'')+'<p class="hint" style="margin:0"><b>What you get at level 1</b></p>'+benList(it)+'</div>'})();
  h+='<p class="hint">Hit die d'+cd.hd+'. Saving throws: '+cd.saves.map(function(s){return s.toUpperCase()}).join(', ')+'. Proficient with: '+esc(cd.pro.join(', '))+'.'+(cd.prim?' Primary ability: '+esc(cd.prim)+'.':'')+'</p>';
  h+='<h4>Class skills: pick '+cd.skills.n+'</h4>'+chipsPick('w','sk',cd.skills.from.map(function(s){return[s,s]}),cd.skills.n);
  if(cd.other.length)h+='<p class="hint">Also choose: '+esc(cd.other.join(' / '))+' (write it in the notes box on the last step).</p>';
  if(W.lvl>=cd.sublvl)h+=csel('w','sub','Subclass (from level '+cd.sublvl+')',cd.subs.map(function(s){return[s.id,s.name]}),W.sub)+(W.sub?(function(){var sb2=cd.subs.filter(function(s){return s.id===W.sub})[0]||{},it=[];Object.keys(sb2.lv||{}).sort(function(a,b){return a-b}).forEach(function(L){if(+L<=W.lvl)sb2.lv[L].forEach(function(id){var f=D.F[id];if(f)it.push(['L'+L+' '+f[0].replace(/\s*\(.*$/,'')+':',firstSent(f[1],120)])})});
      return '<div class="card"><b>'+esc(sb2.name)+'</b><p class="hint" style="margin:0">'+esc(firstSent(sb2.d,200))+'</p>'+(it.length?'<p class="hint" style="margin:0"><b>What you get by level '+W.lvl+'</b></p>'+benList(it):'')+'</div><details><summary>Full subclass text</summary><p class="txt">'+esc(clean(sb2.d))+'</p></details>'})():'');
  else h+='<p class="hint">You pick a subclass at level '+cd.sublvl+'. Use Level up when you get there.</p>';
  var fin=wFinal();
  for(var l=1;l<=W.lvl;l++){var k=slotKind(W.ed,cd,l);if(k)h+=asiCard('w',W,cd.id+':'+l,k,l,cd,fin,l,[{id:cd.id,lvl:l}])}
  h+='<h4>Level 1 features</h4>'+(cd.lv[1]?cd.lv[1].f.map(function(id){var f=D.F[id]||[id,''];return '<details><summary>'+esc(f[0])+'</summary><p class="txt">'+esc(clean(f[1])||'No description in the SRD data.')+'</p></details>'}).join(''):'');
  return h}

function wS3(){
  var D=srd(bgEd()==='custom'?W.ed:bgEd()),bgs=[];['2014','2024'].forEach(function(y){srd(y).backgrounds.forEach(function(b){bgs.push([y+':'+b.id,b.name+' ('+y+')',[b.sk&&b.sk.length?'Skills: '+b.sk.join(', '):'',b.ab&&b.ab.length?'Abilities: '+b.ab.map(function(x){return x.toUpperCase()}).join(', '):'',b.feat?'Feat: '+b.feat.n+(b.feat.note?' ('+b.feat.note+')':''):'',b.ft?'Feature: '+b.ft[0]:''].filter(Boolean).join(' · '),y])})});bgs.sort(function(a,b){return a[1].localeCompare(b[1])});bgs=[['custom','Other (type your own)','Name your own 1 to 3 word history','']].concat(bgs);
  var h=wPick('bg','Background *',bgs,W.bg&&W.bg!=='custom'&&W.bg.indexOf(':')<0?W.ed+':'+W.bg:W.bg),bg=wBg();
  var hr=bgRules()==='house';
  h+='<div class="fld"><span>Background rules</span></div><div class="chips">'+[['book','D&D 5e rules'],['house','House rules']].map(function(m){var on=bgRules()===m[0];return '<button class="chip'+(on?' on':'')+'" data-act="wbgrules" data-v="'+m[0]+'" aria-pressed="'+on+'">'+m[1]+'</button>'}).join('')+'</div>';
  h+=hr?'<p class="hint">House rules: your background is a 1 to 3 word history, and you pick 2 proficiencies below instead of the book ones. An SRD background also keeps its feature and starting equipment. To invoke your background, ask your DM; if they agree, add 1d4 to the roll.</p>'
    :'<p class="hint">D&D 5e rules: you get the background\'s skills, tools, languages, starting equipment and its feature (2014) or ability scores and origin feat (2024).</p>';
  if(!bg)return h;
  if(W.bg==='custom')h+=cinp('w','cbg','Background name * (1 to 3 words)',W.cbg,false,' maxlength="40" autocomplete="off"');
  else if(bg.srd&&!hr){h+=bgBookHTML(bg.srd,D)}
  else if(bg.srd){var o=bg.srd,sug=[];if(o.sk&&o.sk.length)sug.push((o.skc?'choose '+o.skc+' skills from ':'skills ')+o.sk.join(', '));if(o.tools&&o.tools.length)sug.push('tools '+o.tools.join(', '));if(o.lang)sug.push(o.lang+' language(s)');
    h+='<div class="card"><b>'+esc(o.name)+'</b><p class="hint" style="margin:0">Book proficiencies (not applied, use them as ideas for your 2 picks): '+esc(sug.join(' · ')||'none')+'.</p></div>'
    +benList((function(){var it=[];if(o.ft)it.push([o.ft[0]+':',firstSent(o.ft[1],140)]);if(o.feat){var f0=D.FT[o.feat.id];it.push(['Origin feat:',o.feat.n+(f0?' - '+firstSent(f0.d,110):'')])}it.push(['Starting equipment','kept, picked on the Gear step']);return it})())
    +(o.ft?'<details><summary>Feature: '+esc(o.ft[0])+'</summary><p class="txt">'+esc(clean(o.ft[1]))+'</p></details>':'')+(o.feat?'<details><summary>Origin feat: '+esc(o.feat.n)+'</summary><p class="txt">'+esc(clean((D.FT[o.feat.id]||{}).d||''))+'</p></details>':'')+(o.feat?featSpellUI('w~bg',D.FT[o.feat.id],bgEd(),o.feat.note):'')}
  if(bg.srd&&!hr){}else{h+='<h4>Background proficiencies: pick 2</h4><p class="hint">Each pick can be a skill, a tool, a vehicle, one simple weapon, one martial weapon, or a language. Example: a farmer takes Nature and Animal Handling; a sailor takes cartographer tools and water vehicles.</p>';
  var taken=W.sk.concat(W.spk,W.ksk?[W.ksk]:[]);
  W.bp.forEach(function(x,i){
    h+='<div class="card">'+csel('w','bp.'+i+'.t','Pick '+(i+1)+' type',BPT,x.t);
    if(x.t==='skill'){var other=W.bp[1-i].t==='skill'?W.bp[1-i].v:'';h+=csel('w','bp.'+i+'.v','Skill',SKILLS.map(function(q){return q[0]}).filter(function(q){return(taken.indexOf(q)<0&&q!==other)||q===x.v}).map(function(q){return[q,q]}),x.v)}
    else if(x.t==='simple'||x.t==='martial')h+=csel('w','bp.'+i+'.v',x.t==='simple'?'Simple weapon':'Martial weapon',bpWeapons(x.t==='simple'?'Simple':'Martial').map(function(q){return[q,q]}),x.v);
    else if(x.t)h+=cinp('w','bp.'+i+'.v',x.t==='tool'?'Tool (for example Cartographer\'s tools)':x.t==='vehicle'?'Vehicle (for example Water vehicles)':'Language',x.v,false,' autocomplete="off"');
    h+='</div>'})}
  if(asiFrom()==='bg'){var pool=(bg.ab&&bg.ab.length?bg.ab:ABILS).map(function(a){return[a,AN[a]]});
    if(!(bg.srd&&bg.srd.ab))h+='<p class="hint">This background has no listed scores, so pick any.</p>';
    h+='<h4>Ability increases</h4><div class="chips">'+[['21','+2 and +1'],['111','+1, +1, +1']].map(function(m){return '<button class="chip'+(W.bgmode===m[0]?' on':'')+'" data-act="wbgm" data-a="'+m[0]+'" aria-pressed="'+(W.bgmode===m[0])+'">'+m[1]+'</button>'}).join('')+'</div>'
      +(W.bgmode==='21'?csel('w','bga.0','+2 to',pool,W.bga[0])+csel('w','bga.1','+1 to',pool,W.bga[1]):csel('w','bga.0','+1 to',pool,W.bga[0])+csel('w','bga.1','+1 to',pool,W.bga[1])+csel('w','bga.2','+1 to',pool,W.bga[2]))
    +(bg.fpick?csel('w','bgf','Origin feat ('+(bg.fpick==='dark-gift'?'a Dark Gift':bg.fpick)+')',Object.keys(D.FT).filter(function(k){return k.slice(-bg.fpick.length-1)==='-'+bg.fpick}).map(function(k){return[k,D.FT[k].n]}),W.bgf):'')+(bg.fpick&&W.bgf?featSpellUI('w~bgf',D.FT[W.bgf],bgEd(),''):'')}
  return h}

function wSG(){return guildHTML().replace('<h4>Guild</h4>','')}
function wS4(){
  var h='<div class="chips">'+[['std','Standard array'],['pb','Point buy'],['roll','Roll 4d6'],['man','Manual']].map(function(m){return '<button class="chip'+(W.method===m[0]?' on':'')+'" data-act="wmeth" data-a="'+m[0]+'" aria-pressed="'+(W.method===m[0])+'">'+m[1]+'</button>'}).join('')+'</div>';
  var bs=wBase(),bon=wBonus(),fin=wFinal();
  if(W.method==='roll')h+='<div class="line" style="margin-top:10px"><button class="btn" data-act="wroll">'+(W.rpool?'Reroll all':'Roll six scores')+'</button><span class="note grow">Each score is 4d6, lowest die dropped.</span></div>';
  if(W.method==='std'||W.method==='roll'){
    if(W.method==='roll'&&!W.rpool)h+='<p class="hint">Roll first, then assign.</p>';
    else{h+='<p class="hint">Values: '+W.pool.join(', ')+'. Assign each once.</p>';
      var usedBy={};ABILS.forEach(function(a){if(W.asg[a]!==undefined&&W.asg[a]!=='')usedBy[W.asg[a]]=a});
      h+='<div class="grid2">'+ABILS.map(function(a){return '<label class="fld"><span>'+AN[a]+'</span><select data-w="asg.'+a+'" data-r="1"><option value="">—</option>'+W.pool.map(function(v,i){var u=usedBy[i];return '<option value="'+i+'"'+(String(W.asg[a])===String(i)?' selected':'')+(u&&u!==a?' disabled':'')+'>'+v+'</option>'}).join('')+'</select></label>'}).join('')+'</div>'}}
  else if(W.method==='pb'){
    h+='<p class="hint">'+PBMAX+' points, scores 7 to 15 before bonuses. Costs: 7 = +1 point back, 8 = 0, 9 = 1, 10 = 2, 11 = 3, 12 = 4, 13 = 5, 14 = 6, 15 = 8.</p>'
      +ABILS.map(function(a){return '<div class="dsrow"><span>'+AN[a]+'</span><div class="stepper"><button class="bn" data-act="pbstep" data-a="'+a+'" data-d="-1" aria-label="Lower '+AN[a]+'">−</button><b class="cnt">'+W.pb[a]+'</b><button class="bn" data-act="pbstep" data-a="'+a+'" data-d="1" aria-label="Raise '+AN[a]+'">+</button></div></div>'}).join('')}
  else h+='<div class="grid2" style="margin-top:10px">'+ABILS.map(function(a){return cinp('w','man.'+a,AN[a],W.man[a],true)}).join('')+'</div>';
  h+='<div class="note" style="margin-top:8px">'+esc(bs.msg)+'</div><h4>Result with bonuses</h4><div class="grid3">'+ABILS.map(function(a){return '<div class="card tc"><small>'+a.toUpperCase()+'</small><b>'+fin[a]+'</b><small>'+fmt(mod(fin[a]))+(bon[a]?' · bonus +'+bon[a]:'')+'</small></div>'}).join('')+'</div>';
  return h}

function wS5(){
  return '<p class="hint">These come from your class features, species and background. Tap an option name to read it, then Pick.</p>'+choiceCards('w',W,wChoicesAll(),proficientMap('w'),wLangFixed())}

function wS6(){
  wGearInit();var ed=W.ed,slots=wGearSlots(),h='<p class="hint">Pick your starting equipment. Armor and shield you choose are equipped and set your AC, weapons become attacks. Pick the gold option if you would rather shop later on the Gear tab.</p>';
  if(!slots.length)h+='<p class="empty">No starting equipment for this choice.</p>';
  slots.forEach(function(g){var sl=g.sl,oi=+W.eq[g.id],parts=sl.o[oi]||[];
    h+='<div class="card"><b>'+esc(g.src)+'</b>'+(sl.d?'<p class="hint" style="margin:0">'+esc(clean(sl.d))+'</p>':'');
    if(sl.o.length>1)h+='<div class="chips">'+sl.o.map(function(op,i){return '<button class="chip'+(i===oi?' on':'')+'" data-act="weq" data-s="'+g.id+'" data-v="'+i+'" aria-pressed="'+(i===oi)+'">'+esc('Option '+String.fromCharCode(65+i))+'</button>'}).join('')+'</div>';
    h+='<p class="hint" style="margin:0"><b>'+(sl.o.length>1?String.fromCharCode(65+oi)+': ':'')+'</b>'+esc(optLabel(ed,parts))+'</p>';
    parts.forEach(function(p,pi){if(!p.cat)return;var ids=catList(ed,p.cat),E=srd(ed).E;
      for(var k=0;k<p.n;k++)h+=csel('w','eqp.'+g.id+'_'+oi+'_'+pi+'_'+k,'Pick: '+[].concat(p.cat).map(catName).join(' or '),ids.map(function(id){return[id,E[id].n+(E[id].d?' ('+E[id].d+')':'')]}),W.eqp[g.id+'_'+oi+'_'+pi+'_'+k])});
    h+='</div>'});
  var gg=wGear();h+='<h4>You start with</h4><p class="hint">'+(gg.items.length?esc(gg.items.map(function(x){var e=srd(ed).E[x[0]];return(e?e.n:x[0])+(x[1]>1?' ×'+x[1]:'')}).join(', ')):'nothing yet')+(gg.gp?'. Gold: '+gg.gp+' gp':'')+'.</p>';
  return h}

function wS7(){
  var si=wSpellInfo(),pl=wSpellPools();if(!si)return '<p class="hint">No spells to pick.</p>';
  var p=si.plan,spc=W.spc,cd=si.cd,h='<p class="hint">'+esc(cd.name)+' level '+W.lvl+', casting with '+esc(AN[cd.sc.ab])+'. Tap a spell name to read it, then Pick. Spell slots are set automatically.</p>';
  if(cd.id==='wizard')spc.pr=spc.pr.filter(function(n){return spc.sp.indexOf(n)>=0});
  h+=spellBlock('w','spc.cn','Cantrips',si.cn,pl.cn,spc.cn);
  if(si.xc)h+=spellBlock('w','spc.x','Extra cantrip (High Elf)',1,pl.x,spc.x);
  var big=p.known||p.book;
  if(big)h+=spellBlock('w','spc.sp',p.book?'Spellbook (level 1+ spells)':'Spells known',big,pl.sp,spc.sp);
  if(p.prep){if(cd.id==='wizard')h+=spellBlock('w','spc.pr','Prepared spells (from your spellbook)',p.prep,pl.pr,spc.pr);else h+=spellBlock('w','spc.pr','Prepared spells',p.prep,pl.pr,spc.pr)}
  var lin=wLineage();if(lin.length)h+='<p class="hint">Added for free from your species: '+esc(lin.map(function(x){return x[0]+(x[1]>1?' (level '+x[1]+')':'')}).join(', '))+'.</p>';
  return h}
function wLineage(){return lineageSpells(spEd(),wTraits(),W.lvl)}
function lineageSpells(ed,ids,L){
  var D=srd(ed),out=[],lv=0;
  ids.forEach(function(id){
    if(/^lineage-spell-/.test(id)){var t=D.T[id],nm=t?t[0]:id,sp=findSpell(nm,ed);if(!sp)return;
      if(sp.lv===0)out.push([nm,1]);else{lv++;var need=lv===1?3:5;if(L>=need)out.push([nm,need])}}
    else if(id==='otherworldly-presence')out.push(['Thaumaturgy',1]);
    else if(id==='high-elf-cantrip-versatility')out.push(['Prestidigitation',1])});
  if(ed==='2014'&&ids.indexOf('infernal-legacy')>=0){out.push(['Thaumaturgy',1]);if(L>=3)out.push(['Hellish Rebuke',3]);if(L>=5)out.push(['Darkness',5])}
  return out.filter(function(x){return findSpell(x[0],ed)}).map(function(x){return[spTag(x[0],ed),x[1]]})}

function wPreview(){
  var sp=wSp(),sb=wSub(sp),cd=cdef(W.ed,W.cls),bg=wBg();if(!sp||!cd||!bg)return null;
  var ab=wFinal(),hpb=(sp.tr.concat(sb?sb.tr:[]).indexOf('dwarven-toughness')>=0)?1:0,hp=0;
  for(var l=1;l<=W.lvl;l++){var om=mod(ab.con),k=slotKind(W.ed,cd,l);if(k&&asiValid(W.asi[cd.id+':'+l]))asiApply(ab,W.asi[cd.id+':'+l],W.ed,l);var cm=mod(ab.con);
    hp+=l===1?Math.max(1,cd.hd+cm+hpb):Math.max(1,hpAvg(cd.hd)+cm+hpb)+(cm-om)*(l-1)}
  return{ab:ab,hp:hp,hpb:hpb}}
function wS8(){
  var is=wizIssues(),pv=wPreview(),sp=wSp(),cd=cdef(W.ed,W.cls),bg=wBg(),h='';
  if(pv){var g=wGear(),E=srd(W.ed).E,ac=10+mod(pv.ab.dex);
    var tmp={ed:W.ed,items:[],attacks:[],ab:pv.ab,classes:[{id:cd.id,lvl:W.lvl}],acm:'auto',acb:0,coins:{}};g.items.forEach(function(x){addItem(tmp,x[0],x[1])});autoEquip(tmp);var sv=S;S=tmp;ac=calcAC();S=sv;
    h+='<div class="card"><b>'+esc(W.name||'New Character')+'</b><div class="note">Level '+W.lvl+' · '+esc(sp.name+' ('+spEd()+')')+(wSub(sp)?' ('+esc(wSub(sp).name)+')':'')+' · '+esc(cd.name+' ('+W.ed+')')+(W.sub?' ('+esc(cd.subs.filter(function(s){return s.id===W.sub})[0].name)+')':'')+' · '+esc(bg.name+(bgEd()!=='custom'?' ('+bgEd()+')':''))+'</div>'
    +'<div class="grid3" style="margin-top:8px">'+ABILS.map(function(a){return '<div class="tc"><small>'+a.toUpperCase()+'</small><br><b>'+pv.ab[a]+'</b> <small>'+fmt(mod(pv.ab[a]))+'</small></div>'}).join('')+'</div>'
    +'<p class="hint" style="margin:8px 0 0">Hit points '+pv.hp+' (average per level). Proficiency +'+(2+Math.floor((W.lvl-1)/4))+'. AC '+ac+' with your starting gear. Attacks: '+(tmp.attacks.length?esc(tmp.attacks.map(function(a){return a.n}).join(', ')):'none')+'.</p></div>'}
  if(is.length)h+='<div class="card bad"><b>Fix these first</b><ul>'+is.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>';
  else h+='<p class="hint">Looks complete. You can still edit anything on the sheet afterwards.</p>';
  h+='<label class="fld wide"><span>Notes (anything else to remember)</span><textarea data-w="extra" rows="3">'+esc(W.extra)+'</textarea></label>';
  return h}

function saveDraft(){
  if(!W||MOD!=='wiz')return;
  if(!(W.name||W.sp||W.cls||W.bg||W.step>0))return;
  DB.drafts=DB.drafts||{};DB.drafts[W.did]={did:W.did,name:W.name||'Untitled draft',ed:W.ed,step:W.step,t:Date.now(),w:W};touch()}
function draftsHTML(){
  var ds=Object.keys(DB.drafts||{}).map(function(k){return DB.drafts[k]}).sort(function(a,b){return b.t-a.t});
  if(!ds.length)return '';
  return '<h4>Drafts</h4><p class="hint" style="margin:0">Unfinished characters. The builder saves them automatically.</p><div class="list">'+ds.map(function(d){
    return '<div class="rw cr"><button class="who2" data-act="draftgo" data-id="'+d.did+'"><b>'+esc(d.name)+'</b><small>Step '+(d.step+1)+' of '+WSTEPS.length+' · tap to continue</small></button><button class="x" data-act="draftdel" data-id="'+d.did+'" data-confirm>Discard</button></div>'}).join('')+'</div>'}
function wizHTML(){
  var f=[wS0,wS1,wS2,wS3,wSG,wS4,wS5,wS6,wS7,wS8][W.step],last=W.step===WSTEPS.length-1;
  return '<div class="sheet tall" role="dialog" aria-modal="true" aria-label="Character builder"><div class="sh-h"><h3>'+WSTEPS[W.step]+'</h3><button class="btn" data-act="close">Save draft</button></div>'
    +'<div class="steps" style="grid-template-columns:repeat('+WSTEPS.length+',1fr)">'+WSTEPS.map(function(s,i){return '<i class="'+(i===W.step?'on':i<W.step?'done':'')+'"></i>'}).join('')+'</div>'
    +f()
    +'<div class="sh-f">'+(W.step>0?'<button class="btn" data-act="wnav" data-d="-1">Back</button>':'')+(!last?'<button class="btn pri" data-act="wnav" data-d="1"'+(wStepBlocked(W.step)?' disabled':'')+'>Next</button>':'<button class="btn pri" data-act="wmake"'+(wizIssues().length?' disabled':'')+'>Create character</button>')+'</div></div>'}

function wReset(ed){var n=newW();n.ed=ed;n.name=W.name;n.player=W.player;n.guild=W.guild;n.gs=W.gs;n.gopt=W.gopt;n.align=W.align;n.lvl=W.lvl;n.step=W.step;W=n}
function wChange(path){
  if(path==='sp'){W.ssub='';W.aso=[];W.spk=[];W.spfeat='';W.ksk='';W.anc='';W.tool='';W.ch={};W.spc={cn:[],sp:[],pr:[],x:[]}}
  else if(path==='guild'){W.gw='';W.gpw='';W.gs='';W.gopt=''}
  else if(path==='ssub'){W.spc={cn:[],sp:[],pr:[],x:[]}}
  else if(path==='cls'){var cp=edSplit(W.cls);if(cp[0]){W.ed=cp[0];W.cls=cp[1]}W.sk=[];W.sub='';W.asi={};W.ch={};W.eq={};W.eqp={};W.spc={cn:[],sp:[],pr:[],x:[]}}
  else if(path==='sub'){W.ch={}}
  else if(path==='bg'){W.bga=[];W.bgf='';W.bgsk=[];W.bgt={};W.bgrep={};W.bgfc='';W.bgfs=null;W.eq={};W.eqp={};if(W.bg!=='custom'){W.cbg=''}W.bp=[{t:'',v:''},{t:'',v:''}]}
  else if(path==='lvl'){W.lvl=Math.max(1,Math.min(20,Math.floor(N(W.lvl))||1));W.asi={};W.ch={};W.spc={cn:[],sp:[],pr:[],x:[]};if(W.cls){var cd=cdef(W.ed,W.cls);if(cd&&W.lvl<cd.sublvl)W.sub=''}}
  else if(path.indexOf('asg.')===0){var s=W.asg[path.slice(4)];W.asg[path.slice(4)]=s===''?undefined:s}
  else if(path.indexOf('bga.')===0){var i=+path.slice(4);for(var j=0;j<3;j++)if(j!==i&&W.bga[j]&&W.bga[j]===W.bga[i])W.bga[j]=''}
  else if(/^bp\.\d\.t$/.test(path)){W.bp[+path.charAt(3)].v='';W.ch={}}
  else if(path.indexOf('bp.')===0){W.ch={}}
  else if(path.indexOf('eqp.')===0){/* keep */}}

function makeChar(){
  if(wizIssues().length)return;
  var ed=W.ed,D=srd(ed),c=blank(),sp=wSp(),sb=wSub(sp),cd=cdef(ed,W.cls),bg=wBg(),feats=[],Dsp=srd(spEd()),Dbg=srd(bgEd()==='custom'?ed:bgEd());
  function addF(n,d){feats.push({n:n,d:d||''})}
  c.ed=ed;c.name=W.name.trim()||'New Character';c.player=W.player;c.align=W.align;
  var ab=wFinal(),ids=sp.tr.concat(sb?sb.tr:[]);
  c.race=sp.name+(sb?' ('+sb.name+')':'');c.spe=spEd();c.bge=bgEd();c.speed=sp.sp+(ids.indexOf('wood-elf-speed-increase')>=0?5:0);
  ids.forEach(function(id){var t=Dsp.T[id]||[id,''];addF(t[0],t[1])});
  if(W.anc){var at=Dsp.T[W.anc];if(at)addF(at[0],at[1])}
  var hpb=ids.indexOf('dwarven-toughness')>=0?1:0;c.hpb=hpb;
  if(spEd()==='2024'&&sp.tr.indexOf('versatile')>=0&&W.spfeat){var vf=Dsp.FT[W.spfeat];if(vf)addF('Feat: '+vf.n+' (Versatile)',vf.d)}
  c.bg=bg.name;
  if(bg.ft)addF(bg.ft[0]+' (background feature)',bg.ft[1]);
  if(bg.fpick&&W.bgf&&Dbg.FT[W.bgf])addF('Feat: '+Dbg.FT[W.bgf].n+' (background)',Dbg.FT[W.bgf].d);
  if(bg.feat){var bf=Dbg.FT[bg.feat.id];addF('Feat: '+bg.feat.n+(bg.feat.note?' ('+bg.feat.note+')':'')+' (background)',bf?bf.d:'')}
  W.sk.concat(bg.sk||[],W.spk,W.ksk?[W.ksk]:[]).forEach(function(s){c.skills[s]=1});
  cd.saves.forEach(function(s){c.saves[s]=1});
  var entry={id:cd.id,lvl:0,sub:'',ed:ed},hp=0;c.classes=[entry];
  for(var l=1;l<=W.lvl;l++){
    entry.lvl=l;var om=mod(ab.con),k=slotKind(ed,cd,l);
    if(k){var af=asiApply(ab,W.asi[cd.id+':'+l],ed,l);if(af)addF(af.n,af.d)}
    var cm=mod(ab.con);
    hp+=l===1?Math.max(1,cd.hd+cm+hpb):Math.max(1,hpAvg(cd.hd)+cm+hpb)+(cm-om)*(l-1);
    if(l===cd.sublvl&&W.sub){entry.sub=W.sub;var sdsc=subDesc(cd,W.sub);if(sdsc)addF(sdsc.n,sdsc.d)}
    levelFeats(ed,cd,entry,l).forEach(function(f){feats.push(f)})}
  c.ab=ab;c.hp={cur:hp,max:hp,temp:0};c.xp=XPT[W.lvl-1];
  c.feats=feats;
  // choices (expertise, fighting style, languages, invocations ...)
  c.langs=wLangFixed().concat(bx0().lang);
  applyChoices(c,ed,wChoicesAll(),W.ch);
  // proficiencies text
  var bx=bpExtra(),tools=(bg.tools||[]).concat(W.tool?[W.tool]:[],bx.tools);
  c.wpro=cd.pro.slice();
  if(ids.indexOf('elf-weapon-training')>=0)c.wpro=c.wpro.concat(['Longswords','Shortswords','Shortbows','Longbows']);
  if(ids.indexOf('dwarven-combat-training')>=0)c.wpro=c.wpro.concat(['Battleaxes','Handaxes','Light hammers','Warhammers']);
  c.prof=['Armor and weapons: '+c.wpro.concat(bx.wpn).join(', '),bx.veh.length?'Vehicles: '+bx.veh.join(', '):'',tools.length?'Tools: '+tools.join(', '):'',(sp.pro&&sp.pro.length)?'Species: '+sp.pro.join(', '):'','Languages: '+uniq(c.langs).join(', ')].filter(Boolean).join('\n');
  c.notes=[W.extra.trim(),cd.other.length?'Class choices to make: '+cd.other.join(' / '):''].filter(Boolean).join('\n');
  guildApply(c);
  // gear
  var g=wGear();g.items.forEach(function(x){addItem(c,x[0],x[1])});c.coins.gp=g.gp;autoEquip(c);c.acm='auto';
  // spells
  c.sp.type=cd.sc?'auto':'none';c.sp.ab=cd.sc?cd.sc.ab:'';
  if(cd.sc){var si=wSpellInfo(),pl=si.plan,sc=W.spc;
    sc.cn.concat(sc.x).forEach(function(n){addSpellTo(c,n,0)});
    if(cd.id==='wizard')sc.sp.forEach(function(n){addSpellTo(c,n,sc.pr.indexOf(n)>=0?1:0)});
    else if(pl.known)sc.sp.forEach(function(n){addSpellTo(c,n,1)});
    else sc.pr.forEach(function(n){addSpellTo(c,n,1)})}
  for(var fl=1;fl<=W.lvl;fl++)if(slotKind(ed,cd,fl))asiFeatSpells(c,W.asi[cd.id+':'+fl],ed);
  if(bg.feat)featSpellApply(c,Dbg.FT[bg.feat.id],bgEd(),W.bgfs,bg.feat.note);
  if(bg.fpick&&W.bgf)featSpellApply(c,Dbg.FT[W.bgf],bgEd(),W.bgffs,'');
  if(spEd()==='2024'&&sp.tr.indexOf('versatile')>=0&&W.spfeat)featSpellApply(c,Dsp.FT[W.spfeat],spEd(),W.vffs,'');
  lineageSpells(spEd(),ids,W.lvl).forEach(function(x){addSpellTo(c,x[0],1);c.sp.list.forEach(function(s){if(s.n===x[0]){s.tags=uniq((s.tags||[]).concat(['Racial']));s.from=s.from||sp.name}})});
  syncClasses(c);
  markBy(c.feats,0,'auto');markBy(c.sp.list,0,'auto');markBy(c.items,0,'auto');
  DB.chars[c.id]=c;DB.active=c.id;DB.tip=1;if(DB.drafts)delete DB.drafts[W.did];S=c;HOME=false;TAB='combat';MOD=null;W=null;touch();paintModal();render(false);
  show(c.name,'Created','Level '+c.level+' '+c.cls+', '+c.hp.max+' HP, AC '+calcAC(),'')}


/* official 5e background: book skills (with choices and replacements), tool choices, languages, feature or origin feat */
function bgBookHTML(o,D){var tk=bgTaken(),h='<div class="card"><b>'+esc(o.name)+'</b>';
  if(o.skc){W.bgsk=W.bgsk||[];h+='<p class="hint" style="margin:4px 0">Choose '+o.skc+' skills:</p><div class="chips">'+o.sk.map(function(s){var on=W.bgsk.indexOf(s)>=0;return '<button class="chip'+(on?' on':'')+'" data-act="wbgsk" data-v="'+esc(s)+'" aria-pressed="'+on+'">'+esc(s)+'</button>'}).join('')+'</div>'}
  else h+='<p style="margin:4px 0">Skills: '+esc(o.sk.join(', ')||'none')+'</p>';
  var bb=o.skc?(W.bgsk||[]):o.sk;W.bgrep=W.bgrep||{};
  bb.forEach(function(s){if(tk.indexOf(s)<0)return;var used=bb.concat(tk,Object.keys(W.bgrep).filter(function(k){return k!==s}).map(function(k){return W.bgrep[k]}));
    h+=csel('w','bgrep.'+s,'You already have '+s+': pick a replacement skill',SKILLS.map(function(q){return q[0]}).filter(function(q){return used.indexOf(q)<0||q===W.bgrep[s]}).map(function(q){return[q,q]}),W.bgrep[s])});
  W.bgt=W.bgt||{};var sl=bgToolSlots(o);
  if(sl.length){h+='<p style="margin:8px 0 4px">Tools: '+esc(sl.filter(function(x){return x.fixed}).map(function(x){return x.fixed}).join(', ')||(sl.length?'your choice below':'none'))+'</p>';
    sl.forEach(function(x,i){if(x.fixed)return;if(x.free)h+=cinp('w','bgt.'+i,x.lbl,W.bgt[i]||'',false,' autocomplete="off"');else h+=csel('w','bgt.'+i,x.lbl,x.opts.map(function(q){return[q,q]}),W.bgt[i])})}
  if(N(o.lang))h+='<p style="margin:8px 0 4px">Languages: '+N(o.lang)+' of your choice, picked on the Choices step.</p>';
  h+='<p class="hint" style="margin:6px 0 0">Starting equipment: picked on the Gear step.</p></div>';
  if(o.ft)h+='<details><summary>Feature: '+esc(o.ft[0])+'</summary><p class="txt">'+esc(clean(o.ft[1]))+'</p></details>';
  var fy=edSplit(W.bg)[0]||W.ed,bf=bgFeatOf(o,fy);
  if(bf&&!o.feat){var Fy=srd(fy).FT;if(bf.choose)h+=csel('w','bgfc','Feat from this background',bf.choose.map(function(k){return[k,Fy[k].n]}),W.bgfc);
    if(bf.id){var f1=Fy[bf.id];h+='<details><summary>Feat: '+esc(f1.n)+(bf.note?' ('+esc(bf.note)+')':'')+'</summary><p class="txt">'+esc(clean(f1.d||''))+'</p></details>'+featSpellUI('w~bg',f1,fy,bf.note)}}
  if(o.feat){var f0=D.FT[o.feat.id];h+='<details><summary>Origin feat: '+esc(o.feat.n)+(o.feat.note?' ('+esc(o.feat.note)+')':'')+'</summary><p class="txt">'+esc(clean((f0||{}).d||''))+'</p></details>'+featSpellUI('w~bg',f0,bgEd(),o.feat.note)}
  return h}
