'use strict'
const $ = (q, root = document) => root.querySelector(q)
const $$ = (q, root = document) => [...root.querySelectorAll(q)]
function icon(name) {
  return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + glyphs[name] + '</svg>'
}
function glyph(name, extra = '') { return '<i data-icon="' + name + '" class="' + extra + '">' + icon(name) + '</i>' }
for (const node of $$('[data-icon]')) node.innerHTML = icon(node.dataset.icon)
function pad(n) { return String(n).padStart(2, '0') }
function imagePath(name) { return window.localArt?.[name] ?? './assets/' + name + '.webp' }
function tags(items) { return '<span class="tags">' + items.map(s => '<span>' + s + '</span>').join('') + '</span>' }
function show(dialog) { if (!dialog.open) dialog.showModal() }

const root = document.documentElement
const prefersStill = matchMedia('(prefers-reduced-motion: reduce)')
const motionEnabled = () => root.dataset.motion !== 'off' && !prefersStill.matches
// file:// 打开的多文件站点不能稳定触发 download，单独打开浏览器 PDF 预览。
if (location.protocol === 'file:' && root.dataset.edition === 'public') {
  const fileLink = $('.actions [download]')
  fileLink.target = '_blank'
  fileLink.rel = 'noopener'
  fileLink.innerHTML = glyph('file-type-pdf') + '查看简历'
}
function paintTheme() {
  const dark = root.dataset.theme === 'dark'
  const label = dark ? '切换浅色模式' : '切换深色模式'
  $('#theme').title = label
  $('#theme').setAttribute('aria-label', label)
  $('#theme').innerHTML = glyph(dark ? 'sun' : 'moon')
  $('meta[name="theme-color"]').content = dark ? '#101a2f' : '#ffffff'
  $('.enlarge').dataset.figure = dark ? 'studio-night' : 'studio-day'
}
paintTheme()
function switchTheme() {
  root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark'
  try { localStorage.setItem('qyc-theme', root.dataset.theme) } catch {}
  paintTheme()
}
$('#theme').onclick = () => {
  if (motionEnabled() && document.startViewTransition) {
    const box = $('#theme').getBoundingClientRect()
    root.style.setProperty('--theme-x', (box.left + box.width/2)+'px')
    root.style.setProperty('--theme-y', (box.top + box.height/2)+'px')
    document.startViewTransition(switchTheme)
  }
  else switchTheme()
}

const menu = $('#menu'), nav = $('#nav')
function setMenu(open) {
  menu.setAttribute('aria-expanded', open)
  menu.setAttribute('aria-label', open ? '关闭目录' : '打开目录')
  menu.innerHTML = glyph(open ? 'x' : 'menu-2')
  nav.classList.toggle('open', open)
}
menu.onclick = () => {
  const open = !nav.classList.contains('open')
  setMenu(open)
  if (open) $('a[aria-current]', nav)?.focus({preventScroll:true})
}
document.addEventListener('click', e => {
  if (nav.classList.contains('open') && !e.composedPath().includes(menu)) setMenu(false)
})
document.addEventListener('focusin', e => {
  if (nav.classList.contains('open') && !nav.contains(e.target) && !menu.contains(e.target)) setMenu(false)
})
const sections = $$('main > section')
function markSection(){
  const boundary = innerHeight * .38
  const bottom = root.scrollHeight - innerHeight - scrollY < 4
  const current = bottom ? (location.hash === '#education' ? 'education' : 'contact')
    : sections.filter(node => node.getBoundingClientRect().top <= boundary).at(-1)?.id || 'overview'
  for(const a of $$('a', nav)) {
    if (a.hash === '#' + current) a.setAttribute('aria-current','location')
    else a.removeAttribute('aria-current')
  }
}
let observer
function setupObserver(){
  observer?.disconnect()
  observer = new IntersectionObserver(markSection, {rootMargin: '-' + Math.floor(innerHeight * .36) + 'px 0px -' + Math.floor(innerHeight * .60) + 'px 0px'})
  sections.forEach(section => observer.observe(section))
  markSection()
}
window.addEventListener('resize',setupObserver)
document.addEventListener('scrollend',markSection)
window.addEventListener('hashchange',markSection)

