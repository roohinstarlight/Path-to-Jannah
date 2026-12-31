'use strict';
const C=PTJ, $=s=>document.querySelector(s), main=$('#main'), deviceTZ=()=>Intl.DateTimeFormat().resolvedOptions().timeZone||'UTC';
const defaults={dua:'Ya Rab, make me among your most beloved.',message:'A beautiful moment awaits your Rooh.',closing:'One step closer to Jannah! ♡',yellow:30,red:15,hijri:0,showHijri:true,showRamadan:true,ramadanStart:'2027-02-08',ramadanDays:29,ramadanMessage:'Allahumma ballighna Ramadan. ♡',ishaEnd:'fajr',travel:false,lat:null,lon:null,label:'',timezone:deviceTZ(),travelLat:null,travelLon:null,asr:2,fajr:18,isha:18,adhan:true,adhanVolume:100,fajrVolume:100,reminderVolume:100,fadeAudio:false,deviceVolumeOnly:false,magneticDeclination:null,qiblahVibration:false,yellowSound:false,redSound:false,prayers:Object.fromEntries(C.prayerNames.map(n=>[n,true]))};
function read(k,f){try{return JSON.parse(localStorage.getItem('ptj:'+k))??f}catch{return f}}
let cfg={...defaults,...read('settings',{})}, schedules=read('schedule',{}), checks=read('checks',{}), tab='salah', previewMode="yellow", previewCompleted=false, heading=null, motionMode='', audioURL='', audioName='', armed=false, lastTick=Date.now(), draft=null, fileURL='', toastTimer, soundCtx, savedEvents=read('events',{}), notificationStatus='';
const audio=$('#adhan-player');
let mediaGain,mediaSource,playingProfile='general', audioState='Checking for saved recording…', audioError=false, audioOp=0, audioAction=0, audioBusy=false, stopRequested=false;
function audioStatus(message,error=false){audioState=message;audioError=error;refreshAudioUI()}
function refreshAudioUI(){
 const name=$('#audioStatus'),status=$('#playback-status'),arm=$('#armed-status');
 if(name)name.textContent=audioName||'No Adhan imported';
 if(status){status.textContent=audioState;status.classList.toggle('error',audioError)}
 if(arm)arm.textContent=armed?'Sound enabled for this session.':'Sound not enabled yet.';
 for(const id of ['play-audio','stop-audio','delete-audio','test-fajr']){const b=$('#'+id);if(b)b.disabled=!audioURL||audioBusy}
 const file=$('#audioFile');if(file)file.disabled=audioBusy;
}
function parkAudio(){const parking=$('#audio-parking');if(audio.parentNode!==parking)parking.appendChild(audio)}
function mediaError(){const e=audio.error;return ({1:'Playback was interrupted.',2:'The local recording could not be read.',3:'The recording could not be decoded. Try a standard MP3.',4:'This recording format is not supported by this browser.'})[e?.code]||'The recording could not be played.'}
function playbackError(e){return e?.name==='NotAllowedError'?'Playback blocked by the browser. Tap Play again with the app open.':e?.name==='NotSupportedError'?'The browser could not decode this recording. Try importing a standard MP3.':e?.name==='AbortError'?'Playback was interrupted. Tap Play again.':mediaError()}
function stopAudio(){audioAction++;stopRequested=true;audio.pause();try{audio.currentTime=0}catch{};audioStatus(audioURL?'Stopped. Tap Play to listen again.':'No recording available.')}
function resumeChime(){try{const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return Promise.resolve(false);soundCtx??=new AC();return Promise.resolve(soundCtx.resume()).then(()=>soundCtx.state==='running',()=>false)}catch{return Promise.resolve(false)}}
function volumeValue(value){return Math.max(0,Math.min(100,Number.isFinite(+value)?+value:100))/100}
function audioLevel(profile=playingProfile){return volumeValue(profile==='fajr'?cfg.fajrVolume:cfg.adhanVolume)}
function applyAdhanVolume(fade=false){
 const target=cfg.deviceVolumeOnly?1:audioLevel();
 if(mediaGain&&soundCtx){
  const t=soundCtx.currentTime,g=mediaGain.gain;g.cancelScheduledValues(t);
  g.setValueAtTime(fade&&target>0?0:target,t);
  if(fade&&target>0)g.linearRampToValueAtTime(target,t+1.5);
  audio.muted=false;try{audio.volume=1}catch{}
 }else{try{audio.volume=target}catch{};audio.muted=target===0}
}
function prepareAdhanGain(){
 if(cfg.deviceVolumeOnly)return Promise.resolve(false);
 try{
  const AC=window.AudioContext||window.webkitAudioContext;if(!AC)return Promise.resolve(false);
  soundCtx??=new AC();
  const pending=Promise.resolve(soundCtx.resume()).then(()=>soundCtx.state==='running',()=>false);
  if(!mediaSource){const gain=soundCtx.createGain();mediaSource=soundCtx.createMediaElementSource(audio);mediaSource.connect(gain);gain.connect(soundCtx.destination);mediaGain=gain}
  return pending;
 }catch{return Promise.resolve(false)}
}
async function playAdhan({restart=false,enableOnly=false,profile='general'}={}){
 if(!audioURL){audioStatus('Import your Adhan recording first.',true);return false}
 const op=++audioAction;stopRequested=false;
 const wasPlaying=!audio.paused;
 if(restart||audio.ended){try{audio.currentTime=0}catch{}}
 playingProfile=profile;
 const gainReady=prepareAdhanGain();
 applyAdhanVolume(!enableOnly&&cfg.fadeAudio&&(restart||!wasPlaying));
 audioStatus('Starting playback…');
 // Call play directly in the original click, before any asynchronous work.
 try{
  const pending=audio.play();await pending;const ready=await gainReady;
  if(op!==audioAction)return false;
  armed=true;
  if(enableOnly&&!wasPlaying){stopRequested=true;audio.pause();try{audio.currentTime=0}catch{};audioStatus('Sound enabled. Tap Play to hear the recording.')}
  else audioStatus(mediaGain&&!ready?'Playback started but audio processing may be suspended. If silent, enable device-volume compatibility and try again.':'Playing your Adhan.');
  return true;
 }catch(e){if(op===audioAction){audioStatus(playbackError(e),true);toast(audioState)}return false}
}
audio.addEventListener('loadedmetadata',()=>{if(audioURL&&audio.paused&&!stopRequested)audioStatus('Recording loaded'+(Number.isFinite(audio.duration)?' · '+Math.round(audio.duration)+' sec':'')+'. Ready to play.')});
audio.addEventListener('play',()=>{if(!mediaSource){applyAdhanVolume(false)}});
audio.addEventListener('playing',()=>{if(!audio.paused){armed=true;audioStatus('Playing your Adhan.')}});
audio.addEventListener('pause',()=>{if(audioURL&&!stopRequested&&!audio.ended&&!audio.error)audioStatus('Paused. Tap Play to resume.')});
audio.addEventListener('ended',()=>audioStatus('Playback finished.'));
audio.addEventListener('error',()=>{if(audioURL&&audio.error)audioStatus(mediaError(),true)});
audio.addEventListener('waiting',()=>{if(audioURL&&!audio.paused)audioStatus('Loading recording…')});
audio.addEventListener('stalled',()=>{if(audioURL&&!audio.paused)audioStatus('Playback stalled. Try Stop and Play again.',true)});

