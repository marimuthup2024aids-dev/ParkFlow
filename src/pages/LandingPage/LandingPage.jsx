/**
 * LandingPage.jsx — Sachin Hospital
 *
 * ✦ 5 rotating full-screen tech backgrounds (every 4 s)
 * ✦ CSS-variable colour themes per slide — text/accents match BG
 * ✦ Snow-style particles layered on top
 * ✦ Single-line "Sachin Hospital" centred navbar + Book button
 * ✦ Auto-scrolling ticker bar
 * ✦ Hero overlay: trust badge · heading · sub · slide dots
 * ✦ Fixed bottom heartbeat Welcome button with ripple
 */

import { useState, useEffect, useCallback } from 'react'
import { useNavigate }                        from 'react-router-dom'
import AnimatedBackground from '../../components/AnimatedBackground/AnimatedBackground'
import './LandingPage.scss'

// ── Background slides ──────────────────────────────────────────
// Each slide carries its own colour theme applied via CSS variables
const SLIDES = [
  {
    url   : 'https://png.pngtree.com/thumb_back/fh260/back_our/20190620/ourmid/pngtree-beautiful-technology-website-business-poster-background-template-image_148436.jpg',
    theme : {
      '--accent-color' : '#00e5ff',
      '--accent-mid'   : '#00aaff',
      '--accent-btn'   : '#0055ff',
      '--grad-start'   : '#00e5ff',
      '--grad-mid'     : '#7aeeff',
      '--grad-end'     : '#0077ff',
      '--brand-color'  : '#ffffff',
      '--brand-glow'   : '0 0 28px rgba(0,229,255,0.55)',
      '--heading-glow' : 'rgba(0,229,255,0.20)',
    },
  },
  {
    url   : 'https://png.pngtree.com/thumb_back/fh260/background/20250720/pngtree-high-tech-circuit-board-tunnel-perspective-background-image_17621315.webp',
    theme : {
      '--accent-color' : '#00ffcc',
      '--accent-mid'   : '#00d4aa',
      '--accent-btn'   : '#007755',
      '--grad-start'   : '#00ffcc',
      '--grad-mid'     : '#80ffe8',
      '--grad-end'     : '#00aa77',
      '--brand-color'  : '#ffffff',
      '--brand-glow'   : '0 0 28px rgba(0,255,200,0.55)',
      '--heading-glow' : 'rgba(0,255,200,0.20)',
    },
  },
  {
    url   : 'https://png.pngtree.com/thumb_back/fh260/background/20251118/pngtree-abstract-digital-landscape-background-smooth-blue-with-copy-space-for-advertisements-image_19921791.webp',
    theme : {
      '--accent-color' : '#4fc3f7',
      '--accent-mid'   : '#29b6f6',
      '--accent-btn'   : '#0277bd',
      '--grad-start'   : '#4fc3f7',
      '--grad-mid'     : '#a8e6ff',
      '--grad-end'     : '#0288d1',
      '--brand-color'  : '#ffffff',
      '--brand-glow'   : '0 0 28px rgba(79,195,247,0.60)',
      '--heading-glow' : 'rgba(79,195,247,0.22)',
    },
  },
  {
    url   : 'https://png.pngtree.com/thumb_back/fh260/background/20230415/pngtree-website-technology-line-dark-background-image_2344719.jpg',
    theme : {
      '--accent-color' : '#b388ff',
      '--accent-mid'   : '#9c6fff',
      '--accent-btn'   : '#5e35b1',
      '--grad-start'   : '#b388ff',
      '--grad-mid'     : '#d4b0ff',
      '--grad-end'     : '#7c4dff',
      '--brand-color'  : '#ffffff',
      '--brand-glow'   : '0 0 28px rgba(179,136,255,0.55)',
      '--heading-glow' : 'rgba(179,136,255,0.22)',
    },
  },
  {
    url   : 'https://media.gettyimages.com/id/1218925113/vector/midnight-blue-coloured-wall-textured-empty-vector-backgrounds.jpg?s=612x612&w=gi&k=20&c=9txGxYZef5QO7m4GcSCj9gbn2stfnWv-8OuHI0BDyT0=',
    theme : {
      '--accent-color' : '#64b5f6',
      '--accent-mid'   : '#42a5f5',
      '--accent-btn'   : '#1565c0',
      '--grad-start'   : '#64b5f6',
      '--grad-mid'     : '#a6d4fa',
      '--grad-end'     : '#1976d2',
      '--brand-color'  : '#ffffff',
      '--brand-glow'   : '0 0 28px rgba(100,181,246,0.55)',
      '--heading-glow' : 'rgba(100,181,246,0.22)',
    },
  },
]

// ── Ticker content ─────────────────────────────────────────────
const TICKER = [
  { icon: '✅', text: '100% Care Assurance',              hi: '100%'       },
  { icon: '👶', text: 'Free Child Health Checkups',       hi: 'Free'       },
  { icon: '🏥', text: '24/7 Emergency Services',          hi: '24/7'       },
  { icon: '💊', text: 'Affordable Medicines & Pharmacy',  hi: 'Affordable' },
  { icon: '🩺', text: '50+ Specialist Doctors',           hi: '50+'        },
  { icon: '🌟', text: 'NABH Accredited Hospital',         hi: 'NABH'       },
  { icon: '🚑', text: 'Free Ambulance for Emergencies',   hi: 'Free'       },
  { icon: '🧬', text: 'Advanced Diagnostics & Lab',       hi: 'Advanced'   },
  { icon: '❤️', text: 'Dedicated Cardiology Unit',        hi: 'Cardiology' },
  { icon: '🤱', text: 'Maternity & Newborn Care',         hi: 'Maternity'  },
]

