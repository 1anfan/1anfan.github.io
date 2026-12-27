'use strict';
document.documentElement.classList.add('js');
const menuButton = document.querySelector('.menu-btn');
const menu = document.querySelector('#menu');
function setMenu(open) {
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? '收起导航' : '展开导航');
}
menuButton.addEventListener('click', () => setMenu(menuButton.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', event => {
  if (!menuButton.contains(event.target)) setMenu(false);
});
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuButton.getAttribute('aria-expanded') === 'true') {
    setMenu(false);
    menuButton.focus();
  }
});
const chapterButton = document.querySelector('.toc button');
const chapters = document.querySelector('#chapters');
const compact = matchMedia('(max-width:900px)');
function syncChapters(){
  if (!chapterButton) return;
  chapterButton.disabled = !compact.matches;
  chapterButton.setAttribute('aria-expanded', String(!compact.matches));
}
syncChapters();
compact.addEventListener('change', syncChapters);
chapterButton?.addEventListener('click', () => {
  chapterButton.setAttribute('aria-expanded', String(chapterButton.getAttribute('aria-expanded') !== 'true'));
});
chapters?.addEventListener('click', e => {
  if (compact.matches && e.target.closest('a')) chapterButton.setAttribute('aria-expanded', 'false');
});
const home = document.body.classList.contains('home');
const mainLinks = [...menu.querySelectorAll('[data-nav]')];
if (!home) mainLinks.find(a => document.body.classList.contains(a.dataset.nav))?.setAttribute('aria-current','page');
const tracked = chapters ? [...chapters.querySelectorAll('a')] : home ? mainLinks : [];
const headings = tracked.map(link => document.getElementById(link.hash.slice(1)));
const header = document.querySelector('.mast');
const progress = document.createElement('div');
progress.className = 'progress';
if(chapters) header.append(progress);
let last = -1;
function track(){
  const cutoff = header.offsetHeight + 100;
  let i = headings.length - 1;
  while (i >= 0 && headings[i].getBoundingClientRect().top > cutoff) i--;
  if (i !== last) {
    tracked[last]?.removeAttribute('aria-current');
    tracked[i]?.setAttribute('aria-current','location');
    last = i;
  }
  if (chapters) {
    const height = document.documentElement.scrollHeight - innerHeight;
    progress.style.transform = 'scaleX(' + Math.min(1, Math.max(0,scrollY / Math.max(height,1))) + ')';
  }
}
if(tracked.length) {
  addEventListener('scroll',track,{passive:true});
  addEventListener('resize',track);
  addEventListener('load',track);
  track();
}
const copy = document.querySelector('[data-copy]');
copy?.addEventListener('click', async () => {
  const status = document.querySelector('.copy-status');
  try {
    await navigator.clipboard.writeText(copy.dataset.copy);
    status.textContent = '邮箱已复制';
  } catch {
    status.textContent = '请选中邮箱地址，手动复制。';
  }
  setTimeout(() => {status.textContent = '';},3000);
});
const photos = [...document.querySelectorAll('.shot a, .gallery__item, .proto-item')].filter(a=>a.href && a.querySelector('img'));
if (photos.length && typeof HTMLDialogElement !== 'undefined') {
  const dialog = document.createElement('dialog');
  dialog.className = 'viewer';
  dialog.setAttribute('aria-label','查看项目图片');
  dialog.innerHTML = '<button class="close" aria-label="关闭图片">×</button><div class="zoom"><img alt=""></div><div><button class="prev" aria-label="上一张">‹</button><span aria-live="polite"></span><a target="_blank" rel="noopener">原图 ↗</a><button class="next" aria-label="下一张">›</button></div>';
  document.body.append(dialog);
  const box = dialog.querySelector('.zoom');
  const art = box.querySelector('img');
  let current = 0;
  function show(n) {
    current = (n + photos.length) % photos.length;
    const a = photos[current];
    box.classList.remove('large');
    art.alt = a.querySelector('img').alt;
    art.src = a.href;
    dialog.querySelector('a').href = a.href;
    dialog.querySelector('span').textContent = `${current+1} / ${photos.length}　${art.alt}`;
  }
  photos.forEach((a,i) => a.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    show(i);
    dialog.showModal();
  }));
  dialog.querySelector('.close').onclick = () => dialog.close();
  dialog.querySelector('.prev').onclick = () => show(current-1);
  dialog.querySelector('.next').onclick = () => show(current+1);
  if (photos.length===1) dialog.querySelectorAll('.prev,.next').forEach(btn=>btn.hidden=true);
  dialog.addEventListener('click', e => {
    if (e.target === dialog || e.target === box) dialog.close();
    if (e.target === art) box.classList.toggle('large');
  });
  dialog.addEventListener('keydown', e => {
    if(e.key === 'ArrowLeft') show(current-1);
    if(e.key === 'ArrowRight') show(current+1);
  });
}
