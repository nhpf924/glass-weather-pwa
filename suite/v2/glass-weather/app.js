"use strict";
const $=id=>document.getElementById(id);
const KEY="glass-weather-settings-v1";
const defaults={tempUnit:"c",windUnit:"kmh",profile:"",place:{name:"Berlin",admin:"Berlin",country:"Germany",latitude:52.52,longitude:13.41},setupDone:false};
let settings=load();let weather=null;let deferredInstall=null;
function load(){try{return {...defaults,...JSON.parse(localStorage.getItem(KEY)||"{}"),place:{...defaults.place,...(JSON.parse(localStorage.getItem(KEY)||"{}").place||{})}}}catch{return structuredClone(defaults)}}
function save(){localStorage.setItem(KEY,JSON.stringify(settings))}
const codes={0:"Clear sky",1:"Mainly clear",2:"Partly cloudy",3:"Overcast",45:"Fog",48:"Fog",51:"Light drizzle",53:"Drizzle",55:"Dense drizzle",56:"Freezing drizzle",57:"Freezing drizzle",61:"Light rain",63:"Rain",65:"Heavy rain",66:"Freezing rain",67:"Freezing rain",71:"Light snow",73:"Snow",75:"Heavy snow",77:"Snow grains",80:"Light showers",81:"Showers",82:"Heavy showers",85:"Snow showers",86:"Snow showers",95:"Thunderstorm",96:"Thunderstorm with hail",99:"Thunderstorm with hail"};
function icon(code,day=true){const rays=day?'<g class="rays" stroke="#f5c451" stroke-width="3.5" stroke-linecap="round">'+Array.from({length:8},(_,i)=>{const a=i*Math.PI/4;return `<line x1="${34+Math.cos(a)*19}" y1="${30+Math.sin(a)*19}" x2="${34+Math.cos(a)*25}" y2="${30+Math.sin(a)*25}"/>`}).join('')+'</g>':'';
 const sun=day?rays+'<circle cx="34" cy="30" r="14" fill="#ffe28a" stroke="#f5c451" stroke-width="3"/>':'<path d="M42 18a18 18 0 1 0 10 28A21 21 0 0 1 42 18z" fill="#cfe6ff"/>';
 const cloud='<path d="M24 58a13 13 0 0 1 2-25.8A18 18 0 0 1 61 27a15 15 0 0 1 8 28z" fill="#fff" stroke="#b9d9f6" stroke-width="3"/>';
 let extra="";if([51,53,55,61,63,65,80,81,82].includes(code))extra='<path d="M32 66l-4 10M50 66l-4 10M68 66l-4 10" stroke="#4b9bd8" stroke-width="4" stroke-linecap="round"/>';
 if([71,73,75,77,85,86].includes(code))extra='<path d="M30 70h.1M48 74h.1M66 70h.1" stroke="#7db8ef" stroke-width="7" stroke-linecap="round"/>';
 if(code>=95)extra='<path d="M50 58 38 78h12l-6 14 22-24H53l7-10z" fill="#ffd95e"/>';
 const body=(code<=1)?sun:(code===2?sun+cloud:cloud);return `<svg viewBox="0 0 96 96" role="img" aria-label="${codes[code]||"Weather"}">${body}${extra}</svg>`}
const temp=c=>settings.tempUnit==="f"?Math.round(c*9/5+32)+"°F":Math.round(c)+"°C";
const wind=k=>settings.windUnit==="mph"?Math.round(k*.621371)+" mph":Math.round(k)+" km/h";
const fmtTime=iso=>new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit"}).format(new Date(iso));
const fmtDay=iso=>new Intl.DateTimeFormat(undefined,{weekday:"short",day:"numeric",month:"short"}).format(new Date(iso+"T12:00:00"));
let loading=false,lastLoadedAt=0;
async function loadWeather(){if(loading)return;loading=true;const rb=$("refreshBtn"),hb=$("heroRefreshBtn");rb.disabled=true;if(hb)hb.disabled=true;rb.classList.add("spinning");rb.querySelector(".btn-label").textContent="…";setStatus("Loading weather…");$("errorCard").hidden=true;
 const p=settings.place;const url=`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,cloud_cover,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,dew_point_2m,precipitation_probability,precipitation,weather_code,cloud_cover,visibility,pressure_msl,wind_speed_10m,wind_gusts_10m,uv_index,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,apparent_temperature_max,apparent_temperature_min,sunrise,sunset,precipitation_sum,precipitation_probability_max,wind_speed_10m_max,wind_gusts_10m_max,uv_index_max&timezone=auto&forecast_days=10`;
 try{const r=await fetch(url);if(!r.ok)throw new Error("Open-Meteo returned "+r.status);weather=await r.json();render();setStatus("");lastLoadedAt=Date.now();
  const t=new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"});
  const uh=$("updatedHero");if(uh)uh.textContent="Updated "+t+" · "+settings.place.name+" · auto-refreshes";}
 catch(e){$("errorText").textContent=e.message+". Check your connection and try again.";$("errorCard").hidden=false;setStatus("Weather unavailable.");
  const uh=$("updatedHero");if(uh&&lastLoadedAt)uh.textContent="Couldn’t refresh — showing last update.";}
 finally{loading=false;rb.disabled=false;const hb2=$("heroRefreshBtn");if(hb2)hb2.disabled=false;rb.classList.remove("spinning");rb.querySelector(".btn-label").textContent="↻";}}
