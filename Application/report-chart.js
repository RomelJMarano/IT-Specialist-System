/* Asset Report graph: grouped by asset type, downloadable as PNG (load after the main dashboard script) */
(function(){
  const table=document.getElementById("matrix").parentElement;
  const screen=document.createElement("canvas");
  screen.style.cssText="display:block;width:100%;height:auto;margin-bottom:12px";
  screen.setAttribute("role","img");
  screen.setAttribute("aria-label","Assets per type by status. The same numbers are in the table below.");
  const bar=document.createElement("div");
  bar.style.cssText="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px";
  bar.innerHTML=[["xlsx","excel"],["csv","csv"],["png","graph_image"]].map(([k,l])=>`<button type="button" class="btn" data-dl="${k}">${ico("download")}${l}</button>`).join("");
  table.before(screen,bar);

  const summary=()=>[["Asset Type",...STATUSES,"Total"],
    ...TYPES.map(t=>[t,...STATUSES.map(x=>cnt(t,x)),cnt(t,"")]),
    ["Total",...STATUSES.map(x=>cnt("",x)),assets.length]];
  function save(href,name){const l=document.createElement("a");l.href=href;l.download=name;l.click()}
  function loadXlsx(){
    if(window.XLSX) return Promise.resolve();
    return new Promise((ok,fail)=>{const el=document.createElement("script");
      el.src="https://cdnjs.cloudflare.com/ajax/libs/xlsx/0.18.5/xlsx.full.min.js";
      el.onload=ok; el.onerror=()=>{el.remove();fail()}; document.head.appendChild(el)});
  }
  async function excel(){
    try{await loadXlsx()}catch(e){toastr.error("Could not load the Excel library");return}
    const wb=XLSX.utils.book_new();
    const sum=XLSX.utils.aoa_to_sheet(summary());
    sum["!cols"]=Array(STATUSES.length+2).fill({wch:15});
    XLSX.utils.book_append_sheet(wb,sum,"Summary");
    const cols=["asset_tag","asset_type","serial_number","date_added","status","assigned_to","location","remarks"];
    const list=XLSX.utils.aoa_to_sheet([cols,...assets.map(a=>cols.map(c=>a[c]??""))]);
    list["!cols"]=cols.map(()=>({wch:18}));
    XLSX.utils.book_append_sheet(wb,list,"Assets");
    XLSX.writeFile(wb,`asset-report-${today()}.xlsx`);
  }

  function draw(cv,bg,ink,grid){
    const W=900,H=480; cv.width=W; cv.height=H;
    const g=cv.getContext("2d");
    const text=(t,x,y,size,color,align)=>{g.fillStyle=color;g.font=`600 ${size}px monospace`;g.textAlign=align||"center";g.fillText(t,x,y)};
    g.fillStyle=bg; g.fillRect(0,0,W,H);
    text("Assets by Type and Status",24,34,22,ink,"left");
    text("FusionCX Legazpi · as of "+today()+" · total "+assets.length,24,58,14,ink,"left");

    STATUSES.forEach((s,i)=>{const x=24+i*172; g.fillStyle=COLORS[s]; g.fillRect(x,74,14,14); text(s,x+22,86,14,ink,"left")});

    const top=130, base=420, left=55, right=880;
    const max=Math.max(4,...TYPES.flatMap(t=>STATUSES.map(s=>cnt(t,s))));
    const step=Math.ceil(max/4), limit=step*4;
    for(let i=0;i<=4;i++){
      const y=base-(base-top)*i/4;
      g.fillStyle=grid; g.fillRect(left,y,right-left,1);
      text(step*i,left-10,y+5,13,ink,"right");
    }
    const group=(right-left)/TYPES.length, bar=(group-50)/STATUSES.length;
    TYPES.forEach((t,i)=>{
      const start=left+i*group+25;
      STATUSES.forEach((s,j)=>{
        const n=cnt(t,s), h=(base-top)*n/limit, x=start+j*bar;
        g.fillStyle=COLORS[s]; g.fillRect(x+2,base-h,bar-4,h);
        if(n) text(n,x+bar/2,base-h-6,14,ink);
      });
      text(`${t}s (${cnt(t,"")})`,start+(group-50)/2,base+32,17,ink);
    });
  }

  bar.addEventListener("click",e=>{
    const el=e.target.closest("[data-dl]"); if(!el) return;
    if(el.dataset.dl==="xlsx") return excel();
    if(el.dataset.dl==="csv"){
      const csv=summary().map(r=>r.join(",")).join("\n");
      return save(URL.createObjectURL(new Blob([csv],{type:"text/csv"})),`asset-report-${today()}.csv`);
    }
    const cv=document.createElement("canvas");
    draw(cv,"#ffffff","#111827","#e5e7eb");   // light version for documents and printing
    save(cv.toDataURL("image/png"),`asset-report-${today()}.png`);
  });

  const previous=render;
  render=function(){previous();const c=n=>getComputedStyle(document.documentElement).getPropertyValue(n).trim();draw(screen,c("--card"),c("--ink"),c("--line"))};
})();