// SVG 细节与项目封面共用相同的画布比例，响应式裁切时保持对齐。
const accents = {
  farm: `<g transform="translate(530 300)">
      <g class="butterfly">
        <g class="wings" fill="#ffe480" stroke="#804814" stroke-width="5" stroke-linejoin="round">
          <path d="M0 0Q-66-69-42-6L-27 3Q-34 40-6 17L0 7ZM0 0Q66-69 42-6L27 3Q34 40 6 17L0 7Z"/>
          <path fill="#ff9b24" stroke="none" d="M0 2L-43-19-32-3ZM0 2L42-19 32-3Z"/>
        </g>
        <path fill="#553721" d="M-4-11h8v29h-8z"/>
      </g></g>`,
  poetry: `<g fill="#ffafba" stroke="#d85871" stroke-width="2">
      <path class="petal" d="M287 221q-12 28 32 23l-7-16-13 3 2-9Z"/>
      <path class="petal" d="M558 152q-3 35 34 21l-9-16-13 6-2-9Z"/>
      <path class="petal" d="M376 102q-8 38 36 26l-6-18-16 5 4-11Z"/>
    </g>`,
}
// 封面、项目详情、大图使用相同坐标。原图始终可用，动效层在首帧就绪后显示。
function sceneSurface(p, kind) {
  return `<span class="artwork ${kind}" data-scene="${p.image}">
    <img src="${imagePath(p.image)}" width="1774" height="887" ${kind==='project-art'?'loading="lazy"':''} alt="${p.alt}">
    ${accents[p.image] ? '<svg aria-hidden="true" viewBox="0 0 1774 887">'+accents[p.image]+'</svg>' : ''}
  </span>`
}
function projectArt(p) {
  return `<span class="project-fig">${sceneSurface(p, 'project-art')}
    ${p.distinction ? '<span class="prize-ribbon">'+glyph('trophy')+p.distinction+'</span>' : ''}</span>`
}
function sceneButton(p) {
  return `<button class="image-plate scene-button" data-figure="${p.image}" aria-haspopup="dialog" aria-label="放大${p.alt}">
    ${sceneSurface(p,'in-project')}${glyph('zoom-in')}
  </button>`
}

const projectOrigin = p => p.previousTitle ? `由「${p.previousTitle}」升级而来。` : ''
const projectForAward = id => projects.findIndex(p => p.awards?.includes(id))

projects.forEach((p, index) => {
  const button = document.createElement('button')
  button.type = 'button'
  button.setAttribute('aria-haspopup', 'dialog')
  button.onclick = () => openProject(index)
  if (p.image) {
    button.className = 'main-project'
    button.innerHTML = `
      ${projectArt(p)}
      <span class="project-copy">
        <span class="project-head"><strong class="project-name">${p.title}<small>${p.subtitle}</small></strong>${glyph('arrow-up-right','jump')}</span>
        <span class="project-meta"><span>${p.role}</span><span>${p.date}</span></span>
        <span class="desc">${projectOrigin(p)}${p.summary}</span>${tags(p.tags.slice(0,4))}
      </span>`
    $('#mainProjects').append(button)
  } else {
    const row = document.createElement('div')
    row.className = 'work'
    button.className = 'work-detail'
    button.innerHTML = `${glyph(p.icon)}<strong>${p.title}${glyph('arrow-up-right')}</strong><span class="note">${p.summary}</span>`
    row.append(button)
    if (p.demo) {
      const run = document.createElement('button')
      run.type = 'button'
      run.id = 'runDemo'
      run.className = 'run-demo'
      run.setAttribute('aria-haspopup', 'dialog')
      run.innerHTML = glyph('player-play') + '运行 DFS 演示'
      run.onclick = () => runDemo(index)
      row.append(run)
    }
    $('#works').append(row)
  }
})
$('#skillList').innerHTML = skills.map(([sym,label,body,stack], i) => `
  <article class="skill" id="skill${i}">${glyph(sym)}<h3>${label}</h3><p>${body}</p><div class="mono">${stack}</div></article>`).join('')

