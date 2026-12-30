'use strict'
// 对纯静态页做渐进增强。关闭动效时保留所有内容和交互。
;(() => {
  const toggle = $('#motion')
  function updateMotion() {
    const on = motionEnabled()
    toggle.setAttribute('aria-pressed', String(on))
    toggle.title = on ? '关闭页面动效' : '开启页面动效'
    if (!on) stopDemo()
  }
  toggle.addEventListener('click', () => {
    root.dataset.motion = motionEnabled() ? 'off' : 'on'
    try { localStorage.setItem('qyc-motion', root.dataset.motion) } catch {}
    updateMotion()
  })
  prefersStill.addEventListener('change', updateMotion)
  updateMotion()

  // 下划线随所在章节移动，离开导航后跟随正文位置。
  const links = $$('a',nav)
  function indicator(a) {
    if (!a || !nav.offsetWidth) return
    nav.style.setProperty('--marker', (a.offsetLeft + a.offsetWidth/2 - 11) + 'px')
    nav.classList.add('measured')
  }
  const active = () => indicator($('[aria-current]',nav))
  links.forEach(a => {
    a.addEventListener('pointerenter', () => indicator(a))
    a.addEventListener('focus', () => indicator(a))
  })
  nav.addEventListener('pointerleave',active)
  nav.addEventListener('focusout',active)
  new MutationObserver(active).observe(nav, {attributes:true, subtree:true, attributeFilter:['aria-current']})
  new ResizeObserver(active).observe(nav)
  document.fonts.ready.then(active)
  active()

  // 只在元素进入视口时添加一次入场动画，离屏的插画暂停播放。
  const artwork = new IntersectionObserver(events => {
    for (const e of events) e.target.classList.toggle('asleep', !e.isIntersecting)
  })
  for (const item of $$('.enlarge, .project-art, .terminal')) artwork.observe(item)

  const reveal = new IntersectionObserver(events => {
    let previous = -Infinity, delay = 0
    for (const event of events) {
      if (!event.isIntersecting) continue
      const el = event.target, top = event.boundingClientRect.top
      reveal.unobserve(el)
      if (!motionEnabled() || top < 0) continue
      delay = Math.abs(top - previous) < 45 ? delay + 70 : 0
      el.style.setProperty('--lag', delay+'ms')
      el.classList.add('arrive')
      previous = top
    }
  }, {rootMargin:'0px 0px -4% 0px'})
  for (const item of $$('.section-title,.main-project,.minor-heading,.work,.filters,#awardList,.skill,.education,.contact')) reveal.observe(item)

  // 卡片只在鼠标经过时更新光斑位置，触屏上保留原生滚动。
  for (const item of $$('.skill, .main-project, .highlights a')) {
    item.addEventListener('pointermove', e => {
      if (!motionEnabled() || e.pointerType !== 'mouse') return
      const box = item.getBoundingClientRect()
      item.style.setProperty('--x', (e.clientX - box.left) + 'px')
      item.style.setProperty('--y', (e.clientY - box.top) + 'px')
    })
  }
})()
