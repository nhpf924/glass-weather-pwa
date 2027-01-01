/* Project Glass V1 RC shared shell: themes, nav, Spotlight everywhere, install, tabs */
(function(){"use strict";
var script=document.currentScript,src=script?script.getAttribute("src")||"":"";
var ROOT=src.replace(/glass-rc\.js.*$/,""); if(!ROOT)ROOT="./";
var APPS=[
["","🏠 Project Glass","Hub"],["glass-browser/","🧭 Glass Browser","Web browser"],["glass-adblocker/","🛡️ Glass Ad Blocker","Shield"],["glass-weather/","🌦️ Glass Weather","Forecast"],["glass-sky/","🌙 Glass Sky","Sun Moon stars"],["glass-coast/","🌊 Glass Coast","Sea walks"],["glass-ai/","✨ Glass AI","Chat tools"],["glass-os/","🖥️ Glass OS","Launcher"],["glass-darts/","🎯 Glass Darts","501 scorer"],["glass-chess/","♟️ Glass Chess","Play puzzles"],["glass-print/","🖨️ Glass Print","Filament"],["glass-notes/","📝 Glass Notes","Notes tasks"],["glass-music/","🎵 Glass Music","Player"],
["glass-files/","🗂️ Glass Files","Files vault"],["glass-calculator/","🧮 Glass Calculator","Calc converter"],["glass-calendar/","📅 Glass Calendar","Events tasks"],["glass-photos/","🖼️ Glass Photos","Viewer editor"],["glass-translate/","🌍 Glass Translate","Languages"],["glass-games/","🎮 Glass Games","Mini games"],["glass-today/","🧩 Glass Today","Widgets dashboard"],["glass-sync/","🔄 Glass Sync","Export QR"],["glass-themes/","🎨 Glass Themes","Free theme store"],["glass-spotlight/","🔍 Glass Spotlight","Search everything"],["glass-reminders/","🔔 Glass Reminders","Notifications"],["glass-codes/","▦ Glass Codes","QR barcode scanner"],["glass-pdf/","✍️ Glass PDF","PDF signer"],["glass-maps/","🗺️ Glass Maps","Places"],["glass-news/","📰 Glass News","RSS"],["glass-email/","✉️ Glass Email","Composer templates"],["glass-shop/","🛒 Glass Shop","Price tracker"],["glass-fitness/","🏃 Glass Fitness","Workouts"],["glass-sleep/","😴 Glass Sleep","Sleep sounds"],["glass-draw/","🎨 Glass Draw","Whiteboard"],["glass-voice/","🎙️ Glass Voice","Recorder transcribe"],["glass-budget/","💷 Glass Budget","Spending"],["glass-home/","🏠 Glass Home","Inventory"],["settings/","⚙️ Settings","Themes recent"]];
function esc(s){return String(s==null?"":s).replace(/[&<>\"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function get(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function toast(m){var t=document.getElementById("rcToast");if(!t){t=document.createElement("div");t.id="rcToast";t.setAttribute("role","status");document.body.appendChild(t)}t.textContent=m;t.hidden=false;clearTimeout(t._h);t._h=setTimeout(function(){t.hidden=true},2600)}
function download(name,blob){var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(function(){URL.revokeObjectURL(a.href)},4000)}
function applyTheme(){var t=localStorage.getItem("pg-theme")||"light";var eff=t==="system"?(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light"):t;
 if(["light","dark","minimal","poster"].indexOf(eff)<0)eff="light";document.documentElement.dataset.pgTheme=eff;document.documentElement.dataset.pgThemeChoice=t;
 document.documentElement.style.colorScheme=(eff==="light"||eff==="poster")?"light":"dark";
 var acc=localStorage.getItem("pg-accent");if(acc)document.documentElement.style.setProperty("--acc",acc);
 var m=document.querySelector('meta[name="theme-color"]');if(m)m.content=eff==="poster"?"#f7ecd7":eff==="dark"?"#0b1220":eff==="minimal"?"#000000":"#9fd0ff";}
applyTheme();matchMedia("(prefers-color-scheme: dark)").addEventListener&&matchMedia("(prefers-color-scheme: dark)").addEventListener("change",applyTheme);
window.addEventListener("storage",function(e){if(e.key==="pg-theme"||e.key==="pg-accent")applyTheme()});
function openSpot(){closeSpot();var d=document.createElement("div");d.className="rc-spot";d.id="rcSpot";
 d.innerHTML='<div class="rc-spotbox"><input id="rcSpotQ" type="search" placeholder="🔍 Spotlight — search apps…" aria-label="Spotlight search"><div id="rcSpotR" style="margin-top:8px"></div><p class="muted"><small>Enter opens first match · Esc closes</small></p></div>';
 document.body.appendChild(d);var q=d.querySelector("#rcSpotQ"),r=d.querySelector("#rcSpotR");
 function render(){var v=q.value.toLowerCase();var hits=APPS.filter(function(a){return !v||(a[1]+" "+a[2]).toLowerCase().indexOf(v)>-1});
  r.innerHTML=hits.map(function(a){return '<a class="item" style="text-decoration:none;color:inherit" href="'+ROOT+a[0]+'"><span><b>'+esc(a[1])+'</b><br><small>'+esc(a[2])+'</small></span><span>›</span></a>'}).join("")||'<p class="muted">No matches.</p>'}
 q.addEventListener("input",render);q.addEventListener("keydown",function(e){if(e.key==="Enter"){var f=r.querySelector("a");if(f)f.click()}if(e.key==="Escape")closeSpot()});
 d.addEventListener("click",function(e){if(e.target===d)closeSpot()});render();q.focus()}
function closeSpot(){var d=document.getElementById("rcSpot");if(d)d.remove()}
function openNav(){var old=document.getElementById("rcDrawer");if(old){old.remove();return}
 var d=document.createElement("div");d.className="rc-drawer";d.id="rcDrawer";
 d.innerHTML='<nav aria-label="Project Glass apps"><div class="row" style="justify-content:space-between"><h2>🫧 Project Glass <span class="pill">V1 RC</span></h2><button id="rcNavX" aria-label="Close">✕</button></div><input id="rcNavQ" type="search" placeholder="Filter apps…" style="margin-bottom:8px"><div class="rc-navgrid">'+APPS.map(function(a){return '<a href="'+ROOT+a[0]+'">'+esc(a[1])+'</a>'}).join("")+'</div></nav>';
 document.body.appendChild(d);d.querySelector("#rcNavX").onclick=function(){d.remove()};
 d.addEventListener("click",function(e){if(e.target===d)d.remove()});
 var q=d.querySelector("#rcNavQ");q.addEventListener("input",function(){var v=q.value.toLowerCase();d.querySelectorAll(".rc-navgrid a").forEach(function(a){a.style.display=a.textContent.toLowerCase().indexOf(v)>-1?"":"none"})})}
var deferred=null;window.addEventListener("beforeinstallprompt",function(e){e.preventDefault();deferred=e});
function install(){if(deferred){deferred.prompt();return}
 toast(/iphone|ipad/i.test(navigator.userAgent)?"Safari Share → Add to Home Screen → Add":"Browser menu → Install / Add to Home Screen")}
function init(){if(!document.getElementById('rcOverlayCss')){var st=document.createElement('style');st.id='rcOverlayCss';
 st.textContent='#rcSpotBtn{position:fixed;right:14px;bottom:calc(84px + env(safe-area-inset-bottom));z-index:9997;width:46px;height:46px;border-radius:50%;border:1px solid rgba(255,255,255,.7);background:rgba(255,255,255,.45);backdrop-filter:blur(16px);font-size:18px}'
 +'.rc-spot{position:fixed;inset:0;z-index:10000;background:rgba(0,0,0,.4);backdrop-filter:blur(8px);padding:calc(54px + env(safe-area-inset-top)) 12px 12px}'
 +'.rc-spotbox{max-width:560px;margin:auto;background:rgba(240,248,255,.92);color:#102a43;border-radius:24px;padding:12px;max-height:82dvh;overflow:auto}'
 +'.rc-spotbox input{width:100%;font-size:16px;padding:12px;border-radius:14px;border:1px solid #bcd}'
 +'.rc-spotbox .item{display:flex;justify-content:space-between;padding:10px 2px;border-bottom:1px solid #dde}'
 +'.rc-drawer{position:fixed;inset:0;z-index:9999;background:rgba(0,0,0,.35)}'
 +'.rc-drawer nav{position:absolute;top:8px;right:8px;left:8px;max-height:86dvh;overflow:auto;border-radius:26px;padding:14px;background:rgba(240,248,255,.95);color:#102a43}'
 +'.rc-navgrid{display:grid;grid-template-columns:1fr 1fr;gap:7px}.rc-navgrid a{padding:10px;border-radius:15px;background:rgba(255,255,255,.7);color:#102a43;text-decoration:none;font-weight:700;font-size:13px}'
 +'#rcToast{position:fixed;left:50%;transform:translateX(-50%);bottom:140px;z-index:10001;background:#111;color:#fff;padding:10px 16px;border-radius:999px;font-weight:700}';
 document.head.appendChild(st)}
 /* extend existing nav drawer */
 var grid=document.getElementById("pgNavGrid");
 if(grid&&!grid.dataset.rc){grid.dataset.rc="1";var have={};grid.querySelectorAll("a").forEach(function(a){have[a.getAttribute("href")]=1});
  APPS.slice(13).forEach(function(a){var href="../"+a[0];if(have[href])return;var l=document.createElement("a");l.href=href;l.innerHTML="<span>"+esc(a[1])+"</span>";var set1=grid.querySelector('a[href="../settings/"]');grid.insertBefore(l,set1||null)});}
 if(!document.getElementById("rcSpotBtn")){var b=document.createElement("button");b.id="rcSpotBtn";b.type="button";b.textContent="🔍";b.setAttribute("aria-label","Spotlight search");b.onclick=openSpot;document.body.appendChild(b)}
 document.addEventListener("keydown",function(e){if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();openSpot()}if(e.key==="Escape"){closeSpot();var d=document.getElementById("rcDrawer");if(d)d.remove()}});
 /* new-app shell */
 var tabs=document.querySelector("[data-rc-tabs]");
 if(tabs){var names=tabs.dataset.rcTabs.split("|");var bar=document.createElement("div");bar.className="rc-tabs";bar.setAttribute("role","tablist");
  var secs=[].slice.call(document.querySelectorAll("[data-rc-page]"));
  function show(i){secs.forEach(function(s,j){s.hidden=j!==i});bar.querySelectorAll("button").forEach(function(x,j){x.setAttribute("aria-selected",j===i?"true":"false")});window.scrollTo(0,0);document.dispatchEvent(new CustomEvent("rc-tab",{detail:i}))}
  names.forEach(function(n,i){var bt=document.createElement("button");bt.type="button";bt.textContent=n;bt.setAttribute("role","tab");bt.onclick=function(){show(i)};bar.appendChild(bt)});
  document.body.appendChild(bar);
  var tl=document.createElement("div");tl.className="rc-top";tl.id="rcTopL";tl.innerHTML='<button type="button" id="rcInstall">⬇ Install</button>';document.body.appendChild(tl);
  var tr=document.createElement("div");tr.className="rc-top";tr.id="rcTopR";tr.innerHTML='<button type="button" id="rcApps">☰ Apps</button>';document.body.appendChild(tr);
  document.getElementById("rcInstall").onclick=install;document.getElementById("rcApps").onclick=openNav;show(0);
  if("serviceWorker" in navigator)navigator.serviceWorker.register("sw.js").catch(function(){});
 }
 /* recent */
 try{var path=location.pathname.replace(/.*\/v2\//,"");var app=APPS.filter(function(a){return a[0]===path})[0];
  if(app&&path){var rec=get("pg-recent-apps-v1",[]).filter(function(r){return r.href!==path});rec.unshift({name:app[1].replace(/^\S+\s/,""),href:path,at:Date.now()});set("pg-recent-apps-v1",rec.slice(0,8))}}catch(e){}
}
window.RC={APPS:APPS,ROOT:ROOT,esc:esc,get:get,set:set,toast:toast,download:download,openSpot:openSpot,openNav:openNav,applyTheme:applyTheme,uid:function(){return Date.now().toString(36)+Math.random().toString(36).slice(2,7)},money:function(n){return "£"+Number(n||0).toFixed(2)}};
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();
