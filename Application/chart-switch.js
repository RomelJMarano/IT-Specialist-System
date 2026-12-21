/* Chart type switcher for Status Distribution (load after the main dashboard script) */
(function(){
  const KEY="ith_chart";
  const wrap=document.querySelector(".donut-wrap"), donut=document.getElementById("donut"), legend=document.getElementById("legend");
  const pick=document.createElement("select");
  pick.setAttribute("aria-label","Chart type");
  pick.style.cssText="align-self:flex-start;padding:7px 10px;border-radius:7px;border:1px solid var(--line2);background:var(--card);color:var(--ink);font:500 .76rem var(--mono)";
  pick.innerHTML='<option value="donut">Donut</option><option value="pie">Pie</option><option value="bar">Bar</option><option value="column">Column</option>';
  try{pick.value=localStorage.getItem(KEY)||"donut"}catch(e){}
  if(!pick.value) pick.value="donut";
  wrap.before(pick);
  const alt=document.createElement("div");
  wrap.prepend(alt);

  function draw(){
    const type=pick.value, total=assets.length;
    const data=STATUSES.map(s=>({s,n:cnt("",s),c:COLORS[s]}));
    const max=Math.max(1,...data.map(d=>d.n));
    const share=n=>total?Math.round(n/total*100):0;
    donut.style.display=type==="donut"?"":"none";
    legend.style.display=(type==="donut"||type==="pie")?"":"none";
    alt.style.cssText="";
    alt.innerHTML="";

    if(type==="pie"){
      const R=44, C=2*Math.PI*R; let off=0;
      alt.style.cssText="width:184px;height:184px";
      alt.innerHTML='<svg viewBox="0 0 176 176" width="184" height="184" style="transform:rotate(-90deg)"><circle cx="88" cy="88" r="88" fill="#101b30"/>'+
        data.filter(d=>d.n).map(d=>{
          const len=d.n/total*C;
          const seg=`<circle data-s="${d.s}" cx="88" cy="88" r="${R}" fill="none" stroke="${d.c}" stroke-width="88" stroke-dasharray="${len} ${C}" stroke-dashoffset="${-off}" style="cursor:pointer"><title>${d.s}: ${d.n} (${share(d.n)}%)</title></circle>`;
          off+=len; return seg;
        }).join("")+"</svg>";
    }
    if(type==="bar"){
      alt.style.cssText="width:100%;display:grid;gap:12px";
      alt.innerHTML=data.map(d=>`<div data-s="${d.s}" style="cursor:pointer;font:500 .74rem var(--mono)">
        <div style="display:flex;justify-content:space-between"><span>${d.s}</span><b style="color:${d.c}">${d.n} · ${share(d.n)}%</b></div>
        <div style="height:10px;margin-top:4px;background:#101b30;border-radius:3px"><div style="height:100%;width:${d.n/max*100}%;background:${d.c};border-radius:3px"></div></div></div>`).join("");
    }
    if(type==="column"){
      alt.style.cssText="width:100%;display:flex;gap:8px;align-items:flex-end";
      alt.innerHTML=data.map(d=>`<div data-s="${d.s}" style="flex:1;min-width:0;text-align:center;cursor:pointer;font:500 .62rem var(--mono)">
        <b style="color:${d.c}">${d.n}</b>
        <div style="height:170px;display:flex;align-items:flex-end;margin:4px 0;background:#101b30;border-radius:4px"><div style="width:100%;height:${d.n/max*100}%;background:${d.c};border-radius:4px"></div></div>
        <div style="min-height:2.6em">${d.s}</div></div>`).join("");
    }
    alt.style.display=type==="donut"?"none":alt.style.display;
  }

  alt.addEventListener("click",e=>{const el=e.target.closest("[data-s]"); if(el) go("assets","",el.dataset.s)});
  pick.addEventListener("change",()=>{try{localStorage.setItem(KEY,pick.value)}catch(e){} draw()});

  const original=render;
  render=function(){original();draw()};
})();
