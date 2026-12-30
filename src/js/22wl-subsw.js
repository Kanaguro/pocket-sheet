/* ---------- v1.14: change subclass (any subclass of that class, 2014 or 2024) ---------- */
function subOldName(x){var sb=subById(x.cd,x.k.sub);if(sb)return sb.name;return String(x.k.sub||'').replace(/^o14-/,'').replace(/-/g,' ').replace(/\b\w/g,function(c){return c.toUpperCase()}).replace(/\b(Of|The|And)\b/g,function(w){return w.toLowerCase()})}
function subEnts(){return(S.classes||[]).map(function(k,i){return{k:k,i:i,cd:kDef(S,k)}}).filter(function(x){return x.cd&&x.k.sub&&Array.isArray(x.cd.subs)})}
function subById(cd,id){return(cd.subs||[]).filter(function(s){return s.id===id})[0]||null}
function subOfFeat(f){var n=String(f&&f.n||''),hit=null;
  subEnts().forEach(function(x){if(hit)return;var sb=subById(x.cd,x.k.sub);if(!sb)return;
    if(n===sb.name+' (subclass)'||n===sb.name||new RegExp('\\('+sb.name.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+' \\d+\\)$').test(n))hit=x});
  return hit}
/* everything a subclass put on the sheet up to level lv: its features, its description card, and option names from its pick-one choices */
function subFeatNames(ed,cd,sub,lv){var D=srd(ed),sb=subById(cd,sub),out=[];if(!sb)return out;
  for(var L=1;L<=lv;L++){(sb.lv[L]||[]).forEach(function(id){var f=D.F[id]||[id,''];out.push(f[0]+' ('+sb.name+' '+L+')');out.push(f[0]);var ch=D.CH&&D.CH[id];
    if(ch&&Array.isArray(ch.o))ch.o.forEach(function(o){var x=D.F[o];if(x)out.push(x[0])})})}
  var sd=subDesc(cd,sub);if(sd)out.push(sd.n);return out}
function subNewFeats(ed,cd,sub,lv){var out=[],sd=subDesc(cd,sub);if(sd)out.push(sd);
  for(var L=1;L<=lv;L++)levelFeats(ed,cd,{id:cd.id,sub:sub},L).forEach(function(f){if(f.n.indexOf('('+cd.name+' ')<0)out.push(f)});return out}
function subChoices(ed,cd,sub,lv){var sb=subById(cd,sub),out=[];if(!sb)return out;
  for(var L=1;L<=lv;L++){var own=sb.lv[L]||[];if(!own.length)continue;
    classChoices(ed,cd,L,sub,'u').forEach(function(c){var fid=String(c.key).split(':')[2];if(own.indexOf(fid)>=0)out.push(c)})}
  return out}
function subSwInfo(){var t=IE.it,x=t.x,k=x.k,cd=x.cd,ed=k.ed||S.ed,lv=N(k.lvl),old=k.sub,nw=t.sub;
  var on=subOldName(t.x).replace(/\s*\((2014|2024)\)$/,'').toLowerCase(),oldN=subFeatNames(ed,cd,old,lv),out=S.feats.filter(function(f){var n=String(f.n||'');return oldN.indexOf(n)>=0||n.toLowerCase()===on||n.toLowerCase()===on+' (subclass)'}).map(function(f){return f.n});
  var r={known:!!subById(cd,old),ed:ed,cd:cd,k:k,lv:lv,old:old,nw:nw,out:out,inn:[],sp0:[],sp1:[],chs:[],bad:[]};if(!nw)return r;
  r.inn=subNewFeats(ed,cd,nw,lv);
  var a0=apForNew(ed,cd.id,lv,old,S.feats),a1=apForNew(ed,cd.id,lv,nw,S.feats);
  r.sp0=a0.filter(function(n){return a1.indexOf(n)<0});r.sp1=a1.filter(function(n){return a0.indexOf(n)<0});
  U.fed=ed;r.chs=subChoices(ed,cd,nw,lv);r.bad=choicesDone(U,r.chs,proficientMap('u'),S.langs||[],ed);
  if(subLocked(nw))r.bad.unshift('This subclass is locked');return r}
