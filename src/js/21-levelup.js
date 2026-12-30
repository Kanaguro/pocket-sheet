/* ---------- level up ---------- */
function newU(){return{cls:'',hpm:'avg',roll:0,man:0,sub:'',asi:{},mk:[],allow:0,ch:{},spc:{cn:[],sp:[],pr:[]}}}
function luReset(cls){var es=edSplit(cls);U.ced=es[0]||'';cls=es[1];U.cls=cls;U.hpm='avg';U.roll=0;U.man=0;U.sub='';U.asi={};U.mk=[];U.ch={};U.spc={cn:[],sp:[],pr:[]}}
function luInfo(){
  var ed=S.ed,r={is:[],feats:[],ready:false};
  if(S.level>=20){r.is.push('Already level 20.');return r}
  if(!U.cls)return r;
  var ent=S.classes.filter(function(k){return k.id===U.cls})[0];ed=ent?kEd(S,ent):(U.ced||S.ed);r.ed=ed;U.fed=ed;
  var cd=cdef(ed,U.cls);if(!cd)return r;
  var first=!S.classes.some(function(k){return N(k.lvl)>0});
  var isNew=!ent,nl=(ent?ent.lvl:0)+1,tot=first?1:S.level+1;r.first=first;
  var ab=clone(S.ab),oldCon=mod(S.ab.con);
  r.cd=cd;r.isNew=isNew;r.nl=nl;r.tot=tot;
  if(isNew&&!first&&!U.allow&&!(U.qi&&cd.id==='monk')){var miss=prereqMiss(cd,S.ab);S.classes.forEach(function(k){var o=kDef(S,k);if(o)prereqMiss(o,S.ab).forEach(function(m){miss.push(o.name+' needs '+m)})});if(miss.length)r.is.push('Multiclass requirement not met: '+miss.join('; ')+'.')}
  var kind=slotKind(ed,cd,nl);r.kind=kind;
  if(kind){var key=cd.id+':'+nl,a=U.asi[key]||(U.asi[key]=newAsi(kind));r.key=key;
    if(!asiValid(a))r.is.push('Finish the '+(kind==='epic'?'Epic Boon':'ability score improvement')+' choice.');
    else{var af=asiApply(ab,a,ed,tot);if(af)r.feats.push(af)}}
  r.needSub=(!ent||!ent.sub)&&nl>=cd.sublvl;
  if(r.needSub&&!U.sub)r.is.push('Pick a subclass.');
  if(r.needSub&&U.sub&&subLocked(U.sub))r.is.push('This subclass is locked: tap My DM unlocked this if your DM said you can take it.');
  if(first&&cd.skills&&cd.skills.n&&U.mk.length!==cd.skills.n)r.is.push('Pick '+cd.skills.n+' class skill'+(cd.skills.n>1?'s':'')+'.');
  if(isNew&&!first&&cd.mskills&&U.mk.length!==cd.mskills.n)r.is.push('Pick '+cd.mskills.n+' skill'+(cd.mskills.n>1?'s':'')+' gained by multiclassing.');
  var cm=mod(ab.con),die=0;
  if(first)die=cd.hd;else if(U.hpm==='avg')die=hpAvg(cd.hd);
  else if(U.hpm==='roll'){die=N(U.roll);if(!die)r.is.push('Roll your hit die, or use the average.')}
  else{die=Math.max(0,Math.min(cd.hd,Math.floor(N(U.man))));if(!die)r.is.push('Enter your rolled hit die (1 to '+cd.hd+').')}
  r.die=die;r.cm=cm;r.retro=first?0:(cm-oldCon)*S.level;
  r.hp=Math.max(1,die+cm+N(S.hpb))+r.retro;
  var tmp={id:cd.id,lvl:nl,sub:(ent&&ent.sub)||U.sub||'',ed:ed};
  r.feats=levelFeats(ed,cd,tmp,nl).concat(r.feats);
  if(r.needSub&&U.sub){var sd=subDesc(cd,U.sub);if(sd)r.feats.push(sd)}
  r.ab=ab;
  var subId=(ent&&ent.sub)||U.sub||'';
  r.chs=classChoices(ed,cd,nl,subId,'u');
  choicesDone(U,r.chs,proficientMap('u'),S.langs||[],ed).forEach(function(t){r.is.push('Finish: '+t+'.')});
  r.sp=null;
  if(cd.sc){
    var m0=mod(abv(cd.sc.ab)),m1=mod(ab[cd.sc.ab]),po=planFor(ed,cd,nl-1,m0),pn=planFor(ed,cd,nl,m1),have=S.sp.list.map(function(x){return x.n}).concat(apForNew(ed,cd.id,nl,subId,S.feats)),isW=cd.id==='wizard';
    var g={cn:Math.max(0,pn.cn-po.cn),known:Math.max(0,pn.known-po.known),book:Math.max(0,pn.book-po.book),prep:Math.max(0,pn.prep-po.prep)};
    var PL={cn:spellPool(ed,cd.id,0,true,have),sp:spellPool(ed,cd.id,pn.maxLvl,false,have)};
    if(isW){var nm=U.spc.sp.concat(S.sp.list.filter(function(x){return N(x.lv)>0&&!N(x.prep)}).map(function(x){return x.n}));
      PL.pr=allSpells().filter(function(x){return x.cl.indexOf('wizard')>=0&&x.lv>=1&&x.lv<=pn.maxLvl&&nm.indexOf(x.n)>=0}).sort(function(a,b){return a.lv-b.lv||a.n.localeCompare(b.n)})}
    else PL.pr=PL.sp;
    var pn2=PL.pr.map(function(x){return x.n});U.spc.pr=U.spc.pr.filter(function(n){return pn2.indexOf(n)>=0});
    var big=isW?g.book:g.known;
    function chk(cur,need,pool,msg){if(need>0&&cur.length!==Math.min(need,pool.length))r.is.push(msg)}
    chk(U.spc.cn,g.cn,PL.cn,'Pick '+g.cn+' new cantrip'+(g.cn>1?'s':'')+'.');
    chk(U.spc.sp,big,PL.sp,'Pick '+big+' new '+(isW?'spellbook':'known')+' spell'+(big>1?'s':'')+'.');
    chk(U.spc.pr,g.prep,PL.pr,'Pick '+g.prep+' new prepared spell'+(g.prep>1?'s':'')+'.');
    r.sp={g:g,P:PL,cd:cd,big:big,isW:isW}}
  var nc=clone(S.classes);
  if(ent)nc.forEach(function(k){if(k.id===U.cls)k.lvl=nl});else nc.push({id:U.cls,lvl:1,sub:'',ed:ed});
  r.before=autoSlotsFor(S.classes,S.ed);r.after=autoSlotsFor(nc,S.ed);
  r.pb0=pb();r.pb1=2+Math.floor((tot-1)/4);
  r.ready=!r.is.length;return r}
