/* Civic, B2C, Forum 시작 화면이 함께 쓰는 움직임: 소개 → 설정 → 결과 세 단계, 결과 접기와 펼치기 */
window.TrialFlow=function(o){ // o.draw(): 그림을 다시 그리기, o.keep: 접지 않을 칸의 id
  'use strict';
  function $(id){return document.getElementById(id);}
  var page=1,busy=false,done=false,tabs=[].slice.call(document.querySelectorAll('#pgnav button')),stage=$('sec-stage'),mini=$('btn-mini'),all=$('btn-foldall');
  var folds=[].slice.call($('pg3').querySelectorAll('.panel')).filter(function(s){return (o.keep||[]).indexOf(s.id)<0;});
  function locked(){return document.body.classList.contains('locked');}
  function sync(){
    tabs.forEach(function(b,i){if(i+1===page)b.setAttribute('aria-current','step');else b.removeAttribute('aria-current');b.disabled=busy||(i===1&&locked());});
    [1,2,3].forEach(function(n){$('pg'+n).hidden=n!==page;});
    $('to-set').disabled=locked();$('to-set').textContent=locked()?'참여 코드를 넣으면 설정으로 갈 수 있습니다':'다음: 설정하기';
    $('btn-again').hidden=locked()||!done;$('btn-edit').hidden=locked();
  }
  function go(n){if(busy||(n===2&&locked()))return;page=n;sync();if(n===3&&!stage.classList.contains('mini'))o.draw();top();}
  /* 단계를 옮기면 단계 줄이 화면 맨 위에 오게 한다 */
  function top(){window.scrollTo(0,Math.max(0,$('pg'+page).getBoundingClientRect().top+window.pageYOffset-$('pgnav').offsetHeight-16));}
  function setMini(on){stage.classList.toggle('mini',on);mini.textContent=on?'추출 과정 보기':'추출 과정 접기';mini.setAttribute('aria-expanded',String(!on));}
  function shown(){return folds.filter(function(s){return !s.hidden;});}
  function setFold(s,open){
    s.classList.toggle('open',open);s.querySelector('h3').setAttribute('aria-expanded',String(open));
    var x=s.getAttribute('data-with');if(x)$(x).classList.toggle('shut',!open);
  }
  function syncAll(){var l=shown(),op=l.length&&l.every(function(s){return s.classList.contains('open');});all.textContent=op?'모두 접기':'모두 펼치기';all.dataset.all=op?'1':'';}
  function reset(){var f=shown()[0];folds.forEach(function(s){setFold(s,s===f);});syncAll();}
  folds.forEach(function(s){
    var h=s.querySelector('h3');s.classList.add('fold');h.tabIndex=0;h.setAttribute('role','button');
    function flip(){setFold(s,!s.classList.contains('open'));syncAll();}
    h.addEventListener('click',flip);h.addEventListener('keydown',function(e){if(e.key==='Enter'||e.key===' '){e.preventDefault();flip();}});
  });
  all.addEventListener('click',function(){var open=!all.dataset.all;folds.forEach(function(s){setFold(s,open);});syncAll();});
  tabs.forEach(function(b,i){b.addEventListener('click',function(){go(i+1);});});
  mini.addEventListener('click',function(){var on=!stage.classList.contains('mini');setMini(on);if(!on)o.draw();});
  $('to-set').addEventListener('click',function(){go(2);});
  $('to-ex').addEventListener('click',function(){go(3);});
  $('btn-edit').addEventListener('click',function(){go(2);});
  $('btn-again').addEventListener('click',function(){go(2);$('btn-go').click();}); // 빠진 것이 있으면 설정 화면에 남아 안내한다
  /* 접힌 칸 안으로 가는 링크는 그 칸을 먼저 편다 */
  $('pg3').addEventListener('click',function(e){var a=e.target.closest?e.target.closest('a[href^="#"]'):null,t=a&&$(a.getAttribute('href').slice(1)),s=t&&t.closest('.panel.fold');if(s){setFold(s,true);syncAll();}});
  new MutationObserver(function(){if(locked()&&page===2)page=1;sync();}).observe(document.body,{attributes:true,attributeFilter:['class']});
  setMini(true);reset();sync();
  var to=location.hash.length>1&&$(location.hash.slice(1));if(to&&$('pg3').contains(to))setTimeout(function(){go(3);},0); // 소개 페이지에서 결과 예시로 바로 오는 링크
  return {go:go,reset:reset,syncFolds:syncAll,
    start:function(){page=3;busy=true;setMini(false);mini.hidden=true;$('pg3').classList.add('busy');sync();top();},
    end:function(){busy=false;done=true;mini.hidden=false;$('pg3').classList.remove('busy');setMini(true);reset();sync();}};
};
