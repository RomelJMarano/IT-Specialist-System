/* Light/dark theme + plain labels. Load in <head> of every page. */
(()=>{
const root=document.documentElement,KEY="ith_theme";
let saved;try{saved=localStorage.getItem(KEY)}catch(e){}
root.dataset.theme=saved||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light");
const SUN='<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M5 19l1.5-1.5M17.5 6.5L19 5"/>';
const MOON='<path d="M21 13A9 9 0 1111 3a7 7 0 0010 10z"/>';
const TXT={sign_in:"Sign in",create_account:"Create account",back_to_sign_in:"Back to sign in",add_asset:"Add asset","export.csv":"Export CSV",print_report:"Print report",print_labels:"Print labels",reset:"Reset",dashboard:"Dashboard",all_assets:"All assets",systems:"Systems",headsets:"Headsets",monitors:"Monitors",logout:"Log out","assets --list":"All assets",excel:"Excel",csv:"CSV",graph_image:"Chart image","authenticating…":"Signing in…","processing…":"Processing…","redirecting…":"Redirecting…","IT_ASSET//HUB":"IT Asset Hub"};
function relabel(){
 const w=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);let n;
 while(n=w.nextNode()){const t=n.nodeValue.trim();if(Object.hasOwn(TXT,t)&&!n.parentElement.closest("script,td,option,input"))n.nodeValue=n.nodeValue.replace(t,TXT[t])}
}
document.addEventListener("DOMContentLoaded",()=>{
 if(typeof COLORS!=="undefined")Object.assign(COLORS,{"Spare":"#16a34a","In Use":"#3b82f6","Under Repair":"#d97706","Defective":"#ef4444","Retired":"#64748b"});
 const q=document.getElementById("q");if(q)q.placeholder="Search tag, serial or station";
 const b=document.createElement("button");b.type="button";b.className="theme-btn";b.setAttribute("aria-label","Switch light or dark theme");
 const icon=()=>b.innerHTML=`<svg class="i" viewBox="0 0 24 24">${root.dataset.theme==="dark"?SUN:MOON}</svg>`;
 const set=t=>{root.dataset.theme=t;icon();if(typeof render==="function")render()};
 b.onclick=()=>{const t=root.dataset.theme==="dark"?"light":"dark";try{localStorage.setItem(KEY,t)}catch(e){}set(t)};
 icon();
 const top=document.querySelector(".top");
 if(top)top.append(b);else{b.classList.add("theme-fixed");document.body.append(b)}
 let before;
 addEventListener("beforeprint",()=>{before=root.dataset.theme;set("light")});
 addEventListener("afterprint",()=>set(before));
 relabel();new MutationObserver(relabel).observe(document.body,{childList:true,subtree:true});
});
})();
