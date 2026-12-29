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
 try{shown=assets.length;base();window.kpiSplit?.()}finally{assets=all}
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

/* Card details, 10-per-page asset list, form header */
(()=>{
const css=document.createElement("style");
css.textContent=`
.kpis .kpi{position:relative;overflow:hidden;grid-template-columns:1fr auto auto;padding:18px 20px;border-color:color-mix(in srgb,var(--c) 30%,var(--line));background:linear-gradient(135deg,color-mix(in srgb,var(--c) 12%,var(--card)),var(--card) 65%)}
.kpis .kpi::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--c)}
.kpis .kpi::after{content:"";position:absolute;right:-34px;top:-34px;width:84px;height:84px;border-radius:50%;border:18px solid color-mix(in srgb,var(--c) 10%,transparent);pointer-events:none}
.kpis .kpi .lab{align-self:center}
.kpis .kpi .ic{display:grid;place-items:center;grid-area:1/3;width:42px;height:42px;border-radius:12px;color:#fff;background:var(--c);box-shadow:0 8px 16px -8px var(--c)}
.kpis .kpi .num{grid-area:2/1/3/3;font-size:2.3rem}.kpis .kpi .meta{grid-area:3/1/4/3}
.kpis .spark{display:flex;grid-area:2/3/4/4;justify-self:end}
.kpis .spark i{width:7px;background:color-mix(in srgb,var(--c) 30%,transparent)}.kpis .spark i:last-child{background:var(--c)}
.pager{display:flex;flex-wrap:wrap;gap:6px;align-items:center;justify-content:flex-end;margin-top:10px}
.pager .btn{min-width:36px;padding:6px 11px}
.swal2-popup:has(.sw){padding:0 0 22px!important;overflow:hidden}
.swal2-popup:has(.sw) .swal2-title{width:100%;padding:0!important;margin:0}
.swal2-popup:has(.sw) .swal2-html-container{margin:0;padding:6px 24px}
.mh{display:flex;gap:14px;align-items:center;padding:22px 24px;text-align:left;border-top:4px solid var(--accent);border-bottom:1px solid var(--line);background:linear-gradient(135deg,color-mix(in srgb,var(--accent) 16%,var(--card)),var(--card) 70%)}
.mh>span{display:grid;place-items:center;flex:none;width:46px;height:46px;border-radius:13px;background:var(--accent);color:#fff;font-size:1.35rem}
.mh b{display:block;font-size:1.15rem;font-weight:800;line-height:1.3}.mh small{display:block;margin-top:3px;font-size:.8rem;font-weight:500;color:var(--mute)}`;
document.head.append(css);

/* add, edit and QR popups */
const head=(icon,title,sub)=>`<div class="mh"><span>${ico(icon)}</span><div><b>${title}</b><small>${sub}</small></div></div>`;
const look=document.createElement("style");
look.textContent=`
.mh em{margin-left:auto;padding:3px 10px;border-radius:99px;border:1px solid var(--line2);background:var(--card);font:600 .72rem var(--mono)}
.swal2-popup:has(.mh) .swal2-confirm{background:var(--accent)!important}
.swal2-popup:has(.mh) .swal2-cancel,.qrm .swal2-deny{background:var(--card)!important;color:var(--ink)!important;border:1px solid var(--line2)}
.swal2-popup.qrm{width:400px!important;padding:0 0 20px!important;overflow:hidden;border-radius:12px!important}
.qrm .swal2-title{width:100%;padding:0!important;margin:0}
.qrm .swal2-html-container{margin:0;padding:18px 22px 0}
.qrm .swal2-actions{width:100%;gap:8px;padding:0 22px;margin-top:16px}
.qrm .swal2-actions button{display:inline-flex!important;gap:7px;align-items:center;justify-content:center;margin:0;padding:10px 12px;border-radius:9px;font:600 .82rem var(--font)!important}
.qrm .swal2-confirm,.qrm .swal2-deny{flex:1}
.tk{display:grid;justify-items:center;gap:8px;padding:18px 18px 8px;border:1px dashed var(--line2);border-radius:14px;background:var(--soft)}
.tkqr{width:190px;padding:6px;border-radius:12px;background:#fff;box-shadow:0 12px 24px -16px #000a}
.tk>b{font:600 1.1rem var(--mono);color:var(--ink);word-break:break-all}
.tk dl{width:100%;margin:6px 0 0;font-size:.82rem;text-align:left}.tk dl div{padding:8px 0}`;
document.head.append(look);

const fire=Swal.fire.bind(Swal);
Swal.fire=(o,...rest)=>{
 if(o?.html?.includes?.('class="sw"')){
  const edit=o.title.startsWith("Edit");
  o={...o,
   title:head(edit?"edit":"plus",edit?"Edit asset":"Add new asset",edit?"Update this unit’s details":"Register a unit and get its QR label"),
   confirmButtonText:edit?"Save changes":"Save asset",
   didOpen:p=>{if(!edit)return;const tag=document.createElement("em");tag.textContent=p.querySelector("#f_tag").value;p.querySelector(".mh").append(tag)}
  };
 }
 return fire(o,...rest);
};

showQR=function(a,isNew){
 const row=(k,v)=>`<div><dt>${k}</dt><dd>${esc(v)||"—"}</dd></div>`;
 Swal.fire({
  title:head(isNew?"Spare":"qr",isNew?"Asset added":"Asset QR label",isNew?"Print its label and attach it to the unit":"Scan to see this unit’s details"),
  html:`<div class="tk"><div class="tkqr">${qrSvg(assetUrl(a))}</div><b>${esc(a.asset_tag)}</b><span class="badge" style="--c:${COLORS[a.status]||"#8290a6"}">${esc(a.status)}</span><dl>${row("Type",a.asset_type)}${row("Serial No.",a.serial_number)}${row("Location",a.location)}</dl></div>`,
  customClass:{popup:"qrm"},showDenyButton:true,showCancelButton:true,
  confirmButtonText:ico("download")+" Download PNG",denyButtonText:ico("print")+" Print label",cancelButtonText:"Close"
 }).then(r=>{if(r.isConfirmed)downloadQR(a);else if(r.isDenied)printLabels([a])});
};

/* newest first, 10 per page */
const SIZE=10;let page=1,key="";
const unsorted=filtered;
filtered=()=>unsorted().sort((a,b)=>(b.date_added||"").localeCompare(a.date_added||"")||(b.id>a.id?1:-1));
const pager=document.createElement("nav");pager.className="pager";pager.setAttribute("aria-label","Pages");
document.getElementById("count").after(pager);
const previous=render;
render=function(){
 previous();
 const total=filtered().length,pages=Math.max(1,Math.ceil(total/SIZE));
 const now=[$("#fType").val(),$("#fStatus").val(),$("#q").val(),total].join("|");
 if(now!==key){key=now;page=1}
 page=Math.min(page,pages);
 const from=(page-1)*SIZE,to=Math.min(from+SIZE,total);
 if(total)document.querySelectorAll("#rows tr").forEach((tr,i)=>tr.hidden=i<from||i>=to);
 $("#count").text(total?`Showing ${from+1}–${to} of ${total} assets, newest first`:"Showing 0 assets");
 const btn=(n,label,off,on)=>`<button type="button" class="btn${on?" p":""}" data-p="${n}"${off?" disabled":""}${on?' aria-current="page"':""}>${label}</button>`;
 let last=0;
 const nums=[...Array(pages)].map((_,i)=>i+1).filter(n=>n===1||n===pages||Math.abs(n-page)<2).map(n=>{const gap=n-last>1?"<span>…</span>":"";last=n;return gap+btn(n,n,false,n===page)}).join("");
 pager.innerHTML=total?btn(page-1,"Previous",page===1)+nums+btn(page+1,"Next",page===pages):"";
};
pager.onclick=e=>{const b=e.target.closest("[data-p]");if(b){page=+b.dataset.p;render()}};
})();

