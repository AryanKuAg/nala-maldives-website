import { useEffect, useRef, useState } from 'react'
import {
  ArrowDownLeft,
  ArrowUpRight,
  CalendarDays,
  Check,
  ChevronDown,
  Compass,
  Menu,
  MoveDown,
  Plane,
  Sparkles,
  Users,
  X,
} from 'lucide-react'
import { createRoot } from 'react-dom/client'
import ScrollyVideo from 'scrolly-video/dist/ScrollyVideo.js'
import './styles.css'

const videoUrl = 'https://d8j0ntlcm91z4.cloudfront.net/user_3Hcm18Q4PmC8GZzT4D0q8fyTyTL/hf_20260811_142524_3c886bed-dc68-481a-9724-daa364ac7ca6.mp4'
const criticalImages = ['/images/villa-dawn.png', '/images/reef-snorkel.png', '/images/sunset-dining.png']

function clamp(value, min = 0, max = 1) {
  return Math.min(Math.max(value, min), max)
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds)) return '--:--'
  return `00:${String(Math.round(seconds)).padStart(2, '0')}`
}

function App() {
  const heroTrackRef = useRef(null)
  const scrollyContainerRef = useRef(null)
  const scrollyInstanceRef = useRef(null)
  const timelineFillRef = useRef(null)
  const lastPercent = useRef(-1)
  const [videoReady, setVideoReady] = useState(false)
  const [duration, setDuration] = useState(0)
  const [progress, setProgress] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [selectedExperience, setSelectedExperience] = useState('')
  const [assetsReady, setAssetsReady] = useState(false)
  const [loaderDone, setLoaderDone] = useState(false)

  useEffect(() => {
    let cancelled = false

    const preloadImage = (source) => new Promise((resolve) => {
      const image = new Image()
      const finish = () => resolve()
      image.onload = () => {
        if (typeof image.decode === 'function') {
          image.decode().catch(() => {}).finally(finish)
        } else {
          finish()
        }
      }
      image.onerror = finish
      image.src = source
    })

    const pageLoaded = document.readyState === 'complete'
      ? Promise.resolve()
      : new Promise((resolve) => window.addEventListener('load', resolve, { once: true }))

    Promise.all([
      Promise.all(criticalImages.map(preloadImage)),
      document.fonts?.ready ?? Promise.resolve(),
      pageLoaded,
    ]).then(() => {
      if (!cancelled) setAssetsReady(true)
    })

    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (!videoReady || !assetsReady) return undefined
    const revealTimer = window.setTimeout(() => setLoaderDone(true), 650)
    return () => window.clearTimeout(revealTimer)
  }, [videoReady, assetsReady])

  useEffect(() => {
    // Keep the scroll position still while the entry screen is covering the page.
    document.body.classList.toggle('is-loading', !loaderDone)
    return () => document.body.classList.remove('is-loading')
  }, [loaderDone])

  useEffect(() => {
    const track = heroTrackRef.current
    const container = scrollyContainerRef.current
    if (!track || !container) return undefined

    const handleChange = (value) => {
      const nextProgress = clamp(value)
      if (timelineFillRef.current) {
        timelineFillRef.current.style.transform = `scaleX(${Math.max(nextProgress, 0.015)})`
      }
      const nextPercent = Math.round(nextProgress * 100)
      if (nextPercent !== lastPercent.current) {
        lastPercent.current = nextPercent
        setProgress(nextProgress)
      }
    }

    const handleReady = () => {
      const video = scrollyInstanceRef.current?.video
      if (video && Number.isFinite(video.duration)) setDuration(video.duration)
      setVideoReady(true)
    }

    const scrollyVideo = new ScrollyVideo({
      src: videoUrl,
      scrollyVideoContainer: container,
      cover: true,
      sticky: true,
      full: true,
      trackScroll: true,
      lockScroll: false,
      transitionSpeed: 8,
      frameThreshold: 0.02,
      useWebCodecs: true,
      onReady: handleReady,
      onChange: handleChange,
    })

    scrollyInstanceRef.current = scrollyVideo
    return () => {
      scrollyVideo.destroy()
      scrollyInstanceRef.current = null
    }
  }, [])

  const closeMenu = () => setMenuOpen(false)
  const goTo = (selector) => {
    document.querySelector(selector)?.scrollIntoView({ behavior: 'smooth' })
    closeMenu()
  }

  const toggleExperience = (experience) => {
    setSelectedExperience((current) => current === experience ? '' : experience)
  }

  const loaderPercent = videoReady && assetsReady ? 100 : videoReady ? 74 : assetsReady ? 38 : 12
  const loaderMessage = videoReady && assetsReady ? 'Entering the island' : videoReady ? 'Setting the scene' : assetsReady ? 'Loading the film' : 'Preparing your island'

  return (
    <main className="site-shell">
      <div className={`site-loader ${loaderDone ? 'is-hidden' : ''}`} role="status" aria-live="polite" aria-label="Loading Nala Maldives">
        <div className="loader-topline"><span>NALA / MALDIVES</span><span>04° 10' N · 73° 30' E</span></div>
        <div className="loader-center">
          <div className="loader-mark">N</div>
          <p className="loader-kicker">Private island / North Malé Atoll</p>
          <div className="loader-progress-row"><span>{loaderMessage}</span><strong>{String(loaderPercent).padStart(2, '0')}%</strong></div>
          <div className="loader-progress"><span style={{ transform: `scaleX(${loaderPercent / 100})` }} /></div>
        </div>
        <div className="loader-bottomline"><span>Opening soon</span><span>Maldives · Indian Ocean</span></div>
      </div>
      <section ref={heroTrackRef} id="top" className="hero-track" aria-label="Nala Maldives resort film">
        <div ref={scrollyContainerRef} className="scrolly-video-layer" aria-hidden="true" />
        <div className="hero-sticky">
          <div className="video-wash" />
          <div className="grain" />

          <header className="site-header">
            <a className="wordmark" href="#top" aria-label="Nala Maldives home">
              <span className="wordmark-mark">N</span>
              <span className="wordmark-name">nala</span>
              <span className="wordmark-place">Private island / Maldives</span>
            </a>
            <nav className="header-links" aria-label="Primary navigation">
              <a href="#stay">Stay</a>
              <a href="#experiences">The island</a>
              <a href="#contact">Journal</a>
            </nav>
            <div className="header-actions">
              <button className="header-book" onClick={() => goTo('#stay')}>Book your stay <ArrowUpRight size={15} /></button>
              <button className="menu-button" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">
                {menuOpen ? <X size={18} strokeWidth={1.5} /> : <Menu size={18} strokeWidth={1.5} />}
                <span>{menuOpen ? 'Close' : 'Menu'}</span>
              </button>
            </div>
          </header>

          <div className={`menu-drawer ${menuOpen ? 'is-open' : ''}`}>
            <p>Navigate the island</p>
            <button onClick={() => { window.scrollTo({ top: 0, behavior: 'smooth' }); closeMenu() }}>01 <span>The arrival film</span></button>
            <button onClick={() => goTo('#stay')}>02 <span>Find your villa</span></button>
            <button onClick={() => goTo('#experiences')}>03 <span>Build your days</span></button>
            <a href="mailto:stay@nalamaldives.com">04 <span>Talk to our hosts</span></a>
          </div>

          <aside className="hero-coordinate"><span>04° 10' N</span><i /><span>73° 30' E</span></aside>

          <div className="hero-copy">
            <p className="hero-kicker"><span className="live-dot" /> South Malé Atoll · Indian Ocean</p>
            <h1>Stay close<br /><em>to the water.</em></h1>
            <p className="hero-intro">A private island hideaway for sun-warmed skin,<br />barefoot dinners, and the long way home.</p>
            <button className="hero-cta" onClick={() => goTo('#stay')}>Find your villa <span><ArrowDownLeft size={17} /></span></button>
          </div>

          <div className="hero-stamp">
            <span className="stamp-ring"><Compass size={28} strokeWidth={1.15} /></span>
            <span>40 min<br />from Malé</span>
          </div>

          <div className="hero-footer">
            <div className="scroll-cue"><MoveDown size={15} strokeWidth={1.4} /><span>Scroll to enter</span></div>
            <div className="timeline-wrap">
              <span>00:00</span>
              <div className="timeline"><span ref={timelineFillRef} /></div>
              <span>{formatTime(duration)}</span>
            </div>
            <span className="reel-status">{videoReady ? `${Math.round(progress * 100)}% / FILM` : 'Loading film'}</span>
          </div>
        </div>
      </section>

      <section id="stay" className="stay-section section-pad">
        <div className="section-kicker"><span>(01) / RESERVE</span><span>Choose a slower stay</span><span>North Malé Atoll</span></div>
        <div className="stay-layout">
          <div className="villa-visual">
            <img src="/images/villa-dawn.png" alt="Overwater villa at sunrise in the Maldives" />
            <div className="image-shade" />
            <span className="image-index">01 — 04</span>
            <div className="villa-caption"><span>Ocean villa</span><strong>Wake up where<br />the sea begins.</strong></div>
            <div className="villa-location"><Plane size={15} strokeWidth={1.5} /><span>Private arrival<br />from Malé airport</span></div>
          </div>

          <div className="stay-copy">
            <p className="eyebrow">Your room, with a horizon</p>
            <h2>Make a little<br /><em>room for blue.</em></h2>
            <p className="stay-lead">Forty-two villas. One private island. No reason to wear shoes before sunset.</p>
            <p className="stay-body">Slide open the doors to your own stretch of water. Our hosts take care of the details; you decide what the day becomes.</p>
            <div className="stay-meta"><span><b>42</b> villas</span><span><b>24°</b> water temp</span><span><b>365</b> days of sun</span></div>

            <div className="booking-card" aria-label="Find your villa">
              <div className="booking-card-head"><span>Find your villa</span><span className="availability"><i /> Live availability</span></div>
              <div className="booking-fields">
                <button className="booking-field" type="button"><CalendarDays size={17} /><span><small>Check in</small><strong>12 Sep 2025</strong></span><ChevronDown size={15} /></button>
                <button className="booking-field" type="button"><CalendarDays size={17} /><span><small>Check out</small><strong>17 Sep 2025</strong></span><ChevronDown size={15} /></button>
                <button className="booking-field" type="button"><Users size={17} /><span><small>Guests</small><strong>2 adults</strong></span><ChevronDown size={15} /></button>
              </div>
              <div className="booking-card-foot"><span>From <b>$1,240</b> / night</span><button type="button" onClick={() => window.alert('A Nala host will help you find the perfect villa.')}>Check availability <ArrowUpRight size={16} /></button></div>
            </div>
          </div>
        </div>
      </section>

      <section id="experiences" className="experiences-section section-pad">
        <div className="section-kicker"><span>(02) / THE ISLAND</span><span>Plan the day</span><span>Take your time</span></div>
        <div className="experiences-intro">
          <div><p className="eyebrow">The Nala itinerary</p><h2>Days made<br /><em>to be remembered.</em></h2></div>
          <div className="intro-note"><Sparkles size={19} strokeWidth={1.25} /><p>There is no schedule here. Just a few beautiful ways to spend the time you came all this way to find.</p></div>
        </div>

        <div className="experience-mosaic">
          <article className="mosaic-feature experience-image-card">
            <img src="/images/reef-snorkel.png" alt="Snorkeler above the house reef at Nala Maldives" />
            <div className="image-shade" />
            <span className="image-index">02 — 04</span>
            <div className="mosaic-card-copy"><span>Morning / House reef</span><h3>Meet the<br /><em>neighbours.</em></h3><p>Mask on. World off. Our reef begins at the end of the jetty.</p></div>
          </article>
          <article className="mosaic-side experience-image-card">
            <img src="/images/sunset-dining.png" alt="Candlelit dinner on a Maldives beach" />
            <div className="image-shade" />
            <span className="image-index">03 — 04</span>
            <div className="mosaic-card-copy"><span>Evening / The sandbar</span><h3>Stay for<br /><em>last light.</em></h3></div>
          </article>
          <article className="itinerary-card">
            <div className="itinerary-card-top"><span>Make it yours</span><span>03 moments</span></div>
            <div className="itinerary-row"><span className="itinerary-time">06:30</span><span className="itinerary-detail"><b>Sunrise swim</b><small>House reef · complimentary</small></span><ArrowUpRight size={16} /></div>
            <div className="itinerary-row"><span className="itinerary-time">13:00</span><span className="itinerary-detail"><b>Lagoon lunch</b><small>Overwater restaurant · from $45</small></span><ArrowUpRight size={16} /></div>
            <div className="itinerary-row"><span className="itinerary-time">19:30</span><span className="itinerary-detail"><b>Sandbank supper</b><small>Private dining · from $180</small></span><ArrowUpRight size={16} /></div>
            <button className="itinerary-button" type="button" onClick={() => toggleExperience('itinerary')}>
              {selectedExperience === 'itinerary' ? <><Check size={15} /> Added to your stay</> : <>Add to my stay <ArrowUpRight size={15} /></>}
            </button>
          </article>
        </div>

        <div className="island-signoff"><span className="island-mark">N</span><span>Maldives, Indian Ocean</span><i /><span>Come as you are</span></div>
      </section>

      <footer id="contact" className="site-footer section-pad">
        <div className="footer-topline"><span>NALA / MALDIVES</span><span>04° 10' N · 73° 30' E</span><span>Open all year</span></div>
        <div className="footer-main">
          <div><p className="eyebrow">Your next blue hour</p><h2>Take the long<br /><em>way home.</em></h2></div>
          <div className="footer-action"><p>Tell us when you want to disappear. Our hosts will take it from there.</p><a href="mailto:stay@nalamaldives.com">stay@nalamaldives.com <ArrowUpRight size={21} /></a></div>
        </div>
        <div className="footer-bottom"><span>© Nala Maldives 2025</span><span>Instagram / Journal / Contact</span><button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to the island ↑</button></div>
      </footer>
    </main>
  )
}

export default App

createRoot(document.getElementById('root')).render(<App />)
