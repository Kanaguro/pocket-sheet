/* ---------- Adventurer's card: guild, rank and marks (1 mark per skull on each finished quest) ---------- */
/* Rank names and thresholds are the table's placeholders: change them here. */
var RANKS=[['Copper',0,'#B87333'],['Iron',15,'#9AA0A6'],['Gold',40,'#D4AF37'],['Diamond',80,'#9FE7F5'],['Star',150,'#FFF1A8']];
var QF={n:'',sk:1,open:0};
function advData(c){c=c||S;if(!c.adv||typeof c.adv!=='object')c.adv={q:[]};if(!Array.isArray(c.adv.q))c.adv.q=[];return c.adv}
function advGuild(c){c=c||S;var a=advData(c);if(a.guild)return a.guild;var f=(c.feats||[]).filter(function(x){return /^Guild:\s*/.test(x.n||'')})[0];return f?String(f.n).replace(/^Guild:\s*/,''):''}
function advMarks(c){return advData(c).q.reduce(function(t,q){return t+Math.max(0,N(q.sk))},0)}
function advRank(m){var r=RANKS[0],nx=null;for(var i=0;i<RANKS.length;i++){if(m>=RANKS[i][1])r=RANKS[i];else{nx=RANKS[i];break}}return{r:r,nx:nx,i:RANKS.indexOf(r)}}
function skullSVG(sz,col){return '<svg width="'+sz+'" height="'+sz+'" viewBox="0 0 24 24" aria-hidden="true" fill="'+(col||'currentColor')+'"><path d="M12 2C7 2 3.5 5.4 3.5 10c0 2.6 1.2 4.6 3 5.8V19a1 1 0 0 0 1 1h1v1.5a.5.5 0 0 0 .5.5h1.5v-2h1v2h1v-2h1v2H15a.5.5 0 0 0 .5-.5V20h1a1 1 0 0 0 1-1v-3.2c1.8-1.2 3-3.2 3-5.8C20.5 5.4 17 2 12 2Zm-3.5 7.2a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2Zm7 0a2.1 2.1 0 1 1 0 4.2 2.1 2.1 0 0 1 0-4.2ZM12 14.2l1.3 2.3h-2.6Z"></path></svg>'}
function medalSVG(col,sz){return '<svg width="'+sz+'" height="'+sz+'" viewBox="0 0 48 48" aria-hidden="true"><path d="M24 3 41 10v13c0 11-7.5 18.5-17 22C14.5 41.5 7 34 7 23V10Z" fill="'+col+'" stroke="rgba(0,0,0,.45)" stroke-width="2"></path><path d="M24 9 36 14v9c0 7.8-5.2 13.3-12 16-6.8-2.7-12-8.2-12-16v-9Z" fill="none" stroke="rgba(255,255,255,.55)" stroke-width="1.6"></path><path d="m24 15 2.6 5.4 5.9.8-4.3 4.1 1 5.9-5.2-2.8-5.2 2.8 1-5.9-4.3-4.1 5.9-.8Z" fill="rgba(0,0,0,.35)"></path></svg>'}
function skulls(n,sz){var h='';for(var i=0;i<n;i++)h+=skullSVG(sz||14);return '<span class="skulls" aria-label="'+n+' skull'+(n===1?'':'s')+'">'+h+'</span>'}
function advSec(){var a=advData(),m=advMarks(),R=advRank(m),r=R.r,nx=R.nx,pct=nx?Math.round(100*(m-r[1])/(nx[1]-r[1])):100;
  var cls=(S.classes&&S.classes.length?S.classes.map(function(k){var cd=kDef(S,k);return(cd?cd.name:k.id)+' '+k.lvl}).join(' / '):(S.cls||'')),g=advGuild();
  var card='<div class="advcard" style="--rk:'+r[2]+'"><div class="advtop">'+medalSVG(r[2],54)+'<div class="advrk"><small>Adventurer\'s card</small><b>'+esc(r[0])+' rank</b><span>'+m+' mark'+(m===1?'':'s')+(nx?' · '+(nx[1]-m)+' to '+esc(nx[0]):' · highest rank')+'</span></div></div>'
    +'<div class="advbar" role="progressbar" aria-label="Progress to next rank" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'"><i style="width:'+pct+'%"></i></div>'
    +'<dl class="advdl"><div><dt>Name</dt><dd>'+esc(S.name||'Unnamed')+'</dd></div><div><dt>Guild</dt><dd>'+esc(g||'None yet')+'</dd></div><div><dt>Class</dt><dd>'+esc(cls||'-')+'</dd></div><div><dt>Level</dt><dd>'+N(S.level)+'</dd></div><div><dt>Species</dt><dd>'+esc(S.race||'-')+'</dd></div></dl>'
    +'<div class="advranks">'+RANKS.map(function(x,i){return '<span class="'+(i<=R.i?'on':'')+'" title="'+esc(x[0])+': '+x[1]+' marks"><i style="background:'+x[2]+'"></i>'+esc(x[0])+'<small>'+x[1]+'</small></span>'}).join('')+'</div></div>';
  var list=a.q.length?'<div class="list">'+a.q.map(function(q,i){return '<div class="advq"><div class="who2"><b>'+esc(q.n||'Quest')+'</b><small>'+skulls(Math.max(0,N(q.sk)),13)+' '+N(q.sk)+' mark'+(N(q.sk)===1?'':'s')+(q.at?' · '+esc(q.at):'')+'</small></div><button class="x" data-act="advdel" data-i="'+i+'" data-confirm aria-label="Remove '+esc(q.n||'quest')+'">✕</button></div>'}).join('')+'</div>'
    :'<p class="empty">No quests logged yet. Every skull on a finished quest is one mark.</p>';
  var form=QF.open?'<div class="card advform"><label class="fld"><span>Quest name</span><input id="advqn" data-advq="1" value="'+esc(QF.n)+'" autocomplete="off" placeholder="The Sunken Bell"></label>'
    +'<div class="fld"><span>Difficulty (skulls)</span></div><div class="chips">'+[1,2,3,4,5].map(function(n){var on=QF.sk===n;return '<button class="chip'+(on?' on':'')+'" data-act="advsk" data-v="'+n+'" aria-pressed="'+on+'">'+skulls(n,13)+'<span class="sr">'+n+'</span></button>'}).join('')+'</div>'
    +'<div class="btns" style="margin-top:8px"><button class="btn pri" data-act="advadd">Add quest</button><button class="btn" data-act="advform">Cancel</button></div></div>'
    :'<div class="btns"><button class="btn" data-act="advform">+ Log a finished quest</button><button class="btn" data-act="advguild">Change guild</button></div>';
  var gsel=QF.gopen?'<div class="card"><label class="fld"><span>Guild</span><select id="advgsel"><option value="">None</option>'+GUILDS.map(function(x){return '<option'+(x.name===g?' selected':'')+'>'+esc(x.name)+'</option>'}).join('')+'</select></label></div>':'';
  var qn=a.q.length,ql='<details class="advlog" data-advlog="1"'+(QF.log?' open':'')+'><summary><b>Quest log</b><small>'+qn+' quest'+(qn===1?'':'s')+(qn?', '+m+' marks':'')+'</small></summary>'+list+'</details>';
  return sec('Adventurer','',card+gsel+form+ql)}

document.addEventListener('toggle',function(e){var d=e.target;if(d&&d.dataset&&d.dataset.advlog)QF.log=d.open?1:0},true);
