'use strict';
window.PTJLearning=(()=>{
 const D=window.PTJ_LEARNING_DATA, key='ptj:learning:v1', day=86400000, intervals=[1,3,7,14,30];
 const blank=()=>({version:1,lessons:{},reviews:{}});
 let data,warning=false,host,exit,view='home',lessonId='',reviewId='',step=0,selected=[],typed='',feedback='';
 const read=()=>{try{const v=JSON.parse(localStorage.getItem(key));return v?.version===1&&v.lessons&&v.reviews?v:blank()}catch{return blank()}};
 data=read();
 function save(){try{localStorage.setItem(key,JSON.stringify(data));warning=false}catch{warning=true}}
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const word=id=>D.words[id];
 const lesson=()=>D.lessons.find(l=>l.id===lessonId);
 const allQuestions=D.lessons.flatMap(l=>l.questions.map(q=>({q,l})));
 const review=()=>allQuestions.find(x=>x.q.id===reviewId);
 function record(l){return data.lessons[l.id]??={position:0,answers:{},complete:false}}
 function result(q){return view==='review'?(reviewAnswers[q.id]??={}):(record(lesson()).answers[q.id]??={})}
 let reviewAnswers={};
 const ar=(w,cls='')=>'<span class="lr-ar '+cls+'" lang="ar" dir="rtl">'+esc(w.ar)+'</span><span class="lr-latin">'+esc(w.latin)+'</span>';
 const wordBlock=(id,show=true)=>{const w=word(id);return ar(w)+(show?'<span class="lr-gloss">'+esc(w.meaning)+'</span>':'')};
 const btn=(label,action,cls='',disabled=false)=>'<button type="button" data-lr="'+action+'" class="'+cls+'" '+(disabled?'disabled':'')+'>'+esc(label)+'</button>';
 const scrollTop=()=>{window.scrollTo(0,0);host.scrollTop=0};
 const curr=()=>view==='review'?review()?.q:lesson()?.questions[step-1];
 function title(t,sub=''){return '<h1 class="lr-title">'+esc(t)+'</h1>'+(sub?'<p class="lr-sub">'+esc(sub)+'</p>':'')}
 function verseCard(id,story=false){const v=D.verses[id],words=v.ids.map(word);return '<article class="lr-verse">'+(story?'<h2>'+esc(v.title)+'</h2>':'')+'<p class="lr-verse-ar" lang="ar" dir="rtl">'+esc(words.map(w=>w.ar).join(' '))+'</p><p class="lr-latin">'+esc(words.map(w=>w.latin).join(' '))+'</p><p class="lr-meaning">'+esc(v.meaning)+'</p><p class="lr-ref">Quran '+esc(v.ref)+(id==='duha'?' · complete ayah':' · excerpt')+'</p>'+(story?'<div class="lr-story"><p>'+esc(v.story)+'</p><span class="lr-ref">Context · Quran '+esc(v.storyRef)+'</span></div>':'')+'</article>'}
 function dueItems(){return allQuestions.filter(({q})=>data.reviews[q.id]&&data.reviews[q.id].due<=Date.now()).sort((a,b)=>data.reviews[a.q.id].due-data.reviews[b.q.id].due)}
 function home(){
 const due=dueItems();
 return title('Learning','Addressing Allah')+'<p class="lr-intro">Discover familiar words, recognize their patterns and find them in the Quran.</p>'+
 (due.length?'<div class="lr-card lr-due"><h2>A familiar word awaits</h2><p>A short review of something you learned earlier.</p>'+btn('Revisit a word','review-start','lr-primary')+'</div>':'')+
 D.lessons.map((l,i)=>{const r=data.lessons[l.id];return '<button class="lr-lesson '+l.theme+'" data-lr="open:'+l.id+'"><span class="lr-lesson-copy"><span class="lr-ref">Lesson '+(i+1)+'</span><strong>'+esc(l.title)+'</strong><span>'+esc(l.intro)+'</span><span class="lr-status">'+(r?.complete?'Completed · revisit':r?'Continue lesson':'Begin lesson')+'</span></span><span class="lr-lesson-word">'+ar(word(l.pairs[0][1]))+'</span></button>'}).join('')+
 '<details class="lr-sources"><summary>About these lessons</summary><p>Original P2J learning exercises. Standard Arabic spelling, simplified transliteration and original English learning meanings. Short vowels may differ in context; these are not tajwid or tafsir lessons. Sources: Quran verses cited in each lesson and Quranic Arabic Corpus, possessive construction and morphological features. No outside services or audio. Progress stays on this device. This is a small pilot, not the full 500-word curriculum.</p></details>';
 }
 function examples(l){return title(l.title,l.intro)+(l.suffix?'<div class="lr-suffix">'+wordBlock(l.suffix)+'</div>':'')+
 l.pairs.map(([a,b])=>'<div class="lr-pair"><div>'+wordBlock(a)+'</div><span class="lr-arrow" aria-hidden="true">→</span><div class="lr-transformed">'+wordBlock(b)+'</div></div>').join('')+
 (l.extra||[]).map(id=>'<div class="lr-card lr-center">'+wordBlock(id)+'</div>').join('')+
 '<p class="lr-note">'+esc(l.note)+'</p>'+btn('Start practice','next','lr-primary');
 }
 function norm(s){return String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9 ]/g,' ').replace(/\s+/g,' ').trim()}
 function check(q){const r=result(q); if(r.done)return;let ok=false,hint='';
 if(q.kind==='recall'){const n=norm(typed);if(!n)return;ok=q.accepted.some(a=>norm(a)===n);hint=q.hint;
 if(!ok){const meaning=word(q.focus).meaning.toLowerCase();const noun=meaning.replace(/^(my|our|your) /,'');const possessive=meaning.split(' ')[0];if(n===noun)hint='You recognized the noun. What does the ending tell you?';else if(n.startsWith(possessive+' '))hint='You recognized the ending. Look again at the base word.';}
 }else if(q.kind==='find'){ok=selected.length===q.answer.length&&q.answer.every(n=>selected.includes(n));
 if(!ok){const v=D.verses[q.verse],extra=selected.filter(n=>!q.answer.includes(n)),hits=selected.filter(n=>q.answer.includes(n));hint=(hits.length?'You recognized '+hits.map(n=>word(v.ids[n]).latin).join(' and ')+'. ':'')+(extra.length?extra.map(n=>word(v.ids[n]).latin+' means '+word(v.ids[n]).meaning.toLowerCase()).join('; ')+'. ':'')+(hits.length<q.answer.length?'Look for the remaining familiar word'+(q.answer.length-hits.length>1?'s':'')+'.':'Remove the word that does not match the question.');}
 }else {if(selected.length!==1)return;ok=selected[0]===q.answer;hint=q.options[selected[0]]?.hint||'Look at the word and its ending again.'}
 r.attempts=(r.attempts||0)+1;
 if(ok){r.done=true;r.correct=true;r.feedback='';schedule(q,r.attempts===1)}else{r.feedback=hint;feedback=hint}
 if(view==='lesson')save();else if(ok)save();
 render(false,true);
 }
 function schedule(q,independent){const old=data.reviews[q.id],level=independent?Math.min((old?.level??-1)+1,intervals.length-1):0;data.reviews[q.id]={level,due:Date.now()+intervals[level]*day,last:Date.now()};}
 function revealAnswer(q){const r=result(q);r.done=true;r.correct=false;r.feedback='';schedule(q,false);save();render(false,true)}
 function answerHTML(q){if(q.kind==='recall')return wordBlock(q.focus);if(q.kind==='find')return q.answer.map(i=>'<div>'+wordBlock(D.verses[q.verse].ids[i])+'</div>').join('');const o=q.options[q.answer];return o.id?wordBlock(o.id):'<strong>'+esc(o.label)+'</strong>'}
 function optionHTML(q,r){const choices=q.kind==='find'?D.verses[q.verse].ids.map(id=>({id})):q.options;return choices.map((o,i)=>{const active=selected.includes(i),correct=r.done&&(q.kind==='find'?q.answer.includes(i):q.answer===i);return '<button class="lr-option '+(active?'lr-selected ':'')+(correct?'lr-correct':'')+'" data-lr="select:'+i+'" aria-pressed="'+active+'" '+(r.done?'disabled':'')+'><span>'+(o.id?wordBlock(o.id,false):esc(o.label))+'</span><span class="lr-opt-mark" aria-hidden="true">'+(correct?'✓':active?'●':'○')+'</span></button>'}).join('')}
 function question(q){const r=result(q);const v=q.kind==='find'?D.verses[q.verse]:null;return '<div class="lr-question"><h2>'+esc(q.prompt)+'</h2>'+
 (q.focus?'<div class="lr-focus">'+wordBlock(q.focus,q.kind==='build')+'</div>':'')+
 (v?'<div class="lr-verse"><p class="lr-verse-ar" lang="ar" dir="rtl">'+esc(v.ids.map(i=>word(i).ar).join(' '))+'</p><p class="lr-latin">'+esc(v.ids.map(i=>word(i).latin).join(' '))+'</p><p class="lr-ref">Quran '+esc(v.ref)+' · excerpt</p></div>':'')+
 (q.kind==='recall'?'<label for="lr-input" class="lr-ref">English meaning</label><input id="lr-input" maxlength="120" autocomplete="off" value="'+esc(typed)+'" placeholder="Type the meaning" '+(r.done?'disabled':'')+'>':optionHTML(q,r))+
 (r.done?'<div class="lr-feedback lr-success" role="status"><strong>'+ (r.correct?'Correct!':'Here is the answer')+'</strong><div class="lr-answer">'+answerHTML(q)+'</div><p>'+esc(q.explain)+'</p></div>':(r.feedback?'<div class="lr-feedback" role="status"><strong>Try again</strong><p>'+esc(r.feedback)+'</p></div>':'')+btn('Check answer','check','lr-primary',q.kind==='recall'?!typed.trim():!selected.length)+((r.attempts||0)>=2?btn('Show me the answer','reveal','lr-secondary'):''))+
 (r.done?btn(view==='review'?'Back to learning':'Continue','next','lr-primary'):'')+'</div>'}
 function render(top=true,focus=false){
 const l=view==='review'?review()?.l:lesson(),theme=l?.theme||'midnight';
 let body='';
 if(view==='home')body=home();
 else if(view==='review')body=title('A familiar word','A short review')+question(curr());
 else if(view==='lesson'){
 const n=l.questions.length;
 const labels=step===0?'Discover':step<=n?'Practice '+step+' of '+n:step===n+1?'Connect':'Lesson complete';
 body='<div class="lr-steps" aria-label="'+esc(labels)+'">'+Array.from({length:n+2},(_,i)=>'<span class="'+(i<=Math.min(step,n+1)?'lit':'')+'"></span>').join('')+'</div><p class="lr-ref lr-center">'+esc(labels)+'</p>';
 if(step===0)body+=examples(l);
 else if(step<=n)body+=question(curr());
 else if(step===n+1)body+=title('Words you now recognize','Discover their context')+l.verses.map(id=>verseCard(id,true)).join('')+btn('Finish lesson','next','lr-primary');
 else body+=title('A little closer','You have connected words, meanings and the Quran.')+btn('Back to learning','home','lr-primary')+btn('Revisit this lesson','restart','lr-secondary');
 }
 host.innerHTML='<section class="lr-page '+theme+'">'+(view==='home'?'':'<div class="lr-top">'+btn('← Learning','home','lr-back')+(view==='lesson'&&step>0?btn('Revisit words','words','lr-back'):'')+'</div>')+body+
 (view==='lesson'&&step>0&&step<=l.questions.length+1?btn('Previous','previous','lr-secondary'):'')+
 (warning?'<p role="alert" class="lr-note">Progress could not be saved. Check browser storage.</p>':'')+'</section>';
 if(top)scrollTop();
 if(focus){const el=host.querySelector('.lr-feedback');if(el)el.scrollIntoView({block:'nearest'});}
 }
 function move(n){step=n;const r=record(lesson());r.position=step;save();selected=[];typed='';feedback='';render()}
 function onClick(e){const target=e.target.closest('[data-lr]');if(!target||!host.contains(target))return;const a=target.dataset.lr;
 if(a.startsWith('open:')){lessonId=a.split(':')[1];view='lesson';const r=record(lesson());step=r.complete?lesson().questions.length+2:Math.min(r.position||0,lesson().questions.length+1);selected=[];typed='';render();return}
 if(a==='home'){view='home';render();return}
 if(a==='review-start'){const item=dueItems()[0];if(!item)return;view='review';reviewId=item.q.id;reviewAnswers={};selected=[];typed='';render();return}
 if(a.startsWith('select:')){const i=Number(a.split(':')[1]),q=curr();if(result(q).done)return;selected=q.kind==='find'?(selected.includes(i)?selected.filter(n=>n!==i):[...selected,i]):[i];render(false);return}
 if(a==='check'){check(curr());return}
 if(a==='reveal'){revealAnswer(curr());return}
 if(a==='words'){const l=lesson(),r=record(l);const pos=step;host.innerHTML='<section class="lr-page '+l.theme+'"><div class="lr-top">'+btn('← Return to practice','return','lr-back')+'</div>'+examples(l).replace('data-lr="next"','data-lr="return"')+'</section>';scrollTop();return}
 if(a==='return'){render();return}
 if(a==='previous'){move(Math.max(0,step-1));return}
 if(a==='restart'){const r=record(lesson());r.answers={};r.complete=false;move(0);return}
 if(a==='next'){if(view==='review'){view='home';render();return}const n=lesson().questions.length;if(step>=1&&step<=n&&!result(curr()).done)return;if(step===n+1){record(lesson()).complete=true;move(n+2)}else move(step+1);return}
 }
 function onInput(e){if(e.target.id==='lr-input'){typed=e.target.value;const b=host.querySelector('[data-lr="check"]');if(b)b.disabled=!typed.trim()}}
 function open(element){host=element;data=read();view='home';host.removeEventListener('click',onClick);host.removeEventListener('input',onInput);host.addEventListener('click',onClick);host.addEventListener('input',onInput);render()}
 return {open};
})();
