import React, { useMemo, useState } from 'react'
import {
  LayoutDashboard, CalendarDays, Stethoscope, Settings,
  X, Plus, Trash2, Eye, EyeOff, Download, RotateCcw, CheckCircle2,
  Clock3, MapPin, Phone, Search, Save, Sparkles,
  FileText, Menu, ShieldCheck, IndianRupee
} from 'lucide-react'
import { defaultClinic, defaultTreatments, formatPrice } from './store'

const STATUS_OPTIONS = ['Pending', 'Confirmed', 'Completed', 'Cancelled']
const CATEGORY_OPTIONS = ['Preventive', 'Restorative', 'Cosmetic', 'Orthodontics', 'Implants', 'Surgery']

export default function AdminPanel({
  onClose,
  clinic,
  setClinic,
  treatments,
  setTreatments,
  appointments,
  setAppointments
}) {
  const [tab, setTab] = useState('dashboard')
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [statusFilter, setStatusFilter] = useState('All')
  const [search, setSearch] = useState('')
  const [toast, setToast] = useState('')

  const [showAddBooking, setShowAddBooking] = useState(false)
  const [newBooking, setNewBooking] = useState({
    name: '',
    phone: '',
    treatment: treatments[0]?.title || 'Teeth Cleaning',
    date: new Date().toISOString().slice(0, 10),
    slot: 'Morning (9:30 AM – 1:00 PM)',
    notes: ''
  })

  const [showAddTreatment, setShowAddTreatment] = useState(false)
  const [newTr, setNewTr] = useState({
    title: '',
    subtitle: '',
    category: 'Preventive',
    duration: '30–45 mins',
    priceInr: '',
    image: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=900&q=85'
  })

  const [clinicDraft, setClinicDraft] = useState(clinic)

  const notify = msg => {
    setToast(msg)
    setTimeout(() => setToast(''), 2800)
  }

  const stats = useMemo(() => {
    const total = appointments.length
    const pending = appointments.filter(a => a.status === 'Pending').length
    const confirmed = appointments.filter(a => a.status === 'Confirmed').length
    const completed = appointments.filter(a => a.status === 'Completed').length
    const activeTr = treatments.filter(t => t.visible).length
    return { total, pending, confirmed, completed, activeTr }
  }, [appointments, treatments])

  const filteredAppointments = useMemo(() => {
    return appointments.filter(a => {
      if (statusFilter !== 'All' && a.status !== statusFilter) return false
      if (search.trim()) {
        const q = search.toLowerCase()
        const hay = `${a.id} ${a.name} ${a.phone} ${a.treatment}`.toLowerCase()
        if (!hay.includes(q)) return false
      }
      return true
    })
  }, [appointments, statusFilter, search])

  const updateApptStatus = (id, status) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a))
    notify(`Booking ${id} marked ${status}`)
  }

  const updateApptNote = (id, adminNote) => {
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, adminNote } : a))
  }

  const deleteAppt = id => {
    setAppointments(prev => prev.filter(a => a.id !== id))
    notify(`Removed booking ${id}`)
  }

  const addManualBooking = e => {
    e.preventDefault()
    const refId = 'HDC-' + String(Math.floor(1000 + Math.random() * 9000))
    const entry = {
      id: refId,
      ...newBooking,
      status: 'Confirmed',
      adminNote: 'Added from Admin Panel',
      createdAt: new Date().toLocaleString()
    }
    setAppointments(prev => [entry, ...prev])
    setShowAddBooking(false)
    setNewBooking({ ...newBooking, name: '', phone: '', notes: '' })
    notify(`Walk-in / Manual booking ${refId} added`)
  }

  const addTreatment = e => {
    e.preventDefault()
    if (!newTr.title.trim()) return
    const item = {
      id: 'tr-' + Date.now(),
      ...newTr,
      icon: '✦',
      visible: true
    }
    setTreatments(prev => [...prev, item])
    setNewTr({
      title: '',
      subtitle: '',
      category: 'Preventive',
      duration: '30–45 mins',
      priceInr: '',
      image: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=900&q=85'
    })
    setShowAddTreatment(false)
    notify('Treatment added to live website')
  }

  const updateTreatmentField = (id, field, value) => {
    setTreatments(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t))
  }

  const deleteTreatment = id => {
    setTreatments(prev => prev.filter(t => t.id !== id))
    notify('Treatment removed')
  }

  const saveClinicSettings = e => {
    e.preventDefault()
    setClinic(clinicDraft)
    notify('Clinic details updated on live website')
  }

  const exportAppointmentsCSV = () => {
    const headers = ['Ref ID', 'Patient Name', 'Phone', 'Treatment', 'Preferred Date', 'Time Slot', 'Status', 'Patient Notes', 'Clinic Notes', 'Created At']
    const rows = appointments.map(a => [
      a.id, a.name, a.phone, a.treatment, a.date || '', a.slot || '', a.status,
      (a.notes || '').replace(/"/g, '""'), (a.adminNote || '').replace(/"/g, '""'), a.createdAt || ''
    ].map(v => `"${v}"`).join(','))
    const csv = [headers.join(','), ...rows].join('\n')
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `hardeep-dental-appointments-${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
    notify('Appointments exported as CSV')
  }

  const resetAllData = () => {
    if (!window.confirm('Reset clinic settings and treatments to defaults?')) return
    setClinic(defaultClinic)
    setClinicDraft(defaultClinic)
    setTreatments(defaultTreatments)
    notify('Defaults restored')
  }

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={18}/> },
    { id: 'appointments', label: 'Appointments', icon: <CalendarDays size={18}/>, badge: stats.pending },
    { id: 'treatments', label: 'Treatments & Prices', icon: <Stethoscope size={18}/> },
    { id: 'settings', label: 'Clinic Settings', icon: <Settings size={18}/> }
  ]

  return (
    <div className="admin-shell" role="dialog" aria-label="Hardeep Dental Clinic Admin Panel">
      <div className="admin-bg" aria-hidden="true"></div>
      <div className="admin-scrim" aria-hidden="true"></div>

      {toast && <div className="admin-toast"><CheckCircle2 size={16}/> {toast}</div>}

      <aside className={sidebarOpen ? 'admin-sidebar open' : 'admin-sidebar'}>
        <div className="admin-brand">
          <div className="brand-logo-3d admin-3d">
            <img src="/assets/hardeep-dental-logo.png" alt="Hardeep Dental Clinic" />
          </div>
          <div>
            <strong>HARDEEP DENTAL</strong>
            <span>ADMIN CONSOLE</span>
          </div>
          <button className="admin-icon-btn mobile-only" onClick={() => setSidebarOpen(false)} aria-label="Close sidebar"><X size={18}/></button>
        </div>

        <nav className="admin-nav">
          {navItems.map(item => (
            <button
              key={item.id}
              className={tab === item.id ? 'admin-nav-btn active' : 'admin-nav-btn'}
              onClick={() => { setTab(item.id); setSidebarOpen(false) }}
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge > 0 && <em className="admin-badge">{item.badge}</em>}
            </button>
          ))}
        </nav>

        <div className="admin-sidebar-foot">
          <div className="admin-secret-hint">
            <ShieldCheck size={15}/>
            <span>Secret triggers: type <b>dentist</b> or click footer logo <b>3×</b></span>
          </div>
          <button className="admin-exit-btn" onClick={onClose}>
            <X size={16}/> Back to Website
          </button>
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-topbar">
          <div className="admin-topbar-left">
            <button className="admin-icon-btn mobile-only" onClick={() => setSidebarOpen(true)} aria-label="Open menu"><Menu size={20}/></button>
            <div>
              <h1>{navItems.find(n => n.id === tab)?.label}</h1>
              <p>{clinic.name} · {clinic.city}</p>
            </div>
          </div>
          <div className="admin-topbar-right">
            <span className="admin-pill"><IndianRupee size={13}/> Barnala, Punjab (INR)</span>
            <button className="admin-btn-ghost" onClick={onClose}><X size={16}/> Exit Admin</button>
          </div>
        </header>

        <div className="admin-content">
          {/* DASHBOARD TAB */}
          {tab === 'dashboard' && (
            <div className="admin-stack">
              <div className="admin-kpi-grid">
                <div className="admin-card kpi">
                  <div className="kpi-icon"><CalendarDays size={20}/></div>
                  <div><small>Total Enquiries</small><strong>{stats.total}</strong></div>
                </div>
                <div className="admin-card kpi">
                  <div className="kpi-icon warn"><Clock3 size={20}/></div>
                  <div><small>Pending Review</small><strong>{stats.pending}</strong></div>
                </div>
                <div className="admin-card kpi">
                  <div className="kpi-icon ok"><CheckCircle2 size={20}/></div>
                  <div><small>Confirmed Visits</small><strong>{stats.confirmed}</strong></div>
                </div>
                <div className="admin-card kpi">
                  <div className="kpi-icon"><Sparkles size={20}/></div>
                  <div><small>Completed</small><strong>{stats.completed}</strong></div>
                </div>
                <div className="admin-card kpi">
                  <div className="kpi-icon"><Stethoscope size={20}/></div>
                  <div><small>Live Treatments</small><strong>{stats.activeTr}</strong></div>
                </div>
              </div>

              <div className="admin-two-col">
                <div className="admin-card">
                  <div className="admin-card-head">
                    <h3>Recent Appointments</h3>
                    <button className="admin-link" onClick={() => setTab('appointments')}>Manage all →</button>
                  </div>
                  {appointments.length === 0 ? (
                    <div className="admin-empty">
                      <CalendarDays size={28}/>
                      <p>No appointments yet. Enquiries submitted from the website form or added manually will appear here live.</p>
                      <button className="admin-btn-primary" onClick={() => { setTab('appointments'); setShowAddBooking(true) }}>
                        <Plus size={15}/> Add Walk-in Booking
                      </button>
                    </div>
                  ) : (
                    <div className="admin-mini-list">
                      {appointments.slice(0, 5).map(a => (
                        <div className="admin-mini-row" key={a.id}>
                          <div>
                            <strong>{a.name}</strong>
                            <small>{a.treatment} · {a.date || 'Date flexible'} · {a.phone}</small>
                          </div>
                          <span className={`status-chip s-${a.status.toLowerCase()}`}>{a.status}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div className="admin-card">
                  <div className="admin-card-head">
                    <h3>Quick Clinic Status</h3>
                    <button className="admin-link" onClick={() => setTab('settings')}>Edit settings →</button>
                  </div>
                  <div className="admin-status-list">
                    <div><MapPin size={16}/> <span><b>Address:</b> {clinic.address}</span></div>
                    <div><Phone size={16}/> <span><b>Phone:</b> {clinic.phone || 'Not set yet'}</span></div>
                    <div><Clock3 size={16}/> <span><b>Hours:</b> {clinic.hours}</span></div>
                    <div><Sparkles size={16}/> <span><b>Announcement Banner:</b> {clinic.announcement || 'None active'}</span></div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* APPOINTMENTS TAB */}
          {tab === 'appointments' && (
            <div className="admin-stack">
              <div className="admin-card admin-toolbar">
                <div className="admin-search">
                  <Search size={16}/>
                  <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name, ref ID, phone or treatment..." />
                </div>
                <div className="admin-filters">
                  <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                    <option value="All">All Statuses</option>
                    {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                  <button className="admin-btn-primary" onClick={() => setShowAddBooking(!showAddBooking)}>
                    <Plus size={15}/> Add Booking
                  </button>
                  {appointments.length > 0 && (
                    <button className="admin-btn-ghost" onClick={exportAppointmentsCSV}>
                      <Download size={15}/> CSV
                    </button>
                  )}
                </div>
              </div>

              {showAddBooking && (
                <form className="admin-card admin-form-grid" onSubmit={addManualBooking}>
                  <h3 className="span-all">Add Walk-in / Phone Appointment</h3>
                  <label>Patient Name
                    <input required value={newBooking.name} onChange={e => setNewBooking({ ...newBooking, name: e.target.value })} placeholder="Full name" />
                  </label>
                  <label>Phone Number
                    <input required value={newBooking.phone} onChange={e => setNewBooking({ ...newBooking, phone: e.target.value })} placeholder="10-digit mobile number" />
                  </label>
                  <label>Treatment
                    <select value={newBooking.treatment} onChange={e => setNewBooking({ ...newBooking, treatment: e.target.value })}>
                      {treatments.map(t => <option key={t.id}>{t.title}</option>)}
                      <option>General Checkup</option>
                    </select>
                  </label>
                  <label>Preferred Date
                    <input type="date" value={newBooking.date} onChange={e => setNewBooking({ ...newBooking, date: e.target.value })} />
                  </label>
                  <label>Time Slot
                    <select value={newBooking.slot} onChange={e => setNewBooking({ ...newBooking, slot: e.target.value })}>
                      <option>Morning (9:30 AM – 1:00 PM)</option>
                      <option>Afternoon (1:00 PM – 4:00 PM)</option>
                      <option>Evening (4:00 PM – 7:00 PM)</option>
                    </select>
                  </label>
                  <label>Notes
                    <input value={newBooking.notes} onChange={e => setNewBooking({ ...newBooking, notes: e.target.value })} placeholder="Symptoms or notes" />
                  </label>
                  <div className="span-all admin-form-actions">
                    <button type="submit" className="admin-btn-primary"><Save size={15}/> Save Appointment</button>
                    <button type="button" className="admin-btn-ghost" onClick={() => setShowAddBooking(false)}>Cancel</button>
                  </div>
                </form>
              )}

              {filteredAppointments.length === 0 ? (
                <div className="admin-card admin-empty">
                  <CalendarDays size={28}/>
                  <p>No matching appointments found.</p>
                </div>
              ) : (
                <div className="admin-appt-list">
                  {filteredAppointments.map(a => (
                    <div className="admin-card appt-row" key={a.id}>
                      <div className="appt-main">
                        <div className="appt-head">
                          <span className="appt-ref">{a.id}</span>
                          <strong>{a.name}</strong>
                        </div>
                        <div className="appt-meta">
                          <span><Stethoscope size={14}/> {a.treatment}</span>
                          <span><CalendarDays size={14}/> {a.date || 'Flexible'} · {a.slot || 'Any slot'}</span>
                          <span><Phone size={14}/> {a.phone}</span>
                        </div>
                        {a.notes && <p className="appt-patient-note"><FileText size={13}/> Patient note: {a.notes}</p>}
                        <div className="appt-admin-note">
                          <input
                            value={a.adminNote || ''}
                            onChange={e => updateApptNote(a.id, e.target.value)}
                            placeholder="Add private dentist / receptionist note..."
                          />
                        </div>
                      </div>
                      <div className="appt-controls">
                        <select
                          className={`status-select s-${a.status.toLowerCase()}`}
                          value={a.status}
                          onChange={e => updateApptStatus(a.id, e.target.value)}
                        >
                          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <button className="admin-icon-btn danger" onClick={() => deleteAppt(a.id)} title="Delete booking">
                          <Trash2 size={16}/>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TREATMENTS TAB */}
          {tab === 'treatments' && (
            <div className="admin-stack">
              <div className="admin-card admin-toolbar">
                <div>
                  <h3>Manage Treatments & Prices (INR ₹)</h3>
                  <small>Price changes update live on every treatment card and booking form on the website.</small>
                </div>
                <button className="admin-btn-primary" onClick={() => setShowAddTreatment(!showAddTreatment)}>
                  <Plus size={15}/> Add Treatment
                </button>
              </div>

              {showAddTreatment && (
                <form className="admin-card admin-form-grid" onSubmit={addTreatment}>
                  <h3 className="span-all">New Dental Service</h3>
                  <label>Treatment Title
                    <input required value={newTr.title} onChange={e => setNewTr({ ...newTr, title: e.target.value })} placeholder="e.g. Dental Implants" />
                  </label>
                  <label>Short Subtitle
                    <input required value={newTr.subtitle} onChange={e => setNewTr({ ...newTr, subtitle: e.target.value })} placeholder="e.g. Titanium implants & crowns" />
                  </label>
                  <label>Category
                    <select value={newTr.category} onChange={e => setNewTr({ ...newTr, category: e.target.value })}>
                      {CATEGORY_OPTIONS.map(c => <option key={c}>{c}</option>)}
                    </select>
                  </label>
                  <label>Typical Duration
                    <input value={newTr.duration} onChange={e => setNewTr({ ...newTr, duration: e.target.value })} placeholder="e.g. 45 mins / 2 visits" />
                  </label>
                  <label>Starting Price (INR ₹)
                    <input type="number" min="0" value={newTr.priceInr} onChange={e => setNewTr({ ...newTr, priceInr: e.target.value })} placeholder="e.g. 1500" />
                  </label>
                  <label>Image URL
                    <input value={newTr.image} onChange={e => setNewTr({ ...newTr, image: e.target.value })} />
                  </label>
                  <div className="span-all admin-form-actions">
                    <button type="submit" className="admin-btn-primary"><Save size={15}/> Add to Website</button>
                    <button type="button" className="admin-btn-ghost" onClick={() => setShowAddTreatment(false)}>Cancel</button>
                  </div>
                </form>
              )}

              <div className="admin-tr-grid">
                {treatments.map(t => (
                  <div className={`admin-card tr-edit-card ${t.visible ? '' : 'dimmed'}`} key={t.id}>
                    <div className="tr-edit-top">
                      <img src={t.image} alt={t.title} />
                      <div className="tr-edit-head">
                        <input
                          className="inline-title"
                          value={t.title}
                          onChange={e => updateTreatmentField(t.id, 'title', e.target.value)}
                        />
                        <input
                          className="inline-sub"
                          value={t.subtitle}
                          onChange={e => updateTreatmentField(t.id, 'subtitle', e.target.value)}
                        />
                      </div>
                    </div>
                    <div className="tr-edit-fields">
                      <label>Duration
                        <input value={t.duration || ''} onChange={e => updateTreatmentField(t.id, 'duration', e.target.value)} />
                      </label>
                      <label>Starting Price (₹)
                        <input
                          type="number"
                          min="0"
                          placeholder="Enter ₹ amount"
                          value={t.priceInr || ''}
                          onChange={e => updateTreatmentField(t.id, 'priceInr', e.target.value)}
                        />
                      </label>
                    </div>
                    <div className="tr-edit-actions">
                      <span className="tr-live-price">
                        {t.priceInr ? `Showing: Starting ${formatPrice(t.priceInr)}` : 'Price hidden'}
                      </span>
                      <div>
                        <button
                          className="admin-icon-btn"
                          onClick={() => updateTreatmentField(t.id, 'visible', !t.visible)}
                          title={t.visible ? 'Hide from website' : 'Show on website'}
                        >
                          {t.visible ? <Eye size={16}/> : <EyeOff size={16}/>}
                        </button>
                        <button className="admin-icon-btn danger" onClick={() => deleteTreatment(t.id)} title="Delete">
                          <Trash2 size={16}/>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* CLINIC SETTINGS TAB */}
          {tab === 'settings' && (
            <div className="admin-stack">
              <form className="admin-card admin-form-grid" onSubmit={saveClinicSettings}>
                <h3 className="span-all">Clinic Information (Live-synced to Website)</h3>
                <label>Clinic Name
                  <input value={clinicDraft.name} onChange={e => setClinicDraft({ ...clinicDraft, name: e.target.value })} />
                </label>
                <label>City & State
                  <input value={clinicDraft.city} onChange={e => setClinicDraft({ ...clinicDraft, city: e.target.value })} />
                </label>
                <label className="span-all">Full Street Address
                  <input value={clinicDraft.address} onChange={e => setClinicDraft({ ...clinicDraft, address: e.target.value })} />
                </label>
                <label>Phone Number
                  <input value={clinicDraft.phone} onChange={e => setClinicDraft({ ...clinicDraft, phone: e.target.value })} placeholder="e.g. +91 98XXX XXXXX" />
                </label>
                <label>WhatsApp Number
                  <input value={clinicDraft.whatsapp} onChange={e => setClinicDraft({ ...clinicDraft, whatsapp: e.target.value })} placeholder="e.g. +91 98XXX XXXXX" />
                </label>
                <label>Email Address
                  <input type="email" value={clinicDraft.email} onChange={e => setClinicDraft({ ...clinicDraft, email: e.target.value })} placeholder="clinic@example.com" />
                </label>
                <label>Clinic Opening Hours
                  <input value={clinicDraft.hours} onChange={e => setClinicDraft({ ...clinicDraft, hours: e.target.value })} />
                </label>
                <label className="span-all">Top Announcement Banner (Optional — leave blank to hide)
                  <input value={clinicDraft.announcement} onChange={e => setClinicDraft({ ...clinicDraft, announcement: e.target.value })} placeholder="e.g. Free dental checkup camp this Sunday" />
                </label>
                <div className="span-all admin-form-actions">
                  <button type="submit" className="admin-btn-primary"><Save size={15}/> Save & Publish Changes</button>
                  <button type="button" className="admin-btn-ghost" onClick={resetAllData}><RotateCcw size={15}/> Reset Defaults</button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