let category = 'all', expanded = false
const limit = 7
const filtered = key => awards.filter(a => key === 'all' || a.type === key)
const filterBar = $('#filterBar')
for (const [key,label] of Object.entries(categories)) {
  const button = document.createElement('button')
  button.className = 'filter'
  button.dataset.key = key
  button.innerHTML = label + '<span>' + pad(filtered(key).length) + '</span>'
  button.onclick = () => renderAwards(key)
  filterBar.append(button)
}
function renderAwards(key, allRows = false){
  const changing = category !== key || expanded !== allRows
  $('#awardList').classList.toggle('changing',changing)
  category = key
  expanded = allRows
  const list = filtered(key)
  const visible = expanded ? list : list.slice(0,limit)
  for(const item of $$('.filter')) item.setAttribute('aria-pressed', item.dataset.key === key)
  $('#awardList').innerHTML = visible.map((a,i) => `
    <button class="award" style="--delay:${Math.min(i,6)*32}ms" data-award="${a.id}" aria-haspopup="dialog">
      <time>${a.year}</time><span class="text"><strong>${a.title}</strong><span>${a.note}</span></span>
      <span class="rank">${a.rank}</span>${glyph(hasProof(a.id) ? 'file-certificate' : 'arrow-up-right')}
    </button>`).join('')
  $('#awardCount').textContent = pad(visible.length) + ' / ' + pad(list.length) + ' 条记录'
  $('#expandAwards').hidden = list.length <= limit
  $('#expandAwards').innerHTML = expanded ? '收起列表' + glyph('chevron-up') : '查看全部 ' + list.length + ' 条' + glyph('chevron-down')
  $('#expandAwards').setAttribute('aria-expanded', expanded)
}
$('#expandAwards').onclick = () => {
  renderAwards(category,!expanded)
  if (!expanded) $('#awards').scrollIntoView()
}
$('#awardList').onclick = e => {
  const row = e.target.closest('[data-award]')
  if (row) openAward(+row.dataset.award,filtered(category))
}
for (const a of $$('[data-filter]')) a.addEventListener('click',()=>renderAwards(a.dataset.filter))
renderAwards('all')
setupObserver()

