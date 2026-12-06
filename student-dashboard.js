/* Student entry point and drill-down into the full calendar's observed gaps. */
const gapView = {open:false, course:"all", group:"", week:"", key:"", choice:0, side:"before", screen:null, pending:null, error:""};

function nextLesson56(group, now=new Date()){
 const freshness=calendarFreshness57(visual12.calendarSnapshot,now.getTime());
 if(freshness.state==="expired")return '<p>Период сохранённого расписания закончился. Проверьте официальный журнал.</p>';
 const detail=visual12.groupFiles?.get(group);
 if(!detail || detail.checked!==visual12.calendar?.checked)return "";
 const today=now.toLocaleDateString("sv-SE",{timeZone:"Europe/Moscow"});
 const localTime=now.toLocaleTimeString("en-GB",{timeZone:"Europe/Moscow",hour:"2-digit",minute:"2-digit"});
 const rows=detail.comparisons.filter(x=>validTime25(x.timing) && (x.calendar.date>today ||
   (x.calendar.date===today && clock26(x.timing.end)>localTime))).sort((a,b)=>a.calendar.date.localeCompare(b.calendar.date)||a.timing.start-b.timing.start);
 if(!rows.length)return '<p>В этом снимке предстоящих занятий с указанным временем нет.</p>';
 const x=rows[0], simultaneous=rows.filter(y=>y.calendar.date===x.calendar.date && y.timing.start===x.timing.start);
 const week=weekEvidence32(detail).find(w=>w.monday===monday32(x.calendar.date));
 const happening=x.calendar.date===today && clock26(x.timing.start)<=localTime;
 return '<small>'+ (happening?"Сейчас":"Ближайшая пара")+' · '+esc(personalDate23(x.calendar.date))+' · '+esc(weekName32(week?.status))+' неделя</small>'+
 simultaneous.map(row=>'<p><b>'+esc(row.calendar.time)+'</b> '+esc(row.calendar.subject)+' · '+esc(row.calendar.rooms||"Аудитория уточняется")+'</p>').join("");
}

function calendarNotice57(snap,now=Date.now()){
 const {state}=calendarFreshness57(snap,now);
 const messages={missing:"Расписание ещё не загружено.",fresh:"Проверенный снимок расписания",fallback:"Используется сохранённый проверенный снимок",stale:"Расписание не обновлялось более 36 часов",archive:"Показан исследовательский архив",expired:"Период расписания закончился"};
 return '<div class="notice" role="status"><b>'+messages[state]+'</b><br>'+esc(calendarStatus27(snap,now))+' <a href="https://eg.timacad.ru/schedule/groups/">Официальный журнал</a></div>';
}
function renderHome12(){
 const c=visual12.calendar,d=visual12.homeDiag?.checked===c?.checked?visual12.homeDiag:null;
 const choice=homeChoice23??personal23.group;
 const stat=(label,value,action)=>'<button class="metric dashStat" '+action+'><small>'+label+'</small><strong>'+esc(value??"—")+'</strong><span aria-hidden="true">↗</span></button>';
 return '<section class="scheduleHero"><div><p class="campusLabel">Институт экономики и управления АПК</p><h2>Моё расписание</h2><div class="schedulePicker"><label>Учебная группа<select id="homeGroup23">'+personalOptions23(choice)+'</select></label><button id="homeOpen23">Показать расписание</button></div><div id="nextLesson56" aria-live="polite">'+nextLesson56(choice)+'</div>'+calendarNotice57(visual12.calendarSnapshot)+'<button id="refreshHome57" '+(visual12.loading||visual12.homeDiagLoading?"disabled":"")+' >Обновить расписание</button></div><div class="heroArt">'+heroPicture12()+'</div></section>'+
 '<div class="dashTasks"><button id="findGaps56" aria-expanded="'+gapView.open+'" aria-controls="gapExplorer"><span>'+icon12("calendar")+'</span><b>Найти окно</b><small>Проверить свободные пары по группам</small></button><button id="compare56" aria-label="Сравнить варианты"><span>'+icon12("chart")+'</span><b>Сравнить варианты</b><small>Посмотреть эффект переносов</small></button></div>'+
 '<div id="gapExplorer">'+(gapView.open?gapExplorer56(d):"")+'</div>'+
 '<section class="panel dashOverview"><h2>Расписание института</h2><p>'+esc(c?calendarStatus27(visual12.calendarSnapshot):visual12.loading?"Загружаем расписание…":"Данные пока недоступны.")+'</p>'+
 '<div class="dashStats">'+stat("Учебные группы",c?.groups.length,'data-tab="group07"')+stat("Карточки занятий",c?.totals.cards,'data-tab="calendar11"')+stat("Окна между парами",d?.totals.windows,'id="gapStat56"')+stat("Дни от 6 часов",d?.totals.longDays,'data-tab="baseline09"')+'</div>'+
 '<div class="sourceLinks"><a href="https://eg.timacad.ru/schedule/groups/">Электронный журнал ↗</a><button data-tab="calendar11">Сверить данные</button></div></section>'+
 '<details class="panel"><summary>Методика и инструменты</summary><div class="sourceLinks"><button data-tab="survey15">Измерение маршрутов</button><button data-tab="review08">Проверка данных</button><button data-tab="exact05">Математическая модель</button><button data-tab="overview">Демонстрация</button><a href="https://github.com/Strelkov23/kantor">Документация</a></div></details>';
}

