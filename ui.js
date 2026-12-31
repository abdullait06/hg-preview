import "./card-sky.js?v=day-cycle-20261230";
import {active,day,deviceRules,maximum,floor,platforms,profile,request,initializeIdentity,LoginRequired} from "./state.js";
const $=s=>document.querySelector(s);
const main=$("main"), modal=$("dialog"), nav=$("nav");
const escape=value=>String(value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
const money=n=>n.toLocaleString("ru-RU")+" ₽";
const date=n=>new Date(n).toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"});
const time=n=>new Date(n).toLocaleString("ru-RU",{dateStyle:"short",timeStyle:"short"});
const decl=(n,forms)=>forms[n%100>=11&&n%100<=14?2:n%10===1?0:n%10>=2&&n%10<=4?1:2];
const days=n=>n+" "+decl(n,["день","дня","дней"]);
const slots=n=>n+" "+decl(n,["место","места","мест"]);
const paths={
 home:"M3 10 12 3l9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z",
 access:"M12 2 3.5 5.5V11Q4 18 12 22q8-4 8.5-11V5.5ZM8.5 12l2.5 2.5 5-5",
 devices:"M3 5h12v14H3Q2 19 2 18V6q0-1 1-1ZM2 15h13m-9 7h5m-2-3v3M18 9h4v11h-4Z",
 phone:"M7 2h10q1 0 1 1v18q0 1-1 1H7q-1 0-1-1V3q0-1 1-1ZM11 19h2",
 laptop:"M4 5h16v12H4zM2 17h20l-1 3H3Z",
 profile:"M16 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0ZM4 21a8 6 0 0 1 16 0",
 help:"M3 14v-3a9 9 0 0 1 18 0v5q0 5-6 5h-3M3 11h3q1 0 1 1v5q0 1-1 1H5q-2 0-2-2Zm18 0h-3q-1 0-1 1v5q0 1 1 1h2",
 arrow:"M9 6l6 6-6 6",back:"M20 12H4m7-7-7 7 7 7",close:"M6 6l12 12M6 18 18 6",
 power:"M12 2v10M6 5.5a9 9 0 1 0 12 0",plus:"M5 12h14M12 5v14",minus:"M5 12h14",
 renew:"M3 10a9 9 0 1 1 1 7M3 4v6h6",history:"M3 10a9 9 0 1 1 1 7M3 4v6h6m3-3v6l4 2",
 plans:"m12 3 10 5-10 5L2 8ZM2 12l10 5 10-5M2 16l10 5 10-5",
 settings:"M3 6h4m4 0h10M3 12h10m4 0h4M3 18h4m4 0h10M11 6a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM17 12a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM11 18a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z",
 info:"M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM11 11h1v5m-1 0h2M12 7.5v.2",
 copy:"M9 9h12v12H9zM15 5V3H3v12h2",
 check:"M5 12l4 4L19 6", signal:"M4 20v-3m5 3v-7m5 7V9m5 11V4",
};
const icon=id=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[id]}"/></svg>`;
const tile=id=>`<i class="tile ${id}">${icon(id)}</i>`;
const btn=(action,text,cls="primary",attr="")=>`<button class="${cls}" data-action="${action}" ${attr}>${text}</button>`;
const link=(id,text,cls="primary")=>`<a href="#${id}" class="${cls}">${text}</a>`;
const row=(id,label,i=id,detail="")=>link(id,`${tile(i)}<span>${label}</span><small>${detail}</small>${icon("arrow")}`,"row");
const box=html=>`<section class="box">${html}</section>`;
const hint=html=>`<p class="hint">${html}</p>`;
const tabs={home:"Главная",access:"Доступ",devices:"Устройства",profile:"Профиль"};
const themes={system:"Системная",light:"Светлая",dark:"Тёмная"};
const system=matchMedia("(prefers-color-scheme: dark)");
const telegram=window.Telegram?.WebApp;
const tg=telegram && (telegram.initData || (telegram.platform && telegram.platform!=="unknown")) ? telegram : undefined;
let s,prices,page,order,editIndex,limit,toastTimer,simulated=false;
function applyTheme(){
  document.documentElement.dataset.mode=s.theme==="system"?(tg?.colorScheme || (system.matches?"dark":"light")):s.theme;
}
function notify(message){
  $("aside").textContent=message;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>$("aside").textContent="",3100);
}
function openSheet(title,html){
  modal.innerHTML=`<div class="title"><h2 id="heading">${title}</h2>${btn("close",icon("close"),"round",'aria-label="Закрыть"')}</div>${html}`;
  if(!modal.open) modal.showModal();
}
let busy=false;
async function sync(action="read",params={}) {
  const data=await request(action,params);
  s=data.state;
  prices=data.prices;
  return data.order;
}
async function commit(action,params={},message="",target=""){
  await sync(action,{revision:s.revision,...params});
  if(modal.open) modal.close();
  if(target && page!==target) location.hash=target; else render();
  if(message) notify(message);
}
function remaining(){
  if(!s.plan) return "Подписки нет";
  if(!active(s)) return "Истекла";
  return days(Math.ceil((s.until-Date.now())/day));
}
function hero(){
  const ok=active(s);
  const status=ok?"Активна":s.plan?"Истекла":"Нет подписки";
  const {spent,total}=s.usage||{};
  return link("access",`<div class="pill ${ok?'on':''}">${status}</div>
    <i class="jump">${icon("arrow")}</i>
    <strong>${s.plan?escape(s.plan):"Выберите тариф"}</strong>
    <div class="term">${ok?`До ${date(s.until)} · ${remaining()}`:s.plan?"Завершена "+date(s.until):"Настройте доступ для своих устройств"}</div>
    ${s.plan?`<div class="stats">
      ${ok && total?`<div><span>Трафик</span><b>${spent.toLocaleString("ru-RU")} / ${total} ГБ</b>
        <progress aria-label="Трафик" max="${Number(total)}" value="${Number(spent)}"></progress></div>`:""}
      <div><span>Устройства</span><b>${s.devices.length} из ${s.slots}</b>
        <progress aria-label="Устройства" max="${Number(s.slots)}" value="${s.devices.length}"></progress></div>
    </div>`:""}`,"hero");
}
function connectButton(){
  if(!active(s)) return link(s.plan?"renew":"plans",s.plan?"Доступ истёк · продлить":"Подписки нет · выбрать тариф");
  return btn("connect",icon("power")+(simulated?"Отключить демо":"Подключить VPN"))+
    hint(simulated?"Идёт имитация. Сеть устройства не менялась.":"Демо подключения · VPN не включается");
}
function guide(os){
  const platform=["Android","iOS","Windows","macOS","Linux"].includes(os)?os:"Устройство";
  return `<h3>Как подключиться · ${escape(platform)}</h3>
    <ol class="guide">
      <li>Убедитесь, что подписка активна.</li>
      <li>Откройте приложение VPN-провайдера на ${escape(platform)}.</li>
      <li>Добавьте выданный провайдером профиль.</li>
      <li>Включите подключение в том приложении.</li>
    </ol>
    <p class="notice">В HG сейчас только демонстрация. Ключ вымышлен, VPN-приложение и подключение ещё не доступны.</p>`;
}
function connectionHints(){
  const options=[["iOS","к iOS"],["Android","к Android"],["macOS","к macOS"],["Windows","к Windows"]];
  return `<h2>Как установить ключ</h2>${box(options.map(([os,label])=>
    `<details><summary>${os}</summary><div class="pad"><h3>Как подключиться ${label}</h3><p class="hint">Инструкция будет добавлена.</p></div></details>`).join(""))}`;
}
function deviceRows(items){
  return items.map(({name,os},idx)=>btn("edit",tile(["Android","iOS"].includes(os)?"phone":"laptop")+
    `<span>${escape(name)}<small>${escape(os)}</small></span>${icon("arrow")}`,"row",`data-index="${idx}"`)).join("");
}
function home(){
  return `<h1>Привет${profile?", "+escape(profile):""}! 👋</h1>${hero()}${connectButton()}
    <div class="quick">
      ${s.plan?link("plans",tile("plans")+"Тарифы","quickLink"):link("faq",tile("info")+"Вопросы","quickLink")}
      ${active(s)?link("renew",tile("renew")+"Продлить","quickLink"):link("help",tile("help")+"Помощь","quickLink")}
    </div>
    <div class="title"><h2>Мои устройства</h2>${link("devices","Все "+icon("arrow"),"inline")}</div>
    ${s.devices.length?box(deviceRows(s.devices.slice(0,2))):active(s)?btn("add",icon("plus")+"Добавить устройство","secondary"):hint("Устройства появятся после оформления подписки.")}`;
}
function access(){
  return hero()+connectButton()+
    (active(s)?`<div class="quick">${link("renew","Продлить","secondary")}${link("plans","Сменить тариф","secondary")}</div>
    <h2>Тестовый ключ</h2>
    ${box(`<div class="pad"><code>${escape(s.key)}</code>
      <div class="quick">${btn("copy",icon("copy")+"Копировать","sub")}${btn("rotate",icon("renew")+"Заменить","sub")}</div>
    <small>Вымышленный ключ. Не подходит для VPN.</small></div>`)}
    ${connectionHints()}
    ${box(btn("auto",`<span>Автопродление<small>Демо · без списаний и продления</small></span><i class="toggle"></i>`,"row",`role="switch" aria-checked="${s.auto}"`))}`:connectionHints())+
    box(row("devices","Устройства","devices",s.plan?`${s.devices.length} / ${s.slots}`:"")+row("history","История операций"))+
    hint("Вымышленные данные общего локального демо · "+(profile||"Telegram"));
}
function devices(){
  if (!s.plan) return box('<div class="pad">Для добавления устройств выберите тариф.</div>')+link("plans","Выбрать тариф");
  return box(`<div class="pad"><div class="title"><b>Занято мест</b><b>${s.devices.length} из ${s.slots}</b></div>
    <progress max="${s.slots}" value="${s.devices.length}" aria-label="Занято мест"></progress>
    ${!active(s)?hint("Подписка истекла. Добавление устройств доступно после продления."):
      s.devices.length>s.slots?hint("Новый лимит ниже числа устройств. Удалите лишние записи."):
      maximum(s.plan)>deviceRules[s.plan].included?btn("limits","Изменить лимит","secondary"):hint("Дополнительные места недоступны.")}</div>`)+
    (s.devices.length?box(deviceRows(s.devices)):hint("Здесь пока нет устройств."))+
    (active(s)?btn("add",icon("plus")+"Добавить устройство"):link("renew","Продлить подписку"))+
    (s.devices.length?btn("removeAll","Удалить все устройства","danger"):"");
}
function slotAmount(){
  return Math.max(0,limit-s.slots)*deviceRules[s.plan].extra_price_rub;
}
function limitDialog(){
  const min=floor(s), maxSlots=maximum(s.plan), rule=deviceRules[s.plan];
  openSheet("Лимит устройств",`<p>Тариф «${escape(s.plan)}» включает ${slots(rule.included)}. Занято сейчас — ${s.devices.length}. Максимум — ${maxSlots}.</p>
    <div class="counter">${btn("dec",icon("minus"),"round",'aria-label="Уменьшить"'+(limit<=min?" disabled":""))}
    <strong>${limit}</strong>${btn("inc",icon("plus"),"round",'aria-label="Увеличить"'+(limit>=maxSlots?" disabled":""))}</div>
    ${limit===min?hint(s.devices.length>rule.included?"Чтобы уменьшить лимит, сначала удалите устройство.":"Достигнут минимум тарифа."):""}
    ${hint("Дополнительное место · "+money(rule.extra_price_rub)+" в демо")}
    ${btn("saveSlots","Продолжить · "+money(slotAmount()),"primary",limit===s.slots?"disabled":"")}`);
}
async function slotCheckout(){
  order=await sync("slots",{value:limit,amount:slotAmount(),revision:s.revision});
  openSheet("Изменить лимит?",`<div class="notice">Демо — оплата не выполняется</div>
    <dl><dt>Тариф</dt><dd>${escape(order.plan)}</dd><dt>Мест</dt><dd>${s.slots} → ${order.slots}</dd>
    <dt>Тестовая сумма</dt><dd>${money(order.amount)}</dd></dl>
    <p>Срок подписки не изменится.</p>
    ${btn("pay","Подтвердить в демо")}${btn("cancelOrder","Отменить заказ","plain")}`);
}
function editor(idx){
  editIndex=idx;
  const d=s.devices[idx];
  if(!d && s.devices.length>=s.slots){
    const maxSlots=maximum(s.plan);
    openSheet("Все места заняты","<p>Удалите ненужное устройство"+(s.slots<maxSlots?" или увеличьте лимит":"")+".</p>"+
      (s.slots<maxSlots?btn("limits","Увеличить лимит"):"")+link("devices","К устройствам","secondary"));
    return;
  }
  openSheet(d?"Изменить устройство":"Новое устройство",`<label>Название<input id="nickname" value="${escape(d?.name||"")}" placeholder="Например, Планшет" maxlength="32" autocomplete="off"></label>
    ${d?`<p>Платформа · ${escape(d.os)}</p>`:`<label>Платформа<select id="os">${platforms.map(v=>`<option>${v}</option>`).join("")}</select></label>`}
    <small>Укажите вымышленное название. Реальное устройство не подключится.</small>
    <div role="alert" id="error"></div>${btn("saveDevice",d?"Сохранить название":"Добавить в демо")}
    ${d?btn("remove","Удалить устройство","danger"):""}`);
}
function plans(renew=false){
  return `<p>Тестовые цены за весь срок. Количество мест для устройств приведено для примера.</p>`+
    Object.keys(prices).filter(plan=>!renew || s.plan===plan).map(plan=>box(`<div class="pad">
      <div class="title"><h2>${escape(plan)}</h2>${s.plan===plan?'<span class="badge">Ваш тариф</span>':""}</div>
      <small>Включено · ${slots(deviceRules[plan].included)} для устройств</small>
      <small>${maximum(plan)>deviceRules[plan].included?
        "До "+maximum(plan)+" мест · +"+money(deviceRules[plan].extra_price_rub)+" за место в демо":
        "Дополнительные места недоступны"}</small></div>
      ${Object.entries(prices[plan]).map(([term,amount])=>btn("buy",`<span>${days(+term)}</span><b>${money(amount)}</b>${icon("arrow")}`,"row",`data-plan="${escape(plan)}" data-days="${term}"`)).join("")}`)).join("");
}
async function checkout(button){
  const selected=button.dataset.plan, term=+button.dataset.days;
  order=await sync("checkout",{plan:selected,days:term,amount:prices[selected][term],revision:s.revision});
  const {plan,days:n,amount,until,slots:count,kind}=order;
  openSheet(kind,`<div class="notice">Демо — оплата не выполняется</div>
    <dl><dt>Тариф</dt><dd>${escape(plan)}</dd><dt>Срок</dt><dd>${days(n)}</dd>
    <dt>До</dt><dd>${date(until)}</dd><dt>Мест</dt><dd>${count}</dd><dt>Тестовая сумма</dt><dd>${money(amount)}</dd></dl>
    <p>${active(s)?plan===s.plan?"Дни добавятся к оставшемуся сроку.":"Новый срок начнётся сегодня. Остаток дней не переносится. Устройства сохранятся.":"Подписка начнётся сегодня."}</p>
    ${btn("pay","Подтвердить в демо")}${btn("cancelOrder","Отменить заказ","plain")}`);
}
function historyPage(){
  return '<p>Здесь только демо-заказы. Все суммы тестовые.</p>'+(s.history.length?s.history.map(op=>box(`<div class="pad"><small>${time(op.time)}</small>
    <div class="title"><b>${op.kind} · ${escape(op.plan)}</b><b>${money(op.amount)}</b></div>
    <small>${op.days?days(op.days):slots(op.slots)} · ${op.confirmed?"Подтверждено в демо":"Отменено"}</small></div>`)).join(""):hint("Заказов пока нет."))+link("plans","К тарифам","secondary");
}
const docs={
 faq:["Частые вопросы",[
  ["Как продлить подписку?","На главной нажмите «Продлить», выберите срок и подтвердите демо-заказ. Пока подписка активна, дни прибавляются к дате окончания."],
  ["Как добавить устройство?","Перейдите в «Устройства», введите вымышленное название и выберите платформу. Если мест нет, измените лимит или удалите старую запись."],
  ["Почему VPN не подключается?","Это локальный макет. Тестовый ключ вымышлен, а кнопка имитирует подключение без изменения сети."],
  ["Спишутся ли деньги?","Нет. Здесь нет банковских операций. Автопродление сохраняет только положение переключателя."],
  ["Как увидеть изменения в боте?","Выберите тот же демо-профиль в локальном боте и отправьте /status. После изменений в боте обновите кабинет."]]],
 rules:["Правила","Нужно определить условия использования, ограничения тарифа и порядок приостановки доступа."],
 privacy:["Политика конфиденциальности","Прототип хранит пример подписки, настройки, список устройств и демо-заказы в локальной базе HG. До запуска нужно описать состав данных, цели, сроки и порядок удаления."],
 offer:["Оферта","Предстоит указать исполнителя, состав услуги, порядок оформления, продления и возврата. Тестовые цены не предназначены для реальных расчётов."]
};
const pages={
 home:["HG VPN",home],access:["Мой доступ",access],devices:["Устройства",devices],
 plans:["Тарифы",()=>plans()],"renew":["Продлить",()=>plans(!!s.plan)],
 history:["История операций",historyPage],
 profile:["Профиль",()=>box(`<div class="identity">${tile("profile")}<b>${escape(profile||"Telegram")}<small>Общее локальное демо</small></b></div>`+
   (profile?`<a class="row" href="?demo=${profile==="demo-1"?"2":"1"}#profile">Переключить на ${profile==="demo-1"?"demo-2":"demo-1"}</a>`:"")+row("access","Мой доступ","access",remaining())+row("history","История операций")+row("settings","Настройки"))+
   box(row("help","Поддержка")+row("status","Статус услуг","signal","Демо")+row("info","Информация"))+
   (profile?box(row("scenario","Состояние подписки","settings","Демо")):"")+
   glassInfo()+
   '<h2>В будущем</h2>'+hint("Баланс, рефералы и подарки пока недоступны.")],
 settings:["Настройки",()=>'<h2>Тема интерфейса</h2>'+box(Object.entries(themes).map(([key,label])=>btn("theme",`<span>${label}</span>${key===s.theme?icon("check"):""}`,"row",`data-id="${key}" aria-pressed="${key===s.theme}"`)).join(""))+
   hint("Системная тема следует настройкам Telegram или устройства.")+box('<div class="pad title">Язык<b>Русский</b></div>')],
 scenario:["Демо-подписка",()=>'<p>Выберите пример для просмотра. Он заменит текущую демо-подписку, ключ и устройства. История заказов и тема сохранятся.</p>'+
   box([["active","Активная"],["expired","Истёкшая"],["none","Без подписки"]].map(([key,label])=>btn("scenario",`<span>${label}</span>${icon("arrow")}`,"row",`data-id="${key}"`)).join(""))],
 help:["Поддержка",()=>box('<div class="pad"><h2>Как связаться</h2><p>Контакт поддержки ещё не указан. Демо не отправляет обращения.</p></div>'+row("faq","Частые вопросы","info")+row("status","Статус услуг","signal"))],
 status:["Статус услуг",()=>box('<div class="pad"><h2>Демо-режим</h2><p>VPN и оплата не подключены. Устройства вымышлены. Данные о состоянии реальных сервисов не запрашиваются.</p></div>')],
 info:["Информация",()=>box(Object.entries(docs).map(([id,[title]])=>row(id,title,"info")).join(""))+hint("Черновики документов нужно заполнить и проверить перед реальным запуском.")],
};
for(const [id,[title,body]] of Object.entries(docs)){
  pages[id]=[title,()=>id==="faq"?box(body.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join("")):
   box(`<div class="pad"><span class="badge">Черновик</span><p>${body}</p><small>Заполнить и проверить перед запуском.</small></div>`)];
}
function render(){
  if(modal.open) modal.close();
  const name=location.hash.slice(1);
  page=Object.hasOwn(pages,name)?name:"home";
  const [title,screen]=pages[page];
  applyTheme();
  if(!active(s)) simulated=false;
  const parent=Object.hasOwn(docs,page)?"info":page==="plans"||page==="renew"?"home":"profile";
  document.title=page==="home"?title:title+" · HG VPN";
  if(!nav.childElementCount) nav.innerHTML=Object.entries(tabs).map(([id,label])=>
    `<a href="#${id}">${icon(id)}${label}</a>`).join("");
  const section=Object.hasOwn(tabs,page)?page:parent==="info"?"profile":parent;
  nav.dataset.tab=section;
  for(const item of nav.children){
    if(item.hash==="#"+section) item.setAttribute("aria-current",section===page?"page":"location");
    else item.removeAttribute("aria-current");
  }
  main.innerHTML=(page==="home"?"":`<div class="heading">${Object.hasOwn(tabs,page)?"":link(parent,icon("back")+"<span>Назад</span>","back")}<h1>${title}</h1></div>`)+screen();
}
function navigate(){
  if(!s) return;
  order=null;
  render();
  window.scrollTo(0,0);
  main.focus({preventScroll:true});
}
async function finish(confirmed){
  if(!order) return;
  const id=order.id, slotChange=order.days===0;
  if(confirmed && !slotChange) simulated=false;
  await commit(confirmed?"confirm":"cancel",confirmed?{id,proof:"ДЕМО_УСПЕХ"}:{id},
    !confirmed?"Заказ отменён.":slotChange?"Лимит обновлён. Списаний нет.":"Подписка обновлена. Списаний нет.",
    confirmed?(slotChange?"devices":"access"):page);
  order=null;
}
function close(){
  if(order) return finish(false);
  modal.close();
}
function ask(title,note,action,label,extra=""){
  openSheet(title,`<p>${note}</p>${btn(action,label,"primary",extra)}${btn("close","Отмена","plain")}`);
}
const actions={
  close, buy:checkout, pay:()=>finish(true), cancelOrder:()=>finish(false),
  connect:()=>{
    if(!active(s)) return render();
    if(simulated){simulated=false;render();return;}
    if(!s.key) return openSheet("Ключ недоступен","<p>У активной подписки нет демонстрационного ключа. Обновите кабинет или обратитесь в поддержку.</p>"+link("help","Поддержка","secondary"));
    if(!s.devices.length) return openSheet("Добавьте устройство","<p>Для демонстрации инструкции сначала добавьте запись устройства.</p>"+link("devices","К устройствам"));
    openSheet("Подключение в демо",`<p>Выберите устройство. HG покажет инструкцию для его платформы, а VPN не включится.</p>
      ${s.devices.map((d,i)=>btn("simulate",escape(d.name)+" · "+escape(d.os),"secondary",`data-index="${i}"`)).join("")}`);
  },
  simulate:b=>{simulated=true;openSheet("Инструкция · "+escape(s.devices[+b.dataset.index].os),guide(s.devices[+b.dataset.index].os)+btn("done","Понятно","secondary"));},
  done:()=>{modal.close();render();notify("Инструкция демо. VPN не подключён.");},
  copy:async()=>{
    if(!active(s)) return render();
    try {await navigator.clipboard.writeText(s.key);notify("Тестовый ключ скопирован.");}
    catch {openSheet("Ручное копирование","<p>Браузер не разрешил копирование. Выделите текст и скопируйте его вручную.</p><code>"+escape(s.key)+"</code>");}
  },
  rotate:()=>ask("Заменить тестовый ключ?","Старый пример будет заменён новым. Устройства сохранятся.","confirmKey","Заменить ключ"),
  confirmKey:()=>{simulated=false;return commit("rotate",{},"Вымышленный ключ обновлён.");},
  auto:()=>{return commit("auto",{value:!s.auto},"Сохранено только в демо.");},
  add:()=>editor(-1), edit:button=>editor(+button.dataset.index),
  saveDevice:()=>{
    const name=$("#nickname").value.trim();
    if(!name){$("#error").textContent="Введите название.";return;}
    return commit("device",{index:editIndex,name,os:$("#os")?.value||s.devices[editIndex]?.os},editIndex<0?"Устройство добавлено.":"Название обновлено.");
  },
  remove:()=>ask("Удалить устройство?",`«${escape(s.devices[editIndex].name)}» исчезнет из демо-списка.`,"confirmRemove","Удалить"),
  confirmRemove:()=>{simulated=false;return commit("remove",{index:editIndex},"Устройство удалено.");},
  removeAll:()=>ask("Удалить все устройства?","Все записи исчезнут из демо-списка. Лимит сохранится.","confirmAll","Удалить все"),
  confirmAll:()=>{simulated=false;return commit("clear",{},"Список очищен.");},
  limits:()=>{limit=s.slots;limitDialog();},
  inc:()=>{if(limit<maximum(s.plan)) limit++;limitDialog();},
  dec:()=>{if(limit>floor(s)) limit--;limitDialog();},
  saveSlots:slotCheckout,
  theme:b=>{return commit("theme",{value:b.dataset.id});},
  scenario:b=>ask("Заменить демо-данные?",`Новый пример — «${b.textContent}». Текущие устройства и ключ сбросятся.`,"replace","Показать пример",`data-id="${b.dataset.id}"`),
  replace:b=>{simulated=false;return commit("scenario",{mode:b.dataset.id,proof:"ДЕМО_УСПЕХ"},"Пример обновлён.","home");}
};
function lock(){
  s=null;
  order=null;
  if(modal.open) modal.close();
  modal.replaceChildren();
  nav.replaceChildren();
  main.innerHTML="<h1>Вход не подтверждён</h1><p>Откройте приложение заново.</p>";
}
async function run(task){
  if(busy || !s) return;
  busy=true;
  try { await task(); }
  catch(err){
    order=null;
    if(modal.open) modal.close();
    if(err instanceof LoginRequired) return lock();
    try {await sync(); render();} catch(error){
      if(error instanceof LoginRequired) return lock();
      notify("Нет связи с сервером. Обновите страницу.");return;
    }
    notify(err.message);
  } finally {busy=false;}
}
let glassStatus="недоступен", glassPrompt=false;
function glassInfo(){
  return '<div class="glass-info"><small role="status" id="glass-status">Переливы: '+glassStatus+
    '</small><button type="button" class="secondary" id="glass-enable"'+(glassPrompt?"":" hidden")+
    '>Разрешить доступ к наклону</button></div>';
}
function glassMotion(app){
  const root=document.documentElement;
  const reduced=matchMedia("(prefers-reduced-motion: reduce)");
  const native=window.DeviceOrientationEvent;
  const sensor=app?.isVersionAtLeast?.("8.0") && app.onEvent && app.DeviceOrientation;
  let source="", away=false, inactive=app?.isActive===false, denied=false, granted=false;
  let failed=!sensor?.start || !sensor.stop, generation=0, timer, frame=0, base;
  let x=0,y=0,tx=0,ty=0;
  function status(label,prompt=false){
    glassStatus=label;
    glassPrompt=prompt;
    const field=$("#glass-status");
    if(field) field.textContent="Переливы: "+label;
    const button=$("#glass-enable");
    if(button) button.hidden=!prompt;
  }
  if(navigator.hardwareConcurrency<=2 || navigator.deviceMemory<=2){
    root.dataset.simpleGlass="true";
    return;
  }
  const paused=()=>away || inactive || document.hidden || reduced.matches;
  function stop(){
    generation++;
    const old=source;
    source="";
    clearTimeout(timer);
    cancelAnimationFrame(frame);
    frame=x=y=tx=ty=0;
    base=null;
    delete root.dataset.glint;
    root.style.removeProperty("--glint-x");
    root.style.removeProperty("--glint-y");
    window.removeEventListener("deviceorientation",nativeChange);
    if(old==="telegram") try{sensor.stop()}catch{}
    status("недоступен");
  }
  function draw(){
    frame=0;
    x+=(tx-x)*.22;
    y+=(ty-y)*.22;
    root.style.setProperty("--glint-x",x.toFixed(1)+"%");
    root.style.setProperty("--glint-y",y.toFixed(1)+"%");
    if(Math.abs(tx-x)+Math.abs(ty-y)>.15) frame=requestAnimationFrame(draw);
  }
  function sample(g,b){
    if(paused() || !Number.isFinite(g) || !Number.isFinite(b)) return;
    if(!base){
      base={g,b};
      root.dataset.glint="on";
      status("датчик активен");
    }
    clearTimeout(timer);
    timer=setTimeout(unavailable,5000);
    const delta=v=>Math.atan2(Math.sin(v),Math.cos(v));
    const clamp=v=>Math.max(-1,Math.min(1,v));
    tx=clamp(delta(g-base.g)/.35)*43;
    ty=clamp(delta(b-base.b)/.4)*30;
    if(!frame) frame=requestAnimationFrame(draw);
  }
  function nativeChange(e){
    if(source==="browser" && Number.isFinite(e.gamma) && Number.isFinite(e.beta))
      sample(e.gamma*Math.PI/180,e.beta*Math.PI/180);
  }
  function unavailable(){
    if(!source) return;
    if(source==="telegram") failed=true;
    else denied=true;
    stop();
    update();
  }
  function update(){
    if(paused()) return stop();
    if(source || denied) return;
    if(failed && !granted){
      status("недоступен",typeof native?.requestPermission==="function" && window.isSecureContext);
      return;
    }
    status("ожидаются данные");
    timer=setTimeout(unavailable,3500);
    if(granted){
      source="browser";
      window.addEventListener("deviceorientation",nativeChange);
      return;
    }
    source="telegram";
    const id=++generation;
    try{
      sensor.start({refresh_rate:50,need_absolute:false},ok=>{
        if(id!==generation){
          if(ok && source!=="telegram") try{sensor.stop()}catch{}
        }else if(!ok) unavailable();
      });
    }catch{unavailable()}
  }
  document.addEventListener("click",async e=>{
    if(e.target.id!=="glass-enable" || !glassPrompt || paused() || !e.isTrusted) return;
    status("ожидаются данные");
    try{granted=await native.requestPermission()==="granted"}catch{granted=false}
    denied=!granted;
    if(denied) status("недоступен"); else update();
  });
  if(sensor){
    app.onEvent("deviceOrientationChanged",()=>{
      if(source==="telegram") sample(sensor.gamma,sensor.beta);
    });
    app.onEvent("deviceOrientationFailed",()=>{if(source==="telegram") unavailable()});
    app.onEvent("deactivated",()=>{inactive=true;stop()});
    app.onEvent("activated",()=>{inactive=false;update()});
  }
  reduced.addEventListener("change",update);
  document.addEventListener("visibilitychange",update);
  window.addEventListener("pagehide",()=>{away=true;stop()});
  window.addEventListener("pageshow",()=>{away=false;update()});
  update();
}
async function start(){
  try{
    await initializeIdentity();
    if(!profile) delete pages.scenario;
    await sync();
  }catch(error){
    if(error instanceof LoginRequired) return lock();
    main.innerHTML="<h1>Кабинет недоступен</h1><p>Проверьте локальный сервер HG и файл тарифов. Затем обновите страницу.</p>";return;
  }
  $("#help").innerHTML=icon("help");
  document.addEventListener("click",e=>{
    if(busy){e.preventDefault();return;}
    const a=e.target.closest("a");
    if(a && a.hash===location.hash && modal.open) modal.close();
    const b=e.target.closest("button[data-action]");
    if(b && !b.disabled) run(()=>actions[b.dataset.action]?.(b));
  });
  modal.addEventListener("cancel",e=>{e.preventDefault();run(close);});
  window.addEventListener("hashchange",navigate);
  window.addEventListener("focus",()=>{
    if(!modal.open && !busy) run(async()=>{await sync();render();});
  });
  system.addEventListener("change",applyTheme);
  tg?.onEvent?.("themeChanged",applyTheme);
  navigate();
  tg?.ready?.();
  try{glassMotion(tg)}catch{}
}
start();

