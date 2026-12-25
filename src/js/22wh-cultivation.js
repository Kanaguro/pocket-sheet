/* ---------- v1.83: Warrior of Cultivation (Yun'lian homebrew 2024 Monk subclass), locked paths, qi pill ---------- */
/* Paths that need the DM's OK: the player taps "My DM unlocked this" before picking (honor system, shown in DM check). */
var CULT_LOCK={'cult-paths:flowing':'Needs a Yun\'lian quest unlock (first unlocked by Geoffrei)','cult-paths:blade':'Needs a Yun\'lian quest unlock (first unlocked by Loucin and party)'};
var CULT_MORE='\n\nMore Paths will be unlocked throughout the campaign.';
function applyCult(ed,D){if(ed!=='2024'||!D||!D.classes||!D.F||!D.CH)return;var m=D.classes.filter(function(c){return c.id==='monk'})[0];if(!m||!Array.isArray(m.subs))return;
  if(!m.subs.some(function(s){return s.id==='warrior-of-cultivation'}))m.subs.push({id:'warrior-of-cultivation',name:'Warrior of Cultivation',flavor:'Yun\'lian homebrew: refine body, mind and spirit',
    d:'Warriors of Cultivation devote themselves to refining the body, mind, and spirit beyond their natural limits. Through relentless training, meditation, and the mastery of inner energy, they seek to transcend the boundaries of ordinary martial prowess. Each strike becomes an expression of discipline, each movement a demonstration of control, and each battle an opportunity to further their cultivation.',
    first:3,lv:{'3':['cult-paths'],'6':['cult-refinement'],'11':['cult-master'],'17':['cult-ascendance']}});
  var F=D.F;
  F['cult-paths']=['Cultivation Paths','Choose one of the following Cultivation Paths. Your choice grants you features at 3rd and 11th level.'+CULT_MORE];
  F['cult-paths:flowing']=['Path of the Flowing Water','Cultivation Bonus. When you use Deflect Attacks, you roll 2d6 in place of the feature\'s normal damage reduction die.\n\nCultivation Technique: Surging Strike. When you successfully redirect an attack with Deflect Attacks, you can make one Unarmed Strike against a creature within 5 feet of you as part of the same Reaction.'];
  F['cult-paths:blade']=['Path of the Destructive Blade','Cultivation Bonus. Choose one melee Martial weapon. You gain proficiency with that weapon and can use the Weapon Mastery property of your choice with it. The chosen weapon counts as a Monk weapon for you.\n\nCultivation Technique: Sword Qi. As a Bonus Action, you can expend 1 Focus Point to empower one weapon you are holding for 1 minute. The weapon becomes magical, and you gain a +1 bonus to attack rolls and damage rolls made with it. This bonus stacks with any existing bonus to attack rolls and damage rolls granted by the weapon.'];
  F['cult-refinement']=['Refinement','Your cultivation deepens, sharpening both your awareness and your mastery of practiced skills.\n\nVigilance. You gain a bonus to Initiative rolls equal to your Wisdom modifier.\n\nExpertise. You gain Expertise in one skill of your choice in which you have proficiency.'];
  F['cult-master']=['Master','Through continued cultivation, you refine your chosen path and unlock techniques that surpass ordinary martial training. Pick the same path you chose at level 3.'];
  F['cult-master:flowing']=['Path of the Flowing Water (Master)','Cultivation Bonus. When you use Deflect Attacks, you roll 2d8 in place of the 2d6 granted by your Cultivation Bonus.\n\nCultivation Technique: Crashing Wave. When you redirect an attack with Deflect Attacks, the target of the redirected attack must make the Dexterity saving throw as normal. On a failed save, the target takes damage equal to three rolls of your Martial Arts die. On a successful save, it takes half as much damage. This replaces the damage normally dealt by Deflect Attacks when redirecting the attack.'];
  F['cult-master:blade']=['Path of the Destructive Blade (Master)','Cultivation Bonus. When you activate Sword Qi, you can expend 2 Focus Points instead of 1. If you do, the bonus to attack rolls and damage rolls granted by Sword Qi is +2 instead of +1.\n\nCultivation Technique: Qi Slash. While Sword Qi is active, whenever you make an attack with the weapon enhanced by Sword Qi, you can replace that attack with a Qi Slash. Make a ranged weapon attack against a creature you can see within 30 feet of you. On a hit, the target takes Force damage equal to one roll of your Martial Arts die plus your Wisdom modifier. The bonuses to attack rolls and damage rolls granted by Sword Qi apply to this attack. The range of your Qi Slash increases to 60 feet when you reach Monk level 17.'];
  F['cult-ascendance']=['Ascendance','You have brought your cultivation to its highest expression, briefly surpassing the limits of your body and spirit.\n\nAs a Bonus Action, you enter an ascended state that lasts for 1 minute. While in this state, you gain the following benefits:\n- Your attacks ignore Resistance to the damage they deal.\n- Your Speed is doubled.\n- You gain a +2 bonus to AC.\n- You gain a +2 bonus to attack rolls and damage rolls.\n- You gain a number of Focus Points equal to your Proficiency Bonus.\n\nOnce you use this feature, you can\'t use it again until you finish a Long Rest.'];
  D.CH['cult-paths']={k:'opt',n:1,o:['cult-paths:flowing','cult-paths:blade']};
  D.CH['cult-refinement']={k:'exp',n:1};
  D.CH['cult-master']={k:'opt',n:1,o:['cult-master:flowing','cult-master:blade']}}
