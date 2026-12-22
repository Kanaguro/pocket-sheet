/* ---------- v1.8: feature editor (like the item editor) and Boons from another world ---------- */
var FDR=[['','None'],['ones','Reroll 1s'],['twos','Reroll 1s and 2s'],['max','Max damage on crit']];
var FDM=[['','None'],['str','+ Strength'],['dex','+ Dexterity'],['con','+ Constitution'],['int','+ Intelligence'],['wis','+ Wisdom'],['cha','+ Charisma'],['pb','+ Proficiency bonus']];
var FOU=[['spend','Spend a resource'],['heal','Heal (formula)'],['temp','Temp HP (formula)'],['tog','Turn on an effect']];
function ftBlank(cat){return{n:'',d:'',cat:cat||'feat',cx:1,src:'',ty:'',pre:[],spc:0,isasi:0,qr:0,opt:0,cb:{},xae:{a:0,b:0,r:0},tg:[],asi:[],svb:{},acx:[],inadv:'',dmgm:'',advd:'',drr:'',bcd:'',
  skp:[],ske:[],skh:[],skb:[],skadv:[],rvi:{res:[],vul:[],imm:[],cim:[]},spl:[],act:'none',actc:'',dice:'',onuse:[],crv:'',crs:[],needres:'',by:'user'}}
function ftFill(f){var b=ftBlank(f.cat);Object.keys(b).forEach(function(k){if(f[k]==null)f[k]=JSON.parse(JSON.stringify(b[k]))});['rvi','xae'].forEach(function(k){Object.keys(b[k]).forEach(function(q){if(f[k][q]==null)f[k][q]=b[k][q]})});return f}
function feOpen(i){var f;if(i==null||i<0){f=ftBlank('feat');IE={kind:'feat',i:-1,it:f}}else{var src=S.feats[i];if(!src)return;f=ftFill(JSON.parse(JSON.stringify(src)));f.cx=1;IE={kind:'feat',i:i,it:f}}
  IEOPEN={basic:1};MOD='ie';paintModal()}