function luApply(){
  var r=luInfo();if(!r.ready)return;
  var ed=S.ed,cd=r.cd,ent=S.classes.filter(function(k){return k.id===U.cls})[0];
  if(!ent&&r.first){ent={id:cd.id,lvl:0,sub:'',ed:r.ed||S.ed};S.classes.push(ent);
    (cd.saves||[]).forEach(function(x){S.saves[x]=1});S.wpro=uniq((S.wpro||[]).concat(cd.pro||[]));
    S.prof=(S.prof?S.prof+'\n':'')+'Starting proficiencies from '+cd.name+': '+((cd.pro||[]).join(', ')||'none')+'. Saving throws: '+(cd.saves||[]).map(function(x){return x.toUpperCase()}).join(', ')+'.';
    U.mk.forEach(function(x){S.skills[x]=Math.max(1,N(S.skills[x]))})}
  else if(!ent){ent={id:cd.id,lvl:0,sub:'',ed:r.ed||S.ed};S.classes.push(ent);
    var add=['Gained from multiclassing into '+cd.name+': '+(cd.mpro.length?cd.mpro.join(', '):'no new proficiencies')+'.'];
    if(U.qi&&cd.id==='monk'){S.qipill=1;add.push('Took a qi pill, so the Monk multiclass requirements were skipped.')}
    S.prof=(S.prof?S.prof+'\n':'')+add.join(' ');
    U.mk.forEach(function(s){S.skills[s]=Math.max(1,N(S.skills[s]))})}
  var nF0=S.feats.length,nS0=S.sp.list.length,nI0=S.items.length;
  var ab0={};ABILS.forEach(function(x){ab0[x]=N(S.ab[x])});var hp0=N(S.hp.max);
  var sRows=[];
  var slotOld=null;try{slotOld=autoSlotsFor(S.classes.filter(function(k){return k.lvl>0}),ed).slots}catch(x){}
  ent.lvl=r.nl;if(r.needSub&&U.sub){ent.sub=U.sub;if(SUBLOCK[U.sub])ent.unl=1}
  S.ab=r.ab;if(r.first){S.hp.max=r.hp;S.hp.cur=r.hp}else{S.hp.max=N(S.hp.max)+r.hp;S.hp.cur=N(S.hp.cur)+r.hp}
  r.feats.forEach(function(f){S.feats.push(f)});
  if(r.key)asiFeatSpells(S,U.asi[r.key],srdEd('u'));
  S.xp=Math.max(N(S.xp),XPT[r.tot-1]);
  var langBefore=(S.langs||[]).length;
  applyChoices(S,r.ed||ed,r.chs,U.ch);
  if((S.langs||[]).length>langBefore)S.prof=(S.prof?S.prof+'\n':'')+'Languages gained: '+S.langs.slice(langBefore).join(', ')+'.';
  syncClasses(S);
  if(S.sp.type==='none'&&cd.sc){S.sp.type='auto';S.sp.ab=cd.sc.ab}
  if(S.sp.type==='manual'&&slotOld&&cd.sc&&cd.sc.kind!=='pact'){try{var slotNew=autoSlotsFor(S.classes,ed).slots;
    if(slotOld.join()===S.sp.man.join()||S.sp.man.every(function(v){return !N(v)}))S.sp.type='auto';
    else S.sp.man=S.sp.man.map(function(v,i){return Math.max(0,N(v)+(slotNew[i]||0)-(slotOld[i]||0))})}catch(x){}}
  if(r.sp){var sc=U.spc;sc.cn.forEach(function(n){addSpellTo(S,n,0)});
    sc.sp.forEach(function(n){addSpellTo(S,n,r.sp.isW?0:1)});sc.pr.forEach(function(n){addSpellTo(S,n,1)})}
  var rows=[],pb0=r.pb0,pb1=r.pb1;
  rows.push(['Level',[{t:r.first?'Level 1':'Level '+(r.tot-1)+' → '+r.tot,c:'up'},{t:cd.name+' ('+(r.ed||ed)+') '+(r.first?'1 (first class)':r.isNew?'(new class) 1':(r.nl-1)+' → '+r.nl)}].concat(r.needSub&&U.sub?[{t:'Subclass: '+((cd.subs.filter(function(q){return q.id===U.sub})[0]||{}).name||U.sub)}]:[])]);
  rows.push(['Hit points',[{t:r.first?'Max HP '+N(S.hp.max):'+'+r.hp+' max HP ('+hp0+' → '+N(S.hp.max)+')',c:'up'},{t:'+1d'+cd.hd+' hit die'}]]);
  if(pb1>pb0)rows.push(['Proficiency',[{t:'Bonus +'+pb0+' → +'+pb1,c:'up'}]]);
  var ad=[];ABILS.forEach(function(x){var df=N(S.ab[x])-ab0[x];if(df)ad.push({t:AN[x]+' '+ab0[x]+' → '+N(S.ab[x]),c:'up'})});
  if(ad.length)rows.push(['Abilities',ad]);
  if(r.feats.length)rows.push(['New features',r.feats.map(function(f){var t=clean(f.d||'');return{t:f.n,d:t.length>220?t.slice(0,217)+'...':t}})]);
  var pk=[];(r.chs||[]).forEach(function(c){var v=(U.ch&&U.ch[c.key])||[];if(!v.length)return;var nm=v.map(function(id){var o=(c.opts||[]).filter(function(q){return q.id===id})[0];return o?o.n:String(id).replace(/^ft:/,'')});pk.push({t:c.title.split(' · ')[0]+': '+nm.join(', ')})});
  if(pk.length)rows.push(['Choices',pk]);
  var sd=slotDiff(r);if(sd.length)rows.push(['Spell slots',sd.map(function(x){return{t:x}})]);
  if(r.sp){var nw=[];U.spc.cn.forEach(function(n){nw.push({t:n,d:'Cantrip'})});U.spc.sp.forEach(function(n){nw.push({t:n,d:r.sp.isW?'Added to spellbook':'Spell known'})});U.spc.pr.forEach(function(n){nw.push({t:n,d:'Prepared'})});
    if(nw.length)rows.push(['New spells',nw])}
  var fsn=S.sp.list.slice(nS0).filter(function(x){return x.from});if(fsn.length)rows.push(['Spells from feats',fsn.map(function(x){return{t:x.n,d:'From '+x.from+(N(x.uses)?' · '+N(x.uses)+' free cast per '+String(x.rech||'rest').toLowerCase():'')}})]);
  markBy(S.feats,nF0,'auto');markBy(S.sp.list,nS0,'auto');markBy(S.items,nI0,'auto');
  SUM={title:r.first?cd.name+' added':'Level '+r.tot+' reached',sub:cd.name+' '+r.nl+'. Here is everything that was added to your sheet.',rows:rows};
  U=null;touch();render();MOD='sum';paintModal()}
