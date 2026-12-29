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

const kpis=document.getElementById("kpis");
const tcss=document.createElement("style");
tcss.textContent=`
.tcard{position:relative;overflow:hidden;cursor:pointer;border-color:color-mix(in srgb,var(--c) 30%,var(--line));background:linear-gradient(135deg,color-mix(in srgb,var(--c) 13%,var(--card)),var(--card) 65%)}
.tcard::before{content:"";position:absolute;left:0;top:0;bottom:0;width:4px;background:var(--c)}
.tcard::after{content:"";position:absolute;right:-34px;top:-34px;width:84px;height:84px;border-radius:50%;border:18px solid color-mix(in srgb,var(--c) 10%,transparent);pointer-events:none}
.th{display:flex;gap:12px;align-items:center;margin-bottom:12px}
.th>span{display:grid;place-items:center;width:38px;height:38px;border-radius:11px;background:var(--c);color:#fff;font-size:1.2rem}
.th b{display:block;font-size:1.05rem;line-height:1.2}.th small{color:var(--mute);font-size:.75rem}
.subs{position:relative;z-index:1;display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.subs button{min-width:0;padding:8px;text-align:left;border:1px solid var(--line);border-radius:10px;background:var(--card);color:var(--ink);font:inherit;cursor:pointer}
.subs button:hover,.tcard:hover{border-color:var(--c)}
.subs small{display:block;color:var(--mute);font-size:.72rem}
.subs b{font-size:1.5rem;line-height:1.25}.subs .ok{color:#2f9e4a}.subs .bad{color:#e0455a}`;
document.head.append(tcss);