var SKN=function(){return SKILLS.map(function(k){return k[0]})};
function ftLevel(){var l=(S.classes||[]).reduce(function(a,c){return a+N(c.lvl)},0);return l||N(S.level)||1}
/* "1d10+wis", "2d6+pb", "1d20+level" -> numbers, then roll */
function ftExpr(x){return String(x||'').toLowerCase().replace(/\b(str|dex|con|int|wis|cha)\b/g,function(a){return '('+mod(abv(a))+')'}).replace(/\bpb\b/g,'('+pb()+')').replace(/\blevel\b/g,'('+ftLevel()+')').replace(/\((-?\d+)\)/g,function(m,n){return(+n<0?'':'+')+n}).replace(/\+\+/g,'+').replace(/\+-/g,'-').replace(/^\+/,'')}
function feHTML(){var t=IE.it,isNew=IE.i<0,h='',AB=ABILS.map(function(a){return[a,AN[a]]});
  h+='<div class="sheet tall iesheet" role="dialog" aria-modal="true" aria-label="'+(isNew?'New feature':'Edit feature')+'"><div class="sh-h"><h3>'+(isNew?'New feature':'Edit feature')+'</h3><button class="btn" data-act="iecancel">Cancel</button></div>';
  h+=xin('n','Name',{c:'wide',ph:'Enter feature name'})+'<div class="line">'+xsel('cat','Section',FCATS,{c:'grow'})+xin('ty','Type',{c:'grow',ph:'e.g. Boon, Feat, Fighting Style'})+'</div>'+xin('src','Source',{c:'wide',ph:'e.g. Boons from another world'})
    +'<label class="fld wide"><span>Description</span><textarea data-x="d" rows="7" placeholder="Enter full description">'+esc(t.d||'')+'</textarea></label>';
  var pre=(t.pre||[]).map(function(x,j){return '<div class="line" style="align-items:flex-end">'+xin('pre.'+j+'.n','Prerequisite',{c:'grow',ph:'e.g. Level 4, Str 13, a boon'})+'<button class="btn dng sm" data-act="iedel" data-l="pre" data-j="'+j+'">−</button></div>'}).join('')||'<p class="hint">No prerequisites.</p>';
  var b=pre+'<button class="btn" data-act="ierow" data-l="pre">+ Add prerequisite</button>'
    +xtog('spc','Includes spellcasting','Tags it as a spellcasting feature')+xtog('isasi','Ability Score Improvement','Mark this feature as an Ability Score Improvement')
    +xtog('qr','Quick reminder','Shows it at the top of the Basic tab so you don\'t forget it in combat')+xtog('opt','Optional feature','Marks it as optional')
    +'<div class="fld" style="margin-top:8px"><span>Action type</span></div>'+xchips('act',IACT,1)+(t.act==='custom'?xin('actc','Custom activation',{c:'wide',ph:'e.g. 1 minute, when an ally drops'}):'')
    +'<p class="hint" style="margin:4px 0 0">Action, Bonus Action and Reaction features show up in those lists on the Basic tab.</p>'
    +xsel('needres','Only works while this resource has uses left',[['','Always on']].concat((S.res||[]).filter(function(r){return(r.t||'counter')==='counter'}).map(function(r){return[r.n,r.n]})).concat(t.needres&&!(S.res||[]).some(function(r){return r.n===t.needres})?[[t.needres,t.needres]]:[]),{c:'wide'});
  h+=xgrp('basic','Basics',[t.ty,t.act&&t.act!=='none'?(IACT.filter(function(x){return x[0]===t.act})[0]||['',''])[1]:''].filter(Boolean).join(' · '),b);
  /* rolls and on use */
  var ou=(t.onuse||[]).map(function(x,j){var r='<div class="iecard"><div class="line" style="align-items:flex-end">'+xsel('onuse.'+j+'.k','When you tap Use',FOU,{c:'grow'})+'<button class="btn dng sm" data-act="iedel" data-l="onuse" data-j="'+j+'">−</button></div>';
    if(x.k==='spend')r+='<div class="line">'+xsel('onuse.'+j+'.r','Resource',(S.res||[]).filter(function(q){return(q.t||'counter')==='counter'}).map(function(q){return[q.n,q.n]}).concat((t.crs||[]).filter(function(q){return q&&q.n}).map(function(q){return[q.n,q.n]})).filter(function(v,ix,arr){return arr.map(function(z){return z[0]}).indexOf(v[0])===ix}).concat(x.r&&!(S.res||[]).some(function(q){return q.n===x.r})&&!(t.crs||[]).some(function(q){return q.n===x.r})?[[x.r,x.r]]:[]),{c:'grow'})+xin('onuse.'+j+'.v','Amount',{num:1,c:'s'})+'</div>';
    else if(x.k==='tog')r+=xsel('onuse.'+j+'.v','Effect',(t.tg||[]).map(function(g,gi){return[String(gi),g.n||'Effect '+(gi+1)]}),{c:'wide'});
    else r+=xin('onuse.'+j+'.v','Formula',{c:'wide',ph:'e.g. 1d8+wis'});return r+'</div>'}).join('')||'<p class="hint">Effects applied when you tap Use on this feature, like spending 1 Spirituality and turning Spirit Vision on.</p>';
  h+=xgrp('roll','Dice formula and On use',[t.dice,(t.onuse||[]).length?t.onuse.length+' on-use effect'+(t.onuse.length===1?'':'s'):''].filter(Boolean).join(' · '),
    xin('dice','Dice formula',{c:'wide',ph:'e.g. 1d10+wis, 2d6+pb'})+'<p class="hint">Adds a Roll button on the feature. You can use str, dex, con, int, wis, cha, pb and level.</p>'+ou+'<button class="btn" data-act="ierow" data-l="onuse">+ Add effect</button>');
  /* resources */
  var cr=(t.crs||[]).map(function(x,j){return '<div class="line" style="align-items:flex-end">'+xin('crs.'+j+'.n','Resource',{c:'grow',ph:'e.g. Spirituality'})+xin('crs.'+j+'.mx','Uses',{num:1,c:'s'})+xsel('crs.'+j+'.rc','Refills',IRC,{c:'s2'})+'<button class="btn dng sm" data-act="iedel" data-l="crs" data-j="'+j+'">−</button></div>'}).join('');
  h+=xgrp('crs','Resources',(t.crs||[]).length?t.crs.map(function(x){return x.n+' '+x.mx}).join(', '):'',
    xin('crv','Custom resource value',{nm:1,ph:'A number you track on this feature'})+cr+'<p class="hint">Uses that get spent and recovered, like Spirituality or Ki Points. They show under Resources.</p><button class="btn" data-act="ierow" data-l="crs">+ New resource</button>');
  /* bonuses */
  var cbk=Object.keys(t.cb||{}).filter(function(k){return t.cb[k]!=null});
  h+=xgrp('cb','Character bonuses',cbk.length?cbk.map(function(k){return(ICB.filter(function(x){return x[0]===k})[0]||[k,k])[1].replace(/ \(.*\)$/,'')}).join(', '):'None selected',
    xchips('_cbsel',ICB.map(function(k){return[k[0],k[1]]}))+cbk.map(function(k){var lb=(ICB.filter(function(x){return x[0]===k})[0]||[k,k])[1];return '<div class="line" style="align-items:flex-end">'+xin('cb.'+k,lb,{num:1,c:'grow'})+'</div>'}).join(''));
  h+=xgrp('xae','Extra action economy',[N(t.xae.a)?'+'+N(t.xae.a)+' action':'',N(t.xae.b)?'+'+N(t.xae.b)+' bonus':'',N(t.xae.r)?'+'+N(t.xae.r)+' reaction':''].filter(Boolean).join(', '),
    '<div class="grid3">'+xin('xae.a','Extra actions',{num:1})+xin('xae.b','Extra bonus actions',{num:1})+xin('xae.r','Extra reactions',{num:1})+'</div><p class="hint">Shown as a reminder on the feature.</p>');
  var tg=(t.tg||[]).map(function(x,j){return '<div class="iecard"><div class="line" style="align-items:flex-end">'+xin('tg.'+j+'.n','Effect name',{c:'grow',ph:'e.g. Spirit Vision (10 min)'})+'<button class="btn dng sm" data-act="iedel" data-l="tg" data-j="'+j+'">−</button></div>'+xtog('tg.'+j+'.on','On right now')
    +'<div class="grid3">'+ITGK.map(function(k){return xin('tg.'+j+'.'+k[0],k[1],k[0]==='dmg'?{ph:'1d6 fire'}:{num:1})}).join('')+xin('tg.'+j+'.abl','All ability scores',{num:1})+'</div>'
    +'<div class="fld"><span>Skills it affects</span></div>'+xchips('tg.'+j+'.sks',SKN())+'<div class="line">'+xin('tg.'+j+'.skv','Bonus to those skills',{num:1,c:'grow'})+'</div>'+xtog('tg.'+j+'.adv','Advantage on those skills')+'</div>'}).join('')||'<p class="hint">Effects you switch on and off, like Rage or Spirit Vision. Toggle them here, with On use, or in Attack modifiers.</p>';
  h+=xgrp('tg','Toggleable effects',(t.tg||[]).length?t.tg.map(function(x){return x.n}).filter(Boolean).join(', '):'',tg+'<button class="btn" data-act="ierow" data-l="tg">+ Add effect</button>');
  var asi=(t.asi||[]).map(function(x,j){return '<div class="line" style="align-items:flex-end">'+xsel('asi.'+j+'.a','Ability',AB,{c:'grow'})+xsel('asi.'+j+'.m','How',[['add','Add'],['set','Set to']],{c:'s2'})+xin('asi.'+j+'.v','Value',{num:1,c:'s'})+'<button class="btn dng sm" data-act="iedel" data-l="asi" data-j="'+j+'">−</button></div>'}).join('')||'<p class="hint">For things like +2 Charisma. Your typed scores stay the same; the sheet uses the raised score.</p>';
  h+=xgrp('asi','Ability score increases',(t.asi||[]).length?itFxText({asi:t.asi}):'',asi+'<button class="btn" data-act="ierow" data-l="asi">+ Add increase</button>');
  h+=xgrp('svb','Saving throw bonuses',ABILS.filter(function(a){return N(t.svb[a])}).map(function(a){return fmt(N(t.svb[a]))+' '+a.toUpperCase()}).join(', '),
    '<div class="grid3">'+ABILS.map(function(a){return xin('svb.'+a,AN[a],{num:1})}).join('')+'</div>');
  h+=xgrp('ac','Armor class bonus',(t.acx||[]).length?'+ '+t.acx.map(function(a){return a.toUpperCase()}).join(' + '):'',
    '<p class="hint" style="margin-top:0">Adds the modifier of each ability you pick to your AC (like Unarmored Defense). Only with Auto AC on.</p>'+xchips('acx',AB));
  /* skills */
  h+=xgrp('sk','Skill proficiencies',[(t.skp||[]).length?t.skp.length+' proficient':'',(t.ske||[]).length?t.ske.length+' expertise':'',(t.skh||[]).length?t.skh.length+' half':'',(t.skb||[]).length?t.skb.length+' bonuses':'',(t.skadv||[]).length?t.skadv.length+' advantage':''].filter(Boolean).join(', ')||'None selected',
    '<div class="fld"><span>Proficient skills</span></div>'+xchips('skp',SKN())+'<div class="fld" style="margin-top:8px"><span>Expertise</span></div>'+xchips('ske',SKN())
    +'<div class="fld" style="margin-top:8px"><span>Half proficiency skills</span></div>'+xchips('skh',SKN())
    +'<div class="fld" style="margin-top:8px"><span>Skill or ability check bonuses</span></div>'+((t.skb||[]).map(function(x,j){return '<div class="line" style="align-items:flex-end">'+xsel('skb.'+j+'.s','Skill or ability',SKILLS.map(function(k){return[k[0],k[0]]}).concat(AB.map(function(a){return[a[0],a[1]+' checks']})),{c:'grow'})+xin('skb.'+j+'.v','Bonus',{num:1,c:'s'})+'<button class="btn dng sm" data-act="iedel" data-l="skb" data-j="'+j+'">−</button></div>'}).join(''))+'<button class="btn" data-act="ierow" data-l="skb">+ Add check bonus</button>'
    +'<div class="fld" style="margin-top:8px"><span>Advantage on</span></div>'+xchips('skadv',SKN().map(function(n){return[n,n]}).concat(AB.map(function(a){return[a[0],a[1]+' checks']}))));
  /* combat */
  h+=xgrp('cmb','Combat',[t.inadv?'initiative '+t.inadv:'',t.dmgm?'damage '+(FDM.filter(function(x){return x[0]===t.dmgm})[0]||['',''])[1]:'',t.drr?(FDR.filter(function(x){return x[0]===t.drr})[0]||['',''])[1]:'',t.bcd?'crit +'+t.bcd:''].filter(Boolean).join(', '),
    xsel('inadv','Initiative advantage',[['','None'],['adv','Advantage'],['dis','Disadvantage']])+xsel('dmgm','Damage roll modifier',FDM)+'<p class="hint">Adds to the damage of all your attacks.</p>'
    +xin('advd','Attack advantage dice',{nm:1,ph:'Leave empty for the standard 2'})+xsel('drr','Damage reroll',FDR)+xin('bcd','Bonus critical damage',{ph:'e.g. 1d8 piercing'})
    +'<p class="hint">The app doesn\'t roll attacks, so advantage dice, rerolls and crit damage show as reminders on the feature.</p>');
  var rv=[['res','Resistances'],['vul','Vulnerabilities'],['imm','Immunities']].map(function(k){return '<div class="fld"><span>'+k[1]+'</span></div>'+xchips('rvi.'+k[0],IDMG)}).join('')+'<div class="fld"><span>Condition immunities</span></div>'+xchips('rvi.cim',CONDS);
  var rvn=['res','vul','imm','cim'].reduce(function(a,k){return a+(t.rvi[k]||[]).length},0);
  h+=xgrp('rvi','Resistances / Vulnerabilities / Immunities',rvn?rvn+' selected':'None selected',rv);
  var spn=uniq((allSpells()||[]).map(function(s){return s.bn})).sort();
  var sp=(t.spl||[]).map(function(x,j){return '<div class="line" style="align-items:flex-end">'+xin('spl.'+j+'.n','Spell',{c:'grow',ph:'Start typing a spell'}).replace('autocomplete="off"','autocomplete="off" list="iespl"')+'<button class="btn dng sm" data-act="iedel" data-l="spl" data-j="'+j+'">−</button></div>'}).join('')||'<p class="hint">No spells attached to this feature.</p>';
  h+=xgrp('spl','Attached spells',(t.spl||[]).length?t.spl.map(function(x){return x.n}).filter(Boolean).join(', '):'none',sp+'<datalist id="iespl">'+spn.map(function(n){return '<option value="'+esc(n)+'">'}).join('')+'</datalist><button class="btn" data-act="ierow" data-l="spl">+ Add spell</button><p class="hint">Attached spells go on your Spells tab tagged Granted and don\'t count against your limits.</p>');
  h+='<div class="sh-f">'+(isNew?'':'<button class="btn dng" data-act="iedelit" data-confirm="1">Delete feature</button>')+'<button class="btn pri" data-act="iesave">'+(isNew?'Add feature':'Save')+'</button></div></div>';
  return h}
