/* Запуск страницы: определяем раздел, рисуем экран, обрабатываем отложенные переходы. */
var SECTION = window.KT_SECTION || 'home';
SECTION_URL = (location.pathname.replace(/index\.html$/, '') || '/');

function updateNavLabel(){
 var a=document.querySelector('.nav [data-page="hanja"]');
 if(!a)return;
 var lbl=settings.hangul?'Письменность':'Ханча';
 if(a.dataset.label===lbl)return;
 a.innerHTML='<span class="korean">'+(settings.hangul?'한':'漢')+'</span> '+lbl;
 a.setAttribute('aria-label',settings.hangul?'Письменность: хангыль и ханча':'Ханча — иероглифы, значение и написание');
 a.dataset.label=lbl;
}

function viewFor(p){
 switch(p){
  case 'home': return home();
  case 'practice': return selector();
  case 'warmup': return warmupView();
  case 'session': return sessionView();
  case 'words': return listView(false);
  case 'collocations': return collocView();
  case 'grammar': return listView(true);
  case 'hanja': return hanjaView();
  case 'hangul': return hangulView();
  case 'mistakes': return mistakes();
  case 'about': return aboutView();
  case 'settings': return settingsView();
 }
 return '';
}

function tabsHtml(list){
 return '<nav class="reference-tabs" aria-label="Разделы">'+list.map(function(x){
  return '<button type="button" class="reference-tab '+(page===x[0]?'active':'')+'" aria-current="'+(page===x[0]?'page':'false')+'" onclick="go(\''+x[0]+'\')">'+x[1]+'</button>';
 }).join('')+'</nav>';
}

function topSwitch(){
 var switcher=document.getElementById('top-switch');
 if(!switcher)return;
 var isReference=['words','collocations','grammar'].indexOf(page)>=0;
 var isWriting=settings.hangul&&['hangul','hanja'].indexOf(page)>=0;
 if(switcher.parentElement)switcher.parentElement.classList.toggle('reference-mode',isReference||isWriting);
 switcher.innerHTML=isReference?topActions()+tabsHtml([['words','Слова'],['collocations','Словосочетания'],['grammar','Грамматика']])
  :isWriting?topActions()+tabsHtml([['hangul','한글 Хангыль'],['hanja','漢 Ханча']])
  :topActions();
}

function render(){
 if(page==='hangul'&&!settings.hangul)page='hanja';
 updateNavLabel();
 topSwitch();
 app.innerHTML=viewFor(page);
 if(page==='session'&&mode==='flash'&&!done)initFlashCard();
 if(page==='hanja'&&hanjaScreen==='flash'&&hanjaPosition<hanjaSession.length)initHanjaSwipe();
 if(page==='hanja'&&(hanjaScreen==='detail'||(hanjaScreen==='quiz'&&hanjaKind==='write')))initHanjaCanvas();
}

function currentSpeech(){
 if(page!=='session'||done||!session[pos])return '';
 var x=session[pos];
 return x.type==='grammar'?'':x.ko;
}

function onKeydown(e){
 var editing=e.target&&(['INPUT','TEXTAREA','SELECT'].indexOf(e.target.tagName)>=0||e.target.isContentEditable);
 if(!editing&&page==='session'&&!done&&e.key.toLowerCase()==='r'){e.preventDefault();speakKorean(currentSpeech());return}
 if(!editing&&page==='session'&&mode==='flash'&&!done){
  if(e.key==='ArrowLeft'){e.preventDefault();flashRate(false,-1)}
  else if(e.key==='ArrowRight'){e.preventDefault();flashRate(true,1)}
  else if(e.code==='Space'){e.preventDefault();var d=document.getElementById('flashdeck');if(d)d.classList.toggle('flipped')}
 }
}

(function boot(){
 var q=new URLSearchParams(location.search);
 if(typeof home!=='function'){                     // лёгкая страница без приложения
  updateNavLabel();
  var sw=document.getElementById('top-switch');
  if(sw)sw.innerHTML=topActions();
  return;
 }
 var intent=null;
 try{intent=JSON.parse(sessionStorage.getItem('kt_intent')||'null');sessionStorage.removeItem('kt_intent')}catch(e){}
 page={train:'practice',reference:'words'}[SECTION]||SECTION;
 if(SECTION==='reference'&&['words','collocations','grammar'].indexOf(q.get('tab'))>=0)page=q.get('tab');
 if(SECTION==='hanja'&&q.get('tab')==='hangul'&&settings.hangul)page='hangul';
 if(intent&&typeof window[intent.fn]==='function'){
  window[intent.fn].apply(null,intent.args||[]);
 }else if(SECTION==='train'&&q.get('warmup')){
  page='warmup';render();
 }else if(SECTION==='train'&&q.get('start')){
  startMyWarmup(q.get('start'));
 }else{
  render();
 }
 document.addEventListener('keydown',onKeydown);
})();
