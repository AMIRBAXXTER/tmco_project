"use client";
import React, { useEffect, useRef, useState } from "react";
import axios from "axios";

// TMCO Tariff Inquiry — V8 — final API contract — single-file replacement.
// IMPORTANT: any token in browser JavaScript is visible to visitors.
// Only use a dedicated, public-facing, restricted quote token here.
// For a private/privileged token use a same-origin backend proxy instead.
const API_TOKEN = "5a9fa2cf5e1f243e4d3fcc0c448ee8c4aefd2d4a";
const DIRECT_QUOTE_URL = 'https://core.tmcopars.ir/core/employer/order/quotes/simple/';
const TARIFF_CONFIG = {
  areasUrl: 'https://core.tmcopars.ir/core/hotspot_area/?limit=10000',
  quoteUrl: DIRECT_QUOTE_URL,
};

// Rules and validation
const MIN_WEIGHT = 1;
const MAX_WEIGHT = 20000;
const WEIGHT_STEP = 100;
const DAY = 86400000;
const TIME_ZONE = 'Asia/Tehran';
const MONTHS = ['فروردین','اردیبهشت','خرداد','تیر','مرداد','شهریور','مهر','آبان','آذر','دی','بهمن','اسفند'];
const WEEKDAYS = ['ش','ی','د','س','چ','پ','ج'];
const digits = value => String(value).replace(/\d/g, d => '۰۱۲۳۴۵۶۷۸۹'[Number(d)]);
const formatNumber = value => Number(value).toLocaleString('fa-IR');
const normalizeDigits = value => String(value).replace(/[۰-۹]/g, c => '۰۱۲۳۴۵۶۷۸۹'.indexOf(c)).replace(/[٠-٩]/g, c => '٠١٢٣٤٥٦٧٨٩'.indexOf(c));
const normalizeCity = value => normalizeDigits(value).replace(/ي/g,'ی').replace(/ك/g,'ک').replace(/[\u200c\s]+/g,' ').trim().toLowerCase();
const solar = new Intl.DateTimeFormat('en-US-u-ca-persian-nu-latn', {year:'numeric', month:'numeric', day:'numeric', timeZone:'UTC'});
const iran = new Intl.DateTimeFormat('en-GB-u-ca-gregory-nu-latn', {year:'numeric', month:'numeric', day:'numeric', hour:'2-digit', minute:'2-digit', second:'2-digit', hourCycle:'h23', timeZone:TIME_ZONE});
function parts(formatter, timestamp) {
  return Object.fromEntries(formatter.formatToParts(new Date(timestamp)).filter(p=>['year','month','day','hour','minute','second'].includes(p.type)).map(p=>[p.type,Number(p.value)]));
}
function persianParts(day) { return parts(solar,day); }
function readClock(timestamp=Date.now()) {
  const p=parts(iran,timestamp);
  return {day:Date.UTC(p.year,p.month-1,p.day,12), earliestHour:p.hour+(p.minute!==0||p.second!==0||timestamp%1000!==0?1:0)+1};
}
function formatDate(day) { const p=persianParts(day); return digits(`${p.year}/${String(p.month).padStart(2,'0')}/${String(p.day).padStart(2,'0')}`); }
function hourValue(h) { return `${String(h).padStart(2,'0')}:00`; }
function gregorianDate(day) { return new Date(day).toISOString().slice(0,10); }
function dateAllowed(day,clock) { return Number.isSafeInteger(day)&&day>=clock.day&&day<=clock.day+2*DAY&&(day-clock.day)%DAY===0; }
function availableHours(day,clock) {
  if(!dateAllowed(day,clock)) return [];
  const first=Math.max(0,clock.earliestHour-(day-clock.day)/DAY*24);
  return Array.from({length:Math.max(0,24-first)},(_,i)=>first+i);
}
function calendarMonths(clock) {
  const a=persianParts(clock.day), b=persianParts(clock.day+2*DAY);
  return (a.year===b.year&&a.month===b.month?[clock.day]:[clock.day,clock.day+2*DAY]).map(t=>{
    const p=persianParts(t), first=t-(p.day-1)*DAY, offset=(new Date(first).getUTCDay()+1)%7, days=[];
    for(let i=0;i<31;i++){const day=first+i*DAY;if(persianParts(day).month!==p.month)break;days.push({day,number:i+1,available:dateAllowed(day,clock)});}
    return {year:p.year,month:p.month,offset,days};
  });
}
function parseWeight(value) {
  const raw=normalizeDigits(value).replace(/[,٬\s]/g,'');
  return /^\d+$/.test(raw)?Number(raw):NaN;
}
function weightError(value) {
  const n=parseWeight(value);
  if(!Number.isFinite(n))return 'وزن معتبر وارد کنید.';
  if(n<MIN_WEIGHT)return 'حداقل وزن مجاز ۱ کیلوگرم است.';
  if(n>MAX_WEIGHT)return 'حداکثر وزن مجاز ۲۰٬۰۰۰ کیلوگرم است.';
  if(!Number.isSafeInteger(n))return 'وزن باید عدد صحیح باشد.';
  return '';
}
function constrainWeight(value,previous='') {
  const raw=normalizeDigits(value).replace(/[,٬\s]/g,'').replace(/−/g,'-');
  if(!raw)return {value:'',notice:''};
  if(!/^[+-]?\d+$/.test(raw))return {value:previous,notice:'فقط عدد صحیح وارد کنید.'};
  const n=Number(raw), bounded=Math.min(MAX_WEIGHT,Math.max(MIN_WEIGHT,n));
  return {value:digits(bounded),notice:n<MIN_WEIGHT?'حداقل وزن مجاز ۱ کیلوگرم است.':n>MAX_WEIGHT?'حداکثر وزن مجاز ۲۰٬۰۰۰ کیلوگرم است.':''};
}
function validateQuote(input,clock) {
  if(input.sourceId===null||input.sourceId===undefined||input.sourceId===''||input.destinationId===null||input.destinationId===undefined||input.destinationId===''||String(input.sourceId)===String(input.destinationId))return 'مبدأ و مقصد متفاوت انتخاب کنید.';
  if(![input.sourceId,input.destinationId].every(id=>Number.isSafeInteger(Number(id))&&Number(id)>0)||Number(input.sourceId)===Number(input.destinationId))return 'شناسه مبدأ و مقصد معتبر نیست.';
  if(!dateAllowed(input.day,clock))return 'تاریخ بارگیری معتبر نیست.';
  if(!availableHours(input.day,clock).includes(input.hour))return 'ساعت بارگیری معتبر نیست.';
  return weightError(input.weight);
}
function buildRequest(input,clock) {
  const error=validateQuote(input,clock);if(error)throw new Error(error);
  return {source_id:Number(input.sourceId),destination_id:Number(input.destinationId),estimated_weight:parseWeight(input.weight),loading_date:gregorianDate(input.day),loading_hour:input.hour};
}