const detail = $('#detail'), viewer = $('#viewer'), palette = $('#palette')
for (const dialog of [detail,viewer,palette]){
  dialog.addEventListener('click', e => {
    const box = dialog.getBoundingClientRect()
    if(e.target.closest('[data-close]') || (e.target === dialog &&
       (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom))) dialog.close()
  })
}
function controls(label, i, size) {
  return `<div class="modal-head">
    <div class="dialog-title mono"><span>${label}</span><span>${pad(i+1)} / ${pad(size)}</span></div>
    <div class="modal-nav">
      ${size > 1 ? '<button class="icon prev" aria-label="上一项">' + glyph('arrow-left') + '</button><button class="icon next" aria-label="下一项">' + glyph('arrow-right') + '</button>' : ''}
      <button class="icon" data-close aria-label="关闭" autofocus>${glyph('x')}</button>
    </div></div>`
}
function setupPager(i,size,render){
  if (size > 1) {
    $('.prev', detail).onclick = () => render((i+size-1)%size)
    $('.next', detail).onclick = () => render((i+1)%size)
  }
  if (detail.open) $('.modal-body', detail).classList.add('switched')
  show(detail)
  $('.modal-body', detail).scrollTop = 0
  $('[data-close]',detail).focus({preventScroll:true})
}
detail.addEventListener('keydown',e => {
  if (e.key === 'ArrowLeft') $('.prev',detail)?.click()
  if (e.key === 'ArrowRight') $('.next',detail)?.click()
})
let stopDemo = () => {}
detail.addEventListener('close', () => {
  // 关闭事件可能在下一次打开后才到达，不能暂停刚启动的演示。
  if (!detail.open) stopDemo()
})
function runDemo(index) {
  openProject(index)
  $('#demo').scrollIntoView({block:'center',behavior:'instant'})
  $('#play').focus({preventScroll:true})
  if (motionEnabled()) $('#play').click()
}
function projectShowcase(p) {
  if (p.trials || p.citationDemo) {
    const title = p.trials ? '鱼类识别准确率' : '逐字核对引文'
    const choices = p.trials || p.citationDemo.examples
    return `${sceneButton(p)}<div class="experiment">
      <div class="emotion-top"><strong>${title}</strong>
        <div class="choices" role="group" aria-label="${p.trials ? '选择测试场景' : '选择引文示例'}">
          ${choices.map(([label]) => '<button>'+label+'</button>').join('')}
        </div>
      </div>
      <div class="experiment-output" aria-live="polite" aria-atomic="true"></div>
      <p class="caption">${p.trials ? '数据来自团队提交的 2026 年 AIC 技术报告。' : '示例使用虚构材料。匹配通过仅表示引文出现在指定行。'}</p>
    </div>`
  }
  if (p.gallery) return `
    <div class="gallery">
      <button class="image-plate" aria-haspopup="dialog"></button>
      <div class="choices" role="group" aria-label="项目实测截图">
        ${p.gallery.map(([,title]) => '<button>'+title+'</button>').join('')}
      </div>
      <p class="caption" aria-live="polite"></p>
    </div>`
  if (p.examples) return `
    <div class="emotion">
      <div class="emotion-top"><strong>意象分析</strong>
        <div class="choices" role="group" aria-label="选择诗词意象">
          ${p.examples.map(e => '<button>'+e.word+'</button>').join('')}
        </div>
      </div>
      <div class="analysis" aria-live="polite"></div>
      <p class="caption">单个意象的规则示例。条形长度表示词典分值乘以意象强度。</p>
    </div>`
  return p.image ? sceneButton(p) : ''
}
function setupShowcase(p) {
  const buttons = $$('.choices button',detail)
  if (!buttons.length) return
  function select(index) {
    buttons.forEach((b,i)=>b.setAttribute('aria-pressed', i === index))
    const canvasHost = $('.artwork',detail)
    if (canvasHost) canvasHost.dataset.example = index
    if (p.trials) {
      const [,score,description] = p.trials[index]
      $('.experiment-output', detail).innerHTML = `<div class="trial">
        <div class="metric"><strong>${score}<small>%</small></strong><i style="--ratio:${score/100}"></i></div>
        <p>${description}</p>
      </div>`
    } else if (p.citationDemo) {
      const {lines,examples} = p.citationDemo
      const [,line,quote] = examples[index]
      const matched = lines[line - 1]?.includes(quote)
      const reference = text => text.replace(quote, '<mark>'+quote+'</mark>')
      $('.experiment-output', detail).innerHTML = `<div class="citation ${matched ? 'verified' : 'flagged'}">
        ${lines.map((text,i) => `<p class="${i+1 === line ? 'chosen-line' : ''}"><b>L${pad(i+1)}</b>${i+1 === line ? reference(text) : text}</p>`).join('')}
        <p class="citation-result"><span>引用 L${pad(line)}「${quote}」</span>
        <strong class="${matched ? 'match' : 'mismatch'}">${matched ? '逐字匹配' : '未匹配，拦截输出'}</strong></p>
      </div>`
    } else if (p.gallery) {
      const [image,label,caption] = p.gallery[index]
      const frame = $('.image-plate',detail)
      frame.dataset.figure = image
      frame.setAttribute('aria-label','放大' + label + '截图')
      frame.innerHTML = `<img src="${imagePath(image)}" width="1366" height="870" alt="${p.title} · ${label}">${glyph('zoom-in')}`
      $('.caption', detail).textContent = caption
    } else {
      const {line,word,scores,intensity} = p.examples[index]
      $('.analysis', detail).innerHTML = '<p>' + line.replace(word,'<mark>'+word+'</mark>')+'</p>' +
        scores.map(([label,weight]) => {
          const value = (intensity * weight).toFixed(3)
          return `<div class="score"><span>${label}</span><i><b style="--value:${value}"></b></i><span>${value}</span></div>`
        }).join('')
    }
  }
  buttons.forEach((b,i) => b.onclick = () => select(i))
  select(0)
}
function openProject(i) {
  stopDemo()
  detail.classList.remove('short')
  const p = projects[i]
  const proofs = (p.awards || []).map(id => awards.find(item => item.id === id))
  detail.innerHTML = controls(p.image ? '项目经历' : '竞赛作品',i,projects.length) + `
    <div class="modal-body">
      <div class="project-meta"><span>${p.role}</span><span>${p.date}</span></div>
      <h2 class="modal-heading" id="detailTitle">${p.title}${p.subtitle ? `<small>${p.subtitle}</small>` : ''}</h2>
      ${p.previousTitle || p.distinction ? `<div class="project-origin">
        <span>${projectOrigin(p) || p.distinction}</span>
        <button class="link" data-awards>${proofs.length === 1 ? '查看证书' : proofs.length+' 项获奖'}${glyph(proofs.length === 1 ? 'file-certificate' : 'arrow-down')}</button>
      </div>` : ''}
      ${tags(p.tags)}
      ${projectShowcase(p)}
      ${p.image ? `<div class="flow">${p.steps.map(s => '<span>'+s+'</span>').join(glyph('arrow-right'))}</div>` : ''}
      ${p.details.map(([name,copy]) => '<h3>'+name+'</h3><p class="modal-text">'+copy+'</p>').join('')}
      ${p.demo ? '<div id="demo"></div>' : ''}
      ${proofs.length ? '<h3>获奖记录</h3>' : ''}
      ${proofs.map(a => `<button class="proof-link" data-id="${a.id}"><span><b>${a.year} · ${a.title}</b><small>${a.note} · ${a.rank}</small></span>${glyph('file-certificate')}</button>`).join('')}
    </div>`
  setupShowcase(p)
  const jumpToAwards = $('[data-awards]', detail)
  if (jumpToAwards) jumpToAwards.onclick = () => {
    if (proofs.length === 1) return openAward(proofs[0].id, proofs, i)
    const body = $('.modal-body', detail)
    body.scrollTo({top:body.scrollHeight, behavior:motionEnabled() ? 'smooth' : 'instant'})
    $('.proof-link', detail).focus({preventScroll:true})
  }
  if(p.demo) stopDemo = mountDemo($('#demo'))
  for(const b of $$('.proof-link',detail)) b.onclick = () => openAward(+b.dataset.id,proofs,i)
  setupPager(i,projects.length,openProject)
}
function openAward(id,list,returnProject) {
  stopDemo()
  detail.classList.toggle('short', !hasProof(id))
  const i = list.findIndex(a => a.id === id)
  const a = list[i]
  const projectIndex = returnProject ?? projectForAward(id)
  const project = projects[projectIndex]
  const usesFormerTitle = project?.previousTitle && a.note.includes(project.previousTitle)
  const projectLabel = (returnProject != null ? '返回项目' : usesFormerTitle ? '查看升级版' : '查看项目') + ' · ' + project?.title
  detail.innerHTML = controls(categories[a.type],i,list.length) + `
    <div class="modal-body">
      <div class="project-meta"><span>${a.year}</span></div>
      <h2 class="modal-heading" id="detailTitle">${a.title}</h2>
      <p class="award-level">${glyph('trophy')}${a.rank}</p>
      <p class="modal-text">${a.note}</p>
      <div class="award-info"><span>所在院校</span><b>长沙理工大学</b></div>
      <div class="award-info"><span>获奖人${teamAwards.has(id) ? '（团队成员）' : ''}</span><b>钱昱丞</b></div>
      ${hasProof(id) ? `<button class="certificate" data-figure="certs/${id}" aria-label="放大证书"><img src="${imagePath('certs/'+id)}" alt="${a.title}获奖证书"><span>${glyph('zoom-in')}放大证书</span></button>` : ''}
      ${project ? '<button class="link return">'+glyph(returnProject != null ? 'arrow-left' : 'arrow-up-right')+projectLabel+'</button>' : ''}
    </div>`
  if(projectIndex >= 0) $('.return',detail).onclick = () => openProject(projectIndex)
  setupPager(i,list.length, n => openAward(list[n].id,list,returnProject))
}