export default function LandingPage() {
  const [active,       setActive]       = useState(0)
  const [transitioning, setTransitioning] = useState(false)
  const navigate = useNavigate()

  // ── Auto-rotate every 4 seconds ─────────────────────────────
  useEffect(() => {
    const id = setInterval(() => {
      setActive(prev => (prev + 1) % SLIDES.length)
    }, 4000)
    return () => clearInterval(id)
  }, [])

  // ── Apply CSS theme variables to :root ──────────────────────
  useEffect(() => {
    const root = document.documentElement
    Object.entries(SLIDES[active].theme).forEach(([k, v]) => {
      root.style.setProperty(k, v)
    })
  }, [active])

  // ── Ripple ──────────────────────────────────────────────────
  const addRipple = useCallback((e) => {
    const btn  = e.currentTarget
    const el   = document.createElement('span')
    const rect = btn.getBoundingClientRect()
    const size = Math.max(rect.width, rect.height)
    el.classList.add('ripple')
    el.style.cssText = `width:${size}px;height:${size}px;left:${e.clientX - rect.left - size/2}px;top:${e.clientY - rect.top - size/2}px;`
    btn.appendChild(el)
    el.addEventListener('animationend', () => el.remove())
  }, [])

  // ── Navigate to intake form ──────────────────────────────
  const goIntake = useCallback((e) => {
    addRipple(e)
    setTransitioning(true)
    setTimeout(() => navigate('/intake'), 720)
  }, [addRipple, navigate])

  const allTicker = [...TICKER, ...TICKER]

  return (
    <div className={`landing-page ${transitioning ? 'transitioning' : ''}`}>

      {/* ══════════════════════════════════════════════════════
          ROTATING BACKGROUND SLIDES
      ══════════════════════════════════════════════════════ */}
      <div className="bg-slides">
        {SLIDES.map((slide, i) => (
          <div key={i} className={`bg-slide slide-${i} ${active === i ? 'active' : ''}`}>
            <img
              src={slide.url}
              alt=""
              aria-hidden="true"
              loading={i === 0 ? 'eager' : 'lazy'}
            />
            <div className="slide-overlay" />
          </div>
        ))}
      </div>

      {/* ══════════════════════════════════════════════════════
          SNOW / PARTICLE LAYER
      ══════════════════════════════════════════════════════ */}
      <AnimatedBackground />

      {/* ══════════════════════════════════════════════════════
          NAVBAR — Brand centred, Book button right
      ══════════════════════════════════════════════════════ */}
      <header className="top-navbar">

        {/* Left spacer to perfectly balance centering */}
        <div style={{ flex: 1 }} />

        {/* BRAND — single line centred */}
        <a href="#" className="nav-brand">
          <div className="nav-icon">🏥</div>
          <div className="brand-name">
            Sachin <em>Hospital</em>
            <small>Health Care &amp; Wellness</small>
          </div>
        </a>

        {/* Right — Book button */}
        <div style={{ flex: 1, display: 'flex', justifyContent: 'flex-end' }}>
          <button className="nav-book-btn" onClick={goIntake}>
            <span className="btn-icon">📅</span>
            <span className="btn-label">Book Parking / Appointment</span>
          </button>
        </div>

      </header>

      {/* ══════════════════════════════════════════════════════
          TICKER BAR
      ══════════════════════════════════════════════════════ */}
      <div className="ticker-bar">
        <div className="ticker-label">
          <span className="t-dot" />
          LIVE
        </div>
        <div className="ticker-track">
          <div className="ticker-inner">
            {allTicker.map((item, i) => {
              const parts = item.text.split(item.hi)
              return (
                <span key={i} className="ticker-item">
                  <span className="ti-icon">{item.icon}</span>
                  {parts.map((part, j) => (
                    <span key={j}>
                      {part}
                      {j < parts.length - 1 && (
                        <span className="ti-hi">{item.hi}</span>
                      )}
                    </span>
                  ))}
                </span>
              )
            })}
          </div>
        </div>
      </div>

      {/* ══════════════════════════════════════════════════════
          HERO OVERLAY — text on top of image
      ══════════════════════════════════════════════════════ */}
      <section className="hero-overlay">

        {/* Trust eyebrow badge */}
        <div className="trust-badge">
          <span className="tb-dot" />
          Trusted Healthcare Since 2008
        </div>

        {/* Main headline */}
        <h1 className="hero-heading">
          Your Health is Our<br />
          <span className="line-grad">Greatest Commitment</span>
        </h1>

        {/* Clean one-liner sub */}
        <p className="hero-sub">
          World-class care · 50+ Specialists · 24/7 Emergency · 12,000+ Lives Touched
        </p>

        {/* Slide indicator dots */}
        <div className="slide-dots">
          {SLIDES.map((_, i) => (
            <button
              key={i}
              className={`dot ${active === i ? 'active' : ''}`}
              onClick={() => setActive(i)}
              aria-label={`Slide ${i + 1}`}
            />
          ))}
        </div>

      </section>

      {/* ══════════════════════════════════════════════════════
          FIXED BOTTOM — WELCOME HEARTBEAT BUTTON
      ══════════════════════════════════════════════════════ */}
      <div className="welcome-wrap">
        <span className="w-hint">Begin Your Journey With Us</span>
        <button
          className="welcome-btn"
          onClick={goIntake}
          aria-label="Welcome — Enter Sachin Hospital"
        >
          WELCOME
          <span className="btn-arrow">→</span>
        </button>
      </div>

    </div>
  )
}