function slotDiff(r){var out=[];
  for(var i=0;i<9;i++){var a=r.before.slots[i],b=r.after.slots[i];if(a||b)out.push(ORD[i]+': '+a+(a===b?'':' → '+b))}
  var pa=r.before.pact,pn=r.after.pact;
  if(pa||pn)out.push('Pact: '+(pa?pa.n+' × '+ORD[pa.lvl-1]:'none')+(pa&&pn&&pa.n===pn.n&&pa.lvl===pn.lvl?'':' → '+(pn?pn.n+' × '+ORD[pn.lvl-1]:'none')));
  return out}
function lvlHTML(){
  var ed=S.ed,h='<div class="sheet tall" role="dialog" aria-modal="true" aria-label="Level up"><div class="sh-h"><h3>Level up</h3><button class="btn" data-act="close">Close</button></div>';
  if(S.level>=20)return h+'<p>You are level 20, the maximum.</p></div>';
  var first0=!S.classes.some(function(k){return N(k.lvl)>0});
  h+=first0?'<p class="hint">Pick your first class. It starts at level 1.</p><div class="chips">':'<p class="hint">Level '+S.level+' → '+(S.level+1)+'. Pick the class that gains the level. A class you do not have yet is multiclassing.</p><div class="chips">';
  var have=S.classes.map(function(k){return k.id}),order=S.classes.map(function(k){return[kEd(S,k),kDef(S,k)]});
  var others=[];['2014','2024'].forEach(function(y){srd(y).classes.forEach(function(c){if(have.indexOf(c.id)<0)others.push([y,c])})});
  others.sort(function(a,b){return a[1].name.localeCompare(b[1].name)||a[0].localeCompare(b[0])});order=order.concat(others);
  order.forEach(function(pr){var y=pr[0],c=pr[1];if(!c)return;var ent=S.classes.filter(function(k){return k.id===c.id})[0];
    var lock=!first0&&!ent&&!U.allow&&!(U.qi&&c.id==='monk')&&(prereqMiss(c,S.ab).length||S.classes.some(function(k){var o=kDef(S,k);return o&&prereqMiss(o,S.ab).length}));
    var on=U.cls===c.id&&(ent||(U.ced||S.ed)===y);
    h+='<button class="chip'+(on?' on':'')+'" data-act="lucls" data-v="'+y+':'+c.id+'"'+(lock?' disabled':'')+' aria-pressed="'+on+'">'+esc(c.name+' ('+y+')')+(ent?' '+ent.lvl+' → '+(ent.lvl+1):first0?'':' (new)')+'</button>'});
  h+='</div><div class="chips"><button class="chip'+(U.allow?' on':'')+'" data-act="luallow" aria-pressed="'+(!!U.allow)+'">Ignore multiclass requirements</button><button class="chip'+(U.qi?' on':'')+'" data-act="luqi" aria-pressed="'+(!!U.qi)+'">Took a qi pill (Monk)</button></div>'+(U.qi?'<p class="hint">A qi pill lets any class take a Monk level without Dex 13 / Wis 13. It shows in the DM check.</p>':'');
  h+='<p class="hint">Greyed classes need an ability score you do not have yet (13 in the listed score). Turn on the switch above only if your DM allows it. Each class follows the rules of its year.</p>';
  var r=luInfo();
  if(!U.cls)return h+'<div class="sh-f"></div></div>';
  var cd=r.cd;
  if(r.first)h+='<h4>Hit points</h4><p class="hint">Level 1 uses the full hit die: '+cd.hd+' '+fmt(r.cm)+' Con.</p>';else h+='<h4>Hit points</h4><div class="chips">'+[['avg','Average ('+hpAvg(cd.hd)+')'],['roll','Roll d'+cd.hd],['man','Enter roll']].map(function(m){return '<button class="chip'+(U.hpm===m[0]?' on':'')+'" data-act="luhp" data-v="'+m[0]+'" aria-pressed="'+(U.hpm===m[0])+'">'+m[1]+'</button>'}).join('')+'</div>';
  if(!r.first&&U.hpm==='roll')h+='<div class="line" style="margin-top:8px"><button class="btn" data-act="luroll">'+(U.roll?'Reroll':'Roll d'+cd.hd)+'</button><b class="cnt">'+(U.roll||'—')+'</b></div>';
  if(!r.first&&U.hpm==='man')h+=cinp('u','man','Your rolled die',U.man,true);
  if(r.needSub){var sbs=cd.subs;h+=csel('u','sub','Subclass',sbs.map(function(s){return[s.id,s.name+(SUBLOCK[s.id]?' (locked)':'')]}),U.sub)+(U.sub&&SUBLOCK[U.sub]?(subLocked(U.sub)?'<div class="card lockd"><p class="hint" style="margin:0 0 8px">Locked · '+esc(SUBLOCK[U.sub])+'</p><button class="btn" data-act="cultunl" data-v="sub:'+esc(U.sub)+'">My DM unlocked this</button></div>':'<p class="hint">Unlocked by your DM. It shows in the DM check.</p>'):'')+(U.sub?'<details><summary>About this subclass</summary><p class="txt">'+esc(clean((sbs.filter(function(s){return s.id===U.sub})[0]||{}).d))+'</p></details>':'')}
  if(r.first&&cd.skills&&cd.skills.n)h+='<h4>Class skills: pick '+cd.skills.n+'</h4>'+chipsPick('u','mk',cd.skills.from.map(function(x){return[x,x]}),cd.skills.n);
  else if(r.isNew&&cd.mskills)h+='<h4>Skill gained by multiclassing: pick '+cd.mskills.n+'</h4>'+chipsPick('u','mk',cd.mskills.from.map(function(s){return[s,s]}),cd.mskills.n);
  if(r.isNew&&!r.first&&cd.mother&&cd.mother.length)h+='<p class="hint">Multiclassing also gives: '+esc(cd.mother.join(' / '))+' (note it on the Story tab).</p>';
  if(r.kind)h+=asiCard('u',U,r.key,r.kind,r.nl,cd,S.ab,r.tot,S.classes.map(function(k){return k.id===cd.id?{id:k.id,lvl:r.nl}:k}).concat(r.isNew?[{id:cd.id,lvl:1}]:[]));
  if(r.chs&&r.chs.length)h+='<h4>Feature choices</h4>'+choiceCards('u',U,r.chs,proficientMap('u'),S.langs||[]);
  if(r.sp){var sg=r.sp.g,sP=r.sp.P,sh2=spellBlock('u','spc.cn','New cantrips',sg.cn,sP.cn,U.spc.cn)+spellBlock('u','spc.sp',r.sp.isW?'New spellbook spells':'New spells known',r.sp.big,sP.sp,U.spc.sp)+spellBlock('u','spc.pr','New prepared spells',sg.prep,sP.pr,U.spc.pr);
    if(sh2)h+='<h4>Spells</h4>'+sh2}
  h+='<h4>Preview</h4><div class="card"><div class="stat3"><div><small>Level</small><b>'+(r.first?'1':S.level+' → '+r.tot)+'</b></div><div><small>'+esc(cd.name)+'</small><b>'+(r.first?'1':(r.isNew?'new':r.nl-1)+' → '+r.nl)+'</b></div><div><small>Prof.</small><b>+'+r.pb0+(r.pb0!==r.pb1?' → +'+r.pb1:'')+'</b></div></div>'
    +'<p class="hint" style="margin:10px 0 0">Hit points: <b>+'+r.hp+'</b> (die '+r.die+' '+fmt(r.cm)+(N(S.hpb)?' +'+N(S.hpb):'')+(r.retro?', plus '+fmt(r.retro)+' from the new Constitution on earlier levels':'')+'). Hit dice: +1d'+cd.hd+'.</p>';
  var sd=slotDiff(r);
  h+=(sd.length?'<p class="hint" style="margin:6px 0 0">Spell slots: '+sd.join(' · ')+'</p>':'')
    +'<p class="hint" style="margin:6px 0 0">New features: '+(r.feats.length?r.feats.map(function(f){return esc(f.n)}).join(', '):'none')+'</p>';
  var lim=null;if(false){var row=cd.lv[r.nl]||{};lim=[];if(row.cn!=null)lim.push(row.cn+' cantrips');if(ed==='2024'&&row.pr)lim.push(row.pr+' prepared');if(ed==='2014'&&row.kn!=null)lim.push(row.kn+' known');h+='<p class="hint" style="margin:6px 0 0">Spell limits at this level: '+(lim.length?lim.join(', '):'see class table')+'. Add new spells with Browse spells.</p>'}
  h+='</div>';
  if(r.is.length)h+='<div class="card bad"><ul>'+r.is.map(function(x){return '<li>'+esc(x)+'</li>'}).join('')+'</ul></div>';
  h+='<div class="sh-f"><button class="btn pri" data-act="luapply"'+(r.ready?'':' disabled')+'>Apply level</button></div></div>';
  return h}

