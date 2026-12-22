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
      window.fxPhotos?.(grid)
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

// scroll-driven motion: GSAP ScrollTrigger on plain scrolling (no smooth-scroll glide).
// Skipped when the visitor asks for less motion; the page then shows everything finished.
if (window.gsap && window.ScrollTrigger && !matchMedia('(prefers-reduced-motion:reduce)').matches) {
  gsap.registerPlugin(ScrollTrigger)
  document.documentElement.classList.add('fx')
  const all = (s, r = document) => [...r.querySelectorAll(s)]
  const undrawn = el => { const L = el.getTotalLength() + 24; el.style.strokeDasharray = L; el.style.strokeDashoffset = L; return el }   // +24 so a round line end leaves no dot before it draws

  // a thin line under the top edge shows how far down the page you are
  const prog = document.createElement('div'); prog.className = 'prog'; document.body.append(prog)
  gsap.to(prog, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: true } })

  // hero picture drifts slower than the page
  if (document.querySelector('.hero .scene')) gsap.to('.hero .scene', { yPercent: 9, scale: 1.05, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })

  // the house: the outline draws as it comes into view, then the page holds still while each service draws its part
  const st = document.querySelector('.stage')
  if (st) {
    all('.draw', st).forEach(undrawn)
    gsap.to(all('.base', st), { strokeDashoffset: 0, ease: 'none', stagger: .08, scrollTrigger: { trigger: st, start: 'top 75%', end: 'top top', scrub: .25 } })
    const caps = all('.cap', st)
    gsap.set(caps.slice(1), { autoAlpha: 0, y: 34 })
    const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: st, start: 'top top', end: '+=' + caps.length * 85 + '%', pin: true, scrub: .25, invalidateOnRefresh: true } })
    caps.forEach((cap, i) => {
      const t = i * 2, part = cap.dataset.part
      if (i) tl.to(caps[i - 1], { autoAlpha: 0, y: -34, duration: .4 }, t - .4).to(cap, { autoAlpha: 1, y: 0, duration: .4 }, t)
      const lines = all(`[data-part="${part}"] .draw`, st)
      tl.to(lines, { strokeDashoffset: 0, duration: lines.length > 1 ? .5 : 1.1, stagger: lines.length > 1 ? .1 : 0 }, t + .1)
      tl.to(all(`[data-with="${part}"]`, st), { autoAlpha: 1, duration: .4 }, t + 1.1)
    })
    tl.to({}, { duration: .5 })
  }

  // big outlined words slide sideways as you scroll past
  all('.band').forEach(b => gsap.fromTo(b.firstElementChild, { xPercent: 4 }, { xPercent: -42, ease: 'none', scrollTrigger: { trigger: b, start: 'top bottom', end: 'bottom top', scrub: true } }))

  // headings sharpen in, one word after another
  all('h2.big,.final h2,.pagehead h1').forEach(h => {
    if (h.children.length || h.dataset.whenPhotos) return
    const words = h.textContent.trim().split(/\s+/)
    h.setAttribute('aria-label', h.textContent.trim()); h.textContent = ''
    words.forEach(w => { const s = document.createElement('span'); s.className = 'w'; s.setAttribute('aria-hidden', 'true'); s.textContent = w; h.append(s, ' ') })
    gsap.from(all('.w', h), { opacity: 0, filter: 'blur(10px)', y: 16, duration: .7, stagger: .07, ease: 'power2.out', scrollTrigger: { trigger: h, start: 'top 90%' } })
  })

  // the rating counts up; service icons draw themselves; list points step in
  all('.score b').forEach(b => { const v = parseFloat(b.textContent), o = { n: 0 }; if (v) gsap.to(o, { n: v, duration: 1.5, ease: 'power2.out', onUpdate: () => b.textContent = o.n.toFixed(1), scrollTrigger: { trigger: b, start: 'top 88%' } }) })
  all('.row svg,.card svg').forEach(s => gsap.to(all('*', s).map(undrawn), { strokeDashoffset: 0, duration: 1.3, stagger: .2, ease: 'power2.inOut', scrollTrigger: { trigger: s, start: 'top 85%' } }))
  all('.points').forEach(u => gsap.from(u.children, { opacity: 0, x: -26, duration: .6, stagger: .12, ease: 'power2.out', scrollTrigger: { trigger: u, start: 'top 85%' } }))

  // real photos wipe open, then drift inside their frames
  window.fxPhotos = grid => {
    const cells = all('.shot.photo', grid)
    gsap.from(cells, { clipPath: 'inset(100% 0 0 0)', duration: .9, stagger: .12, ease: 'power3.out', scrollTrigger: { trigger: grid, start: 'top 82%' } })
    cells.forEach(c => gsap.fromTo(c.querySelector('img'), { yPercent: -5, scale: 1.13 }, { yPercent: 5, scale: 1.13, ease: 'none', scrollTrigger: { trigger: c, start: 'top bottom', end: 'bottom top', scrub: true } }))
    ScrollTrigger.refresh()
  }
  addEventListener('load', () => ScrollTrigger.refresh())
}