function feSave(){var t=IE.it;t.n=String(t.n||'').trim();if(!t.n){toastErr('Give the feature a name first');return}
  t.cx=1;itId(t);
  ['pre','tg','asi','spl','crs','skb','onuse'].forEach(function(l){t[l]=(t[l]||[]).filter(function(x){return x&&(l==='asi'?1:l==='skb'?x.s&&N(x.v):l==='onuse'?x.k:String(x.n||'').trim())})});
  if(IE.i<0){S.feats.push(t);IE.i=S.feats.length-1;OPEN[S.id+'fg'+t.cat]=1}else S.feats[IE.i]=t;
  ftSpells(t);syncRes(S);var nm=t.n;IE=null;MOD=null;touch();paintModal();render();show(nm,'Saved','Check the Features list')}
function ftSpells(t){itId(t);var want=(t.spl||[]).map(function(x){return itSpellName(x&&x.n)}).filter(Boolean);
  S.sp.list=S.sp.list.filter(function(s){return !(s.iid===t.id&&want.indexOf(s.n)<0)});
  want.forEach(function(n){addSpellTo(S,n,1);S.sp.list.forEach(function(x){if(x.n===n&&!x.iid){x.tags=uniq((x.tags||[]).concat(['Granted']));x.from=t.n;x.iid=t.id;x.nc=1}})})}
