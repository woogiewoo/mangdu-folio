// Each interval includes a stationary reading zone after its transition.
history.scrollRestoration = 'manual'
// Use one category and one order for both the steamer and the Works filters.
const shelves = groups.map(g => ({ name: g.name, items: works.filter(w => w.cat === g.id) }))
const featuredWork = shelves[0].items[0]
const trayWorks = shelves.flatMap(s => s.items)
const levels = ['처음', 'About', ...shelves.map(s => s.name), 'Contact']
const plates = $('#plates'), dots = $('#levels'), stage = $('#stage'), canvas = $('#kitchen')
const clamp = v => Math.min(1, Math.max(0, v))
const ease = v => (v = clamp(v), v * v * (3 - 2 * v))
const mix = (a, b, k) => a + (b - a) * k
const span = (p, a, b) => ease((p - a) / (b - a))
let draw, step = 1, current = 0, progress = 0, intro = null, dirty = true, prevTime = 0, autoScroll, smoothed = 0
let inScene = true, storedHome = 0, gridScroll = 0, stopPop = 0
const padNum = i => String(i).padStart(2, '0')
const plateViews = levels.slice(1, 7).map((name, index) => {
    const section = document.createElement('section')
    section.className = 'plate'; section.setAttribute('aria-label', name)
    const items = shelves[index - 1]?.items || []
    section.innerHTML = '<div class="layerName"><em>' + padNum(index + 1) + '</em>' + name + '</div>' +
        (index === 0 ? '<div class="aboutMe"><img src="dumpling.svg" alt=""><h2>눈길이 머무는 순간</h2><p>추운 겨울, 골목을 걷다<br>하얀 김이 피어오르는 만두가게를 지나갈 때면<br>저도 모르게 발걸음을 멈추곤 합니다<br>저 찜기 안에는 어떤 맛있는 만두가 들어 있을까?</p><button class="smallBtn">프로필 보기 ' + icon('up') + '</button></div>' :
            '<div class="trayCards">' + items.map((w, j) => {
                const img = w.items[0]
                return '<a class="bun' + (w === featuredWork ? ' featured' : '') + '" href="#project/' + w.id + '/tray"><span class="thumb ' + img.key + '">' + pic(w.id==='alley'?'bag':img.key, w.title) + (img.video ? '<i>' + icon('play') + '</i>' : '') + '</span><b>' + w.title + icon('up') + '</b><span class="boil" aria-hidden="true"><span></span><span></span><span></span><span></span></span></a>'
            }).join('') + '</div><div class="mobileNav"><button aria-label="이전 카드">' + icon('left') + '</button><span>1 / ' + items.length + '</span><button aria-label="다음 카드">' + icon('right') + '</button></div>')
    plates.append(section)
    if (!index) $('button', section).onclick = () => { cancelMove(); info(true) }
    else {
        let j = 0
        const setCard = dir => {
            j = (j + dir + items.length) % items.length
            $$('.bun', section).forEach((el, i) => el.classList.toggle('selected', i === j))
            if (items.length > 1) $('.mobileNav span', section).textContent = (j + 1) + ' / ' + items.length
            if (dir && items.length > 1) tick(540)
        }
        if (items.length === 1) $('.mobileNav', section).remove()
        section.showSelected = id => { j = Math.max(0, items.findIndex(item => item.id === id)); setCard(0) }
        setCard(0)
        $$('.mobileNav button', section).forEach((b, i) => b.onclick = () => setCard(i ? 1 : -1))
        swipe($('.trayCards', section), dir => { if (phone.matches) setCard(dir) })
    }
    return section
})
dots.innerHTML = levels.map((l, i) => '<button aria-label="' + l + '"><span>' + l + '</span></button>').join('')
const dotList = $$('button', dots)
dotList.forEach((b, i) => b.onclick = () => go(i))
function resize() {
    const last = progress
    step = Math.round(Math.max(460, stage.clientHeight * .91))
    home.style.height = 'calc(' + 7 * step + 'px + 100dvh)'
    if (inScene) window.scrollTo(0, Math.round(last * step))
    dirty = true
}
// The valve can open without a flame. Each click advances the same gauge
// that follows the handle back to zero after the failed first attempt.
const strikes = [1.44, 1.79, 2.14, 4.72, 5.03, 5.34]
const releaseAt = 2.67, restAt = 3.35, retryAt = restAt + .5
const catchAt = strikes.at(-1), pullBack = catchAt + .66, introEnd = pullBack + 2
const gauge = $('#ignition'), heatText = $('#heatText'), heatValue = $('#heatValue'), heatFill = $('#heatFill'), heatIcon = $('svg', gauge)
function ignitionAt(t) {
    const back = span(t, releaseAt, restAt), retry = span(t, retryAt, strikes[3] - .09)
    const valve = span(t, .48, strikes[0] - .09) - back + retry
    const clicks = strikes.filter(at => t >= at).length
    const age = clicks ? t - strikes[clicks - 1] : 99
    const kick = 1 - span(age, .015, .17)
    const catchUp = span(t, catchAt, catchAt + .11)
    const burst = catchUp * (1 - span(t, catchAt + .11, catchAt + .42))
    const power = catchUp + .34 * burst
    const ticks = strikes.map(at => span(t, at, at + .13))
    const value = 40 * valve + 9 * (ticks[0] + ticks[1] + ticks[2]) * (1 - back)
        + 18 * retry + 12 * ticks[3] + 13 * ticks[4] + 17 * catchUp
    const label = t >= catchAt ? 'All fired up!' : t >= releaseAt && t < strikes[3] ? 'One more try...' : 'Heating up...'
    return { valve, power, clicks, age, kick, burst, label, percent: Math.round(value) }
}
// A piezo snap, a short contact bounce and the click of the valve.
let sparkBuffer
function strikeSound() {
    if (audio?.state !== 'running' || sound.getAttribute('aria-pressed') !== 'true') return
    if (!sparkBuffer) {
        const rate = audio.sampleRate
        sparkBuffer = audio.createBuffer(1, Math.ceil(rate * .064), rate)
        const samples = sparkBuffer.getChannelData(0)
        let prior = 0
        for (let i = 0; i < samples.length; i++) {
            const t = i / rate, noise = Math.random() * 2 - 1
            const edge = (noise - prior) * .5
            prior = noise
            const snap = Math.exp(-t * 520) + (t > .004 ? .42 * Math.exp(-650 * (t - .004)) : 0)
            const metal = Math.sin(2 * Math.PI * 2830 * t) * Math.exp(-t * 240)
            const valve = Math.sin(2 * Math.PI * 640 * t) * Math.exp(-t * 108)
            samples[i] = .39 * edge * snap + .12 * metal + .10 * valve
        }
    }
    const src = audio.createBufferSource()
    src.buffer = sparkBuffer
    src.playbackRate.value = .97 + Math.random() * .06
    src.connect(audio.destination)
    src.start()
}
const holdHint = $('#holdHint')
holdHint.addEventListener('animationend', e => {
    if (e.animationName === 'hintBounce' && holdHint.dataset.motion === 'bounce') delete holdHint.dataset.motion
})
const press = $('#ignitePress')
const firstStart = .48, firstEnd = strikes[2] + .13, holdEnd = catchAt + .11
function beginPress(key) {
    if (intro?.waiting || intro?.phase === 'draining') holdHint.dataset.motion = 'down'
    if (intro?.phase === 'draining') {
        intro.phase = intro.resumePhase
        intro.owner = key
        intro.last = performance.now()
        return
    }
    if (!intro?.waiting) return
    if (intro.phase === 'ready') {
        try {
            if (!audio) {
                audio = new AudioContext({latencyHint:'interactive'})
                sound.setAttribute('aria-pressed','true')
                sound.title = '효과음 끄기'
            }
            if (audio.state !== 'running') audio.resume().catch(() => {})
        } catch { /* Visual ignition works without audio. */ }
        intro.phase = 'first'
        intro.owner = key
        intro.elapsed = firstStart
    } else {
        intro.phase = 'holding'
        intro.owner = key
        intro.elapsed = retryAt
    }
    intro.waiting = false
    intro.last = performance.now()
    dirty = true
    tick(310)
}
function retryReady() {
    Object.assign(intro,{phase:'retry',owner:null,waiting:true,last:0,elapsed:retryAt,clicks:3})
    dirty = true
}
function releasePress(key) {
    if (!intro || intro.auto || intro.owner !== key || !['holding','first'].includes(intro.phase)) return
    holdHint.dataset.motion = 'bounce'
    Object.assign(intro,{phase:'draining',resumePhase:intro.phase,from:intro.elapsed,
        owner:null,drainTime:0,last:performance.now()})
    dirty = true
}
press.onpointerdown = e => {
    if (!e.isPrimary || e.button !== 0) return
    press.setPointerCapture(e.pointerId)
    if (e.pointerType !== "touch") beginPress(e.pointerId)
}
press.onpointerup = e => {
    if (e.pointerType !== 'touch') return releasePress(e.pointerId)
    if (!e.isPrimary || !intro || (!intro.waiting && intro.phase !== 'draining')) return
    intro.auto = true
    beginPress(e.pointerId)
}
press.onpointercancel = press.onlostpointercapture = e => releasePress(e.pointerId)
press.oncontextmenu = e => e.preventDefault()
press.onkeydown = e => {
    if (e.key !== ' ' && e.key !== 'Enter') return
    e.preventDefault()
    if (!e.repeat) beginPress(e.code)
}
press.onkeyup = e => releasePress(e.code)
function interruptHold() {
    if (intro) releasePress(intro.owner)
}
press.onblur = interruptHold
window.addEventListener('blur',interruptHold)
document.addEventListener('visibilitychange',()=>{if(document.hidden) interruptHold()})
function showIgnition(state) {
    const { clicks, kick, burst, label, percent } = state
    if (clicks > intro.clicks) {
        strikeSound(); intro.clicks = clicks

    }
    if (heatText.textContent !== label) heatText.textContent = label
    if (gauge.getAttribute('aria-valuenow') !== String(percent)) {
        gauge.setAttribute('aria-valuenow', percent)
        heatValue.textContent = percent + '%'
        heatFill.style.width = percent + '%'
    }
    gauge.classList.toggle('lit', percent === 100)
    heatIcon.style.transform = 'scale(' + (1 + .24 * kick + .2 * burst) + ') rotate(' + ((clicks % 2 ? 1 : -1) * kick * 12) + 'deg)'
}
function endIntro() {
    intro = null
    delete holdHint.dataset.motion
    holdHint.hidden = true
    press.hidden = true
    document.body.classList.remove('opening')
    dirty = true
}
function startIntro() {
    if (!inScene) return
    window.scrollTo(0, 0); progress = smoothed = 0; autoScroll = null
    if (!draw) { endIntro(); canvas.animate([{ transform: 'scale(1.16)', opacity: .2 }, { transform: 'scale(.98)', opacity: 1, offset: .8 }, { transform: 'scale(1)', opacity: 1 }], { duration: 1550, easing: 'ease-out' }); return }
    holdHint.querySelector('span').textContent = matchMedia('(pointer: coarse)').matches ? 'Tap to start!' : 'Press & hold!'
    press.hidden = false
    intro = { phase:"ready", waiting:true, last: 0, elapsed: 0, clicks: 0 }; document.body.classList.add('opening'); dirty = true
}
function go(n, instant = false) {
    endIntro()
    n = Math.max(0, Math.min(7, n))
    const target = n === 0 ? 0 : n === 7 ? 7 : n - .08
    if (instant || !draw) { smoothed = target; window.scrollTo(0, Math.round(target * step)); dirty = true; autoScroll = null; return }
    autoScroll = { start: performance.now(), from: scrollY / step, to: target, duration: Math.min(1480, 540 + Math.abs(target - progress) * 205) }
    tick(550)
}
function cancelMove() { autoScroll = null }
addEventListener('wheel', cancelMove, { passive: true })
addEventListener('touchstart', cancelMove, { passive: true })
addEventListener('scroll', () => {
    if (!inScene) return
    if (scrollY > 1 && intro) window.scrollTo(0,0)
    dirty = true
}, { passive: true })
addEventListener('resize', () => { if (inScene) resize() })

