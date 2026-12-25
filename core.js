/* Independent date, solar, schedule and Qiblah helpers. No network. */
(function(root){
const names=['Fajr','Sunrise','Dhuhr','Asr','Maghrib','Isha'], prayerNames=names.filter(n=>n!=='Sunrise');
const rad=x=>x*Math.PI/180, deg=x=>x*180/Math.PI, pad=x=>String(x).padStart(2,'0'), norm=x=>(x%360+360)%360;
function parts(date,tz){return Object.fromEntries(new Intl.DateTimeFormat('en-US',{timeZone:tz,year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'}).formatToParts(date).filter(x=>x.type!=='literal').map(x=>[x.type,x.value]));}
function dateKey(date,tz){const p=parts(date,tz);return p.year+'-'+p.month+'-'+p.day;}
function shift(key,n){const d=new Date(key+'T12:00:00Z');d.setUTCDate(d.getUTCDate()+n);return d.toISOString().slice(0,10);}
function at(key,minutes,tz){const [y,m,d]=key.split('-').map(Number), target=Date.UTC(y,m-1,d,0,minutes);let guess=target;for(let i=0;i<4;i++){const p=parts(new Date(guess),tz);const local=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute,+p.second);guess+=target-local;}return guess;}
function tzValid(tz){try{parts(new Date(),tz);return true}catch{return false}}
function solar(key,lat,lon,tz,fajrAngle=18,ishaAngle=18,asr=2){
const dt=new Date(key+'T12:00:00Z'), y=dt.getUTCFullYear(), day=(dt-Date.UTC(y,0,1))/86400000+.5;
const g=2*Math.PI/((y%4===0&&y%100!==0)||y%400===0?366:365)*(day-1);
const eq=229.18*(.000075+.001868*Math.cos(g)-.032077*Math.sin(g)-.014615*Math.cos(2*g)-.040849*Math.sin(2*g));
const decl=.006918-.399912*Math.cos(g)+.070257*Math.sin(g)-.006758*Math.cos(2*g)+.000907*Math.sin(2*g)-.002697*Math.cos(3*g)+.00148*Math.sin(3*g);
const p=parts(new Date(at(key,720,tz)),tz), local=Date.UTC(+p.year,+p.month-1,+p.day,+p.hour,+p.minute), zone=(local-at(key,720,tz))/60000;
const noon=720-4*lon-eq+zone, phi=rad(lat);
function delta(alt){const v=(Math.sin(rad(alt))-Math.sin(phi)*Math.sin(decl))/(Math.cos(phi)*Math.cos(decl));return Math.abs(v)>1?NaN:4*deg(Math.acos(v));}
const shadowAlt=deg(Math.atan(1/(asr+Math.tan(Math.abs(phi-decl)))));
const nums=[noon-delta(-fajrAngle),noon-delta(-.833),noon+1,noon+delta(shadowAlt),noon+delta(-.833),noon+delta(-ishaAngle)].map(Math.round);
if(nums.some(n=>!Number.isFinite(n)||n<0||n>=1440)||nums.some((n,i)=>i&&n<=nums[i-1]))return null;
return Object.fromEntries(names.map((n,i)=>[n,nums[i]]));
}
function parseTime(t){t=String(t).trim();const m=t.match(/^(\d{1,2}):(\d{2})(?:\s*([ap])\.?m\.?)?$/i);if(!m)return NaN;let h=+m[1],min=+m[2];if(min>59||h>23||(m[3]&&(h<1||h>12)))return NaN;if(m[3])h=h%12+(m[3].toLowerCase()==='p'?12:0);return h*60+min;}
function clock24(n){return pad(Math.floor(n/60))+':'+pad(n%60)}
function validRow(row){return names.every((n,i)=>Number.isInteger(row[n])&&row[n]>=0&&row[n]<1440&&(!i||row[n]>row[names[i-1]]));}
function parseCSV(raw){let lines=raw.replace(/^\uFEFF/,'').trim().split(/\r?\n/).filter(l=>l.trim());const headers=lines.shift()?.split(',').map(s=>s.trim().toLowerCase());if(!headers||!['date',...names.map(n=>n.toLowerCase())].every(n=>headers.includes(n)))throw Error('CSV needs Date, Fajr, Sunrise, Dhuhr, Asr, Maghrib, Isha columns.');const out={};for(const [i,l] of lines.entries()){const c=l.split(',').map(s=>s.trim()),key=c[headers.indexOf('date')];if(!/^\d{4}-\d{2}-\d{2}$/.test(key)||isNaN(Date.parse(key+'T12:00:00Z'))||shift(key,0)!==key)throw Error('Invalid date on row '+(i+2));const row=Object.fromEntries(names.map(n=>[n,parseTime(c[headers.indexOf(n.toLowerCase())])]));if(!validRow(row))throw Error('Check prayer times on '+key+' (use 24-hour or AM/PM).');if(out[key])throw Error('Duplicate date '+key);out[key]=row;}if(!Object.keys(out).length)throw Error('No prayer dates found.');return out;}
function bearing(lat,lon){const p=rad(lat),k=rad(21.422487),dl=rad(39.826206-lon);return norm(deg(Math.atan2(Math.sin(dl),Math.cos(p)*Math.tan(k)-Math.sin(p)*Math.cos(dl))));}
function activeWindow(now,key,tz,get,ishaEnd){for(const d of [shift(key,-1),key]){const row=get(d);if(!row)continue;const next=get(shift(d,1));for(const n of prayerNames){const start=at(d,row[n],tz);let end;const idx=names.indexOf(n);if(n!=='Isha')end=at(d,row[names[idx+1]],tz);else if(next){const fajr=at(shift(d,1),next.Fajr,tz);end=ishaEnd==='midnight'?(at(d,row.Maghrib,tz)+fajr)/2:fajr;}if(end&&now>=start&&now<end)return {name:n,key:d,start,end,remaining:end-now,ratio:(end-now)/(end-start)};}}return null;}
function stateColor(ms,yellow,red){return ms<=red*60000?'red':ms<=yellow*60000?'yellow':'turquoise'}
function duration(ms){let s=Math.max(0,Math.ceil(ms/1000));return pad(Math.floor(s/3600))+':'+pad(Math.floor(s/60)%60)+':'+pad(s%60)}
// Ramadan countdown compares calendar dates (not elapsed 24-hour periods).
function validDateKey(key){if(typeof key!=='string'||!/^\d{4}-\d{2}-\d{2}$/.test(key))return false;const d=new Date(key+'T12:00:00Z');return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===key;}
function ramadanState(today,start,days=29){
 if(!validDateKey(today)||!validDateKey(start)||![29,30].includes(Number(days)))return null;
 const delta=Math.round((Date.parse(today+'T12:00:00Z')-Date.parse(start+'T12:00:00Z'))/86400000);
 if(delta<0)return {phase:'waiting',remaining:-delta};
 if(delta<Number(days))return {phase:'ramadan',day:delta+1};
 if(delta===Number(days))return {phase:'eid'};
 return {phase:'past'};
}
// A saved season stays authoritative through Eid. Future seasons are estimated locally.
const seasonCache=new Map();
function estimatedRamadan(today,notBefore){
 let fmt;
 try{fmt=new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura',{month:'numeric',day:'numeric',timeZone:'UTC'});if(fmt.resolvedOptions().calendar!=='islamic-umalqura')throw Error('Unsupported');}
 catch{fmt=new Intl.DateTimeFormat('en-US-u-ca-islamic-civil',{month:'numeric',day:'numeric',timeZone:'UTC'});}
 const md=key=>{const x=Object.fromEntries(fmt.formatToParts(new Date(key+'T12:00:00Z')).filter(p=>p.type==='month'||p.type==='day').map(p=>[p.type,Number(p.value)]));return x};
 const from=shift(today,-30)>notBefore?shift(today,-30):notBefore;
 for(let i=0;i<=390;i++){
  const start=shift(from,i),v=md(start);
  if(v.month!==9||v.day!==1)continue;
  const days=md(shift(start,29)).month===9?30:29;
  if(shift(start,days)<today)continue;
  return {start,days};
 }
 return null;
}
function ramadanSeason(today,start,days=29){
 const original=ramadanState(today,start,days);if(!original)return null;
 const id=[today,start,days].join('|');if(seasonCache.has(id))return seasonCache.get(id);
 let season={start,days:Number(days),estimated:false},r=original;
 if(original.phase==='past'){
  const next=estimatedRamadan(today,shift(start,Number(days)+1));
  if(!next)return null;
  season={...next,estimated:true};r=ramadanState(today,season.start,season.days);
 }
 const result={...season,...r,visible:r.phase!=='past'&&(r.phase!=='waiting'||r.remaining<=90)};
 if(seasonCache.size>31)seasonCache.clear();seasonCache.set(id,result);return result;
}
const api={validDateKey,ramadanState,ramadanSeason,names,prayerNames,parts,dateKey,shift,at,tzValid,solar,parseCSV,parseTime,validRow,bearing,activeWindow,stateColor,duration,clock24,pad,norm};if(typeof module!=='undefined')module.exports=api;else root.PTJ=api;
})(typeof window!=='undefined'?window:globalThis);
