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
// live Google reviews (Reviews page). Runs only when the page was built with a Maps key and a place id.
// Google's rules: show the author's name, keep the text as written, credit Google.
window.initReviews = async () => {
  const box = document.getElementById('live-reviews'), c = window.REVIEWS
  if (!box || !c) return
  try {
    const { Place } = await google.maps.importLibrary('places')
    const place = new Place({ id: c.place })
    await place.fetchFields({ fields: ['reviews', 'rating', 'userRatingCount', 'googleMapsURI'] })
    const list = (place.reviews || []).filter(r => r.text && r.rating >= 4)
    if (!list.length) return
    const el = (t, cls, txt) => { const n = document.createElement(t); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n }
    const grid = el('div', 'revs')
    for (const r of list) {
      const card = el('article', 'rev rise in')
      card.append(el('div', 'stars', '★'.repeat(Math.round(r.rating))), el('p', '', r.text))
      const by = el('div', 'by'), a = el('a', '', r.authorAttribution?.displayName || 'Google user')
      if (r.authorAttribution?.uri) { a.href = r.authorAttribution.uri; a.rel = 'noopener nofollow'; a.target = '_blank' }
      by.append(a, el('span', '', r.relativePublishTimeDescription ? ' · ' + r.relativePublishTimeDescription : ''))
      card.append(by); grid.append(card)
    }
    const credit = el('p', 'note', 'Reviews from Google, shown as written. ')
    if (place.googleMapsURI) { const m = el('a', '', 'See all ' + (place.userRatingCount || '') + ' on Google'); m.href = place.googleMapsURI; credit.append(m) }
    box.replaceChildren(grid, credit); box.hidden = false
  } catch (e) { console.warn('reviews unavailable', e) }
}