// Response adapter
const publicError=message=>Object.assign(new Error(message),{publicMessage:message});
function readAmount(value){
  // The new API returns integer amounts in IRR (rial).
  if((typeof value!=='number'&&typeof value!=='string')||!/^\d+$/.test(String(value).trim()))throw publicError('پاسخ مبلغ از سرویس معتبر نیست.');
  const n=Number(value);
  if(!Number.isSafeInteger(n)||n<0)throw publicError('پاسخ مبلغ از سرویس معتبر نیست.');
  return n;
}
// Actual response contract of /core/employer/order/quotes/simple/.
// Show transport amounts only. Never use base_amount_irr or other pricing details.
function normalizeQuote(data){
  if(data?.status!=='READY')throw publicError('استعلام کرایه آماده نیست. لطفاً دوباره تلاش کنید.');
  if(data.currency!=='IRR')throw publicError('واحد مبلغ دریافتی از سرویس معتبر نیست.');
  const lowIrr=readAmount(data.transport_amount_irr);
  const highIrr=data.transport_amount_max_irr==null?lowIrr:readAmount(data.transport_amount_max_irr);
  if(highIrr<lowIrr)throw publicError('بازه مبلغ دریافتی معتبر نیست.');
  const low=Math.round(lowIrr/10),high=Math.round(highIrr/10);
  return low===high?{kind:'single',amount:low}:{kind:'range',min:low,max:high};
}

// Request service

