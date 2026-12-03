// Shared clinic data store with localStorage persistence (India / INR)
// Edits in the Admin Panel live-update the website, and bookings from the website appear in Admin.

export const STORAGE_KEYS = {
  clinic: 'hdc_clinic_v2',
  treatments: 'hdc_treatments_v3',
  appointments: 'hdc_appointments_v2'
}

export const defaultClinic = {
  name: 'Hardeep Dental Clinic',
  city: 'Barnala, Punjab',
  address: 'Add / confirm the clinic’s complete street address',
  phone: '',
  whatsapp: '',
  email: '',
  hours: 'Mon – Sat: 9:30 AM – 7:00 PM',
  announcement: ''
}

export const defaultTreatments = [
  {
    id: 'tr-1',
    title: 'Teeth Cleaning',
    subtitle: 'Preventive scaling & polishing',
    category: 'Preventive',
    icon: '✦',
    duration: '30–45 mins',
    priceInr: '800',
    visible: true,
    image: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'tr-2',
    title: 'Root Canal Treatment',
    subtitle: 'Pain-conscious care for damaged teeth',
    category: 'Restorative',
    icon: '◈',
    duration: '1–2 visits',
    priceInr: '3500',
    visible: true,
    image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'tr-3',
    title: 'Braces & Alignment',
    subtitle: 'Orthodontic & clear aligner solutions',
    category: 'Orthodontics',
    icon: '⌁',
    duration: 'Custom plan',
    priceInr: '25000',
    visible: true,
    image: 'https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'tr-4',
    title: 'Teeth Whitening',
    subtitle: 'Safe cosmetic smile brightening',
    category: 'Cosmetic',
    icon: '✧',
    duration: '45–60 mins',
    priceInr: '4500',
    visible: true,
    image: 'https://images.unsplash.com/photo-1598256989800-fe5f95da9787?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'tr-5',
    title: 'Crowns, Bridges & Implants',
    subtitle: 'Durable restorative dentistry',
    category: 'Restorative',
    icon: '◇',
    duration: '2–5 days',
    priceInr: '5000',
    visible: true,
    image: 'https://images.unsplash.com/photo-1606811971618-4486d14f3f99?auto=format&fit=crop&w=900&q=85'
  },
  {
    id: 'tr-6',
    title: 'Tooth Extraction',
    subtitle: 'Gentle surgical care when needed',
    category: 'Surgery',
    icon: '＋',
    duration: '30–45 mins',
    priceInr: '1000',
    visible: true,
    image: 'https://images.unsplash.com/photo-1609840114035-3c981b782dfe?auto=format&fit=crop&w=900&q=85'
  }
]

export function loadStore(key, fallback) {
  try {
    const raw = localStorage.getItem(key)
    if (!raw) return fallback
    const parsed = JSON.parse(raw)
    if (Array.isArray(fallback)) return Array.isArray(parsed) ? parsed : fallback
    return { ...fallback, ...parsed }
  } catch {
    return fallback
  }
}

export function saveStore(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // ignore storage quota errors
  }
}

export function formatPrice(priceInr) {
  const num = Number(priceInr)
  if (!priceInr || Number.isNaN(num) || num <= 0) return ''
  return `₹${num.toLocaleString('en-IN')}`
}