const gapReasons={
 occupied:"Выбранное время занято у группы, преподавателя или аудитории.",
 orderOrTravel:"Перенос нарушает порядок пар или сокращает время на переход.",
 noJointImprovement:"Перенос сохраняет окно или ухудшает расписание группы либо преподавателя.",
 ambiguousMatchingResource:"В журнале есть неоднозначная запись о том же преподавателе или аудитории.",
 sourceOverlapOrTime:"В исходных назначениях есть пересечение или неизвестное время.",
 notEligible:"Для части занятий нельзя однозначно определить ресурсы или отделить занятие от потока."
};
function gapExplorer56(d){
 if(!d)return '<section class="panel" role="status">'+esc(visual12.homeDiagError||"Ожидаем данные для анализа окон.")+'</section>';
 const s=gapView, groups=d.groups.filter(g=>s.course==="all"||String(g.course)===s.course);
 const rows=groups.filter(g=>!s.group||g.group===s.group).flatMap(g=>g.days.filter(day=>day.windows>0 && (!s.week||monday32(day.date)===s.week)).map(day=>({...day,group:g.group,key:g.group+"|"+day.date})))
   .sort((a,b)=>a.date.localeCompare(b.date)||a.group.localeCompare(b.group,"ru",{numeric:true}));
 const day=rows.find(x=>x.key===s.key)||rows[0];
 const opt=(value,label,current)=>'<option value="'+esc(value)+'" '+(current===value?"selected":"")+'>'+esc(label)+'</option>';
 const select=(title,id,opts)=>'<label>'+title+'<select id="'+id+'">'+opts+'</select></label>';
 const weeks=[...new Set(d.groups.flatMap(g=>g.days.map(x=>monday32(x.date))))].sort();
 return '<section class="panel gapPanel"><h2 tabindex="-1" id="gapHeading">Окна между парами</h2><div class="gapFilters">'+
 select("Курс","gapCourse",opt("all","Все курсы",s.course)+d.courses.map(c=>opt(String(c.course),c.course+" курс",s.course)).join(""))+
 select("Группа","gapGroup",opt("","Все группы",s.group)+groups.slice().sort((a,b)=>a.group.localeCompare(b.group,"ru",{numeric:true})).map(g=>opt(g.group,g.group,s.group)).join(""))+
 select("Неделя","gapWeek",opt("","Обе недели",s.week)+weeks.map(w=>opt(w,"С "+personalDate23(w).split(", ").pop(),s.week)).join(""))+'</div>'+
 (!day?'<p role="status">Полных окон по этим условиям нет.</p>':
 '<p>Полных окон: <b>'+rows.reduce((n,x)=>n+x.windows,0)+'</b>. Дней групп с окнами: '+rows.length+'.</p>'+
 select("Какой день проверить","gapDay",rows.map(x=>opt(x.key,x.group+" · "+personalDate23(x.date),day.key)).join(""))+
 '<div class="gapTimes">'+day.windowStarts.map(t=>'<b>'+clock26(t)+'–'+clock26(t+95)+'</b>').join("")+'</div><div class="sourceLinks"><button id="gapOriginal">Расписание дня</button><button class="primary" id="gapCheck" '+(s.pending?"disabled":"")+'>'+(s.pending?"Проверяем…":"Проверить переносы")+'</button></div>'+
 (s.key===day.key&&s.screen?.checked===d.checked?gapResult56(day,s.screen)+'<button id="gapModels">Сравнить модели для этого курса и недели</button>':"")+
 '<p role="status">'+esc(s.error)+'</p>')+'</section>';
}
function gapResult56(day,screen){
 const candidates=screen.results.filter(x=>x.group===day.group&&x.date===day.date),s=gapView;
 if(!candidates.length){
  const reasons=Object.keys(screen.dayReasons[day.key]||{}).filter(k=>gapReasons[k]);
  return '<div class="gapResult"><h3>Перенос в пределах дня не найден</h3><ul>'+reasons.map(k=>'<li>'+gapReasons[k]+'</li>').join("")+'</ul><p>Проверены одиночные переносы в исходной аудитории.</p></div>';
 }
 const move=candidates[s.choice]||candidates[0];
 return '<div class="gapResult"><h3>Вариант для проверки</h3>'+
 (candidates.length>1?'<label>Вариант переноса<select id="gapChoice">'+candidates.map((x,i)=>'<option value="'+i+'" '+(x===move?'selected':'')+'>'+esc(x.subject)+' · '+clock26(x.oldStart)+' → '+clock26(x.newStart)+'</option>').join("")+'</select></label>':'')+
 '<p><b>'+esc(move.subject)+'</b> · '+esc(move.room)+' · '+esc(move.teacher)+'</p><p>'+clock26(move.oldStart)+' → '+clock26(move.newStart)+'. Окна группы: '+move.groupBefore.windows+' → '+move.groupAfter.windows+'. День группы: '+move.groupBefore.span+' → '+move.groupAfter.span+' мин. День преподавателя: '+move.teacherBefore.span+' → '+move.teacherAfter.span+' мин. Окна преподавателя: '+move.teacherBefore.windows+' → '+move.teacherAfter.windows+'.</p>'+
 '<div class="daySwitch">'+["before","after"].map((k,i)=>'<button data-gap-side="'+k+'" aria-pressed="'+(s.side===k)+'">'+["До переноса","После переноса"][i]+'</button>').join("")+'</div>'+
 '<ol class="gapTimeline">'+(s.side==="before"?move.groupDayBefore:move.groupDayAfter).map(x=>'<li class="'+(x.id===move.id?"changed":"")+'"><strong>'+clock26(x.start)+'</strong><span>'+esc(x.subject)+'<small>'+esc(x.room)+(x.id===move.id?" · переносимая пара":"")+'</small></span></li>').join("")+'</ol><p>Требуется уточнить занятость вне института и доступность аудитории. Неоднозначных записей в проверенных интервалах: '+move.unresolved+'.</p></div>';
}
async function checkGap56(key){
 const s=gapView,snap=visual12.calendarSnapshot;
 if(!key||!snap)return;
 s.key=key;s.choice=0;s.side="before";s.error="";
 if(s.screen?.checked===snap.manifest.checked){render();return}
 if(s.pending)return;
 s.pending=snap;render();
 try{
  const [files,aliases]=await Promise.all([calendarFiles27(snap),getJson08("data/location-aliases-14.json")]);
  if(visual12.calendarSnapshot===snap)s.screen=candidates29(readiness29(snap.manifest,files,instituteCatalog,aliases));
 }catch(e){s.error="Не удалось проверить переносы. "+e.message}
 finally{s.pending=null;if(visible16("home12"))render()}
}
function bindDashboard56(){
 on("refreshHome57","click",()=>loadVisual12(true));
 const open=()=>{gapView.open=true;render();$("gapHeading")?.focus()};
 on("findGaps56","click",()=>{if(gapView.open){gapView.open=false;render();$("findGaps56")?.focus()}else open()});
 on("gapStat56","click",open);
 on("compare56","click",()=>{activate16("scenarios");if(!opportunities29.snapshot&&!opportunities29.loading)loadOpportunities29(visual12.calendarSnapshot)});
 for(const [id,k] of [["gapCourse","course"],["gapGroup","group"],["gapWeek","week"],["gapDay","key"]]){
  on(id,"change",e=>{gapView[k]=e.target.value;if(k==="course")gapView.group="";if(k!=="key")gapView.key="";gapView.choice=0;gapView.side="before";gapView.error="";render();$(id)?.focus()});
 }
 on("gapCheck","click",()=>checkGap56($("gapDay").value));
 on("gapModels","click",async()=>{
  const [group,date]=$("gapDay").value.split("|"),snap=visual12.calendarSnapshot;
  const detail=visual12.groupFiles?.get(group);
  if(!detail)return;
  const academicWeek=weekEvidence32(detail).find(w=>w.monday===monday32(date))?.status;
  activate16("scenarios");
  if(opportunities29.snapshot?.manifest.checked!==snap.manifest.checked)await loadOpportunities29(snap);
  if(!visible16("scenarios")||opportunities29.snapshot?.manifest.checked!==snap.manifest.checked||multi39.running)return;
  const model=sync39(),week=["lower","upper"].includes(academicWeek)?academicWeek:"all";
  if(model.course!==String(detail.course)||model.week!==week){model.course=String(detail.course);model.week=week;invalidate39();render()}
  $("guideRun45")?.focus();
 });
 on("gapOriginal","click",()=>{const [group,date]=$("gapDay").value.split("|");tab="group07";loadPersonal23(group,date)});
 on("gapChoice","change",e=>{gapView.choice=Number(e.target.value);render();$("gapChoice")?.focus()});
 document.querySelectorAll("[data-gap-side]").forEach(b=>b.onclick=()=>{gapView.side=b.dataset.gapSide;render();document.querySelector('[data-gap-side="'+gapView.side+'"]')?.focus()});
}

