/* ---------- field helpers ---------- */
function fld(p,l,o){o=o||{};var t=o.t||'text',v=getp(S,p);
  return '<label class="fld '+(o.c||'')+'"><span>'+l+'</span><input data-p="'+p+'" data-t="'+t+'" '+(t==='num'?'type="number" inputmode="numeric"':'type="text"')+' value="'+esc(v==null?'':v)+'"'+(o.ph?' placeholder="'+esc(o.ph)+'"':'')+'></label>'}
function area(p,l,rows,ro){return '<label class="fld wide"><span>'+l+'</span><textarea data-p="'+p+'" data-t="text" rows="'+(rows||3)+'"'+(ro?' readonly data-hold="1"':'')+'>'+esc(getp(S,p)==null?'':getp(S,p))+'</textarea></label>'}
function sel(p,l,opts,o){o=o||{};var cur=String(getp(S,p));
  return '<label class="fld '+(o.c||'')+'"><span>'+l+'</span><select data-p="'+p+'" data-t="'+(o.t||'text')+'"'+(o.r?' data-r="1"':'')+'>'+opts.map(function(x){return '<option value="'+esc(x[0])+'"'+(String(x[0])===cur?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')+'</select></label>'}
function dot(p,on,label){return '<button class="dot '+(on?'d1':'')+'" data-act="tog" data-p="'+p+'" aria-pressed="'+(!!on)+'" aria-label="'+esc(label)+'"></button>'}
var OPEN={},SHUT={'Status':1,'Personality':1,'Notes':1,'Proficiencies and languages':1,'Identity':1,'Caster setup':1,'Load':1,'Attack modifiers':1,'Defense':1};
function isOpen(k){return !!OPEN[S.id+k]}
function delBar(id,list,i,lab){return isOpen('x'+id)?'<div class="line delbar"><span class="note grow">'+(lab?'Delete '+esc(lab)+'?':'Delete this?')+'</span><button class="btn dng" data-act="del" data-l="'+list+'" data-i="'+i+'" data-confirm>Delete</button><button class="btn" data-act="lpx" data-id="'+id+'">Keep</button></div>':''}
function secOpen(t){var u=DB.ui||{};if(u[t]!==undefined)return !!u[t];
  if(t==='Status')return N(S.hp.cur)<=0;if(t==='Caster setup')return S.sp.type==='none';return !SHUT[t]}
function sec(t,extra,body){var o=secOpen(t);return '<section class="sec'+(o?'':' shut')+'"><h2><button class="sech" data-act="secto" data-id="'+esc(t)+'" aria-expanded="'+o+'"><i class="chev"></i>'+t+'</button>'+(o?extra||'':'')+'</h2>'+(o?body:'')+'</section>'}