// Existing city endpoint from the original component. No authorization header is sent here.
const DEFAULT_AREAS_URL = 'https://core.tmcopars.ir/core/hotspot_area/?limit=10000';
function isCanceled(error){return axios.isCancel(error)||error?.name==='AbortError'||error?.code==='ERR_CANCELED';}
function userError(error){
  if(error?.publicMessage)return error.publicMessage;
  if(error?.response?.data?.extra?.fields?.price?.[0])return 'تعرفه‌ای برای این مسیر موجود نیست.';
  const status=error?.response?.status;
  if(status===401||status===403)return 'دسترسی به سرویس استعلام برقرار نیست.';
  if(status===400||status===422)return 'اطلاعات استعلام توسط سرویس پذیرفته نشد. تاریخ، ساعت، مسیر و وزن را بررسی کنید.';
  if(status===429)return 'تعداد درخواست‌ها بیش از حد مجاز است. کمی بعد تلاش کنید.';
  if(error?.code==='ECONNABORTED'||error?.code==='ETIMEDOUT')return 'زمان پاسخ سرویس به پایان رسید. دوباره تلاش کنید.';
  if(!error?.response&&error?.isAxiosError)return 'ارتباط با سرویس برقرار نشد. دوباره تلاش کنید.';
  return 'خطایی رخ داد. لطفاً دوباره تلاش کنید.';
}
async function fetchAreas({areasUrl=DEFAULT_AREAS_URL,signal}={}){
  const {data}=await axios.get(areasUrl,{signal,timeout:15000,headers:{Accept:'application/json'}});
  if(!Array.isArray(data?.results))throw publicError('فهرست شهرها از سرویس معتبر نیست.');
  // Preserve actual IDs from the existing endpoint (not labels).
  const unique=new Map();for(const a of data.results){if(a?.id!=null&&String(a.id).trim()!==''&&typeof a.name==='string'&&a.name.trim())unique.set(String(a.id),{id:a.id,name:a.name.trim()});}
  if(!unique.size)throw publicError('فهرست شهرها خالی است.');
  // Original endpoint requests up to 10000 records. Do not silently hide additional pages.
  if(data.next)throw publicError('فهرست شهرها کامل دریافت نشد. تنظیمات صفحه‌بندی سرویس را بررسی کنید.');
  return [...unique.values()];
}
async function requestQuote(payload,{quoteUrl,signal}={}){
  if(!quoteUrl)throw publicError('سرویس نهایی استعلام کرایه هنوز تنظیم نشده است.');
  const headers={Accept:'application/json','Content-Type':'application/json'};
  if(quoteUrl===DIRECT_QUOTE_URL){
    const token=API_TOKEN.trim();
    if(!token||token==='PUT_YOUR_TOKEN_HERE')throw publicError('توکن سرویس استعلام کرایه تنظیم نشده است.');
    if(/^Token\s/i.test(token)||/\s/.test(token))throw publicError('فرمت توکن سرویس استعلام معتبر نیست.');
    headers.Authorization=`Token ${token}`;
  }else if(typeof quoteUrl!=='string'||!/^\/(?!\/)[^\\\s]*$/.test(quoteUrl)){
    throw publicError('آدرس سرویس استعلام معتبر نیست.');
  }
  // Private tokens must stay in the backend. The optional local proxy gets no API_TOKEN header.
  const {data}=await axios.post(quoteUrl,payload,{signal,timeout:15000,headers});
  return normalizeQuote(data);
}