/* Cards split by asset type, and Excel export with QR codes */
(()=>{
const css=document.createElement("style");
css.textContent=`
.kpis{grid-template-columns:repeat(auto-fit,minmax(250px,1fr))}
.kpis .split{grid-column:1/-1;grid-row:4;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-top:12px;position:relative;z-index:1}
.split button{display:grid;justify-items:start;gap:2px;min-width:0;padding:8px;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;cursor:pointer}
.split button:hover{border-color:var(--c)}
.split span{display:flex;gap:6px;align-items:center}.split svg{color:var(--c)}
.split b{font-size:1.15rem;line-height:1.2}.split small{color:var(--mute);font-size:.7rem}`;
document.head.append(css);

const sets={0:()=>true,1:a=>a.status==="Spare",3:a=>a.status==="Under Repair"||a.status==="Defective"};
const kpis=document.getElementById("kpis");
window.kpiSplit=()=>{
 for(const [i,f] of Object.entries(sets)){
  const row=document.createElement("div");row.className="split";
  row.innerHTML=TYPES.map(t=>`<button type="button" data-kt="${t}" data-ki="${i}"><span>${ico(t)}<b>${assets.filter(a=>a.asset_type===t&&f(a)).length}</b></span><small>${t}s</small></button>`).join("");
  kpis.children[i]?.append(row);
 }
};
kpis.addEventListener("click",e=>{
 const b=e.target.closest("[data-kt]");if(!b)return;
 e.stopPropagation();
 const {kt,ki}=b.dataset;
 const attention=assets.some(a=>a.asset_type===kt&&a.status==="Under Repair")?"Under Repair":"Defective";
 go("assets",kt,ki==="1"?"Spare":ki==="3"?attention:"");
});

const need=()=>window.ExcelJS?Promise.resolve():new Promise((ok,fail)=>{
 const s=document.createElement("script");s.src="https://cdn.jsdelivr.net/npm/exceljs@4.4.0/dist/exceljs.min.js";
 s.onload=ok;s.onerror=()=>{s.remove();fail()};document.head.append(s);
});
function qrPng(a){
 const q=qrMatrix(assetUrl(a)),n=q.getModuleCount(),k=6,m=4,c=document.createElement("canvas");
 c.width=c.height=(n+m*2)*k;
 const g=c.getContext("2d");g.fillStyle="#fff";g.fillRect(0,0,c.width,c.height);g.fillStyle="#000";
 for(let r=0;r<n;r++)for(let x=0;x<n;x++)if(q.isDark(r,x))g.fillRect((x+m)*k,(r+m)*k,k,k);
 return c.toDataURL("image/png");
}
const style=ws=>{const h=ws.getRow(1);h.font={bold:true,color:{argb:"FFFFFFFF"}};h.eachCell(c=>c.fill={type:"pattern",pattern:"solid",fgColor:{argb:"FF0D857E"}})};
async function excel(list){
 try{
  await need();
  const wb=new ExcelJS.Workbook();
  const sum=wb.addWorksheet("Summary");
  const count=(t,s)=>list.filter(a=>(!t||a.asset_type===t)&&(!s||a.status===s)).length;
  sum.addRows([["Asset Type",...STATUSES,"Total"],...TYPES.map(t=>[t,...STATUSES.map(s=>count(t,s)),count(t)]),["Total",...STATUSES.map(s=>count("",s)),list.length]]);
  sum.columns.forEach(c=>c.width=16);style(sum);
  const ws=wb.addWorksheet("Assets",{views:[{state:"frozen",ySplit:1}]});
  const cols=[["asset_tag","Asset Tag",22],["asset_type","Type",12],["serial_number","Serial No.",20],["date_added","Date Added",14],["status","Status",14],["assigned_to","Assigned To",18],["location","Location",18],["remarks","Remarks",24]];
  ws.columns=[{header:"QR Code",width:15},...cols.map(([key,header,width])=>({key,header,width}))];
  list.forEach((a,i)=>{
   const row=ws.addRow(a);row.height=72;row.alignment={vertical:"middle"};
   if(a.qr_code)ws.addImage(wb.addImage({base64:qrPng(a),extension:"png"}),{tl:{col:.1,row:i+1.04},ext:{width:88,height:88}});
   else row.getCell(1).value="No QR";
  });
  style(ws);
  const l=document.createElement("a");
  l.href=URL.createObjectURL(new Blob([await wb.xlsx.writeBuffer()],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"}));
  l.download=`asset-report-${today()}.xlsx`;l.click();
  toastr.success("Excel exported");
 }catch(e){console.error(e);toastr.error("Could not create the Excel file")}
}
document.addEventListener("click",e=>{
 if(!e.target.closest?.('[data-dl="xlsx"]'))return;
 e.stopPropagation();
 excel(view==="assets"?filtered():[...assets]);
},true);
/* the top "Export data" button now gives the Excel file */
const x=document.querySelector('[data-dl="xlsx"]'),top_btn=document.querySelector('.hello [data-go="btnCsv"]');
if(x&&top_btn){x.id="btnXlsx";top_btn.dataset.go="btnXlsx"}
})();