function setStatus(t){$("status").textContent=t}
function render(){const p=settings.place,c=weather.current,d=weather.daily,h=weather.hourly;
 $("placeLine").textContent=[p.name,p.admin,p.country].filter(Boolean).join(", ");
 $("localTime").textContent=new Intl.DateTimeFormat(undefined,{weekday:"long",hour:"numeric",minute:"2-digit",timeZone:weather.timezone}).format(new Date());
 animateTemp(c.temperature_2m);$("condition").textContent=codes[c.weather_code]||"Weather";
 $("feelsLike").textContent="Feels like "+temp(c.apparent_temperature);
 const sunsetD=new Date(d.sunset[0]),sunriseD=new Date(d.sunrise[0]),nowD=new Date();
 const lightLeft=sunsetD-nowD,lightTxt=nowD<sunriseD?` · sunrise ${fmtTime(d.sunrise[0])}`:lightLeft>0?` · ${Math.floor(lightLeft/36e5)}h ${Math.round(lightLeft%36e5/6e4)}m of light left`:" · sun is down";
 $("todayRange").textContent=`Today ${temp(d.temperature_2m_min[0])} to ${temp(d.temperature_2m_max[0])} · ☀️ ${fmtTime(d.sunrise[0])}–${fmtTime(d.sunset[0])}${lightTxt}`;
 $("heroIcon").innerHTML=icon(c.weather_code,!!c.is_day);
 const dirs=["N","NE","E","SE","S","SW","W","NW"];const dir=dirs[Math.round(c.wind_direction_10m/45)%8];
 const uvMax=d.uv_index_max[0],uvCat=uvMax==null?"":uvMax<3?" low":uvMax<6?" moderate":uvMax<8?" high":" very high";
 const details=[["Wind & gusts",`${wind(c.wind_speed_10m)} ${dir} · gusts ${wind(c.wind_gusts_10m)}`],["Rain chance today",(d.precipitation_probability_max[0]??0)+"%" ],["UV max today",(uvMax??"—")+uvCat]];
 $("detailsGrid").innerHTML=details.map((x,i)=>`<article class="detail glass" style="animation-delay:${i*60}ms"><span>${x[0]}</span><strong>${x[1]}</strong></article>`).join("");
 let start=h.time.findIndex(t=>new Date(t)>=new Date(c.time));if(start<0)start=0;const idx=Array.from({length:24},(_,i)=>start+i).filter(i=>i<h.time.length);
 $("hours").innerHTML=idx.map((i,n)=>{const rp=h.precipitation_probability[i]??0;
  return `<article class="hour${n===0?" is-now":""}" style="animation-delay:${Math.min(n,12)*45}ms" aria-label="${n===0?"Now, ":""}${fmtTime(h.time[i])}, ${codes[h.weather_code[i]]||"Weather"}, ${temp(h.temperature_2m[i])}, rain chance ${rp} percent, wind ${wind(h.wind_speed_10m[i])}">${n===0?'<span class="now-badge">Now</span>':""}<small>${fmtTime(h.time[i])}</small>${icon(h.weather_code[i],!!h.is_day[i])}<b>${temp(h.temperature_2m[i])}</b><small>💧 ${rp}%</small><span class="rain-bar" aria-hidden="true"><i style="width:${Math.min(100,rp)}%"></i></span><small>${wind(h.wind_speed_10m[i])}</small></article>`}).join("");
 const vals=idx.map(i=>h.temperature_2m[i]),min=Math.min(...vals),max=Math.max(...vals),span=Math.max(1,max-min);
 const pts=vals.map((v,i)=>`${(i/(vals.length-1))*100},${92-((v-min)/span)*72}`).join(" ");
 $("hourChart").innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="#2f7fc4" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`;
 const weekMin=Math.min(...d.temperature_2m_min),weekMax=Math.max(...d.temperature_2m_max),wspan=Math.max(1,weekMax-weekMin);
 $("days").innerHTML=d.time.map((day,i)=>{const left=((d.temperature_2m_min[i]-weekMin)/wspan)*100,width=Math.max(6,((d.temperature_2m_max[i]-d.temperature_2m_min[i])/wspan)*100);
 const dow=new Date(day+"T12:00:00").getDay(),rainPct=d.precipitation_probability_max[i]??0,rainCol=rainPct>=60?"#b03030":rainPct>=30?"#9a6200":"#1e7a3c";
 return `<button class="day${dow===0||dow===6?" alpha-weekend":""}" type="button" aria-expanded="false" aria-label="${i===0?"Today":fmtDay(day)}, ${codes[d.weather_code[i]]||"Weather"}, ${temp(d.temperature_2m_min[i])} to ${temp(d.temperature_2m_max[i])}, rain chance ${d.precipitation_probability_max[i]??0} percent. Tap for detail."><span class="day-main"><b>${i===0?"Today":fmtDay(day)}<span class="alpha-cond">${codes[d.weather_code[i]]||"Weather"}</span></b>${icon(d.weather_code[i],true)}<span>${temp(d.temperature_2m_min[i])} <span class="range" style="display:inline-block;width:45%;vertical-align:middle"><i style="left:${left}%;width:${width}%"></i></span> ${temp(d.temperature_2m_max[i])}</span><span class="rain" style="color:${rainCol};font-weight:800">💧 ${rainPct}%</span><span class="alpha-chev" aria-hidden="true">▾</span></span><span class="day-detail">${d.precipitation_sum?.[i]>0?`Rain amount ${d.precipitation_sum[i]} mm · `:""}Wind up to ${wind(d.wind_speed_10m_max[i])} · UV ${d.uv_index_max[i]??"—"} · Sunrise ${fmtTime(d.sunrise[i])} · Sunset ${fmtTime(d.sunset[i])}</span></button>`}).join("");
 document.querySelectorAll(".day").forEach(b=>b.onclick=()=>{const open=b.classList.toggle("open");b.setAttribute("aria-expanded",String(open))});observeReveals();renderSkyExtras();}
async function searchTown(q,box){if(!q){box.innerHTML='<p class="muted">Type a town name first, then tap Search.</p>';return}
 box.innerHTML='<p class="muted">Searching…</p>';
 try{const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(q)}&count=6&language=en&format=json`);if(!r.ok)throw new Error("search "+r.status);const data=await r.json();
 if(!data.results?.length){box.innerHTML='<p class="muted">No places found.</p>';return}
 box.innerHTML=data.results.map((x,i)=>`<button class="result" type="button" data-i="${i}"><b>${x.name}</b> — ${[x.admin1,x.country].filter(Boolean).join(", ")}</button>`).join("");
 box.querySelectorAll(".result").forEach(b=>b.onclick=()=>{const x=data.results[+b.dataset.i];settings.place={name:x.name,admin:x.admin1||"",country:x.country||"",latitude:x.latitude,longitude:x.longitude};settings.setupDone=true;save();$("setupCard").hidden=true;closeDialog();box.innerHTML="";setStatus("Showing weather for "+x.name+".");loadWeather();});}
 catch{box.innerHTML='<p class="muted">Place search failed. Try again.</p>'}}
function closeDialog(){const dlg=$("settingsDialog");if(dlg.open)dlg.close()}
function applySetupUnits(){settings.tempUnit=$("setupTempUnit").value;settings.windUnit=$("setupWindUnit").value}
function locate(btn,msgEl){const say=t=>{if(msgEl)msgEl.textContent=t;setStatus(t)};
 if(!navigator.geolocation){say("Location is not available in this browser. Type your town instead.");return}
 if(btn){btn.disabled=true;btn.dataset.label=btn.textContent;btn.textContent="Finding you…"}
 say("Finding your location… allow location access if asked.");
 navigator.geolocation.getCurrentPosition(pos=>{if(btn){btn.disabled=false;btn.textContent=btn.dataset.label}
  settings.place={name:"My location",admin:"",country:`${pos.coords.latitude.toFixed(3)}, ${pos.coords.longitude.toFixed(3)}`,latitude:pos.coords.latitude,longitude:pos.coords.longitude};
  applySetupUnits();settings.setupDone=true;save();syncSettings();$("setupCard").hidden=true;closeDialog();say("");loadWeather();},
 err=>{if(btn){btn.disabled=false;btn.textContent=btn.dataset.label}
  say(err&&err.code===1?"Location permission was denied. Type your town instead, or allow location in Settings.":"Couldn’t get your location. Type your town instead.");},
 {timeout:12000,maximumAge:600000});}