(function(){var _a=applyBoons;applyBoons=function(ed,D){_a(ed,D);applyCult(ed,D)}})();

/* locked options, and Master only offers the path you already have */
(function(){var _c=classChoices;classChoices=function(ed,cd,L,subId,o){var out=_c.apply(this,arguments);
  out.forEach(function(c){if(!c.opts)return;c.opts.forEach(function(op){if(CULT_LOCK[op.id])op.lock=CULT_LOCK[op.id]});
    if(/:cult-master$/.test(c.key)&&o==='u'){var have=c.opts.filter(function(op){var base=op.n.replace(/ \(Master\)$/,'');return S.feats.some(function(f){return f.n===base})});if(have.length)c.opts=have}});
  return out}})();
/* features that came from a locked option get marked, so the DM check can list them */
(function(){var _ap=applyChoices;applyChoices=function(c,ed,list,sel){var n0=(c.feats||[]).length;_ap(c,ed,list,sel);var D=srd(ed),names=[];
  list.forEach(function(ch){(sel[ch.key]||[]).forEach(function(id){if(CULT_LOCK[id]&&D.F[id])names.push(D.F[id][0])})});
  (c.feats||[]).slice(n0).forEach(function(f){if(names.indexOf(f.n)>=0)f.unl=1})}})();

/* the app part of each feature: Use / Roll buttons, toggles, resources */
var CULT_FX={
  'Path of the Flowing Water':{dice:'2d6',d2:'\n\nIn the app: Roll gives your 2d6 Deflect Attacks reduction.'},
  'Path of the Flowing Water (Master)':{dice:'2d8',d2:'\n\nIn the app: Roll gives your 2d8 Deflect Attacks reduction. Crashing Wave is three rolls of your Martial Arts die.'},
  'Path of the Destructive Blade':{act:'bonus',tg:[{n:'Sword Qi: +1 to hit and damage (1 minute)',on:0,atk:1,dmg:'1'}],onuse:[{k:'spend',r:'Focus Points',v:1},{k:'tog',v:'0'}],d2:'\n\nIn the app: Use spends 1 Focus Point and adds +1 to hit and damage on your attacks until you end it. It only counts for the empowered weapon, so ignore it on other attacks.'},
  'Path of the Destructive Blade (Master)':{dice:'1d10+wis',tg:[{n:'Sword Qi (2 Focus Points): +2 to hit and damage',on:0,atk:2,dmg:'2'}],onuse:[{k:'spend',r:'Focus Points',v:2},{k:'tog',v:'0'}],d2:'\n\nIn the app: Use spends 2 Focus Points for the +2 Sword Qi (end the +1 one if it\'s on). Roll is Qi Slash damage with a d10 Martial Arts die; it\'s a d12 at Monk 17.'},
  'Refinement':{inab:'wis',d2:'\n\nIn the app: your Wisdom modifier is added to Initiative.'},
  'Ascendance':{act:'bonus',tg:[{n:'Ascended (1 minute)',on:0,ac:2,atk:2,dmg:'2',speed:'@speed'}],onuse:[{k:'spend',r:'Ascendance',v:1},{k:'tog',v:'0'}],d2:'\n\nIn the app: Use spends it until your Long Rest and adds +2 AC, +2 to hit and damage and doubles your walking speed until you end it. Add the Focus Points equal to your Proficiency Bonus yourself.'}};