function shortlist56(runs){
 const different=new Map();
 runs.forEach((r,index)=>{
  if(!r.moves.length)return;
  const signature=JSON.stringify(r.moves.map(actionKey39).sort());
  if(!different.has(signature))different.set(signature,{r,index});
 });
 if(!different.size)return '<p class="notice">В пределах выбранных настроек все четыре модели сохранили исходное расписание.</p>';
 const choices=[...different.values()],picked=new Map();
 const rank=(label,score,valid)=>{const eligible=choices.filter(({r})=>valid(r));
  if(!eligible.length)return;
  const {index}=eligible.sort((a,b)=>score(b.r)-score(a.r)||a.r.uncertain-b.r.uncertain||a.r.moves.length-b.r.moves.length)[0];
  if(!picked.has(index))picked.set(index,[]);
  picked.get(index).push(label);
 };
 rank("Меньше окон",r=>r.before.group.windows-r.after.group.windows,r=>r.before.group.windows>r.after.group.windows);
 rank("Меньше переходов",r=>r.groupCross+r.teacherCross,r=>r.groupCross+r.teacherCross>0);
 rank("Минимум изменений",r=>-r.moves.length,()=>true);
 return '<h3>Варианты для рассмотрения</h3><div class="sourceLinks">'+[...picked].map(([i,labels])=>'<button data-shortlist="'+i+'">'+labels.join(" · ")+' — '+esc(runs[i].name)+'</button>').join("")+'</div>';
}

