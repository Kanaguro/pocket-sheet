/* ---------- editor modal for resources, modifiers and actions ---------- */
var ED=null;
function areaE(p,l,rows){return '<label class="fld wide"><span>'+l+'</span><textarea data-e="'+p+'" rows="'+(rows||4)+'">'+esc(getp(ED,p)||'')+'</textarea></label>'}
function edHTML(){
  var d=ED.d,k=ED.kind,h='<div class="sheet" role="dialog" aria-modal="true"><div class="sh-h"><h3>'+(ED.i>=0?'Edit ':'New ')+({res:'resource',mod:'attack modifier',act:'action'}[k])+'</h3><button class="btn" data-act="close">Close</button></div>';
  h+=cinp('e','d.n','Name',d.n);
  if(k==='res'){
    h+='<h4>Block type</h4><div class="chips">'+[['counter','Counter'],['toggle','On / Off'],['ref','Reference'],['list','List'],['creat','Creatures']].map(function(t){return '<button class="chip'+(d.t===t[0]?' on':'')+'" data-act="edtype" data-v="'+t[0]+'" aria-pressed="'+(d.t===t[0])+'">'+t[1]+'</button>'}).join('')+'</div>';
    if(d.t==='counter')h+='<div class="grid2" style="margin-top:10px">'+cinp('e','d.cur','Current',d.cur,true)+cinp('e','d.max','Maximum',d.max,true)+'</div>';
    if(d.t==='ref')h+=areaE('d.text','Text',4);
    if(d.t==='list')h+=areaE('d.text','Items (one per line)',5);
    if(d.t==='creat')h+=areaE('d.text','Creatures (one per line, for example Wolf 11/11 HP)',5);
    if(d.t==='counter'||d.t==='toggle')h+='<h4>Recovery</h4>'+[['s','Short Rest'],['l','Long Rest']].map(function(r){return '<div class="line recr"><span class="grow">'+r[1]+'</span><button class="chip'+(d.rec[r[0]]?' on':'')+'" data-act="edrec" data-v="'+r[0]+'" aria-pressed="'+(!!d.rec[r[0]])+'">Fill</button></div>'}).join('')}
  if(k==='mod')h+='<div class="grid2">'+cinp('e','d.hit','To hit bonus',d.hit,true)+cinp('e','d.dmg','Extra damage (for example 1d6)',d.dmg)+'</div><div class="line" style="margin-top:8px"><button class="chip'+(N(d.on)?' on':'')+'" data-act="edon" aria-pressed="'+(!!N(d.on))+'">Active now</button></div>';
  if(k==='act')h+=csel('e','d.kind','Type',[['action','Action'],['bonus','Bonus action'],['reaction','Reaction']],d.kind,false)+areaE('d.text','Description',5);
  h=h.replace(/ data-r="1"/g,'');h+='<div class="sh-f"><button class="btn" data-act="close">Cancel</button><button class="btn pri" data-act="edsave"'+(String(d.n||'').trim()?'':' disabled')+'>Save</button></div></div>';return h}
function edOpen(kind,i,d){ED={kind:kind,i:i,d:d};MOD='ed';paintModal()}
function edSave(){
  var d=ED.d,k=ED.kind,L;
  if(k==='res'){L=S.res;var r={custom:1,t:d.t,n:String(d.n).trim(),rec:{s:d.rec.s?1:0,l:d.rec.l?1:0},text:d.text||''};
    if(d.t==='counter'){r.max=Math.max(1,Math.floor(N(d.max))||1);r.used=Math.max(0,r.max-Math.max(0,Math.min(r.max,Math.floor(N(d.cur)))))}
    if(d.t==='toggle'){r.max=1;r.used=N(d.used)?1:0}
    if(ED.i>=0&&L[ED.i].t==='toggle'&&d.t==='toggle')r.used=L[ED.i].used;
    if(ED.i>=0&&L[ED.i].k&&!L[ED.i].custom){S.rhide=S.rhide||{};S.rhide[L[ED.i].k]=1}
    if(ED.i>=0)L[ED.i]=r;else L.push(r)}
  else if(k==='mod'){L=S.mods;var m={n:String(d.n).trim(),hit:Math.floor(N(d.hit)),dmg:String(d.dmg||'').replace(/^\+/,'').trim(),on:N(d.on)?1:0};if(ED.i>=0)L[ED.i]=m;else L.push(m)}
  else{L=S.acts;var a={n:String(d.n).trim(),kind:d.kind||'action',text:d.text||''};if(ED.i>=0)L[ED.i]=a;else L.push(a)}
  MOD=null;ED=null;touch();paintModal();render()}

