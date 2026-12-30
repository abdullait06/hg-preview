export let profile = null;
export class LoginRequired extends Error {}
export const minimum={"Старт":1,"Комфорт":3,"Максимум":5}, maxSlots=10, platforms=["Android","iOS","Windows","macOS","Linux"];
export const day=86400000;
export const active=s=>!!s.plan&&s.until>Date.now(), floor=s=>Math.max(s.devices.length,minimum[s.plan]||0);
let prices,state,pending=null,keyName;
const fakeKey=()=> "HG-DEMO-ONLY-"+(globalThis.crypto?.randomUUID?.()||Math.random().toString(36).slice(2)).replaceAll("-","").slice(0,10).toUpperCase();
const assert=(ok,msg="Некорректные данные теста.")=>{if(!ok)throw Error(msg)};
function example(mode){if(mode==="none")return {plan:null,until:0,devices:[],slots:0,key:null,auto:false,usage:null};return {plan:"Комфорт",until:Date.now()+(mode==="expired"?-3:21)*day,devices:[{name:"Мой телефон",os:"Android"},{name:"Ноутбук",os:"Windows"}],slots:3,key:fakeKey(),auto:false,usage:{spent:32.4,total:100}};}
function persist(){try{localStorage.setItem(keyName,JSON.stringify(state))}catch{}}
export async function initializeIdentity(){
  profile=new URLSearchParams(location.search).get("demo")==="2"?"demo-2":"demo-1";
  keyName="hg.public.preview."+profile;
  const resp=await fetch("./prices.json",{cache:"no-store",redirect:"error"});if(!resp.ok)throw Error("Тарифы недоступны");prices=await resp.json();
  try{state=JSON.parse(localStorage.getItem(keyName)||"null")}catch{state=null}
  if(!state||!Array.isArray(state.devices)||!Array.isArray(state.history))state={...example("active"),theme:"system",history:[],revision:0};
  persist();
}
function response(order=null){return {state:structuredClone(state),prices,minimum,maxSlots,platforms,order:order?structuredClone(order):null}}
export async function request(action="read",p={}){
  assert(state&&prices,"Тестовый кабинет не запущен");
  if(action==="read")return response();
  if(action==="checkout"){
    assert(Number.isInteger(p.days)&&prices[p.plan]?.[String(p.days)]===p.amount,"Выберите тариф заново.");
    const same=p.plan===state.plan, kind=same?"Продление":active(state)?"Смена тарифа":"Оформление";
    pending={id:fakeKey(),plan:p.plan,days:p.days,amount:p.amount,kind,until:(same&&active(state)?state.until:Date.now())+p.days*day,slots:same?state.slots:Math.max(minimum[p.plan],state.devices.length)};
    return response(pending);
  }
  if(action==="confirm"||action==="cancel"){
    assert(pending&&p.id===pending.id,"Заказ не найден. Оформите заново.");
    const confirmed=action==="confirm";
    if(confirmed){assert(p.proof==="ДЕМО_УСПЕХ","Подтверждение не прошло");if(!active(state)||state.plan!==pending.plan)state.usage=null;state.key ||= fakeKey();Object.assign(state,{plan:pending.plan,until:pending.until,slots:pending.slots});}
    state.history.unshift({plan:pending.plan,days:pending.days,amount:pending.amount,kind:pending.kind,time:Date.now(),confirmed});pending=null;
  }else if(action==="theme"){assert(["system","light","dark"].includes(p.value));state.theme=p.value}
  else if(action==="scenario"){assert(["active","expired","none"].includes(p.mode));Object.assign(state,example(p.mode));pending=null}
  else if(action==="device"){assert(Number.isInteger(p.index)&&p.index>=-1&&p.index<state.devices.length&&platforms.includes(p.os)&&typeof p.name==="string"&&p.name.trim().length>=1&&p.name.trim().length<=32);if(p.index===-1){assert(active(state)&&state.devices.length<state.slots,"Нет доступных мест.");state.devices.push({name:p.name.trim(),os:p.os})}else state.devices[p.index].name=p.name.trim()}
  else if(action==="remove"){assert(Number.isInteger(p.index)&&p.index>=0&&p.index<state.devices.length);state.devices.splice(p.index,1)}
  else if(action==="clear")state.devices=[];
  else if(action==="rotate"){assert(active(state));state.key=fakeKey()}
  else if(action==="auto"){assert(active(state)&&typeof p.value==="boolean");state.auto=p.value}
  else if(action==="slots"){assert(active(state)&&Number.isInteger(p.value)&&p.value>=floor(state)&&p.value<=maxSlots);state.slots=p.value}
  else throw Error("Операция недоступна в тесте.");
  state.revision++;persist();return response();
}
