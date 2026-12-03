/* ---------- spell browser ---------- */
function findSpell(name,ed){var tg=spUntag(name);
  if(tg[1]){var L2=srd(tg[1]).spells;for(var i2=0;i2<L2.length;i2++)if(L2[i2].n===tg[0]){var t={};for(var q in L2[i2])t[q]=L2[i2][q];t.bn=tg[0];t.n=tg[0]+' ('+tg[1]+')';t.ye=tg[1];return t}return null}
  var l=srd(ed||S.ed).spells;for(var i=0;i<l.length;i++)if(l[i].n===name)return l[i];
  var o=srd(ed==='2024'||(!ed&&S.ed==='2024')?'2014':'2024').spells;for(i=0;i<o.length;i++)if(o[i].n===name)return o[i];return null}
function spellBrief(s){return(s.lv?ORD[s.lv-1]+' level':'Cantrip')+' '+s.sc+' · '+[s.ct,s.rg,s.du].join(' · ')}
function spellTags(s){var t=[];if(s.cc)t.push('Concentration');if(s.ri)t.push('Ritual');String(s.co||'').split(/[,(]/).forEach(function(x){x=x.trim();if(/^[VSM]$/.test(x))t.push({V:'Verbal',S:'Somatic',M:'Material'}[x])});return t}
function spellFull(s,ed){
  var comp=String(s.co||''),m=comp.match(/\(([^)]*)\)/);
  return '<div class="stat3"><div><small>Level</small><b style="font-size:14px">'+(s.lv?ORD[s.lv-1]:'Cantrip')+'</b></div><div><small>School</small><b style="font-size:14px">'+esc(s.sc)+'</b></div><div><small>Cast time</small><b style="font-size:14px">'+esc(s.ct)+'</b></div></div>'
    +'<div class="stat3" style="margin-top:8px"><div><small>Range</small><b style="font-size:14px">'+esc(s.rg)+'</b></div><div><small>Duration</small><b style="font-size:14px">'+esc(s.du)+'</b></div><div><small>Components</small><b style="font-size:14px">'+esc(comp.replace(/\s*\([^)]*\)/,'')||'None')+'</b></div></div>'
    +'<div class="line tags" style="margin-top:8px">'+spellTags(s).map(function(t){return '<span class="tag">'+esc(t)+'</span>'}).join('')+'</div>'
    +(m?'<h4>Material</h4><p class="txt">'+esc(m[1])+'</p>':'')
    +'<h4>Description</h4><p class="txt">'+esc(clean(s.d))+'</p>'+(s.hl?'<h4>At higher levels</h4><p class="txt">'+esc(clean(s.hl))+'</p>':'')
    +'<p class="hint">Classes: '+esc(s.cl.join(', '))+'</p>'}
function spellMeta(s){return(s.lv?ORD[s.lv-1]+' level':'Cantrip')+' '+s.sc+(s.cc?' · concentration':'')+(s.ri?' · ritual':'')}
function splRes(){
  var all=allSpells(),mine=S.classes.map(function(k){return k.id}),q=(B.q||'').trim().toLowerCase(),out=[];
  for(var i=0;i<all.length;i++){var s=all[i];
    if(B.cls==='mine'){if(mine.length&&!s.cl.some(function(c){return mine.indexOf(c)>=0}))continue}else if(B.cls!=='all'&&s.cl.indexOf(B.cls)<0)continue;
    if(B.lv!==''&&s.lv!==+B.lv)continue;
    if(B.yr&&String(s.n).slice(-6)!=='('+B.yr+')')continue;
    if(q&&s.n.toLowerCase().indexOf(q)<0)continue;out.push(s)}
  return out}
function splRows(){
  var res=splRes(),have={};S.sp.list.forEach(function(s){have[s.n]=1});
  var rows=res.slice(0,B.n).map(function(s){var on=have[s.n];
    return '<div class="srow"><button class="who2" data-act="sdet" data-n="'+esc(s.n)+'"><b>'+esc(s.n)+'</b><small>'+esc(spellMeta(s))+' · '+esc(s.cl.join(', '))+'</small></button><button class="btn'+(on?'':' pri')+'" data-act="sadd" data-n="'+esc(s.n)+'">'+(on?'Added':'Add')+'</button></div>'}).join('');
  return '<div class="note">'+res.length+' spell'+(res.length===1?'':'s')+'</div>'+(rows||'<p class="empty">No spells match.</p>')+(res.length>B.n?'<div class="btns" style="margin-top:10px"><button class="btn" data-act="smore">Show more</button></div>':'')}
