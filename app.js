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
let loading=false;
async function loadWeather(){if(loading)return;loading=true;const rb=$("refreshBtn");rb.disabled=true;rb.classList.add("spinning");rb.querySelector(".btn-label").textContent="Refreshing…";setStatus("Loading weather…");$("errorCard").hidden=true;
 const p=settings.place;const url=`https://api.open-meteo.com/v1/forecast?latitude=${p.latitude}&longitude=${p.longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,pressure_msl,wind_speed_10m,wind_direction_10m,wind_gusts_10m&hourly=temperature_2m,precipitation_probability,weather_code,wind_speed_10m,is_day&daily=weather_code,temperature_2m_max,temperature_2m_min,sunrise,sunset,precipitation_probability_max,wind_speed_10m_max,uv_index_max&timezone=auto&forecast_days=7`;
 try{const r=await fetch(url);if(!r.ok)throw new Error("Open-Meteo returned "+r.status);weather=await r.json();render();setStatus("");$("updated").textContent="Last updated "+new Date().toLocaleTimeString([],{hour:"numeric",minute:"2-digit"})+".";}
 catch(e){$("errorText").textContent=e.message+". Check your connection and try again.";$("errorCard").hidden=false;setStatus("Weather unavailable.");}
 finally{loading=false;rb.disabled=false;rb.classList.remove("spinning");rb.querySelector(".btn-label").textContent="Refresh";}}
function setStatus(t){$("status").textContent=t}
function render(){const p=settings.place,c=weather.current,d=weather.daily,h=weather.hourly;
 $("placeLine").textContent=[p.name,p.admin,p.country].filter(Boolean).join(", ");
 $("localTime").textContent=new Intl.DateTimeFormat(undefined,{weekday:"long",hour:"numeric",minute:"2-digit",timeZone:weather.timezone}).format(new Date());
 animateTemp(c.temperature_2m);$("condition").textContent=codes[c.weather_code]||"Weather";
 $("feelsLike").textContent="Feels like "+temp(c.apparent_temperature);
 $("todayRange").textContent=`Today ${temp(d.temperature_2m_min[0])} to ${temp(d.temperature_2m_max[0])} · Sunrise ${fmtTime(d.sunrise[0])} · Sunset ${fmtTime(d.sunset[0])}`;
 $("heroIcon").innerHTML=icon(c.weather_code,!!c.is_day);
 const dirs=["N","NE","E","SE","S","SW","W","NW"];const dir=dirs[Math.round(c.wind_direction_10m/45)%8];
 const details=[["Wind",`${wind(c.wind_speed_10m)} ${dir}`],["Gusts",wind(c.wind_gusts_10m)],["Humidity",Math.round(c.relative_humidity_2m)+"%"],["Rain chance today",(d.precipitation_probability_max[0]??0)+"%"],["UV max today",d.uv_index_max[0]??"—"],["Pressure",Math.round(c.pressure_msl)+" hPa"]];
 $("detailsGrid").innerHTML=details.map((x,i)=>`<article class="detail glass" style="animation-delay:${i*60}ms"><span>${x[0]}</span><strong>${x[1]}</strong></article>`).join("");
 let start=h.time.findIndex(t=>new Date(t)>=new Date(c.time));if(start<0)start=0;const idx=Array.from({length:24},(_,i)=>start+i).filter(i=>i<h.time.length);
 $("hours").innerHTML=idx.map((i,n)=>`<article class="hour" style="animation-delay:${Math.min(n,12)*45}ms"><small>${fmtTime(h.time[i])}</small>${icon(h.weather_code[i],!!h.is_day[i])}<b>${temp(h.temperature_2m[i])}</b><small>Rain ${h.precipitation_probability[i]??0}%</small><small>${wind(h.wind_speed_10m[i])}</small></article>`).join("");
 const vals=idx.map(i=>h.temperature_2m[i]),min=Math.min(...vals),max=Math.max(...vals),span=Math.max(1,max-min);
 const pts=vals.map((v,i)=>`${(i/(vals.length-1))*100},${92-((v-min)/span)*72}`).join(" ");
 $("hourChart").innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline points="${pts}" fill="none" stroke="#2f7fc4" stroke-width="2.5" vector-effect="non-scaling-stroke"/></svg>`;
 const weekMin=Math.min(...d.temperature_2m_min),weekMax=Math.max(...d.temperature_2m_max),wspan=Math.max(1,weekMax-weekMin);
 $("days").innerHTML=d.time.map((day,i)=>{const left=((d.temperature_2m_min[i]-weekMin)/wspan)*100,width=Math.max(6,((d.temperature_2m_max[i]-d.temperature_2m_min[i])/wspan)*100);
 return `<button class="day" type="button" aria-expanded="false"><span class="day-main"><b>${i===0?"Today":fmtDay(day)}</b>${icon(d.weather_code[i],true)}<span>${temp(d.temperature_2m_min[i])} <span class="range" style="display:inline-block;width:45%;vertical-align:middle"><i style="left:${left}%;width:${width}%"></i></span> ${temp(d.temperature_2m_max[i])}</span><span class="rain">Rain ${d.precipitation_probability_max[i]??0}%</span></span><span class="day-detail">${codes[d.weather_code[i]]||"Weather"} · Wind up to ${wind(d.wind_speed_10m_max[i])} · UV ${d.uv_index_max[i]??"—"} · Sunrise ${fmtTime(d.sunrise[i])} · Sunset ${fmtTime(d.sunset[i])}</span></button>`}).join("");
 document.querySelectorAll(".day").forEach(b=>b.onclick=()=>{const open=b.classList.toggle("open");b.setAttribute("aria-expanded",String(open))});observeReveals();}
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
$("settingsBtn").onclick=()=>{syncSettings();$("settingsDialog").showModal()};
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
function markInstalled(){const b=$("installBtn");b.textContent="Installed ✓";$("installCard").hidden=true}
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
function observeReveals(){const els=document.querySelectorAll(".app>.glass,.app>.details,.app>.sky-bottom");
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
if("serviceWorker"in navigator){let refreshing=false;navigator.serviceWorker.addEventListener("controllerchange",()=>{if(refreshing||sessionStorage.getItem("glass-weather-v6-reloaded"))return;refreshing=true;sessionStorage.setItem("glass-weather-v6-reloaded","1");location.reload()});window.addEventListener("load",()=>navigator.serviceWorker.register("sw.js",{updateViaCache:"none"}).then(r=>r.update()).catch(()=>{}))}
