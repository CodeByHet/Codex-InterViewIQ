import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import Lenis from 'lenis'
import { LuArrowRight, LuMic, LuSquare } from 'react-icons/lu'
import Navbar from '../components/Navbar'
import Footer from '../components/Footer'
import AuthModel from '../components/AuthModel'
import { gsap, ScrollTrigger } from '../landing/gsap'
import { Ribbon, segmentAt } from '../landing/Ribbon'
import { SegmentRow, StaticTrack } from '../landing/parts'
import { useMedia } from '../landing/hooks'
import { createStory } from '../landing/story'
import Sequence from '../landing/Sequence'
import { Modes, Pricing } from '../landing/Sections'
import { FINAL, QUESTIONS } from '../landing/data'

const N = QUESTIONS.length
const lerp = (a, b, t) => a + (b - a) * t

function supportsWebGL() {
  try {
    return !!document.createElement('canvas').getContext('webgl2')
  } catch {
    return false
  }
}

const rectOf = (el) => {
  if (!el || !el.isConnected) return null
  const r = el.getBoundingClientRect()
  return { x: r.left, y: r.top, w: r.width, h: r.height }
}
const mixRect = (a, b, t) =>
  !a ? b : !b ? a : { x: lerp(a.x, b.x, t), y: lerp(a.y, b.y, t), w: lerp(a.w, b.w, t), h: lerp(a.h, b.h, t) }

// Microphone input only moves the hero track. Audio is analysed in the
// browser and never recorded or sent anywhere.
function useMic(storyRef) {
  const [state, setState] = useState('off')
  const live = useRef(null)

  const stop = () => {
    const l = live.current
    if (l) {
      cancelAnimationFrame(l.raf)
      l.stream.getTracks().forEach((t) => t.stop())
      l.ctx.close()
    }
    live.current = null
    storyRef.current.micOn = false
    storyRef.current.mic = 0
  }

  const start = async () => {
    if (!navigator.mediaDevices?.getUserMedia) return setState('unsupported')
    setState('starting')
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true })
      const ctx = new AudioContext()
      const analyser = ctx.createAnalyser()
      analyser.fftSize = 1024
      ctx.createMediaStreamSource(stream).connect(analyser)
      const buf = new Uint8Array(analyser.fftSize)
      const l = { stream, ctx, raf: 0 }
      const story = storyRef.current
      const loop = () => {
        analyser.getByteTimeDomainData(buf)
        let sum = 0
        for (let i = 0; i < buf.length; i++) {
          const v = (buf[i] - 128) / 128
          sum += v * v
        }
        const level = Math.min(1, Math.sqrt(sum / buf.length) * 5)
        story.mic += (level - story.mic) * 0.35
        l.raf = requestAnimationFrame(loop)
      }
      live.current = l
      loop()
      storyRef.current.micOn = true
      setState('on')
    } catch {
      setState('blocked')
    }
  }

  useEffect(() => stop, []) // eslint-disable-line react-hooks/exhaustive-deps

  return {
    state,
    toggle: () => {
      if (state === 'on') {
        stop()
        setState('off')
      } else if (state !== 'starting') start()
    },
  }
}

const micCopy = {
  off: '',
  starting: 'Waiting for microphone permission',
  on: 'Listening. Audio stays in this browser',
  blocked: 'Microphone access was blocked',
  unsupported: 'This browser cannot use the microphone here',
}