function feDelete(){if(IE.i>=0){var t=S.feats[IE.i];S.feats.splice(IE.i,1);if(t&&t.id)S.sp.list=S.sp.list.filter(function(s){return s.iid!==t.id})}IE=null;MOD=null;touch();paintModal();render()}
/* Use: spend resources, heal, temp HP, switch effects on */
function feUse(i){var f=S.feats[i];if(!f)return;var msg=[],R=S.res||[];
  var need=(f.onuse||[]).filter(function(x){return x.k==='spend'});
  for(var k=0;k<need.length;k++){var r=R.filter(function(q){return q.n===need[k].r})[0];if(r&&N(r.max)-N(r.used)<Math.max(1,N(need[k].v))){toastErr('Not enough '+r.n+' ('+(N(r.max)-N(r.used))+' left)');return}}
  (f.onuse||[]).forEach(function(x){if(x.k==='spend'){var r=R.filter(function(q){return q.n===x.r})[0];if(r){var v=Math.max(1,N(x.v));r.used=N(r.used)+v;msg.push('−'+v+' '+r.n+' ('+(N(r.max)-N(r.used))+' left)')}}
    else if(x.k==='heal'){var g=rollExpr(ftExpr(x.v));if(g){var hh=Math.max(0,g.total);S.hp.cur=Math.min(hpMax(),N(S.hp.cur)+hh);msg.push('healed '+hh)}}
    else if(x.k==='temp'){var g2=rollExpr(ftExpr(x.v));if(g2){S.hp.temp=Math.max(N(S.hp.temp),g2.total);msg.push(g2.total+' temp HP')}}
    else if(x.k==='tog'){var tg=(f.tg||[])[+x.v];if(tg){tg.on=1;msg.push(tg.n+' on')}}});
  if(f.dice){var g3=rollExpr(ftExpr(f.dice));if(g3)msg.unshift('rolled '+g3.total)}
  show(f.n,'Used',msg.join(', ')||'Done');touch();render()}
function feRoll(i){var f=S.feats[i];if(!f||!f.dice)return;var g=rollExpr(ftExpr(f.dice));if(!g){toastErr('Can\'t roll "'+f.dice+'"');return}show(f.n,g.total,g.detail||'')}
function ftSummary(f){var o=[];if(f.ty)o.push(f.ty);if(N(f.spc))o.push('Spellcasting');if(N(f.isasi))o.push('Ability Score Improvement');if(N(f.opt))o.push('Optional');
  if(f.act&&f.act!=='none')o.push(f.act==='custom'?(f.actc||'Custom'):(IACT.filter(function(x){return x[0]===f.act})[0]||['',''])[1]);
  var fx=itFxText(f);if(fx)o.push(fx);ABILS.forEach(function(a){if(f.svb&&N(f.svb[a]))o.push(fmt(N(f.svb[a]))+' '+a.toUpperCase()+' saves')});
  if((f.skp||[]).length)o.push('Proficient: '+f.skp.join(', '));if((f.ske||[]).length)o.push('Expertise: '+f.ske.join(', '));if((f.skh||[]).length)o.push('Half proficiency: '+f.skh.join(', '));
  if((f.skadv||[]).length)o.push('Advantage: '+f.skadv.map(function(x){return AN[x]?AN[x]+' checks':x}).join(', '));if((f.acx||[]).length)o.push('AC + '+f.acx.map(function(a){return a.toUpperCase()}).join(' + '));
  if(f.inadv)o.push(f.inadv==='adv'?'Advantage on initiative':'Disadvantage on initiative');if(f.dmgm)o.push('Damage '+(FDM.filter(function(x){return x[0]===f.dmgm})[0]||['',''])[1]);
  if(f.advd)o.push(f.advd+' dice on advantage');if(f.drr)o.push((FDR.filter(function(x){return x[0]===f.drr})[0]||['',''])[1]);if(f.bcd)o.push('Crits +'+f.bcd);
  if(f.xae){if(N(f.xae.a))o.push('+'+N(f.xae.a)+' action');if(N(f.xae.b))o.push('+'+N(f.xae.b)+' bonus action');if(N(f.xae.r))o.push('+'+N(f.xae.r)+' reaction')}
  if(f.needres)o.push('Works while you have '+f.needres+' left'+(ftActive(f)?'':' (none left now)'));if(f.crv!==''&&f.crv!=null)o.push('Value: '+f.crv);
  if((f.pre||[]).length)o.push('Needs: '+f.pre.map(function(p){return p.n}).join(', '));return o}

