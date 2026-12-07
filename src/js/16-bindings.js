/* generic bound controls (data-w / data-u / data-b) */
function csel(o,path,label,opts,cur,ph){return '<label class="fld"><span>'+label+'</span><select data-'+o+'="'+path+'" data-r="1">'+(ph===false?'':'<option value="">'+(ph||'Choose...')+'</option>')+opts.map(function(x){return '<option value="'+esc(x[0])+'"'+(String(x[0])===String(cur)?' selected':'')+'>'+esc(x[1])+'</option>'}).join('')+'</select></label>'}
function cinp(o,path,label,val,num,extra){return '<label class="fld"><span>'+label+'</span><input data-'+o+'="'+path+'"'+(num?' data-t="num" data-r="1" type="number" inputmode="numeric"':' type="text"')+' value="'+esc(val==null?'':val)+'"'+(extra||'')+'></label>'}
function chipsPick(o,path,list,max){var cur=getp(o==='w'?W:U,path)||[];
  return '<div class="chips">'+list.map(function(x){var on=cur.indexOf(x[0])>=0;return '<button class="chip'+(on?' on':'')+'" data-act="mpick" data-o="'+o+'" data-p="'+path+'" data-v="'+esc(x[0])+'" data-max="'+max+'" aria-pressed="'+on+'">'+esc(x[1])+'</button>'}).join('')+'</div>'}
function boundObj(el){var d=el.dataset;if(!d)return null;if(d.w!=null)return[W,d.w,'w'];if(d.u!=null)return[U,d.u,'u'];if(d.b!=null)return[B,d.b,'b'];if(d.g!=null)return[GB,d.g,'g'];if(d.e!=null)return[ED,d.e,'e'];if(d.x!=null&&IE)return[IE.it,d.x,'x'];return null}