function Home() {
  const { userData } = useSelector((state) => state.user)
  const navigate = useNavigate()
  const [showAuth, setShowAuth] = useState(false)
  const [hovered, setHovered] = useState(-1)
  const [webgl] = useState(supportsWebGL)

  const rootRef = useRef(null)
  const canvasRef = useRef(null)
  const heroRef = useRef(null)
  const heroTrackRef = useRef(null)
  const heroLabelsRef = useRef(null)
  // Shared by the WebGL loop and the GSAP timelines, see landing/story.js
  const storyRef = useRef(createStory())

  const reduced = useMedia('(prefers-reduced-motion: reduce)')
  const desktop = useMedia('(min-width: 1024px)')
  const pinned = desktop && !reduced && webgl
  const mic = useMic(storyRef)

  const go = (path) => (userData ? navigate(path) : setShowAuth(true))

  // Smooth scrolling, driven by GSAP's ticker so ScrollTrigger and the
  // WebGL track read the same scroll position on the same frame
  useEffect(() => {
    if (reduced) return
    const lenis = new Lenis({ autoRaf: false, lerp: 0.12 })
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)
    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
    }
  }, [reduced])

  // Fonts change line lengths, so measure scroll positions again once they load
  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])

  // The answer track
  useEffect(() => {
    if (!webgl) return
    let ribbon
    try {
      ribbon = new Ribbon(canvasRef.current)
    } catch {
      return
    }
    const root = rootRef.current
    const story = storyRef.current
    let time = 1.3
    const amp = new Array(N).fill(0)
    const act = new Array(N).fill(0)
    const pend = new Array(N).fill(0)
    const score = FINAL.map((s) => s / 10)
    let seqEl = null
    let reportEl = null

    const tick = (_, dt) => {
      if (!reduced) time += Math.min(dt, 50) / 1000
      const k = reduced ? 1 : Math.min(1, dt / 90)
      for (let i = 0; i < N; i++) {
        let target = 0.5
        let a = 0
        if (story.hover === i) {
          target = 1
          a = 1
        }
        if (story.micOn && i === 0) {
          target = 0.12 + story.mic * 1.6
          a = 1
        }
        story.heroAmp[i] += (target - story.heroAmp[i]) * k
        story.heroAct[i] += (a - story.heroAct[i]) * k
      }

      if (!seqEl?.isConnected) seqEl = root.querySelector('[data-track="seq"]')
      if (!reportEl?.isConnected) reportEl = root.querySelector('[data-track="report"]')
      const b = seqEl ? story.seqBlend : 0
      // The labels stay behind while their track travels into the window
      if (heroLabelsRef.current) heroLabelsRef.current.style.opacity = String(1 - Math.min(1, b * 3))
      const s = story.seq
      for (let i = 0; i < N; i++) {
        amp[i] = lerp(story.heroAmp[i] * story.intro, s[`a${i}`], b)
        act[i] = lerp(story.heroAct[i], s[`c${i}`], b)
        pend[i] = lerp(0, s[`p${i}`], b)
      }
      let rect = mixRect(rectOf(heroTrackRef.current), b > 0 ? rectOf(seqEl) : null, b)
      if (story.reportBlend > 0) rect = mixRect(rect, rectOf(reportEl), story.reportBlend)

      ribbon.render({
        rect,
        time,
        amp,
        act,
        pend,
        score,
        flat: story.flat,
        ink: story.ink,
        width: lerp(rect ? Math.min(22, rect.h * 0.12) : 20, 9, b),
      })
    }
    gsap.ticker.add(tick)
    return () => {
      gsap.ticker.remove(tick)
      ribbon.dispose()
    }
  }, [reduced, webgl])

  // First frame: the headline rises line by line, then the track finds its voice
  useLayoutEffect(() => {
    const story = storyRef.current
    if (reduced) {
      story.intro = 1
      return
    }
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ defaults: { ease: 'iq' } })
      tl.from('header', { autoAlpha: 0, duration: 0.6 }, 0)
        .from('[data-a=hero-line]', { yPercent: 105, duration: 1, stagger: 0.1 }, 0.1)
        .from('[data-a=hero-fade]', { autoAlpha: 0, y: 12, duration: 0.8, stagger: 0.08 }, 0.45)
        .fromTo(story, { intro: 0 }, { intro: 1, duration: 1.6 }, 0.5)
    }, rootRef)
    return () => ctx.revert()
  }, [reduced])

  const onTrackMove = (e) => {
    const r = heroTrackRef.current.getBoundingClientRect()
    const i = segmentAt(e.clientX - r.left, r.width)
    storyRef.current.hover = i
    setHovered(i)
  }
  const onTrackLeave = () => {
    storyRef.current.hover = -1
    setHovered(-1)
  }

  return (
    <div ref={rootRef} className="landing min-h-screen">
      <canvas
        ref={canvasRef}
        aria-hidden
        className={`pointer-events-none fixed inset-0 z-30 h-full w-full ${webgl ? '' : 'hidden'}`}
      />

      <Navbar onRequireAuth={() => setShowAuth(true)} />

      <main>
        <section ref={heroRef} className="relative flex min-h-[max(100svh,720px)] flex-col pt-16">
          <div className="mx-auto flex w-full max-w-[1200px] flex-1 flex-col px-6 md:px-8">
            <div className="max-w-[780px] pt-[10vh]">
              <h1 className="display text-[44px] leading-[1.04] md:text-[76px] md:leading-[1.02] md:tracking-[-0.03em]">
                <span className="line"><span data-a="hero-line">Rehearse the interview</span></span>
                <span className="line"><span data-a="hero-line">before it counts</span></span>
              </h1>
              <p data-a="hero-fade" className="mt-6 max-w-[34rem] text-[18px] leading-[28px] text-[var(--fg-2)] md:text-[19px] md:leading-[30px]">
                Upload your resume, answer five timed questions out loud, and get each answer scored on
                confidence, communication and correctness.
              </p>
              <div data-a="hero-fade" className="mt-9 flex flex-wrap gap-3">
                <button onClick={() => go('/interview')} className="btn btn-primary">
                  Start an interview
                  <LuArrowRight size={16} strokeWidth={1.75} className="nudge" />
                </button>
                <button onClick={() => go('/history')} className="btn btn-secondary">
                  View history
                </button>
              </div>
            </div>

            <div data-a="hero-fade" className="mt-auto pb-8 pt-12">
              <div onPointerMove={onTrackMove} onPointerLeave={onTrackLeave}>
                <div ref={heroTrackRef} className="relative h-[140px] md:h-[180px]">
                  {!webgl && <StaticTrack active={hovered} />}
                </div>
                <SegmentRow ref={heroLabelsRef} className="mt-4">
                  {(q, i) => (
                    <div className="truncate text-[12px] leading-[16px]">
                      <span className={`figure transition-colors duration-150 ${hovered === i || (mic.state === 'on' && i === 0) ? 'text-[var(--fg)]' : 'text-[var(--fg-2)]'}`}>
                        Q{q.n}
                      </span>
                      <span className="figure block text-[var(--fg-3)] md:inline">
                        <span className="hidden md:inline"> · {q.level} · </span>
                        {q.seconds}s
                      </span>
                    </div>
                  )}
                </SegmentRow>
              </div>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-x-6 gap-y-3 border-t border-[var(--line)] pt-4">
                <span className="text-[13px] text-[var(--fg-3)]">Five questions, seven minutes of answering time</span>
                <div className="flex items-center gap-3">
                  {micCopy[mic.state] && (
                    <span className="text-[13px] text-[var(--fg-3)]" aria-live="polite">{micCopy[mic.state]}</span>
                  )}
                  <button
                    onClick={mic.toggle}
                    className="inline-flex h-8 items-center gap-2 rounded-[8px] border border-[var(--line-strong)] px-3 text-[13px] text-[var(--fg-2)] transition-[background-color,color,transform] duration-150 hover:bg-[var(--raised-2)] hover:text-[var(--fg)] active:scale-[0.97]"
                  >
                    {mic.state === 'on' ? <LuSquare size={14} strokeWidth={1.75} /> : <LuMic size={14} strokeWidth={1.75} />}
                    {mic.state === 'on' ? 'Stop' : 'Try it with your voice'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </section>

        <Sequence key={pinned ? 'pinned' : 'static'} pinned={pinned} storyRef={storyRef} rootRef={rootRef} />
        <Modes motion={!reduced} />
        <Pricing motion={!reduced} onStart={() => go('/interview')} onBuy={() => navigate('/pricing')} />
      </main>

      <Footer onStart={() => go('/interview')} onHistory={() => go('/history')} onPricing={() => navigate('/pricing')} />

      {showAuth && <AuthModel onClose={() => setShowAuth(false)} />}
    </div>
  )
}

export default Home
