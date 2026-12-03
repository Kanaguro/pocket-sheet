/* ---------- characters sheet ---------- */
function mgrHTML(){
  return '<div class="sheet" role="dialog" aria-modal="true" aria-label="Backup and settings"><div class="sh-h"><h3>Backup and theme</h3><button class="btn" data-act="close">Close</button></div>'
    +'<h4>Backup</h4><p class="hint" style="margin:0">Export writes a character as text. Copy it somewhere safe, or paste a character here and tap Import to add it. To export a different character, hold its card on the first screen and tap Export.</p>'
    +'<textarea id="bk" rows="5" aria-label="Character backup text" spellcheck="false"></textarea>'
    +'<label class="fld"><span>Or pick a backup file (original app .json or this app)</span><input type="file" id="bkfile" accept=".json,.txt,application/json,text/plain"></label><div class="btns"><button class="btn" data-act="export">Export open character</button><button class="btn" data-act="copy">Copy</button><button class="btn pri" data-act="import">Import</button></div><div class="note" id="bkmsg" aria-live="polite"></div>'
    +'<h4>Look</h4><div class="line"><label class="fld grow"><span>Theme</span><select id="themesel">'+THEMES.map(function(o){return '<option value="'+o[0]+'"'+(DB.theme===o[0]?' selected':'')+'>'+o[1]+'</option>'}).join('')+'</select></label></div><div class="chips" style="margin-top:8px"><button class="chip'+(DB.plain?'':' on')+'" data-act="ttstyle" aria-pressed="'+(!DB.plain)+'">Tabletop style (book type, brass corners, paper grain)</button></div>'
    +'<p class="hint" style="margin:0">Your characters are stored on this device only. Export them before clearing app data or switching phones.</p><h4>Custom content</h4><p class="hint" style="margin:0">Add items, spells and feats from books your group owns, and share them as a file.</p><div class="btns"><button class="btn" data-act="srcopen">Manage sources ('+(2+srcList().filter(function(p){return p.on}).length)+' on)</button><button class="btn" data-act="ccopenm">Custom content ('+(customData().items.length+customData().spells.length+customData().feats.length)+')</button></div><p class="hint" style="margin-top:14px;font-size:12px">Rules text: SRD 5.1 and 5.2.1 (CC BY 4.0).</p></div>'}
function msg(t){var n=$('#bkmsg');if(n)n.textContent=t}
function switchTo(id){DB.active=id;S=migChar(DB.chars[id]);touch();render(false);openMgr()}


