/* Ядро: тема, озвучка, хранилище, настройки, прогресс, роутер. */

const iconSun='<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M19.1 4.9l-1.4 1.4M6.3 17.7l-1.4 1.4"/></svg>',iconMoon='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>',iconSliders='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h8M16 7h4M4 17h4M12 17h8"/><circle cx="14" cy="7" r="2"/><circle cx="8" cy="17" r="2"/></svg>';
let appearance='light';
try{if(localStorage.getItem('korean_theme_v1')==='dark')appearance='dark'}catch(e){}
function applyAppearance(){if(document.documentElement)document.documentElement.dataset.theme=appearance;document.querySelectorAll('.theme-toggle').forEach(b=>{b.innerHTML=(appearance==='dark'?iconMoon:iconSun)+' Корейский · 한자';b.setAttribute('aria-label',appearance==='dark'?'Тёмная тема. Включить светлую':'Светлая тема. Включить тёмную');b.setAttribute('aria-pressed',String(appearance==='dark'));b.title=appearance==='dark'?'Включить светлую тему':'Включить тёмную тему'})}
function toggleTheme(){if(appearance==='dark'&&!window.confirm('Светлая тема ярче. Переключиться на неё?'))return;appearance=appearance==='dark'?'light':'dark';try{localStorage.setItem('korean_theme_v1',appearance)}catch(e){}applyAppearance()}
function themeButton(){return `<button type="button" class="pill theme-toggle" onclick="toggleTheme()" aria-pressed="${appearance==='dark'}" aria-label="${appearance==='dark'?'Тёмная тема. Включить светлую':'Светлая тема. Включить тёмную'}" title="${appearance==='dark'?'Включить светлую тему':'Включить тёмную тему'}">${appearance==='dark'?iconMoon:iconSun} Корейский · 한자</button>`}
function settingsButton(){return `<button type="button" class="pill settingsbtn" onclick="go('settings')" aria-label="Настройки" title="Настройки">${iconSliders}</button>`}
function topActions(){return `<div class="topactions">${settingsButton()}${themeButton()}</div>`}
applyAppearance();


const speechSupported='speechSynthesis' in window&&'SpeechSynthesisUtterance' in window;
function showToast(message){let t=document.getElementById('toast');if(!t){t=document.createElement('div');t.id='toast';t.className='toast';document.body.appendChild(t)}t.textContent=message;t.classList.add('show');clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove('show'),2600)}
function speakKorean(text){if(!speechSupported){showToast('В этом браузере синтез речи недоступен.');return}if(!text)return;window.speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(String(text));utterance.lang='ko-KR';utterance.rate=0.9;const voices=window.speechSynthesis.getVoices();utterance.voice=voices.find(v=>v.lang&&v.lang.toLowerCase()==='ko-kr')||voices.find(v=>v.lang&&v.lang.toLowerCase().startsWith('ko'))||null;utterance.onerror=e=>{if(e.error!=='canceled'&&e.error!=='interrupted')showToast('Не удалось запустить корейскую озвучку. Проверьте голоса браузера.')};window.speechSynthesis.speak(utterance)}
function koreanOnly(text){return String(text).replace(/[^가-힣ㄱ-ㅎㅏ-ㅣ0-9\s.,;!?→/]/g,' ').replace(/\s+/g,' ').trim()}
function speechButton(text,label='Озвучить по-корейски'){if(!speechSupported||!text)return '';return `<button type="button" class="speakbtn" data-speech="${esc(text)}" title="${esc(label)}" aria-label="${esc(label)}" onpointerdown="event.stopPropagation()" onclick="event.stopPropagation();speakKorean(this.dataset.speech)"><svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"><path d="M11 5 6.7 8.5H3.5v7h3.2L11 19V5Z"/><path d="M15 9a4 4 0 0 1 0 6"/><path d="M17.8 6.5a7.5 7.5 0 0 1 0 11"/></svg><span class="sr-only">${esc(label)}</span></button>`}
function speechNotice(){return speechSupported?'':`<div class="speechnotice">Озвучка недоступна в этом браузере. Карточки продолжат работать без неё; в другом современном браузере кнопки динамика появятся автоматически.</div>`}