/* feature cards: info first, Edit details opens the editor */
featRow=function(t,i){var o=isOpen('f'+i),first=clean(t.d||'').replace(/\s+/g,' ').slice(0,70);
  var body='';if(o){var sm=N(t.cx)?ftSummary(t):[];
    body='<div class="ftbody">'+(String(t.d||'').trim()?mdTxt(String(t.d)):'<p class="empty">No description yet.</p>')+(sm.length?'<p class="hint ftfx">'+esc(sm.join(' · '))+'</p>':'')
      +(t.boon?ftProgHTML(t,i):'')
      +'<div class="btns">'+(t.dice?'<button class="btn" data-act="feroll" data-i="'+i+'">Roll '+esc(t.dice)+'</button>':'')+((t.onuse||[]).length?'<button class="btn pri" data-act="feuse" data-i="'+i+'">Use</button>':'')
      +'<button class="btn" data-act="feopen" data-i="'+i+'">Edit details</button><button class="btn" data-act="fhide" data-i="'+i+'">'+(t.hid?'Unhide':'Hide from sheet')+'</button></div></div>'}
  return '<div class="item"><button class="who2" data-act="opn" data-lp="f'+i+'" data-id="f'+i+'" aria-expanded="'+o+'"><b>'+esc(t.n||'New feature')+provBadge('ft',t)+'</b>'+featTag(t.n)+(N(t.qr)?'<i class="tg lk">Reminder</i>':'')+(o?'':'<small>'+esc(first)+(t.d&&t.d.length>70?'…':'')+'</small>')+'</button>'
    +delBar('f'+i,'feats',i,t.n||'this feature')+body+'</div>'};