function syncSettings(){$("tempUnit").value=settings.tempUnit;$("windUnit").value=settings.windUnit;$("setupTempUnit").value=settings.tempUnit;$("setupWindUnit").value=settings.windUnit;$("profileInput").value=settings.profile||""}
$("refreshBtn").onclick=loadWeather;$("retryBtn").onclick=loadWeather;
const heroRefresh=$("heroRefreshBtn");if(heroRefresh)heroRefresh.onclick=loadWeather;
document.addEventListener("visibilitychange",()=>{if(!document.hidden&&lastLoadedAt&&Date.now()-lastLoadedAt>10*60*1000)loadWeather()});
$("hours").addEventListener("keydown",e=>{if(e.key==="ArrowRight"||e.key==="ArrowLeft"){e.preventDefault();e.currentTarget.scrollBy({left:e.key==="ArrowRight"?180:-180,behavior:"smooth"})}});
$("settingsBtn").onclick=()=>{syncSettings();$("settingsDialog").showModal()};
["tempUnit","windUnit"].forEach(id=>$(id).onchange=()=>{settings.tempUnit=$("tempUnit").value;settings.windUnit=$("windUnit").value;settings.setupDone=true;save();syncSettings();setStatus("Units saved.");if(weather)render()});
window.__gwSetPlace=place=>{settings.place=place;settings.setupDone=true;save();syncSettings();loadWeather()};
$("saveSettings").onclick=()=>{settings.tempUnit=$("tempUnit").value;settings.windUnit=$("windUnit").value;settings.profile=$("profileInput").value.trim();settings.setupDone=true;save();$("setupCard").hidden=true;closeDialog();setStatus("Settings saved.");if(weather)render()};
$("locateBtn").onclick=e=>locate(e.currentTarget,$("townMsg"));$("setupLocate").onclick=e=>locate(e.currentTarget,$("setupMsg"));
$("townForm").onsubmit=e=>{e.preventDefault();searchTown($("townInput").value.trim(),$("townResults"))};
$("setupTownForm").onsubmit=e=>{e.preventDefault();applySetupUnits();save();searchTown($("setupTown").value.trim(),$("setupResults"))};
["setupTempUnit","setupWindUnit"].forEach(id=>$(id).onchange=()=>{applySetupUnits();save();syncSettings();if(weather)render()});
$("setupSkip").onclick=()=>{applySetupUnits();settings.setupDone=true;save();syncSettings();$("setupCard").hidden=true;setStatus("Showing weather for Berlin. Tap Settings any time to change place.");if(weather)render()};
const quick=[["Berlin",52.52,13.41,"Germany"],["London",51.5074,-0.1278,"United Kingdom"],["Eastbourne",50.7687,0.2905,"United Kingdom"],["Paris",48.8566,2.3522,"France"],["New York",40.7128,-74.006,"United States"],["Tokyo",35.6762,139.6503,"Japan"]];
$("quickPlaces").innerHTML=quick.map((q,i)=>`<button class="btn soft" type="button" data-i="${i}">${q[0]}</button>`).join("");
$("quickPlaces").querySelectorAll("button").forEach(b=>b.onclick=()=>{const q=quick[+b.dataset.i];settings.place={name:q[0],admin:"",country:q[3],latitude:q[1],longitude:q[2]};settings.setupDone=true;save();$("setupCard").hidden=true;closeDialog();setStatus("Showing weather for "+q[0]+".");loadWeather();});
const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone;
const INSTALL_URL="https://nhpf924.github.io/glass-weather-pwa/";
const ua=navigator.userAgent||"";
const isIOS=/iphone|ipad|ipod/i.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
const isSafari=/safari/i.test(ua)&&!/crios|fxios|edgios|opios|chrome|chromium|android/i.test(ua);
const inAppBrowser=/fban|fbav|instagram|line\/|twitter|micromessenger|snapchat|tiktok/i.test(ua);
function markInstalled(){const b=$("installBtn");b.textContent="✓";b.setAttribute("aria-label","Installed");b.title="Installed";$("installCard").hidden=true}
function openInstallSheet(){const dlg=$("installDialog"),status=$("installSheetStatus"),steps=$("installSteps"),warn=$("installBrowserWarn");
 if(standalone){status.textContent="Already installed — you’re using the Home Screen app. Nice one.";steps.hidden=true}
 else{steps.hidden=false;
  status.textContent=isIOS?"Three taps in Safari and it lives on your Home Screen like a real app.":"Install it for a Home Screen icon and full-screen app feel.";
  if(inAppBrowser||(isIOS&&!isSafari)){warn.hidden=false;warn.textContent="You’re in an in-app browser, which can’t install apps. Copy the link below, paste it into Safari, then follow the steps."}
  else warn.hidden=true;
  $("nativeInstallBtn").hidden=!deferredInstall}
 if(typeof dlg.showModal==="function"&&!dlg.open)dlg.showModal();else dlg.setAttribute("open","")}
async function nativeInstall(){if(!deferredInstall){openInstallSheet();return}
 deferredInstall.prompt();const choice=await deferredInstall.userChoice;deferredInstall=null;$("nativeInstallBtn").hidden=true;
 if(choice&&choice.outcome==="accepted"){markInstalled();setStatus("Installed — find Glass Weather on your Home Screen.")}
 else openInstallSheet()}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;if(!standalone){$("installBtn").hidden=false;if(!localStorage.getItem("glass-weather-install-dismissed"))$("installCard").hidden=false;$("nativeInstallBtn").hidden=false}});
window.addEventListener("appinstalled",()=>{deferredInstall=null;markInstalled();setStatus("Installed — find Glass Weather on your Home Screen.")});
$("installBtn").onclick=()=>{if(deferredInstall&&!standalone)nativeInstall();else openInstallSheet()};
$("installHowBtn").onclick=openInstallSheet;
$("nativeInstallBtn").onclick=nativeInstall;
$("copyLinkBtn").onclick=async()=>{const msg=$("copyMsg");
 try{if(navigator.clipboard&&navigator.clipboard.writeText)await navigator.clipboard.writeText(INSTALL_URL);
  else{const ta=document.createElement("textarea");ta.value=INSTALL_URL;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();document.execCommand("copy");ta.remove()}
  msg.textContent="Link copied — paste it into Safari."}
 catch{msg.textContent="Copy this link: "+INSTALL_URL}};
$("installDismiss").onclick=()=>{$("installCard").hidden=true;localStorage.setItem("glass-weather-install-dismissed","1")};
if(!standalone&&!localStorage.getItem("glass-weather-install-dismissed")){$("installText").textContent=isIOS?"Add it to your Home Screen for the cloud icon and full-screen app. Takes about 10 seconds in Safari.":"Add it to your Home Screen for full-screen, app-like use.";$("installCard").hidden=false}
if(standalone)markInstalled();
if(!settings.setupDone)$("setupCard").hidden=false;
syncSettings();loadWeather();setInterval(loadWeather,15*60*1000);

// v5 Fun animation engine
const reducedMotion=matchMedia("(prefers-reduced-motion: reduce)").matches;
let lastTempShown=null,lastTempUnit=null;
function animateTemp(celsius){const el=$("currentTemp");const target=settings.tempUnit==="f"?celsius*9/5+32:celsius;const suffix=settings.tempUnit==="f"?"°F":"°C";
 if(reducedMotion||lastTempShown===null||lastTempUnit!==settings.tempUnit){el.textContent=Math.round(target)+suffix;lastTempShown=target;lastTempUnit=settings.tempUnit;return}
 const from=lastTempShown,start=performance.now(),dur=650;lastTempShown=target;lastTempUnit=settings.tempUnit;
 const step=now=>{const t=Math.min(1,(now-start)/dur),e=1-Math.pow(1-t,3);el.textContent=Math.round(from+(target-from)*e)+suffix;if(t<1)requestAnimationFrame(step)};
 requestAnimationFrame(step)}