function modelScope56(ctx,run){
 const {course,week}=run.config;
 const cards=ctx.ready.cards.filter(q=>(course==="all"||String(q.course)===course) &&
   (week==="all"||ctx.weeks.byGroup.get(q.group)?.find(w=>w.monday===monday32(q.date))?.status===week));
 const before=aggregateDays30(cards).group,after=aggregateDays30(apply39(cards,run.moves)).group;
 return '<p class="scopeSummary"><b>'+esc(course==="all"?"Все курсы":course+" курс")+' · '+esc(week==="all"?"обе недели":weekName32(week)+" неделя")+'</b><br>Групп: '+new Set(cards.map(q=>q.group)).size+'. Карточек: '+cards.length+'. Окна выбранных групп: '+before.windows+' → '+after.windows+'.</p>';
}

function bindModelDashboard56(){
 document.querySelectorAll("[data-shortlist]").forEach(b=>b.onclick=()=>{
  multi39.active=Number(b.dataset.shortlist);render();
  const target=document.querySelector(".dayPreview45");target?.scrollIntoView({block:"start"});target?.focus({preventScroll:true});
 });
 document.querySelectorAll("[data-model-side]").forEach(b=>b.onclick=()=>{
  guide45.side=b.dataset.modelSide;
  const box=document.querySelector(".dayPreview45 .compare-grid24");
  if(box)box.dataset.side=guide45.side;
  document.querySelectorAll("[data-model-side]").forEach(btn=>btn.setAttribute("aria-pressed",String(btn.dataset.modelSide===guide45.side)));
 });
}