// Component styles
const TARIFF_STYLES = `
/* Scoped to this component. Original responsive width rules preserved. */
.ti-shell{--ti-blue:#3C9BD8;--ti-dark:#425466;--ti-pale:#edf7fd;--ti-border:#dce3e9;display:flex;flex-direction:column;align-items:center;width:100%;margin-top:5rem;color:var(--ti-dark);font-family:inherit;font-size:13px;line-height:1.75;color-scheme:light;direction:rtl}
.ti-shell *{box-sizing:border-box}.ti-shell button,.ti-shell input{font-family:inherit}.ti-shell button{cursor:pointer}.ti-shell button:disabled{cursor:not-allowed}.ti-shell button:focus-visible{outline:2px solid var(--ti-blue);outline-offset:2px}
.ti-card{width:91.666667%;min-height:736px;background:white;border:1px solid #e0e6ec;border-radius:24px;padding:27px 28px 25px;box-shadow:0 12px 32px #253c5510;display:flex;flex-direction:column;position:relative;container-type:inline-size}
@media(min-width:768px){.ti-card{width:66.666667%}}@media(min-width:1024px){.ti-card{width:50%}}
.ti-header{display:flex;flex-direction:column;align-items:center;margin-bottom:26px}.ti-hero{width:48px;height:48px;background:var(--ti-pale);color:var(--ti-blue);border-radius:15px;display:grid;place-items:center;margin-bottom:9px}.ti-header h2{font-size:19px;color:var(--ti-dark);margin:0;font-weight:800}.ti-icon{width:19px;height:19px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round;flex-shrink:0}.ti-hero .ti-icon{width:27px;height:27px}.ti-blue{color:var(--ti-blue)}
.ti-form{display:flex;flex-direction:column;flex:1;justify-content:space-between;gap:24px;margin:0}.ti-route{display:grid;grid-template-columns:minmax(0,1fr) 33px minmax(0,1fr);align-items:end;gap:8px;position:relative}.ti-triple{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,.85fr) minmax(0,1.25fr);gap:10px}.ti-field{min-width:0;position:relative}.ti-label{display:block;color:#526373;font-size:12px;font-weight:700;white-space:nowrap;margin:0 0 6px}.ti-label>.ti-control{margin-top:6px}.ti-label:has(>.ti-control){margin-bottom:0}.ti-required{color:var(--ti-blue)}
.ti-control{display:flex;align-items:center;gap:8px;border:1px solid var(--ti-border);background:#fff!important;border-radius:11px;height:47px;padding:0 10px;color:#8a9baa!important;width:100%;transition:border-color .18s,box-shadow .18s;box-shadow:none;text-decoration:none}.ti-control:focus-within,.ti-control.active{border-color:var(--ti-blue);box-shadow:0 0 0 3px #3c9bd818}.ti-control input{min-width:0;width:100%;border:0;outline:0;background:transparent!important;color:var(--ti-dark)!important;font-size:12px;height:100%;padding:0;box-shadow:none;line-height:normal;font-weight:400}.ti-control input::placeholder{color:#a0aab4}.ti-control:has(input:disabled),.ti-trigger:disabled{background:#f7f9fb!important;opacity:.7}.ti-swap{width:33px;height:33px;display:grid;place-items:center;border:1px solid #dbeaf3;color:var(--ti-blue)!important;border-radius:10px;background:#f2f9fd!important;margin-bottom:7px;padding:0}.ti-swap:hover:not(:disabled){background:#dceffc!important}.ti-swap:disabled{opacity:.5}
.ti-trigger{text-align:right;justify-content:flex-start}.ti-trigger-value{flex:1;min-width:0;font-size:11px;color:var(--ti-dark)!important;white-space:nowrap}.ti-trigger-value.placeholder{color:#a0aab4!important}.ti-triple .ti-icon{width:16px;height:16px}.ti-triple .ti-chevron{width:12px;height:12px}.ti-weight{gap:5px;padding:0 7px 0 32px}.ti-unit{font-size:10px;color:#93a1ae;white-space:nowrap;font-weight:400}.ti-stepper{position:absolute;left:8px;top:calc(21px + 6px + 6px);display:flex;flex-direction:column;gap:2px}.ti-stepper button{border:0;background:#edf7fd!important;color:var(--ti-blue)!important;width:20px;height:17px;border-radius:4px;font-size:14px;line-height:1;padding:0}.ti-stepper button:hover:not(:disabled){background:#dbeef9!important}.ti-stepper button:disabled{opacity:.4}.ti-weight-error,.ti-areas-error{font-size:10px;color:#b33d3d;line-height:1.6;position:absolute;top:100%;right:0;padding-top:3px;white-space:normal;z-index:1}.ti-weight-error{min-width:145px}.ti-areas-error{grid-column:1/-1}.ti-areas-error button{background:transparent;color:#247fb8;border:0;text-decoration:underline;padding:0 4px}.ti-control.invalid{border-color:#dc7777!important}
.ti-menu,.ti-calendar{position:absolute;top:100%;right:0;background:white!important;border:1px solid #dce3e9;border-radius:12px;box-shadow:0 8px 25px #42546620;margin-top:5px;padding:5px;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin;scrollbar-color:var(--ti-blue) #eaf5fc;z-index:30}.ti-menu{left:0;max-height:190px;overflow-x:hidden}.ti-menu::-webkit-scrollbar,.ti-calendar::-webkit-scrollbar{width:6px}.ti-menu::-webkit-scrollbar-track,.ti-calendar::-webkit-scrollbar-track{background:#eaf5fc;border-radius:20px;margin:6px}.ti-menu::-webkit-scrollbar-thumb,.ti-calendar::-webkit-scrollbar-thumb{background:var(--ti-blue);border-radius:20px}.ti-option{display:flex;align-items:center;justify-content:space-between;width:100%;text-align:right;padding:8px 10px;border:0;background:#fff!important;color:#425466!important;border-radius:7px;font-size:12px;font-weight:500;box-shadow:none}.ti-option:hover,.ti-option:focus,.ti-option.is-selected{background:#edf7fd!important;color:#2689c6!important}.ti-option span{color:inherit!important}.ti-empty{padding:10px;color:#8999a7;font-size:11px}
.ti-calendar{width:292px;max-width:min(292px,calc(100vw - 64px));max-height:340px;padding:12px;border-radius:15px;z-index:40}.ti-calendar-head{text-align:center;margin-bottom:12px;padding:6px 0;color:#2689c6;font-size:14px;font-weight:800}.ti-month+.ti-month{margin-top:14px;border-top:1px solid #e5edf4;padding-top:10px}.ti-week,.ti-days{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:3px;text-align:center}.ti-week{background:#edf7fd;border-radius:8px;padding:7px 0;color:#5483a3;font-size:11px;font-weight:700;margin-bottom:7px}.ti-days{grid-auto-rows:32px}.ti-day{border:1px solid transparent;background:transparent;border-radius:8px;color:var(--ti-dark);font-size:12px;padding:0;min-width:0}.ti-day:disabled{background:transparent!important;color:#c6ced6!important;border-color:transparent!important;opacity:1}.ti-day.available{background:#edf7fd!important;color:#2689c6!important;font-weight:700;border-color:#d5eaf8}.ti-day.available:hover{background:#d7edfc!important;color:#177dbb!important}.ti-day.today{border-color:var(--ti-blue)}.ti-day.selected,.ti-day.selected:hover{background:var(--ti-blue)!important;color:white!important;border-color:var(--ti-blue);font-weight:700}
.ti-submit{height:46px;min-width:172px;width:42%;max-width:220px;background:var(--ti-blue)!important;color:white!important;border:0;border-radius:11px;display:flex;align-items:center;justify-content:center;gap:8px;font-size:13px;font-weight:700;align-self:center;box-shadow:0 4px 10px #3c9bd824;transition:.18s;flex-shrink:0}.ti-submit:hover:not(:disabled){background:#3185c0!important}.ti-submit:disabled{background:#c8d0d8!important;box-shadow:none;opacity:1}.ti-submit.loading{background:var(--ti-blue)!important;cursor:wait}.ti-spinner{height:17px;width:17px;border:2px solid #ffffff60;border-top-color:white;border-radius:50%;animation:ti-spin .7s linear infinite;flex-shrink:0}.ti-divider{height:1px;background:#edf0f3}
.ti-price{background:#f1f8fd;border:1px solid #dcecf7;border-radius:15px;padding:16px 16px 14px;height:190px;display:flex;flex-direction:column;flex-shrink:0;container-type:inline-size}.ti-price-title{display:flex;align-items:center;gap:8px;font-size:14px;font-weight:700;color:var(--ti-dark)}.ti-price-title span{font-size:12px;color:#70879a;font-weight:400}.ti-price-values{display:flex;flex:1;align-items:center;justify-content:center;min-width:0}.ti-range{display:grid;grid-template-columns:minmax(0,1fr) 1px minmax(0,1fr);align-items:center;width:100%;gap:12px;animation:ti-appear .3s ease-out}.ti-price-side{display:flex;flex-direction:column;align-items:center;text-align:center;min-width:0;gap:9px}.ti-price-side>span{color:#526f86!important;font-size:16px;font-weight:600;line-height:1.5}.ti-amount{font-size:24px;font-size:clamp(16px,5.1cqw,32px);font-weight:800;color:#247fb8!important;white-space:nowrap;line-height:1.45;letter-spacing:-.6px;font-variant-numeric:tabular-nums}.ti-single{display:flex;justify-content:center;animation:ti-appear .3s ease-out}.ti-single .ti-amount{font-size:36px;font-size:clamp(23px,9cqw,42px)}.ti-price-separator{height:76px;background:#d4e6f2;width:1px}.ti-request-error{color:#b33d3d;font-size:12px;text-align:center;padding:8px}
@keyframes ti-appear{from{opacity:0;transform:translateY(5px)}to{opacity:1;transform:translateY(0)}}@keyframes ti-spin{to{transform:rotate(360deg)}}
@container(max-width:290px){.ti-range{grid-template-columns:1fr;gap:7px}.ti-price-side{flex-direction:row;justify-content:center;gap:12px}.ti-price-side>span{min-width:24px}.ti-price-separator{height:1px;width:80%;justify-self:center}.ti-amount{font-size:clamp(16px,7.5cqw,24px)}}
@container(max-width:500px){.ti-route{grid-template-columns:minmax(0,1fr) 28px minmax(0,1fr);gap:5px}.ti-swap{width:28px}.ti-triple{gap:6px;grid-template-columns:minmax(0,1.05fr) minmax(0,.85fr) minmax(0,1.1fr)}.ti-control{padding:0 6px;gap:4px}.ti-triple .ti-control .ti-icon{display:none}.ti-triple .ti-label{font-size:10px}.ti-trigger-value{font-size:10px}.ti-weight{padding-left:23px}.ti-weight .ti-unit{font-size:8px}.ti-weight input{font-size:11px}.ti-stepper{left:4px;top:30px}.ti-stepper button{width:15px}.ti-price{padding:13px 10px}.ti-range{gap:6px}}
@container(max-width:320px){.ti-weight .ti-unit{display:none}.ti-triple .ti-label{font-size:9px}.ti-triple .ti-field:last-child .ti-label>span:first-child::after{content:' (kg)';font-size:9px;font-weight:400}.ti-calendar{max-width:100cqw}}
@media(max-width:500px){.ti-card{padding:20px 14px;border-radius:20px;min-height:700px}}@media(prefers-reduced-motion:reduce){.ti-single,.ti-range{animation:none}}
`;

