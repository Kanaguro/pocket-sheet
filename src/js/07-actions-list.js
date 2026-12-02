/* ---------- modifiers, actions, bonus actions, reactions ---------- */
var AK_RIDER=/^\W*(?:starting at \d+\w* level,?\s*)?(?:whenever you activate|when you take a bonus action|if you have no uses|as part of the bonus action)/i;
var AK_PAT={bonus:/\b(?:as|use|using|spend|with)\s+(?:a|your|the)\s+bonus action\b|\btake\s+a\s+bonus action\b/i,reaction:/\b(?:use|using|take|spend)\s+(?:your|a|the)\s+reaction\b/i,action:/\bas\s+(?:an|a\s+magic)\s+action\b|\b(?:use|using)\s+(?:your|an)\s+action\b|\bmagic action\b|\btake\s+one\s+additional\s+action\b/i};
function actKind(txt){var t=String(txt||'').trim();if(AK_RIDER.test(t))return '';var best='',bi=1e9;
  ['bonus','reaction','action'].forEach(function(k){var m=AK_PAT[k].exec(t);if(m&&m.index<bi){bi=m.index;best=k}});return best}
function spellKind(ct){ct=String(ct||'');if(/bonus/i.test(ct))return 'bonus';if(/reaction/i.test(ct))return 'reaction';if(/^(1 )?action/i.test(ct))return 'action';return ''}
function actList(kind){
  var out=[],H=S.hid||{};
  (S.feats||[]).forEach(function(f){if(!f.n||/^spellcasting$/i.test(f.n))return;if(actKind(f.d)!==kind)return;var key='f:'+f.n;if(H[key])return;out.push({key:key,n:f.n,tag:'Feature',text:String(f.d||'').split('\n').filter(Boolean).join(' '),linked:1})});
  (S.sp.list||[]).forEach(function(sp){if(!sp.n||(N(sp.lv)>0&&!N(sp.prep)))return;var sd=findSpell(sp.n,S.ed);if(!sd||spellKind(sd.ct)!==kind)return;var key='s:'+sp.n;if(H[key])return;out.push({key:key,n:sp.n,tag:'Spell',text:[sd.ct,sd.rg,sd.du].join(' · '),linked:1,spell:1})});
  (S.acts||[]).forEach(function(a,i){if(a.kind===kind)out.push({key:'c:'+i,n:a.n,tag:'Custom',text:a.text||'',i:i,custom:1})});
  return out}
function actCard(c){
  var o=isOpen('ac'+c.key),h='';
  h+='<div class="acd"><button class="acm" data-act="'+(c.spell?'sinfo':c.custom?'edact':'opn')+'" data-n="'+esc(c.n)+'" data-i="'+(c.i!=null?c.i:'')+'" data-id="ac'+esc(c.key)+'" aria-expanded="'+o+'"><b>'+esc(c.n)+'</b><span class="tgs">'+(c.linked?'<i class="tg lk">Linked</i>':'')+'<i class="tg">'+c.tag+'</i></span><span class="atx'+(o?' full':'')+'">'+esc(c.text)+'</span></button>'
    +'<button class="trash" data-act="'+(c.custom?'actdel':'achide')+'" data-key="'+esc(c.key)+'" data-i="'+(c.i!=null?c.i:'')+'" aria-label="'+(c.custom?'Delete':'Hide')+' '+esc(c.n)+'" '+(c.custom?'data-confirm':'')+'>&#128465;</button></div>';
  return h}
function actSec(title,kind,nm){
  var l=actList(kind),hn=Object.keys(S.hid||{}).length;
  return sec(title,'<button class="lnk" data-act="actnew" data-k="'+kind+'">+ New</button>',l.length?'<div class="acl">'+l.map(actCard).join('')+'</div>':'<p class="empty">No '+nm+' available yet.</p>')}
function modSec(){
  var l=(S.mods||[]).map(function(m,i){return '<div class="acd"><button class="acm" data-act="edmod" data-i="'+i+'" data-lp="md'+i+'"><b>'+esc(m.n)+'</b><span class="tgs"><i class="tg'+(N(m.on)?' lk':'')+'">'+(N(m.on)?'Active':'Off')+'</i></span><span class="atx">'+esc([N(m.hit)?fmt(N(m.hit))+' to hit':'',m.dmg?'+'+m.dmg+' damage':''].filter(Boolean).join(' · ')||'No numeric effect')+'</span></button><button class="rsw'+(N(m.on)?' on':'')+'" data-act="modtog" data-i="'+i+'" aria-pressed="'+(!!N(m.on))+'">'+(N(m.on)?'On':'Off')+'</button></div>'+delBar('md'+i,'mods',i)}).join('');
  return sec('Attack modifiers','<button class="lnk" data-act="modnew">+ New</button>',l?'<div class="acl">'+l+'</div><p class="hint">Active modifiers add to every attack roll and damage roll. Hold one to delete it.</p>':'<p class="empty">No active combat modifiers yet.</p>')}

