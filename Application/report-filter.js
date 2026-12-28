/* Report filters, show/hide cards, minimalist boxes and form. Load AFTER theme.js. */
(()=>{
const css=document.createElement("style");
css.textContent=`
[hidden]{display:none!important}
.card{background:var(--card);border-radius:10px;padding:18px;box-shadow:none}
.card h2{font-size:.95rem;font-weight:600}.hint,.kpi .ic,.spark,.trow .ic,.rec .ic{display:none}
.kpi{grid-template-columns:1fr;padding:16px}
.kpi .lab{grid-area:1/1;font-size:.8rem;color:var(--mute)}.kpi .num{grid-area:2/1;margin:2px 0 0;font-size:1.8rem;font-weight:700}.kpi .meta{grid-area:3/1}
.trow,.rec,.rec:last-child{grid-template-columns:1fr auto;border:0;border-bottom:1px solid var(--line);border-radius:0;background:none;padding:10px 0;margin:0}
#dist i{width:28px;border-radius:6px}#dist .hi i{box-shadow:none}
.two:has(>[hidden]){grid-template-columns:minmax(0,1fr)!important}
.swal2-popup:has(.sw){width:440px!important;border-radius:12px!important}
.swal2-popup:has(.sw) .swal2-title{font-size:1.05rem!important;text-align:left;padding:4px 24px 0}
.swal2-popup:has(.sw) .swal2-actions{width:100%;justify-content:flex-end;padding:0 18px}
.swal2-popup:has(.sw) .swal2-styled{font:600 .82rem var(--font)!important;padding:8px 16px;border-radius:8px}
.sw label{margin:12px 0 2px;font-size:.74rem;font-weight:500;color:var(--mute)}
.sw input,.sw select,.sw textarea{border:0;border-bottom:1px solid var(--line2);border-radius:0;padding:6px 0;background:var(--card);box-shadow:none}
.sw input:focus,.sw select:focus,.sw textarea:focus{border-color:var(--accent);box-shadow:0 1px var(--accent)}
.fbar{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin-bottom:18px}
.fbar select,.fbar input,.fbar .btn{padding:6px 10px;border-radius:8px;font-size:.82rem}
.fbar .sum{margin-right:auto;color:var(--mute);font-size:.8rem}
.fbar details{position:relative}.fbar summary{list-style:none}
.fbar details div{position:absolute;right:0;top:110%;z-index:8;padding:6px 14px;white-space:nowrap;background:var(--card);border:1px solid var(--line);border-radius:10px}
.fbar details label{display:flex;gap:8px;margin:6px 0}
.rpt{display:none}
@media print{.fbar,.hello{display:none!important}.rpt{display:block}}`;
document.head.append(css);

const KEY="ith_view",byId=i=>document.getElementById(i);
let st={};try{st=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){}
if(location.search)st={off:st.off};
st.off=st.off||[];
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(st))}catch(e){}};
const opts=(a,all)=>`<option value="">${all}</option>`+a.map(x=>`<option>${esc(x)}</option>`).join("");
const cards={"Summary":"kpis","Assets added":"area","Distribution":"dist","Recent entries":"recent","Stock by type":"types","Report table":"matrix","Status chart":"donut"};
const node=i=>i==="kpis"?byId(i):byId(i).closest(".card");

const bar=document.createElement("div");bar.className="fbar";
bar.innerHTML=`<span class="sum"></span>
<select data-k="range" aria-label="Date added"><option value="">All time</option><option value="month">This month</option><option value="last">Last month</option><option value="90">Last 90 days</option><option value="year">This year</option><option value="custom">Custom dates</option></select>
<input type="date" data-k="from" aria-label="From date"><input type="date" data-k="to" aria-label="To date">
<select data-k="type" aria-label="Type">${opts(TYPES,"All types")}</select>
<select data-k="status" aria-label="Status">${opts(STATUSES,"All statuses")}</select>
<select data-k="loc" aria-label="Location"></select>
<button class="btn" data-a="reset">Reset</button><button class="btn" data-a="xlsx">Excel</button><button class="btn" data-a="csv">CSV</button><button class="btn" data-a="print">Print</button>
<details><summary class="btn">Customize</summary><div>${Object.keys(cards).map(n=>`<label><input type="checkbox" data-w="${n}">${n}</label>`).join("")}</div></details>`;
const rpt=document.createElement("p");rpt.className="rpt";
byId("v-dash").before(rpt,bar);
const q=k=>bar.querySelector(`[data-k="${k}"]`);

const iso=d=>new Date(d-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
function bounds(){
 const n=new Date(),y=n.getFullYear(),m=n.getMonth();
 return {month:[iso(new Date(y,m,1))],last:[iso(new Date(y,m-1,1)),iso(new Date(y,m,0))],90:[iso(new Date(y,m,n.getDate()-89))],year:[y+"-01-01"],custom:[st.from,st.to]}[st.range]||[];
}
function match(a){
 const [f,t]=bounds(),d=a.date_added||"";
 return (!f||d>=f)&&(!t||d<=t)&&(!st.type||a.asset_type===st.type)&&(!st.status||a.status===st.status)&&(!st.loc||a.location===st.loc);
}
function sync(){
 ["range","from","to","type","status"].forEach(k=>q(k).value=st[k]||"");
 q("from").hidden=q("to").hidden=st.range!=="custom";
 for(const [n,i] of Object.entries(cards)){node(i).hidden=st.off.includes(n);bar.querySelector(`[data-w="${n}"]`).checked=!st.off.includes(n)}
}
byId("areaType").hidden=true;

const base=render,baseFiltered=filtered;
filtered=()=>baseFiltered().filter(match);
render=function(){
 const all=assets;let shown=0;
 assets=all.filter(match);
 try{shown=assets.length;base()}finally{assets=all}
 byId("navCount").textContent=all.length;
 byId("bellN").textContent=all.filter(a=>a.status==="Under Repair"||a.status==="Defective").length||"";
 q("loc").innerHTML=opts([...new Set([...all.map(a=>a.location),st.loc].filter(Boolean))].sort(),"All locations");
 q("loc").value=st.loc||"";
 bar.querySelector(".sum").textContent=`Showing ${shown} of ${all.length} records`;
 const [f,t]=bounds();
 rpt.textContent=`Asset report, ${today()}. ${shown} of ${all.length} records. Added: ${f||t?(f||"start")+" to "+(t||today()):"all time"}. Type: ${st.type||"all"}. Status: ${st.status||"all"}. Location: ${st.loc||"all"}.`;
};

bar.addEventListener("change",e=>{
 const {k,w}=e.target.dataset;
 if(w)st.off=e.target.checked?st.off.filter(x=>x!==w):[...st.off,w];
 else if(k)st[k]=e.target.value;
 save();sync();render();
});
bar.addEventListener("click",e=>{
 const a=e.target.closest("[data-a]")?.dataset.a;if(!a)return;
 if(a==="reset"){st={off:st.off};save();sync();render()}
 else if(a==="csv")byId("btnCsv").click();
 else if(a==="print")byId("btnPrint").click();
 else document.querySelector('[data-dl="xlsx"]').click();
});
/* the report card's Excel, CSV and image buttons follow the filters too */
const lib=document.createElement("script");lib.src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";document.head.append(lib);
document.addEventListener("click",e=>{
 if(!e.target.closest("[data-dl]"))return;
 const all=assets;assets=all.filter(match);setTimeout(()=>assets=all);
},true);
document.querySelector('[aria-label="Chart type"]').addEventListener("change",()=>render());
sync();
})();