function dayRoutes56(rows){
 if(rows.length<2 || rows.some(x=>!validTime25(x.timing)))return "";
 // Subgroup cards can overlap. A sequence through such a block is ambiguous.
 const blocks=[];
 for(const x of rows){
  const last=blocks.at(-1),{start,end}=x.timing;
  if(last&&start<last.end){last.end=Math.max(last.end,end);last.multiple=true}
  else blocks.push({start,end,room:roomClass18(x.calendar.rooms,instituteCatalog.buildings)});
 }
 const routes=[];
 for(let i=1;i<blocks.length;i++){
  const prev=blocks[i-1],next=blocks[i],a=prev.room,b=next.room;
  if(prev.multiple||next.multiple||!a.room||!b.room||a.room===b.room)continue;
  const interval=next.start-prev.end;
  const samples=(survey15.routes[a.building+"|"+b.building]||[]).filter(x=>x.condition==="normal"&&validSample15(x));
  const field=surveyStats15(samples);
  const external=personal23.walk?.routes.find(x=>x.from===a.building&&x.to===b.building&&x.status==="estimated"&&x.seconds>0);
  let detail="Время пути между аудиториями требует замера.";
  if(a.building!==b.building && (field?.n>=3 && field.consistent || external)){
   const measured=field?.n>=3 && field.consistent;
   const need=Math.ceil((measured?field.max:external.seconds/60*route22.factor)+route22.buffer);
   const slack=interval-need;
   detail=(measured?"По замерам между входами":"По модели между корпусами")+" с запасом "+route22.buffer+" мин требуется "+need+" мин. "+(slack>=0?"Остаётся "+slack:"Не хватает "+(-slack))+" мин.";
  }
  routes.push('<li><b>'+esc(a.room)+' → '+esc(b.room)+'</b> · '+clock26(prev.end)+'–'+clock26(next.start)+' · перерыв '+interval+' мин.<br>'+esc(detail)+'</li>');
 }
 return routes.length?'<details><summary>Переходы между парами</summary><ul>'+routes.join("")+'</ul></details>':"";
}
