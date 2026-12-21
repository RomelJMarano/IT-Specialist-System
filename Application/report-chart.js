/* Asset Report graph: grouped by asset type, downloadable as PNG (load after the main dashboard script) */
(function(){
  const table=document.getElementById("matrix").parentElement;
  const screen=document.createElement("canvas");
  screen.style.cssText="display:block;width:100%;height:auto;margin-bottom:12px";
  screen.setAttribute("role","img");
  screen.setAttribute("aria-label","Assets per type by status. The same numbers are in the table below.");
  const btn=document.createElement("button");
  btn.className="btn"; btn.style.marginBottom="12px";
  btn.innerHTML=ico("download")+"download_graph.png";
  table.before(screen,btn);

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

  btn.addEventListener("click",()=>{
    const cv=document.createElement("canvas");
    draw(cv,"#ffffff","#111827","#e5e7eb");   // light version for documents and printing
    const l=document.createElement("a");
    l.href=cv.toDataURL("image/png"); l.download=`asset-report-${today()}.png`; l.click();
  });

  const previous=render;
  render=function(){previous();draw(screen,"#0a111e","#d8e4f7","#1f3250")};
})();
