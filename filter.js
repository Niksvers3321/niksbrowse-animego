(function(root){
'use strict';
if(root.NiksBrowse&&root.NiksBrowse.version)return;
var D=root.document,KEY='niksbrowse.v1.enabled',NAVKEY='niksbrowse.v1.nav',enabled=true,nav=true,count=0,hiddenCount=0,observer=null,noticeTimer=null,queued=false, scanQueue=[], geometry=[], geometryUntil=0, lastArrow=0, exitAnchor=null;
try{enabled=root.localStorage.getItem(KEY)!=='0';nav=root.localStorage.getItem(NAVKEY)!=='0';}catch(e){}
var blocked=['doubleclick.net','googlesyndication.com','googleadservices.com','adservice.google.com','google-analytics.com','analytics.google.com','mc.yandex.ru','adform.net','adsrvr.org','adnxs.com','criteo.com','criteo.net','rubiconproject.com','pubmatic.com','openx.net','taboola.com','outbrain.com','scorecardresearch.com'];
function host(v){try{return new URL(typeof v==='string'?v:(v&&v.url)||String(v||''),root.location.href).hostname.toLowerCase().replace(/\.$/,'');}catch(e){return '';}}
function isBlocked(v){var h=host(v),own=root.location.hostname.toLowerCase();if(!h||h===own)return false;for(var i=0;i<blocked.length;i++){var b=blocked[i];if(h===b||h.slice(-(b.length+1))==='.'+b)return true;}return false;}
function countBlock(){count++;}
function flag(el){if(!el||el.nodeType!==1)return;if(!el.hasAttribute('data-niksbrowse-ad')){el.setAttribute('data-niksbrowse-ad','1');hiddenCount++;}}
function inspect(el){if(!el||el.nodeType!==1)return;var t=el.tagName;if((t==='IFRAME'||t==='IMG')&&isBlocked(el.getAttribute('src')||el.src))flag(el);
if(el.matches&&el.matches('ins.adsbygoogle,[data-ad-slot],[data-ad-client]'))flag(el);}
function scan(node){if(!node)return;if(node.nodeType===1)inspect(node);if(node.querySelectorAll){var a=node.querySelectorAll('iframe[src],img[src],ins.adsbygoogle,[data-ad-slot],[data-ad-client]');for(var i=0;i<a.length;i++)inspect(a[i]);}}
function apply(){if(!D.documentElement)return;D.documentElement.setAttribute('data-niksbrowse',enabled?'on':'off');D.documentElement.setAttribute('data-niksbrowse-nav',nav?'on':'off');try{root.localStorage.setItem(KEY,enabled?'1':'0');root.localStorage.setItem(NAVKEY,nav?'1':'0');}catch(e){}}
function notify(msg){if(!D.body)return;var el=D.getElementById('niksbrowse-status');if(!el){el=D.createElement('div');el.id='niksbrowse-status';el.setAttribute('role','status');D.body.appendChild(el);}el.textContent=msg;el.style.display='block';root.clearTimeout(noticeTimer);noticeTimer=root.setTimeout(function(){el.style.display='none';},2600);}
function setup(){if(!D.documentElement)return;apply();if(!D.getElementById('niksbrowse-style')){var style=D.createElement('style');style.id='niksbrowse-style';style.textContent='html[data-niksbrowse="on"] [data-niksbrowse-ad="1"]{display:none!important}html[data-niksbrowse-nav="on"] :focus{outline:3px solid #e3ba72!important;outline-offset:2px!important}#niksbrowse-status{position:fixed!important;z-index:2147483647!important;bottom:3vh!important;right:3vw!important;max-width:90vw!important;font:18px Arial!important;padding:12px 20px!important;background:#18202e!important;color:#fff!important;border:1px solid #d8b36d!important;border-radius:9px!important;pointer-events:none!important}';(D.head||D.documentElement).appendChild(style);}
scan(D);if(root.MutationObserver&&!observer){observer=new root.MutationObserver(function(recs){for(var i=0;i<recs.length;i++){var r=recs[i];if(r.type==='attributes'){if(r.attributeName!=='class'||r.target.tagName==='INS')inspect(r.target);}else{geometryUntil=0;for(var j=0;j<r.addedNodes.length;j++)if(r.addedNodes[j].nodeType===1){var n=r.addedNodes[j];if(scanQueue.indexOf(n)<0)scanQueue.push(n);}}}if(scanQueue.length&&!queued){queued=true;root.setTimeout(flushScans,50);}});observer.observe(D.documentElement,{subtree:true,childList:true,attributes:true,attributeFilter:['src','data-ad-slot','data-ad-client','class']});}}
function flushScans(){queued=false;var batch=scanQueue.splice(0,20);for(var i=0;i<batch.length;i++){var n=batch[i];if(!D.documentElement.contains(n))continue;var nested=false;for(var j=0;j<batch.length;j++){if(i!==j&&batch[j].contains(n)){nested=true;break;}}if(!nested)scan(n);}if(scanQueue.length){queued=true;root.setTimeout(flushScans,50);}}
if(typeof root.fetch==='function'){var originalFetch=root.fetch;root.fetch=function(input){if(enabled&&isBlocked(input)){countBlock();return Promise.reject(new TypeError('NiksBrowse: blocked advertising/tracking host'));}return originalFetch.apply(this,arguments);};}
if(root.XMLHttpRequest&&root.WeakMap){var requests=new root.WeakMap(),xp=root.XMLHttpRequest.prototype,originalOpen=xp.open,originalSend=xp.send;xp.open=function(method,url){requests.set(this,url);return originalOpen.apply(this,arguments);};xp.send=function(){if(enabled&&isBlocked(requests.get(this))){countBlock();var x=this;x.abort();root.setTimeout(function(){try{x.dispatchEvent(new Event('error'));x.dispatchEvent(new Event('loadend'));}catch(e){}},0);return;}return originalSend.apply(this,arguments);};}
try{var originalBeacon=root.navigator.sendBeacon;if(typeof originalBeacon==='function')root.navigator.sendBeacon=function(url){if(enabled&&isBlocked(url)){countBlock();return false;}return originalBeacon.apply(this,arguments);};}catch(e){}
if(typeof root.open==='function'){var originalWindowOpen=root.open;root.open=function(url){if(enabled&&isBlocked(url)){countBlock();return null;}return originalWindowOpen.apply(this,arguments);};}
function textInput(el){return el&&(/^(INPUT|TEXTAREA|SELECT|VIDEO|AUDIO)$/.test(el.tagName)||el.isContentEditable||el.getAttribute('role')==='slider');}
function getGeometry(){var now=Date.now();if(now<geometryUntil)return geometry;var els=D.querySelectorAll('a[href],button:not([disabled]),input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]'),all=[];
for(var i=0;i<els.length&&all.length<180;i++){var e=els[i],r=e.getBoundingClientRect();if(!r.width||!r.height||r.bottom<0||r.right<0||r.top>root.innerHeight||r.left>root.innerWidth||root.getComputedStyle(e).visibility==='hidden')continue;all.push({el:e,x:r.left+r.width/2,y:r.top+r.height/2});}
geometry=all;geometryUntil=now+180;return all;}
root.addEventListener('scroll',function(){geometryUntil=0;},true);root.addEventListener('resize',function(){geometryUntil=0;});
function directional(code){var active=D.activeElement;if(textInput(active))return false;var a=active;if((!a||a===D.body||a===D.documentElement)&&exitAnchor&&D.documentElement.contains(exitAnchor))a=exitAnchor;exitAnchor=null;var ar=a&&a.getBoundingClientRect?a.getBoundingClientRect():null,all=getGeometry(),h=code===37||code===39,best=null,cost=Infinity;

if(!all.length)return false;if(!ar||a===D.body||a===D.documentElement||!ar.width){all[0].el.focus();return true;}var x=ar.left+ar.width/2,y=ar.top+ar.height/2;
for(var j=0;j<all.length;j++){var b=all[j];if(b.el===a)continue;var dx=b.x-x,dy=b.y-y,main=code===37?-dx:code===39?dx:code===38?-dy:dy,cross=Math.abs(h?dy:dx);if(main<=4)continue;var score=main+cross*2.8+(cross>main*2?100:0);if(score<cost){cost=score;best=b;}}if(best&&D.documentElement.contains(best.el)){best.el.focus();return true;}return false;}
function setEnabled(v){enabled=!!v;apply();notify(enabled?'NiksBrowse: фильтр включён':'NiksBrowse: фильтр выключен (для всех ресурсов может потребоваться обновление страницы)');}
function setNav(v){nav=!!v;apply();notify(nav?'NiksBrowse: навигация пультом включена':'NiksBrowse: штатная навигация сайта');}
function editable(el){return el&&(el.tagName==='TEXTAREA'||el.isContentEditable||(el.tagName==='INPUT'&&!/^(checkbox|radio|button|submit|reset|range|file|hidden|color|image)$/i.test(el.type||'text')));}

var pointerOn=false,px=0,py=0,pointerNode=null,pointerToggle=null,hovered=null,pointerLast=0,pointerDirection=0,pointerRepeats=0,consumed={};
function pointerElements(){if(root!==root.top)return;
 if(!D.body)return;
 if(!pointerToggle||!D.documentElement.contains(pointerToggle)){
  pointerToggle=D.createElement('button');pointerToggle.id='niksbrowse-pointer-toggle';pointerToggle.type='button';
  pointerToggle.textContent='\u041a\u0443\u0440\u0441\u043e\u0440';pointerToggle.setAttribute('aria-pressed','false');
  pointerToggle.style.cssText='position:fixed!important;right:16px!important;top:16px!important;z-index:2147483646!important;background:#18202e!important;color:white!important;border:2px solid #d8b36d!important;border-radius:9px!important;padding:8px 16px!important;font:18px Arial!important;cursor:pointer!important';
  pointerToggle.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();setPointer(!pointerOn);});
  D.body.appendChild(pointerToggle);
 }
 if(!pointerNode||!D.documentElement.contains(pointerNode)){
  pointerNode=D.createElement('div');pointerNode.id='niksbrowse-pointer';pointerNode.setAttribute('aria-hidden','true');
  pointerNode.style.cssText='position:fixed!important;left:0!important;top:0!important;width:24px!important;height:24px!important;box-sizing:border-box!important;border:3px solid #fff!important;border-radius:50%!important;box-shadow:0 0 0 2px #121212,0 0 12px #e3ba72!important;z-index:2147483647!important;pointer-events:none!important;display:none';
  var dot=D.createElement('div');dot.style.cssText='position:absolute;left:8px;top:8px;width:2px;height:2px;background:#fff;box-shadow:0 0 2px #000';pointerNode.appendChild(dot);D.body.appendChild(pointerNode);
 }
}
function locatePointer(doc,x,y,depth){
 var target=doc.elementFromPoint(x,y);if(!target)return null;
 if(target.tagName==='IFRAME'&&depth<6){
  var frameDoc=null;try{frameDoc=target.contentDocument;}catch(e){}
  if(!frameDoc)return{frame:true,el:target,x:x,y:y};
  var box=target.getBoundingClientRect(),sx=target.offsetWidth?box.width/target.offsetWidth:1,sy=target.offsetHeight?box.height/target.offsetHeight:1;
  if(!sx||!sy)return null;
  return locatePointer(frameDoc,(x-box.left)/sx-target.clientLeft,(y-box.top)/sy-target.clientTop,depth+1);
 }
 return{el:target,x:x,y:y};
}
function sendMouse(hit,type,buttons,related){
 if(!hit||!hit.el||hit.frame)return true;
 var frameWindow=hit.el.ownerDocument.defaultView;
 try{return hit.el.dispatchEvent(new frameWindow.MouseEvent(type,{bubbles:true,cancelable:true,view:frameWindow,clientX:hit.x,clientY:hit.y,button:0,buttons:buttons||0,relatedTarget:related||null}));}catch(e){return true;}
}
function pointerHover(){
 var hit=locatePointer(D,px,py,0);
 if(hovered&&(!hit||hovered.el!==hit.el)){sendMouse(hovered,'mouseout',0,null);}
 if(hit&&!hit.frame&&(!hovered||hovered.el!==hit.el))sendMouse(hit,'mouseover',0,null);
 if(hit&&!hit.frame)sendMouse(hit,'mousemove',0,null);
 hovered=hit;
}
function paintPointer(){
 px=Math.max(2,Math.min(root.innerWidth-3,px));py=Math.max(2,Math.min(root.innerHeight-3,py));
 if(pointerNode)pointerNode.style.transform='translate3d('+(px-12)+'px,'+(py-12)+'px,0)';
}
function setPointer(v){
 pointerElements();pointerOn=!!v;if(!pointerToggle||!pointerNode){pointerOn=false;return;}
 pointerToggle.setAttribute('aria-pressed',pointerOn?'true':'false');pointerToggle.style.backgroundColor=pointerOn?'#725421':'#18202e';
 if(pointerOn){var a=D.activeElement;if(a&&a.blur)a.blur();px=Math.round(root.innerWidth/2);py=Math.round(root.innerHeight/2);pointerLast=0;pointerRepeats=0;pointerDirection=0;paintPointer();pointerNode.style.display='block';notify('\u041a\u0443\u0440\u0441\u043e\u0440: \u0441\u0442\u0440\u0435\u043b\u043a\u0438, OK, \u041d\u0430\u0437\u0430\u0434');pointerHover();}
 else{if(hovered)sendMouse(hovered,'mouseout',0,null);hovered=null;pointerNode.style.display='none';geometryUntil=0;notify('\u041e\u0431\u044b\u0447\u043d\u0430\u044f \u043d\u0430\u0432\u0438\u0433\u0430\u0446\u0438\u044f');}
}
function pointerClick(){
 var hit=locatePointer(D,px,py,0);if(!hit)return;
 if(hit.frame){notify('\u0412\u043d\u0435\u0448\u043d\u0438\u0439 \u043f\u043b\u0435\u0435\u0440: \u043d\u0443\u0436\u043d\u0430 \u043e\u0431\u044b\u0447\u043d\u0430\u044f \u043c\u044b\u0448\u044c');return;}
 var a=hit.el,field=a.closest&&a.closest('input,textarea,select,[contenteditable="true"]');
 if(field){setPointer(false);try{field.focus();}catch(e){}}
 var accepted=sendMouse(hit,'mousedown',1,null);if(accepted&&!field&&a.ownerDocument===D){var focusable=a.closest&&a.closest('button,a[href],[tabindex],video');if(focusable&&focusable.focus)try{focusable.focus();}catch(e){}}
 sendMouse(hit,'mouseup',0,null);sendMouse(hit,'click',0,null);
}
function pointerMove(k,repeat){
 var now=Date.now();if(repeat&&now-pointerLast<30)return;
 if(repeat&&pointerDirection===k&&now-pointerLast<250)pointerRepeats++;else pointerRepeats=0;
 pointerDirection=k;pointerLast=now;var n=Math.round(Math.max(12,root.innerWidth/95)*Math.min(4,1+pointerRepeats*.28));
 px+=k===37?-n:k===39?n:0;py+=k===38?-n:k===40?n:0;paintPointer();
 if(k===40&&py>root.innerHeight-8)root.scrollBy(0,n);else if(k===38&&py<8)root.scrollBy(0,-n);
 pointerHover();
}
root.addEventListener('keydown',function(e){
 var k=e.keyCode||e.which;
 if(e.isComposing)return;
 if((k===406||k===115)&&!editable(D.activeElement)){e.preventDefault();e.stopImmediatePropagation();consumed[k]=true;if(!e.repeat)setPointer(!pointerOn);return;}
 if(!pointerOn||!((k>=37&&k<=40)||k===13||k===10009||k===27))return;
 e.preventDefault();e.stopImmediatePropagation();consumed[k]=true;
 if(k===10009||k===27){setPointer(false);return;}
 if(k===13){if(!e.repeat)pointerClick();return;}
 pointerMove(k,e.repeat);
},true);
root.addEventListener('keyup',function(e){var k=e.keyCode||e.which;if(consumed[k]){delete consumed[k];e.preventDefault();e.stopImmediatePropagation();}},true);
root.addEventListener('resize',function(){if(pointerOn)paintPointer();});