let revealObserver=null;
function observeReveals(){const els=document.querySelectorAll(".app>.glass:not(.map-card),.app>.acc,.app .duo-grid>*,.app>.sky-bottom");
 if(reducedMotion||!("IntersectionObserver"in window)){els.forEach(e=>e.classList.add("in"));return}
 document.documentElement.classList.add("js-anim");
 if(!revealObserver)revealObserver=new IntersectionObserver(entries=>{entries.forEach(en=>{if(en.isIntersecting){en.target.classList.add("in");revealObserver.unobserve(en.target)}})},{threshold:.08,rootMargin:"0px 0px -4% 0px"});
 els.forEach((e,i)=>{if(!e.classList.contains("reveal")){e.classList.add("reveal");e.style.transitionDelay=(Math.min(i,5)*55)+"ms"}if(!e.classList.contains("in"))revealObserver.observe(e)})}
let bottomArmed=true;
function celebrate(){const box=$("skyBottom");if(!box)return;
 const drops=$("droplets");drops.innerHTML="";
 if(!reducedMotion){for(let i=0;i<20;i++){const d=document.createElement("span");d.className="drop"+(i%3===0?" spark":"");
  d.style.left=(18+Math.random()*64)+"%";d.style.setProperty("--x",Math.round((Math.random()-.5)*190)+"px");
  d.style.setProperty("--y",Math.round(-55-Math.random()*95)+"px");d.style.setProperty("--r",Math.round((Math.random()-.5)*160)+"deg");
  d.style.setProperty("--d",Math.round(Math.random()*220)+"ms");drops.appendChild(d)}}
 box.classList.remove("party");void box.offsetWidth;box.classList.add("party");
 document.body.classList.remove("bottom-party");void document.body.offsetWidth;document.body.classList.add("bottom-party");
 $("skyBottomMsg").textContent="You reached the bottom of the sky! Tap the cloud to do it again.";
 setTimeout(()=>{box.classList.remove("party");document.body.classList.remove("bottom-party");drops.innerHTML=""},1700)}
$("mascotBtn").onclick=celebrate;
if("IntersectionObserver"in window){new IntersectionObserver(entries=>{entries.forEach(en=>{
 if(en.isIntersecting&&en.intersectionRatio>=.55&&bottomArmed){bottomArmed=false;celebrate()}
 if(!en.isIntersecting)bottomArmed=true})},{threshold:[0,.55,.9]}).observe($("skyBottom"))}
observeReveals();
if("serviceWorker"in navigator){let refreshing=false;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(refreshing||sessionStorage.getItem("glass-weather-beta3-reloaded"))return;refreshing=true;sessionStorage.setItem("glass-weather-beta3-reloaded","1");location.reload()});window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(r=>r.update()).catch(()=>{}))}

// ===== v9 Sky: Best Sky Window, radar, air quality, moon & sun, feature cards =====
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
const compass16=deg=>["N","NNE","NE","ENE","E","ESE","SE","SSE","S","SSW","SW","WSW","W","WNW","NW","NNW"][Math.round(((deg%360)+360)%360/22.5)%16];
function hourIndexNow(){const h=weather.hourly,c=weather.current;let i=h.time.findIndex(t=>new Date(t)>=new Date(c.time));return i<0?0:i}
function skyScoreAt(i){const h=weather.hourly;const rain=h.precipitation_probability?.[i]??0,mm=h.precipitation?.[i]??0;
 const gust=h.wind_gusts_10m?.[i]??h.wind_speed_10m[i],feels=h.apparent_temperature?.[i]??h.temperature_2m[i],code=h.weather_code[i];
 let s=100;s-=rain*.55;s-=Math.min(30,mm*22);s-=clamp((gust-18)*1.1,0,34);
 s-=clamp(Math.abs(feels-19)*1.7,0,34);if(code>=95)s-=38;else if(code>=71&&code<=86)s-=20;else if(code>=51)s-=14;else if(code===3)s-=5;else if(code===45||code===48)s-=16;
 if(!h.is_day[i])s-=13;return Math.round(clamp(s,2,100))}
function renderSkyWindow(){const h=weather.hourly,start=hourIndexNow(),n=Math.min(36,h.time.length-start);
 const scores=Array.from({length:n},(_,k)=>skyScoreAt(start+k));
 // best contiguous 2-4h window by average score, preferring sooner on ties
 let best={i:0,len:2,avg:-1};
 for(let len=2;len<=4;len++)for(let i=0;i+len<=n;i++){const avg=scores.slice(i,i+len).reduce((a,b)=>a+b,0)/len-(i*.12);
  if(avg>best.avg)best={i,len,avg}}
 const t0=new Date(h.time[start+best.i]),t1=new Date(h.time[start+best.i+best.len]);
 const fmt=d=>new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit",timeZone:weather.timezone}).format(d);
 const dayLabel=d=>{const today=new Date(weather.current.time);return d.getDate()===today.getDate()?"today":new Intl.DateTimeFormat(undefined,{weekday:"long",timeZone:weather.timezone}).format(d)};
 const bi=start+best.i,rain=h.precipitation_probability?.[bi]??0,gust=Math.round(h.wind_gusts_10m?.[bi]??h.wind_speed_10m[bi]);
 $("skyScore").textContent="Score "+Math.round(best.avg)+"/100";
 $("skyWindowText").textContent=`Best window ${dayLabel(t0)} ${fmt(t0)}–${fmt(t1)} — ${rain<=20?"dry":rain<=50?"mostly dry":"showery"}, gusts ${wind(gust)}, feels like ${temp(h.apparent_temperature?.[bi]??h.temperature_2m[bi])}.`;
 // rain-from + leave-by guidance
 let rainAt=-1;for(let k=0;k<n;k++){if((h.precipitation_probability?.[start+k]??0)>=55||(h.precipitation?.[start+k]??0)>=.4){rainAt=k;break}}
 const sunset=new Date(weather.daily.sunset[0]);
 let advice="";
 if(rainAt===0)advice="Rain is likely right now — waterproofs on, or wait for the window above.";
 else if(rainAt>0)advice=`Rain from ~${fmt(new Date(h.time[start+rainAt]))} — be back before then.`;
 else advice="No serious rain soon — pick your moment.";
 if(new Date()<sunset)advice+=` Golden hour ${fmt(new Date(sunset-45*60000))}.`;
 $("skyAdvice").textContent=advice;
 $("skyTimeline").innerHTML=scores.slice(0,24).map((s,k)=>{const inBest=k>=best.i&&k<best.i+best.len;
  const rainy=(h.precipitation_probability?.[start+k]??0)>=55;
  const hr=new Intl.DateTimeFormat(undefined,{hour:"numeric",timeZone:weather.timezone}).format(new Date(h.time[start+k]));
  return `<div class="sky-bar${inBest?" best":rainy?" rainy":""}" style="height:${Math.max(10,s*.4)}px" title="${hr}: score ${s}">${k%6===0?`<span>${hr}</span>`:""}</div>`}).join("")}
// --- interactive tile maps: pan, pinch/wheel/button zoom, fullscreen (v10) ---
function tileXY(lat,lon,z){const n=2**z,x=(lon+180)/360*n,latR=lat*Math.PI/180;
 const y=(1-Math.log(Math.tan(latR)+1/Math.cos(latR))/Math.PI)/2*n;return{x,y,n}}