document.addEventListener('click',e => {
  const source = e.target.closest('[data-figure]')
  if (!source) return
  const name = source.dataset.figure
  const animated = $('.artwork',source) && projects.find(p=>p.image===name)
  const title = $(name === 'studio-night' ? '.night' : 'img', source)?.alt || '查看大图'
  viewer.innerHTML = `
    <div class="modal-head">
      <h3 id="viewerTitle">${title}</h3>
      <div class="viewer-tools"><button class="icon" id="zoom" aria-label="放大">${glyph('zoom-in')}</button>
        <button class="icon" data-close aria-label="关闭大图" autofocus>${glyph('x')}</button></div>
    </div>
    <div id="zoomStage" tabindex="0">${animated
      ? sceneSurface(animated,'in-viewer')
      : '<img src="'+imagePath(name)+'" alt="'+title+'">'}</div>`
  const stage = $('#zoomStage'), zoom = $('#zoom')
  if (animated) $('.artwork',stage).dataset.example = $('.artwork',source).dataset.example || '0'
  function toggle(x=.5,y=.5){
    const larger = stage.classList.toggle('zoomed')
    zoom.setAttribute('aria-label',larger ? '缩小' : '放大')
    zoom.innerHTML = glyph(larger ? 'zoom-out' : 'zoom-in')
    stage.scrollLeft = stage.scrollWidth*x - stage.clientWidth/2
    stage.scrollTop = stage.scrollHeight*y - stage.clientHeight/2
  }
  $('img',stage).onclick = ev => toggle(ev.offsetX / ev.target.clientWidth, ev.offsetY / ev.target.clientHeight)
  zoom.onclick = () => toggle()
  show(viewer)
})

