// menu tray
const tray=document.querySelector('.tray'),shade=document.querySelector('.shade'),burger=document.querySelector('.burger');
const menu=o=>{tray.classList.toggle('open',o);shade.classList.toggle('open',o);burger.setAttribute('aria-expanded',o);if(o)tray.querySelector('.x').focus()};
burger.onclick=()=>menu(true);shade.onclick=()=>menu(false);tray.querySelector('.x').onclick=()=>menu(false);
tray.querySelectorAll('a').forEach(a=>a.onclick=()=>menu(false));
addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});
// rise in
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target)}}),{threshold:.12});
document.querySelectorAll('.rise').forEach((el,i)=>{el.style.transitionDelay=(el.closest('.hero')?i*70:0)+'ms';io.observe(el)});
// demo form: nothing leaves this page
document.querySelectorAll('form.form').forEach(f=>f.addEventListener('submit',e=>{e.preventDefault();location.href='thanks.html'}));