function latLonFromWorldPx(px,py,z){const n=2**z,lon=px/256/n*360-180;
 const lat=Math.atan(Math.sinh(Math.PI*(1-2*py/256/n)))*180/Math.PI;
 return{lat:clamp(lat,-85,85),lon:((lon+540)%360)-180}}
function makeMap(id,shellId,fullBtnId){return{id,el:$(id),shell:$(shellId),fullBtn:$(fullBtnId),
 lat:settings.place.latitude,lon:settings.place.longitude,zoom:7,overlay:null,dots:[],loaded:false,
 pointers:new Map(),drag:null,pinch:null,wheelAt:0,status:"Loading map…",statusError:false,tileOk:0,tileErr:0}}
const maps={radar:makeMap("radarMap","radarShell","radarFull"),aq:makeMap("aqMap","aqShell","aqFull")};
let mapsPlaceKey=settings.place.latitude+","+settings.place.longitude;
function projectOnMap(m,la,lo,w,hgt){const c=tileXY(m.lat,m.lon,m.zoom),p=tileXY(la,lo,m.zoom);
 return{left:p.x*256-(c.x*256-w/2),top:p.y*256-(c.y*256-hgt/2)}}
function baseTileUrl(z,x,y){return `https://tile.openstreetmap.org/${z}/${x}/${y}.png`}
function baseTileFallback(z,x,y){return `https://tile.openstreetmap.de/${z}/${x}/${y}.png`}
function drawMap(m){const el=m.el;if(!el)return;const w=el.clientWidth||340,hgt=el.clientHeight||212,z=m.zoom;
 const{x,y,n}=tileXY(m.lat,m.lon,z),cx=x*256,cy=y*256;let html="";m.tileOk=0;m.tileErr=0;
 const x0=Math.floor((cx-w/2)/256)-1,x1=Math.floor((cx+w/2)/256)+1,y0=Math.floor((cy-hgt/2)/256)-1,y1=Math.floor((cy+hgt/2)/256)+1;
 for(let tx=x0;tx<=x1;tx++)for(let ty=y0;ty<=y1;ty++){if(ty<0||ty>=n)continue;const wx=((tx%n)+n)%n;
  const left=Math.round(tx*256-(cx-w/2)),top=Math.round(ty*256-(cy-hgt/2));
  html+=`<img class="tile" alt="" draggable="false" loading="eager" decoding="async" data-fallback="${baseTileFallback(z,wx,ty)}" src="${baseTileUrl(z,wx,ty)}" style="left:${left}px;top:${top}px">`;
  if(m.overlay)html+=`<img class="tile radar-tile" alt="" draggable="false" loading="eager" decoding="async" src="${m.overlay(z,wx,ty)}" style="left:${left}px;top:${top}px">`}
 m.dots.forEach(d=>{const pos=projectOnMap(m,d.lat,d.lon,w,hgt);
  html+=`<div class="aq-dot" title="AQI ${d.aqi}" style="left:${pos.left}px;top:${pos.top}px;background:${d.colour}">${d.aqi}</div>`});
 const mp=projectOnMap(m,settings.place.latitude,settings.place.longitude,w,hgt);
 html+=`<div class="map-marker" aria-hidden="true" style="left:${mp.left}px;top:${mp.top}px"></div>`;
 const status=m.status?`<div class="map-status${m.statusError?" error":""}" role="status">${m.status}</div>`:"";
 el.innerHTML='<div class="map-layer">'+html+'</div>'+status;
 el.querySelectorAll("img.tile").forEach(img=>{const radar=img.classList.contains("radar-tile");
  img.onload=()=>{if(radar)return;m.tileOk++;if(m.status&&!m.statusError){m.status="";const s=el.querySelector(".map-status");if(s)s.remove()}};
  img.onerror=()=>{if(radar){img.remove();return}
   if(img.dataset.fallback&&!img.dataset.tried){img.dataset.tried="1";img.src=img.dataset.fallback;return}
   m.tileErr++;img.remove();
   if(!m.tileOk){m.status="Map tiles couldn’t load — tap Retry.";m.statusError=true;
    if(!el.querySelector(".map-status"))el.insertAdjacentHTML("beforeend",`<div class="map-status error" role="status">${m.status}</div>`)}}})}
function mapLayer(m){return m.el.querySelector(".map-layer")}
function commitPan(m,dx,dy){const c=tileXY(m.drag.lat,m.drag.lon,m.zoom);
 const ll=latLonFromWorldPx(c.x*256-dx,c.y*256-dy,m.zoom);m.lat=ll.lat;m.lon=ll.lon}
function attachMapGestures(m){const el=m.el;
 el.addEventListener("pointerdown",e=>{try{el.setPointerCapture?.(e.pointerId)}catch{}
  m.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});
  const pts=[...m.pointers.values()];
  if(pts.length===1)m.drag={x:pts[0].x,y:pts[0].y,lat:m.lat,lon:m.lon,dx:0,dy:0};
  if(pts.length===2){m.drag=null;m.pinch={dist:Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y),zoom:m.zoom,scale:1}}});
 el.addEventListener("pointermove",e=>{if(!m.pointers.has(e.pointerId))return;
  m.pointers.set(e.pointerId,{x:e.clientX,y:e.clientY});const pts=[...m.pointers.values()],layer=mapLayer(m);
  if(pts.length===2&&m.pinch){const dist=Math.hypot(pts[0].x-pts[1].x,pts[0].y-pts[1].y);
   m.pinch.scale=clamp(dist/Math.max(1,m.pinch.dist),.4,2.6);
   if(layer)layer.style.transform=`scale(${m.pinch.scale})`}
  else if(pts.length===1&&m.drag){m.drag.dx=pts[0].x-m.drag.x;m.drag.dy=pts[0].y-m.drag.y;
   if(layer)layer.style.transform=`translate(${m.drag.dx}px,${m.drag.dy}px)`}});
 const endPointer=e=>{if(!m.pointers.has(e.pointerId))return;m.pointers.delete(e.pointerId);
  if(m.pinch&&m.pointers.size<2){m.zoom=clamp(Math.round(m.pinch.zoom+Math.log2(m.pinch.scale||1)),4,11);m.pinch=null;drawMap(m);
   const rest=[...m.pointers.values()][0];
   if(rest)m.drag={x:rest.x,y:rest.y,lat:m.lat,lon:m.lon,dx:0,dy:0};return}
  if(m.drag&&m.pointers.size===0){if(m.drag.dx||m.drag.dy)commitPan(m,m.drag.dx,m.drag.dy);m.drag=null;drawMap(m)}};
 el.addEventListener("pointerup",endPointer);el.addEventListener("pointercancel",endPointer);
 el.addEventListener("wheel",e=>{e.preventDefault();
  const now=Date.now();if(now-m.wheelAt<220)return;m.wheelAt=now;
  m.zoom=clamp(m.zoom+(e.deltaY<0?1:-1),4,11);drawMap(m)},{passive:false});
 el.addEventListener("dblclick",e=>{e.preventDefault();m.zoom=clamp(m.zoom+1,4,11);drawMap(m)})}
function setMapFullscreen(m,on){m.shell.classList.toggle("map-fullscreen",on);
 document.body.classList.toggle("map-open",!!document.querySelector(".map-fullscreen"));
 m.fullBtn.textContent=on?"Close":"Full screen";m.fullBtn.setAttribute("aria-expanded",String(on));
 requestAnimationFrame(()=>setTimeout(()=>drawMap(m),40))}