function overviewHTML(){
  var can=S.classes.length;
  return sec('Experience and rest','',
    '<div class="xpc"><div class="line"><div class="xpn"><small>XP</small><b data-c="xpv"></b></div><div class="grow"><div class="bar"><i id="xpfill"></i></div><div class="note" data-c="xpn"></div></div></div>'
    +'<div class="line" style="margin-top:8px"><label class="fld grow"><span>XP amount</span><input id="xpamt" type="number" inputmode="numeric" min="0" placeholder="0"></label><button class="btn pri" data-act="xp" data-a="add">Gain</button><button class="btn" data-act="xp" data-a="sub">Lose</button></div>'
    +'<div class="btns" style="margin-top:10px">'+(can?'<button class="btn pri" id="lvbtn" data-act="lvlup">Level up</button>':'')+'<button class="btn" data-act="rest" data-a="short">Short rest</button><button class="btn" data-act="rest" data-a="long">Long rest</button></div>'
    +'<p class="hint" style="margin-top:8px">Long rest: full HP, half your hit dice back, all spell slots back. Short rest: Pact slots back, then spend hit dice under Hit dice to heal.</p></div>')}
function ovTiles(){
  var auto=S.acm==='auto',many=Object.keys(S.hdp||{}).length;
  return '<div class="otl"><button class="otile ac" data-act="acedit" aria-label="Edit armor class"><small>Armor class</small><b data-c="ac"></b><span>'+(auto?'from gear · tap to edit':'manual · tap to edit')+'</span></button>'
    +'<div class="otile hpt" role="button" tabindex="0" data-act="hpedit" aria-label="Edit hit points" style="cursor:pointer"><small>Hit points · tap to edit</small><div class="hpr"><div><b class="big" data-c="hpcur"></b><span>current</span></div><div class="hps"><i data-c="hptmp"></i><b data-c="hpmaxt"></b><span>max</span></div></div></div>'
    +'<div class="otile hdt"><small>Hit dice</small><b class="big" data-c="hdie"></b><span><em data-c="hdl"></em> / <em data-c="hdtot"></em> left</span></div></div>'
    +'<div class="osm"><div class="otile"><small>Initiative</small><b data-c="init"></b></div><div class="otile" role="button" tabindex="0" aria-label="Speeds, tap for all"><small>Speed · tap</small><b data-c="speedt"></b><em class="osx" data-c="speedx"></em></div><div class="otile"><small>Size</small><b data-c="size"></b></div><div class="otile" role="button" tabindex="0" aria-label="Senses, tap for all"><small>Senses · tap</small><b data-c="pass"></b><span>passive perc.'+senseShort()+'</span></div></div>'}
