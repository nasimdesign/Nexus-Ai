"use strict";
let plannerClock={day:"",ms:0,start:0}, plannerMonth;
function readPlanner(){
 try{const r=JSON.parse(localStorage.getItem("nexus.desk.clock")||"null");if(r&&Number.isFinite(r.ms)&&Number.isFinite(r.start))plannerClock=r;}catch{}
}
const totalFocus=()=>plannerClock.day===day?Math.floor((plannerClock.ms+(plannerClock.start?Math.max(0,Date.now()-plannerClock.start):0))/1000):0;
const displayFocus=()=>[Math.floor(totalFocus()/3600),Math.floor(totalFocus()/60)%60,totalFocus()%60].map(pad).join(":");
function changeFocus(action){
 if(day!==today())return;
 const p=plannerClock.day===day?plannerClock:{day,ms:0,start:0};
 const next=action==="reset"?{day,ms:0,start:0}:p.start?{...p,ms:p.ms+Math.max(0,Date.now()-p.start),start:0}:{...p,start:Date.now()};
 try{localStorage.setItem("nexus.desk.clock",JSON.stringify(next));plannerClock=next;}catch{toast("Timer could not save");return;}
 render();$("view").querySelector('[data-focus="'+action+'"]')?.focus();
}
function minute(s){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(s||""))return null;const [h,m]=s.split(":").map(Number);return h*60+m;}
function timeText(n){return pad(Math.floor(n/60)%24)+":"+pad(n%60);}
function timeline(daily){
 const timed=daily.map(t=>({t,start:minute(t.startTime),size:Math.min(720,Math.max(5,Number(t.minutes)||30))})).filter(x=>x.start!==null).sort((a,b)=>a.start-b.start);
 const low=Math.floor(Math.min(480,...timed.map(x=>x.start))/60)*60;
 const high=Math.min(1440,Math.ceil(Math.max(1200,...timed.map(x=>x.start+x.size))/60)*60);
 const width=high-low;
 const ticks=Array.from({length:Math.floor(width/120)+1},(_,i)=>'<span style="--left:'+100*120*i/width+'%">'+timeText(low+120*i)+'</span>').join("");
 const bars=timed.map(({t,start,size})=>{const end=Math.min(1440,start+size), time=timeText(start)+"–"+timeText(end);return '<div class="time-row"><button class="time-block'+(t.done?' is-done':'')+'" type="button" data-edit="'+esc(t.id)+'" style="--left:'+100*(start-low)/width+'%;--size:'+100*(end-start)/width+'%" title="'+esc(t.title+" · "+time)+'"><span>'+esc(t.title)+'</span><small>'+time+'</small></button></div>';}).join("");
 return '<section class="panel timeline">'+head("Daily timeline",timed.length?timed.length+" scheduled · "+(daily.length-timed.length)+" unscheduled":"Give a task a start time to place it here",button("＋ Time block",'data-block="1"'))+'<div class="time-scroll"><div class="time-track"><div class="time-ticks">'+ticks+'</div>'+(bars||'<div class="time-empty">No time blocks yet</div>')+'</div></div></section>';
}
function plannerMetrics(tasks,daily,done,pct,monday){
 const live=plannerClock.day===day&&plannerClock.start>0;
 const days=Array.from({length:7},(_,i)=>{const d=new Date(monday);d.setDate(monday.getDate()+i);return {d,key:iso(d),n:tasks.filter(t=>t.date===iso(d)&&t.done).length};});
 const max=Math.max(1,...days.map(x=>x.n));
 const bars=days.map(({d,key,n})=>{const label=d.toLocaleDateString(undefined,{weekday:"short"});return '<button type="button" class="metric-bar'+(key===day?' active':'')+'" data-day="'+key+'" aria-label="'+esc(label+": "+n+" tasks complete")+'"><strong>'+n+'</strong><i style="--bar:'+Math.round(100*n/max)+'%"></i><small>'+esc(label)+'</small></button>';}).join("");
 return '<div class="metrics"><section class="panel metric timer-card"><div class="metric-copy"><div class="eyebrow">Focus time</div><h2 class="metric-number" id="timer-value">'+displayFocus()+'</h2><p class="note">'+(day===today()?(live?'Session running':'Time spent in focus sessions'):'Select today to start a session')+'</p>'+(day===today()?'<div class="metric-actions">'+button(live?"Pause":"Start focus",'data-focus="toggle"',"primary")+button("Reset",'data-focus="reset"')+'</div>':'')+'</div><div class="scene-slot" aria-hidden="true"><div class="fallback-dial"></div></div></section>'+
 '<section class="panel metric progress-card"><div><div class="eyebrow">Daily progress</div><h2 class="metric-number">'+done+' / '+daily.length+'</h2><p class="note">Priorities complete</p></div><div class="ring" role="img" aria-label="'+pct+' percent complete" style="--angle:'+pct+'%"><span>'+pct+'%</span></div></section>'+
 '<section class="panel metric week-card"><div class="eyebrow">Tasks completed this week</div><div class="metric-bars">'+bars+'</div></section></div>';
}
function makeMonth(){
 const d=new Date(plannerMonth.getFullYear(),plannerMonth.getMonth(),1,12),offset=(d.getDay()+6)%7,last=new Date(d.getFullYear(),d.getMonth()+1,0).getDate();
 let cells=["Mon","Tue","Wed","Thu","Fri","Sat","Sun"].map(x=>'<span>'+x+'</span>').join("")+'<span aria-hidden="true"></span>'.repeat(offset);
 for(let i=1;i<=last;i++){
  const x=new Date(d.getFullYear(),d.getMonth(),i,12),key=iso(x),n=data.filter(e=>e.kind==="task"&&e.date===key).length;
  cells+='<button type="button" class="cal-day" data-cal-day="'+key+'" aria-pressed="'+(day===key)+'" aria-label="'+esc(dateLabel(key)+(n?" · "+n+" tasks":""))+'">'+i+(n?'<i aria-hidden="true"></i>':'')+'</button>';
 }
 $("month-grid").innerHTML='<div class="month-bar">'+button("‹",'data-month="-1" aria-label="Previous month"')+'<strong>'+esc(d.toLocaleDateString(undefined,{month:"long",year:"numeric"}))+'</strong>'+button("›",'data-month="1" aria-label="Next month"')+'</div><div class="cal-grid">'+cells+'</div>';
}
document.addEventListener("DOMContentLoaded",()=>{
 const apply=theme=>{document.documentElement.dataset.theme=theme;$("theme").textContent=theme==="dark"?"Light":"Dark";$("theme").setAttribute("aria-label","Switch to "+(theme==="dark"?"light":"dark")+" theme");try{localStorage.setItem("nexus.desk.theme",theme);}catch{}};
 let initial="dark";try{if(localStorage.getItem("nexus.desk.theme")==="light")initial="light";}catch{}apply(initial);
 $("theme").addEventListener("click",()=>apply(document.documentElement.dataset.theme==="dark"?"light":"dark"));
 $("delete-entry").addEventListener("click",()=>{const e=data.find(x=>x.id===editing?.id);if(e&&confirm("Remove “"+e.title+"” from this workspace?")&&save(data.filter(x=>x.id!==e.id))){$("edit").close();render();toast("Removed");}});
 setInterval(()=>{if($("timer-value"))$("timer-value").textContent=displayFocus();},1000);
});
document.addEventListener("click",e=>{
 const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.focus)changeFocus(d.focus);
 if(d.block)form("task",null,true);
 if(d.calOpen){plannerMonth=from(day);makeMonth();$("calendar").showModal();}
 if(d.month){plannerMonth=new Date(plannerMonth.getFullYear(),plannerMonth.getMonth()+Number(d.month),1,12);makeMonth();$("calendar").querySelector('[data-month="'+d.month+'"]')?.focus();}
 if(d.calDay){day=d.calDay;$("calendar").close();render();$("view").querySelector("[data-cal-open]")?.focus();}
 if(d.shift){const x=from(day);x.setDate(x.getDate()+Number(d.shift));day=iso(x);render();$("view").querySelector('[data-shift="'+d.shift+'"]')?.focus();}
});