(function(){var _fs=featSec;featSec=function(){var h=_fs();h=h.replace('<span class="btns"><button class="btn" data-act="fpick">Pick a feat</button></span>','<span class="btns"><button class="btn" data-act="fpick">Pick a feat</button><button class="btn" data-act="fenew">+ Add</button></span>');
  return h.replace(/<button class="btn" data-act="fadd" data-c="[a-z]+" aria-label="[^"]*">\+ Add<\/button>/g,'').replace('None yet. Tap Pick a feat.','None yet. Tap Pick a feat or + Add.')}})();
/* quick reminders at the top of the Basic tab */
function ftRemHTML(){var L=(S.feats||[]).map(function(f,i){return[f,i]}).filter(function(x){return N(x[0].qr)&&!x[0].hid});if(!L.length)return '';
  return '<div class="ftrem"><span class="note">Reminders</span>'+L.map(function(x){return '<button class="chip" data-act="feremind" data-i="'+x[1]+'">'+esc(x[0].n)+'</button>'}).join('')+'</div>'}

/* ---------- Boons from another world (the group's homebrew, text kept as written) ---------- */
var BOONS={
 seer:{n:'Seer',sp:3,parts:[
  {n:'Seer\'s Spirit Vision',d:'You can use spirit vision to see through the spirit realm, while this is activated their insight and arcana has an additional +2. This cost 1 spirituality to activate for 10 minutes. Seers spend a bonus action to activate this during battle.',act:'bonus',tg:[{n:'Spirit Vision (10 minutes)',on:0,sks:['Insight','Arcana'],skv:2}],onuse:[{k:'spend',r:'Spirituality',v:1},{k:'tog',v:'0'}]},
  {n:'Divination Arts (Seer)',d:'You can use this unique type of magic. Uses 1 spirituality.',dice:'1d20',onuse:[{k:'spend',r:'Spirituality',v:1}]},
  {n:'Danger Intuition',d:'For 2 spirituality you can add +2 to your initiative roll, whenever one starts.',tg:[{n:'Danger Intuition (this initiative)',on:0,init:2}],onuse:[{k:'spend',r:'Spirituality',v:2},{k:'tog',v:'0'}]}]},
 apprentice:{n:'Apprentice',sp:5,parts:[
  {n:'Door Opening',d:'You can pass through walls and other big obstacles by opening a ghostly- blue incorporeal light that takes the shape of a door, but they cannot bring others to pass through. This cost 2 spirituality and an action in battle.',act:'action',onuse:[{k:'spend',r:'Spirituality',v:2}]},
  {n:'Force Opening',d:'You can open any locks that doesn\'t have any magical means that prevents access, as well being able to cast [knock] for 1 spirituality.',spl:[{n:'Knock'}],onuse:[{k:'spend',r:'Spirituality',v:1}]},
  {n:'Spirit Vision (Apprentice)',d:'You can use spirit vision to see through the spirit realm. This cost 1 spirituality to activate for 10 minutes and an action.',act:'action',onuse:[{k:'spend',r:'Spirituality',v:1}]}]},
 spectator:{n:'Spectator',sp:2,parts:[
  {n:'Body Language Analysis',d:'You can read peoples lips regardless of distance as long as you can see them, you can also gain advantage on insight checks for 1 minute using 1 spirituality.',tg:[{n:'Insight advantage (1 minute)',on:0,sks:['Insight'],adv:1}],onuse:[{k:'spend',r:'Spirituality',v:1},{k:'tog',v:'0'}]},
  {n:'Enhanced Mental Attributes',d:'saving throws that involves the your mind has an additional +2, as long as you have spirituality left.',svb:{int:2,wis:2,cha:2},needres:'Spirituality'},
  {n:'Observe',d:'Removes the limit on which how far you can see (2 miles) turning your eyes into telescope, they cannot be blinded, unless it is magical.\n\nDM ruling: no distance limit, but you still can\'t see through walls.'}]},
 bard:{n:'Bard',sp:3,parts:[
  {n:'Enhancement',d:'when you sing, you can strengthen your allies and yourself, increasing all your stats by 1 (does not exceed 20), the stats can only be raised once, this lasts for 1 hour and costs 1 spirituality.',act:'action',tg:[{n:'Enhancement song (1 hour)',on:0,abl:1}],onuse:[{k:'spend',r:'Spirituality',v:1},{k:'tog',v:'0'}]},
  {n:'Bardic Inspiration (Boon)',d:'you are also able to use [Bardic inspiration] that cost 1 spirituality to use, and the spells die stays at d6.',act:'bonus',dice:'1d6',onuse:[{k:'spend',r:'Spirituality',v:1}]}]},
 reader:{n:'Reader',sp:10,parts:[
  {n:'Divination Arts (Reader)',d:'you can use this unique type of magic. Uses 1 spirituality.\n\nFavored: Your divination arts has an additional +2 on their rolls.',dice:'1d20+2',onuse:[{k:'spend',r:'Spirituality',v:1}]},
  {n:'Photographic Memory',d:'You have advantage on your Nature, Religion, and History as long as you have Spirituality left.',skadv:['Nature','Religion','History'],needres:'Spirituality'}]},
 assassin:{n:'Assassin',sp:3,parts:[
  {n:'Cunning Action',d:'You can use vanilla dungeons and dragons\' cunning actions as long as you have spirituality.\n\nCunning Action: on your turn, take the Dash, Disengage or Hide action as a bonus action.',act:'bonus',needres:'Spirituality'},
  {n:'Feather Fall',d:'You do not receive fall damage, unless it exceeds 100 feet.'},
  {n:'Strike',d:'For 3 spirituality, you can charge any of your attack, hitting this attack will double its damage. Must activate before rolling to hit. Uses free action.',act:'custom',actc:'Free action',tg:[{n:'Strike charged (next hit: double damage)',on:0}],onuse:[{k:'spend',r:'Spirituality',v:3},{k:'tog',v:'0'}]},
  {n:'Predator Eye',d:'for 1 spirituality, you can enhance their vision with the [Darkvision] spell, for only 10 minutes. This does not use an action.',spl:[{n:'Darkvision'}],tg:[{n:'Predator Eye: Darkvision (10 minutes)',on:0}],onuse:[{k:'spend',r:'Spirituality',v:1},{k:'tog',v:'0'}]}]},
 hunter:{n:'Hunter',sp:3,parts:[
  {n:'Trap Knowledge',d:'When doing checks that involves traps or survival, you can have additional +2 for those rolls for 1 spirituality.',tg:[{n:'Trap Knowledge: +2 Survival (this roll)',on:0,sks:['Survival'],skv:2}],onuse:[{k:'spend',r:'Spirituality',v:1},{k:'tog',v:'0'}]},
  {n:'Hunter\'s Otherworldly Body',d:'Your melee attacks deal an additional 1d4, their speed has an additional +15 feet, and after their turn Hunters heal according to their proficiency bonus, as long as you have spirituality left.\n\nIn the app: the +15 ft speed is added for you. Add the 1d4 to melee damage and heal your proficiency bonus after your turn yourself.',needres:'Spirituality',cb:{speed:15}}]},
 corpse:{n:'Corpse Collector',sp:5,parts:[
  {n:'Corpse Characteristics',d:'Your body has low body temperature and develops a gloomy presence. Undead and spirits will not attack you unless the undead is being controlled, you have resistance to acid, poison, necrotic damage.',rvi:{res:['Acid','Poison','Necrotic'],vul:[],imm:[],cim:[]}},
  {n:'Legacy Knowledge',d:'granted knowledge by death himself. for 1 spirituality, you can ask a corpse one question, and the corpse will answer truthfully.',onuse:[{k:'spend',r:'Spirituality',v:1}]},
  {n:'Corpse Collector\'s Spirit Vision',d:'you can use spirit vision to see through the Spirit realm, Etherial Plane, and Shadowfell. This cost 1 spirituality to activate for 10 minutes and an action.',act:'action',tg:[{n:'Spirit Vision (10 minutes)',on:0}],onuse:[{k:'spend',r:'Spirituality',v:1},{k:'tog',v:'0'}]}]},
 sailor:{n:'Sailor',sp:3,parts:[
  {n:'Phantom Scales',d:'You can grow scales in your skin, your Armor class is set to 18 and lasting for 1 minute. This cost 1 spirituality and a bonus action in battle.\n\nIn the app: while it\'s on, your AC shows 18 (or your normal AC if that\'s higher).',act:'bonus',tg:[{n:'Phantom Scales: AC 18 (1 minute)',on:0,acset:18}],onuse:[{k:'spend',r:'Spirituality',v:1},{k:'tog',v:'0'}]},
  {n:'Aquatic Attributes',d:'your swimming speed is double their walking speed and can breathe in water as long as you have spirituality.',needres:'Spirituality'},
  {n:'Sailor\'s Night Vision',d:'you have the ability to see 60 ft. in the dark, and this can increase to 120ft if the sailor is underwater.\n\nIn the app: counts as Darkvision 60 ft. (120 ft. underwater).'}]},
 supplicant:{n:'Secret Supplicant',sp:1,parts:[
  {n:'Inferior Divination Arts',d:'you can use this unique type of magic, but it has -5 whenever you roll for this. Uses 1 spirituality.',dice:'1d20-5',onuse:[{k:'spend',r:'Spirituality',v:1}]},
  {n:'Mystical Knowledge',d:'You are bestowed an amount of knowledge beyond the universe. For 1 spirituality you can ask the DM directly for 1 question, and the Dm must answer.',onuse:[{k:'spend',r:'Spirituality',v:1}]},
  {n:'High Spirituality',d:'You can detect mysterious and horrible existences in a 300 ft radius, providing you some safety. you are also able to detect if someone is a higher level than you (if that someone doesn\'t have the means conceal their level).'},
  {n:'Danger Intuition',d:'if there is a higher level than you in a battle then you gain +2 on initiative.\n\nIn the app: tap Use when a higher level is in the battle, then end it after.',tg:[{n:'Danger Intuition: +2 initiative',on:0,init:2}],onuse:[{k:'tog',v:'0'}]}]},
 sleepless:{n:'Sleepless',sp:2,parts:[
  {n:'Nocturnality',d:'You can see normally in darkness, and additionally you only need to rest for 2 hours for long rest. So, a short rest will fully recover you.'},
  {n:'Inferior Spirit Vision',d:'You can use spirit vision to see through the spirit realm. This cost 1 spirituality to activate for 6 seconds and an action during battle.',act:'action',tg:[{n:'Spirit Vision (6 seconds)',on:0}],onuse:[{k:'spend',r:'Spirituality',v:1},{k:'tog',v:'0'}]},
  {n:'Inferior Divination Arts',d:'You can use this unique type of magic, but it has -5 whenever you roll for this. Uses 1 spirituality.',dice:'1d20-5',onuse:[{k:'spend',r:'Spirituality',v:1}]}]},
 marauder:{n:'Marauder',sp:2,parts:[
  {n:'Night Vision',d:'ability to see 60 ft. in the dark\n\nIn the app: counts as Darkvision 60 ft.'},
  {n:'Greed',d:'You can Percieve valuable things within 300 ft radius of you, and can you estimate how valuable it is.'},
  {n:'Steal',d:'For 1 spirituality and an action, you can steal an Item by looking at it, and grabbing it in the air, unless that item is being held magically or has other means to prevent being stolen.',act:'action',onuse:[{k:'spend',r:'Spirituality',v:1}]}]},
 warrior:{n:'Warrior',sp:3,parts:[
  {n:'Strength Transcendency',d:'As a reaction whenever you roll to hit with a weapon or unarmed strike, you gain +2 if you have spirituality left.\n\nIn the app: +2 is added to your attack rolls while you have Spirituality.',act:'reaction',needres:'Spirituality',cb:{atk:2}},
  {n:'Combat Mastery',d:'For 1 spirituality, whenever you attacked with your weapon and you have already used your weapon mastery, you can use it again.',onuse:[{k:'spend',r:'Spirituality',v:1}]},
  {n:'Combat Versatility',d:'you gain proficiency to any weapon you use if you have spirituality left.\n\nIn the app: ignore the Not proficient warning on weapons while you have Spirituality.',needres:'Spirituality'}]},
 monster:{n:'Monster',sp:3,parts:[
  {n:'Divine Spirit Vision',d:'You can use spirit vision to see through the Spirit Realm. Does not cost spirituality and is always active.'},
  {n:'High Spirituality',d:'You can detect mysterious and horrible existences in a 300 ft radius, providing you some safety. you are also able to detect if someone is a higher level than them (if that someone doesn\'t have the means conceal their level).'},
  {n:'Uncontrollable Mutter',d:'You can hear above the table breaking the 4th wall, For 1 spirituality and an action you can ask a person above the table including the DM, and they must answer truthfully.',act:'action',onuse:[{k:'spend',r:'Spirituality',v:1}]}]},
 pryer:{n:'Mystery Pryer',sp:0,parts:[
  {n:'Mystery Pryer\'s Divination Arts',d:'You can use this unique type of magic. Uses no spirituality and does not use an action.',dice:'1d20'},
  {n:'Mystery Pryer\'s Spirit Vision',d:'You can use spirit vision to see through the spirit real, etherial plane, Shadowfell, and feywild. This cost no spirituality and no action to activate and deactivates until you do so.',tg:[{n:'Spirit Vision',on:0}],onuse:[{k:'tog',v:'0'}]},
  {n:'Eyes of Mystery Prying',d:'Burdened by knowledge, you see thing too much for a beyonder to bear. Every Dawn, Zenith, Dusk, and Nadir, you roll a d4, the results are the following:\n\n1 – You get true sight until the next time you roll.\n2 – You are only able to see through the feywild and whenever you start a round you need to roll a saving throw (DC 10) or you skip your turn, this lasts until the next time you roll.\n3 – You are only able to see in the dark, as the light and dark reverses in your vision, light condition reverses for you. This lasts until the next time you roll.\n4 – You are forced to see forbidden knowledge, you take 2d8 damage and be blind until the next time you roll.',act:'custom',actc:'Dawn, Zenith, Dusk and Nadir',dice:'1d4'}]},
 savant:{n:'Savant',sp:3,parts:[
  {n:'Recall',d:'For 1 spirituality and a reaction, you can enhance your magic and study actions has an additional +3.',act:'reaction',onuse:[{k:'spend',r:'Spirituality',v:1}]},
  {n:'Knowledge',d:'You gain an additional +2 whenever you craft and enchant and item, as long as you have spirituality left.',needres:'Spirituality'}]}};
var BOON_NOTE='These boons originate from a world beyond our own, promising unimaginable power to those who dare to walk this path. Yet power comes at a terrible price, for madness awaits alongside every step toward ascension.\n\nDivination Arts: a form of ritual magic that allows its practitioners to prepare rituals using offerings and prayers to a god. The practitioner must make an appropriate offering and perform the ritual before rolling against a DC determined by the nature and difficulty of their request. The outcome of the roll determines the severity of the price they must pay for the divine intervention.\n\nLeveling: to level up a boon, its user must act in accordance with the very nature of the boon. Progression is measured in percentages. Each qualifying act may grant 1 to 2% progress toward the next level. Once progress reaches 100%, the user may advance their boon to the next level.\n\nOne boon per character. Spirituality refills on a long rest.';
function applyBoons(ed,D){if(ed!=='2024'||!D||!D.FT)return;Object.keys(BOONS).forEach(function(k){var b=BOONS[k];D.FT['boon-'+k]={n:'Boon: '+b.n+' (Level 1)',t:'Boon from another world',boon:k,
  d:'Spirituality: +'+b.sp+'\n\n'+b.parts.map(function(p){return p.n.replace(/ \((Seer|Apprentice|Reader|Boon)\)$/,'')+': '+p.d}).join('\n\n')+'\n\n'+BOON_NOTE}})}
function ftBoonOf(){return(S.feats||[]).filter(function(f){return f.boon&&f.boonMain})[0]||null}
function boonAdd(k){var b=BOONS[k];if(!b)return false;var have=ftBoonOf();if(have){toastErr('One boon per character. Remove '+have.n+' first.');return false}
  var main=ftFill({n:'Boon: '+b.n,cat:'feat',ty:'Boon',src:'Boons from another world',boon:k,boonMain:1,prog:0,blv:1,d:'Level 1 '+b.n+' boon.\n\n'+BOON_NOTE,crs:[{n:'Spirituality',mx:b.sp,rc:'long'}],by:'book'});itId(main);S.feats.push(main);
  b.parts.forEach(function(p){var f=ftFill(JSON.parse(JSON.stringify(p)));f.cat='feat';f.ty='Boon ability';f.src='Boons from another world ('+b.n+')';f.boon=k;f.by='book';itId(f);S.feats.push(f);if((f.spl||[]).length)ftSpells(f)});
  OPEN[S.id+'fgfeat']=1;syncRes(S);return true}
function ftProgHTML(t,i){if(!t.boonMain)return '';var p=Math.max(0,Math.min(100,N(t.prog)));
  return '<div class="ftprog"><div class="line" style="justify-content:space-between"><b>Level '+N(t.blv||1)+' · '+p+'% to the next level</b></div><div class="advbar"><i style="width:'+p+'%"></i></div>'
    +'<div class="btns"><button class="btn sm" data-act="feprog" data-i="'+i+'" data-v="1">+1%</button><button class="btn sm" data-act="feprog" data-i="'+i+'" data-v="2">+2%</button><button class="btn sm" data-act="feprog" data-i="'+i+'" data-v="-1">−1%</button></div>'
    +(p>=100?'<p class="hint">100%! Ask your DM to advance your boon. Only level 1 boons exist so far.</p>':'<p class="hint">Each act that fits the boon\'s nature can give 1 to 2%.</p>')+'</div>'}

/* clicks for features */
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;if(LPK&&e.target.closest('[data-lp]'))return;
  if(a==='fenew'){e.stopPropagation();feOpen(-1);return}
  if(a==='feopen'){e.stopPropagation();feOpen(+b.dataset.i);return}
  if(a==='feuse'){e.stopPropagation();feUse(+b.dataset.i);return}
  if(a==='feroll'){e.stopPropagation();feRoll(+b.dataset.i);return}
  if(a==='feremind'){e.stopPropagation();var fi=+b.dataset.i;OPEN[S.id+'f'+fi]=1;OPEN[S.id+'fg'+featCat(S.feats[fi])]=1;TAB='info';render();var el=document.querySelector('[data-id="f'+fi+'"]');if(el)el.scrollIntoView({block:'center'});return}
  if(a==='feprog'){e.stopPropagation();var pf=S.feats[+b.dataset.i];if(pf){pf.prog=Math.round(Math.max(0,Math.min(100,N(pf.prog)+N(b.dataset.v)))*10)/10;touch();render()}return}
  if(a==='fpadd'&&FP.sel){var bf=featById(S.ed,FP.sel);if(bf&&bf.boon){e.stopPropagation();if(boonAdd(bf.boon)){FP.sel='';MOD=null;touch();paintModal();render();show('Boon: '+(boonTpl(bf.boon)||{n:''}).n,'Added','Your boon card is on the Basic tab')}return}}
  if(IE&&IE.kind==='feat'){if(a==='iesave'){e.stopPropagation();feSave();return}if(a==='iedelit'){e.stopPropagation();if(b.hasAttribute('data-confirm')&&!armed(b))return;feDelete();return}}
},true);
(function(){var _ie=ieHTML;ieHTML=function(){return IE&&IE.kind==='feat'?feHTML():_ie()}})();
(function(){var _rn=ieRowNew;ieRowNew=function(l){if(IE&&IE.kind==='feat'){if(l==='pre')return{n:''};if(l==='onuse')return{k:'spend',r:'Spirituality',v:1};if(l==='skb')return{s:'Perception',v:1};if(l==='tg')return{n:'',on:0,sks:[]}}return _rn(l)}})();