function save(k,v){try{localStorage.setItem('ptj:'+k,JSON.stringify(v));return true}catch{toast('Storage unavailable. Changes may not survive closing the app.');return false}}
function persist(){save('settings',cfg)}
function esc(v){return String(v??'').replace(/[&<>"']/g,x=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[x]))}
function toast(message){const t=$('#toast');t.textContent=message;t.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.hidden=true,4200)}
function tz(){return cfg.travel?deviceTZ():C.tzValid(cfg.timezone)?cfg.timezone:deviceTZ()}
function loc(){let lat=cfg.travel?cfg.travelLat:cfg.lat,lon=cfg.travel?cfg.travelLon:cfg.lon;return lat!==null&&lon!==null&&Number.isFinite(+lat)&&Number.isFinite(+lon)?{lat:+lat,lon:+lon}:null}
function schedule(key){if(!cfg.travel&&schedules[key])return schedules[key];const l=loc();return l?C.solar(key,l.lat,l.lon,tz(),+cfg.fajr,+cfg.isha,+cfg.asr):null}
function dateText(key){return new Intl.DateTimeFormat('en-US',{weekday:'short',month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(key+'T12:00:00Z'))}
function hijriText(key,now,row){let d=key;if(row&&now>=C.at(key,row.Maghrib,tz()))d=C.shift(d,1);d=C.shift(d,+cfg.hijri);try{return new Intl.DateTimeFormat('en-US-u-ca-islamic-umalqura',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))}catch{return new Intl.DateTimeFormat('en-US-u-ca-islamic',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'))}}
function displayTime(min){if(!Number.isFinite(min))return '—';return (Math.floor(min/60)%12||12)+':'+C.pad(min%60)+' '+(min<720?'AM':'PM')}
function complete(key,n){return !!checks[key]?.[n]}
function togglePrayer(key,n){checks[key]??={};checks[key][n]=!checks[key][n];const today=C.dateKey(new Date(),tz());for(const k of Object.keys(checks))if(k!==today&&k!==C.shift(today,-1))delete checks[k];save('checks',checks);renderSalah()}
const icon=(name)=>{const moon='<path d="M23 5a13 13 0 1 0 12 18A11 11 0 0 1 23 5Z" fill="currentColor" stroke="none"/>';const rays='<path d="M20 3v5m0 24v5M3 20h5m24 0h5M8 8l4 4m16 16 4 4M32 8l-4 4M12 28l-4 4" />';const sun='<circle cx="20" cy="20" r="8" fill="currentColor"/>'+rays;const sunrise='<path d="M3 30h34M9 27a11 11 0 0 1 22 0M20 4v6M5 14l5 5M35 14l-5 5" />';return '<svg class="prayer-svg" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linecap="round" aria-hidden="true">'+(name==='Isha'?moon:['Fajr','Sunrise','Maghrib'].includes(name)?sunrise:sun)+'</svg>'};
function header(key,now,row){return '<header class="hero"><svg class="arch" viewBox="0 0 300 155" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="archfade" x2="0" y2="1"><stop offset="0" stop-color="#ffe4a3"/><stop offset=".67" stop-color="#e1c28b"/><stop offset="1" stop-color="#e1c28b" stop-opacity="0"/></linearGradient></defs><path d="M4 154V84Q4 46 55 46H110Q114 24 150 5Q186 24 190 46H245Q296 46 296 84V154" fill="#10192c" fill-opacity=".94" stroke="url(#archfade)" stroke-width="3"/><path d="M154 25a14 14 0 1 0 13 20 12 12 0 0 1-13-20" fill="#f5d58b"/></svg><h1>Path to Jannah</h1><p class="dua">'+esc(cfg.dua)+'</p><div class="ornament" aria-hidden="true">✥</div><div class="dates"><span>'+esc(dateText(key))+'</span>'+(cfg.showHijri?'<span>'+esc(hijriText(key,now,row))+'</span>':'')+'</div></header>'}
function companion(){return '<div class="companion"><img class="rooh" src="data:image/webp;base64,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" alt="Rooh, our maroon-hijab companion"><div class="bubble"><svg viewBox="0 0 260 150" preserveAspectRatio="none" aria-hidden="true"><g fill="#e5c6c7" stroke="#e1c28b" stroke-width="3.5"><circle cx="-10" cy="119" r="5"/><circle cx="1" cy="107" r="8"/><path d="M31 32C43 13 70 11 86 22C104 3 139 3 156 21C176 9 205 15 214 31C247 28 262 48 256 69C265 94 249 112 227 116C216 136 189 143 167 132C147 149 118 149 100 136C79 146 51 136 47 122C18 122 6 100 15 83C-4 67 4 38 31 32Z"/></g></svg><div class="bubble-copy">'+esc(cfg.message)+'<em>'+esc(cfg.closing).replace(/\s+♡/g,'&nbsp;♡')+'</em></div></div></div>'}
function currentRamadan(settings=cfg,key=C.dateKey(new Date(),tz())){
 return C.ramadanSeason(key,settings.ramadanStart,settings.ramadanDays);
}
function ramadanCard(key,settings=cfg,now=Date.now(),row=null){
 if(!settings.showRamadan)return '';
 const r=currentRamadan(settings,key);
 if(!r||!r.visible)return '';
 const date=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'}).format(new Date(r.start+'T12:00:00Z'));
 // Night 21 starts at sunset on fasting day 20; absent a Maghrib time, begin on day 21.
 const blessed=r.phase==='ramadan'&&(r.day>=21||(r.day===20&&Number.isFinite(row?.Maghrib)&&now>=C.at(key,row.Maghrib,tz())));
 const heading=r.phase==='waiting'?'Awaiting Ramadan':r.phase==='ramadan'?(blessed?'The Blessed Nights':'Ramadan Mubarak'):'Eid Mubarak';
 const count=r.phase==='waiting'?String(r.remaining):r.phase==='ramadan'?String(r.day):'';
 const desc=r.phase==='waiting'?(r.remaining===1?'day until Ramadan':'days until Ramadan'):r.phase==='ramadan'?'of '+r.days+' days · Ramadan':'';
 const message=r.phase==='waiting'?settings.ramadanMessage:r.phase==='ramadan'?(blessed?'May Allah grant us the blessings of Laylat al-Qadr.':'May Allah accept our fasting, prayers and du’as.'):'May Allah accept our worship and bless our Eid.';
 const note=r.phase==='waiting'?(r.estimated?'Estimated first fast · ':'First fasting day · ')+date:'';
 return '<section class="ramadan-card" data-phase="'+r.phase+'" aria-label="Ramadan countdown"><span class="ramadan-floral ramadan-floral-left" aria-hidden="true"><i></i><b></b><em></em></span><span class="ramadan-floral ramadan-floral-right" aria-hidden="true"><i></i><b></b><em></em></span><div class="ramadan-top"><span class="ramadan-moon" aria-hidden="true"></span><h2>'+heading+'</h2><span class="ramadan-star" aria-hidden="true">✧</span></div>'+(count?'<div class="ramadan-count"><strong>'+count+'</strong><span>'+desc+'</span></div>':'')+(message?'<p class="ramadan-dua">'+esc(message)+'</p>':'')+(note?'<p class="ramadan-note">'+esc(note)+'</p>':'')+'</section>';
}
function renderSalah(){
const now=Date.now(),key=C.dateKey(new Date(now),tz()),row=schedule(key),active=C.activeWindow(now,key,tz(),schedule,cfg.ishaEnd);
const shown=active&&active.key!==key&&active.name==='Isha'?schedule(active.key):null;
let html=header(key,now,row)+ramadanCard(key,cfg,now,row)+'<section class="prayers" aria-label="Prayer times">';
for(const n of C.names){const k=shown&&n==='Isha'?active.key:key,r=shown&&n==='Isha'?shown:row,checked=complete(k,n),isActive=active?.name===n&&!checked,stage=isActive?C.stateColor(active.remaining,cfg.yellow,cfg.red):'',color=stage==='red'?'#FF777D':stage==='yellow'?'#FFD166':'#61DCD1';
html+='<article class="prayer '+(isActive?'active ':'')+(n==='Sunrise'?'sunrise':'')+'" data-prayer="'+n+'" style="--status:'+color+'"><div class="prayer-row">'+icon(n)+'<span class="prayer-name">'+n+(shown&&n==='Isha'?'<small style="display:block;font:11px system-ui;color:#b4bfce">Yesterday</small>':'')+'</span><span class="prayer-time">'+displayTime(r?.[n])+'</span>'+(n==='Sunrise'?'<span class="check-space"></span>':'<button class="check '+(checked?'done':'')+'" data-check="'+n+'" data-date="'+k+'" aria-label="Mark '+n+(checked?' not completed':' completed')+'" aria-pressed="'+checked+'">'+(checked?'✓':'')+'</button>')+'</div>';
if(isActive)html+='<div class="countdown"><div class="countline"><span>Time remaining</span><strong id="remaining">'+C.duration(active.remaining)+'</strong></div><div class="progress"><i id="bar" style="width:'+Math.max(0,Math.min(100,active.ratio*100))+'%"></i></div></div>'+(stage!=='turquoise'?companion():'');
html+='</article>'}
html+='</section>';
main.innerHTML=html;main.querySelectorAll('[data-check]').forEach(b=>b.onclick=()=>togglePrayer(b.dataset.date,b.dataset.check));main.querySelectorAll('[data-goto]').forEach(b=>b.onclick=()=>go(b.dataset.goto));
main.dataset.signature=[key,active?.key,active?.name,active?C.stateColor(active.remaining,cfg.yellow,cfg.red):'',row?JSON.stringify(row):'',cfg.showHijri?hijriText(key,now,row):'',cfg.showRamadan&&row&&now>=C.at(key,row.Maghrib,tz())?'after-sunset':''].join('|');
}
function settingPanel(title,body,open=false){return '<details class="panel" '+(open?'open':'')+'><summary>'+title+'</summary>'+body+'</details>'}
const field=(name,label,type='text',value=cfg[name],extra='')=>'<label for="'+name+'">'+label+'</label><input id="'+name+'" type="'+type+'" value="'+esc(value??'')+'" '+extra+'>';
const textArea=(name,label)=>'<label for="'+name+'">'+label+'</label><textarea id="'+name+'" rows="2" maxlength="100">'+esc(cfg[name])+'</textarea>';
const toggle=(name,label)=>'<label class="toggle">'+label+'<input type="checkbox" id="'+name+'" '+(cfg[name]?'checked':'')+'></label>';
function options(values,selected){return values.map(([v,l])=>'<option value="'+esc(v)+'" '+(String(v)===String(selected)?'selected':'')+'>'+esc(l)+'</option>').join('')}
const select=(name,label,vals)=>'<label for="'+name+'">'+label+'</label><select id="'+name+'">'+options(vals,cfg[name])+'</select>';
function volumeSlider(id,label){return '<div class="volume-row"><label for="'+id+'">'+label+'</label><output id="'+id+'-value" for="'+id+'">'+Math.round(volumeValue(cfg[id])*100)+'%</output></div><input class="volume-slider" type="range" id="'+id+'" min="0" max="100" step="5" value="'+Math.round(volumeValue(cfg[id])*100)+'">'}
function renderSettings(){parkAudio();main.innerHTML='<h1 class="page-title">Settings</h1><div class="settings">'+
settingPanel('Personal Prayers & Messages',textArea('dua','App title du’a')+textArea('message','Salah companion message')+textArea('closing','Closing message')+'<button id="save-messages" class="primary full">Save changes</button>')+
settingPanel('Reminder timing',field('yellow','Yellow warning (minutes)','number',cfg.yellow,'min="2" max="180" step="1"')+field('red','Red warning (minutes)','number',cfg.red,'min="1" max="179" step="1"')+select('ishaEnd','Isha countdown ends',[['fajr','Next Fajr'],['midnight','Middle of night (Maghrib to Fajr)']])+'<p>Choose your Isha reminder deadline according to your practice. A countdown is a reminder, not a religious ruling.</p><button id="save-timing" class="primary full">Save timing</button>')+
settingPanel('Companion preview','<p>Try a sample Asr reminder. This does not change your prayer records or play audio.</p><div class="preview-controls"><button id="preview-turquoise">Turquoise</button><button id="preview-yellow">Yellow</button><button id="preview-red">Red</button></div><div id="preview-sample" class="preview-sample"></div>')+
settingPanel('Adhan & prayer reminders','<p>Audio stays on this device. Import your own Adhan recording.</p><label for="audioFile">Import private Adhan</label><input type="file" id="audioFile" accept="audio/*,.mp3,.m4a,.wav"><p id="audioStatus" class="local-status">'+esc(audioName||'No Adhan imported')+'</p><div id="audio-mount"></div><p id="playback-status" class="local-status" role="status" aria-live="polite"></p><div class="audio-controls"><button id="play-audio">Play</button><button id="stop-audio">Stop</button><button id="delete-audio">Remove</button></div>'+ '<div class="volume-controls">'+volumeSlider('adhanVolume','Adhan volume')+volumeSlider('fajrVolume','Fajr volume')+volumeSlider('reminderVolume','Reminder volume')+toggle('fadeAudio','Gentle audio fade-in')+'<div class="audio-tests"><button id="test-fajr">Test Fajr</button><button id="test-reminder">Test reminder</button></div>'+toggle('deviceVolumeOnly','Use device volume only (compatibility)')+'<p>If the recording is silent or sliders do not respond on iPhone, enable compatibility mode and reopen the app. Use the iPhone volume buttons. Fade-in applies when audio gain is supported.</p></div>'+toggle('adhan','Play Adhan at prayer start')+C.prayerNames.map(n=>'<label class="toggle">'+n+'<input type="checkbox" data-adhan="'+n+'" '+(cfg.prayers[n]?'checked':'')+'></label>').join('')+toggle('yellowSound','Gentle chime at yellow warning')+toggle('redSound','Gentle chime at red warning')+'<button class="primary full" id="arm-audio">Enable sound for this session</button><p id="armed-status">'+(armed?'Sound enabled for this session.':'Sound not enabled yet.')+'</p><p>Works while the app is open and active. iPhone may pause playback in the background or when locked. No locked-screen alerts are scheduled by this offline web app.</p>')+
settingPanel('Prayer timetable','<p>Set up prayer times here using your mosque timetable, or use Location & travel for calculated times.</p><p>'+Object.keys(schedules).length+' dates imported. Import a CSV, or open a photo/PDF and enter its prayer start times in the review grid. Iqamah and Ishraq are not used.</p><label for="csvFile">Import timetable CSV</label><input id="csvFile" type="file" accept=".csv,text/csv"><label for="month">Month to enter or edit</label><input id="month" type="month" value="'+C.dateKey(new Date(),tz()).slice(0,7)+'"><label for="timetableFile">Open timetable photo or PDF locally</label><input id="timetableFile" type="file" accept="image/*,application/pdf"><div id="filePreview"></div><button id="edit-month">Open review grid</button><div id="draft"></div><button id="clear-schedule" class="subtle">Remove imported schedules</button><p>Photo/PDF import is manual review; automatic OCR is not bundled. CSV import is automatic.</p>')+
settingPanel('Location & travel',toggle('travel','Travel mode (use calculated times)')+'<p>Home: uses your imported timetable where available, otherwise calculated times. Travel ignores imported schedules. Coordinates are only stored locally.</p>'+field('label','Home location name','text')+field('lat','Home latitude','number',cfg.lat,'step="any" min="-90" max="90"')+field('lon','Home longitude','number',cfg.lon,'step="any" min="-180" max="180"')+field('timezone','Home time zone (IANA)','text')+'<button id="geo-home">Use current location for home</button>'+field('travelLat','Travel latitude','number',cfg.travelLat,'step="any" min="-90" max="90"')+field('travelLon','Travel longitude','number',cfg.travelLon,'step="any" min="-180" max="180"')+'<button id="geo-travel">Use current travel location</button>'+select('asr','Asr calculation',[['2','Hanafi'],['1','Standard']])+field('fajr','Fajr angle (degrees)','number',cfg.fajr,'min="10" max="25" step=".5"')+field('isha','Isha angle (degrees)','number',cfg.isha,'min="10" max="25" step=".5"')+'<button id="save-location" class="primary full">Save location & calculation</button><p>Calculated times are estimates; high-latitude times may be unavailable. Your mosque schedule takes precedence at home.</p>',!loc()&&!Object.keys(schedules).length)+
settingPanel('Ramadan countdown',toggle('showRamadan','Show on Salah screen')+field('ramadanStart','First fasting day','date',currentRamadan()?.start||(C.validDateKey(cfg.ramadanStart)?cfg.ramadanStart:defaults.ramadanStart))+'<label for="ramadanDays">Length of Ramadan</label><select id="ramadanDays">'+options([[29,'29 days'],[30,'30 days']],currentRamadan()?.days||cfg.ramadanDays)+'</select>'+textArea('ramadanMessage','Countdown message')+'<p>Default: February 8, 2027, as announced by the Fiqh Council of North America. Adjust the first fasting day and month length according to your mosque. The card returns 90 days before Ramadan, changes through the month and Eid, then hides. Future dates are estimated using the device’s Islamic calendar until you save a date.</p><button id="save-ramadan" class="primary full">Save Ramadan settings</button><div id="ramadan-preview" class="ramadan-preview"></div>')+
settingPanel('Islamic calendar',toggle('showHijri','Display Hijri date')+select('hijri','Hijri date adjustment',[[-2,'−2 days'],[-1,'−1 day'],[0,'Automatic'],[1,'+1 day'],[2,'+2 days']])+'<p>Uses the device’s Islamic calendar with sunset rollover when a schedule is available. Adjust for your local moon sighting.</p>')+
settingPanel('Privacy & offline','<p>Path to Jannah · Stage 1, Revision 14.1 · Midnight Blue</p><p>No login, server, ads, trackers or remote storage. Your location, prayer checkmarks, timetable, messages, du’a favorites, learning progress and audio stay on this device. GitHub hosts the public app code and artwork only. The browser controls storage and permissions; clearing website data can delete your settings. Use iPhone’s passcode and keep Safari updated.</p><p id="offline-status">Checking offline cache…</p><button id="reset" class="subtle full">Delete all local app data</button>')+'</div>';
$('#audio-mount').appendChild(audio);bindSettings();refreshAudioUI();
}
function renderCompanionPreview(){
const target=$('#preview-sample');if(!target)return;
const n=previewMode==='red'?Math.max(1,Math.floor(cfg.red/2)):previewMode==='yellow'?Math.max(cfg.red+1,Math.floor((cfg.red+cfg.yellow)/2)):cfg.yellow+12;
const color=previewMode==='red'?'#FF777D':previewMode==='yellow'?'#FFD166':'#61DCD1';
for(const mode of ['turquoise','yellow','red'])$('#preview-'+mode).setAttribute('aria-pressed',String(previewMode===mode));
target.innerHTML='<article class="prayer '+(!previewCompleted?'active':'')+'" style="--status:'+color+'"><div class="prayer-row">'+icon('Asr')+'<span class="prayer-name">Asr</span><span class="prayer-time">2:12 PM</span><button id="preview-check" class="check '+(previewCompleted?'done':'')+'" aria-label="Toggle sample prayer completion" aria-pressed="'+previewCompleted+'">'+(previewCompleted?'✓':'')+'</button></div>'+(!previewCompleted?'<div class="countdown"><div class="countline"><span>Time remaining</span><strong>'+C.duration(n*60000)+'</strong></div><div class="progress"><i style="width:'+(previewMode==='red'?12:previewMode==='yellow'?35:70)+'%"></i></div></div>'+(previewMode!=='turquoise'?companion():''):'')+'</article><p class="hint '+(previewCompleted?'preview-result':'')+'">'+(previewCompleted?'Sample marked complete. Tap the checkmark or select a warning to reset.':'Sample only · tap the checkmark to see Rooh disappear.')+'</p>';
$('#preview-check').onclick=()=>{previewCompleted=!previewCompleted;renderCompanionPreview()};
}
function bindSettings(){
 const previewRamadan=()=>{$('#ramadan-preview').innerHTML=ramadanCard(C.dateKey(new Date(),tz()),cfg,Date.now(),schedule(C.dateKey(new Date(),tz())))||'<p class="hint">The Ramadan card is hidden outside the 90-day countdown and Ramadan/Eid season, or when switched off.</p>'};
 $('#save-ramadan').onclick=()=>{
  const start=$('#ramadanStart').value,days=Number($('#ramadanDays').value);
  if(!C.validDateKey(start)||![29,30].includes(days)){toast('Choose a valid first fasting day and month length.');return}
  Object.assign(cfg,{showRamadan:$('#showRamadan').checked,ramadanStart:start,ramadanDays:days,ramadanMessage:$('#ramadanMessage').value.trim()});
  persist();previewRamadan();toast('Ramadan settings saved');
 };
 previewRamadan();

$('#save-messages').onclick=()=>{for(const k of ['dua','message','closing'])cfg[k]=$('#'+k).value.trim();persist();renderCompanionPreview();toast('Messages saved')};
$('#save-timing').onclick=()=>{const y=+$('#yellow').value,r=+$('#red').value;if(!Number.isInteger(y)||!Number.isInteger(r)||r<1||y>180||y<=r){toast('Choose a red warning smaller than yellow (1–180 minutes).');return}Object.assign(cfg,{yellow:y,red:r,ishaEnd:$('#ishaEnd').value});persist();renderCompanionPreview();toast('Timing saved')};
for(const mode of ['turquoise','yellow','red'])$('#preview-'+mode).onclick=()=>{previewMode=mode;previewCompleted=false;renderCompanionPreview()};renderCompanionPreview();
for(const k of ['adhan','yellowSound','redSound','travel','showHijri'])$('#'+k).onchange=e=>{cfg[k]=e.target.checked;persist();if(k==='travel')toast(cfg.travel?'Travel mode enabled':'Home mode enabled')};
$('#hijri').onchange=e=>{cfg.hijri=+e.target.value;persist()};
main.querySelectorAll('[data-adhan]').forEach(x=>x.onchange=()=>{cfg.prayers[x.dataset.adhan]=x.checked;persist()});
$('#audioFile').onchange=async e=>{
 const f=e.target.files[0];if(!f)return;
 if(!f.size||f.size>30*1024*1024){audioStatus('Choose a non-empty audio file under 30 MB.',true);return}
 if(!/\.(mp3|m4a|wav|aac|ogg|opus|flac|webm|mp4)$/i.test(f.name)&&!f.type.startsWith('audio/')){audioStatus('Choose an audio recording, preferably MP3.',true);return}
 ++audioOp;audioBusy=true;refreshAudioUI();audioStatus('Saving recording privately…');
 try{await dbPut('adhan',{blob:f,name:f.name});loadAudio(f,f.name);toast('Adhan saved privately. Tap Play to test.')}
 catch{audioStatus('Could not save the recording. Your previously saved audio was not replaced.',true)}
 finally{audioBusy=false;refreshAudioUI();e.target.value=''}
};
for(const id of ['adhanVolume','fajrVolume','reminderVolume']){
 const el=$('#'+id);el.disabled=cfg.deviceVolumeOnly&&id!=='reminderVolume';
 el.oninput=()=>{cfg[id]=+el.value;$('#'+id+'-value').textContent=el.value+'%';if(id!=='reminderVolume'&&!audio.paused)applyAdhanVolume();persist()};
}
$('#fadeAudio').disabled=cfg.deviceVolumeOnly;$('#fadeAudio').onchange=e=>{cfg.fadeAudio=e.target.checked;persist()};
$('#deviceVolumeOnly').onchange=e=>{cfg.deviceVolumeOnly=e.target.checked;persist();stopAudio();location.reload()};
$('#play-audio').onclick=()=>playAdhan({profile:'general'});
$('#test-fajr').onclick=()=>playAdhan({restart:true,profile:'fajr'});
$('#test-reminder').onclick=async()=>{if(await resumeChime()){armed=true;refreshAudioUI();chime();toast(cfg.reminderVolume===0?'Reminder volume is muted.':'Testing reminder sound')}else toast('Sound could not be enabled on this device')};
$('#stop-audio').onclick=stopAudio;
$('#delete-audio').onclick=async()=>{if(!confirm('Remove the stored Adhan?'))return;++audioOp;audioBusy=true;refreshAudioUI();try{await dbPut('adhan',null);loadAudio(null,'');toast('Recording removed')}catch{audioStatus('Could not remove the saved recording.',true)}finally{audioBusy=false;refreshAudioUI()}};
$('#arm-audio').onclick=async()=>{
 const attempt=audioURL?playAdhan({enableOnly:true}):Promise.resolve(false);
 const chimeAttempt=resumeChime();
 const [played,chimeReady]=await Promise.all([attempt,chimeAttempt]);
 if(played||chimeReady){armed=true;refreshAudioUI();toast(played?'Sound enabled while the app is active':'Chimes enabled; '+(audioURL?'tap Play to test your Adhan.':'import an Adhan recording to test.'))}
 else if(!audioURL)audioStatus('Import a recording or allow sound in your browser.',true)
};
$('#csvFile').onchange=async e=>{try{const f=e.target.files[0];if(!f)return;draft=C.parseCSV(await f.text());showDraft();toast('Review times before saving')}catch(err){toast(err.message)}};
$('#edit-month').onclick=()=>{const m=$('#month').value;if(!/^\d{4}-\d{2}$/.test(m)){toast('Choose a month');return}draft={};for(let d=m+'-01';d.startsWith(m);d=C.shift(d,1))draft[d]=schedules[d]?{...schedules[d]}:{};showDraft()};
$('#timetableFile').onchange=e=>{const f=e.target.files[0];if(!f)return;if(fileURL)URL.revokeObjectURL(fileURL);fileURL=URL.createObjectURL(f);$('#filePreview').replaceChildren();const el=document.createElement(f.type.startsWith('image/')?'img':'a');if(el.tagName==='IMG'){el.src=fileURL;el.className='preview-file';el.alt='Uploaded timetable'}else{el.href=fileURL;el.target='_blank';el.rel='noopener';el.textContent='Open local PDF for reference'}$('#filePreview').append(el);$('#edit-month').click()};
$('#clear-schedule').onclick=()=>{if(confirm('Remove all imported timetable dates?')){schedules={};save('schedule',schedules);renderSettings();toast('Timetable removed')}};
function saveLocation(){const temp={};for(const k of ['lat','lon','travelLat','travelLon']){const v=$('#'+k).value;temp[k]=v===''?null:Number(v);if(temp[k]!==null&&(!Number.isFinite(temp[k])||Math.abs(temp[k])>(k.toLowerCase().includes('lat')?90:180))){toast('Invalid coordinates');return false}}if((temp.lat===null)!==(temp.lon===null)||(temp.travelLat===null)!==(temp.travelLon===null)){toast('Please enter both latitude and longitude');return false}const zone=$('#timezone').value.trim();if(!C.tzValid(zone)){toast('Enter a valid time zone, e.g. America/Chicago');return false}const fa=+$('#fajr').value,ish=+$('#isha').value;if(fa<10||fa>25||ish<10||ish>25){toast('Angles must be 10–25 degrees');return false}Object.assign(cfg,temp,{label:$('#label').value.trim(),timezone:zone,asr:+$('#asr').value,fajr:fa,isha:ish});persist();toast('Location saved');return true}
$('#save-location').onclick=saveLocation;$('#geo-home').onclick=()=>geolocate(p=>{$('#lat').value=p.latitude.toFixed(5);$('#lon').value=p.longitude.toFixed(5);$('#timezone').value=deviceTZ();saveLocation()});$('#geo-travel').onclick=()=>geolocate(p=>{$('#travelLat').value=p.latitude.toFixed(5);$('#travelLon').value=p.longitude.toFixed(5);saveLocation()});
$('#reset').onclick=async()=>{if(confirm('Delete all app settings, timetable, checkmarks, du’a favorites, learning progress and audio on this device?')){for(const k of Object.keys(localStorage))if(k.startsWith('ptj:'))localStorage.removeItem(k);await dbPut('adhan',null);location.reload()}};
$('#offline-status').textContent=navigator.serviceWorker?.controller?'Offline app cache is active.':'Offline cache not active yet; open via HTTPS and reload once.';
}
function showDraft(){
const keys=Object.keys(draft).sort();$('#draft').innerHTML='<p>Review every row before saving. Use HH:MM (24-hour). Blank rows are skipped; partial rows must be completed.</p><div class="table-scroll"><table><thead><tr><th>Date</th>'+C.names.map(n=>'<th>'+n+'</th>').join('')+'</tr></thead><tbody>'+keys.map(k=>'<tr><td>'+k+'</td>'+C.names.map(n=>'<td><input aria-label="'+k+' '+n+'" data-day="'+k+'" data-time="'+n+'" type="time" value="'+(Number.isInteger(draft[k][n])?C.clock24(draft[k][n]):'')+'"></td>').join('')+'</tr>').join('')+'</tbody></table></div><button id="save-schedule" class="primary full">Save reviewed timetable</button>';
$('#save-schedule').onclick=()=>{const out={};for(const input of main.querySelectorAll('[data-day]')){out[input.dataset.day]??={};out[input.dataset.day][input.dataset.time]=input.value?C.parseTime(input.value):null}for(const [k,row] of Object.entries(out)){if(C.names.every(n=>row[n]===null)){delete out[k];continue}if(!C.validRow(row)){toast('Check the start times on '+k);return}}if(!Object.keys(out).length){toast('Enter at least one complete date');return}Object.assign(schedules,out);save('schedule',schedules);draft=null;renderSettings();toast(Object.keys(out).length+' timetable dates saved')};
}
function geolocate(cb){if(!navigator.geolocation){toast('Location unavailable. Enter coordinates manually.');return}navigator.geolocation.getCurrentPosition(p=>cb(p.coords),e=>toast('Location not available: '+e.message),{enableHighAccuracy:false,timeout:15000,maximumAge:300000})}
let compassListening=false,compassGeneration=0,compassTimer,compassState='Off',rawHeading=null,headingAccuracy=null,headingMagnetic=false,headingTilt=false,lastCompassAt=0,locationStatus='',locationDetail='',locationPhase='',locationGeneration=0,locationTimer,lastWebKitAt=0,nearSince=null,nearTimer,wasAligned=false;
const signedAngle=n=>((n%360+540)%360)-180;
const compassDirs=['N','NE','E','SE','S','SW','W','NW'];
function stopCompass(state='Off'){
 compassGeneration++;compassListening=false;clearTimeout(compassTimer);clearTimeout(nearTimer);window.removeEventListener('deviceorientation',onOrientation);window.removeEventListener('deviceorientationabsolute',onOrientation);
 heading=null;rawHeading=null;headingAccuracy=null;headingMagnetic=false;headingTilt=false;lastWebKitAt=0;nearSince=null;wasAligned=false;compassState=state;
}
// Local-only geolocation. Keep an explicit request, outcome and timestamp.
function qLocationKey(){return cfg.travel?'travelLocationFix':'homeLocationFix'}
function qLocationFix(){const f=cfg[qLocationKey()],l=loc();return f&&l&&f.lat===l.lat&&f.lon===l.lon&&Number.isFinite(f.at)?f:null}
function qLocationTime(f){return new Intl.DateTimeFormat(undefined,{month:'short',day:'numeric',hour:'numeric',minute:'2-digit'}).format(new Date(f.at))}
function qLocationDefault(){return loc()?(cfg.travel?'Travel location saved':'Home location saved'):'Not set'}
function refreshQLocation(){
 if(tab!=='qiblah'||!$('#qiblah-location'))return;
 const f=qLocationFix(),status=$('#q-location-status'),button=$('#qiblah-location'),feedback=$('#q-location-feedback');
 status.textContent=locationStatus||qLocationDefault();
 status.classList.toggle('q-ready',locationPhase==='success');
 button.disabled=locationPhase==='pending';button.textContent=locationPhase==='pending'?'Locating…':'Use current location';button.setAttribute('aria-busy',String(locationPhase==='pending'));
 feedback.textContent=locationDetail||(f?'Last updated '+qLocationTime(f)+(Number.isFinite(f.accuracy)?' · GPS accuracy ±'+Math.round(f.accuracy)+' m':''):'');
 feedback.hidden=!feedback.textContent;feedback.classList.toggle('q-location-error',locationPhase==='error');
}
function clearQLocationRequest(){
 locationGeneration++;clearTimeout(locationTimer);locationPhase='';locationStatus='';locationDetail='';
}
function requestQLocation(){
 if(locationPhase==='pending')return;
 const request=++locationGeneration,travel=!!cfg.travel;
 const valid=()=>request===locationGeneration&&tab==='qiblah'&&!!cfg.travel===travel&&locationPhase==='pending';
 const fail=(status,detail)=>{if(!valid())return;clearTimeout(locationTimer);locationPhase='error';locationStatus=status;locationDetail=detail+(loc()?' Saved location and bearing kept.':' Enter coordinates in Settings.');refreshQLocation()};
 locationPhase='pending';locationStatus='Locating…';locationDetail='Waiting for your phone to provide a fresh location.';refreshQLocation();
 if(!window.isSecureContext){fail('Secure connection required','Open the installed app or HTTPS site.');return}
 if(!navigator.geolocation){fail('Location unavailable','Location is not supported on this device.');return}
 // Some browsers leave device permission prompts pending beyond the API timeout.
 locationTimer=setTimeout(()=>fail('Location request timed out','Check Location Services and try again.'),18000);
 try{
 navigator.geolocation.getCurrentPosition(p=>{
  if(!valid())return;
  const {latitude:lat,longitude:lon,accuracy}=p.coords||{};
  if(!Number.isFinite(lat)||!Number.isFinite(lon)||Math.abs(lat)>90||Math.abs(lon)>180){fail('Location unavailable','No usable coordinates were returned.');return}
  clearTimeout(locationTimer);
  const prev=loc(),fix={lat,lon,at:Date.now(),accuracy:Number.isFinite(accuracy)?accuracy:null};
  if(travel){cfg.travelLat=lat;cfg.travelLon=lon}else{cfg.lat=lat;cfg.lon=lon;cfg.timezone=deviceTZ()}
  cfg[qLocationKey()]=fix;const saved=save('settings',cfg);
  locationPhase=saved?'success':'error';locationStatus=saved?(travel?'Travel location updated':'Home location updated'):'Location updated for this session';
  locationDetail='Updated '+qLocationTime(fix)+(Number.isFinite(fix.accuracy)?' · GPS accuracy ±'+Math.round(fix.accuracy)+' m':'')+' · Qiblah recalculated.'+(saved?'':' Could not save location to this device.');
  if(!prev||prev.lat!==lat||prev.lon!==lon){nearSince=null;clearTimeout(nearTimer);wasAligned=false}
  refreshQLocation();updateCompass();
 },e=>{const code=e?.code;
  if(code===1)fail('Location access denied','Enable Location Services and allow location access for this app, then try again.');
  else if(code===3)fail('Location request timed out','Move to an area with a clearer signal and try again.');
  else fail('Location unavailable','Check that Location Services is on and try again.');
 },{enableHighAccuracy:false,timeout:15000,maximumAge:0});
 }catch{fail('Location unavailable','Check your location permissions and try again.')}
}
function renderQiblah(){
 const l=loc(),b=l?C.bearing(l.lat,l.lon):null;
 let ticks='';for(let a=0;a<360;a+=5)ticks+='<line x1="160" y1="22" x2="160" y2="'+(a%30===0?36:28)+'" transform="rotate('+a+' 160 160)" stroke="#e1c28b" stroke-opacity="'+(a%30===0?1:.45)+'"/>';
 for(let i=0;i<4;i++){const a=i*Math.PI/2;ticks+='<text x="'+(160+106*Math.sin(a))+'" y="'+(165-106*Math.cos(a))+'" fill="#e1c28b" text-anchor="middle" font-size="16">'+compassDirs[i*2]+'</text>'}
 main.innerHTML='<h1 class="page-title">Qiblah</h1><div class="q-status"><div><span>Location</span><strong id="q-location-status" role="status" aria-live="polite">'+esc(locationStatus||(l?(cfg.travel?'Travel location saved':'Home location saved'):'Not set'))+'</strong></div><div><span>Compass</span><strong id="q-sensor-status">Off</strong><small id="q-accuracy" hidden></small></div></div><svg class="compass q-compass" viewBox="0 0 320 320" role="img" aria-label="Qiblah compass"><defs><radialGradient id="face"><stop stop-color="#23354a"/><stop offset="1" stop-color="#10192c"/></radialGradient></defs><circle cx="160" cy="160" r="150" fill="url(#face)" stroke="#e1c28b" stroke-width="2"/><circle cx="160" cy="160" r="140" fill="none" stroke="#8f7951"/><g id="dial">'+ticks+'</g><path id="q-marker" d="M151 5H169L160 17Z" fill="#e1c28b"/><circle cx="160" cy="160" r="82" fill="none" stroke="#8f7951" stroke-dasharray="2 6"/><g id="arrow"><path id="q-needle" d="M160 50L182 167L160 151L138 167Z" fill="#e1c28b"/><path d="M160 151L160 50L138 167Z" fill="white" opacity=".13"/></g><circle cx="160" cy="160" r="22" fill="#10192c" stroke="#e1c28b"/><path d="M146 151L160 143L174 151L160 159Z M146 151L160 159V175L146 167Z M160 159L174 151V167L160 175Z" fill="#080e17" stroke="#e1c28b"/><path d="M146 156L160 164L174 156" fill="none" stroke="#e1c28b" stroke-width="2"/></svg><div class="q-bearing"><div id="q-bearing-value">'+(b===null?'—':b.toFixed(1)+'° '+compassDirs[Math.round(b/45)%8])+'</div><span>Qiblah · from true north</span></div><div class="q-heading" id="q-heading">Current heading: —</div><div class="q-guidance" id="compass-status" role="status" aria-live="polite"></div><p class="center muted q-detail" id="q-detail"></p><div class="q-modes"><button id="enable-compass">Enable live compass</button><button id="fixed-compass">Manual direction</button></div><button class="full subtle" id="qiblah-location">Use current location</button><p id="q-location-feedback" class="q-location-feedback" role="status" aria-live="polite" hidden></p><details class="panel q-help"><summary>Compass accuracy & help</summary><p>Point the top of your phone toward the arrow, screen facing up. A slight tilt is fine. Move away from magnets and metal. If accuracy stays low, remove magnetic cases or accessories and slowly move the phone in a figure eight; verify against a true-north compass. The app cannot improve the hardware reading itself.</p><p>iPhone may report magnetic north. For true-north confirmation, enter your local magnetic declination (east positive, west negative). You can also use a calibrated compass set to true north and the Manual direction reference above. A turquoise magnetic estimate is not a verified true-north alignment.</p><label for="mag-declination">Magnetic declination (optional, degrees)</label><input id="mag-declination" type="number" step=".1" min="-180" max="180" value="'+esc(cfg.magneticDeclination??'')+'"><button id="save-declination">Save correction</button>'+(typeof navigator.vibrate==='function'?'<label class="toggle">Vibrate on confirmed alignment <input type="checkbox" id="q-vibrate" '+(cfg.qiblahVibration?'checked':'')+'></label>':'<p>Vibration is not available in this browser.</p>')+'</details>';
 $('#enable-compass').onclick=enableCompass;
 $('#fixed-compass').onclick=()=>{stopCompass();updateCompass()};
 $('#qiblah-location').onclick=requestQLocation;
 refreshQLocation();
 $('#save-declination').onclick=()=>{const v=$('#mag-declination').value;const n=Number(v);if(v!==''&&(!Number.isFinite(n)||Math.abs(n)>180)){toast('Enter a valid declination');return}cfg.magneticDeclination=v===''?null:n;persist();heading=null;rawHeading=null;nearSince=null;clearTimeout(nearTimer);wasAligned=false;updateCompass();toast('Compass correction saved')};
 const vibration=$('#q-vibrate');if(vibration)vibration.onchange=()=>{cfg.qiblahVibration=vibration.checked;persist()};
 updateCompass();
}
function updateCompass(){
 if(tab!=='qiblah'||!$('#arrow'))return;
 const l=loc(),b=l?C.bearing(l.lat,l.lon):null,live=compassListening&&heading!==null;
 const bearingValue=$('#q-bearing-value'),bearingText=b===null?'—':b.toFixed(1)+'° '+compassDirs[Math.round(b/45)%8];
 if(bearingValue&&bearingValue.textContent!==bearingText)bearingValue.textContent=bearingText;
 const corrected=!headingMagnetic||cfg.magneticDeclination!==null;
 const delta=live&&b!==null?signedAngle(b-heading):null;
 const distance=delta===null?null:Math.abs(delta);
 const accuracyOK=headingAccuracy===null||(headingAccuracy>=0&&headingAccuracy<=15);
 const near=distance!==null&&distance<=5&&rawHeading!==null&&Math.abs(signedAngle(b-rawHeading))<=5&&!headingTilt;
 // Require a short steady dwell; never confirm against an invalid or stale reading.
 if(near){if(nearSince===null){nearSince=Date.now();clearTimeout(nearTimer);nearTimer=setTimeout(updateCompass,320)}}else{nearSince=null;clearTimeout(nearTimer)};
 const settled=near&&Date.now()-nearSince>=300;
 const aligned=settled&&corrected&&accuracyOK,estimate=settled&&!aligned,highlight=aligned||estimate;
 if(aligned&&!wasAligned&&cfg.qiblahVibration&&typeof navigator.vibrate==='function'){try{navigator.vibrate(100)}catch{}}
 wasAligned=aligned;
 $('#dial').setAttribute('transform','rotate('+(live?-heading:0)+' 160 160)');
 $('#arrow').setAttribute('transform','rotate('+(highlight?0:delta??b??0)+' 160 160)');
 $('#arrow').setAttribute('opacity',b===null?'.25':headingTilt?'.65':'1');
 $('#q-needle').setAttribute('fill',highlight?'#61dcd1':'#e1c28b');$('#q-marker').setAttribute('fill',highlight?'#61dcd1':'#e1c28b');
 $('#q-sensor-status').textContent=compassState;const qa=$('#q-accuracy');qa.textContent=live&&Number.isFinite(headingAccuracy)?'Sensor accuracy ±'+Math.round(headingAccuracy)+'°': '';qa.hidden=!qa.textContent;$('#q-sensor-status').classList.toggle('q-ready',live&&accuracyOK&&!headingTilt);
 const current=$('#q-heading');
 current.textContent=live?'Current heading: '+Math.round(heading)%360+'° '+compassDirs[Math.round(heading/45)%8]+' · '+(corrected?'true north':'magnetic north'):compassListening?'Waiting for current heading…':'Phone sensors off · static reference';
 const status=$('#compass-status'),detail=$('#q-detail');status.classList.toggle('q-aligned',highlight);
 let guidance,help;
 const turn=distance===null?'':distance<=5?'Hold steady':'Turn '+(delta>0?'right':'left')+' '+Math.max(1,Math.round(distance))+'°';
 if(b===null){guidance='Set your location first';help='Use current location or enter coordinates in Settings.'}
 else if(!live){guidance=compassListening?'Waiting for compass':'Manual direction';help=compassListening?'Hold your phone screen-up while waiting for a usable heading.':'Open your Compass app with true north enabled. Turn until it reads '+Math.round(b)%360+'° '+compassDirs[Math.round(b/45)%8]+'. This reference dial stays still.'}
 else if(headingTilt){guidance=turn||'Hold steady';help='Lower your phone slightly, screen facing up. Alignment is paused until level enough.'}
 else if(aligned){guidance='Facing Qiblah';help='Approximately aligned within 5° of the calculated bearing; sensor accuracy may vary.'}
 else if(estimate){guidance='Near Qiblah · estimate';help=(!accuracyOK?'Low sensor accuracy. Approximate direction only; check with a calibrated compass.':'Magnetic heading only. Add local correction in Compass accuracy & help to confirm true north.')+(!accuracyOK&&!corrected?' Magnetic north may differ from true north.':'')}
 else if(!accuracyOK){guidance=turn||'Compass needs calibration';help='Low sensor accuracy. Move away from metal or magnets; verify using Manual direction.'}
 else{guidance=turn;help=(distance<=5?'Hold the phone steady for confirmation.':'Point the top of your phone toward the arrow and turn slowly.')+(corrected?'':' Magnetic estimate; true north may differ.')}
 if(status.textContent!==guidance)status.textContent=guidance;
 if(detail.textContent!==help)detail.textContent=help;
 $('#enable-compass').textContent=compassListening?'Live compass':'Enable live compass';$('#enable-compass').classList.toggle('primary',compassListening);$('#enable-compass').setAttribute('aria-pressed',String(compassListening));
 $('#fixed-compass').classList.toggle('primary',!compassListening);$('#fixed-compass').setAttribute('aria-pressed',String(!compassListening));
}
async function enableCompass(){
 if(!loc()){toast('Use current location or enter coordinates in Settings first.');return}
 stopCompass('Requesting permission…');const request=compassGeneration;updateCompass();
 try{
  if(typeof DeviceOrientationEvent==='undefined'){stopCompass('Sensor unavailable');updateCompass();return}
  if(typeof DeviceOrientationEvent.requestPermission==='function'){
   const result=await DeviceOrientationEvent.requestPermission(true);
   if(request!==compassGeneration||tab!=='qiblah')return;
   if(result!=='granted'){stopCompass('Permission denied');updateCompass();return}
  }
  if(request!==compassGeneration||tab!=='qiblah')return;
  compassListening=true;compassState='Waiting for sensor';lastCompassAt=Date.now();
  window.addEventListener('deviceorientation',onOrientation);window.addEventListener('deviceorientationabsolute',onOrientation);
  compassTimer=setTimeout(compassTimeout,6000);updateCompass();
 }catch{if(request===compassGeneration){stopCompass('Permission or sensor error');updateCompass()}}
}
function compassTimeout(){
 if(!compassListening)return;
 if(Date.now()-lastCompassAt>=5500){stopCompass('No usable sensor signal');updateCompass();return}
 compassTimer=setTimeout(compassTimeout,6000);
}
function onOrientation(e){
 if(tab!=='qiblah'||!loc()||!compassListening)return;
 let h=null,mag=false,accuracy=null;
 const now=Date.now(),webkit=Number.isFinite(e.webkitCompassHeading);
 if(webkit){
  lastWebKitAt=now;
  if(e.webkitCompassHeading<0){heading=null;rawHeading=null;nearSince=null;wasAligned=false;compassState='Calibration needed';updateCompass();return}
  mag=true;h=e.webkitCompassHeading;accuracy=Number.isFinite(e.webkitCompassAccuracy)?e.webkitCompassAccuracy:null;
 }else if(now-lastWebKitAt>2000&&(e.absolute||e.type==='deviceorientationabsolute')&&Number.isFinite(e.alpha)){h=C.norm(360-e.alpha)}
 if(h===null)return;
 // Missing/undefined screen orientation and Euler values are not evidence of tilt.
 // Accept a comfortable screen-up angle; continue turn guidance even when steep.
 const beta=Number.isFinite(e.beta)?Math.abs(signedAngle(e.beta)):0;
 const gamma=Number.isFinite(e.gamma)?Math.abs(signedAngle(e.gamma)):0;
 const down=Math.cos(beta*Math.PI/180)*Math.cos(gamma*Math.PI/180);
 headingTilt=down<Math.cos(65*Math.PI/180);
 lastCompassAt=now;
 if(accuracy!==null&&accuracy<0){heading=null;rawHeading=null;nearSince=null;wasAligned=false;compassState='Calibration needed';updateCompass();return}
 if(mag&&cfg.magneticDeclination!==null)h+=Number(cfg.magneticDeclination)||0;
 h=C.norm(h);rawHeading=h;
 if(heading===null||headingMagnetic!==mag){heading=h;nearSince=null;wasAligned=false}else{
  const step=signedAngle(h-heading);
  // Circular shortest-path filtering: 359° -> 1° is a two-degree change.
  if(Math.abs(step)>.15)heading=C.norm(heading+step*(Math.abs(step)>35?.60:Math.abs(step)>8?.40:.25));
 }
 headingAccuracy=accuracy;headingMagnetic=mag;
 compassState=headingTilt?'Lower phone slightly':accuracy!==null&&accuracy>15?'Low accuracy':mag?(cfg.magneticDeclination===null?'Live · magnetic':'Live · corrected'):'Live · absolute';
 updateCompass();
}
// Revision 13: all Quranic learning content and favorites are local.
let duaSelected=null,duaFilter='all',duaQuery='',duaListScroll=0;
const savedDuas=read('dua-favorites',[]);
let duaFavorites=new Set(Array.isArray(savedDuas)?savedDuas.filter(id=>PTJ_DUAS.some(d=>d.id===id)):[]);
const duaHeart='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20.8 8.5c0 4.2-8.8 9.5-8.8 9.5S3.2 12.7 3.2 8.5A4.6 4.6 0 0 1 12 6.6a4.6 4.6 0 0 1 8.8 1.9Z"/></svg>';
const duaNorm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f\u0610-\u061a\u064b-\u065f\u0670\u06d6-\u06ed]/g,'').replace(/[أإآٱ]/g,'ا').toLowerCase().trim();
function duaMatches(d){
 if(duaFilter==='favorites'&&!duaFavorites.has(d.id))return false;
 const q=duaNorm(duaQuery);
 const hay=duaNorm([d.title,d.surah,d.ref,d.meaning,...d.words.flatMap(w=>[w.ar,w.latin,w.gloss])].join(' '));
 return !q||q.split(/\s+/).every(token=>hay.includes(token));
}
function duaFavButton(d,large=false){
 const on=duaFavorites.has(d.id);
 return '<button class="dua-fav '+(on?'is-favorite':'')+(large?' dua-fav-large':'')+'" data-dua-fav="'+d.id+'" aria-pressed="'+on+'" aria-label="'+(on?'Remove from favorites: ':'Save to favorites: ')+esc(d.title)+'">'+duaHeart+(large?'<span>'+(on?'Saved':'Favorite')+'</span>':'')+'</button>';
}
function setDuaFavorite(id){
 if(!PTJ_DUAS.some(d=>d.id===id))return;
 const next=new Set(duaFavorites);if(next.has(id))next.delete(id);else next.add(id);
 if(!save('dua-favorites',[...next]))return;
 duaFavorites=next;
 const d=PTJ_DUAS.find(d=>d.id===id);
 if(duaSelected){const old=main.querySelector('[data-dua-fav]');old.outerHTML=duaFavButton(d,true);main.querySelector('[data-dua-fav]').focus()}
 else{
  updateDuaResults();
  const button=main.querySelector('[data-dua-fav="'+id+'"]');
  if(button)button.focus({preventScroll:true});else $('#dua-favorites-filter').focus({preventScroll:true});
 }
}
function updateDuaResults(){
 const matches=PTJ_DUAS.filter(duaMatches);
 $('#dua-results-count').textContent=matches.length+' '+(matches.length===1?'du’a':'du’as');
 $('#dua-all-filter').setAttribute('aria-pressed',String(duaFilter==='all'));
 $('#dua-favorites-filter').setAttribute('aria-pressed',String(duaFilter==='favorites'));
 $('#dua-favorites-filter').textContent='Favorites ('+duaFavorites.size+')';
 $('#dua-results').innerHTML=matches.length?matches.map(d=>'<article class="dua-list-item"><button class="dua-open" data-dua-open="'+d.id+'"><span class="dua-list-title">'+esc(d.title)+'</span><span class="dua-ref">'+esc(d.surah)+' · '+esc(d.ref)+'</span></button>'+duaFavButton(d)+'</article>').join(''):'<p class="dua-empty">'+(duaFilter==='favorites'&&!duaQuery?'Tap the heart beside a du’a to save it here.':'No du’as match your search.')+'</p>';
}
function renderDuas(){
 const d=PTJ_DUAS.find(d=>d.id===duaSelected);
 if(d){
 const arabic=d.words.map(w=>w.ar).join(' ');
 const latin=d.words.map(w=>w.latin).join(' ');
 let phraseStart=0;
 const phrases=PTJ_DUA_PHRASES[d.id].map(([end,meaning],i)=>{
  const words=d.words.slice(phraseStart,end);phraseStart=end;
  const rows=words.map(w=>'<li><div><span class="dua-word-ar" lang="ar" dir="rtl">'+esc(w.ar)+'</span><span class="dua-word-latin">'+esc(w.latin)+'</span></div><span class="dua-word-gloss">'+esc(w.gloss)+'</span></li>').join('');
  return '<article class="dua-phrase"><h3 class="dua-phrase-label">Phrase '+(i+1)+'</h3><p class="dua-phrase-arabic" lang="ar" dir="rtl">'+esc(words.map(w=>w.ar).join(' '))+'</p><p class="dua-phrase-meaning">'+esc(meaning)+'</p><details class="dua-words" '+(i===0?'open':'')+'><summary>Word by word <span>'+words.length+' '+(words.length===1?'word':'words')+'</span></summary><ol>'+rows+'</ol></details></article>';
 }).join('');
 main.innerHTML='<section class="dua-page"><div class="dua-detail-top"><button class="dua-back" id="dua-back">← Back to du’as</button>'+duaFavButton(d,true)+'</div><h1 class="page-title dua-detail-title">'+esc(d.title)+'</h1><p class="dua-detail-ref">'+esc(d.surah)+' · '+esc(d.ref)+'</p><article class="dua-reading"><p class="dua-arabic" lang="ar" dir="rtl">'+esc(arabic)+'</p><div class="dua-reading-section"><h2>Transliteration</h2><p class="dua-transliteration">'+esc(latin)+'</p></div><div class="dua-reading-section"><h2>Meaning</h2><p>'+esc(d.meaning)+'</p></div></article><section class="dua-phrases" aria-label="Understand every word"><h2>Understand every word</h2>'+phrases+'</section><p class="dua-study-note">English learning meanings and simplified transliteration are study aids, not a formal tafsir or tajwid guide. Each citation identifies the Quranic verse; “excerpt” means only its supplication is shown.</p></section>';
 return;
 }
 main.innerHTML='<section class="dua-page"><h1 class="page-title">Rabbana Du’as</h1><p class="dua-intro">Quranic supplications for every day</p><label class="dua-search-label" for="dua-search">Find a du’a</label><input type="search" id="dua-search" placeholder="Search a topic, verse or word" value="'+esc(duaQuery)+'" autocomplete="off"><div class="dua-filters"><button id="dua-all-filter" aria-pressed="true">All du’as</button><button id="dua-favorites-filter" aria-pressed="false">Favorites</button></div><p class="dua-results-count" id="dua-results-count" aria-live="polite"></p><div id="dua-results"></div><p class="dua-study-note">A selected collection of '+PTJ_DUAS.length+' supplications. Saved favorites and all learning content are available offline.</p></section>';
 $('#dua-search').addEventListener('input',e=>{duaQuery=e.target.value;updateDuaResults()});
 $('#dua-all-filter').onclick=()=>{duaFilter='all';updateDuaResults()};
 $('#dua-favorites-filter').onclick=()=>{duaFilter='favorites';updateDuaResults()};
 updateDuaResults();
}
main.addEventListener('click',e=>{
 if(tab!=='duas')return;
 const f=e.target.closest('[data-dua-fav]'),open=e.target.closest('[data-dua-open]'),back=e.target.closest('#dua-back');
 if(f){setDuaFavorite(f.dataset.duaFav);return}
 if(open){duaListScroll=scrollY;duaSelected=open.dataset.duaOpen;renderDuas();scrollTo(0,0);return}
 if(back){duaSelected=null;renderDuas();requestAnimationFrame(()=>scrollTo(0,duaListScroll))}
});
function go(t){parkAudio();if(tab==='qiblah'&&t!=='qiblah'){stopCompass();clearQLocationRequest()}tab=t;main.parentElement.classList.toggle('qiblah-shell',t==='qiblah');document.querySelectorAll('nav button').forEach(b=>{b.classList.toggle('selected',b.dataset.tab===t);b.setAttribute('aria-current',b.dataset.tab===t?'page':'false')});if(t==='salah')renderSalah();if(t==='settings')renderSettings();if(t==='qiblah')renderQiblah();if(t==='duas')renderDuas();if(t==='learning')PTJLearning.open(main);scrollTo(0,0);main.scrollTop=0}
document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>go(b.dataset.tab));
function db(){return new Promise((resolve,reject)=>{const req=indexedDB.open('ptj-private',1);req.onupgradeneeded=()=>req.result.createObjectStore('files');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)})}
async function dbPut(k,v){const d=await db();return new Promise((res,rej)=>{const t=d.transaction('files','readwrite');if(v===null)t.objectStore('files').delete(k);else t.objectStore('files').put(v,k);t.oncomplete=()=>{d.close();res()};t.onerror=t.onabort=()=>{d.close();rej(t.error||new Error('Storage transaction aborted'))}})}
async function dbGet(k){const d=await db();return new Promise((res,rej)=>{const t=d.transaction('files'),r=t.objectStore('files').get(k);r.onsuccess=()=>{d.close();res(r.result)};r.onerror=()=>{d.close();rej(r.error)}})}
function loadAudio(blob,name){
 audioAction++;stopRequested=false;audio.pause();audio.removeAttribute('src');audio.load();
 if(audioURL)URL.revokeObjectURL(audioURL);audioURL='';audioName='';
 if(!blob){audioStatus('No recording available.');return}
 if(!(blob instanceof Blob)||!blob.size){audioStatus('Saved recording is empty or unreadable. Re-import the MP3.',true);return}
 audioName=String(name||'Saved Adhan');
 const ext=audioName.split('.').pop().toLowerCase();
 const type=({mp3:'audio/mpeg',m4a:'audio/mp4',mp4:'audio/mp4',wav:'audio/wav',aac:'audio/aac',ogg:'audio/ogg',opus:'audio/ogg',flac:'audio/flac',webm:'audio/webm'})[ext]||blob.type||'audio/mpeg';
 // Keep the original private bytes; repair missing/generic MIME metadata on every load.
 const source=blob.type===type?blob:new Blob([blob],{type});
 audioURL=URL.createObjectURL(source);audio.src=audioURL;playingProfile='general';applyAdhanVolume();audioStatus('Recording saved. Tap Play to test.');audio.load();
}
const restoreOp=audioOp;
dbGet('adhan').then(v=>{if(restoreOp!==audioOp)return;if(v)loadAudio(v.blob,v.name);else audioStatus('No recording available. Import your MP3.')}).catch(()=>{if(restoreOp===audioOp)audioStatus('Could not read local audio storage. Try importing again.',true)});
function chime(){if(!armed||!soundCtx||soundCtx.state!=='running')return;const level=volumeValue(cfg.reminderVolume);if(level===0)return;const o=soundCtx.createOscillator(),g=soundCtx.createGain(),t=soundCtx.currentTime;o.type='sine';o.frequency.value=660;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.12*level,t+.05);g.gain.linearRampToValueAtTime(0,t+.65);o.connect(g);g.connect(soundCtx.destination);o.start(t);o.stop(t+.7)}
function fire(id,fn){if(savedEvents[id])return;savedEvents[id]=Date.now();for(const k of Object.keys(savedEvents))if(Date.now()-savedEvents[k]>172800000)delete savedEvents[k];save('events',savedEvents);fn()}
function tick(){const now=Date.now(),key=C.dateKey(new Date(now),tz()),row=schedule(key),active=C.activeWindow(now,key,tz(),schedule,cfg.ishaEnd),displayActive=active;const signature=[key,displayActive?.key,displayActive?.name,displayActive?C.stateColor(displayActive.remaining,cfg.yellow,cfg.red):'',row?JSON.stringify(row):'',cfg.showHijri?hijriText(key,now,row):'',cfg.showRamadan&&row&&now>=C.at(key,row.Maghrib,tz())?'after-sunset':''].join('|');if(tab==='salah'){if(main.dataset.signature!==signature)renderSalah();else if(displayActive&&$('#remaining')){$('#remaining').textContent=C.duration(displayActive.remaining);$('#bar').style.width=Math.min(100,Math.max(0,displayActive.ratio*100))+'%'}}
if(document.visibilityState==='visible'&&now-lastTick<120000){if(row&&cfg.adhan&&armed&&audioURL)for(const n of C.prayerNames){const at=C.at(key,row[n],tz());if(cfg.prayers[n]&&lastTick<at&&now>=at&&!complete(key,n))fire(key+n+'adhan',()=>playAdhan({restart:true,profile:n==='Fajr'?'fajr':'general'}))}if(active&&!complete(active.key,active.name)){for(const k of ['yellow','red']){const at=active.end-cfg[k]*60000;if(cfg[k+'Sound']&&lastTick<at&&now>=at)fire(active.key+active.name+k,chime)}}}lastTick=now}
go('salah');setInterval(tick,1000);document.addEventListener('visibilitychange',()=>{lastTick=Date.now();if(document.hidden&&tab==='qiblah'){stopCompass();updateCompass()}if(!document.hidden&&tab==='salah')renderSalah()});if('serviceWorker'in navigator)navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
