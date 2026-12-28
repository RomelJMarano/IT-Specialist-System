/* Light/dark theme, plain labels, icons and dashboard layout. Load after the page scripts. */
(()=>{
const root=document.documentElement,KEY="ith_theme";
let saved;try{saved=localStorage.getItem(KEY)}catch(e){}
root.dataset.theme=saved||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
const SUN='<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>';
const MOON='<path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/>';
const LOGO='<svg class="i" viewBox="0 0 24 24"><path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M8 10l4 2 4-2M12 12v5"/></svg>';
document.querySelectorAll(".brand .lg").forEach(el=>el.innerHTML=LOGO);
/* refreshed dashboard icons */
if(typeof P!=="undefined")Object.assign(P,{
 server:'<path d="M12 2l9 5v10l-9 5-9-5V7z"/><path d="M8 10l4 2 4-2M12 12v5"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="2"/><rect x="14" y="3" width="7" height="7" rx="2"/><rect x="3" y="14" width="7" height="7" rx="2"/><rect x="14" y="14" width="7" height="7" rx="2"/>',
 System:'<rect x="2" y="4" width="13" height="11" rx="2"/><path d="M5 20h7M8.500 15v5"/><rect x="17" y="4" width="5" height="16" rx="1.500"/><path d="M19.500 8h.010"/>',
 Headset:'<path d="M4 14v-2a8 8 0 0116 0v2M20 18a3 3 0 01-3 3h-4"/><rect x="2" y="13" width="5" height="6" rx="2"/><rect x="17" y="13" width="5" height="6" rx="2"/>',
 Spare:'<circle cx="12" cy="12" r="9"/><path d="M8 12l3 3 5-6"/>',
 "In Use":'<path d="M3 12h4l3-8 4 16 3-8h4"/>',
 edit:'<path d="M12 20h9M16.500 3.500a2.100 2.100 0 013 3L7 19l-4 1 1-4z"/>',
 pie:'<circle cx="12" cy="12" r="9"/><path d="M12 3v9l6 6"/>',
 chart:'<path d="M4 20V11M10 20V4M16 20v-7M22 20H2"/>'
});
/* dashboard layout from the reference design */
if(document.getElementById("v-dash")){
 const el=h=>{const t=document.createElement("template");t.innerHTML=h.trim();return t.content.firstChild};
 const svg=d=>`<svg class="i" viewBox="0 0 24 24">${d}</svg>`,id=i=>document.getElementById(i);
 const dash=id("v-dash"),kpis=id("kpis"),side=document.querySelector("aside"),bar=document.querySelector(".top");
 const head=el(`<div class="hello"><div><h1>Welcome back, <b id="who">IT team</b></h1><p>Here’s what’s happening with your IT assets today.</p></div><div class="acts"><button class="btn" data-go="btnCsv">${svg('<path d="M12 3v12m-4-4l4 4 4-4M4 21h16"/>')}Export data</button><button class="btn ink" data-go="btnAdd">${svg('<path d="M12 5v14M5 12h14"/>')}New asset</button></div></div>`);
 document.querySelector("main").prepend(head);
 head.onclick=e=>{const b=e.target.closest("[data-go]");if(b)id(b.dataset.go).click()};
 const row=el(`<div class="grid two main"><div class="card"><div class="ch"><div><h2>Assets Added</h2><p class="hint">new records in the last 7 months</p></div><select id="areaType" aria-label="Asset type"><option value="">All types</option><option>System</option><option>Headset</option><option>Monitor</option></select></div><div id="area"></div></div><div class="card"><h2>Asset Distribution</h2><p class="hint">units by type</p><div id="dist"></div></div></div>`);
 const [a,b]=dash.querySelectorAll(":scope>.two"),[status,types]=a.children,[report,recent]=b.children;
 a.replaceChildren(recent,types);b.replaceChildren(report,status);a.className="grid two";b.className="grid two main";b.removeAttribute("style");kpis.after(row);
 const toggle=el(`<button class="ib" aria-label="Show or hide sidebar">${svg('<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18"/>')}</button>`);
 toggle.onclick=()=>document.body.classList.toggle("mini");bar.prepend(toggle);
 const bell=el(`<button class="ib bell" aria-label="Units needing attention">${svg('<path d="M6 9a6 6 0 0112 0c0 7 2 8 2 8H4s2-1 2-8M10 21h4"/>')}<i id="bellN"></i></button>`);
 bell.onclick=()=>go("assets","","Under Repair");bar.querySelector(".search").after(bell);
 const mode=el(`<div class="mode">Mode<button aria-label="Switch light or dark theme">${svg(SUN)}</button></div>`);
 mode.lastChild.onclick=()=>document.querySelector(".theme-btn").click();
 side.append(id("btnLogout"),mode,el(`<div class="user"><span id="av">IT</span><div><b id="uname">IT team</b><small id="ujob">IT Department</small></div></div>`));
 const months=n=>[...Array(n)].map((_,i)=>{const d=new Date();d.setDate(1);d.setMonth(d.getMonth()-n+1+i);return{k:d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"),l:d.toLocaleString("en",{month:"short"})}});
 const per=(n,f)=>months(n).map(m=>assets.filter(x=>(x.date_added||"").startsWith(m.k)&&f(x)).length);
 function area(){
  const t=id("areaType").value,v=per(7,x=>!t||x.asset_type===t),m=months(7),max=Math.ceil(Math.max(4,...v)/4)*4;
  const x=i=>50+i*105,y=n=>220-n/max*200;
  let d=`M${x(0)} ${y(v[0])}`;for(let i=1;i<7;i++){const c=x(i)-52;d+=`C${c} ${y(v[i-1])} ${c} ${y(v[i])} ${x(i)} ${y(v[i])}`}
  id("area").innerHTML=`<svg viewBox="0 0 700 250" role="img" aria-label="Assets added per month"><defs><linearGradient id="ag" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#14a89f" stop-opacity=".45"/><stop offset="1" stop-color="#14a89f" stop-opacity="0"/></linearGradient></defs>${[0,1,2,3,4].map(i=>`<path class="gl" d="M50 ${y(max*i/4)}H680"/><text x="28" y="${y(max*i/4)+4}">${max*i/4}</text>`).join("")}<path d="${d}V220H50Z" fill="url(#ag)"/><path d="${d}" fill="none" stroke="#14a89f" stroke-width="3"/>${m.map((o,i)=>`<circle cx="${x(i)}" cy="${y(v[i])}" r="4" fill="#14a89f"><title>${o.l}: ${v[i]}</title></circle><text x="${x(i)}" y="244">${o.l}</text>`).join("")}</svg>`;
 }
 id("areaType").onchange=area;
 id("dist").onclick=e=>{const c=e.target.closest("[data-t]");if(c)go("assets",c.dataset.t,"")};
 let asked=false;
 function extras(){
  area();
  const n=TYPES.map(t=>cnt(t,"")),most=Math.max(1,...n);
  id("dist").innerHTML=TYPES.map((t,i)=>`<button data-t="${t}" class="${n[i]===most?"hi":""}"><b>${n[i]}</b><i style="height:${n[i]/most*180}px"></i>${t}s</button>`).join("");
  [[0,()=>true],[1,x=>x.status==="Spare"],[3,x=>x.status==="Under Repair"||x.status==="Defective"]].forEach(([k,f])=>{const v=per(5,f),max=Math.max(1,...v);kpis.children[k]?.append(el(`<div class="spark${k===3?" bad":""}" title="Added per month">${v.map(q=>`<i style="height:${8+q/max*40}px"></i>`).join("")}</div>`))});
  const first=kpis.querySelector(".meta");if(first)first.textContent="↑ "+per(1,()=>true)[0]+" added this month";
  id("bellN").textContent=cnt("","Under Repair")+cnt("","Defective")||"";
  if(db&&!asked){asked=true;rpc("check_session").then(({data})=>{const u=data?.user||data;if(!u?.fullname)return;
   id("who").textContent=id("uname").textContent=u.fullname;
   id("av").textContent=u.fullname.split(" ").map(w=>w[0]).slice(0,2).join("").toUpperCase();
   if(u.job_title)id("ujob").textContent=u.job_title})}
 }
 const previous=render;render=function(){previous();extras()};
}
/* use the UI font inside the downloadable and on-screen report chart */
const font=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"font");
Object.defineProperty(CanvasRenderingContext2D.prototype,"font",{configurable:true,get:font.get,set(v){font.set.call(this,v.replace("monospace",'"Albert Sans",sans-serif'))}});
/* skeleton while the dashboard data loads */
if(document.getElementById("v-dash")){
 const s=(h,w="100%")=>`<i class="sk" style="height:${h}px;width:${w}"></i>`,card=c=>`<div class="card">${c}</div>`;
 const sk=document.createElement("div");sk.id="skel";sk.setAttribute("aria-label","Loading dashboard");
 sk.innerHTML=`<div class="hello"><div style="width:min(360px,100%)">${s(34)}${s(16,"80%")}</div><div style="width:260px">${s(42)}</div></div>
 <div class="grid kpis">${card(s(46,"65%")+s(38,"30%")+s(12,"55%")).repeat(3)}</div>
 <div class="grid two main">${card(s(22,"35%")+s(230))}${card(s(22,"55%")+s(230))}</div>
 <div class="grid two">${card(s(22,"40%")+s(56).repeat(4)).repeat(2)}</div>`;
 document.querySelector("main").prepend(sk);document.body.classList.add("loading");
 const start=performance.now();
 const done=()=>setTimeout(()=>{document.body.classList.remove("loading");document.body.classList.add("ready")},Math.max(0,600-(performance.now()-start)));
 const realLoad=load;load=async function(){try{await realLoad()}finally{done()}};
 setTimeout(done,12000);
}
/* full-screen loader for sign in and sign up: follows the button's loading state */
const go_btn=document.getElementById("btn");
if(go_btn&&document.querySelector(".stage")){
 const ov=document.createElement("div");ov.className="loader";ov.setAttribute("role","status");
 ov.innerHTML=`<div class="orb">${LOGO}</div><b></b><div class="lbar"><i></i></div>`;
 document.body.append(ov);
 const signup=!!document.getElementById("signForm");
 new MutationObserver(()=>{
  const redirect=/redirect/i.test(go_btn.textContent);
  ov.querySelector("b").textContent=redirect?"Opening your dashboard…":signup?"Creating your account…":"Signing you in…";
  ov.classList.toggle("on",go_btn.classList.contains("load"));
 }).observe(go_btn,{attributes:true,childList:true,characterData:true,subtree:true});
}
/* left panel on sign in and sign up */
if(document.querySelector(".stage")){
 const signup=!!document.getElementById("signForm"),svg=d=>`<svg class="i" viewBox="0 0 24 24">${d}</svg>`;
 let m="";for(let y=0;y<21;y++)for(let x=0;x<21;x++){const corner=(x<8&&y<8)||(x>12&&y<8)||(x<8&&y>12);if(!corner&&(x*7+y*13+x*y*3)%5<2)m+=`M${x} ${y}h1v1h-1z`}
 [[0,0],[14,0],[0,14]].forEach(([x,y])=>m+=`M${x} ${y}h7v7h-7zM${x+1} ${y+1}h5v5h-5zM${x+2} ${y+2}h3v3h-3z`);
 const dev=(n,d)=>`<div class="dev">${svg(d)}${n}</div>`;
 const items=signup?[["1","Create your account","Full name, username, job title and password"],["2","Wait for approval","An admin activates your account"],["3","Sign in","Manage assets from the dashboard"]]
 :[[svg('<path d="M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h3v3M20 20h-3"/>'),"A QR label for every asset","Scan it to see status and location"],
  [svg('<path d="M3 12h4l3-8 4 16 3-8h4"/>'),"Status at a glance","Spare, in use, under repair, defective or retired"],
  [svg('<path d="M4 20V11M10 20V4M16 20v-7M22 20H2"/>'),"Reports ready to share","Export to Excel, CSV or a chart image"]];
 const hero=document.createElement("section");hero.className="hero";hero.setAttribute("aria-label","About IT Asset Hub");
 hero.innerHTML=`<div class="in"><p class="live"><i></i>IT asset inventory · FusionCX Legazpi</p>
 <h2>${signup?"Join the team that keeps every unit on record.":"Every system, headset and monitor, accounted for."}</h2>
 <p class="lead">${signup?"Getting access takes three steps.":"Track each unit from IT storage to the production floor, all in one place."}</p>
 <div class="scene" aria-hidden="true"><div class="tagcard"><div class="qrbox"><svg viewBox="0 0 21 21"><path fill="#0b1024" fill-rule="evenodd" d="${m}"/></svg><i class="beam"></i></div><div><small>Sample label</small><b>PHLGP01PC20350</b><span>Headset · IT Storage</span><em>Spare</em></div></div>
 <div class="devs">${dev("Systems",'<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M8 21h8M12 16v5"/>')}${dev("Headsets",'<path d="M4 15v-3a8 8 0 0116 0v3"/><rect x="3" y="14" width="4" height="6" rx="1.5"/><rect x="17" y="14" width="4" height="6" rx="1.5"/>')}${dev("Monitors",'<rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/>')}</div></div>
 <ul class="feats">${items.map(([i,t,d])=>`<li><span>${i}</span><div><b>${t}</b><small>${d}</small></div></li>`).join("")}</ul>
 <p class="clock"></p></div>`;
 document.body.prepend(hero);
 const clock=hero.querySelector(".clock"),tick=()=>clock.textContent=new Date().toLocaleString("en-PH",{weekday:"long",month:"long",day:"numeric",year:"numeric",hour:"numeric",minute:"2-digit",second:"2-digit"});
 tick();setInterval(tick,1000);
}
const TXT={sign_in:"Sign in",create_account:"Create account",back_to_sign_in:"Back to sign in",add_asset:"Add asset","export.csv":"Export CSV",print_report:"Print report",print_labels:"Print labels",reset:"Reset",dashboard:"Home",all_assets:"All assets",systems:"Systems",headsets:"Headsets",monitors:"Monitors",logout:"Log out","assets --list":"All assets",excel:"Excel",csv:"CSV",graph_image:"Chart image","authenticating…":"Signing in…","processing…":"Processing…","redirecting…":"Redirecting…","IT_ASSET//HUB":"IT Asset Hub"};
function relabel(){
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const t=n.nodeValue.trim();if(Object.hasOwn(TXT,t)&&!n.parentElement.closest("script,td,option,input"))n.nodeValue=n.nodeValue.replace(t,TXT[t])}
}
document.addEventListener("DOMContentLoaded",()=>{
 if(typeof COLORS!=="undefined")Object.assign(COLORS,{"Spare":"#4cc774","In Use":"#14a89f","Under Repair":"#e8930c","Defective":"#e0455a","Retired":"#8290a6"});
 const q=document.getElementById("q");if(q)q.placeholder="Search tag, serial or station";
 const b=document.createElement("button");b.type="button";b.className="theme-btn";b.setAttribute("aria-label","Switch light or dark theme");
 const icon=()=>b.innerHTML=`<svg class="i" viewBox="0 0 24 24">${root.dataset.theme==="dark"?SUN:MOON}</svg>`;
 const redraw=()=>{if(typeof render==="function")render()};
 const set=t=>{root.dataset.theme=t;icon();redraw()};
 b.onclick=()=>{const t=root.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem(KEY,t)}catch(e){}set(t)};
 icon();
 const top=document.querySelector(".top");
 if(top)top.append(b);else{b.classList.add("theme-fixed");document.body.append(b)}
 let before;
 addEventListener("beforeprint",()=>{before=root.dataset.theme;set("light")});
 addEventListener("afterprint",()=>set(before));
 document.fonts.load('600 14px "Albert Sans"').then(redraw,()=>{});
 relabel();new MutationObserver(relabel).observe(document.body,{childList:true,subtree:true});
});
})();
