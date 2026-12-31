'use strict';
// Original P2J learning material. Standard Arabic spelling; excerpts identified.
// Readable transliteration and original English learning glosses, not a licensed translation.
window.PTJ_LEARNING_DATA=(()=>{
const w=(ar,latin,meaning)=>({ar,latin,meaning});
const words={
 rabb:w('رَبّ','Rabb','Lord'), hearts:w('قُلُوب','Qulūb','Hearts'), sins:w('ذُنُوب','Dhunūb','Sins'),
 heart:w('قَلْب','Qalb','Heart'), chest:w('صَدْر','Ṣadr','Chest'), book:w('كِتَاب','Kitāb','Book'),
 ourLord:w('رَبَّنَا','Rabbanā','Our Lord'), ourHearts:w('قُلُوبَنَا','Qulūbanā','Our hearts'), ourSins:w('ذُنُوبَنَا','Dhunūbanā','Our sins'),
 myLord:w('رَبِّي','Rabbī','My Lord'), myHeart:w('قَلْبِي','Qalbī','My heart'), mySins:w('ذُنُوبِي','Dhunūbī','My sins'),
 yourLord:w('رَبُّكَ','Rabbuka','Your Lord'), yourHeart:w('قَلْبُكَ','Qalbuka','Your heart'), yourBook:w('كِتَابُكَ','Kitābuka','Your book'),
 ourBook:w('كِتَابُنَا','Kitābunā','Our book'), myBook:w('كِتَابِي','Kitābī','My book'),
 voc:w('رَبِّ','Rabbi','My Lord (direct address)'), myChest:w('صَدْرِي','Ṣadrī','My chest'), knowledge:w('عِلْم','ʿIlm','Knowledge'),
 na:w('نَا','Nā','Our'), ii:w('ي','Ī','My'), ka:w('كَ','Ka','Your (one male)'),
 la:w('لَا','Lā','Do not'), tuzigh:w('تُزِغْ','Tuzigh','Let deviate'), faghfir:w('فَاغْفِرْ','Faghfir','So forgive'), lana:w('لَنَا','Lanā','For us'),
 taqabbal:w('تَقَبَّلْ','Taqabbal','Accept'), minna:w('مِنَّا','Minnā','From us'), inna:w('إِنَّ','Inna','Indeed'), maiya:w('مَعِيَ','Maʿiya','With me'),
 sayahdin:w('سَيَهْدِينِ','Sayahdīn','He will guide me'), inni:w('إِنِّي','Innī','Indeed I'), ana:w('أَنَا','Anā','I'),
 ma:w('مَا','Mā','Not'), waddaa:w('وَدَّعَكَ','Waddaʿaka','He abandoned you'), wama:w('وَمَا','Wa mā','Nor'), qala:w('قَلَىٰ','Qalā','Despised'),
 ishrah:w('اشْرَحْ','Ishraḥ','Expand'), li:w('لِي','Lī','For me'), zidni:w('زِدْنِي','Zidnī','Increase me'), ilma:w('عِلْمًا','ʿIlmā','Knowledge')
};
const W=id=>words[id];
const verse=(ref,title,ids,meaning,story,storyRef)=>({ref,title,ids,meaning,story,storyRef});
const verses={
 hearts:verse('3:8','A prayer for steadfast hearts',['ourLord','la','tuzigh','ourHearts'],'Our Lord, do not let our hearts deviate.','This supplication follows a passage about those grounded in knowledge. It asks Allah for steadfastness after guidance, reminding us that guidance is a gift.','3:7–8'),
 sins:verse('3:193','A prayer for forgiveness',['ourLord','faghfir','lana','ourSins'],'Our Lord, forgive us our sins.','The believers describe hearing a call to faith and responding to it. Their prayer then turns to forgiveness and a life among the righteous.','3:193'),
 accept:verse('2:127','A prayer of acceptance',['ourLord','taqabbal','minna'],'Our Lord, accept from us.','While Ibrahim and Ismail raised the foundations of the Kaaba, they asked Allah to accept their work. Even a great act of worship can be accompanied by a humble request for acceptance.','2:127'),
 musa:verse('26:62','Trust in a difficult moment',['inna','maiya','myLord','sayahdin'],'Indeed, my Lord is with me; He will guide me.','When Musa’s companions feared being overtaken, Musa expressed confidence in Allah’s guidance. In the following verse, Allah instructs him to strike the sea with his staff.','26:61–63'),
 valley:verse('20:12','The sacred valley',['inni','ana','yourLord'],'Indeed, I am your Lord.','Musa approached the fire and was called by Allah. These words introduce the instruction to remove his sandals in the sacred valley of Tuwa. Allah is speaking to Musa here, not Musa addressing Allah.','20:9–12'),
 duha:verse('93:3','A message of reassurance',['ma','waddaa','yourLord','wama','qala'],'Your Lord has not abandoned you, nor does He despise you.','Surah Ad-Duha reassures the Prophet Muhammad that his Lord has not abandoned him. The following verses recall Allah’s care and encourage kindness to others.','93:3–11'),
 chest:verse('20:25','A prayer for ease',['voc','ishrah','li','myChest'],'My Lord, expand my chest for me.','After being instructed to go to Pharaoh, Musa asked Allah to help him carry out his task. His prayer continues by asking for ease and clarity of speech.','20:24–28'),
 ilm:verse('20:114','A prayer for knowledge',['voc','zidni','ilma'],'My Lord, increase me in knowledge.','The verse counsels the Prophet not to rush the recitation before revelation is completed, then directs him to ask Allah for more knowledge. It connects learning with patience and humility.','20:114')
};
const opt=(id,hint='')=>({id,hint});
const choice=(id,prompt,options,answer,explain,focus=null,kind='choice')=>({id,kind,prompt,options:options.map(o=>typeof o==='string'?opt(o):o),answer,explain,focus});
const recall=(id,focus,accepted,hint,explain)=>({id,kind:'recall',prompt:'What does this word mean?',focus,accepted,hint,explain});
const meaning=(id,focus,options,answer,explain)=>({id,kind:'meaning',prompt:'Choose its meaning.',focus,options:options.map(([label,hint])=>({label,hint})),answer,explain});
const find=(id,v,answer,explain,prompt)=>({id,kind:'find',prompt:prompt||'Select the words you recognize from this lesson.',verse:v,answer,explain});
const lessons=[
 {id:'our',title:'Our Lord',theme:'midnight',suffix:'na',intro:'One ending connects three familiar words.',note:'On nouns, nā expresses our. The short vowel before an ending can change with the sentence; the meaning of nā remains our.',pairs:[['rabb','ourLord'],['hearts','ourHearts'],['sins','ourSins']],verses:['hearts','sins','accept'],questions:[
 choice('our-1','Which word means hearts?', [opt('rabb','Rabb means Lord. Look for the plural word for heart.'),'hearts',opt('sins','Dhunūb means sins. Look for hearts.')],1,'Qulūb means hearts.'),
 choice('our-2','Which word means our sins?', [opt('sins','You found the noun for sins. What ending means our?'),'ourSins',opt('ourHearts','You recognized the ending nā. Qulūb means hearts; look for the word for sins.')],1,'Dhunūb + nā gives our sins.'),
 recall('our-3','ourLord',['our lord','our master','o our lord'],'Rabb means Lord. What does nā add?','Rabbanā means our Lord.'),
 choice('our-4','Kitāb means book. Which form means our book?', [opt('myBook','Kitābī means my book. Look for nā, the ending for our.'),'ourBook',opt('book','You found book. Which form adds our?')],1,'Kitābunā means our book; the u vowel here is a teaching example.','book','build'),
 find('our-5','hearts',[0,3],'Rabbanā is our Lord and Qulūbanā is our hearts.')
 ]},
 {id:'my',title:'My Lord',theme:'mulberry',suffix:'ii',intro:'Keep the familiar words, change the ending.',note:'On nouns, ī expresses my. Qalb is one heart; Qulūb is hearts. We use the natural singular my heart.',pairs:[['rabb','myLord'],['heart','myHeart'],['sins','mySins']],verses:['musa'],questions:[
 choice('my-1','Which means my Lord?', [opt('ourLord','You recognized Lord, but nā means our.'),'myLord',opt('rabb','Rabb is Lord. Look for the ending ī.')],1,'Rabbī means my Lord.'),
 choice('my-2','Which means my heart?', [opt('mySins','You recognized ī, but Dhunūb means sins.'),opt('heart','You recognized Qalb. Add ī to say my.'),'myHeart'],2,'Qalbī means my heart.'),
 meaning('my-3','ourSins',[['My sins','You recognized sins; nā means our, not my.'],['Our sins',''],['Our hearts','You recognized nā; Dhunūb means sins.']],1,'Dhunūbanā means our sins. This is a return to Lesson 1.'),
 recall('my-4','mySins',['my sins','my wrongdoings'],'Dhunūb means sins. What does ī express?','Dhunūbī means my sins.'),
 find('my-5','musa',[2],'Rabbī is my Lord. Choose only this word.','Find the word meaning my Lord.')
 ]},
 {id:'your',title:'Your Lord',theme:'midnight',suffix:'ka',intro:'Recognize a third familiar ending.',note:'Ka means your when speaking to one male. Ki is used for one female; we will learn that later. A short vowel before ka can vary by context.',pairs:[['rabb','yourLord'],['heart','yourHeart'],['book','yourBook']],verses:['valley','duha'],questions:[
 choice('your-1','Which means your Lord (one male)?',[opt('myLord','You recognized Lord; ī means my.'),opt('ourLord','You recognized Lord; nā means our.'),'yourLord'],2,'Rabbuka means your Lord.'),
 choice('your-2','Which means your book?', [opt('yourHeart','You recognized ka. Qalb means heart.'),'yourBook',opt('ourBook','You recognized book. Nā expresses our, not your.')],1,'Kitābuka means your book.'),
 meaning('your-3','myHeart',[['Our hearts','Qalb is one heart and ī means my.'],['Your heart','You found heart, but ī means my.'],['My heart','']],2,'Qalbī means my heart.'),
 recall('your-4','ourLord',['our lord','o our lord','our master'],'Rabb means Lord. Remember the ending nā from Lesson 1.','Rabbanā means our Lord.'),
 find('your-5','valley',[2],'Rabbuka is your Lord. Allah is addressing Musa.','Find the words meaning your Lord.')
 ]},
 {id:'prophets',title:'Words of the Prophets',theme:'mulberry',intro:'Discover familiar words inside two prayers.',note:'In direct address, Rabbī often appears as Rabbi (a short i, without the written yā). It still means my Lord. Not every short i is a possessive ending.',pairs:[['myLord','voc'],['chest','myChest']],extra:['knowledge'],verses:['chest','ilm','accept'],questions:[
 choice('prophets-1','Which familiar expression is shortened to Rabbi in direct address?', [opt('ourLord','Nā means our. The short i in Rabbi expresses my.'),'myLord',opt('yourLord','Ka means your. Rabbi addresses Allah as my Lord.')],1,'Rabbī and the shortened vocative Rabbi both mean my Lord.','voc'),
 find('prophets-2','chest',[0,3],'Rabbi means my Lord and Ṣadrī means my chest.','Select the two expressions meaning my Lord and my chest.'),
 recall('prophets-3','yourLord',['your lord','your master'],'Rabb means Lord. Ka indicates your when addressing one male.','Rabbuka means your Lord.'),
 meaning('prophets-4','ourHearts',[['Our hearts',''],['My heart','Qulūb is plural and nā means our.'],['Our sins','You recognized nā. Qulūb means hearts.']],0,'Qulūbanā means our hearts.'),
 find('prophets-5','ilm',[0,2],'Rabbi means my Lord; ʿIlmā is the contextual form of ʿIlm, knowledge.','Find my Lord and knowledge.'),
 {id:'prophets-6',kind:'story',prompt:'Who asked Allah to accept their work while raising the foundations of the Kaaba?',options:[{label:'Musa',hint:'Musa made the prayer for ease before facing Pharaoh. Think of the builders of the Kaaba.'},{label:'Ibrahim and Ismail',hint:''},{label:'Yusuf',hint:'Yusuf’s story is different. Think of the two prophets mentioned in 2:127.'}],answer:1,explain:'Ibrahim and Ismail asked Allah to accept their work (2:127).'}
 ]}
];
return {words,verses,lessons};
})();
