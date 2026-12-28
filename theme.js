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
/* layout: report beside status chart, stock beside recent entries */
const rows=document.querySelectorAll("#v-dash>.two");
if(rows.length===2){
 const [a,b]=rows,[status,types]=a.children,[report,recent]=b.children;
 a.replaceChildren(report,status);b.replaceChildren(types,recent);
 a.classList.add("main");b.removeAttribute("style");
}
/* use the UI font inside the downloadable and on-screen report chart */
const font=Object.getOwnPropertyDescriptor(CanvasRenderingContext2D.prototype,"font");
Object.defineProperty(CanvasRenderingContext2D.prototype,"font",{configurable:true,get:font.get,set(v){font.set.call(this,v.replace("monospace",'"Plus Jakarta Sans",sans-serif'))}});
const TXT={sign_in:"Sign in",create_account:"Create account",back_to_sign_in:"Back to sign in",add_asset:"Add asset","export.csv":"Export CSV",print_report:"Print report",print_labels:"Print labels",reset:"Reset",dashboard:"Dashboard",all_assets:"All assets",systems:"Systems",headsets:"Headsets",monitors:"Monitors",logout:"Log out","assets --list":"All assets",excel:"Excel",csv:"CSV",graph_image:"Chart image","authenticating…":"Signing in…","processing…":"Processing…","redirecting…":"Redirecting…","IT_ASSET//HUB":"IT Asset Hub"};
function relabel(){
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const t=n.nodeValue.trim();if(Object.hasOwn(TXT,t)&&!n.parentElement.closest("script,td,option,input"))n.nodeValue=n.nodeValue.replace(t,TXT[t])}
}
document.addEventListener("DOMContentLoaded",()=>{
 if(typeof COLORS!=="undefined")Object.assign(COLORS,{"Spare":"#12a672","In Use":"#2f5bea","Under Repair":"#e8930c","Defective":"#e0455a","Retired":"#8290a6"});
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
 document.fonts.load('600 14px "Plus Jakarta Sans"').then(redraw,()=>{});
 relabel();new MutationObserver(relabel).observe(document.body,{childList:true,subtree:true});
});
})();
