import React, { useEffect, useRef, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import {
  Menu, X, ArrowUpRight, ArrowRight, CalendarDays, MapPin, Clock3,
  ShieldCheck, HeartHandshake, Sparkles, Phone, Mail, Instagram,
  Facebook, CheckCircle2, Smile, Stethoscope
} from 'lucide-react'
import './style.css'
import AdminPanel from './AdminPanel'
import {
  STORAGE_KEYS, defaultClinic, defaultTreatments,
  formatPrice, loadStore, saveStore
} from './store'

gsap.registerPlugin(ScrollTrigger)

function Header({ lang, setLang, clinic }) {
  const [open, setOpen] = useState(false)
  const links = [
    { href: '#home', en: 'Home', pa: 'ਮੁੱਖ ਪੰਨਾ' },
    { href: '#treatments', en: 'Treatments & Prices', pa: 'ਇਲਾਜ ਅਤੇ ਰੇਟ' },
    { href: '#about', en: 'About Us', pa: 'ਸਾਡੇ ਬਾਰੇ' },
    { href: '#contact', en: 'Contact', pa: 'ਸੰਪਰਕ' }
  ]

  return <>
    <div className="topbar">
      <span><MapPin size={14}/> {clinic.city}</span>
      <span><Clock3 size={14}/> {clinic.hours}</span>
      <span className="top-social"><Instagram size={14}/><Facebook size={14}/></span>
    </div>

    {clinic.announcement && (
      <div className="clinic-announcement">
        <Sparkles size={14}/> <span>{clinic.announcement}</span>
      </div>
    )}

    <header className="header">
      <a href="#home" className="brand">
        <div className="brand-logo-3d"><img src="/assets/hardeep-dental-logo.png" alt="Hardeep Dental Clinic logo"/></div>
        <span>HARDEEP <b>DENTAL CLINIC</b><small>Healthy Smiles. Better Lives.</small></span>
      </a>
      <button className="mobile-menu" onClick={() => setOpen(!open)} aria-label="Toggle menu">
        {open ? <X/> : <Menu/>}
      </button>
      <nav className={open ? 'nav open' : 'nav'}>
        {links.map(l => (
          <a key={l.href} onClick={() => setOpen(false)} href={l.href}>
            {lang === 'en' ? l.en : l.pa}
          </a>
        ))}
        <a className="btn btn-small mobile-nav-cta" onClick={() => setOpen(false)} href="#appointment">
          <CalendarDays size={16}/> {lang === 'en' ? 'Book Appointment' : 'ਅਪਾਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰੋ'}
        </a>
      </nav>
      <div className="header-actions">
        <button className="lang" onClick={() => setLang(lang === 'en' ? 'pa' : 'en')}>
          {lang === 'en' ? 'EN | ਪੰਜਾਬੀ' : 'ਪੰਜਾਬੀ | EN'}
        </button>
        <a className="btn btn-small" href="#appointment">
          <CalendarDays size={16}/> {lang === 'en' ? 'Book Appointment' : 'ਅਪਾਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰੋ'}
        </a>
      </div>
    </header>
  </>
}

function App() {
  const [lang, setLang] = useState('en')
  const [adminOpen, setAdminOpen] = useState(false)

  const [clinic, setClinic] = useState(() => loadStore(STORAGE_KEYS.clinic, defaultClinic))
  const [treatments, setTreatments] = useState(() => loadStore(STORAGE_KEYS.treatments, defaultTreatments))
  const [appointments, setAppointments] = useState(() => loadStore(STORAGE_KEYS.appointments, []))

  const [form, setForm] = useState({
    name: '',
    phone: '',
    treatment: '',
    date: '',
    slot: 'Morning (9:30 AM – 1:00 PM)',
    notes: ''
  })
  const [lastBookingRef, setLastBookingRef] = useState('')
  const secretBuffer = useRef('')
  const tapTracker = useRef({ count: 0, timer: null })

  const isPa = lang === 'pa'
  const visibleTreatments = treatments.filter(t => t.visible !== false)

  useEffect(() => saveStore(STORAGE_KEYS.clinic, clinic), [clinic])
  useEffect(() => saveStore(STORAGE_KEYS.treatments, treatments), [treatments])
  useEffect(() => saveStore(STORAGE_KEYS.appointments, appointments), [appointments])

  // Secret Admin Panel trigger: type "dentist" anywhere outside inputs/textareas/selects
  useEffect(() => {
    const onKeyDown = e => {
      if (e.key === 'Escape' && adminOpen) {
        setAdminOpen(false)
        return
      }
      const tag = (e.target?.tagName || '').toLowerCase()
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || e.target?.isContentEditable) return
      if (e.key.length === 1 && /[a-zA-Z]/.test(e.key)) {
        secretBuffer.current = (secretBuffer.current + e.key.toLowerCase()).slice(-7)
        if (secretBuffer.current === 'dentist') {
          secretBuffer.current = ''
          setAdminOpen(true)
        }
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [adminOpen])

  useEffect(() => {
    document.body.style.overflow = adminOpen ? 'hidden' : ''
    return () => { document.body.style.overflow = '' }
  }, [adminOpen])

  useEffect(() => {
    const bg = document.querySelector('.page-bg')
    const sc = () => {
      if (!bg) return
      const max = document.body.scrollHeight - innerHeight || 1
      bg.style.setProperty('--sy', (scrollY / max * 14) + 'vh')
    }
    addEventListener('scroll', sc, { passive: true })
    sc()
    gsap.fromTo('.dh-content > *', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: .8, stagger: .12, ease: 'power3.out' })
    gsap.utils.toArray('.reveal').forEach(el => {
      gsap.fromTo(el, { y: 28, opacity: 0 }, {
        y: 0, opacity: 1, duration: .8, ease: 'power2.out',
        scrollTrigger: { trigger: el, start: 'top 86%' }
      })
    })
    return () => {
      removeEventListener('scroll', sc)
      ScrollTrigger.getAll().forEach(t => t.kill())
    }
  }, [])

  const update = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const jumpToBooking = treatmentTitle => {
    if (treatmentTitle) setForm(prev => ({ ...prev, treatment: treatmentTitle }))
    const el = document.getElementById('appointment')
    if (el) el.scrollIntoView({ behavior: 'smooth' })
  }

  const submit = e => {
    e.preventDefault()
    const refId = 'HDC-' + String(Math.floor(1000 + Math.random() * 9000))
    const newEntry = {
      id: refId,
      ...form,
      status: 'Pending',
      adminNote: '',
      createdAt: new Date().toLocaleString()
    }
    setAppointments(prev => [newEntry, ...prev])
    setLastBookingRef(refId)
    setForm(prev => ({ ...prev, name: '', phone: '', date: '', notes: '' }))
  }

  const handleSecretTap = () => {
    tapTracker.current.count += 1
    clearTimeout(tapTracker.current.timer)
    if (tapTracker.current.count >= 3) {
      tapTracker.current.count = 0
      setAdminOpen(true)
    } else {
      tapTracker.current.timer = setTimeout(() => { tapTracker.current.count = 0 }, 2000)
    }
  }

  return <div>
    <div className="page-bg" aria-hidden="true"></div>

    {adminOpen && (
      <AdminPanel
        onClose={() => setAdminOpen(false)}
        clinic={clinic}
        setClinic={setClinic}
        treatments={treatments}
        setTreatments={setTreatments}
        appointments={appointments}
        setAppointments={setAppointments}
      />
    )}

    <Header lang={lang} setLang={setLang} clinic={clinic} />

    <main>
      <section className="dental-hero" id="home">
        <div className="dh-content">
          <span className="dh-eyebrow">
            {isPa ? 'ਪ੍ਰੀਮੀਅਮ ਦੰਦ ਦੇਖਭਾਲ · ਬਰਨਾਲਾ' : 'PREMIUM DENTAL CARE · BARNALA'}
          </span>
          <h1>
            {isPa
              ? <>ਬਰਨਾਲਾ ਵਿੱਚ ਦੰਦਾਂ ਦਾ<br/>ਡਾਕਟਰ <span>ਲੱਭ ਰਹੇ ਹੋ?</span></>
              : <>Looking for a<br/>dentist in<br/><span>Barnala?</span></>}
          </h1>
          <p>
            {isPa
              ? 'ਸਿਹਤਮੰਦ ਅਤੇ ਚਮਕਦਾਰ ਮੁਸਕਾਨ ਲਈ ਆਧੁਨਿਕ ਦੰਦਾਂ ਦੀ ਦੇਖਭਾਲ।'
              : 'Advanced dental care for a healthier, brighter smile.'}
          </p>
          <div className="dh-cta-row">
            <a href="#appointment" className="dh-btn">
              {isPa ? 'ਅਪਾਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰੋ' : 'Book Appointment'} ↗
            </a>
            <a href="#treatments" className="dh-btn-ghost">
              {isPa ? 'ਇਲਾਜ ਅਤੇ ਰੇਟ ਦੇਖੋ' : 'View Treatments & Prices'}
            </a>
          </div>
        </div>
      </section>

      <section className="section treatments" id="treatments">
        <div className="section-heading reveal">
          <span className="eyebrow">{isPa ? 'ਦੰਦਾਂ ਦੀਆਂ ਸੇਵਾਵਾਂ ਅਤੇ ਰੇਟ' : 'TREATMENTS & STARTING PRICES'}</span>
          <h2>{isPa ? 'ਸਾਡੀਆਂ ਦੰਦਾਂ ਦੀਆਂ ਸੇਵਾਵਾਂ' : 'Dental care for every smile.'}</h2>
          <p>
            {isPa
              ? 'ਹਰ ਇਲਾਜ ਦੇ ਨਾਲ ਅੰਦਾਜ਼ਨ ਸ਼ੁਰੂਆਤੀ ਰੇਟ (INR ₹) ਦਿੱਤੇ ਗਏ ਹਨ।'
              : 'Explore our dental treatments with transparent starting prices in INR (₹).'}
          </p>
        </div>
        <div className="treatment-grid">
          {visibleTreatments.map(t => {
            const fee = formatPrice(t.priceInr)
            return (
              <article className="treatment-card reveal" key={t.id}>
                <div className="treatment-image" style={{ backgroundImage: `url(${t.image})` }}>
                  <span>{t.icon}</span>
                  {fee && <em className="tr-price-pill">Starting {fee}</em>}
                </div>
                <div className="treatment-info">
                  <div className="tr-meta-line">
                    <small>{t.duration || 'Consultation'}</small>
                    {fee && <strong className="tr-fee">{fee}</strong>}
                  </div>
                  <h3>{t.title}</h3>
                  <p>{t.subtitle}</p>
                  <button type="button" className="tr-enquire-btn" onClick={() => jumpToBooking(t.title)}>
                    {isPa ? 'ਬੁੱਕ ਕਰੋ / ਪੁੱਛਗਿੱਛ' : 'Book / Enquire'} <ArrowRight size={15}/>
                  </button>
                </div>
              </article>
            )
          })}
        </div>
      </section>

      <section className="about section" id="about">
        <div className="about-visual reveal">
          <img src="https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1200&q=85" alt="Modern dental clinic interior"/>
          <div className="visual-chip"><Smile/><span>Healthy Smiles<br/><b>Better Lives</b></span></div>
        </div>
        <div className="about-copy reveal">
          <span className="eyebrow">WELCOME TO {clinic.name.toUpperCase()}</span>
          <h2>{isPa ? 'ਤੁਹਾਡੀ ਮੁਸਕਾਨ, ਸਾਡੀ ਤਰਜੀਹ।' : 'A more thoughtful dental experience.'}</h2>
          <p>{isPa ? 'ਹਰ ਮਰੀਜ਼ ਲਈ ਆਰਾਮਦਾਇਕ ਅਤੇ ਧਿਆਨਪੂਰਵਕ ਦੰਦਾਂ ਦੀ ਦੇਖਭਾਲ।' : `${clinic.name} is focused on providing a welcoming, patient-first dental experience in ${clinic.city}.`}</p>
          <div className="value-list">
            <span><CheckCircle2/> Patient-focused approach</span>
            <span><CheckCircle2/> Clear treatment & fee discussions</span>
            <span><CheckCircle2/> Comfort-conscious care</span>
          </div>
          <a href="#contact" className="text-link">Discover our clinic <ArrowUpRight size={17}/></a>
        </div>
      </section>

      <section className="why section">
        <div className="section-heading reveal">
          <span className="eyebrow">THE HARDEEP DIFFERENCE</span>
          <h2>Care built around you.</h2>
        </div>
        <div className="why-grid">
          {[
            { icon: <HeartHandshake/>, title: 'Patient-first care', desc: 'A welcoming approach that puts your comfort and questions first.' },
            { icon: <ShieldCheck/>, title: 'Thoughtful guidance', desc: 'Understand your options and discuss care with clarity in English or Punjabi.' },
            { icon: <Stethoscope/>, title: 'Personal attention', desc: 'Care conversations centred on your individual dental needs.' }
          ].map(x => (
            <div className="why-card reveal" key={x.title}>
              <div>{x.icon}</div>
              <h3>{x.title}</h3>
              <p>{x.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="appointment section" id="appointment">
        <div className="appointment-copy reveal">
          <span className="eyebrow">LET’S GET STARTED</span>
          <h2>{isPa ? 'ਆਪਣੀ ਅਪਾਇੰਟਮੈਂਟ ਦੀ ਬੇਨਤੀ ਭੇਜੋ।' : 'Your smile journey starts here.'}</h2>
          <p>
            {isPa
              ? 'ਆਪਣੀ ਅਪਾਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰਨ ਲਈ ਹੇਠਾਂ ਦਿੱਤਾ ਫਾਰਮ ਭਰੋ।'
              : 'Send an appointment enquiry and our clinic team will follow up with you.'}
          </p>
          <div className="contact-mini">
            <span><MapPin/> {clinic.address} · {clinic.city}</span>
            <span><Phone/> {clinic.phone || 'Phone number to be added'}</span>
            <span><Clock3/> {clinic.hours}</span>
          </div>
        </div>

        <form className="appointment-form reveal" onSubmit={submit}>
          <h3>{isPa ? 'ਅਪਾਇੰਟਮੈਂਟ ਬੁੱਕ ਕਰੋ' : 'Request an appointment'}</h3>

          <label>Your name
            <input required name="name" value={form.name} onChange={update} placeholder="Enter your full name"/>
          </label>

          <label>Phone number
            <input required name="phone" value={form.phone} onChange={update} placeholder="10-digit mobile number"/>
          </label>

          <label>Interested treatment
            <select required name="treatment" value={form.treatment} onChange={update}>
              <option value="">Select a treatment</option>
              {visibleTreatments.map(t => {
                const fee = formatPrice(t.priceInr)
                return <option key={t.id} value={t.title}>{t.title}{fee ? ` (From ${fee})` : ''}</option>
              })}
              <option>General Checkup / Not sure yet</option>
            </select>
          </label>

          <div className="form-two-col">
            <label>Preferred date
              <input type="date" name="date" value={form.date} onChange={update}/>
            </label>
            <label>Preferred time slot
              <select name="slot" value={form.slot} onChange={update}>
                <option>Morning (9:30 AM – 1:00 PM)</option>
                <option>Afternoon (1:00 PM – 4:00 PM)</option>
                <option>Evening (4:00 PM – 7:00 PM)</option>
              </select>
            </label>
          </div>

          <label>Notes (optional)
            <input name="notes" value={form.notes} onChange={update} placeholder="Any symptoms or questions"/>
          </label>

          <button className="btn submit-btn" type="submit">
            {isPa ? 'ਬੇਨਤੀ ਭੇਜੋ' : 'Submit enquiry'} <ArrowUpRight size={17}/>
          </button>

          {lastBookingRef && (
            <p className="form-note success">
              <CheckCircle2 size={15}/> Enquiry saved! Reference ID: <b>{lastBookingRef}</b>. Our clinic team can now view and confirm your request.
            </p>
          )}
        </form>
      </section>
    </main>

    <footer id="contact">
      <div className="footer-main">
        <div className="footer-brand">
          <div className="brand-logo-3d footer-3d" onClick={handleSecretTap}>
            <img src="/assets/hardeep-dental-logo.png" alt="Hardeep Dental Clinic"/>
          </div>
          <p>Healthy Smiles. Better Lives.</p>
        </div>
        <div>
          <h4>VISIT US</h4>
          <p><MapPin/> {clinic.address}<br/>{clinic.city}</p>
          <p><Phone/> Phone: {clinic.phone ? clinic.phone : <span className="blank-number"> </span>}</p>
          {clinic.email && <p><Mail/> {clinic.email}</p>}
        </div>
        <div>
          <h4>CLINIC HOURS</h4>
          <p><Clock3/> {clinic.hours}</p>
          <h4 className="footer-subhead">QUICK LINKS</h4>
          <a href="#treatments">Treatments & Prices</a>
          <a href="#about">About us</a>
          <a href="#appointment">Book appointment</a>
        </div>
        <div>
          <h4>FOLLOW ALONG</h4>
          <div className="socials">
            <a href="#contact" aria-label="Instagram"><Instagram/></a>
            <a href="#contact" aria-label="Facebook"><Facebook/></a>
            <a href={clinic.email ? `mailto:${clinic.email}` : '#contact'} aria-label="Email"><Mail/></a>
          </div>
          <p className="footer-note">Contact details can be updated anytime from the Admin Panel.</p>
        </div>
      </div>
      <div className="footer-bottom">
        <span>© {new Date().getFullYear()} {clinic.name}. All rights reserved.</span>
        <span>Your Smile, Our Priority.</span>
      </div>
    </footer>
  </div>
}

createRoot(document.getElementById('root')).render(<App/>)
