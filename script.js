'use strict';
const $ = selector => document.querySelector(selector);
const all = selector => [...document.querySelectorAll(selector)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const projects = all('.story');
const home = $('#home');
const reader = $('#reader');
const navNext = $('#next-case');
const dialog = $('#lightbox');
const pageName = document.title;
const photos = all('.photo');
const activePhoto = () => $('.photo[data-slot=middle]');
const fan = $('.fan');
const caption = $('#fan-caption');
const slots = ['left', 'middle', 'right'];
function fanTo(photo) {
  const index = photos.indexOf(photo);
  photos.forEach((item, i) => {
    item.dataset.slot = slots[(i - index + 4) % 3];
    item.setAttribute('aria-label', item.dataset.title + (i === index ? ' 프로젝트 열기' : ' 미리보기'));
  });
  caption.href = photo.getAttribute('href');
  caption.textContent = photo.dataset.title;
}
function cycle(direction) {
  fanTo(photos[(photos.indexOf(activePhoto()) + direction + photos.length) % photos.length]);
}
$('#fan-prev').addEventListener('click', () => cycle(-1));
$('#fan-next').addEventListener('click', () => cycle(1));
$('.showcase').addEventListener('keydown',event=>{
  if(event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    cycle(event.key === 'ArrowLeft' ? -1 : 1);
    if (fan.contains(document.activeElement)) activePhoto().focus({preventScroll:true});
  }
});
let touchStart, swiped=false;
fan.addEventListener('touchstart', e => {
  touchStart = e.touches.length===1 ? e.touches[0] : null;
  swiped=false;
},{passive:true});
fan.addEventListener('touchend',e=>{
  if(!touchStart) return;
  const dx=e.changedTouches[0].clientX-touchStart.clientX,dy=e.changedTouches[0].clientY-touchStart.clientY;
  if(Math.abs(dx)>44 && Math.abs(dx)>Math.abs(dy)*1.5) {
    cycle(dx<0?1:-1);
    swiped=true;
    setTimeout(()=>{swiped=false},380);
  }
  touchStart=null;
},{passive:true});
photos.forEach(photo => photo.addEventListener('click',e => {
  if (swiped || (photo !== activePhoto() && !e.ctrlKey && !e.metaKey && !e.shiftKey)) {
    e.preventDefault();
    if (!swiped) fanTo(photo);
  }
}));
const buttons = all('[data-filter]');
buttons.forEach(button=>button.addEventListener('click',()=>{
  buttons.forEach(b=>b.setAttribute('aria-pressed',String(button===b)));
  const filter=button.dataset.filter;
  all('.work').forEach(work=>{
    work.hidden = filter!=='all' && !work.dataset.type.split(' ').includes(filter);
  });
  $('#counter').textContent = String(all('.work:not([hidden])').length).padStart(2,'0');
}));

// Keep the case URLs from the previous portfolio. Each case is now a focused reading view.
const cases = new Map(projects.map(item=>['#'+item.id,item]));
history.scrollRestoration = 'manual';
function render(hash,restoreY) {
  if(dialog.open) dialog.close();
  const active=cases.get(hash);
  const isCase=!!active;
  const wasCase=!reader.hidden;
  const currentProject = projects.find(item=>!item.hidden);
  const footerOnCase = hash==='#next' && wasCase;
  if(!footerOnCase) {
    home.hidden=isCase;
    reader.hidden=!isCase;
    projects.forEach(p=>p.hidden=p!==active);
    document.title=active ? active.dataset.name+' — 홍요한' : pageName;
    if (active) {
      $('#project-category').textContent=active.dataset.label;
      const following=projects[(projects.indexOf(active)+1)%projects.length];
      navNext.href='#'+following.id;
      navNext.querySelector('strong').textContent=following.dataset.name;
    }
  }
  const destination = !isCase && hash ? document.getElementById(hash.slice(1)) : null;
  const instant = !hash || isCase || wasCase || reduced.matches || restoreY!==undefined;
  const scrollTarget = restoreY ?? (destination && destination.id!=='top' ? window.scrollY+destination.getBoundingClientRect().top-$('.masthead').offsetHeight : 0);
  window.scrollTo({top:Math.max(0,scrollTarget),behavior:instant?'instant':'smooth'});
  if (active && active !== currentProject) {
    const title=active.querySelector('h1');
    title.tabIndex=-1;
    title.focus({preventScroll:true});
  } else if (destination && restoreY===undefined) {
    if (destination.id!=='top') destination.tabIndex=-1;
    destination.focus({preventScroll:true});
  }
}
document.addEventListener('click',e=>{
  const link=e.target.closest('a[href^="#"]');
  if(!link||e.defaultPrevented||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button!==0)return;
  const hash=link.getAttribute('href');
  if(!document.getElementById(hash.slice(1)))return;
  e.preventDefault();
  if (hash==='#next' && !reader.hidden) {
    $('#next').scrollIntoView({behavior:reduced.matches?'instant':'smooth'});
    return;
  }
  if (location.hash!==hash) {
    history.replaceState({y:scrollY},'',location.href);
    history.pushState({},'',hash);
  }
  render(hash);
});
window.addEventListener('popstate',event=>render(location.hash,event.state?.y));
render(location.hash,location.hash&&!cases.has(location.hash)?undefined:0);
if (cases.has(location.hash)) window.addEventListener('load',()=>{if (cases.has(location.hash)) window.scrollTo(0,0)},{once:true});

const gifNumbers=new Set([1,2,4,5,6,8,10]);
const labels=['브랜드 히어로','제품 주요 기능','블랙과 화이트','흡입력과 모터','580g 초경량','배터리','스틱과 핸디','노즐 구성','셀프 스탠딩','C타입 충전','스웨이드 파우치','필터 관리','KC 인증','패키지 구성품','제품 사양','연장관'];
const gallery=$('#vacuum-gallery');
const galleryLinks=[];
const toggle=$('#motion-toggle');
let playing=!reduced.matches;
for(let n=1;n<=16;n++) {
  const id=String(n).padStart(2,'0');
  const base='assets/vacuum-'+id;
  const animated=gifNumbers.has(n);
  const figure=document.createElement('figure');
  const anchor=document.createElement('a');
  const img=document.createElement('img');
  const label=document.createElement('figcaption');
  anchor.href=base+(animated?'.gif':'.webp');
  anchor.dataset.gallery='vacuum';
  anchor.dataset.title=labels[n-1];
  anchor.setAttribute('aria-label',labels[n-1]+' 확대');
  img.alt='오베닉 청소기 · '+labels[n-1];
  img.loading='lazy';
  img.src=base+'.webp';
  if(animated){
    img.dataset.animated=base+'.gif';
    img.dataset.still=base+'.webp';
    const badge=document.createElement('span');
    badge.textContent='GIF';
    badge.className='gif-marker';
    anchor.append(badge);
  }
  anchor.append(img);
  label.textContent=labels[n-1];
  figure.append(anchor,label);
  gallery.append(figure);
  galleryLinks.push(anchor);
}
function setMotion(value) {
  playing=value;
  all('.vacuum img[data-animated]').forEach(img=>{
    const path=playing ? img.dataset.animated : img.dataset.still;
    if (path!==img.getAttribute('src')) img.src=path;
  });
  toggle.setAttribute('aria-pressed',String(playing));
  toggle.textContent=playing?'모션 정지':'모션 재생';
  if(dialog.open && dialog.dataset.group==='vacuum') showImage(current);
}
setMotion(playing);
toggle.addEventListener('click',()=>setMotion(!playing));
reduced.addEventListener('change',()=>setMotion(!reduced.matches));

let group=[],current=0,trigger;
const image=$('#lightbox-image');
const prev=$('#lightbox-prev'),next=$('#lightbox-next');
function showImage(i) {
  if(i<0 || i>=group.length) return;
  current=i;
  const item=group[i], source=item.querySelector('img');
  image.src=source?.dataset.animated&&!playing ? source.dataset.still : item.href;
  image.alt=item.dataset.alt||source?.alt||item.dataset.title;
  $('#lightbox-title').textContent=item.dataset.title+(group.length>1?'  ·  '+(i+1)+' / '+group.length:'');
  prev.hidden=next.hidden=group.length<2;
  prev.disabled=i===0;
  next.disabled=i===group.length-1;
  $('#view-area').scrollTop=0;
}
document.addEventListener('click',e=>{
  const link=e.target.closest('a[data-gallery]');
  if (!link||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||!dialog.showModal) return;
  e.preventDefault();
  trigger=link;
  const key=link.dataset.gallery;
  dialog.dataset.group=key;
  group=key==='vacuum'?galleryLinks:all('a[data-gallery]').filter(a=>a.dataset.gallery===key);
  showImage(group.findIndex(a=>a.href===link.href));
  dialog.showModal();
  document.body.classList.add('modal-open');
  $('#lightbox-close').focus();
});
prev.addEventListener('click',()=>showImage(current-1));
next.addEventListener('click',()=>showImage(current+1));
$('#lightbox-close').addEventListener('click',()=>dialog.close());
dialog.addEventListener('keydown',e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight') {
    e.preventDefault();
    showImage(current+(e.key==='ArrowLeft'?-1:1));
  }
});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
dialog.addEventListener('close',()=>{
  document.body.classList.remove('modal-open');
  image.removeAttribute('src');
  trigger?.focus({preventScroll:true});
});
let copyTimer;
$('#copy-email').addEventListener('click',async()=>{
  const status=$('#copied'),link=$('.contacts a');
  try {
    await navigator.clipboard.writeText(link.textContent);
    status.textContent='이메일을 복사했어요';
  } catch {
    const range=document.createRange();
    range.selectNodeContents(link);
    const selection=getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    status.textContent='주소를 선택했어요. 복사해 주세요.';
  }
  clearTimeout(copyTimer);
  copyTimer=setTimeout(()=>status.textContent='',2600);
});
document.fonts.ready.then(()=> {
  if (['#cases','#capabilities','#position','#workflow','#next'].includes(location.hash) && !history.state?.y) {
    const section=document.getElementById(location.hash.slice(1));
    window.scrollTo({top:section.getBoundingClientRect().top+scrollY-$('.masthead').offsetHeight,behavior:'instant'});
  }
});