/* one card per asset type: total, spare, attention */
const tint={System:"#14a89f",Headset:"#6366f1",Monitor:"#0ea5e9"};
window.kpiSplit=()=>{
 const d=new Date(),month=d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0");
 const sub=(status,label,n,cls)=>`<button type="button" data-s="${status}"><small>${label}</small><b class="${n?cls:""}">${n}</b></button>`;
 kpis.innerHTML=TYPES.map(t=>{
  const list=assets.filter(a=>a.asset_type===t);
  const added=list.filter(a=>(a.date_added||"").startsWith(month)).length;
  return `<div class="card tcard" data-type="${t}" style="--c:${tint[t]}"><div class="th"><span>${ico(t)}</span><div><b>${t}s</b><small>${added} added this month</small></div><em>${list.length?Math.round(cnt(t,"Spare")/list.length*100):0}% spare</em></div><div class="subs">${sub("","Total",list.length,"")}${sub("Spare","Spare",cnt(t,"Spare"),"ok")}${sub("att","Attention",cnt(t,"Under Repair")+cnt(t,"Defective"),"bad")}</div></div>`;
 }).join("");
};
kpis.addEventListener("click",e=>{
 const card=e.target.closest("[data-type]");if(!card)return;
 const t=card.dataset.type,s=e.target.closest("[data-s]")?.dataset.s||"";
 const att=assets.some(a=>a.asset_type===t&&a.status==="Under Repair")?"Under Repair":"Defective";
 go("assets",t,s==="att"?att:s);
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

/* Slimmer dashboard, compact graphs, matching skeleton */
(()=>{
const css=document.createElement("style");
css.textContent=`
main{padding:4px 20px 20px}.grid{gap:12px;margin-bottom:12px}
.hello{margin:4px 0 12px}.hello h1{font-size:1.45rem}.hello p{font-size:.85rem}
.fbar{margin-bottom:12px}.card{padding:14px}.card h2{font-size:.9rem}
.kpis .kpi{padding:12px 16px}.kpis .kpi .ic{width:32px;height:32px;border-radius:9px;font-size:1rem}
.kpis .kpi .num{font-size:1.7rem;margin:0}.kpis .split{margin-top:8px}.split button{padding:4px 8px;gap:0}.split b{font-size:.95rem}
.kpis .spark{transform:scale(.65);transform-origin:bottom right}
#dist{min-height:130px}#dist i{width:22px}
.donut-wrap{min-height:0;gap:10px;margin-top:8px}.donut{width:146px;height:146px}.mid b{font-size:1.7rem}.lg-i{padding:3px 6px}
.donut-wrap>div[style*="width: 184px"]{width:146px!important;height:146px!important}.donut-wrap svg[width="184"]{width:146px;height:146px}
.donut-wrap [style*="height:170px"]{height:100px!important}
#v-dash th,#v-dash td{padding:6px 10px}.rec,.rec:last-child,.trow{padding:6px 0}
#v-dash canvas{display:none!important}
.mini-bars{display:grid;grid-template-columns:repeat(3,1fr);gap:16px;margin:20px 0 8px;text-align:center}
.mb{display:flex;gap:4px;justify-content:center;align-items:flex-end;height:80px;border-bottom:1px solid var(--line)}
.mb i{position:relative;width:14px;border-radius:4px 4px 0 0;print-color-adjust:exact;-webkit-print-color-adjust:exact}
.mb b{position:absolute;bottom:100%;left:0;right:0;font:600 .68rem var(--font)}.mini-bars small{color:var(--mute)}
.mini-key{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;margin:0 0 10px;font-size:.72rem;color:var(--mute)}
.mini-key i{display:inline-block;width:8px;height:8px;margin-right:4px;border-radius:50%}
#skel .sk{max-width:100%;margin-bottom:8px}
.sk-r{display:flex;flex-wrap:wrap;gap:8px}.sk-h{justify-content:space-between;margin:4px 0 6px}
.sk-3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px}
.sk-bars{display:flex;justify-content:space-around;align-items:flex-end;height:140px}`;
document.head.append(css);

const byId=i=>document.getElementById(i),box=byId("area");
const mini=document.createElement("div");
document.querySelector("#v-dash canvas")?.before(mini);
let vals=[],labels=[],seen=0;
function line(){
 const W=box.clientWidth;if(!W)return;seen=W;
 const max=Math.max(4,...vals),x=i=>30+i*(W-46)/6,y=v=>118-v/max*100;
 let path=`M${x(0)} ${y(vals[0])}`;
 for(let i=1;i<vals.length;i++){const c=x(i)-(W-46)/12;path+=`C${c} ${y(vals[i-1])} ${c} ${y(vals[i])} ${x(i)} ${y(vals[i])}`}
 box.innerHTML=`<svg viewBox="0 0 ${W} 150" role="img" aria-label="Assets added per month">${[0,max/2,max].map(v=>`<path class="gl" d="M30 ${y(v)}H${W-16}"/><text x="14" y="${y(v)+4}">${Math.round(v)}</text>`).join("")}<path d="${path}V118H30Z" fill="#14a89f26"/><path d="${path}" fill="none" stroke="#14a89f" stroke-width="3" stroke-linecap="round"/>${vals.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="3.5" fill="#14a89f"><title>${labels[i]}: ${v}</title></circle><text x="${x(i)}" y="142">${labels[i]}</text>`).join("")}</svg>`;
}
new ResizeObserver(()=>{if(box.clientWidth!==seen)line()}).observe(box);

const split=window.kpiSplit;
window.kpiSplit=()=>{
 split?.();
 const d=new Date(),ms=[...Array(7)].map((_,i)=>new Date(d.getFullYear(),d.getMonth()-6+i,1));
 labels=ms.map(m=>m.toLocaleString("en",{month:"short"}));
 vals=ms.map(m=>{const k=m.getFullYear()+"-"+String(m.getMonth()+1).padStart(2,"0");return assets.filter(a=>(a.date_added||"").startsWith(k)).length});
 line();
 byId("dist").querySelectorAll("i").forEach(i=>i.style.height=parseFloat(i.style.height)*.55+"px");
 const max=Math.max(1,...TYPES.flatMap(t=>STATUSES.map(s=>cnt(t,s))));
 mini.innerHTML=`<div class="mini-bars">${TYPES.map(t=>`<div><div class="mb">${STATUSES.map(s=>{const n=cnt(t,s);return `<i title="${s}: ${n}" style="height:${n/max*100}%;background:${COLORS[s]}"><b>${n||""}</b></i>`}).join("")}</div><small>${t}s</small></div>`).join("")}</div><p class="mini-key">${STATUSES.map(s=>`<span><i style="background:${COLORS[s]}"></i>${s}</span>`).join("")}</p>`;
};

const s=(h,w="100%",more="")=>`<i class="sk" style="height:${h}px;width:${w};${more}"></i>`,card=c=>`<div class="card">${c}</div>`;
const shd=`<div class="sk-r">${s(32,"32px")}<div>${s(14,"130px")}${s(10,"170px")}</div></div>`;
const sk=byId("skel");
if(sk)sk.innerHTML=`<div class="sk-r sk-h"><div>${s(24,"280px")}${s(12,"220px")}</div><div class="sk-r">${s(36,"120px").repeat(2)}</div></div>
<div class="sk-r">${s(30,"130px").repeat(5)}</div>
<div class="grid kpis">${card(`<div class="sk-r">${s(38,"38px")}<div>${s(14,"90px")}${s(10,"120px")}</div></div><div class="sk-3">${s(58).repeat(3)}</div>`).repeat(3)}</div>
<div class="grid two main">${card(shd+s(150))}${card(shd+`<div class="sk-bars">${s(55,"22px")}${s(99,"22px")}${s(75,"22px")}</div>`)}</div>
<div class="grid two">${card(shd+s(30).repeat(5))}${card(shd+s(44).repeat(3))}</div>
<div class="grid two main">${card(shd+s(110)+s(130))}${card(shd+s(146,"146px","border-radius:50%;margin:16px auto"))}</div>`;
})();

/* card header details */
(()=>{
const css=document.createElement("style");
css.textContent=`
.th{padding-bottom:10px;border-bottom:1px dashed color-mix(in srgb,var(--c) 40%,var(--line))}
.th em{position:relative;z-index:1;margin-left:auto;padding:3px 10px;border-radius:99px;border:1px solid color-mix(in srgb,var(--c) 40%,transparent);background:var(--card);font:600 .72rem var(--font);white-space:nowrap}
.hd{position:relative;display:flex;flex:1 0 auto;gap:10px;align-items:center;margin-bottom:10px;padding-bottom:10px;border-bottom:1px solid var(--line)}
.two>.card>.hd{flex:none}
.hd::after{content:"";position:absolute;left:0;bottom:-1px;width:34px;height:3px;border-radius:3px;background:var(--accent)}
.card .hd h2{margin:0;line-height:1.25}.hd .hint{display:block;margin:0;font-size:.74rem}
.hd-ic{display:grid;place-items:center;flex:none;width:32px;height:32px;border-radius:9px;background:color-mix(in srgb,var(--accent) 14%,transparent);color:var(--accent2);font-size:1.05rem}
.card .hd-ic svg{display:block}.ch>div:first-child{flex:1}`;
document.head.append(css);
const icons={area:"chart",dist:"layers",recent:"clock",types:"box",matrix:"grid",donut:"pie"};
for(const [id,icon] of Object.entries(icons)){
 const card=document.getElementById(id).closest(".card"),title=card.querySelector("h2"),hint=card.querySelector(".hint");
 title.querySelector("[data-i]")?.remove();
 const hd=document.createElement("div");hd.className="hd";
 hd.innerHTML=`<span class="hd-ic">${ico(icon)}</span><div></div>`;
 title.before(hd);hd.lastChild.append(title,hint);
}
})();
