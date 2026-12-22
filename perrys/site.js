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
// live Google content. Runs only on pages built with a Maps key and a place id.
// Google's rules: show the author's name, keep review text as written, credit Google, store nothing.
window.initPlace = async () => {
  const c = window.PLACE; if (!c) return
  const el = (t, cls, txt) => { const n = document.createElement(t); if (cls) n.className = cls; if (txt != null) n.textContent = txt; return n }
  const link = (a, txt) => { const n = el('a', '', txt); if (a?.uri) { n.href = a.uri; n.rel = 'noopener nofollow'; n.target = '_blank' } return n }
  const box = document.getElementById('live-reviews'), grid = document.querySelector('.shots[data-live]')
  try {
    const { Place } = await google.maps.importLibrary('places')
    const place = new Place({ id: c.place })
    await place.fetchFields({ fields: [...(box ? ['reviews', 'userRatingCount'] : []), ...(grid ? ['photos'] : []), 'googleMapsURI'] })
    if (grid && place.photos?.length) {
      // best first: the business's own uploads, then wide shots, then the largest
      const own = p => (p.authorAttributions || []).some(a => (a.displayName || '').toLowerCase().includes(c.own)) ? 1 : 0
      const wide = p => p.widthPx >= p.heightPx ? 1 : 0
      const pick = [...place.photos].sort((a, b) => own(b) - own(a) || wide(b) - wide(a) || b.widthPx * b.heightPx - a.widthPx * a.heightPx).slice(0, +grid.dataset.live)
      const cells = pick.map((p, i) => {
        const f = el('figure', 'shot photo' + (i === 0 ? ' tall' : '')), img = el('img')
        img.src = p.getURI({ maxWidth: 900, maxHeight: 900 }); img.alt = 'Work by ' + c.name; img.loading = 'lazy'
        const cap = el('figcaption', '', 'Photo: '); cap.append(link(p.authorAttributions?.[0], p.authorAttributions?.[0]?.displayName || 'Google'))
        f.append(img, cap); return f
      })
      grid.replaceChildren(...cells)
      document.querySelectorAll('[data-when-photos]').forEach(n => n.textContent = n.dataset.whenPhotos)
      const credit = el('p', 'note', 'Photos from the Google listing. '); if (place.googleMapsURI) credit.append(link({ uri: place.googleMapsURI }, 'See them on Google'))
      credit.style.color = '#b9c6d1'; grid.after(credit)
    }
    const list = (place.reviews || []).filter(r => r.text && r.rating >= 4)
    if (box && list.length) {
      const g = el('div', 'revs')
      for (const r of list) {
        const card = el('article', 'rev rise in'), by = el('div', 'by')
        by.append(link(r.authorAttribution, r.authorAttribution?.displayName || 'Google user'), el('span', '', r.relativePublishTimeDescription ? ' · ' + r.relativePublishTimeDescription : ''))
        card.append(el('div', 'stars', '★'.repeat(Math.round(r.rating))), el('p', '', r.text), by); g.append(card)
      }
      const credit = el('p', 'note', 'Reviews from Google, shown as written. ')
      if (place.googleMapsURI) credit.append(link({ uri: place.googleMapsURI }, 'See all ' + (place.userRatingCount || '') + ' on Google'))
      box.replaceChildren(g, credit); box.hidden = false
    }
  } catch (e) { console.warn('google content unavailable', e) }
}
