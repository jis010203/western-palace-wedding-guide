const $ = s => document.querySelector(s);
const movie = $('#movie'), play = $('#start');
movie.muted = true;
function resume() {
  movie.play().catch(() => {play.hidden = !movie.paused || !!movie.error});
}
play.onclick = resume;
movie.onplaying = () => play.hidden = true;
movie.onended = () => {play.textContent = '↻ 다시 보기'; play.hidden = false};
movie.onerror = () => {play.hidden = true; $('#error').hidden = false};
if (movie.error) movie.onerror();
else resume();
const chapters = [...document.querySelectorAll('[data-time]')];
chapters.forEach(btn => btn.onclick = () => {
  movie.currentTime = +btn.dataset.time;
  resume();
  movie.scrollIntoView({block:'nearest'});
});
movie.ontimeupdate = () => chapters.forEach((b,i) => b.classList.toggle('active',
  movie.currentTime >= +b.dataset.time && (!chapters[i+1] || movie.currentTime < +chapters[i+1].dataset.time)));
const dialog = $('dialog'), detail = $('#detail');
$('#close').onclick = () => dialog.close();
dialog.onclick = e => {if(e.target === dialog) dialog.close()};
function show(html) {
  detail.innerHTML = html;
  if(!dialog.open) dialog.showModal();
}
let timer;
async function copy(address, navi=false, link=false) {
  let ok=false;
  try {await navigator.clipboard.writeText(address); ok=true} catch {
    const t=document.createElement('textarea');
    t.value=address;
    (dialog.open ? dialog : document.body).append(t);
    t.select();
    try {ok=document.execCommand('copy')} catch {}
    t.remove();
  }
  if(!ok || navi) {
    show('<h3>'+(ok?'주소를 복사했습니다':'아래 주소를 길게 눌러 복사해 주세요')+'</h3><p id="copied"></p>'+
      (navi?'<p>카카오내비 앱을 열고 검색창에 주소를 붙여 넣어 주세요.</p><a class="tel" target="_blank" rel="noopener" href="https://map.kakao.com/link/to/1219716588">카카오맵 길찾기</a>':''));
    $('#copied').textContent=address;
    return;
  }
  $('#toast').textContent=link?'안내 링크를 복사했습니다':'주소를 복사했습니다';
  clearTimeout(timer);
  timer=setTimeout(()=>$('#toast').textContent='',2300);
}
const guideUrl = new URL('./', location.href).href;
if (/^#[a-f0-9]{32}$/i.test(location.hash)) {
  history.replaceState(null, '', guideUrl);
}
$('#share').onclick=()=>copy(guideUrl,false,true);
$('.wedding a').onclick=e=>{
  e.preventDefault();
  $('#venue').scrollIntoView();
};
document.querySelectorAll('.address').forEach(row=>{
  const address=row.textContent;
  row.insertAdjacentHTML('beforeend','<button><svg><use href="#copy"/></svg>주소 복사</button>');
  row.querySelector('button').onclick=()=>copy(address);
  if(row.closest('.parking')) $('.parking nav button').onclick=()=>copy(address,true);
});
const steps=[
 ['지하 2층 A구역에 주차','<strong>연두색 A05 기둥</strong> 근처에 주차해 주세요.'],
 ['A동 입구로 들어가세요','엘리베이터를 타지 말고 <strong>지하철 연결 통로</strong>로 가세요.'],
 ['만남의 광장을 지나세요','<strong>만남의 광장</strong> 표지판을 따라 복도를 직진하세요.'],
 ['갈산역 2번 출구로 나오세요','에스컬레이터로 올라와 <strong>왼쪽 뒤로 돌아</strong> 직진하세요.'],
 ['오른쪽 골목으로 들어가세요','웨스턴팰리스에 도착하면 <strong>7층 웨스턴홀</strong>로 와 주세요.'],
 ['1층에서 주차 등록','웨딩홀 <strong>1층에서 차량을 등록</strong>하시면 3시간 무료입니다.']
];
steps.forEach(([title,desc],i)=>{
 const li=document.createElement('li');
 const photo='<img loading="lazy" width="640" height="360" src="photos/'+(i+1)+'.jpg" alt="'+title+' 안내 영상 장면">';
 li.innerHTML='<h3><span aria-hidden="true">'+(i+1)+'</span>'+title+'</h3><p>'+desc+'</p><button aria-label="'+title+' 사진 확대">'+photo+'</button>';
 li.querySelector('button').onclick=()=>show(photo+'<h3>'+title+'</h3><p>'+desc+'</p>');
 $('ol').append(li);
});