function vCombat(){
  var hp='<div class="hp"><div class="bar"><i id="hpfill"></i></div>'
    +'<div class="line"><label class="fld grow"><span>Amount</span><input id="hpamt" type="number" inputmode="numeric" min="0" placeholder="0"></label><button class="btn dng" data-act="hp" data-a="dmg">Damage</button><button class="btn pri" data-act="hp" data-a="heal">Heal</button><button class="btn" data-act="hp" data-a="temp">+Temp</button></div>'
    +'<details class="mini" data-hpd="1"><summary>Set current, max or temp HP directly</summary><div class="grid3">'+fld('hp.cur','Current',{t:'num'})+fld('hp.max','Max',{t:'num'})+fld('hp.temp','Temp',{t:'num'})+'</div></details></div>';
  var auto=S.acm==='auto';
  var core='<div class="grid3">'+(auto?'<div class="fld"><span>Armor class</span><b data-c="ac" style="font:500 22px var(--mono);padding:8px 0"></b></div>':fld('ac','Armor class',{t:'num'}))+fld('initMisc','Initiative bonus',{t:'num'})+fld('speed','Speed (ft)',{t:'num'})+fld('ppMisc','Passive Perception bonus',{t:'num'})+'</div><div class="line" style="margin-top:8px"><button class="chip'+(auto?' on':'')+'" data-act="acm" aria-pressed="'+auto+'">Auto AC from gear</button>'+(auto?fld('acb','Misc AC bonus',{t:'num',c:'s'}):'')+'</div><p class="hint" style="margin-top:6px">'+(auto?'AC follows the armor and shield you equip on the Gear tab.':'Auto AC is off, type your AC by hand.')+'</p>';
  function ds(k,lab){return '<div class="dsrow"><span>'+lab+'</span><div class="pips">'+[0,1,2].map(function(i){return '<button class="pip '+(N(S.ds[k])>i?(k==='s'?'ok':'bad'):'')+'" data-act="ds" data-k="'+k+'" data-i="'+i+'" aria-pressed="'+(N(S.ds[k])>i)+'" aria-label="'+lab+' '+(i+1)+'"></button>'}).join('')+'</div></div>'}
  var hd=Object.keys(S.hdp||{}).length?hdPools():'<div class="line">'+sel('hd.die','Die',[[6,'d6'],[8,'d8'],[10,'d10'],[12,'d12']],{c:'s',t:'num'})+fld('hd.total','Total',{t:'num',c:'s'})+fld('hd.used','Spent',{t:'num',c:'s'})+'<div class="hdl"><small>LEFT</small><b data-c="hdleft"></b></div><button class="btn" data-act="sdie">Spend 1</button></div>';
  var exh='<div class="line"><div class="stepper"><button class="btn" data-act="step" data-p="exh" data-d="-1" data-min="0" data-max="6" aria-label="Less exhaustion">−</button><b data-c="exhv"></b><button class="btn" data-act="step" data-p="exh" data-d="1" data-min="0" data-max="6" aria-label="More exhaustion">+</button></div><span class="note grow" data-c="exht"></span></div>';
  var conds='<div class="chips">'+CONDS.map(function(c){return '<button class="chip '+(S.conds[c]?'on':'')+'" data-act="cond" data-a="'+c+'" aria-pressed="'+(!!S.conds[c])+'">'+c+'</button>'}).join('')+'</div>';
  var atk=S.attacks.length?S.attacks.map(function(t,i){var o=isOpen('a'+i);
    var head='<div class="item atk"><div class="line"><button class="who2 grow" data-act="opn" data-lp="a'+i+'" data-id="a'+i+'" aria-expanded="'+o+'"><b>'+esc(t.n||'New attack')+'</b><small>'+esc(String(t.ab||'str').toUpperCase()+(N(t.pro)?' · proficient':'')+(t.type?' · '+t.type:''))+'</small></button>'
      +'<div class="rbtn"><small>Hit</small><b data-c="atk:'+i+'"></b></div><div class="rbtn"><small>Damage</small><b data-c="dmgt:'+i+'"></b></div>'+itUseBtn(t,i)+'</div>';
    head+=delBar('a'+i,'attacks',i);
    if(!o)return head+'</div>';
    return head+'<div class="line">'+fld('attacks.'+i+'.n','Name',{c:'grow'})+'</div>'
      +'<div class="line">'+sel('attacks.'+i+'.ab','Ability',ABILS.map(function(a){return[a,a.toUpperCase()]}),{c:'s'})+'<div class="fld s"><span>Prof.</span>'+dot('attacks.'+i+'.pro',N(t.pro),'Proficient with this attack')+'</div>'+fld('attacks.'+i+'.misc','Misc',{t:'num',c:'s'})+'</div>'
      +'<div class="line">'+(t.auto?'<div class="fld grow"><span>Damage (automatic)</span><b data-c="dmgt:'+i+'" style="font:500 16px var(--mono);padding:8px 0"></b></div>'+fld('attacks.'+i+'.dmgb','Extra damage',{t:'num',c:'s'}):fld('attacks.'+i+'.dmg','Damage',{c:'grow',ph:'1d8+3'}))+fld('attacks.'+i+'.type','Type',{c:'s2'})+'</div></div>'}).join('')
    :'<p class="empty">No attacks yet. Add a weapon from Gear, Browse gear, or tap Add.</p>';
  var hidn=Object.keys(S.hid||{}).length?'<div class="btns" style="margin-top:10px"><button class="btn" data-act="achow">Show '+Object.keys(S.hid).length+' hidden</button></div>':'';
  var P={'Adventurer':advSec(),'Boon':bnSec(),'Defenses':defSec(),'Experience and rest':overviewHTML(),'Resources':resourcesHTML(),'Attack modifiers':modSec(),'Actions':actSec('Actions','action','actions'),'Bonus actions':actSec('Bonus actions','bonus','bonus actions'),'Reactions':actSec('Reactions','reaction','reactions')+hidn,
    'Overview':sec('Overview','',ovTiles()+hp+'<h4 class="subh">Hit dice</h4>'+hd+'<details class="mini" data-acd="1" style="margin-top:12px"><summary>Edit AC, initiative bonus and speed</summary>'+core+'</details>'),
    'Attacks':sec('Attacks','<button class="btn pri" data-act="add" data-k="attacks">Add</button>','<p class="hint">Hit and Damage show your bonuses. Tap a name to edit, hold it to delete.</p><div class="list" id="L-attacks">'+atk+'</div>'),
    'Status':sec('Status','','<h4 class="subh">Death saves</h4>'+ds('s','Successes')+ds('f','Failures')+'<h4 class="subh">Exhaustion <span class="note">PHB 2014</span></h4>'+exh+'<h4 class="subh">Conditions</h4>'+conds)};
  return ftRemHTML()+layoutOrder('basic').filter(function(n){return !layoutHidden(n,'basic')}).map(function(n){return P[n]||''}).join('')
    +'<div class="btns" style="margin-top:18px"><button class="btn" data-act="layopen">Customize this tab</button></div>'}