async function toggleMapFullscreen(m){const on=!m.shell.classList.contains("map-fullscreen");
 setMapFullscreen(m,on);
 try{if(on&&m.shell.requestFullscreen)await m.shell.requestFullscreen();
  else if(!on&&document.fullscreenElement)await document.exitFullscreen()}catch{/* iOS fallback: fixed overlay already applied */}}
document.addEventListener("fullscreenchange",()=>{if(document.fullscreenElement)return;
 Object.values(maps).forEach(m=>{if(m.shell.classList.contains("map-fullscreen"))setMapFullscreen(m,false)})});
document.addEventListener("keydown",e=>{if(e.key!=="Escape")return;
 Object.values(maps).forEach(m=>{if(m.shell.classList.contains("map-fullscreen")&&!document.fullscreenElement)setMapFullscreen(m,false)})});
function wireMapButtons(m,prefix){$(prefix+"ZoomIn").onclick=()=>{m.zoom=clamp(m.zoom+1,4,11);drawMap(m)};
 $(prefix+"ZoomOut").onclick=()=>{m.zoom=clamp(m.zoom-1,4,11);drawMap(m)};
 $(prefix+"Centre").onclick=()=>{m.lat=settings.place.latitude;m.lon=settings.place.longitude;m.zoom=7;drawMap(m)};
 m.fullBtn.onclick=()=>toggleMapFullscreen(m);attachMapGestures(m)}
wireMapButtons(maps.radar,"radar");wireMapButtons(maps.aq,"aq");
let mapResizeTimer=null;
window.addEventListener("resize",()=>{clearTimeout(mapResizeTimer);
 mapResizeTimer=setTimeout(()=>Object.values(maps).forEach(drawMap),160)});
let radarState={frames:[],host:"",idx:0,timer:null,loadedFor:""};
async function loadRadar(){const key=settings.place.latitude+","+settings.place.longitude;
 maps.radar.status="Loading radar…";maps.radar.statusError=false;$("radarRetry").hidden=true;drawMap(maps.radar);
 try{const r=await fetch("https://api.rainviewer.com/public/weather-maps.json");if(!r.ok)throw new Error(r.status);
  const data=await r.json();radarState.host=data.host;
  radarState.frames=[...(data.radar?.past||[]),...(data.radar?.nowcast||[])];
  if(!radarState.frames.length)throw new Error("no frames");
  radarState.idx=radarState.frames.length-1;radarState.loadedFor=key;drawRadar()}
 catch{maps.radar.loaded=false;maps.radar.overlay=null;maps.radar.status="Radar unavailable — tap Retry radar.";maps.radar.statusError=true;$("radarRetry").hidden=false;drawMap(maps.radar);$("radarTime").textContent="Unavailable"}}