// React component

const paths={truck:<><path d="M3 5h12v13H3zM15 10h4l3 4v4h-7M15 14h7"/><circle cx="7" cy="19" r="2" fill="var(--ti-pale)"/><circle cx="18" cy="19" r="2" fill="var(--ti-pale)"/></>,origin:<><circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/></>,pin:<><path d="M20 10c0 6-8 12-8 12S4 16 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/></>,swap:<path d="M4 8h16l-4-4M20 16H4l4 4"/>,calendar:<><rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18"/></>,clock:<><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></>,weight:<><path d="M5 8h14l3 13H2L5 8Z"/><circle cx="12" cy="5" r="3"/></>,chevron:<path d="m6 9 6 6 6-6"/>,calculator:<><rect x="5" y="2" width="14" height="20" rx="3"/><path d="M8 6h8m-7 5h1m4 0h1m-6 4h1m4 0h1m-6 3h1m4 0h1"/></>,wallet:<><rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 9h18m-5 5h5"/></>};
function Icon({name,className=''}){return <svg className={`ti-icon ${className}`} viewBox="0 0 24 24" aria-hidden="true">{paths[name]}</svg>}
function Required(){return <span className="ti-required" aria-hidden="true">*</span>}
function MenuOption({selected,onClick,children}){return <button type="button" className={`ti-option${selected?' is-selected':''}`} onMouseDown={e=>e.preventDefault()} onClick={onClick}><span>{children}</span>{selected&&<span aria-hidden="true">✓</span>}</button>}
function CityField({name,title,icon,value,chosen,other,areas,open,onOpen,onChange,onSelect,disabled,placeholder}){
  const [filter,setFilter]=useState(false);
  const matches=areas.filter(a=>String(a.id)!==String(other?.id)&&(!filter||normalizeCity(a.name).includes(normalizeCity(value))));
  const menuRef=useRef(null);
  return <div className="ti-field" data-ti-menu={name} onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))onOpen(false)}}>
    <label className="ti-label"><span>{title} <Required/></span><span className="ti-control"><Icon name={icon} className="ti-blue"/><input value={value} disabled={disabled} placeholder={placeholder} autoComplete="off" required aria-expanded={open} aria-label={title} onFocus={()=>{setFilter(false);onOpen(true)}} onClick={()=>{if(!open){setFilter(false);onOpen(true)}}} onChange={e=>{setFilter(true);onChange(e.target.value);onOpen(true)}} onKeyDown={e=>{if(e.key==='ArrowDown'&&open){e.preventDefault();menuRef.current?.querySelector('button')?.focus()}if(e.key==='Enter'&&open){e.preventDefault();if(matches.length===1){onSelect(matches[0]);onOpen(false)}}}}/></span></label>
    {open&&!disabled&&<div className="ti-menu" ref={menuRef}>{matches.length?matches.map(a=><MenuOption key={String(a.id)} selected={String(chosen?.id)===String(a.id)} onClick={()=>{onSelect(a);onOpen(false)}}>{a.name}</MenuOption>):<div className="ti-empty">شهری یافت نشد.</div>}</div>}
  </div>
}
function Calendar({clock,selected,onSelect}){return <div className="ti-calendar">{calendarMonths(clock).map(m=><div className="ti-month" key={`${m.year}-${m.month}`}><div className="ti-calendar-head">{MONTHS[m.month-1]} {digits(m.year)}</div><div className="ti-week">{WEEKDAYS.map(x=><span key={x}>{x}</span>)}</div><div className="ti-days">{Array.from({length:m.offset},(_,i)=><span key={`empty-${i}`}/>)}{m.days.map(d=><button type="button" key={d.day} disabled={!d.available} aria-label={`${digits(d.number)} ${MONTHS[m.month-1]} ${digits(m.year)}`} aria-pressed={selected===d.day} className={`ti-day${d.available?' available':''}${d.day===clock.day?' today':''}${selected===d.day?' selected':''}`} onClick={()=>onSelect(d.day)}>{digits(d.number)}</button>)}</div></div>)}</div>}
function Price({quote,error,loading}){return <section className="ti-price" aria-live="polite" aria-busy={loading}><div className="ti-price-title"><Icon name="wallet" className="ti-blue"/>مبلغ کرایه <span>(تومان)</span></div><div className="ti-price-values">{error?<div className="ti-request-error" role="alert">{error}</div>:quote?.kind==='single'?<div className="ti-single"><b className="ti-amount" dir="ltr">{formatNumber(quote.amount)}</b></div>:quote?.kind==='range'?<div className="ti-range"><div className="ti-price-side"><span>از</span><b className="ti-amount" dir="ltr">{formatNumber(quote.min)}</b></div><div className="ti-price-separator"/><div className="ti-price-side"><span>تا</span><b className="ti-amount" dir="ltr">{formatNumber(quote.max)}</b></div></div>:null}</div></section>}