// 只索引本页的履历文字，搜索词不写入 DOM 或 URL。
const entries = [
  ...$$('a',nav).map(a => ({type:'章节',title:a.textContent,go:()=>a.click()})),
  ...projects.map((p,i) => ({type:'项目',title:p.title,note:p.previousTitle ? p.previousTitle+'升级版 · '+p.role : p.role,body:[p.subtitle,p.summary,p.distinction,...p.tags,...p.details.flat(),...(p.gallery||[]).flat(),...(p.examples||[]).map(e=>e.word),p.demo?'迷宫':''].join(' '),go:()=>openProject(i)})),
  ...skills.map(([,label,copy,tech],i) => ({type:'技能',title:label,note:tech,body:copy,go:()=>$('#skill'+i).scrollIntoView()})),
  ...awards.map(a => ({type:'荣誉',title:a.title+' · '+a.rank,note:a.year+' · '+a.note,body:[categories[a.type],projects[projectForAward(a.id)]?.title].join(' '),go:()=>openAward(a.id,awards)})),
  {type:'教育',title:'长沙理工大学 · 计算机科学与技术',body:$('#education').textContent,go:()=>$('#education').scrollIntoView()},
  {type:'操作',title:'下载简历 PDF',go:()=>$('.actions [download]').click()},
  {type:'操作',title:'切换明暗模式',body:'深色 浅色 主题',go:()=>$('#theme').click()}
]
const input = $('#search'), results = $('#results')
let selected = 0, matches = []
function selectResult(index) {
  if(!matches.length) return
  selected = (index + matches.length) % matches.length
  const buttons = $$('.result')
  for (const [i,b] of buttons.entries()) b.classList.toggle('chosen', i === selected)
  buttons[selected].scrollIntoView({block:'nearest'})
  input.setAttribute('aria-activedescendant',buttons[selected].id)
}
function search(){
  const words = input.value.trim().toLowerCase().split(/\s+/)
  matches = entries.filter(item => {
    const text = [item.title,item.note,item.body,item.type].join(' ').toLowerCase()
    return words.every(word => text.includes(word))
  })
  input.removeAttribute('aria-activedescendant')
  results.innerHTML = matches.length ? matches.map((item,i)=>`
    <button id="match-${i}" class="result" data-index="${i}">
      <span>${item.type}</span><span>${item.title}${item.note ? '<b>'+item.note+'</b>' : ''}</span>${glyph('arrow-up-right')}
    </button>`).join('') : '<p class="empty" role="status">没有匹配的记录，试试“蓝桥杯”或“Java”。</p>'
  selectResult(0)
}
function runResult(index){
  if(!matches[index])return
  palette.close()
  matches[index].go()
}
$('#find').onclick = () => {
  setMenu(false)
  input.value = ''
  show(palette)
  input.focus()
  search()
}
results.onclick = e => {
  const row = e.target.closest('.result')
  if(row) runResult(+row.dataset.index)
}
input.addEventListener('input',search)
input.addEventListener('keydown', e => {
  if(e.isComposing) return
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){
    e.preventDefault()
    selectResult(selected+(e.key==='ArrowDown'?1:-1))
  }else if(e.key==='Enter'){
    e.preventDefault()
    runResult(selected)
  }else if(e.key==='Escape'){
    e.preventDefault()
    palette.close()
  }
})
document.addEventListener('keydown',e=>{
  if(e.isComposing || $('dialog[open]'))return
  if(e.key==='Escape' && nav.classList.contains('open')){
    setMenu(false)
    menu.focus()
  }
  if((e.key.toLowerCase()==='k'&&(e.ctrlKey||e.metaKey))||e.key==='/'){
    e.preventDefault()
    $('#find').click()
  }
})
let copyTimer
$('#copy').onclick = async () => {
  const email = $('.email').textContent.trim()
  const label = $('#copy')
  clearTimeout(copyTimer)
  let success = false
  try {
    await navigator.clipboard.writeText(email)
    success = true
  } catch {
    const range = document.createRange()
    range.selectNodeContents($('.email').firstChild)
    const selection = getSelection()
    selection.removeAllRanges()
    selection.addRange(range)
    try { success = document.execCommand('copy') } catch {}
    if(success) selection.removeAllRanges()
  }
  $('#copyState').textContent = success ? '已复制邮箱地址' : '已选中邮箱地址，请使用系统复制功能。'
  if(success) label.innerHTML = glyph('check')+'已复制'
  copyTimer = setTimeout(()=>{
    $('#copyState').textContent = ''
    label.innerHTML = glyph('copy')+'复制邮箱'
  },2500)
}