/* Ascendance is once per long rest (the auto reader would read "Focus Points equal to your Proficiency Bonus" as its uses) */
RMAN.unshift({re:/^Ascendance(?: \(|$)/,n:'Ascendance',m:'1',r:'l'});
function cultBase(n){return String(n||'').replace(/ \([^()]*\d+\)$/,'')}
function cultFx(c){(c.feats||[]).forEach(function(f){if(f.cfx)return;var bn=cultBase(f.n),x=CULT_FX[bn];if(!x)return;
  if((bn==='Refinement'||bn==='Ascendance')&&!/cultivation/i.test(f.d||''))return;
  f.cfx=1;f.cx=1;if(!f.cat)f.cat='class';['dice','act','inab'].forEach(function(k){if(x[k]!=null&&f[k]==null)f[k]=x[k]});
  if(x.crs&&!(f.crs||[]).length)f.crs=JSON.parse(JSON.stringify(x.crs));
  if(x.tg&&!(f.tg||[]).length)f.tg=JSON.parse(JSON.stringify(x.tg)).map(function(g){if(g.speed==='@speed')g.speed=N(c.speed)||30;return g});
  if(x.onuse&&!(f.onuse||[]).length)f.onuse=JSON.parse(JSON.stringify(x.onuse));
  if(x.d2&&String(f.d||'').indexOf('In the app:')<0)f.d=String(f.d||'')+x.d2})}
(function(){var _s=syncRes;syncRes=function(c){if(c&&c.feats)cultFx(c);return _s.apply(this,arguments)}})();
(function(){var _b=itemB;itemB=function(k){var v=_b(k);if(k==='init')fxSrc().forEach(function(t){if(t.inab&&ABILS.indexOf(t.inab)>=0)v+=mod(abv(t.inab))});return v}})();

/* DM check: qi pill and DM-unlocked paths */
(function(){var _d=dmHTML;dmHTML=function(){var h=_d(),fl=[];
  if(S.qipill)fl.push('Took a qi pill to multiclass into Monk without the Dex 13 / Wis 13 requirement.');
  S.feats.filter(function(f){return f.unl}).forEach(function(f){fl.push('Player marked "My DM unlocked this" for '+f.n+'.')});
  if(!fl.length)return h;var card='<div class="card dmflag"><b>Yun\'lian unlocks</b>'+fl.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+'</div>';
  var at=h.indexOf('<div class="card dm');return at<0?h+card:h.slice(0,at)+card+h.slice(at)}})();

document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act="cultunl"]');if(!b)return;e.stopPropagation();UNLK[b.dataset.v]=1;if(MOD)paintModal();else render()},true);

