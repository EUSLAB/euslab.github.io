/* 워드 보고서를 만드는 곳. b2c-trial.html(관광공사 보고서, 시설관리공단 보고서의 그림)과 civic-trial.html(시민 보이스 리포트)이 함께 쓴다.
   의견은 AI가 만든 글이고, 그래프의 수치는 기관이 넣은 자료에서만 가져온다. 자료가 없으면 그 그림은 빠진다. */
(function(){
'use strict';
var INK='#22313A',MU='#66757F',LN='#DDE4E8',OR='#C8741A',ORS='#FBEFE1',FONT="Pretendard, 'Malgun Gothic', 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif";
function S(v,n){return (typeof v==='string'||typeof v==='number'?String(v):'').replace(/\s+/g,' ').trim().slice(0,n);}
function arr(v){return Array.isArray(v)?v:[];}
function bare(s){return s.replace(/^["“”]+|["“”]+$/g,'');}
function num(v){var t=String(v==null?'':v).replace(/,/g,'').trim();if(/미만/.test(t))return null;var m=/-?\d+(?:\.\d+)?/.exec(t);return m?+m[0]:null;}
function fmt(n){return (Math.round(n*10)/10).toLocaleString('ko-KR');}

/* ---------- 그림: SVG 문자열 ---------- */
function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/[\u0000-\u001f]/g,' ');}
function T(x,y,s,o){o=o||{};return '<text x="'+x+'" y="'+y+'" font-size="'+(o.s||20)+'" fill="'+(o.c||INK)+'" font-weight="'+(o.b?700:400)+'" text-anchor="'+(o.a||'start')+'">'+esc(s)+'</text>';}
function R(x,y,w,h,f,o){o=o||{};return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(o.r||0)+'" fill="'+f+'"'+(o.st?' stroke="'+o.st+'" stroke-width="'+(o.sw||2)+'"':'')+(o.d?' stroke-dasharray="'+o.d+'"':'')+'/>';}
function line(a,b,c,d,s,w){return '<line x1="'+a+'" y1="'+b+'" x2="'+c+'" y2="'+d+'" stroke="'+s+'" stroke-width="'+(w||1.5)+'"/>';}
function dot(x,y,r,f,st){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"'+(st?' stroke="'+st+'" stroke-width="3"':'')+'/>';}
function wide(s,size){var w=0;String(s).split('').forEach(function(ch){w+=ch>='\u1100'?0.96:ch===' '?0.32:/[ijl.,·:;'|()]/.test(ch)?0.36:0.6;});return w*size;}
function wrapText(s,w,size){
  var out=[],cur='';
  function push(word){
    var next=cur?cur+' '+word:word;if(wide(next,size)<=w){cur=next;return;}
    if(cur){out.push(cur);cur='';}
    while(wide(word,size)>w){var k=word.length-1;while(k>1&&wide(word.slice(0,k),size)>w)k--;out.push(word.slice(0,k));word=word.slice(k);}
    cur=word;
  }
  String(s).split(' ').forEach(push);if(cur)out.push(cur);return out;
}
/* 상자 안에 글을 넣는다. 넘치면 줄을 바꾸고, 그래도 넘치면 글자를 조금씩 줄인다. y는 상자의 세로 가운데 */
function fit(x,y,s,w,max,o){
  o=o||{};var size=o.s||19,min=o.min||13,ls=wrapText(s,w,size);
  while(ls.length>max&&size>min){size--;ls=wrapText(s,w,size);}
  if(ls.length>max){ls=ls.slice(0,max);ls[max-1]=ls[max-1].slice(0,-1)+'…';}
  var lh=size*1.36,y0=y-(ls.length-1)*lh/2+size*0.36;
  return ls.map(function(l,i){return T(x,Math.round((y0+i*lh)*10)/10,l,{s:size,c:o.c,b:o.b,a:o.a||'middle'});}).join('');
}
function wrap(h,title,body,note){return {w:1000,h:h,svg:'<svg xmlns="http://www.w3.org/2000/svg" width="1000" height="'+h+'" viewBox="0 0 1000 '+h+'" font-family="'+FONT+'">'+R(0,0,1000,h,'#fff')+T(10,30,title,{s:23,b:1})+body+(note?T(990,h-8,note,{s:16,c:MU,a:'end'}):'')+'</svg>'};}

var A='#1F6F8B',SF='#E8F1F4';
function hbars(title,rows,unit,hi,note){ // rows: [이름, 값, 표시할 글]
  var max=Math.max.apply(null,rows.map(function(r){return r[1];}))||1,h=70+rows.length*50+(note?22:0);
  return wrap(h,title,rows.map(function(r,i){var y=54+i*50,w=Math.max(8,r[1]/max*600);
    return fit(238,y+18,r[0],225,2,{s:20,c:MU,a:'end'})+'<path d="M250 '+y+'h'+(w-4)+'q4 0 4 4v28q0 4 -4 4h-'+(w-4)+'z" fill="'+(hi&&hi(r,i)?OR:A)+'"/>'+T(260+w,y+26,r[2]||fmt(r[1])+unit,{s:20,b:1});}).join(''),note);
}
function heat(title,rows,note){ // rows: [유형, 장소, 건수]
  var types={},places={},m={};
  rows.forEach(function(r){var n=num(r[2]),t=S(r[0],24),p=S(r[1],24);if(!t||!p||n==null)return;types[t]=(types[t]||0)+n;places[p]=(places[p]||0)+n;m[p+'|'+t]=(m[p+'|'+t]||0)+n;});
  function top(o,k){return Object.keys(o).sort(function(a,b){return o[b]-o[a];}).slice(0,k);}
  var c=top(types,5),r=top(places,6);if(c.length<2||r.length<2)return null;
  var max=Math.max.apply(null,Object.keys(m).map(function(k){return m[k];}))||1,cw=Math.floor(830/c.length),b='';
  function mix(k){var t=Math.pow(k/max,.8),a=[236,243,246],z=[17,78,102];return 'rgb('+a.map(function(v,i){return Math.round(v+(z[i]-v)*t);}).join(',')+')';}
  c.forEach(function(t,j){b+=fit(165+j*cw+cw/2,72,t,cw-10,2,{s:18,c:MU});});
  r.forEach(function(p,i){var y=98+i*56;b+=fit(152,y+26,p,142,2,{s:19,a:'end'});c.forEach(function(t,j){var v=m[p+'|'+t]||0,dark=v/max>=.5;b+=R(165+j*cw,y,cw-4,52,v?mix(v):'#F6F8F9',{r:3})+T(165+j*cw+cw/2-2,y+33,v?(v<5?'5 미만':fmt(v)):'–',{s:v&&v<5?16:20,a:'middle',c:dark?'#fff':INK,b:v/max>=.8});});});
  var best=null;Object.keys(m).forEach(function(k){var q=k.split('|');if(r.indexOf(q[0])>=0&&c.indexOf(q[1])>=0&&(!best||m[k]>best.n))best={p:q[0],t:q[1],n:m[k]};});
  var f=wrap(98+r.length*56+34,title,b,note||'색이 진할수록 불편이 몰린 곳');f.best=best;return f;
}
function sumBy(rows){var o={};rows.forEach(function(r){var n=num(r[2]),t=S(r[0],30);if(t.length>=2&&n)o[t]=(o[t]||0)+n;});return Object.keys(o).map(function(k){return [k,o[k]];}).sort(function(a,b){return b[1]-a[1];});}
function small(rows){return rows.map(function(r){return [r[0],r[1],r[1]<5?'5건 미만':fmt(r[1])+'건'];});}
/* 민원 유형별 건수: 엑셀의 건수가 있으면 그것을, 없으면 붙여 넣은 민원을 센 것을 쓴다 */
function vocFig(c,what){
  var a=sumBy(arr((c.orgCopy||{}).vocs)),note='기관이 넣은 자료의 건수';
  if(a.length<2){a=arr(c.vocCopy).slice();note='붙여 넣은 내용을 유형별로 센 건수';}
  a=a.slice(0,7);if(a.length<2||a[0][1]<5)return null; // 모두 5건 미만이면 막대로 견줄 것이 없다
  return hbars(what+' 유형별 건수',small(a),'건',null,note);
}
function facFigs(c){var v=arr((c.orgCopy||{}).vocs);return {voc:vocFig(c,'민원'),heat:heat((c.kind==='tr'?'역·장소별':'시설별')+' 불편 지도 (민원 건수)',v)};}

function pct(vals){var t=0,any=false;vals.forEach(function(v){if(v!=null){t+=v;any=true;}});return any&&t<=1.05?vals.map(function(v){return v==null?null:v*100;}):vals;} // 엑셀의 % 서식은 0.38처럼 읽힌다
var TREND=[['방문자 수','는','만 명'],['숙박방문자 비율','은','%'],['평균 체류시간','은','시간'],['관광소비','는','억 원']];
function trendData(c){
  var rows=arr((c.orgCopy||{}).trend).map(function(r){return {y:num(r[0]),v:[1,2,3,4].map(function(i){return num(r[i]);})};}).filter(function(r){return r.y;}).sort(function(a,b){return a.y-b.y;}).slice(-5);
  var st=rows.map(function(r){return r.v[1];});if(st.every(function(v){return v==null||v<=1;}))rows.forEach(function(r){if(r.v[1]!=null)r.v[1]*=100;});
  return rows;
}
function way(a,b){return b>a*1.005?'up':b<a*0.995?'down':'same';}
function trendFig(rows){
  var use=[0,1,3,2].filter(function(k){return rows.filter(function(r){return r.v[k]!=null;}).length>=2;}).slice(0,2);if(!use.length)return null;
  var b='',W=use.length>1?440:960,dirs=[];
  use.forEach(function(k,p){
    var pts=rows.filter(function(r){return r.v[k]!=null;}),v=pts.map(function(r){return r.v[k];}),lo=Math.min.apply(null,v),hi=Math.max.apply(null,v),pad=(hi-lo)*.25||hi*.1||1,x0=p*520,c=p?OR:A;lo-=pad;
    function X(i){return x0+50+(pts.length>1?i*(W-90)/(pts.length-1):0);}function Y(n){return 250-(n-lo)/((hi+pad*.2)-lo)*130;}
    b+=T(x0+10,76,TREND[k][0]+' ('+TREND[k][2]+')',{s:19,c:MU})+line(x0+10,265,x0+W+5,265,LN)+'<polyline points="'+pts.map(function(r,i){return X(i)+','+Y(r.v[k]);}).join(' ')+'" fill="none" stroke="'+c+'" stroke-width="4" stroke-linejoin="round"/>';
    pts.forEach(function(r,i){b+=dot(X(i),Y(r.v[k]),7,c)+T(X(i),Y(r.v[k])-16,fmt(r.v[k]),{s:19,a:'middle',b:i===pts.length-1})+T(X(i),292,r.y,{s:17,c:MU,a:'middle'});});
    dirs.push([k,way(v[0],v[v.length-1])]);
  });
  var end={up:['늘고','늘었습니다'],down:['줄고','줄었습니다'],same:['비슷하고','비슷합니다']};
  if(dirs.length>1&&dirs[0][1]===dirs[1][1])dirs[1].same=true;
  var title=dirs.map(function(d,i){return TREND[d[0]][0]+(d.same?'도':TREND[d[0]][1])+' '+end[d[1]][i===dirs.length-1?1:0];}).join(' ');
  return wrap(325,title,b,'기관이 넣은 수치 · 세로축은 변화가 보이도록 0부터 시작하지 않음');
}
function shareRows(c,key){var r=arr((c.orgCopy||{})[key]).map(function(x){return [S(x[0],24),num(x[1])];}).filter(function(x){return x[0]&&x[1]!=null;}),p=pct(r.map(function(x){return x[1];}));return r.map(function(x,i){return [x[0],p[i]];});}
function originFig(c){var r=shareRows(c,'origin').sort(function(a,b){return b[1]-a[1];}).slice(0,7);return r.length<2?null:hbars('방문자가 사는 곳',r,'%',null,'기관이 넣은 수치');}
function weekFig(c){
  var d='월화수목금토일',by={};shareRows(c,'week').forEach(function(r){var k=r[0].charAt(0);if(d.indexOf(k)>=0)by[k]=r[1];});
  if(Object.keys(by).length<7)return null;
  var max=Math.max.apply(null,d.split('').map(function(k){return by[k];}))||1,b=line(20,262,980,262,LN);
  d.split('').forEach(function(k,i){var x=55+i*132,h=Math.max(6,by[k]/max*175);b+='<path d="M'+x+' 262v-'+(h-4)+'q0 -4 4 -4h82q4 0 4 4v'+(h-4)+'z" fill="'+(i>4?OR:A)+'"/>'+T(x+45,262-h-10,fmt(by[k])+'%',{s:20,a:'middle',b:i>4})+T(x+45,289,k,{s:19,a:'middle',c:MU});});
  return wrap(322,'요일별 방문자 비중: 토·일요일이 '+fmt(by['토']+by['일'])+'%입니다',b,'기관이 넣은 수치');
}
function journeyFig(j){
  if(j.length!==5)return null;var st=['오기 전','둘러볼 때','저녁','다음 날','지역에서'],ref=['3장','2장','4장','4장','5장'],w=184,gp=17.5,b='';
  j.forEach(function(s,i){var x=5+i*(w+gp),f=s.hot?OR:A;b+='<path d="M'+x+' 60h'+(w-16)+'l16 32l-16 32h-'+(w-16)+(i?'l14 -32z':'z')+'" fill="'+f+'"/>'+T(x+w/2,100,st[i],{s:22,b:1,c:'#fff',a:'middle'})+R(x,140,w-6,118,s.hot?ORS:SF,{r:6})+fit(x+w/2-3,186,s.stuck,w-24,3,{s:20})+T(x+w/2-3,247,ref[i],{s:17,c:MU,a:'middle'});});
  return wrap(290,'관광객의 여정에서 막히는 곳',b,'주황색은 먼저 검토할 곳');
}
function dayFig(sl){
  if(sl.length!==3)return null;function X(h){return 150+(h-9)*(815/25);}var b='';
  [9,12,15,18,21,24,31,34].forEach(function(h){b+=T(X(h),75,(h<=24?h:h-24)+'시',{s:16,c:MU,a:'middle'})+line(X(h),84,X(h),265,LN,1);});b+=T(X(32.5),52,'다음 날',{s:16,c:MU,a:'middle'});
  function seg(y,a,z,t,k){var w=X(z)-X(a)-3,mid=X(a)+w/2;return (k===2?R(X(a),y,w,58,ORS,{r:5,st:OR,d:'7 5'}):R(X(a),y,w,58,k===3?'#A9B4BB':A,{r:5}))+fit(mid,y+29,t,w-8,2,{s:18,b:k===2,c:k===2?'#8A4B0C':k===3?INK:'#fff',min:11});}
  b+=T(135,136,'당일 관광객',{s:19,a:'end',b:1})+seg(101,10,17,'둘러보기',1)+seg(101,17,19,'저녁',1)+seg(101,19,24,'귀가',2);
  b+=T(135,226,'숙박 관광객',{s:19,a:'end',b:1})+seg(191,10,17,'둘러보기',1)+seg(191,17,19,'저녁',1)+seg(191,19,22.8,sl[0].short,2)+seg(191,22.8,30,'숙박',3)+seg(191,30,34,sl[1].short,2);
  return wrap(300,'하루 가운데 비어 있는 시간',b,'주황색 칸이 채울 시간 · 시간대는 이해를 돕기 위한 예시');
}
function mapFig(tasks){
  if(tasks.length<3)return null;var cols=[['now','바로'],['year','1년 안'],['later','중장기']],rows=[['self','공사가 직접'],['together','업소·주민과 함께'],['talk','시·군·구와 협의']],b='',y=96;
  cols.forEach(function(c,j){b+=R(140+j*286,50,282,40,A,{r:4})+T(281+j*286,77,c[1],{s:20,b:1,c:'#fff',a:'middle'});});
  rows.forEach(function(r){
    var cells=cols.map(function(c){return tasks.map(function(t,i){return {t:t,i:i};}).filter(function(q){return q.t.when===c[0]&&q.t.by===r[0];});}),n=Math.max(1,cells[0].length,cells[1].length,cells[2].length),h=n*49+21;
    b+=fit(125,y+h/2-2,r[1],98,2,{s:19,b:1,a:'end'});
    cells.forEach(function(cell,j){b+=R(140+j*286,y,282,h-4,'#F4F8F9',{r:4});cell.forEach(function(q,k){var yy=y+10+k*49,f=q.i<3,x=150+j*286;b+=R(x,yy,262,44,'#fff',{r:6,st:f?OR:'#B8C4CA',sw:f?3:1.5})+dot(x+24,yy+22,14,f?OR:A)+T(x+24,yy+28,q.i+1,{s:17,b:1,c:'#fff',a:'middle'})+fit(x+47,yy+22,q.t.short||q.t.task,208,2,{s:19,a:'start',min:12});});});y+=h;});
  return wrap(y+34,'과제 지도: 언제, 누구와 할 것인가',b,'주황색은 먼저 검토할 과제');
}

/* Civic 그림 */
var CA='#17705F',CS='#E6F2EE';
function areasFig(a){
  if(a.length<2)return null;var w=Math.floor((988-(a.length-1)*9)/a.length),b='';
  a.forEach(function(c,i){var x=6+i*(w+9),f=c.hot?OR:CA,m=x+w/2;b+=R(x,48,w,196,c.hot?ORS:CS,{r:6})+R(x,48,w,64,f,{r:6})+fit(m,80,c.name,w-20,2,{s:20,b:1,c:'#fff'})+fit(m,143,c.tag,w-16,2,{s:22,b:1,c:c.hot?'#8A4B0C':'#0F5A4E',min:15})+fit(m,203,c.short,w-24,3,{s:18});});
  return wrap(276,'구역별로 다르게 나타날 반응',b,a.some(function(c){return c.hot;})?'주황색은 먼저 찾아가 들을 구역':'');
}
function relationFig(items,who){
  items=items.filter(function(x){return x.a&&x.b;});if(!items.length)return null;var b='';
  function box(x,y,s,f,c){return R(x-110,y-36,220,72,f,{r:10})+fit(x,y,s,200,2,{s:19,b:1,c:c});}
  function arrow(y,c,d){return '<line x1="240" y1="'+y+'" x2="760" y2="'+y+'" stroke="'+c+'" stroke-width="3"'+(d?' stroke-dasharray="8 6"':'')+'/><path d="M762 '+y+'l-13 -6v12z M238 '+y+'l13 -6v12z" fill="'+c+'"/>';}
  items.forEach(function(x,i){var y=95+i*110,c=x.gov?CA:OR;b+=arrow(y,c,x.gov)+R(355,y-21,290,42,'#fff',{r:21,st:c})+fit(500,y,x.short||x.issue,270,1,{s:18,b:1,min:12})+box(125,y,x.a,x.gov?CA:CS,x.gov?'#fff':INK)+box(875,y,x.b,CS,INK);});
  var hasG=items.some(function(x){return x.gov;});
  return wrap(58+items.length*110,'누가 누구와 맞서게 되는가',b,'주황 실선은 '+who+' 사이'+(hasG?', 초록 점선은 지자체나 사업자와의 갈등':'의 갈등'));
}
var STEPS={plan:['기본안 작성','안 공개','설명회','확정·공고','시행 직후'],idea:['계획 구상','기본안 작성','안 공개','설명회','확정·공고'],eval:['평가 준비','결과 공개','설명회','보완 계획','다음 시행']};
function stepsFig(st,mode){
  if(st.length!==5)return null;var b='';
  st.forEach(function(c,i){var x=108+i*179;b+='<path d="M'+x+' 48h158l14 24l-14 24h-158'+(i?'l12 -24z':'z')+'" fill="'+CA+'"/>'+T(x+86,79,STEPS[mode][i],{s:20,b:1,c:'#fff',a:'middle'})+R(x,108,170,84,ORS,{r:6})+fit(x+85,150,c.trigger,156,3,{s:18})+R(x,202,170,84,CS,{r:6})+fit(x+85,244,c.prep,156,3,{s:18});});
  b+=fit(98,150,'심해지는 계기',86,2,{s:18,b:1,a:'end',c:'#8A4B0C'})+fit(98,244,'그 전에 할 일',70,2,{s:18,b:1,a:'end',c:'#0F5A4E'});
  return wrap(294,mode==='eval'?'평가 단계별로 갈등이 심해질 수 있는 때':'추진 단계별로 갈등이 심해질 수 있는 때',b);
}
function infoFig(cols,gs){
  gs=gs.filter(function(g){return g.need.length===cols.length;});if(cols.length<3||!gs.length)return null;var cw=Math.floor(812/cols.length),b='';function X(j){return 186+j*cw+cw/2;}
  cols.forEach(function(t,j){b+=fit(X(j),76,t,cw-10,2,{s:18,c:MU});});
  gs.forEach(function(g,i){var y=106+i*46;b+=R(8,y,984,42,i%2?'#fff':'#F4F8F6',{r:4})+fit(178,y+21,g.name,166,2,{s:18,b:1,a:'end'});g.need.forEach(function(v,j){if(v)b+=v===2?dot(X(j),y+21,12,CA):dot(X(j),y+21,10.5,'#fff',CA);});});
  var h=106+gs.length*46+36;b+=dot(640,h-15,9,CA)+T(656,h-9,'가장 먼저 줄 정보',{s:16,c:MU})+dot(820,h-15,8,'#fff',CA)+T(836,h-9,'함께 줄 정보',{s:16,c:MU});
  return wrap(h,'계층별로 필요한 정보',b);
}

/* SVG를 워드에 넣을 PNG로 바꾼다 */
function raster(f){
  return new Promise(function(ok,no){
    var im=new Image();im.onerror=function(){no(new Error('fig'));};
    im.onload=function(){try{var cv=document.createElement('canvas');cv.width=1800;cv.height=Math.round(1.8*f.h);cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);cv.toBlob(function(b){if(!b){no(new Error('fig'));return;}b.arrayBuffer().then(function(a){ok(new Uint8Array(a));},no);},'image/png');}catch(e){no(e);}};
    im.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(f.svg);
  });
}
/* 그림 하나가 실패해도 보고서는 만든다 */
function paint(figs){var out={},ks=Object.keys(figs).filter(function(k){return figs[k];});return Promise.all(ks.map(function(k){return api.raster(figs[k]).then(function(p){out[k]={png:p,w:figs[k].w,h:figs[k].h};},function(){});})).then(function(){return out;});}

/* ---------- 워드 문서의 부품 ---------- */
function picture(D,f,alt){return new D.Paragraph({alignment:D.AlignmentType.CENTER,spacing:{before:140,after:140},children:[new D.ImageRun({type:'png',data:f.png,transformation:{width:600,height:Math.round(600*f.h/f.w)},altText:{title:alt,description:alt,name:alt}})]});}
function kit(D,AC,SOFT,LINE){
  var F='맑은 고딕',W=9026,k={W:W};
  function run(t,o){o=o||{};return new D.TextRun({text:String(t==null?'':t),font:F,size:o.size||22,bold:!!o.bold,color:o.color});}
  var bd={style:D.BorderStyle.SINGLE,size:4,color:LINE},bds={top:bd,bottom:bd,left:bd,right:bd};
  function cell(t,w,o){o=o||{};return new D.TableCell({width:{size:w,type:D.WidthType.DXA},borders:bds,margins:{top:80,bottom:80,left:110,right:110},verticalAlign:o.mid?D.VerticalAlign.CENTER:D.VerticalAlign.TOP,shading:o.fill?{type:D.ShadingType.CLEAR,fill:o.fill,color:'auto'}:undefined,rowSpan:o.span,
    children:[new D.Paragraph({spacing:{after:0,line:300},alignment:o.center?D.AlignmentType.CENTER:D.AlignmentType.LEFT,children:[run(t,{size:o.size||20,bold:o.bold,color:o.color})]})]});}
  function headRow(h,ws,size){return new D.TableRow({tableHeader:true,cantSplit:true,children:h.map(function(t,i){return cell(t,ws[i],{fill:AC,bold:true,color:'FFFFFF',center:true,size:size});})});}
  function tbl(ws,rows){return new D.Table({width:{size:W,type:D.WidthType.DXA},columnWidths:ws,rows:rows});}
  k.run=run;
  k.P=function(t,o){o=o||{};return new D.Paragraph({spacing:{before:o.before||0,after:o.after==null?120:o.after,line:340},keepNext:!!o.keep,children:[run(t,o)]});};
  k.lead=function(t){return k.P(t,{bold:true,color:AC,size:24,keep:true,after:160});};
  k.note=function(t){return k.P(t,{before:80,size:18,color:'5A6670'});};
  k.H1=function(t,pb){return new D.Paragraph({heading:D.HeadingLevel.HEADING_1,pageBreakBefore:!!pb,children:[new D.TextRun({text:t,font:F})]});};
  k.H2=function(t){return new D.Paragraph({heading:D.HeadingLevel.HEADING_2,children:[new D.TextRun({text:t,font:F})]});};
  k.gap=function(){return new D.Paragraph({spacing:{after:100},children:[]});};
  k.bul=function(t){return new D.Paragraph({numbering:{reference:'b',level:0},spacing:{after:60,line:320},children:[run(t)]});};
  k.num=function(b,t){return new D.Paragraph({numbering:{reference:'n',level:0},spacing:{after:100,line:330},children:[run(b+' ',{bold:true}),run(t)]});};
  k.table=function(ws,h,rows,o){o=o||{};var first=o.first!==false;return tbl(ws,[headRow(h,ws,o.size)].concat(rows.map(function(r){return new D.TableRow({cantSplit:true,children:ws.map(function(w,i){return cell(r[i],w,{size:o.size,fill:i===0&&first?SOFT:undefined,bold:i===0&&first,center:arr(o.center).indexOf(i)>=0});})});})));};
  k.ops=function(groups,h){var ws=[1500,5026,2500],rows=[headRow(h||['구분','의견','말할 법한 사람'],ws)];groups.forEach(function(g){g[1].forEach(function(it,i){var r=[];if(!i)r.push(cell(g[0],ws[0],{fill:SOFT,bold:true,span:g[1].length,mid:true,center:true}));r.push(cell(it.t+(it.basis?' (근거: '+it.basis+')':''),ws[1]),cell(it.who,ws[2]));rows.push(new D.TableRow({cantSplit:true,children:r}));});});return tbl(ws,rows);};
  k.box=function(title,lines,c){c=c||{fill:'FFF4D6',ln:'E0B84C'};var b={style:D.BorderStyle.SINGLE,size:6,color:c.ln};return tbl([W],[new D.TableRow({cantSplit:true,children:[new D.TableCell({width:{size:W,type:D.WidthType.DXA},borders:{top:b,bottom:b,left:b,right:b},shading:{type:D.ShadingType.CLEAR,fill:c.fill,color:'auto'},margins:{top:140,bottom:140,left:180,right:180},children:[new D.Paragraph({spacing:{after:80},children:[run(title,{bold:true})]})].concat(lines.map(function(l){return new D.Paragraph({spacing:{after:40,line:310},children:[run(l,{size:20})]});}))})]})]);};
  k.voice=function(t){return k.box('이런 목소리입니다',['“'+t+'”'],{fill:SOFT,ln:AC});};
  k.rule=function(t,o){return new D.Paragraph({spacing:{after:o.after},border:{bottom:{style:D.BorderStyle.SINGLE,size:12,color:AC,space:8}},children:[run(t,o)]});};
  k.doc=function(creator,title,header,margin,ch){
    function lv(f,t){return [{level:0,format:f,text:t,alignment:D.AlignmentType.LEFT,style:{paragraph:{indent:{left:420,hanging:320}}}}];}
    function h(s,b,a,c){return {run:{font:F,size:s,bold:true,color:c},paragraph:{spacing:{before:b,after:a},keepNext:true}};}
    return new D.Document({creator:creator,title:title,styles:{default:{document:{run:{font:F,size:22}},heading1:h(30,360,180,AC),heading2:h(24,260,120,'222222')}},
      numbering:{config:[{reference:'b',levels:lv(D.LevelFormat.BULLET,'•')},{reference:'n',levels:lv(D.LevelFormat.DECIMAL,'%1.')}]},
      sections:[{properties:{page:{margin:margin}},headers:{default:new D.Header({children:[new D.Paragraph({alignment:D.AlignmentType.RIGHT,children:[run(header,{size:17,color:'8A6D1B'})]})]})},
        footers:{default:new D.Footer({children:[new D.Paragraph({alignment:D.AlignmentType.CENTER,children:[new D.TextRun({children:[D.PageNumber.CURRENT],font:F,size:18,color:'5A6670'})]})]})},children:ch.filter(Boolean)}]});
  };
  return k;
}
/* 보고서 맨 앞에 한 번만 넣는 안내. 두 시작 화면의 안내 문구와 같게 */
var NOTE1='AI 시뮬레이션 예시이며 실제 조사가 아닙니다.',NOTE2='시스템 분석 결과가 여론조사, 설문조사를 대체하지는 못합니다. 본 분석은 어떤 집단에게 무엇을 물어야 할지와 놓치기 쉬운 소외계층의 쟁점을 미리 파악해 줌으로써, 정확한 의견 청취 설계뿐만 아니라 실제 계획과 사업 운영 전반의 실효성을 높이는 데 기여합니다.';

/* ---------- 관광공사: 지역 관광활성화 AI 진단보고서 ---------- */
/* 답의 형식은 서버의 관광 보고서 형식과 같다 */
function normTour(d,basis){
  if(!d||typeof d!=='object')return null;
  function o(v){return v&&typeof v==='object'?v:{};}
  function ops(v,n){return arr(v).map(function(x){x=o(x);var b=S(x.basis,20);return {t:bare(S(x.t,160)),who:S(x.who,40),basis:basis.indexOf(b)>=0?b:''};}).filter(function(x){return x.t;}).slice(0,n);}
  function pick(v,list,d0){return list.indexOf(v)>=0?v:d0;}
  var f=o(d.finds),st=o(d.status),a=o(d.sat),p=o(d.pot),y=o(d.stay),r=o(d.res),L=120;
  var q={lead:S(d.lead,L),link:S(d.link,300),tasklead:S(d.tasklead,L),finds:[['만족도:',S(f.sat,200)],['잠재 관광객:',S(f.pot,200)],['숙박:',S(f.stay,200)],['주민:',S(f.res,200)]].filter(function(x){return x[1];}),
    journey:arr(d.journey).map(function(x){x=o(x);return {stuck:S(x.stuck,40),hot:x.hot===true};}).filter(function(x){return x.stuck;}).slice(0,5),
    status:{lead:S(st.lead,L),note:S(st.note,400)},
    sat:{lead:S(a.lead,L),good:ops(a.good,4),bad:ops(a.bad,6),again:ops(a.again,4),voice:bare(S(a.voice,140)),note:S(a.note,400)},
    pot:{lead:S(p.lead,L),why:ops(p.why,6),cond:ops(p.cond,4),types:arr(p.types).map(function(x){x=o(x);return [S(x.type,50),S(x.barrier,120),S(x.message,140)];}).filter(function(x){return x[0]&&x[2];}).slice(0,5)},
    stay:{lead:S(y.lead,L),leave:ops(y.leave,5),miss:ops(y.miss,4),cond:ops(y.cond,4),slots:arr(y.slots).map(function(x){x=o(x);return {short:S(x.short,20)||'비어 있음',gap:S(x.gap,120),idea:S(x.idea,140)};}).filter(function(x){return x.idea;}).slice(0,3)},
    res:{lead:S(r.lead,L),pain:ops(r.pain,5),hope:ops(r.hope,4),cond:ops(r.cond,4),voice:bare(S(r.voice,140)),note:S(r.note,400)},
    tasks:arr(d.tasks).map(function(x){x=o(x);return {task:S(x.task,120),short:S(x.short,30),basis:S(x.basis,20),when:pick(x.when,['now','year','later'],'year'),by:pick(x.by,['self','together','talk'],'self'),who:S(x.who,60),care:S(x.care,120)};}).filter(function(x){return x.task;}).slice(0,9),
    meet:arr(d.meet).map(function(x){x=o(x);return [S(x.group,60),S(x.question,160),S(x.tasks,20)];}).filter(function(x){return x[0]&&x[1];}).slice(0,8)};
  return q.lead&&q.sat.bad.length&&q.pot.why.length&&q.stay.leave.length&&q.res.pain.length&&q.tasks.length>=3&&q.meet.length?q:null;
}
var WHEN={now:'바로',year:'1년 안',later:'중장기'};
/* 고령·장애 고객 관점과 침묵 집단 표. 공단·교통공사 보고서도 함께 쓴다 */
var SILENT='의견이 빠지기 쉬운 집단입니다. 근거 자료가 없는 집단은 의견을 만들지 않았습니다. 직접 만나서 들어야 합니다.';
function vulTable(k,rows){return k.table([1700,4926,2400],['집단','의견','말할 법한 사람'],rows);}
function silentTable(k,rows){return k.table([1900,1500,2926,2700],['집단','근거','확인할 질문','만나는 방법'],rows);}
function tour(D,c,rep,model,must,extra,more){
  more=more||{};
  var org=c.orgCopy||{},vocs=arr(org.vocs),tr=trendData(c);
  return paint({journey:journeyFig(rep.journey),trend:trendFig(tr),voc:vocFig(c,'관광객 VOC'),heat:heat('장소별 불편 지도 (VOC 건수)',vocs),origin:originFig(c),day:dayFig(rep.stay.slots),week:weekFig(c),map:mapFig(rep.tasks)}).then(function(G){
    var k=kit(D,'1F6F8B','E8F1F4','B8C4CA'),ch=[],P=k.P,H1=k.H1,H2=k.H2,gray='5A6670',title=c.org+' 지역 관광활성화 AI 진단보고서';
    function add(){for(var i=0;i<arguments.length;i++)if(arguments[i])ch.push(arguments[i]);}
    function fig(key,alt){return G[key]?picture(D,G[key],alt):null;}
    function groups(a){return a.filter(function(x){return x[1].length;});}
    add(new D.Paragraph({spacing:{before:1800,after:200},children:[k.run('AI 페르소나 인사이트 : B2C (베타)',{size:24,color:'1F6F8B',bold:true})]}),
      new D.Paragraph({spacing:{after:160},children:[k.run(c.org,{size:36,bold:true,color:'1F6F8B'})]}),k.rule('지역 관광활성화 AI 진단보고서',{size:50,bold:true,after:600}),
      k.box(NOTE1,[NOTE2,'수치는 공사가 넣은 자료에서만 가져왔습니다.','개인정보, 기관의 민감 정보, 보안상 문제가 될 수 있는 정보는 분석하지 않았고 포함하지 않았습니다.']),
      P('점검 분야: '+c.fac.name,{before:600,size:20,color:gray,after:60}),c.change?P('검토 중인 변경안: '+c.change,{size:20,color:gray,after:60}):null,
      P('의견을 나눈 집단: 당일 관광객, 숙박 관광객, 잠재 관광객, 지역 주민',{size:20,color:gray,after:60}),P('반영한 기관 자료: '+(c.dataSummary||'없음'),{size:20,color:gray,after:60}),P('작성 일시: '+c.nowText+' · 사용 모델: '+model,{size:20,color:gray}));
    // 요약
    add(H1('요약',true),k.lead(rep.lead),fig('journey','관광객의 여정에서 막히는 곳'),H2('핵심 발견'));rep.finds.forEach(function(x){add(k.num(x[0],x[1]));});
    add(H2('먼저 검토할 과제'),k.table([700,4726,1500,2100],['순서','과제','시기','맡을 곳'],rep.tasks.slice(0,3).map(function(t,i){return [i+1,t.task,WHEN[t.when],t.who];}),{center:[0,2]}),rep.link?P(rep.link,{before:200}):null);
    // 1. 현황
    add(H1('1. 지역 관광 현황',true),rep.status.lead?k.lead(rep.status.lead):null);
    if(tr.length){
      var a=tr[tr.length-2],b=tr[tr.length-1];add(H2('방문과 소비의 변화'),fig('trend','방문과 소비의 추이'));
      if(a){var rows=TREND.map(function(t,i){var x=a.v[i],y=b.v[i],u=t[2]==='%'?'%':' '+t[2];if(x==null||y==null)return null;var df=y-x,w=way(x,y),ch0=w==='same'?'비슷함':t[2]==='%'?fmt(Math.abs(df))+'%포인트':t[2]==='시간'?fmt(Math.abs(df))+'시간':x?fmt(Math.abs(df/x*100))+'%':'';return [t[0],fmt(x)+u,fmt(y)+u,ch0+(w==='same'?'':w==='up'?' 증가':' 감소')];}).filter(Boolean);
        if(rows.length)add(k.table([3426,1800,1800,2000],['항목',a.y+'년',b.y+'년','변화'],rows,{center:[1,2,3]}));}
      add(k.note('공사가 넣은 수치입니다. 해마다 같은 출처의 자료를 넣으면 변화를 비교할 수 있습니다.'));
    }
    add(H2('공사가 넣은 관광객 VOC'),fig('voc','VOC 유형별 건수'));
    var vr=vocs.filter(function(r){return S(r[0],60).length>=2;});
    if(vr.length)add(k.table([2200,1700,1126,4000],['유형','장소','건수','주요 내용'],vr.map(function(r){var n=num(r[2]);return [r[0],r[1],n!=null&&n<5?'5 미만':r[2],[r[4],r[3]?'('+r[3]+')':''].filter(Boolean).join(' ')];}),{center:[2]}));
    else if(arr(c.vocCopy).length)add(k.table([5026,4000],['유형','건수'],c.vocCopy.map(function(x){return [x[0],x[1]<5?'5 미만':x[1]];}),{center:[1]}),k.note('붙여 넣은 내용은 유형별 건수만 싣고 문장은 옮기지 않았습니다.'));
    if(arr(org.sat).length)add(H2('만족도'),k.table([3000,4026,2000],['분야','항목','점수(100점)'],org.sat,{center:[2]}));
    if(arr(org.works).length)add(H2('추진 중인 사업'),k.table([3000,4226,1800],['사업 이름','내용','시기'],org.works));
    if(rep.status.note)add(P(rep.status.note,{before:200}));
    // 2~5장
    add(H1('2. 기존 관광객 만족도 제고',true),rep.sat.lead?k.lead(rep.sat.lead):null,fig('heat','장소별 불편 지도'));
    var hb=G.heat&&heat('',vocs).best;if(hb)add(P('넣은 자료에서는 '+hb.p+'의 '+hb.t+' 건수가 가장 많습니다.',{after:200}));
    add(k.ops(groups([['만족한 점',rep.sat.good],['불만족한 점',rep.sat.bad],['다시 올 조건',rep.sat.again]])),k.gap(),rep.sat.voice?k.voice(rep.sat.voice):null,rep.sat.note?P(rep.sat.note,{before:200}):null);
    add(H1('3. 잠재 관광객 유치',true),rep.pot.lead?k.lead(rep.pot.lead):null,fig('origin','방문자가 사는 곳'),k.ops(groups([['찾지 않는 이유',rep.pot.why],['오게 될 조건',rep.pot.cond]])));
    if(rep.pot.types.length)add(H2('유형별로 통할 메시지'),k.table([2600,3213,3213],['유형','걸림돌','알릴 내용'],rep.pot.types));
    add(H1('4. 숙박 관광객 확대',true),rep.stay.lead?k.lead(rep.stay.lead):null,fig('day','하루 가운데 비어 있는 시간'),k.ops(groups([['당일로 돌아가는 이유',rep.stay.leave],['묵어 본 뒤의 아쉬움',rep.stay.miss],['하루 더 묵을 조건',rep.stay.cond]])));
    if(rep.stay.slots.length===3)add(H2('비어 있는 시간과 채울 방법'),k.table([2200,3413,3413],['시간','지금의 빈틈','검토할 방안'],rep.stay.slots.map(function(s,i){return [['저녁 식사 뒤','다음 날 아침','체크아웃 뒤'][i],s.gap||s.short,s.idea];})));
    add(H1('5. 지역 주민의 니즈와 불만',true),rep.res.lead?k.lead(rep.res.lead):null,fig('week','요일별 방문자 비중'),k.ops(groups([['겪는 불편',rep.res.pain],['거는 기대',rep.res.hope],['반길 조건',rep.res.cond]])),k.gap(),rep.res.voice?k.voice(rep.res.voice):null,rep.res.note?P(rep.res.note,{before:200}):null);
    // 6~7장
    add(H1('6. 실행 과제',true),rep.tasklead?k.lead(rep.tasklead):null,fig('map','과제 지도'),k.table([600,2726,1100,1000,1500,2100],['번호','과제','근거','시기','맡을 곳','함께 살필 점'],rep.tasks.map(function(t,i){return [i+1,t.task,t.basis,WHEN[t.when],t.who,t.care];}),{size:18,center:[0,3]}));
    add(H1('7. 현장에서 확인할 질문',true),k.lead('과제를 정하기 전에 아래 집단을 만나 의견이 실제로 그러한지 확인합니다.'),k.table([2900,4726,1400],['만날 집단','물어볼 것','관련 과제'],rep.meet,{center:[2]}));
    if(arr(extra).length)add(H2('놓치기 쉬운 의견'),P('위 결과에서 빠져 있던 의견을 더 찾았습니다.'),k.table([3526,2000,3500],['의견','말할 법한 사람','확인할 질문'],extra.map(function(x){return [x.t,x.who,x.ask];})));
    if(arr(must).length)add(H2('직접 확인이 필요한 의견'),P('겪는 사람이 적어도 놓치면 피해가 클 수 있는 의견을 골랐습니다. 여기에 없는 의견도 실제로 확인해야 합니다.'),k.table([1700,4326,3000],['집단','의견','말할 법한 사람'],must));
    if(arr(more.vul).length)add(H2(more.vulName+' 관점의 의견'),vulTable(k,more.vul));
    if(arr(more.silent).length)add(H2('침묵 집단 점검'),P(SILENT),silentTable(k,more.silent));
    add(H2('활용 방법'),k.bul('사업계획을 세울 때 6장의 과제를 후보로 놓고 예산과 시기를 정합니다.'),k.bul('만족도 조사를 할 때 2장부터 5장의 의견을 문항 후보로 씁니다.'),k.bul('같은 양식으로 해마다 만들면 VOC와 통계가 어떻게 달라졌는지 비교할 수 있습니다.'));
    return {doc:k.doc('AI 페르소나 인사이트 : B2C (베타)',title,'AI 페르소나 인사이트 : B2C',{top:1440,bottom:1300,left:1440,right:1440},ch),name:title+'.docx'};
  });
}

/* ---------- Civic: 시민 보이스 리포트 ---------- */
/* 답의 형식은 서버의 보고서 형식과 같다 */
function normCivic(d){
  if(!d||typeof d!=='object')return null;
  function o(v){return v&&typeof v==='object'?v:{};}
  function rows(v,keys,n,len){return arr(v).map(function(x){x=o(x);return keys.map(function(k){return S(x[k],len||160);});}).filter(function(r){return r[0]&&r[1];}).slice(0,n);}
  var e=o(d.expect),c=o(d.conflict),p=o(d.oppose),x=o(d.explain),r=o(d.care),m=o(d.meet),L=120,ways=['설명','계획 보완','절차 보완'];
  var cols=arr(x.cols).map(function(t){return S(t,24);}).filter(Boolean).slice(0,6);
  var q={lead:S(d.lead,L),core:rows(d.core,['react','prep'],4),
    expect:{lead:S(e.lead,L),areas:arr(e.areas).map(function(a){a=o(a);return {name:S(a.name,30),tag:S(a.tag,24),short:S(a.short,50),hot:a.hot===true};}).filter(function(a){return a.name&&a.tag;}).slice(0,4),
      items:[['기대',e.hope],['걱정',e.worry],['받아들일 조건',e.cond]].map(function(g){return [g[0],arr(g[1]).map(function(t){t=o(t);return {t:bare(S(t.t,160)),who:S(t.who,50)};}).filter(function(t){return t.t;}).slice(0,3)];}).filter(function(g){return g[1].length;})},
    conflict:{lead:S(c.lead,L),items:arr(c.items).map(function(t){t=o(t);return {a:S(t.a,30),b:S(t.b,30),short:S(t.short,30),gov:t.gov===true,issue:S(t.issue,80),trigger:S(t.trigger,160),prevent:S(t.prevent,160)};}).filter(function(t){return t.issue&&t.trigger;}).slice(0,4),
      steps:arr(c.steps).map(function(t){t=o(t);return {trigger:S(t.trigger,40),prep:S(t.prep,40)};}).filter(function(t){return t.trigger&&t.prep;}).slice(0,5)},
    oppose:{lead:S(p.lead,L),items:rows(p.items,['part','why','way','prep'],5).map(function(t){if(ways.indexOf(t[2])<0)t[2]=/절차/.test(t[2])?ways[2]:/설명/.test(t[2])?ways[0]:ways[1];return t;})},
    explain:{lead:S(x.lead,L),cols:cols,groups:arr(x.groups).map(function(g){g=o(g);return {name:S(g.name,30),need:arr(g.need).slice(0,cols.length).map(function(v){return v===2||v===1?v:0;}),miss:S(g.miss,160),how:S(g.how,160)};}).filter(function(g){return g.name&&g.how;}).slice(0,6)},
    care:{lead:S(r.lead,L),items:rows(r.items,['group','what','how'],5),words:rows(r.words,['bad','read','good'],4)},
    meet:{lead:S(m.lead,L),items:rows(m.items,['group','question'],6)}};
  return q.lead&&q.core.length&&q.expect.items.length&&q.conflict.items.length&&q.oppose.items.length&&q.explain.groups.length&&q.care.items.length&&q.meet.items.length?q:null;
}
/* 화면의 목소리에서 구역이 겹치지 않게 고루 여섯 개를 고른다 */
function pickVoices(list){
  var by={},keys=[],out=[],i;arr(list).forEach(function(v){var m=/^\[([^\]·|]+)[^\]]*\]\s*(.+)$/.exec(v),k=m?m[1].trim():'';if(!m)return;if(!by[k]){by[k]=[];keys.push(k);}by[k].push(v);});
  for(i=0;out.length<6&&i<20;i++)keys.forEach(function(k){if(out.length<6&&by[k][i])out.push(by[k][i]);});
  return out.map(function(v){var m=/^\[([^\]]+)\]\s*(.+)$/.exec(v);return '“'+bare(m[2])+'” ('+m[1]+')';});
}
/* c: 화면의 값, o: {title, people, must, voices, data, model} */
function civic(D,c,rep,o){
  var W=o.people,mode=c.stage.id==='eval'?'eval':c.gist?'plan':'idea';
  return paint({areas:areasFig(rep.expect.areas),relation:relationFig(rep.conflict.items,W),steps:stepsFig(rep.conflict.steps,mode),info:infoFig(rep.explain.cols,rep.explain.groups)}).then(function(G){
    var k=kit(D,'17705F','E6F2EE','BCCBC6'),ch=[],H1=k.H1,H2=k.H2,gray='5F6D70',sz={size:19},plain={size:19,first:false};
    function add(){for(var i=0;i<arguments.length;i++)if(arguments[i])ch.push(arguments[i]);}
    function fig(key,alt){return G[key]?picture(D,G[key],alt):null;}
    function lead(t){return t?k.lead(t):null;}
    add(new D.Paragraph({spacing:{after:60},children:[k.run('AI 페르소나 인사이트 : Civic (베타)',{size:22,color:'17705F',bold:true})]}),new D.Paragraph({spacing:{after:80},children:[k.run(o.title,{size:48,bold:true})]}),
      k.rule(c.region+' · 안건: '+c.agenda.name+' · 추진 단계: '+c.stage.name,{size:21,color:gray,after:200}),
      k.box(NOTE1,[NOTE2,c.gist?'안건의 요지: '+c.gist:mode==='idea'?'계획안이 정해지기 전이어서, 지금의 불편과 바람을 중심으로 예측했습니다.':'','넣은 자료: '+(o.data||'없음')+' · 작성 일시: '+c.nowText+' · 사용 모델: '+o.model].filter(Boolean)),
      H1('1. 한눈에 보기'),lead(rep.lead),k.table([4513,4513],['예상되는 핵심 반응','먼저 준비할 일'],rep.core,plain));
    var rows=[];rep.expect.items.forEach(function(g){g[1].forEach(function(t){rows.push([g[0],t.t,t.who]);});});
    add(H1('2. 예상되는 반응',true),lead(rep.expect.lead),fig('areas','구역별로 다르게 나타날 반응'),k.table([1300,4326,3400],['구분','예상되는 반응','말할 법한 '+W],rows,sz));
    var v=pickVoices(o.voices);if(v.length>1){var vr=[];for(var i=0;i+1<v.length;i+=2)vr.push([v[i],v[i+1]]);add(H2('한 문장 '+W+' 보이스'),k.table([4513,4513],['이런 말을 할 수 있습니다','이런 말도 나올 수 있습니다'],vr,plain));}
    add(H1('3. 갈등이 심해질 수 있는 부분',true),lead(rep.conflict.lead),fig('relation','누가 누구와 맞서게 되는가'),k.table([2000,3513,3513],['갈등 지점','심해지는 계기','그 전에 할 일'],rep.conflict.items.map(function(x){return [x.issue,x.trigger,x.prevent];}),sz),fig('steps','단계별로 갈등이 심해질 수 있는 때'));
    add(H1('4. 반대가 심해질 수 있는 부분',true),lead(rep.oppose.lead),k.table([1850,2776,1500,2900],[mode==='idea'?'이렇게 정하면':mode==='eval'?'시행된 부분':'계획의 부분',mode==='eval'?'반발하는 이유':'반대하는 이유','푸는 방법','준비할 내용'],rep.oppose.items,sz));
    add(H1('5. 충분한 설명이 필요한 계층'),lead(rep.explain.lead),fig('info','계층별로 필요한 정보'),k.table([1800,3613,3613],['계층','오해하거나 놓치기 쉬운 점','전달 방법과 시점'],rep.explain.groups.map(function(g){return [g.name,g.miss,g.how];}),sz));
    add(H1('6. 세심하게 다뤄야 할 계층'),lead(rep.care.lead),k.table([1900,3563,3563],['계층','세심하게 살필 내용','배려할 방법'],rep.care.items,sz));
    if(rep.care.words.length)add(H2('피해야 할 표현과 바꿔 쓸 표현'),k.table([2700,3126,3200],['피해야 할 표현',W+'이 읽는 뜻','바꿔 쓸 표현'],rep.care.words,plain));
    add(H1('7. 의견청취 준비'),lead(rep.meet.lead),k.table([600,3000,5426],['순서','먼저 만날 집단','물어볼 질문'],rep.meet.items.map(function(x,i){return [i+1,x[0],x[1]];}),{size:19,center:[0]}));
    if(arr(o.extra).length)add(H2('놓치기 쉬운 의견'),k.P('위 결과에서 빠져 있던 의견을 더 찾았습니다.'),k.table([3526,2000,3500],['의견','말할 법한 사람','확인할 질문'],o.extra.map(function(x){return [x.t,x.who,x.ask];}),sz));
    if(arr(o.must).length)add(H2('직접 확인이 필요한 의견'),k.P('겪는 사람이 적어도 놓치면 피해가 클 수 있는 의견을 골랐습니다. 여기에 없는 의견도 실제로 확인해야 합니다.'),k.table([5526,3500],['의견','겪거나 바라는 사람'],o.must,sz));
    return {doc:k.doc('AI 페르소나 인사이트 : Civic (베타)',o.title,'AI 페르소나 인사이트 : Civic',{top:1250,bottom:1150,left:1440,right:1440},ch),name:o.title+'.docx'};
  });
}
var api={SILENT:SILENT,vulTable:vulTable,silentTable:silentTable,normTour:normTour,normCivic:normCivic,tour:tour,civic:civic,facFigs:facFigs,paint:paint,picture:picture,raster:raster};
window.EUSReport=api;
})();