// 为作品说明制作的独立演示。用栈记录当前位置，穷尽分支时逐格回溯。
function mountDemo(target) {
  const rows = [
    '.....#.....',
    '.###.#.###.',
    '.#...#...#.',
    '.#####.#.#.',
    '.....#.#.#.',
    '####.#.#.##',
    '.......#...'
  ]
  const width=rows[0].length, board=rows.join(''), end=board.length-1
  const history=[], seen=new Set(), path=[]
  function snapshot(message) {
    history.push({message,route:new Set(path),seen:new Set(seen),node:path.at(-1)})
  }
  function visit(pos) {
    seen.add(pos)
    path.push(pos)
    snapshot(pos===end?'到达终点，搜索完成。':pos===0?'从 S 出发，寻找终点 E。':'前进到一个未访问的位置。')
    if(pos===end) return true
    const col=pos%width
    for (const next of [col===width-1?-1:pos+1,pos+width,col===0?-1:pos-1,pos-width]){
      if(board[next]==='.'&&!seen.has(next)&&visit(next))return true
    }
    path.pop()
    snapshot('此路不通，回到上一个位置。')
    return false
  }
  visit(0)
  target.innerHTML = `<h3>走迷宫 · 交互演示</h3>
    <p class="modal-text">依次尝试右、下、左、上。蓝色是当前路径，斜线格是回溯时退出的岔路。</p>
    <div class="trace">
      <div><span>位置（行, 列）</span><b id="position"></b></div>
      <div><span>已访问</span><b id="visitedCount"></b></div>
      <div><span>递归深度</span><b id="depth"></b></div>
    </div>
    <div class="maze" role="img" aria-label="深度优先搜索迷宫"></div>
    <div class="demo-actions">
      <button id="play" class="button primary"></button>
      <button id="step" class="button">${glyph('player-skip-forward')}单步</button>
      <button id="reset" class="button">${glyph('rotate-clockwise')}重置</button>
    </div><p id="stepInfo" aria-live="polite"></p>`
  const maze = $('.maze', target), play=$('#play',target), step=$('#step',target)
  maze.style.gridTemplateColumns = 'repeat('+width+',1fr)'
  const cells = [...board].map((symbol,i)=>{
    const cell=document.createElement('span')
    cell.textContent = i===0?'S':i===end?'E':''
    maze.append(cell)
    return cell
  })
  let tick=0, timer
  function pause(){ clearInterval(timer); timer=null }
  function paint(){
    const s=history[tick], finished=tick===history.length-1
    if(finished)pause()
    if(finished) [...s.route].forEach((node,j)=>cells[node].style.setProperty('--order',j))
    maze.classList.toggle('finished',finished)
    cells.forEach((cell,i)=>{
      cell.className=board[i]==='#'?'wall':s.node===i?'now':s.route.has(i)?'path':s.seen.has(i)?'visited':''
    })
    $('#position',target).textContent = '('+Math.floor(s.node/width)+', '+(s.node%width)+')'
    $('#visitedCount',target).textContent = s.seen.size
    $('#depth',target).textContent = s.route.size
    $('#stepInfo',target).textContent=tick+' / '+(history.length-1)+' · '+s.message
    play.innerHTML=timer ? glyph('player-pause')+'暂停' : glyph('player-play')+(finished?'重播':'播放')
    step.disabled=finished
  }
  function next(){ tick=Math.min(tick+1,history.length-1);paint() }
  play.onclick=()=>{
    if(timer)pause()
    else{
      if(tick===history.length-1)tick=0
      timer=setInterval(next,270)
    }
    paint()
  }
  step.onclick=()=>{pause();next()}
  $('#reset',target).onclick=()=>{pause();tick=0;paint()}
  paint()
  return pause
}
