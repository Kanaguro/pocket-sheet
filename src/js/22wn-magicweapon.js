/* ---------- v1.15: Magic Weapon goes on the weapon you pick ----------
   After a successful cast, a popup lists your weapon attacks; the one you pick gets +1 to hit and damage
   (+2 / +3 from higher slots: 2014 4th+ / 6th+, 2024 3rd+ / 6th+). It shows on the attack with an End button,
   and ends on any rest (it lasts up to 1 hour). */
var MWP=null;
function mwBonus(nm,cl){var y=/\(2014\)/.test(nm)?'2014':/\(2024\)/.test(nm)?'2024':S.ed;cl=N(cl);
  if(cl>=6)return 3;if(y==='2024'?cl>=3:cl>=4)return 2;return 1}
function mwWeapons(){return(S.attacks||[]).map(function(a,i){return{a:a,i:i}}).filter(function(x){var a=x.a;if(!a||a.spl||a.sp)return false;
  var it=atkItem(a);return !!(it||a.ref||(a.auto&&a.dice))})}
function mwMagic(a){var it=atkItem(a);if(!it)return false;return N(it.hitb)>0||(it.mb&&N(it.mb.w)>0)||/\+\d/.test(String(it.n||''))}
function mwHTML(){var p=IE.it,ws=mwWeapons();
  var h='<div class="sheet" role="dialog" aria-modal="true" aria-label="Magic Weapon"><div class="sh-h"><h3>Magic Weapon</h3><button class="btn" data-act="mwno">Skip</button></div>';
  h+='<p>Pick the weapon you touch. It gets <b>+'+p.b+'</b> to attack and damage rolls for up to 1 hour.</p>';
  if(!ws.length)h+='<p class="hint">You have no weapon attacks yet. Add a weapon in Gear or an attack on the Basic tab.</p>';
  else h+='<div class="chips">'+ws.map(function(x){var mg=mwMagic(x.a);return '<button class="chip" data-act="mwpick" data-i="'+x.i+'">'+esc(x.a.n||'Attack')+(mg?' (already magic)':'')+(N(x.a.mw)?' (has +'+N(x.a.mw)+')':'')+'</button>'}).join('')+'</div>';
  h+='<p class="hint">The spell only works on a nonmagical weapon.</p></div>';return h}
(function(){var _ie=ieHTML;ieHTML=function(){return IE&&IE.kind==='mw'?mwHTML():_ie()}})();
(function(){var _a=itemAtkB;itemAtkB=function(t){return _a(t)+N(t&&t.mw)}})();
(function(){var _d=itemDmgB;itemDmgB=function(t){return _d(t)+N(t&&t.mw)}})();
(function(){var _u=itUseBtn;itUseBtn=function(a,i){var h=_u(a,i);if(N(a&&a.mw))h+='<button class="chip on" data-act="mwend" data-i="'+i+'" aria-label="End Magic Weapon on '+esc(a.n||'this attack')+'">Magic +'+N(a.mw)+' · End</button>';return h}})();
function mwClear(){(S.attacks||[]).forEach(function(a){if(a&&a.mw)delete a.mw})}
(function(){var _r=rest;rest=function(k){var had=(S.attacks||[]).some(function(a){return a&&N(a.mw)});mwClear();_r(k);if(had)setTimeout(function(){show('Magic Weapon','ended','the rest took over an hour')},3300)}})();
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('[data-act]');if(!b||!S)return;var a=b.dataset.act;
  if(a==='cast'||a==='castd'){var nm=b.dataset.n||(a==='castd'&&SD?SD.n:'');if(!/^magic weapon\b/i.test(String(nm)))return;var cl=+b.dataset.lv;
    var u0=N(S.sp.used[cl-1])+N(S.sp.pact&&S.sp.pact.used);MWP={nm:nm,cl:cl};
    setTimeout(function(){if(!MWP)return;var p=MWP;MWP=null;var u1=N(S.sp.used[p.cl-1])+N(S.sp.pact&&S.sp.pact.used);if(u1<=u0)return;
      IE={kind:'mw',i:-1,it:{b:mwBonus(p.nm,p.cl),nm:p.nm}};MOD='ie';paintModal()},60);return}
  if(a==='mwpick'){e.stopPropagation();var i=+b.dataset.i,t=S.attacks[i];if(!t)return;var bb=N(IE&&IE.it&&IE.it.b)||1;mwClear();t.mw=bb;IE=null;MOD=null;touch();paintModal();render();show('Magic Weapon',t.n||'Attack','+'+bb+' to hit and damage');return}
  if(a==='mwno'){e.stopPropagation();IE=null;MOD=null;paintModal();return}
  if(a==='mwend'){e.stopPropagation();var t2=S.attacks[+b.dataset.i];if(t2){delete t2.mw;touch();render();show('Magic Weapon','ended',t2.n||'')}return}},true);