function getContext(x){let e=wordExamples[x.ko]||collocationExamples[x.ko];return e?{ko:e[0],ru:e[1]}:null}
function contextBlock(x,label='ПРИМЕР В КОНТЕКСТЕ'){let c=getContext(x);if(!c)return '';return `<div class="contextbox"><div class="contextlabel">${label}</div><div class="contexttop"><div class="contextko">${esc(c.ko)}</div>${speechButton(c.ko,'Озвучить пример')}</div><div class="contextru">${esc(c.ru)}</div></div>`}
function lexicalEntry(x,allowHide=true){let c=getContext(x),meta=x.topic?`<div style="font-size:10px;color:var(--faint);margin-top:6px">${esc(x.topic)}</div>`:`<small style="font:10px system-ui;color:var(--faint)">${esc(lessonLabel(x.l))}</small>`;return `<details class="wordentry" data-text="${esc((x.ko+' '+x.ru+' '+(x.topic||'')).toLowerCase())}"><summary class="wordrow"><div class="wordlead"><div><b class="korean">${esc(x.ko)}</b> ${meta}</div>${speechButton(x.ko)}</div><div class="wordtranslation">${esc(x.ru)}${allowHide?`<br><button class="hidebtn" onclick="event.preventDefault();event.stopPropagation();toggleHidden('${x.id}')">${store.hidden[x.id]?'Вернуть в тренировку':'Больше не показывать'}</button>`:''}</div></summary>${c?contextBlock(x):''}</details>`}
let store;try{store=JSON.parse(localStorage.getItem('korean_exam_v1'))||{seen:{},wrong:{},total:0,correct:0}}catch(e){store={seen:{},wrong:{},total:0,correct:0}};function save(){localStorage.setItem('korean_exam_v1',JSON.stringify(store))}store.hidden=store.hidden||{};store.flashRound=Number.isSafeInteger(store.flashRound)&&store.flashRound>=0?store.flashRound:0;store.flashImmune=store.flashImmune&&typeof store.flashImmune==='object'?store.flashImmune:{};const DAILY_KEY='korean_daily_v1';
let daily={days:[]};
try{let d=JSON.parse(localStorage.getItem(DAILY_KEY));if(d&&Array.isArray(d.days))daily.days=d.days.filter(x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)).slice(-400)}catch(e){}
function saveDaily(){try{localStorage.setItem(DAILY_KEY,JSON.stringify(daily))}catch(e){}}
function dayStr(offset){let d=new Date();d.setHours(12,0,0,0);if(offset)d.setDate(d.getDate()+offset);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function todayStr(){return dayStr(0)}
function markStudyDay(){let t=todayStr();if(daily.days.includes(t))return;daily.days.push(t);if(daily.days.length>400)daily.days=daily.days.slice(-400);saveDaily()}
function studyStreak(){let have=new Set(daily.days),start=have.has(todayStr())?0:(have.has(dayStr(-1))?-1:null);if(start===null)return 0;let n=0;while(have.has(dayStr(start-n)))n++;return n}
function plural(n,f){n=Math.abs(n)%100;let n1=n%10;if(n>10&&n<20)return f[2];if(n1===1)return f[0];if(n1>1&&n1<5)return f[1];return f[2]}
function wordOfDay(){let d=new Date();d.setHours(12,0,0,0);let n=Math.floor(d.getTime()/86400000);return words[((n%words.length)*7919+13)%words.length]}
const FLASH_IMMUNITY_ROUNDS=3;let hiddenReview=[];let page='home',filter='all',session=[],pos=0,done=false,answered=false,mode='mix',direction='both',source='all';const app=document.getElementById('app');const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));function shuffle(a){return [...a].sort(()=>Math.random()-.5)}document.querySelectorAll('.nav button').forEach(b=>b.onclick=()=>go(b.dataset.page));


const HP_KEY='korean_hangul_v1';
let hpStats={rounds:0,ok:0,total:0};
try{let raw=localStorage.getItem(HP_KEY);if(raw){let o=JSON.parse(raw);if(o&&typeof o==='object'){hpStats.rounds=Number.isSafeInteger(o.rounds)&&o.rounds>=0?o.rounds:0;hpStats.ok=Number.isSafeInteger(o.ok)&&o.ok>=0?o.ok:0;hpStats.total=Number.isSafeInteger(o.total)&&o.total>=0?o.total:0;if(hpStats.ok>hpStats.total)hpStats.ok=hpStats.total}}}catch(e){}
function saveHpStats(){try{localStorage.setItem(HP_KEY,JSON.stringify(hpStats))}catch(e){}}


const SETTINGS_KEY='korean_settings_v1';
let settings={hangul:false};
try{let raw=localStorage.getItem(SETTINGS_KEY);if(raw){let o=JSON.parse(raw);if(o&&typeof o==='object'&&typeof o.hangul==='boolean')settings.hangul=o.hangul}}catch(e){}
function saveSettings(){try{localStorage.setItem(SETTINGS_KEY,JSON.stringify(settings))}catch(e){}}
function toggleHangul(){settings.hangul=!settings.hangul;saveSettings();render()}


// ===== маршрутизация между страницами =====
var SECTION_URL = '/';
const URL_OF = {home:'/', practice:'/train/', warmup:'/train/', session:'/train/',
                words:'/reference/', collocations:'/reference/', grammar:'/reference/',
                hanja:'/hanja/', hangul:'/hanja/', mistakes:'/mistakes/',
                about:'/about/', settings:'/settings/'};
function go(p){const url=URL_OF[p];if(!url)return;if(url===SECTION_URL){page=p;filter='all';render();window.scrollTo(0,0);return}location.href=url}
function remoteTrain(fn,args){try{sessionStorage.setItem('kt_intent',JSON.stringify({fn:fn,args:args}))}catch(e){}location.href='/train/'}
function onTrainPage(){return SECTION_URL==='/train/'}