function splHTML(){
  var cl=[['mine','My classes'],['all','All classes']].concat(srd(S.ed).classes.filter(function(c){return c.sc}).map(function(c){return[c.id,c.name]}));
  return '<div class="sheet tall" role="dialog" aria-modal="true" aria-label="Browse spells"><div class="sh-h"><h3>Spells</h3><button class="btn" data-act="close">Done</button></div>'
    +'<div class="grid2">'+csel('b','cls','Class list',cl,B.cls,false)+csel('b','lv','Level',[['','Any'],['0','Cantrips']].concat(ORD.map(function(o,i){return[String(i+1),o]})),B.lv,false)+'</div>'+yrChips('byr',B.yr)
    +'<label class="fld"><span>Search</span><input data-b="q" type="text" value="'+esc(B.q)+'" placeholder="Name" autocomplete="off"></label>'
    +'<p class="hint">Tap a spell to read it. Every spell shows its 2014 and 2024 versions, tagged by year. Not every book spell is in the data.</p><div id="bres">'+splRows()+'</div></div>'}
function paintBres(){var n=$('#bres');if(n)n.innerHTML=splRows()}
function spdHTML(){
  var s=SD&&findSpell(SD.n,S.ed);if(!s)return '<div class="sheet"><div class="sh-h"><h3>Spell</h3><button class="btn" data-act="back">Back</button></div><p class="empty">This spell is not in the SRD data, so there is no text to show.</p></div>';
  var ent=S.sp.list.filter(function(x){return x.n===s.n})[0],on=!!ent,btn='';
  if(on&&s.lv>0){var opts=[];for(var l=s.lv;l<=9;l++){var mx=slotMax(l),left=mx-Math.min(mx,N(S.sp.used[l-1]));var pc=S.sp.type==='auto'?autoSlots().pact:null;if(mx>0||(pc&&pc.lvl>=l))opts.push('<button class="btn" data-act="castd" data-lv="'+l+'">'+ORD[l-1]+(mx?' ('+left+' left)':' (pact)')+'</button>')}
    btn='<h4>Cast</h4><div class="btns">'+(opts.join('')||'<span class="hint">No spell slots to cast with.</span>')+'</div>'}
  return '<div class="sheet tall" role="dialog" aria-modal="true" aria-label="'+esc(s.n)+'"><div class="sh-h"><h3>'+esc(s.n)+'</h3><button class="btn" data-act="back">Back</button></div>'
    +spellFull(s,S.ed)
    +(on&&s.lv>0?(ent.ap?'<div class="chips" style="margin-top:10px"><span class="tag ap">Always prepared</span></div>':'<div class="chips" style="margin-top:10px"><button class="chip'+(N(ent.prep)?' on':'')+'" data-act="sprep" data-n="'+esc(s.n)+'" aria-pressed="'+(!!N(ent.prep))+'">Prepared</button></div>'):(on&&ent.ap?'<div class="chips" style="margin-top:10px"><span class="tag ap">Always prepared</span></div>':''))+btn+(on?spellTagEditor(S.sp.list.indexOf(ent)):'')
    +(on?'':'<div class="sh-f"><button class="btn pri" data-act="sadd" data-n="'+esc(s.n)+'" data-from="spd">Add to sheet</button></div>')+'</div>'}
function spellToggle(name){
  var i=-1;S.sp.list.forEach(function(x,j){if(x.n===name)i=j});
  if(i>=0){if(S.sp.list[i].ap){toastErr('That spell is always prepared by your subclass.');return}S.sp.list.splice(i,1);return}
  var s=findSpell(name,S.ed);if(!s)return;
  S.sp.list.push({n:s.n,lv:s.lv,prep:(s.lv>0&&!prepCaster())?1:0,conc:s.cc?1:0,note:[s.ct,s.rg,s.co,s.du].join(' · '),srd:1,by:'book'})}