// Samsung Tizen IME Done=65376, Cancel=65385. Blur the input without blocking IME default actions.
root.addEventListener('keydown',function(e){var k=e.keyCode||e.which,a=D.activeElement;if(nav&&!e.isComposing&&a&&((a.tagName==='INPUT'&&a.type==='number')||a.getAttribute('role')==='spinbutton')&&(k===38||k===40)){e.preventDefault();e.stopImmediatePropagation();exitAnchor=a;geometryUntil=0;a.blur();directional(k);return;}if(!editable(a)||!(k===65376||k===65385||k===10009||k===27))return;exitAnchor=a;geometryUntil=0;a.blur();if(k===10009){e.preventDefault();e.stopImmediatePropagation();}},true);
D.addEventListener('keydown',function(e){var k=e.keyCode||e.which;if(k===403||k===113){if(e.repeat)return;e.preventDefault();setEnabled(!enabled);return;}if(k===404||k===114){if(e.repeat)return;e.preventDefault();setNav(!nav);return;}if(nav&&!e.defaultPrevented&&k>=37&&k<=40&&!textInput(D.activeElement)){var now=Date.now();if(e.repeat&&now-lastArrow<70){e.preventDefault();return;}if(directional(k)){lastArrow=now;e.preventDefault();}}},false);
root.NiksBrowse={version:'0.1.3',isBlocked:isBlocked,stats:function(){return{blockedRequests:count,hiddenElements:hiddenCount,enabled:enabled,navigation:nav,pointer:pointerOn};},setEnabled:setEnabled,setNavigation:setNav,setPointer:setPointer};
if(D.documentElement)setup();else D.addEventListener('DOMContentLoaded',setup,{once:true}); if(D.body)pointerElements();else D.addEventListener('DOMContentLoaded',pointerElements,{once:true});
})(window);
