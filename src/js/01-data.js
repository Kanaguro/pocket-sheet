/* ---------- data ---------- */
function blank(){return{
  id:uid(),name:'New Character',player:'',cls:'',sub:'',level:1,race:'',bg:'',align:'',xp:0,
  ab:{str:10,dex:10,con:10,int:10,wis:10,cha:10},saves:{},skills:{},jack:0,
  ed:'2014',classes:[],hdp:{},hpb:0,
  ac:10,initMisc:0,speed:30,hp:{cur:10,max:10,temp:0},hd:{die:8,total:1,used:0},insp:0,exh:0,
  ds:{s:0,f:0},conds:{},attacks:[],
  sp:{type:'none',ab:'',used:[0,0,0,0,0,0,0,0,0],man:[0,0,0,0,0,0,0,0,0],pact:{used:0},list:[]},
  items:[],coins:{cp:0,sp:0,ep:0,gp:0,pp:0},feats:[],res:[],mods:[],acts:[],hid:{},acm:'manual',acb:0,wpro:[],langs:[],
  prof:'',traits:'',ideals:'',bonds:'',flaws:'',notes:''}}
function fill(d,o){
  if(Array.isArray(d))return Array.isArray(o)?o:d;
  if(d&&typeof d==='object'){var r={},oo=(o&&typeof o==='object')?o:{},k;for(k in d)r[k]=fill(d[k],oo[k]);for(k in oo)if(!(k in d))r[k]=oo[k];return r}
  return(o===undefined||o===null)?d:o}
function sample(){
  var c=blank();
  Object.assign(c,{name:'Sample Ranger (edit me)',cls:'Ranger',sub:'Hunter',level:3,race:'Wood Elf',bg:'Outlander',align:'Neutral Good',xp:900,ac:15,speed:35});
  c.ab={str:12,dex:16,con:14,int:10,wis:15,cha:8};c.saves={str:1,dex:1};
  c.skills={Athletics:1,Perception:1,Stealth:1,Survival:1};
  c.hp={cur:28,max:28,temp:0};c.hd={die:10,total:3,used:0};
  c.attacks=[{n:'Longbow',ab:'dex',pro:1,misc:0,dmg:'1d8+3',type:'piercing'},{n:'Shortsword',ab:'dex',pro:1,misc:0,dmg:'1d6+3',type:'piercing'}];
  c.sp.type='half';c.sp.ab='wis';
  c.sp.list=[{n:"Hunter's Mark",lv:1,prep:1,conc:1,note:'Bonus action. Extra damage to the marked target.'},{n:'Cure Wounds',lv:1,prep:1,conc:0,note:''}];
  c.items=[{n:'Longbow',q:1,w:2,eq:1},{n:'Arrows',q:20,w:0.05,eq:0},{n:'Rope, hempen (50 ft)',q:1,w:10,eq:0}];
  c.coins.gp=15;c.feats=[{n:'Favored Enemy',d:'Replace this with your own features.'}];
  c.prof='Light and medium armor, shields, simple and martial weapons. Common, Elvish.';
  return c}
function load(){
  try{var r=localStorage.getItem(KEY);if(r)DB=JSON.parse(r)}catch(e){}
  if(!DB||!DB.chars||!Object.keys(DB.chars).length){DB={v:1,active:null,theme:'dark',chars:{}};var c=sample();DB.chars[c.id]=c;DB.active=c.id}
  if(!DB.chars[DB.active])DB.active=Object.keys(DB.chars)[0];
  Object.keys(DB.chars).forEach(function(id){DB.chars[id]=migChar(fill(blank(),DB.chars[id]));DB.chars[id].id=id;try{syncAP(DB.chars[id])}catch(e){}});
  S=DB.chars[DB.active]}
