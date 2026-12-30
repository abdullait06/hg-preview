export let profile = null;
export class LoginRequired extends Error {}
export const platforms=["Android","iOS","Windows","macOS","Linux"];
export const day=86400000;
export const minimum={"Старт":1,"Комфорт":3,"Максимум":5};
export const maxSlots=10;
export const deviceRules={
  "Старт": {
    "included": 1,
    "maximum": 10,
    "allow_extra": true,
    "extra_price_rub": 0
  },
  "Комфорт": {
    "included": 3,
    "maximum": 10,
    "allow_extra": true,
    "extra_price_rub": 0
  },
  "Максимум": {
    "included": 5,
    "maximum": 10,
    "allow_extra": true,
    "extra_price_rub": 0
  }
};
export const active=s=>!!s.plan&&s.until>Date.now();
export const floor=s=>Math.max(s.devices.length,minimum[s.plan]||0);
export const maximum=plan=>deviceRules[plan]?.maximum||0;

const storageKey="hg.public.preview.state.v2";
let prices,state,pending=null;
const fakeKey=()=>"HG-DEMO-ONLY-"+globalThis.crypto.randomUUID().replaceAll("-","").slice(0,10).toUpperCase();
const assert=(ok,msg="Демо-операция недоступна.")=>{if(!ok)throw Error(msg)};
function persist(){try{localStorage.setItem(storageKey,JSON.stringify(state))}catch{}}
function seed(){return {plan:"Комфорт",until:Date.now()+21*day,devices:[{name:"Мой телефон",os:"Android"},{name:"Ноутбук",os:"Windows"}],slots:3,key:fakeKey(),auto:false,usage:{spent:32.4,total:100},theme:"system",history:[],revision:0}}
export async function initializeIdentity(){
  const response=await fetch(new URL("./prices.json",import.meta.url),{cache:"no-store",redirect:"error"});
  if(!response.ok)throw Error("Тарифы демо недоступны.");
  prices=await response.json();
  try{state=JSON.parse(localStorage.getItem(storageKey)||"null")}catch{state=null}
  if(!state||!Array.isArray(state.devices)||!Array.isArray(state.history))state=seed();
  if(!Object.hasOwn(deviceRules,state.plan))state=seed();
  persist();
}
function result(order=null){return {state:structuredClone(state),prices,minimum,maxSlots,platforms,deviceRules,order:order?structuredClone(order):null}}
function makeOrder(plan,days,amount,kind,slots){
  return {id:fakeKey(),plan,days,amount,kind,until:(kind==="Продление"&&active(state)?state.until:Date.now())+days*day,slots};
}
export async function request(action="read",p={}){
  assert(state&&prices,"Демо ещё не запущено.");
  if(action==="read")return result();
  if(action==="checkout"){
    assert(Number.isInteger(p.days)&&prices[p.plan]?.[String(p.days)]===p.amount,"Выберите тариф заново.");
    const kind=p.plan===state.plan&&active(state)?"Продление":active(state)?"Смена тарифа":"Оформление";
    pending=makeOrder(p.plan,p.days,p.amount,kind,p.plan===state.plan?state.slots:Math.max(minimum[p.plan],state.devices.length));
    return result(pending);
  }
  if(action==="slots"){
    const rule=deviceRules[state.plan], value=p.value;
    assert(active(state)&&Number.isInteger(value)&&value>=floor(state)&&value<=rule.maximum,"Проверьте лимит устройств.");
    const amount=Math.max(0,value-state.slots)*rule.extra_price_rub;
    assert(p.amount===amount,"Сумма тестовой операции изменилась. Повторите выбор.");
    pending={id:fakeKey(),plan:state.plan,days:0,amount,kind:"Лимит устройств",slots:value};
    return result(pending);
  }
  if(action==="confirm"||action==="cancel"){
    assert(pending&&p.id===pending.id,"Заказ не найден. Оформите его заново.");
    if(action==="confirm"){
      assert(p.proof==="ДЕМО_УСПЕХ","Демо-подтверждение не прошло.");
      if(pending.days){if(!active(state)||state.plan!==pending.plan)state.usage=null;state.key ||= fakeKey();state.plan=pending.plan;state.until=pending.until;state.slots=pending.slots;}
      else state.slots=pending.slots;
    }
    state.history.unshift({plan:pending.plan,days:pending.days,slots:pending.slots,amount:pending.amount,kind:pending.kind,time:Date.now(),confirmed:action==="confirm"});
    pending=null;state.revision++;persist();return result();
  }
  if(action==="theme"){assert(["system","light","dark"].includes(p.value));state.theme=p.value}
  else if(action==="device"){
    assert(Number.isInteger(p.index)&&p.index>=-1&&p.index<state.devices.length&&platforms.includes(p.os)&&typeof p.name==="string"&&p.name.trim().length>0&&p.name.trim().length<=32);
    if(p.index===-1){assert(active(state)&&state.devices.length<state.slots,"Нет свободных мест.");state.devices.push({name:p.name.trim(),os:p.os})}
    else state.devices[p.index]={...state.devices[p.index],name:p.name.trim()};
  }else if(action==="remove"){assert(Number.isInteger(p.index)&&p.index>=0&&p.index<state.devices.length);state.devices.splice(p.index,1)}
  else if(action==="clear")state.devices=[];
  else if(action==="rotate"){assert(active(state));state.key=fakeKey()}
  else if(action==="auto"){assert(active(state)&&typeof p.value==="boolean");state.auto=p.value}
  else throw Error("Операция недоступна в публичном демо.");
  state.revision++;persist();return result();
}