/* ---------- Executioner (Yun'lian homebrew Fighter subclass, 2014 and 2024) ---------- */
/* Subclasses that need the DM's OK: picking one in Level up asks for "My DM unlocked this". */
var SUBLOCK={'executioner':'Taught by the Retired Adventurer (Yun\'lian)'};
function applyExec(ed,D){if(!D||!D.classes||!D.F)return;var c=D.classes.filter(function(x){return x.id==='fighter'})[0];if(!c||!Array.isArray(c.subs))return;
  if(!c.subs.some(function(s){return s.id==='executioner'}))c.subs.push({id:'executioner',name:'Executioner',flavor:'Yun\'lian homebrew: end the fight in one strike',
    d:'"Why trade a hundred blows when one will do?"\n\nThe Executioner is a warrior of singular focus and terrifying power. Forgoing flourishes and drawn-out duels, they channel every ounce of strength, skill, and fury into one decisive strike. Where others wear down an enemy, the Executioner ends the fight in a heartbeat.',
    first:3,lv:{'3':['exe-execute','exe-vital','exe-merciless'],'7':['exe-killstreak'],'10':['exe-brutal'],'15':['exe-mobility'],'18':['exe-execution']}});
  var F=D.F;
  F['exe-execute']=['Execute','As a bonus action, you prepare a Powerful Blow aimed at a creature\'s vital point. the next time you hit a crature with a melee weapon attack using a weapon wielded in two hands before the end of this turn, you deal an extra 2d6 damage to the target. When you reach certain levels in this class the extra damage increases: at 7th level (4d6), 10th level (7d6), 15th level (10d6) and 18th level(13d6)\n\nYou can\'t make another attack during this turn.\n\nYou can only use this action a number of times equal to your proficiency modifier, you recover all uses on a short or long rest.'];
  F['exe-vital']=['Vital Strike','When you make a melee weapon attack, you can expend one use of Action surge to gain a +10 bonus to the attack roll.'];
  F['exe-merciless']=['Merciless','When you score a critical hit with a melee weapon wielded in two hands, you deal an extra 2d6 damage.'];
  F['exe-killstreak']=['Kill-Streak','Starting at 7th level, when you reduce a creature to 0 hit points with a melee weapon attack, you can use your bonus action to make one melee weapon attack against another creature within your reach. If this attack reduces the creature to 0 hit points, you can make another melee weapon attack as part of the same bonus action. You can continue making these attacks until one attack fails to reduce a creature to 0 hit points or there are no creatures within your reach.'];
  F['exe-brutal']=['Brutal Blow','Whenever you use the Execute feature, you ignore all resistance to damage until the end of your turn.'];
  F['exe-mobility']=['Combat Mobility','Whenever you reduce a creature to 0 hp, you can immediately move up to half your speed.'];
  F['exe-execution']=['Execution','When you use the Execute feature to hit a creature it becomes a critical hit.\n\nYou cannot use this feature again until you finish a long rest.']}
(function(){var _a=applyBoons;applyBoons=function(ed,D){_a(ed,D);applyExec(ed,D)}})();
RMAN.unshift({re:/^Execute(?: \(|$)/,n:'Execute',m:'pb',r:'s'},{re:/^Execution(?: \(|$)/,n:'Execution',m:'1',r:'l'});
function exeDice(c){var k=(c.classes||[]).filter(function(x){return x.id==='fighter'})[0],L=k?N(k.lvl):0;return L>=18?'13d6':L>=15?'10d6':L>=10?'7d6':L>=7?'4d6':'2d6'}
CULT_FX['Execute']={act:'bonus',onuse:[{k:'spend',r:'Execute',v:1}],d2:'\n\nIn the app: Use spends one Execute and rolls the extra damage for your Fighter level.'};
CULT_FX['Vital Strike']={onuse:[{k:'spend',r:'Action Surge',v:1}],d2:'\n\nIn the app: Use spends one Action Surge. Add the +10 to that attack roll yourself.'};
CULT_FX['Merciless']={dice:'2d6',d2:'\n\nIn the app: Roll gives the extra 2d6 on a two-handed melee crit.'};
(function(){var _f=cultFx;cultFx=function(c){(c.feats||[]).forEach(function(f){if(cultBase(f.n)==='Execute'&&!/vital point/i.test(f.d||''))f.cfx=1});_f(c);
  (c.feats||[]).forEach(function(f){if(cultBase(f.n)==='Execute'&&/vital point/i.test(f.d||'')){f.dice=exeDice(c)}})}})();
/* Level up: a locked subclass needs "My DM unlocked this" */
function subLocked(id){return !!SUBLOCK[id]&&!UNLK['sub:'+id]}
(function(){var _d=dmHTML;dmHTML=function(){var h=_d(),fl=[];(S.classes||[]).forEach(function(k){if(k.sub&&SUBLOCK[k.sub]){var cd=kDef(S,k),sb=cd&&(cd.subs||[]).filter(function(s){return s.id===k.sub})[0];
    fl.push((sb?sb.name:k.sub)+' needs the DM\'s OK ('+SUBLOCK[k.sub]+').'+(N(k.unl)?' Player marked "My DM unlocked this" at level up.':' Picked without the unlock tap (builder or older version).'))}});
  if(!fl.length)return h;var card='<div class="card dmflag"><b>Locked subclasses</b>'+fl.map(function(t){return '<p>'+esc(t)+'</p>'}).join('')+'</div>';
  var at=h.indexOf('<div class="card dm');return at<0?h+card:h.slice(0,at)+card+h.slice(at)}})();