function drawRadar(){const f=radarState.frames[radarState.idx];if(!f)return;
 maps.radar.overlay=(z,x,y)=>`${radarState.host}${f.path}/256/${z}/${x}/${y}/2/1_1.png`;
 maps.radar.loaded=true;maps.radar.status="";maps.radar.statusError=false;drawMap(maps.radar);
 const when=new Date(f.time*1000);
 $("radarTime").textContent=new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit"}).format(when)+(radarState.idx===radarState.frames.length-1?" · latest":"")}
window.__gwRadarInfo=()=>({frames:radarState.frames.length,idx:radarState.idx});
window.__gwRadarSet=i=>{if(!radarState.frames.length)return;if(radarState.timer){clearInterval(radarState.timer);radarState.timer=null;$("radarPlay").textContent="Play"}radarState.idx=Math.max(0,Math.min(radarState.frames.length-1,i));drawRadar()};
$("radarRetry").onclick=()=>loadRadar();
$("radarPlay").onclick=()=>{const btn=$("radarPlay");
 if(radarState.timer){clearInterval(radarState.timer);radarState.timer=null;btn.textContent="Play";return}
 if(!radarState.frames.length){loadRadar();return}
 btn.textContent="Pause";radarState.idx=0;drawRadar();
 radarState.timer=setInterval(()=>{radarState.idx=(radarState.idx+1)%radarState.frames.length;drawRadar();
  if(radarState.idx===radarState.frames.length-1&&reducedMotion){clearInterval(radarState.timer);radarState.timer=null;btn.textContent="Play"}},650)};
// --- air quality ---
const aqCat=aqi=>aqi<=20?["Good","#8fd8a8"]:aqi<=40?["Fair","#cfe89a"]:aqi<=60?["Moderate","#ffe28a"]:aqi<=80?["Poor","#ffb27d"]:aqi<=100?["Very poor","#ff9d9d"]:["Extremely poor","#d9a7e8"];
let aqLoadedFor="";
async function loadAirQuality(){const p=settings.place,key=p.latitude+","+p.longitude;
 maps.aq.status="Loading air map…";maps.aq.statusError=false;$("aqRetry").hidden=true;drawMap(maps.aq);
 const pts=[];for(const dLat of[-.32,0,.32])for(const dLon of[-.48,0,.48])pts.push([p.latitude+dLat,p.longitude+dLon]);
 const lats=pts.map(x=>x[0].toFixed(3)).join(","),lons=pts.map(x=>x[1].toFixed(3)).join(",");
 try{const url=`https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${lats}&longitude=${lons}&current=european_aqi,us_aqi,pm2_5,pm10,nitrogen_dioxide,ozone,grass_pollen,birch_pollen&timezone=auto`;
  const r=await fetch(url);if(!r.ok)throw new Error(r.status);let data=await r.json();if(!Array.isArray(data))data=[data];
  const centre=data[4]||data[0],cur=centre.current,aqi=Math.round(cur.european_aqi??cur.us_aqi??0);
  const[cat,colour]=aqCat(aqi);
  $("aqBadge").textContent="AQI "+aqi+" · "+cat;$("aqBadge").style.background=colour;
  $("aqText").textContent=`Air is ${cat.toLowerCase()} in ${p.name} right now (European AQI ${aqi}).`;
  maps.aq.dots=data.map((d,i)=>{const a=Math.round(d.current?.european_aqi??0);
   return a?{lat:pts[i][0],lon:pts[i][1],aqi:a,colour:aqCat(a)[1]}:null}).filter(Boolean);
  maps.aq.loaded=true;maps.aq.status="";maps.aq.statusError=false;drawMap(maps.aq);
  const pollen=Math.max(cur.grass_pollen??0,cur.birch_pollen??0);
  const rows=[["PM2.5",(cur.pm2_5??"—")+" µg/m³"],["PM10",(cur.pm10??"—")+" µg/m³"],["NO₂",(cur.nitrogen_dioxide??"—")+" µg/m³"],
   ["Ozone",(cur.ozone??"—")+" µg/m³"],["US AQI",cur.us_aqi??"—"],["Pollen",pollen>0?Math.round(pollen)+" grains/m³":"Low / n/a"]];
  $("aqDetails").innerHTML=rows.map(x=>`<article class="detail"><span>${x[0]}</span><strong>${x[1]}</strong></article>`).join("");
  aqLoadedFor=key}
 catch{maps.aq.loaded=false;$("aqText").textContent="Air quality unavailable right now.";$("aqBadge").textContent="—";
  maps.aq.status="Air map unavailable — tap Retry air map.";maps.aq.statusError=true;$("aqRetry").hidden=false;drawMap(maps.aq)}}
$("aqRetry").onclick=()=>loadAirQuality();
// --- moon & sun astronomy (standard low-precision formulas, after Meeus / SunCalc) ---
const RAD=Math.PI/180,dayMs=864e5,J1970=2440588,J2000=2451545;
const toDays=d=>d.valueOf()/dayMs-.5+J1970-J2000;
const eclip=23.4397*RAD;
function sunCoords(d){const M=RAD*(357.5291+.98560028*d),L=M+RAD*(1.9148*Math.sin(M)+.02*Math.sin(2*M)+.0003*Math.sin(3*M))+RAD*102.9372+Math.PI;
 return{dec:Math.asin(Math.sin(L)*Math.sin(eclip)),ra:Math.atan2(Math.sin(L)*Math.cos(eclip),Math.cos(L))}}
function moonCoords(d){const L=RAD*(218.316+13.176396*d),M=RAD*(134.963+13.064993*d),F=RAD*(93.272+13.22935*d);
 const lon=L+RAD*6.289*Math.sin(M),lat=RAD*5.128*Math.sin(F),dist=385001-20905*Math.cos(M);
 return{ra:Math.atan2(Math.sin(lon)*Math.cos(eclip)-Math.tan(lat)*Math.sin(eclip),Math.cos(lon)),
  dec:Math.asin(Math.sin(lat)*Math.cos(eclip)+Math.cos(lat)*Math.sin(eclip)*Math.sin(lon)),dist}}
function astroPos(date,lat,lon,coords){const lw=RAD*-lon,phi=RAD*lat,d=toDays(date);
 const H=RAD*(280.16+360.9856235*d)-lw-coords.ra;
 const alt=Math.asin(Math.sin(phi)*Math.sin(coords.dec)+Math.cos(phi)*Math.cos(coords.dec)*Math.cos(H));
 const az=Math.atan2(Math.sin(H),Math.cos(H)*Math.sin(phi)-Math.tan(coords.dec)*Math.cos(phi));
 return{altitude:alt/RAD,azimuth:(az/RAD+180)%360}}
function moonIllumination(date){const d=toDays(date),s=sunCoords(d),m=moonCoords(d),phi=Math.acos(Math.sin(s.dec)*Math.sin(m.dec)+Math.cos(s.dec)*Math.cos(m.dec)*Math.cos(s.ra-m.ra));
 const inc=Math.atan2(149598000*Math.sin(phi),m.dist-149598000*Math.cos(phi));
 const angle=Math.atan2(Math.cos(s.dec)*Math.sin(s.ra-m.ra),Math.sin(s.dec)*Math.cos(m.dec)-Math.cos(s.dec)*Math.sin(m.dec)*Math.cos(s.ra-m.ra));
 return{fraction:(1+Math.cos(inc))/2,phase:.5+.5*inc*(angle<0?-1:1)/Math.PI,angle}}
const moonPhaseName=p=>p<.03||p>.97?"New Moon":p<.22?"Waxing crescent":p<.28?"First quarter":p<.47?"Waxing gibbous":p<.53?"Full Moon":p<.72?"Waning gibbous":p<.78?"Last quarter":"Waning crescent";
function moonRiseSet(date,lat,lon){ // scan the local day for altitude zero-crossings
 let rise=null,set=null,prev=astroPos(date,lat,lon,moonCoords(toDays(date))).altitude;
 for(let m=10;m<=24*60;m+=10){const t=new Date(date.getTime()+m*60000);
  const alt=astroPos(t,lat,lon,moonCoords(toDays(t))).altitude;
  if(prev<0&&alt>=0&&!rise)rise=t;if(prev>=0&&alt<0&&!set)set=t;prev=alt}
 return{rise,set}}
function renderMoon(){const p=settings.place,now=new Date(),ill=moonIllumination(now);
 const pos=astroPos(now,p.latitude,p.longitude,moonCoords(toDays(now)));
 const startOfDay=new Date(now);startOfDay.setHours(0,0,0,0);
 const rs=moonRiseSet(startOfDay,p.latitude,p.longitude);
 const fmtT=d=>d?new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit"}).format(d):"—";
 const age=(ill.phase*29.530588853).toFixed(1);
 $("moonPhaseName").textContent=moonPhaseName(ill.phase);
 const lit=ill.fraction,rx=Math.abs(1-2*lit)*44,sweep=lit>.5?1:0,waxing=ill.phase<.5;
 const termSweep=waxing?(lit<.5?0:1):(lit<.5?1:0);
 $("moonDisc").innerHTML=`<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="44" fill="#2c5378"/>
  <path d="M50 6 A44 44 0 0 1 50 94 A${rx.toFixed(1)} 44 0 0 ${termSweep} 50 6 Z" fill="#fdf6d8" transform="${waxing?"":"scale(-1,1) translate(-100,0)"}"/>
  <circle cx="38" cy="40" r="6" fill="rgba(180,200,220,.35)"/><circle cx="60" cy="62" r="8" fill="rgba(180,200,220,.28)"/><circle cx="66" cy="34" r="4" fill="rgba(180,200,220,.3)"/></svg>`;
 $("moonFacts").innerHTML=`<b>${Math.round(lit*100)}% lit</b> · ${age}d old<br>`+
  (pos.altitude>0?`Up <b>${Math.round(pos.altitude)}°</b> · <b>${compass16(pos.azimuth)}</b>`
   :`Below horizon · ${compass16(pos.azimuth)}`)+
  `<br>Rise <b>${fmtT(rs.rise)}</b> · Set <b>${fmtT(rs.set)}</b>`;
 // sun arc
 const sr=new Date(weather.daily.sunrise[0]),ss=new Date(weather.daily.sunset[0]);
 const frac=clamp((now-sr)/(ss-sr),0,1),ang=Math.PI*(1-frac);
 const sx=160+Math.cos(ang)*132,sy=92-Math.sin(ang)*72;
 $("sunArc").innerHTML=`<svg viewBox="0 0 320 88"><path d="M28 92 A132 72 0 0 1 292 92" fill="none" stroke="#b9d9f6" stroke-width="3" stroke-dasharray="5 6" stroke-linecap="round"/>
  <line x1="14" y1="92" x2="306" y2="92" stroke="#8fc7f5" stroke-width="3" stroke-linecap="round"/>
  <circle cx="${sx.toFixed(1)}" cy="${sy.toFixed(1)}" r="11" fill="#ffe28a" stroke="#f5c451" stroke-width="3"/>
  <text x="28" y="103" font-size="10" fill="#52779c" text-anchor="middle">Sunrise ${fmtT(sr)}</text>
  <text x="292" y="103" font-size="10" fill="#52779c" text-anchor="middle">Sunset ${fmtT(ss)}</text></svg>`}
// --- Apple Weather-style feature cards ---
function renderFeatures(){const c=weather.current,h=weather.hourly,d=weather.daily,i=hourIndexNow();
 const next6=Array.from({length:6},(_,k)=>i+k).filter(k=>k<h.time.length);
 const rainMm=next6.reduce((a,k)=>a+(h.precipitation?.[k]??0),0);
 const rainChance=Math.max(...next6.map(k=>h.precipitation_probability?.[k]??0),0);
 const dew=h.dew_point_2m?.[i],vis=h.visibility?.[i],uv=h.uv_index?.[i]??d.uv_index_max[0];
 const pNow=c.pressure_msl,pLater=h.pressure_msl?.[Math.min(i+6,h.time.length-1)]??pNow;
 const trend=pLater-pNow>1.5?"Rising — settling down":pLater-pNow<-1.5?"Falling — change coming":"Steady";
 const uvLabel=uv<3?"Low":uv<6?"Moderate":uv<8?"High":uv<11?"Very high":"Extreme";
 const dir=c.wind_direction_10m;
 const compass=`<svg class="compass" viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="rgba(255,255,255,.75)" stroke="#b9d9f6" stroke-width="2"/><text x="24" y="11" font-size="8" font-weight="700" fill="#52779c" text-anchor="middle">N</text><g transform="rotate(${dir} 24 24)"><path d="M24 8 L28 26 L24 22 L20 26 Z" fill="#2370b8"/></g><circle cx="24" cy="24" r="2.6" fill="#14558f"/></svg>`;
 const cards=[
  ["Precipitation",rainMm<.1?"Dry next 6h":rainMm.toFixed(1)+" mm",`Rain chance ≤${rainChance}% (6h).`],
  ["Visibility",vis!=null?(vis>=10000?"10+ km":(vis/1000).toFixed(1)+" km"):"—",vis!=null&&vis<1000?"Poor — take care.":vis!=null&&vis<5000?"A bit murky.":"Clear views."],
  ["Cloud cover",Math.round(c.cloud_cover??0)+"%",(c.cloud_cover??0)<20?"Mostly clear sky.":(c.cloud_cover??0)<70?"Broken cloud.":"Blanket of cloud."],
  ["Humidity",Math.round(c.relative_humidity_2m)+"%",dew!=null?`Dew point ${temp(dew)}.`:""],
  ["Pressure",Math.round(c.pressure_msl)+" hPa",trend+" (6h)."]];
 $("featureGrid").innerHTML=cards.map((x,n)=>`<article class="feature glass" style="animation-delay:${n*50}ms"><span>${x[0]}</span><strong>${x[1]}</strong><p>${x[2]}</p></article>`).join("")}
// lazy-load maps when scrolled near; refresh when place changes
let mapsArmed=false;
function armMaps(){if(mapsArmed)return;mapsArmed=true;
 drawMap(maps.radar);drawMap(maps.aq);
 const loadBoth=()=>{if(!radarState.loadedFor)loadRadar();if(!aqLoadedFor)loadAirQuality()};
 if("IntersectionObserver"in window){const io=new IntersectionObserver(es=>{es.forEach(en=>{if(!en.isIntersecting)return;
   if(en.target.id==="radarMap"&&!radarState.loadedFor)loadRadar();
   if(en.target.id==="aqMap"&&!aqLoadedFor)loadAirQuality();
   requestAnimationFrame(()=>drawMap(en.target.id==="radarMap"?maps.radar:maps.aq))})},{rootMargin:"400px"});
  io.observe($("radarMap"));io.observe($("aqMap"))}
 // Don't rely on scrolling alone (standalone PWA / fast scroll): load shortly after weather.
 setTimeout(loadBoth,700);
 document.addEventListener("visibilitychange",()=>{if(!document.hidden){loadBoth();Object.values(maps).forEach(drawMap)}})}
function renderNowHints(){const c=weather.current,h=weather.hourly,d=weather.daily,start=hourIndexNow();
 const next6=Array.from({length:6},(_,k)=>start+k).filter(k=>k<h.time.length);
 const next12=Array.from({length:12},(_,k)=>start+k).filter(k=>k<h.time.length);
 const prob=k=>h.precipitation_probability?.[k]??0,mm=k=>h.precipitation?.[k]??0;
 const max6=Math.max(...next6.map(prob),0),sum6=next6.reduce((a,k)=>a+mm(k),0);
 const fmtT=k=>new Intl.DateTimeFormat(undefined,{hour:"numeric",minute:"2-digit",timeZone:weather.timezone}).format(new Date(h.time[k]));
 const wet6=next6.find(k=>prob(k)>=50||mm(k)>=0.2);
 const wetLater=next12.find(k=>k>=start+6&&(prob(k)>=50||mm(k)>=0.2));
 const snowSoon=next6.some(k=>[71,73,75,77,85,86].includes(h.weather_code[k]));
 let rain;
 if(snowSoon)rain="❄️ Snow possible in the next few hours — take care underfoot.";
 else if(wet6!=null&&wet6===start)rain=`🌧️ Rain likely now (${prob(start)}% chance)${sum6>=0.2?` · about ${sum6.toFixed(1)} mm over the next 6 hours`:""}.`;
 else if(wet6!=null)rain=`☔ Dry for now — rain likely from about ${fmtT(wet6)} (${prob(wet6)}% chance)${sum6>=0.2?`, ~${sum6.toFixed(1)} mm in 6h`:""}.`;
 else if(wetLater!=null)rain=`🌤️ Dry next 6 hours (≤${max6}% rain) — rain possible later, from about ${fmtT(wetLater)}.`;
 else rain=`🌤️ Dry next 6 hours — rain chance stays ≤${max6}%.`;
 const rs=$("rainSummary");if(rs)rs.textContent=rain;
 // outfit from feels-like, rain, wind, UV and condition
 const feels=c.apparent_temperature,gust=c.wind_gusts_10m,uv=d.uv_index_max[0]??0;
 let base=feels<=0?"heavy coat, hat and gloves":feels<=5?"warm coat and layers":feels<=10?"coat or thick jumper":feels<=15?"light jacket or jumper":feels<=20?"t-shirt with a light layer handy":feels<=25?"t-shirt weather":"light clothes — and take water";
 const extras=[];
 if(snowSoon)extras.push("boots with grip");
 else if(max6>=50)extras.push(gust>=50?"waterproof coat (too gusty for an umbrella)":"waterproof or umbrella");
 else if(max6>=30)extras.push("pack a waterproof, just in case");
 if(gust>=50&&max6<50)extras.push("windproof layer — it's gusty");
 if(c.is_day&&uv>=6)extras.push("sunscreen and sunglasses");
 else if(c.is_day&&uv>=3&&c.cloud_cover<50)extras.push("sunglasses worth it");
 if(c.weather_code===45||c.weather_code===48)extras.push("foggy — bright layer if walking or cycling");
 const oh=$("outfitHint");if(oh)oh.textContent=`👕 What to wear: ${base}${extras.length?" · "+extras.join(" · "):""} (feels like ${temp(feels)}).`;}
function renderSkyExtras(){try{renderSkyWindow()}catch(e){console.warn(e)}
 try{renderNowHints()}catch(e){console.warn(e)}
 try{renderFeatures()}catch(e){console.warn(e)}
 try{renderMoon()}catch(e){console.warn(e)}
 armMaps();
 const key=settings.place.latitude+","+settings.place.longitude;
 if(key!==mapsPlaceKey){mapsPlaceKey=key;Object.values(maps).forEach(m=>{
  m.lat=settings.place.latitude;m.lon=settings.place.longitude;m.zoom=7;drawMap(m)})}
 if(radarState.loadedFor&&!radarState.loadedFor.startsWith(key))loadRadar();
 if(aqLoadedFor&&aqLoadedFor!==key)loadAirQuality()}