function subSwHTML(){var t=IE.it,x=t.x,cd=x.cd,sb0=subById(cd,x.k.sub),r=subSwInfo();
  var opts=(cd.subs||[]).filter(function(s){return s.id!==x.k.sub}).slice().sort(function(a,b){return a.name.localeCompare(b.name)});
  var h='<div class="sheet tall" role="dialog" aria-modal="true" aria-label="Change subclass"><div class="sh-h"><h3>Change subclass</h3><button class="btn" data-act="subswno">Cancel</button></div>';
  h+='<p class="hint">'+esc(cd.name)+' '+r.lv+', now '+esc(subOldName(x))+'.'+(r.known?'':' This subclass isn\'t in the app\'s book data, so only a feature named after it is removed. Remove its other features yourself in Features.')+'</p>';
  h+='<label class="fld wide"><span>New subclass</span><select data-x="sub" data-r="1"><option value="">Pick one</option>'+opts.map(function(s){return '<option value="'+esc(s.id)+'"'+(t.sub===s.id?' selected':'')+'>'+esc(s.name)+(SUBLOCK[s.id]?' (locked)':'')+'</option>'}).join('')+'</select></label>';
  if(r.nw){
    if(subLocked(r.nw))h+='<p class="hint">Your DM has to unlock this subclass first.</p><div class="chips"><button class="chip" data-act="cultunl" data-v="sub:'+esc(r.nw)+'">My DM unlocked this</button></div>';
    h+='<p><b>Features out:</b> '+esc(r.out.join(', ')||'none')+'</p><p><b>Features in:</b> '+esc(r.inn.map(function(f){return f.n}).join(', ')||'none')+'</p>';
    if(r.sp0.length||r.sp1.length)h+='<p><b>Subclass spells:</b> '+(r.sp0.length?'out '+esc(r.sp0.join(', ')):'')+(r.sp0.length&&r.sp1.length?'; ':'')+(r.sp1.length?'in '+esc(r.sp1.join(', ')):'')+'</p>';
    if(r.chs.length)h+='<h4>Pick for the new subclass</h4>'+choiceCards('u',U,r.chs,proficientMap('u'),S.langs||[]);
    h+='<p class="hint">Skills or proficiencies the old subclass gave you stay, so check your sheet after.</p>'}
  h+='<div class="sh-f">'+(r.nw&&r.bad.length?'<p class="hint" style="margin:0 0 6px">Finish: '+esc(r.bad.join(', '))+'.</p>':'')+'<button class="btn pri" data-act="subswgo"'+(!r.nw||r.bad.length?' disabled':'')+'>Change subclass</button></div></div>';return h}
(function(){var _ie=ieHTML;ieHTML=function(){return IE&&IE.kind==='subsw'?subSwHTML():_ie()}})();
function subSwGo(){var r=subSwInfo();if(!r.nw||r.bad.length)return;var k=r.k,sb1=subById(r.cd,r.nw);
  S.feats=S.feats.filter(function(f){return r.out.indexOf(f.n)<0});
  r.inn.forEach(function(f){S.feats.push({n:f.n,d:f.d,by:'auto'})});
  applyChoices(S,r.ed,r.chs,U.ch);
  k.sub=r.nw;if(SUBLOCK[r.nw])k.unl=1;else delete k.unl;
  try{syncClasses(S)}catch(x){}syncAP(S);syncRes(S);IE=null;MOD=null;U.ch={};U.fed='';touch();paintModal();render();show(sb1?sb1.name:'Subclass changed','Subclass changed','')}
(function(){var _f=featRow;featRow=function(t,i){var h=_f(t,i);if(!isOpen('f'+i)||!subOfFeat(t))return h;
  return h.replace('<button class="btn" data-act="feopen" data-i="'+i+'">Edit details</button>','<button class="btn" data-act="subsw" data-i="'+i+'">Change subclass</button><button class="btn" data-act="feopen" data-i="'+i+'">Edit details</button>')}})();
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act]');if(!b||!S)return;var a=b.dataset.act;
  if(a==='subsw'){e.stopPropagation();var x=subOfFeat(S.feats[+b.dataset.i]);if(x)subswOpen(x);return}
  if(a==='subswno'){e.stopPropagation();IE=null;MOD=null;U.ch={};U.fed='';paintModal();return}
  if(a==='subswgo'){e.stopPropagation();subSwGo();return}},true);
/* also on Info > Identity, under Subclass (imported characters may not have a subclass feature card) */
function subswOpen(x){U=U||{};U.ch={};U.mk=[];U.asi={};U.fed=x.k.ed||S.ed;IE={kind:'subsw',i:-1,it:{x:x,sub:''}};MOD='ie';paintModal()}
(function(){var _p=infoParts;infoParts=function(){var P=_p(),xs=subEnts();if(!xs.length)return P;
  var tag='<div class="fld"><span>Subclass</span><div class="rov">'+esc(S.sub||'None yet')+'</div></div>';
  var btn=xs.map(function(x){var sb=subById(x.cd,x.k.sub);return '<div class="fld"><span>&nbsp;</span><button class="btn" data-act="subswc" data-v="'+x.i+'">Change '+esc(xs.length>1?(sb?sb.name:x.cd.name):'subclass')+'</button></div>'}).join('');
  Object.keys(P).forEach(function(k){if(typeof P[k]==='string'&&P[k].indexOf(tag)>=0)P[k]=P[k].replace(tag,tag+btn)});return P}})();
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act="subswc"]');if(!b||!S)return;e.stopPropagation();
  var x=subEnts().filter(function(y){return y.i===+b.dataset.v})[0];if(x)subswOpen(x)},true);