function flush(){try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}}
function touch(){clearTimeout(saveT);saveT=setTimeout(flush,250)}
var THEMES=[['auto','Match device'],['random','Random (new one every launch)'],['tabletop','Tabletop (walnut and brass)'],['light','Parchment (light)'],['dark','Charcoal (dark)'],['slate','Slate'],['midnight','Midnight blue'],['forest','Forest'],['arcane','Arcane'],['crimson','Crimson'],['oled','OLED black'],['daylight','Daylight (light)'],['sage','Sage (light)'],['feywild','Feywild (light)'],['underdark','Underdark'],['infernal','Infernal'],['celestial','Celestial (light)'],['frost','Frostmaiden'],['tavern','Tavern'],['shadowfell','Shadowfell'],['spelljammer','Spelljammer'],['sepia','Sepia (light)'],['contrast','High contrast'],['goblin','Goblin Mode'],['mimic','This Theme Bites'],['bardcore','The Bard Tried to Seduce It (light)'],['gameboy','Gameboy (light)'],['win98','Windows 98 (light)'],['terminal','Terminal'],['nat1','The DM Is Smiling'],['nat20','How Do You Do It?'],['bagofholding','Bagman Bagman Bagman'],['owlbear','Owlbear (light)'],['a-hearth','Tavern Hearth (animated)'],['a-library','Arcane Library (animated)'],['a-feywild','Feywild (animated)'],['a-underdark','Underdark (animated)'],['a-frost','Frostmaiden (animated)'],['a-avernus','Avernus (animated)'],['a-astral','Astral Sea (animated)'],['a-storm','Storm King (animated)'],['a-dice','Dice Rain (animated)'],['a-rgb','YEAHHHH GAMER MODE (animated)'],['a-dvd','Ahhh Almost Almost (animated)'],['a-sakura','Sakura Shrine (animated)'],['a-bard','Bard\'s Stage (animated)'],['a-wild','Wild Magic Surge (animated)'],['a-hoard','Dragon\'s Hoard (animated)'],['a-crypt','Necromancer\'s Crypt (animated)'],['a-grove','Autumn Grove (animated)'],['a-beholder','Eye See You Metagaming (animated)'],['a-ooze','The Developer\'s Jizz (animated)'],['a-doom','Goodluck'],['a-alch','Alchemist\'s Shop (animated)'],['a-firefly','Firefly Glade (animated)'],['a-rain','Rainy Night Watch (animated)'],['thieves','Thieves\' Guild'],['temple','Sunlit Temple (light)'],['dmap','Dungeon Map (light)'],['a-fball','BOOM PEW (animated)'],['comic','Spell Scroll Written by a Child (light)'],['a-chicken','Cluck Around and Find Out (animated)'],['excel','EXCELlent (light)'],['a-spirit','I See Dead People (animated)'],['a-moon','Blood Red Moon (animated)'],['a-tarot','Pick a Card, Any Card (animated)'],['a-gears','Artificer\'s Workshop (animated)'],['a-aurora','Aurora (animated)'],['a-lava','Wizard\'s Cauldron (animated)'],['ink','Ink and Quill (light)'],['royal','Royal Court'],['abyss','Under the Sea'],['desert','I NEED WATERRR (light)'],['vapor','The Night Begins to Shine'],['postit','DM\'s Reminders (light)'],['parchment','Old Parchment'],['moonlight','Elven Moonlight'],['forge','Dwarven Forge'],['oath','Paladin\'s Oath'],['drow','Drow City'],['chalk','Chalkboard'],['crayon','Kobold Fridge Art'],['receipt','Do You Want Extra Fries with That?']];
var RTHEME=null;
function themeNow(){if(DB.theme!=='random')return DB.theme;
  if(!RTHEME){var L=THEMES.filter(function(t){return t[0]!=='auto'&&t[0]!=='random'&&t[0]!=='a-doom'});RTHEME=L[Math.floor(Math.random()*L.length)][0]}return RTHEME}
function applyTheme(){var r=document.documentElement,th=themeNow();
  if(THEMES.some(function(t){return t[0]===th&&t[0]!=='auto'&&t[0]!=='random'}))r.setAttribute('data-theme',th);
  else if(hostTheme)r.setAttribute('data-theme',hostTheme);else r.removeAttribute('data-theme');
  r.classList.toggle('tt',!DB.plain);r.classList.toggle('plain',!!DB.plain);try{animStart()}catch(x){}}

