const $ = (s, el = document) => el.querySelector(s)
const $$ = (s, el = document) => [...el.querySelectorAll(s)]
const home = $('#home'), archive = $('#archive'), sheet = $('#sheet'), light = $('#light')
const phone = matchMedia('(max-width:720px)')
const glyphs = {
    down: '<path d="M12 3v18m-7-7 7 7 7-7"/>', reset: '<path d="M4 10a8.5 8.5 0 1 1 1 7M4 4v6h6"/>',
    left: '<path d="M20 12H4m7-7-7 7 7 7"/>', right: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
    up: '<path d="M5 19 19 5M5 5h14v14"/>',
    shuffle: '<path d="M3 6h2c6 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3.8m4-5C15.5 7 16 6 18 6h3m-3-3 3 3-3 3"/>',
    cards: '<path d="m5 19-3-12 3-1m4 12L8 4l3-.2"/><rect x="13" y="4" width="8" height="16" rx="1.5" transform="rotate(13 17 12)"/>',
    grid: '<g fill="currentColor" stroke="none"><rect x="2" y="2" width="8.7" height="8.7" rx="1.7"/><rect x="13.3" y="2" width="8.7" height="8.7" rx="1.7"/><rect x="2" y="13.3" width="8.7" height="8.7" rx="1.7"/><rect x="13.3" y="13.3" width="8.7" height="8.7" rx="1.7"/></g>',
    globe: '<circle cx="12" cy="12" r="10"/><ellipse cx="12" cy="12" rx="4.6" ry="10"/><path d="M2 12h20"/>',
    play: '<path d="M6 4.7q0-1.8 1.6-.9l12.2 7.3q1.4.9 0 1.8L7.6 20.2Q6 21.1 6 19.3Z" fill="currentColor"/>',
    flower: '<g fill="currentColor" stroke="none">' + Array.from({ length: 8 }, (_, j) => '<ellipse cx="12" cy="6.9" rx="3.5" ry="6.1" transform="rotate(' + 45 * j + ' 12 12)"/>').join('') + '</g><circle cx="12" cy="12" r="2.5" fill="var(--pastel)" stroke="none"/>',
    spark: '<path fill="currentColor" d="M10 3Q11 13 20 14 11 15 10 22 9 15 2 14 9 13 10 3ZM19 1v7m-3.5-3.5h7"/>',
    shape: '<g fill="currentColor" stroke="none"><circle cx="7" cy="7" r="5"/><path d="M18 1 23 12H13ZM2 13h9v9H2zm16 0 5 5-5 5-5-5Z"/></g>',
    close: '<path d="m5 5 14 14M5 19 19 5"/>', zoom: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6M7 10h6m-3-3v6"/>',
    copy: '<rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H3V3h12v2"/>',
    burst: '<g stroke-width="3.4" stroke-linecap="butt">' + [0, 30, 60, 90, 120, 150].map(n => '<path d="M12 0v24" transform="rotate(' + n + ' 12 12)"/>').join('') + '</g>'
}
const icon = n => '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">' + glyphs[n] + '</svg>'
$$('[data-i]').forEach(el => el.innerHTML = icon(el.dataset.i))
const file = k => 'media/' + k + '.webp'
const pic = (k, alt = '') => '<img draggable="false" alt="' + alt + '" src="' + file(k) + '">'
let audio
const sound = $('#sound')
function tick(f = 470) {
    if (!audio || sound.getAttribute('aria-pressed') !== 'true') return
    if (audio.state === 'suspended') audio.resume().catch(() => { })
    const osc = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime
    osc.type = 'sine'; osc.frequency.setValueAtTime(f, t); osc.frequency.exponentialRampToValueAtTime(f * .63, t + .085)
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(.09, t + .006); g.gain.exponentialRampToValueAtTime(.0001, t + .095)
    osc.connect(g).connect(audio.destination); osc.start(); osc.stop(t + .1)
}
sound.onclick = () => {
    const on = sound.getAttribute('aria-pressed') === 'false'
    if (on && !audio) audio = new AudioContext()
    sound.setAttribute('aria-pressed', on); sound.title = on ? '효과음 끄기' : '효과음 켜기'; tick(770)
}
let blockUntil = 0
function swipe(el, move) {
    let start = null
    el.addEventListener('pointerdown', e => {
        if (!e.isPrimary || e.button !== 0 || e.target.closest('video,button,.long')) return
        start = { id: e.pointerId, x: e.clientX, y: e.clientY, active: false }

    })
    el.addEventListener('pointermove', e => {
        if (!start || e.pointerId !== start.id) return
        let dx = e.clientX - start.x, dy = e.clientY - start.y
        if (!start.active && Math.abs(dx) > 9 && Math.abs(dx) > Math.abs(dy) * 1.25) {
            el.setPointerCapture(e.pointerId); start.active = true

        }

    })
    function stop(e) {
        if (!start || e.pointerId !== start.id) return
        const { x, active } = start; start = null

        if (active && e.type !== 'pointercancel') {
            blockUntil = performance.now() + 180
            if (Math.abs(e.clientX - x) > 32) move(e.clientX < x ? 1 : -1)
        }
    }
    el.addEventListener('pointerup', stop); el.addEventListener('pointercancel', stop)
    window.addEventListener('pointerup', stop)
}
let filter = '', pool = [], project, slide = 0, previousPage = '', origin
const filters = $('#filters')

