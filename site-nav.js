/* 휴대전화에서 메뉴를 "메뉴" 단추로 여닫기. 이 파일이 없어도 메뉴는 예전처럼 펼쳐져 보임 */
(function(){
var h=document.querySelector('header'),n=h&&h.querySelector('nav');if(!n)return;
var en=document.documentElement.lang==='en',b=document.createElement('button');
b.type='button';b.className='menu-btn';n.id='site-menu';b.setAttribute('aria-controls','site-menu');
function set(o){h.classList.toggle('menu-open',o);b.setAttribute('aria-expanded',o?'true':'false');b.textContent=o?(en?'Close':'닫기'):(en?'Menu':'메뉴');}
set(false);n.parentNode.insertBefore(b,n);h.classList.add('js-menu');
b.addEventListener('click',function(){set(!h.classList.contains('menu-open'));});
n.addEventListener('click',function(e){var a=e.target.closest('a');if(a&&!a.classList.contains('nav-dd-btn'))set(false);});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&h.classList.contains('menu-open')){set(false);b.focus();}});
})();