$('#start').onclick = $('#openLid').onclick = () => go(1)
$('#replay').onclick = () => startIntro()
$('#again').onclick = () => go(0)
$('#prev').onclick = () => go(current - 1)
$('#next').onclick = () => go(current + 1)
$('#about').onclick = () => { cancelMove(); info(true) }
$('.brand').onclick = e => { if (inScene) { e.preventDefault(); go(0) } }
function setLevel(i) {
    current = i
    dotList.forEach((b, j) => b.setAttribute('aria-current', i === j ? 'step' : 'false'))
    $('#status').textContent = levels[i]
    $('#position').textContent = levels[i] + '  ·  ' + padNum(i) + ' / 06'
    $('#pager').hidden = i === 0 || i === 7
    $('#replay').hidden = i !== 0 || !draw
    $('#glNote').hidden = !!draw || i !== 0
    $('#openLid').hidden = i !== 0
    if (i > 0) tick(395 + 40 * i)
}
function fade(el, a) {
    el.style.opacity = a
    if (el.inert !== (a < .66)) el.inert = a < .66
    el.style.visibility = a < .002 ? 'hidden' : 'visible'
}
// Use a stable touch target even when the bun springs up in the pot.
const meet = $('#meet')
let burstAt = -1e4, showProfile = 0, hoverAt = -1e4
const gaze = { x: 0, y: 0, near: false }
function lookAtPointer(e) {
    if (!gaze.near) hoverAt = performance.now() / 1000
    const box = meet.getBoundingClientRect()
    gaze.x = clamp((e.clientX - box.left) / box.width) * 2 - 1
    gaze.y = clamp((e.clientY - box.top) / box.height) * 2 - 1
    gaze.near = true
}
meet.onpointerenter = meet.onpointermove = lookAtPointer
meet.onpointerleave = () => { gaze.near = false; gaze.x = gaze.y = 0 }
meet.onfocus = () => { if (!gaze.near) hoverAt = performance.now() / 1000; gaze.near = true }
meet.onblur = meet.onpointerleave
function steamSound() {
    if (!audio || sound.getAttribute('aria-pressed') !== 'true') return
    const data = audio.createBuffer(1, Math.floor(audio.sampleRate * .48), audio.sampleRate)
    const noise = data.getChannelData(0)
    for (let k = 0; k < noise.length; k++)noise[k] = Math.random() * 2 - 1
    const src = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain(), t = audio.currentTime
    src.buffer = data; filter.type = 'bandpass'; filter.frequency.setValueAtTime(4200, t); filter.frequency.exponentialRampToValueAtTime(1400, t + .45)
    gain.gain.setValueAtTime(0, t); gain.gain.linearRampToValueAtTime(.105, t + .04); gain.gain.exponentialRampToValueAtTime(.0001, t + .47)
    src.connect(filter).connect(gain).connect(audio.destination); src.start()
}
meet.onclick = () => {
    if (showProfile || sheet.open) return
    if (!draw) { info(true); return }
    burstAt = performance.now() / 1000; meet.classList.add('puffing'); dirty = true
    steamSound()
    showProfile = setTimeout(() => {
        showProfile = 0; meet.classList.remove('puffing')
        if (!meet.hidden && inScene && !sheet.open && progress > 6.83) info(true)
    }, 480)
}
function frame(now) {
    requestAnimationFrame(frame)
    if (!inScene || document.hidden || sheet.open && !dirty) return
    if (autoScroll) {
        const { from, to, start, duration } = autoScroll
        const t = clamp((now - start) / duration)
        smoothed = mix(from, to, ease(t))
        window.scrollTo(0, Math.round(smoothed * step))
        if (t === 1) autoScroll = null
        dirty = true
    }
    const raw = Math.max(0, Math.min(7, scrollY / step))
    if (!dirty && intro?.waiting) return
    if (!dirty && !intro) {
        if (!draw || now - prevTime < 30) return
    }
    const dt = Math.min(32, Math.max(1, now - prevTime))
    prevTime = now; dirty = false
    progress = raw
    // Smooth discrete wheel steps without taking control of native scrolling.
    if (!draw) smoothed = Math.round(raw)
    else if (!autoScroll) {
        smoothed = mix(smoothed, raw, 1 - Math.exp(-dt / 54))
        if (Math.abs(smoothed - raw) < .001) smoothed = raw
        else dirty = true
    }
    const p = smoothed
    const w = stage.clientWidth, h = stage.clientHeight, mobile = w / h < .95
    if (!w || !h) return
    const time = now * .001
    if (intro && !intro.waiting) {
        // Keep the ignition visible even on an initial slow WebGL shader compile.
        const delta = clamp((now - intro.last) / 90) * .09
        intro.last = now
        if (intro.phase === 'draining') {
            const first = intro.resumePhase === 'first'
            const base = first ? firstStart : retryAt
            intro.drainTime += delta
            const duration = .38 + .5 * (intro.from - base) / ((first ? firstEnd : holdEnd) - base)
            intro.elapsed = mix(intro.from,base,span(intro.drainTime,0,duration))
            intro.clicks = strikes.filter(t=>t<=intro.elapsed).length
            if (intro.drainTime >= duration) {
                if (first) Object.assign(intro,{phase:'ready',waiting:true,elapsed:0,clicks:0})
                else retryReady()
            }
        } else intro.elapsed += delta
        if (intro.phase === 'first' && intro.elapsed >= firstEnd) {
            intro.phase = 'miss'
            intro.owner = null
        }
        if (intro.phase === 'miss' && intro.elapsed >= restAt) {
            if (!intro.auto) retryReady()
            else if (intro.elapsed >= retryAt) intro.phase = 'holding'
        }
        if (intro.phase === 'holding' && intro.elapsed >= holdEnd) {
            steamSound()
            intro.phase = 'lit'
            intro.owner = null
        }
    }
    if (intro && intro.elapsed >= introEnd) endIntro()
    const sec = intro ? intro.elapsed : introEnd
    const ignition = intro ? ignitionAt(sec) : null
    if (ignition) {
        const phase = intro.phase
        holdHint.hidden = phase === 'lit' && sec > holdEnd + .54
        const held = phase === 'first' || phase === 'holding'
        if (held) holdHint.dataset.motion = 'down'
        else if (holdHint.dataset.motion === 'down') holdHint.dataset.motion = 'bounce'
        ignition.label = {ready:'Ready?',first:'Hold on!',miss:'Oops!',retry:'Hold again!',holding:'Keep holding!',draining:'Press & hold',lit:'All fired up!'}[phase]
        if (intro.auto) {
            ignition.label = {first:'Heating up!',miss:sec >= restAt ? 'One more try!' : 'Oops!',holding:'Almost there!',lit:'All fired up!'}[phase]
            const cue = phase === 'first' ? 'Heating up!' : phase === 'miss' ? 'Oops!' : phase === 'lit' ? 'Ta-da!' : 'Almost there!'
            if (holdHint.firstChild.textContent !== cue) holdHint.firstChild.textContent = cue
        }
        const active = phase === 'draining' ? intro.resumePhase : phase
        if (active === 'first') ignition.percent = Math.min(66, Math.floor(67 * (sec-firstStart)/(firstEnd-firstStart)))
        if (active === 'holding') ignition.percent = Math.min(99, Math.floor(100 * (sec-retryAt)/(holdEnd-retryAt)))
        if (phase === 'holding') ignition.power = 0
        if (phase === 'draining') Object.assign(ignition,{age:99,kick:0,burst:0,power:0})
        if (phase === 'lit') ignition.percent = 100
        if (phase === 'retry') ignition.percent = 0
        press.setAttribute('aria-label',intro.waiting ? holdHint.firstChild.textContent : ignition.label)
        showIgnition(ignition)
    }
    const zoom = 1 - span(sec, pullBack, introEnd)
    const level = Math.min(7, Math.floor(p + .54))
    if (level !== current) setLevel(level)
    const open = span(p, .08, .84), lift = span(p, 0, .59), out = span(p, 6.35, 6.98)
    const move = Array.from({ length: 6 }, (_, i) => span(p, i + 1.12, i + 1.78))
    const exposure = span(sec, pullBack + .72, introEnd - .1) * (1 - span(p, .085, .36))
    const viewH = mobile ? Math.max(h < 660 ? 16.8 : 15.4, 6.02 * h / w) : Math.max(9.68, 13.12 * h / w)
    const diameter = Math.min(w * (phone.matches ? .96 : .87), h - (h < 615 && !mobile ? 78 : mobile ? 182 : 116), h * (mobile ? .81 : .875))
    const topW = w * 3.88 / diameter
    const width = mix(mix(viewH * w / h, topW, open), Math.max(1.68, 1.94 * w / h), zoom)
    const cx = mix(mix(mobile ? .5 : .684, .5, open), .5, zoom)
    const cy = mix(mix(mobile ? .615 : .502, mobile ? .49 : .505, open), mobile ? .49 : .51, zoom)
    const angle = mix(mix(.293, Math.PI / 2 - .00001, open), .048, zoom)
    const focusY = mix(mix(3.04, 5.14, open), .78, zoom)
    const power = (ignition?.power ?? 1) * (1 - span(p, 6.62, 6.9))
    const idle = (1 - span(p, 0, .17)) * (1 - zoom) * (1)
    const sceneWidth = mix(width, viewH * w / h, out)
    // The basket and its HTML cards share the same camera movement.
    const turning = Math.max(...move.map(t => 4 * t * (1 - t)))
    const heat = draw ? open * (1 - out) : 0
    const pulse = (Math.max(0, Math.sin(time * 3.9)) ** 4 + .4 * Math.max(0, Math.sin(time * 3.9 - 1.23)) ** 6)
    const dx = heat * diameter * .0027 * Math.sin(time * 10) * (.32 + pulse + turning)
    const dy = -heat * diameter * (.006 * pulse + turning * (.014 * pulse + .011))
    const sceneX = mix(cx, mobile ? .5 : .682, out) + dx / w
    const sceneY = mix(cy, mobile ? .64 : .57, out) + dy / h
    const unit = h / viewH
    if (out < .94 && !meet.hidden) meet.onpointerleave()
    meet.hidden = out < .94
    if (!meet.hidden) {
        const size = 2.42 * unit
        Object.assign(meet.style, { left: sceneX * w + 'px', top: sceneY * h - 1.19 * unit + 'px', width: size + 'px', height: size * .9 + 'px', fontSize: size + 'px' })
    }
    let projection
    if (draw) {
        projection = draw({ w, h, width: sceneWidth, cx: sceneX, cy: sceneY, angle: mix(angle, .48, out), focusY: mix(focusY, 1.2, out), zoom, power, ignition, out, lift, time, idle, move, heat, turning, gaze, hoverAge: time - hoverAt, burst: time - burstAt, animate: true })
    } else {
        canvas.dataset.mode = level === 0 ? 'hero' : level === 7 ? 'end' : 'tray'
        const hero = level === 0 || level === 7
        const size = hero ? 8.6 * h / viewH : diameter
        canvas.style.backgroundSize = size + 'px ' + size + 'px'
        canvas.style.backgroundPosition = ((hero ? sceneX : .5) * w - size / 2) + 'px ' + ((hero ? sceneY : mobile ? .49 : .505) * h - size / 2) + 'px'
    }
    fade($('#intro'), 1 - span(sec, pullBack + .06, pullBack + .58))
    fade($('#cover'), exposure); fade($('#decor'), exposure * (1 - span(p, .01, .135))); fade($('#finish'), span(out, .47, 1))
    $('#openLid').inert = exposure < .8
    $('#cover').style.translate = mobile ? 'none' : -(1 - exposure) * 24 + 'px 0'
    const decor = $('#decor')
    decor.style.left = w * (mobile ? .5 : .684) + 'px'
    decor.style.top = h * (mobile ? .615 : .502) + 'px'
    decor.style.fontSize = unit + 'px'
    plates.classList.toggle('underLid', !!projection)
    canvas.style.pointerEvents = projection ? 'none' : ''
    plates.style.width = diameter + 'px'
    plates.style.left = (w * .5 + (projection ? 0 : dx)) + 'px'
    plates.style.top = (h * (mobile ? .49 : .505) + (projection ? 0 : dy)) + 'px'
    plateViews.forEach((el, i) => {
        if (i === 0 && projection) {
            const { origin, right, down } = projection
            const dx = origin.x * w / 2, dy = ((mobile ? .01 : -.005) - origin.y / 2) * h
            el.style.transform = 'matrix(' + [right.x * w / (2 * diameter), -right.y * h / (2 * diameter), down.x * w / (2 * diameter), -down.y * h / (2 * diameter), dx, dy].join(',') + ')'
            fade(el, 1)
            return
        }
        const leaving = move[i]
        const prior = i ? move[i - 1] : 1
        const showing = i ? span(prior, .21, .63) : Number(open > .9999)
        // Mask the arriving paper behind the physical rim of the outgoing basket.
        el.style.maskImage = i && prior > 0 && prior < .93 ? 'radial-gradient(circle ' + (diameter * .5 * (1 + .18 * prior)) + 'px at ' + (diameter / 2 - w * .09 * prior * prior) + 'px ' + (diameter / 2 - h * 1.17 * prior) + 'px,transparent 99.6%,black 100%)' : 'none'
        el.classList.toggle('simmer', i > 0 && showing > .98 && leaving < .15)
        fade(el, showing * (1 - span(leaving, .68, .91)))
        if (showing > 0 && leaving < 1) el.style.transform = 'translate(' + (-w * .09 * leaving * leaving) + 'px,' + (-1.17 * h * leaving + (1 - showing) * 14) + 'px) rotate(' + (-12 * leaving) + 'deg) scale(' + (1 + .18 * leaving) + ')'
    })
}
function returnToTray() {
    if (!inScene) return dismiss()
    if (inScene && history.state?.portfolio) return dismiss()
    history.replaceState(null, '', '#tray/' + project.id)
    route()
}
function restoreTray(id) {
    const index = shelves.findIndex(s => s.items.some(w => w.id === id))
    if (index < 0) return
    const plate = plateViews[index + 1]
    plate.showSelected(id)
    go(index + 2, true)
    requestAnimationFrame(() => {
        if (!sheet.open && inScene) $('.bun.selected', plate).focus({preventScroll: true})
    })
}
function route() {
    const [view, rawKey, rawContext] = (location.hash.slice(1)||'grid/picks').split('/')
    // Preserve links shared before the categories changed.
    const alias = k => ['photo','photography'].includes(k) ? 'graphic' : k === 'branding' ? 'bx' : k === 'content' ? 'graphic' : k
    const key = view === 'grid' ? alias(rawKey) : rawKey
    const context = key === 'photo' && rawContext === 'picks' ? 'graphic' : key === 'flic' && rawContext === 'web' ? 'bx' : alias(rawContext)
    const w = view === 'project' && works.find(x => x.id === key)
    if (view === 'project' && !w) {
        history.replaceState(null, '', '#grid')
        return route()
    }
    const homeMode = w ? context === 'tray' : view !== 'grid'
    const category = w ? ((context==='picks' && picks.includes(w)) || groups.some(g => g.key === context && inGroup(w, g)) ? context : '') : key || ''
    const page = homeMode ? 'home' : 'grid' + category
    if (light.open) light.close()
    if (sheet.open && !w) hideSheet()
    if (page !== previousPage) {
        if (previousPage && inScene) storedHome = scrollY / step
        if (previousPage && !inScene && homeMode) gridScroll = scrollY
        inScene = homeMode; home.hidden = !inScene; archive.hidden = inScene
        document.body.classList.toggle('gridPage', !inScene)
        cancelMove()
        if (inScene) {
            if (!draw && !document.body.classList.contains('noGL')) try { draw = makeKitchen(canvas) } catch (error) { document.body.classList.add('noGL'); console.warn('기본 보기로 전환', error) }
            resize()
            if (w) restoreTray(w.id)
            else if (!previousPage && !['about','tray','selected'].includes(view)) startIntro()
            else if (view === 'about') go(1, true)
            else { endIntro(); smoothed = storedHome; window.scrollTo(0, Math.round(storedHome * step)) }
        } else {
            endIntro(); showGrid(category)
            window.scrollTo(0, previousPage === 'home' && category === '' ? gridScroll : 0)
        }
    }
    previousPage = page
    if (homeMode) { filter = ''; pool = trayWorks }
    document.title = (w ? w.title : homeMode ? 'Mangdu Folio' : $('#collection').textContent) + ' — 박성욱 · HEAZ'
    if (view === 'tray' || view === 'selected') restoreTray(key || featuredWork.id)
    if (view === 'grid' && history.state?.gridY != null) {
        window.scrollTo(0, history.state.gridY)
    }
    if (w) openWork(w)
    dirty = true
}
function selectWork(e) {
    const a = e.target.closest('a[href^="#project/"]')
    if (!a || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault()
    if (performance.now() < blockUntil || stopPop) return
    origin = a; tick(640); autoScroll = null
    a.classList.add('squeeze')
    const before = location.href
    stopPop = setTimeout(() => {
        stopPop = 0
        if (before === location.href && !sheet.open && !a.closest('[inert]')) {
            // Wheel and swipe navigation can leave an older shelf in the URL.
            if (inScene) history.replaceState(null, '', '#tray/' + a.hash.split('/')[1])
            else history.replaceState({ gridY: scrollY }, '', before)
            history.pushState({ portfolio: true }, '', a.hash)
            route()
        }
        setTimeout(() => a.classList.remove('squeeze'), 260)
    }, 175)
}
$('#tiles').addEventListener('click', selectWork)
plates.addEventListener('click', selectWork)
document.addEventListener('keydown', e => {
    if (intro) return
    if (e.altKey || e.metaKey || e.ctrlKey || light.open || e.target.closest('video')) return
    const dir = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0
    if (dir && sheet.open && project) { e.preventDefault(); e.shiftKey ? moveProject(dir) : navigate(dir) }
    else if (!sheet.open && inScene) {
        if (dir || e.key === 'PageUp' || e.key === 'PageDown') {
            e.preventDefault(); go(current + (dir || (e.key === 'PageDown' ? 1 : -1)))
        } else if (['ArrowUp', 'ArrowDown', 'Home', 'End', ' '].includes(e.key)) cancelMove()
    }
})

canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); document.body.classList.add('noGL'); draw = null; endIntro(); setLevel(current); dirty = true })
setLevel(0); route()
requestAnimationFrame(frame)