filters.innerHTML = '<a href="#grid">All</a>' + groups.map(g => '<a style="--pastel:' + g.color + '" href="#grid/' + g.key + '">' + icon(g.icon) + g.name + '</a>').join('')
function inGroup(work, group) {
    return work.cat === group.id
}
function showGrid(key) {
    const g = groups.find(x => x.key === key)
    const selected = key === 'picks'
    archive.classList.toggle('selection',selected)
    filters.hidden=selected
    const link=$('#switcher')
    link.href=selected?'#grid':'#grid/picks'
    link.innerHTML=(selected?'전체 작업':'대표 작업')+' '+icon('right')
    if(selected){
        pool=picks;filter='picks'
        $('#collection').innerHTML='Selected <span>Works<svg aria-hidden="true" viewBox="0 0 245 22" fill="none"><path d="M5 17Q112 -3 238 9" stroke="currentColor" stroke-width="7" stroke-linecap="round"/></svg></span>'
        $('#total').textContent=String(picks.length).padStart(2,'0')
        $('#total').style.background='#ffda68'
        $('#tiles').innerHTML=picks.map((w,i)=>{
          const art = w.id==='malle'?'<span class="book"><img src="web/malle/spread-6.jpg" alt="조향사와 향수병을 마주 놓은 아트북">'+'</span>':pic(w.cover)
          return '<a class="tile" href="#project/'+w.id+'/picks" style="--delay:'+i*55+'ms;--pastel:'+w.tint+'"><span class="thumb cover-'+w.id+'">'+art+'</span><span class="details"><b>'+w.title+'</b>'+icon('up')+'</span><span class="meta"><b>'+w.field+'</b>'+w.subtitle+'</span></a>'
        }).join('')
        return
    }
    pool = g ? archiveWorks.filter(w => inGroup(w, g)) : archiveWorks
    filter = g ? g.key : ''
    $('#collection').textContent = g ? g.name : 'All Works'
    $('#total').textContent = String(pool.length).padStart(2, '0')
    $('#total').style.background = g ? g.color : '#ffda68'
    $$('#filters a').forEach(a => a.setAttribute('aria-current', a.hash === '#grid' + (filter ? '/' + filter : '') ? 'page' : 'false'))
    $('#tiles').innerHTML = pool.map((w, i) => {
        const grp = g || groups[w.cat], img = w.items[0], label = img.video ? '<span class="video-tag">' + icon('play') + 'Video</span>' : ''
        return '<a href="#project/' + w.id + (filter ? '/' + filter : '') + '" class="tile' + (w === featuredWork ? ' featured' : '') + '" style="--delay:' + Math.min(i * 40, 280) + 'ms;--pastel:' + grp.color + '"><span class="thumb ' + img.key + '">' + (w.id==='photo'?pic('photo1')+pic('photo2'):pic(img.key)) + label + '</span><span class="details"><b>' + w.title + '</b>' + icon('up') + '</span><span class="meta"><b>' + grp.name + '</b>' + w.source + '</span></a>'
    }).join('')

}
$('#top').onclick = () => window.scrollTo({ top: 0, behavior: 'smooth' })
window.addEventListener('hashchange', () => route())
const closeButton = '<button class="circle close" aria-label="닫기">' + icon('close') + '</button>'
function hideSheet() {
    sheet.onwheel = null
    sizeWatcher?.disconnect()
    $$('video', sheet).forEach(v => v.pause())
    sheet.close(); sheet.replaceChildren()
    if (project && origin?.isConnected) origin.focus({ preventScroll: true })
    project = null
}
function dismiss() {
    if (light.open) { light.close(); return }
    if (sheet.classList.contains('wide')) { expandWeb(false); return }
    if (!project) { hideSheet(); return }
    if (history.state?.portfolio) history.back()
    else { history.replaceState(null, '', inScene ? '#tray/' + project.id : '#grid' + (filter ? '/' + filter : '')); route() }
}
function moveProject(dir) {
    if(pool.length===1) return dismiss()
    const next = pool[(pool.indexOf(project) + dir + pool.length) % pool.length]
    history.replaceState(history.state, '', '#project/' + next.id + (inScene ? '/tray' : filter ? '/' + filter : ''))
    tick(610); route()
}
const webWorks = new Set(['oimu', 'code'])
let sizeWatcher
function openWork(w) {
    sizeWatcher?.disconnect()
    project = w; slide = 0
    if (['alley', 'cafe', 'farm', 'flic','malle','photo'].includes(w.id)) {
        sheet.onwheel = null
        sheet.className = 'caseview'
        const ownHeader = w.id !== 'alley'
        const backButton = ownHeader ? '' : '<button class="case-return">← 돌아가기</button>'
        const permissions = ownHeader ? 'allow-scripts allow-popups allow-popups-to-escape-sandbox' : 'allow-scripts'
        sheet.innerHTML = '<span hidden id="dialog-title">' + w.title + '</span>' + backButton +
            '<iframe id="caseview" title="' + w.title + ' 상세페이지" ' + (location.protocol==="file:" && ["flic","malle","photo"].includes(w.id) ? "" : 'sandbox="'+permissions+'"') +
            ' allow="autoplay; fullscreen" src="web/' + w.id + (w.id === 'flic' ? '/case.html?v=h5' : '/index.html') + (w.id === 'farm' ? '?v=farm3' : w.id === 'cafe' ? '?v=brand4' : ['photo','malle'].includes(w.id) ? '?v=h6&from=' + (inScene?'tray':filter||'all') : '') + '"></iframe>'
        if (!sheet.open) sheet.showModal()
        sheet.scrollTop = 0
        const back = $('.case-return', sheet)
        if (back) back.onclick = returnToTray
        const focusTarget = back || $('#caseview', sheet)
        focusTarget.focus({ preventScroll: true })
        return
    }
    const g = groups[w.cat], live = webWorks.has(w.id)
    const thumbs = w.items.map((item, i) => '<button class="mini" aria-label="' + item.caption + '" data-index="' + i + '">' + pic(item.key) + (item.video ? icon('play') : '') + '</button>').join('')
    const pages = w.items.map(({ key, video, caption }, i) => {
        const label = w.title + ' · ' + caption
        const content = video ? `<video controls playsinline preload="none" poster="${file(key)}" aria-label="${label}" src="media/${key}.mp4"></video><button class="bigplay" aria-label="영상 재생">${icon('play')}</button>` :
            '<div class="frame ' + (key === 'knotted' ? 'long' : '') + '">' + pic(key, label) + '</div><button class="zoom circle" aria-label="이미지 확대">' + icon('zoom') + '</button>'
        return '<div class="page" role="group" aria-label="' + (i + 1) + ' / ' + w.items.length + '">' + content + '</div>'
    }).join('')
    sheet.className = 'work'
    sheet.style.setProperty('--pastel', g.color)
    sheet.innerHTML = `
 <div class="modal-head"><span class="tag">${icon(g.icon)} ${g.name}</span>
 ${live ? '<div class="viewModes"><button id="webMode">웹 보기</button><button id="stillMode">장면 보기</button></div>' : ''}${closeButton}</div>
 <div class="story">
  <div class="gallery">
   <div class="viewer">
    ${live ? '<div class="webWindow"><iframe sandbox="allow-scripts' + (w.id === 'code' ? ' allow-popups allow-popups-to-escape-sandbox' : '') + '" title="' + w.title + ' 웹 미리보기" src="web/' + w.id + '/index.html"></iframe></div>' : ''}
    <div class="reel" tabindex="0" aria-label="작품 장면">${pages}</div>
   </div>
   <div class="media-controls"><span id="caption" aria-live="polite"></span>
   ${live ? '<button id="expandWeb" aria-pressed="false">크게 보기 ' + icon('up') + '</button>' : ''}
   ${w.items.length > 1 ? '<div class="step"><button class="circle" data-media="-1" aria-label="이전 장면">' + icon('left') + '</button><span id="counter"></span><button class="circle" data-media="1" aria-label="다음 장면">' + icon('right') + '</button></div>' : ''}</div>
  </div>
  <div class="copy"><span class="source">${w.source}</span>
   <h2 id="dialog-title">${w.title}</h2><h3>${w.role}</h3><p class="ask">${w.question}</p><p>${w.desc.replace(/\n/g, '<br>')}</p>
   ${w.id === 'code' ? '<a href="https://woogiewoo.github.io/jol_port_1113/" target="_blank" rel="noopener noreferrer" style="display:inline-block;margin:6px 0 12px;font-weight:700;text-decoration:underline;text-underline-offset:4px">졸업전시 작가 페이지 열기 ↗</a>' : ''}
   ${w.items.length > 1 ? '<div class="thumbs">' + thumbs + '</div>' : ''}
  </div>
 </div>
 <div class="modal-end"><button data-next="-1">${icon('left')} 이전 작업</button><span>${pool.indexOf(w) + 1} / ${pool.length}</span><button data-next="1">다음 작업 ${icon('right')}</button></div>`
    if (!sheet.open) sheet.showModal()
    $('.close', sheet).focus({ preventScroll: true })
    sheet.scrollTop = 0
    const reel = $('.reel')
    $$('.page', reel).forEach((page, i) => {
        const v = $('video', page)
        if (v) {
            const btn = $('.bigplay', page)
            btn.onclick = () => v.play().catch(() => { if (v.error) $('#caption').textContent = '브라우저에서 영상을 재생할 수 없습니다' })
            v.onplay = () => { btn.hidden = true; $$('video', reel).forEach(other => { if (other !== v) other.pause() }) }
            v.onended = () => btn.hidden = false
        } else {
            const enlarge = () => { if (performance.now() > blockUntil) { updateSlide(i); zoom() } }
            $('.frame', page).onclick = enlarge
            $('.zoom', page).onclick = enlarge
        }
    })
    // Discrete wheels often fall short of the native snap threshold. Keep
    // vertical touch scrolling native and group trackpad inertia into one turn.
    let accumulated = 0, lastWheel = -Infinity, lockedUntil = 0
    sheet.onwheel = e => {
        if (!reel.isConnected || reel.hidden || e.ctrlKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return
        const inside = reel.contains(e.target)
        if (!inside && sheet.scrollHeight > sheet.clientHeight + 2) return
        const long = $('.long', reel)
        if (long) {
            if (!inside) { e.preventDefault(); long.scrollTop += e.deltaY }
            return
        }
        if (w.items.length === 1) return
        const now = performance.now(), gap = now - lastWheel
        lastWheel = now
        const delta = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? reel.clientHeight : 1)
        if (gap > 155 || Math.sign(accumulated) !== Math.sign(delta)) accumulated = 0
        if (now < lockedUntil) {
            if (gap < 70 && Math.abs(delta) < 32) lockedUntil = Math.max(lockedUntil, now + 90)
            e.preventDefault(); return
        }
        const target = slide + Math.sign(delta)
        if (target < 0 || target >= w.items.length) return
        e.preventDefault()
        accumulated += delta
        if (Math.abs(accumulated) < 12) return
        lockedUntil = now + 405; accumulated = 0
        renderSlide(target)
    }
    reel.onscroll = () => {
        if (!reel.isConnected || !reel.clientHeight) return
        const i = Math.round(reel.scrollTop / reel.clientHeight)
        if (i !== slide && w.items[i]) updateSlide(i)
    }
    if (live) {
        const box = $('.webWindow'), frame = $('iframe', box)
        sizeWatcher = new ResizeObserver(() => {
            if (!box.clientWidth) return
            const scale = w.id === 'code' ? 1 : Math.min(1, box.clientWidth / 1280)
            frame.style.width = box.clientWidth / scale + 'px'
            frame.style.height = box.clientHeight / scale + 'px'
            frame.style.transform = 'scale(' + scale + ')'
        })
        sizeWatcher.observe(box)
        $('#webMode').onclick = () => showWeb(true)
        $('#stillMode').onclick = () => showWeb(false)
        $('#expandWeb').onclick = () => expandWeb(!sheet.classList.contains('wide'))
        showWeb(true)
    } else updateSlide(0)
}
function expandWeb(wide) {
    sheet.classList.toggle('wide', wide)
    $('#expandWeb').setAttribute('aria-pressed', String(wide))
    $('#expandWeb').innerHTML = wide ? '작게 보기' : '크게 보기 ' + icon('up')
    sheet.scrollTop = 0
}
function showWeb(show) {
    const web = $('.webWindow')
    if (!web) return
    if (!show && sheet.classList.contains('wide')) expandWeb(false)
    web.hidden = !show
    $('.reel').hidden = show
    $('.media-controls .step').hidden = show
    $('#expandWeb').hidden = !show
    $('#webMode').setAttribute('aria-pressed', String(show))
    $('#stillMode').setAttribute('aria-pressed', String(!show))
    if (show) {
        $('#caption').textContent = project.id === 'code' ? '분야를 고르고 작가 카드를 눌러 보세요' : '웹페이지 안에서 스크롤해 보세요'
        $$('.mini').forEach(btn => btn.setAttribute('aria-pressed', 'false'))
    } else updateSlide(slide)
}
function updateSlide(n) {
    slide = n
    const list = project.items
    $('#caption').textContent = list[n].caption
    if ($('#counter')) $('#counter').textContent = (n + 1) + ' / ' + list.length
    $$('.mini').forEach((b, i) => b.setAttribute('aria-pressed', i === n))
    $$('.page', sheet).forEach((page, i) => { if (i !== n) $('video', page)?.pause() })
}
function renderSlide(n) {
    const reel = $('.reel')
    const i = (n + project.items.length) % project.items.length
    const wasWeb = reel.hidden
    if (wasWeb) showWeb(false)
    if (phone.matches && sheet.scrollTop > 0) sheet.scrollTo({ top: 0, behavior: 'smooth' })
    reel.scrollTo({ top: reel.children[i].offsetTop, behavior: wasWeb ? 'instant' : 'smooth' })
    if (wasWeb) updateSlide(i)
}
window.addEventListener('message', e => {
    if(e.source && e.source === $('#caseview')?.contentWindow && e.data==='next-case') return moveProject(1)
    const trayRequest = (e.data === 'flic-tray' && project?.id === 'flic') ||
        (e.data === 'farm-tray' && project?.id === 'farm') ||
        (e.data === 'cafe-selected' && project?.id === 'cafe')
    if (trayRequest && e.source && e.source === $('#caseview')?.contentWindow) returnToTray()
    if (e.data === 'exit-preview' && e.source && e.source === $('.webWindow iframe, #caseview')?.contentWindow) dismiss()
})
function navigate(dir) {
    if (project && $('.reel', sheet) && project.items.length > 1) { renderSlide($('.reel').hidden ? 0 : slide + dir); tick(540) }
}
function zoom() {
    const item = project.items[slide]
    light.innerHTML = closeButton + '<div class="full">' + pic(item.key, item.caption) + '</div>'
    light.showModal()
    const frame = $('.full')
    frame.onclick = () => { frame.classList.toggle('actual') }
    if (item.key === 'knotted') frame.classList.add('actual')
}
swipe(sheet, navigate)
for (const modal of [sheet, light]) {
    modal.addEventListener('cancel', e => { e.preventDefault(); dismiss() })
    modal.onclick = e => {
        const btn = e.target.closest('button')
        if (e.target === modal) {
            const r = modal.getBoundingClientRect()
            if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dismiss()
        }
        if (!btn) return
        if (btn.classList.contains('close')) {
            if (modal === sheet && sheet.classList.contains('wide')) expandWeb(false)
            dismiss()
        }
        if (btn.hasAttribute('data-index')) renderSlide(+btn.dataset.index)
        if (btn.dataset.media) navigate(+btn.dataset.media)
        if (btn.dataset.next) moveProject(+btn.dataset.next)
    }
}
const email = 'seonguk0460@naver.com'
function info(about) {
    sheet.className = 'profile'
    sheet.innerHTML = `
 <div class="modal-head"><strong>${about ? 'Profile' : 'Contact'}</strong>${closeButton}</div>
 <div class="bio">
 ${about ? `<div class="hello"><h2 id="dialog-title">박성욱<br><span>Seonguk Park</span></h2><img src="dumpling.svg" alt="뿔테안경을 쓴 만두"></div>
 <h3 class="profileLead">찜기 안에는 뭐가 들어 있을까?</h3>
 <p class="introCopy">찜기 뚜껑을 열기 전부터 그 안에 든 만두를 상상합니다. 디자인할 때도 누군가의 다음 행동이 궁금합니다.</p>
 <p class="introCopy">선크림을 집었을 때 어떤 글자부터 읽을지, 도장을 모아 받은 키링을 어느 가방에 달지 떠올립니다.</p>
 <p class="introCopy"><strong>그렇게 로고를 어디에 놓고 무엇을 크게 보여줄지 정하는 시각디자이너 박성욱입니다.</strong></p>
 <div class="cv"><b>2026.09 – 11</b><span>2D 모션그래픽 및 영상 디자인 과정 이수</span><b>2026.05 – 08</b><span>네이콘 디자인팀 인턴</span><b>2026.02</b><span>한국폴리텍대학 서울정수캠퍼스<br>시각디자인과 졸업</span></div>`:
            `<h2 id="dialog-title">Let's talk<span>!</span></h2><p>작업이나 협업에 관한 이야기는 메일로 보내주세요.</p>`}
 <div class="email"><a href="mailto:${email}">${email} ${icon('up')}</a><button class="circle" id="copy" aria-label="이메일 주소 복사">${icon('copy')}</button></div>
 <div class="feedback" role="status"></div>
 </div>`
    $('#copy').onclick = async () => {
        const feedback = $('.feedback')
        try { await navigator.clipboard.writeText(email); feedback.textContent = '이메일 주소를 복사했습니다' }
        catch {
            const r = document.createRange(); r.selectNodeContents($('.email a')); getSelection().removeAllRanges(); getSelection().addRange(r)
            feedback.textContent = '선택된 이메일 주소를 복사해 주세요.'
        }
    }
    sheet.showModal(); sheet.scrollTop = 0; tick(630)
}
$$('[data-info]').forEach(b => b.onclick = () => info(b.dataset.info === 'about'))