// Real API requests only. Use <TariffInquiry />.
export default function TariffInquiry({areasUrl=TARIFF_CONFIG.areasUrl,quoteUrl=TARIFF_CONFIG.quoteUrl,nowProvider=Date.now}={}){
  const [areas,setAreas]=useState([]),[areasLoading,setAreasLoading]=useState(true),[areasError,setAreasError]=useState(''),[reload,setReload]=useState(0);
  const [origin,setOrigin]=useState(null),[destination,setDestination]=useState(null),[originText,setOriginText]=useState(''),[destinationText,setDestinationText]=useState('');
  const [clock,setClock]=useState(()=>readClock(nowProvider())),[day,setDay]=useState(null),[hour,setHour]=useState(null);
  const [weight,setWeight]=useState(''),[notice,setNotice]=useState(''),[menu,setMenu]=useState(null);
  const [quote,setQuote]=useState(null),[error,setError]=useState(''),[loading,setLoading]=useState(false);
  const root=useRef(null),request=useRef(null),generation=useRef(0);
  function invalidate(){generation.current++;request.current?.abort();request.current=null;setLoading(false);setQuote(null);setError('');}
  useEffect(()=>()=>{generation.current++;request.current?.abort()},[]);
  useEffect(()=>{
    const controller=new AbortController();let alive=true;
    invalidate();setAreas([]);setAreasLoading(true);setAreasError('');setOrigin(null);setDestination(null);setOriginText('');setDestinationText('');setMenu(null);
    fetchAreas({areasUrl,signal:controller.signal}).then(rows=>{if(alive)setAreas(rows)}).catch(e=>{if(alive&&!isCanceled(e))setAreasError(userError(e))}).finally(()=>{if(alive)setAreasLoading(false)});
    return ()=>{alive=false;controller.abort()};
  },[areasUrl,reload]);
  useEffect(()=>{invalidate()},[quoteUrl]);
  useEffect(()=>{
    const tick=()=>{const next=readClock(nowProvider());setClock(prev=>prev.day===next.day&&prev.earliestHour===next.earliestHour?prev:next)};
    tick();const id=setInterval(tick,1000);document.addEventListener('visibilitychange',tick);return()=>{clearInterval(id);document.removeEventListener('visibilitychange',tick)};
  },[nowProvider]);
  useEffect(()=>{
    if(day!==null&&!dateAllowed(day,clock)){invalidate();setDay(null);setHour(null);setMenu(null)}
    else if(hour!==null&&!availableHours(day,clock).includes(hour)){invalidate();setHour(null)}
  },[clock,day,hour]);
  useEffect(()=>{
    const outside=e=>{if(!root.current?.contains(e.target)||!e.target.closest?.('[data-ti-menu]'))setMenu(null)};
    const escape=e=>{if(e.key==='Escape')setMenu(null)};
    document.addEventListener('pointerdown',outside);document.addEventListener('keydown',escape);return()=>{document.removeEventListener('pointerdown',outside);document.removeEventListener('keydown',escape)};
  },[]);
  const input={sourceId:origin?.id,destinationId:destination?.id,day,hour,weight};
  const formError=validateQuote(input,clock), valid=!areasLoading&&!areasError&&!formError;
  const n=parseWeight(weight), badWeight=weight!==''?weightError(weight):'', hours=availableHours(day,clock);
  function openMenu(name,open){if(open)setMenu(name);else setMenu(prev=>prev===name?null:prev)}
  function changeCity(kind,text){invalidate();if(kind==='origin'){setOrigin(null);setOriginText(text);setDestination(null);setDestinationText('')}else{setDestination(null);setDestinationText(text)}}
  function chooseCity(kind,city){invalidate();if(kind==='origin'){setOrigin(city);setOriginText(city.name);if(String(destination?.id)===String(city.id)){setDestination(null);setDestinationText('')}}else{setDestination(city);setDestinationText(city.name)}}
  function swap(){invalidate();setOrigin(destination);setOriginText(destination?.name||'');setDestination(origin);setDestinationText(origin?.name||'');setMenu(null)}
  function chooseDay(value){const next=readClock(nowProvider());setClock(next);if(!dateAllowed(value,next))return;invalidate();setDay(value);setHour(null);setMenu(null)}
  function chooseHour(value){const next=readClock(nowProvider());setClock(next);if(!availableHours(day,next).includes(value))return;invalidate();setHour(value);setMenu(null)}
  function changeWeight(value){const next=constrainWeight(value,weight);invalidate();setWeight(next.value);setNotice(next.notice)}
  function stepWeight(step){const value=Number.isFinite(n)?n:0;invalidate();setWeight(formatNumber(Math.min(MAX_WEIGHT,Math.max(MIN_WEIGHT,value+step))));setNotice('')}
  async function submit(e){
    e.preventDefault();if(request.current||areasLoading||areasError)return;
    const fresh=readClock(nowProvider());setClock(fresh);const invalid=validateQuote(input,fresh);
    if(invalid){setQuote(null);setError(invalid);if(weightError(weight))setNotice(weightError(weight));return}
    invalidate();setMenu(null);setNotice('');const controller=new AbortController();const id=++generation.current;request.current=controller;setLoading(true);
    try{const payload=buildRequest(input,fresh);const answer=await requestQuote(payload,{quoteUrl,signal:controller.signal});if(id===generation.current&&!controller.signal.aborted){const latest=readClock(nowProvider());setClock(latest);if(validateQuote(input,latest)){setError('زمان بارگیری تغییر کرده است. دوباره انتخاب کنید.')}else setQuote(answer)}}catch(e){if(id===generation.current&&!isCanceled(e))setError(userError(e))}finally{if(id===generation.current){request.current=null;setLoading(false)}}
  }
  return <div className="ti-shell" dir="rtl"><style>{TARIFF_STYLES}</style><section ref={root} className="ti-card"><header className="ti-header"><div className="ti-hero"><Icon name="truck"/></div><h2>استعلام کرایه حمل</h2></header>
    <form className="ti-form" onSubmit={submit} noValidate>
      <div className="ti-route"><CityField name="origin" title="مبدأ" icon="origin" value={originText} chosen={origin} other={destination} areas={areas} open={menu==='origin'} onOpen={x=>openMenu('origin',x)} onChange={v=>changeCity('origin',v)} onSelect={v=>chooseCity('origin',v)} disabled={areasLoading||!!areasError} placeholder={areasLoading?'در حال دریافت شهرها...':'انتخاب شهر مبدأ'}/><button type="button" className="ti-swap" aria-label="جابه‌جایی مبدأ و مقصد" title="جابه‌جایی مبدأ و مقصد" disabled={!origin||!destination} onClick={swap}><Icon name="swap"/></button><CityField name="destination" title="مقصد" icon="pin" value={destinationText} chosen={destination} other={origin} areas={areas} open={menu==='destination'} onOpen={x=>openMenu('destination',x)} onChange={v=>changeCity('destination',v)} onSelect={v=>chooseCity('destination',v)} disabled={!origin||areasLoading||!!areasError} placeholder={!origin?'ابتدا مبدأ را انتخاب کنید':'انتخاب شهر مقصد'}/>{areasError&&<div className="ti-areas-error" role="alert">{areasError} <button type="button" onClick={()=>setReload(x=>x+1)}>تلاش مجدد</button></div>}</div>
      <div className="ti-triple">
        <div className="ti-field" data-ti-menu="date"><div className="ti-label">تاریخ بارگیری <Required/></div><button type="button" aria-label="تاریخ بارگیری" aria-expanded={menu==='date'} className={`ti-control ti-trigger${menu==='date'?' active':''}`} onClick={()=>{setClock(readClock(nowProvider()));openMenu('date',menu!=='date')}}><Icon name="calendar" className="ti-blue"/><span className={`ti-trigger-value${day===null?' placeholder':''}`}>{day===null?'انتخاب تاریخ':formatDate(day)}</span><Icon name="chevron" className="ti-chevron"/></button>{menu==='date'&&<Calendar clock={clock} selected={day} onSelect={chooseDay}/>}</div>
        <div className="ti-field" data-ti-menu="time"><div className="ti-label">ساعت بارگیری <Required/></div><button type="button" aria-label="ساعت بارگیری" aria-expanded={menu==='time'} className={`ti-control ti-trigger${menu==='time'?' active':''}`} disabled={day===null} onClick={()=>{setClock(readClock(nowProvider()));openMenu('time',menu!=='time')}}><Icon name="clock"/><span className={`ti-trigger-value${hour===null?' placeholder':''}`}>{hour!==null?digits(hourValue(hour)):day!==null&&!hours.length?'بدون ساعت مجاز':'انتخاب ساعت'}</span><Icon name="chevron" className="ti-chevron"/></button>{menu==='time'&&day!==null&&<div className="ti-menu">{hours.length?hours.map(h=><MenuOption key={h} selected={hour===h} onClick={()=>chooseHour(h)}>{digits(hourValue(h))}</MenuOption>):<div className="ti-empty">برای این روز ساعت مجاز وجود ندارد.</div>}</div>}</div>
        <div className="ti-field"><label className="ti-label"><span>وزن تقریبی <Required/></span><span className={`ti-control ti-weight${badWeight?' invalid':''}`}><Icon name="weight"/><input type="text" inputMode="numeric" autoComplete="off" aria-label="وزن تقریبی به کیلوگرم" aria-invalid={!!badWeight} placeholder="وزن بار" required value={weight} onChange={e=>changeWeight(e.target.value)} onBlur={()=>{if(!weightError(weight))setWeight(formatNumber(n))}} onKeyDown={e=>{if(e.key==='ArrowUp'||e.key==='ArrowDown'){e.preventDefault();if(e.key==='ArrowUp')stepWeight(WEIGHT_STEP);else if(Number.isFinite(n))stepWeight(-WEIGHT_STEP)}}}/><span className="ti-unit">کیلوگرم</span></span></label><div className="ti-stepper"><button type="button" aria-label="افزایش وزن" disabled={n>=MAX_WEIGHT} onClick={()=>stepWeight(WEIGHT_STEP)}>+</button><button type="button" aria-label="کاهش وزن" disabled={!Number.isFinite(n)||n<=MIN_WEIGHT} onClick={()=>stepWeight(-WEIGHT_STEP)}>−</button></div>{(badWeight||notice)&&<div className="ti-weight-error" role="status">{badWeight||notice}</div>}</div>
      </div>
      <button type="submit" className={`ti-submit${loading?' loading':''}`} disabled={!valid||loading} aria-busy={loading}>{loading?<span className="ti-spinner"/>:<Icon name="calculator"/>}{loading?'در حال محاسبه...':'محاسبه کرایه'}</button>
      <div className="ti-divider"/><Price quote={quote} error={error} loading={loading}/>
    </form></section></div>
}
