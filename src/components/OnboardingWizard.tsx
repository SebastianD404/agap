import { useState } from 'react'
import { ArrowLeft, ArrowRight, Check, MessageCircle, Plus, Sparkles } from 'lucide-react'
import { BrandLogo } from './BrandLogo'
import { business, services as initialServices } from '../data/mockData'
import type { ServiceItem } from '../types/agap'
import type { AppToast } from '../App'

interface OnboardingWizardProps {
  onFinish: (services: ServiceItem[]) => void
  onSkip: () => void
  onNotify: AppToast
}

const steps = ['Business basics', 'Services & pricing', 'Hours & staff', 'FAQs & tone', 'Connect channels']
const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

export function OnboardingWizard({ onFinish, onSkip, onNotify }: OnboardingWizardProps) {
  const [step, setStep] = useState(0)
  const [name, setName] = useState(business.name)
  const [address, setAddress] = useState(business.address)
  const [category, setCategory] = useState('Salon')
  const [services, setServices] = useState(initialServices)
  const [openDays, setOpenDays] = useState(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'])
  const [staff, setStaff] = useState(3)
  const [tone, setTone] = useState('Warm Taglish')
  const [connected, setConnected] = useState(false)
  const [phone, setPhone] = useState(business.phone)
  const [faq, setFaq] = useState([
    'Our Classic Haircut is ₱250. We also have weekly promos—message us to know more!',
    'We’re at Km. 5, La Trinidad, Benguet. Street parking is available nearby.',
    'We accept both GCash and cash po. Payment is made at the salon.',
  ])
  const [holidays, setHolidays] = useState(true)

  const next = () => {
    if (step === 0 && (!name.trim() || !address.trim())) {
      onNotify('Please enter your business name and address')
      return
    }
    if (step === 1 && services.filter((service) => service.active).length === 0) {
      onNotify('Turn on at least one service to continue')
      return
    }
    if (step < steps.length - 1) setStep((current) => current + 1)
    else onFinish(services)
  }
  const updateService = (id: string, key: keyof ServiceItem, value: string | number | boolean) => {
    setServices((items) => items.map((item) => item.id === id ? { ...item, [key]: value } : item))
  }
  const addService = () => setServices((items) => [...items, { id: `service-${Date.now()}`, name: 'New service', duration: 60, price: 500, active: true }])

  return (
    <main className="onboarding-shell">
      <header className="wizard-header">
        <BrandLogo compact />
        <button className="text-button" onClick={onSkip}>Skip to Live Dashboard <ArrowRight size={15} /></button>
      </header>
      <section className="wizard-layout">
        <div className="wizard-main">
          <div className="wizard-heading">
            <p className="eyebrow">LET’S GET YOUR BUSINESS READY</p>
            <h1>Set up your <span>Agap</span> workspace</h1>
            <p>A few details now. More time for your customers later.</p>
          </div>
          <div className="step-track" aria-label={`Step ${step + 1} of 5`}>
            {steps.map((label, index) => <button key={label} className={`step-segment${index <= step ? ' is-active' : ''}`} onClick={() => index < step && setStep(index)} aria-label={`Go to ${label}`} />)}
          </div>
          <div className="step-caption"><span>STEP {String(step + 1).padStart(2, '0')} <span className="caption-divider">/</span> 05</span><span>{steps[step]}</span></div>
          <section className="wizard-card">
            {step === 0 && <>
              <h2>Tell us about your business</h2><p className="section-lead">This helps Agap sound like you when replying to customers.</p>
              <label className="field-label">Business name<input value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Glow Salon" /></label>
              <label className="field-label">Business type</label>
              <div className="category-grid">{['Salon', 'Clinic', 'Gym', 'Other'].map((item) => <button key={item} className={`choice-card${category === item ? ' selected' : ''}`} onClick={() => setCategory(item)}><span className="category-dot">{item === 'Salon' ? '✳' : item === 'Clinic' ? '＋' : item === 'Gym' ? '↗' : '＋'}</span>{item}</button>)}</div>
              <label className="field-label">Branch address<input value={address} onChange={(event) => setAddress(event.target.value)} placeholder="Street, city, province" /><span className="field-hint">Shown in replies when customers ask for your location.</span></label>
            </>}
            {step === 1 && <>
              <div className="wizard-card-title"><div><h2>Your services & pricing</h2><p className="section-lead">Agap uses these details to answer questions and book the right slot.</p></div><button className="small-outline" onClick={addService}><Plus size={15} /> Add service</button></div>
              <div className="service-editor-list">{services.map((service) => <div className={`service-editor${service.active ? '' : ' service-inactive'}`} key={service.id}>
                <button className={`switch${service.active ? ' on' : ''}`} role="switch" aria-checked={service.active} onClick={() => updateService(service.id, 'active', !service.active)} aria-label={`Toggle ${service.name}`}><span /></button>
                <div className="service-edit-fields"><input aria-label="Service name" value={service.name} onChange={(event) => updateService(service.id, 'name', event.target.value)} /><div><label><input aria-label="Duration in minutes" type="number" min="5" value={service.duration} onChange={(event) => updateService(service.id, 'duration', Number(event.target.value))} /><span>mins</span></label><label><span>₱</span><input aria-label="Service price" type="number" min="0" value={service.price} onChange={(event) => updateService(service.id, 'price', Number(event.target.value))} /></label></div></div>
                <button className="icon-quiet" onClick={() => setServices((items) => items.filter((item) => item.id !== service.id))} aria-label={`Remove ${service.name}`}>×</button>
              </div>)}</div>
              <p className="field-hint">You can edit these anytime from Services & AI Rules.</p>
            </>}
            {step === 2 && <>
              <h2>When are you open?</h2><p className="section-lead">We’ll only offer appointment times when you’re ready to welcome customers.</p>
              <label className="field-label">Operating days</label><div className="day-selector">{days.map((day) => <button key={day} className={`day-pill${openDays.includes(day) ? ' selected' : ''}`} onClick={() => setOpenDays((current) => current.includes(day) ? current.filter((value) => value !== day) : [...current, day])}>{day}</button>)}</div>
              <div className="time-row"><label className="field-label">Opens at<input type="time" defaultValue="09:00" /></label><span className="time-separator">to</span><label className="field-label">Closes at<input type="time" defaultValue="18:00" /></label></div>
              <div className="staff-stepper"><div><strong>Active chairs / staff</strong><span>How many appointments can happen at once?</span></div><div className="stepper-controls"><button onClick={() => setStaff((value) => Math.max(1, value - 1))} aria-label="Remove stylist">−</button><strong>{staff} <span>stylists</span></strong><button onClick={() => setStaff((value) => value + 1)} aria-label="Add stylist">+</button></div></div>
              <button className="toggle-line" onClick={() => setHolidays((value) => !value)}><span className={`switch${holidays ? ' on' : ''}`}><span /></span><span><strong>Block public holidays</strong><small>Automatically keep holidays free from bookings</small></span></button>
            </>}
            {step === 3 && <>
              <h2>Give Agap the right answers</h2><p className="section-lead">A little context makes every reply feel more like your team.</p>
              {['Pricing & Promos', 'Location & Parking', 'GCash / Cash Payment'].map((question, index) => <label className="field-label faq-label" key={question}>{question}<textarea value={faq[index]} onChange={(event) => setFaq((items) => items.map((item, itemIndex) => itemIndex === index ? event.target.value : item))} rows={2} /></label>)}
              <label className="field-label">Reply style</label><div className="tone-grid">{['Warm Taglish', 'Friendly English', 'Formal'].map((option) => <button key={option} className={`tone-card${tone === option ? ' selected' : ''}`} onClick={() => setTone(option)}><span>{tone === option ? <Check size={15} /> : 'Aa'}</span>{option}</button>)}</div>
            </>}
            {step === 4 && <>
              <h2>Connect your channels</h2><p className="section-lead">Agap can answer customers on Messenger and follow up on missed calls.</p>
              <button className={`facebook-connect${connected ? ' connected' : ''}`} onClick={() => { setConnected((value) => !value); onNotify(connected ? 'Facebook Page disconnected' : 'Glow Salon La Trinidad connected') }}>
                <span className="facebook-icon"><MessageCircle size={19} /></span><span><strong>{connected ? 'Facebook Page connected' : 'Connect Facebook Page'}</strong><small>{connected ? 'Glow Salon La Trinidad · Messenger active' : 'Connect your business page to turn on auto-replies'}</small></span><span className="connect-action">{connected ? <><Check size={15} /> Connected</> : 'Connect'}</span>
              </button>
              <label className="field-label">Business SMS number<input value={phone} onChange={(event) => setPhone(event.target.value)} /><span className="field-hint">Used for missed-call text-backs and appointment reminders.</span></label>
              <div className="preview-layout">
                <div className="preview-copy"><span className="live-tag"><span /> LIVE PREVIEW</span><h3>Sounds just like you.</h3><p>Agap answers in your chosen tone, checks availability, and confirms the booking instantly.</p><div className="preview-check"><Check size={15} /> Appointment confirmed automatically</div></div>
                <div className="phone-preview"><div className="phone-top"><span>‹</span><strong>Glow Salon</strong><span>•••</span></div><p className="phone-date">TODAY 10:42 AM</p><div className="phone-bubble customer-bubble">Hi po! May facial slot pa ba ng 2 PM?</div><div className="phone-bubble bot-bubble">Hello po! Yes, we have a 2:00 PM slot for our Deep Cleansing Facial (₱750). I’ll book that for you! 🌿</div><div className="phone-confirm"><Check size={13} /> 2:00 PM appointment booked</div><div className="phone-input">Aa <span>☺ +</span></div></div>
              </div>
            </>}
          </section>
          <div className="wizard-footer"><button className="back-button" onClick={() => step === 0 ? onSkip() : setStep((current) => current - 1)}>{step === 0 ? 'Exit setup' : <><ArrowLeft size={16} /> Back</>}</button><button className="primary-button" onClick={next}>{step === 4 ? 'Launch Owner Dashboard' : 'Next'}{step === 4 ? <Sparkles size={16} /> : <ArrowRight size={16} />}</button></div>
        </div>
        <aside className="wizard-aside"><div className="aside-note"><span className="aside-quote">“</span><p>Less time replying.<br />More time doing what<br />you do best.</p><span className="aside-attribution">MADE FOR FILIPINO MSMES</span></div><section className="wizard-live-preview"><div className="wizard-preview-heading"><span className="live-tag"><span /> LIVE AI PREVIEW</span><strong>Customer view</strong></div><div className="preview-phone"><div className="preview-phone-header"><span className="preview-phone-avatar">{name.trim().charAt(0).toUpperCase() || 'A'}</span><span><strong>{name.trim() || 'Your business'}</strong><small>{category} · Messenger</small></span><i /></div><div className="preview-phone-messages"><div className="preview-customer-bubble">Hi po! Saan po kayo located?</div><div className="preview-ai-bubble">Hello po! Welcome to {name.trim() || 'your business'}. We’re a {category.toLowerCase()} located at {address.trim() || 'your branch address'}. How can we help you today?</div></div><div className="preview-phone-compose">Aa <span>☺ +</span></div></div></section><div className="aside-progress">{steps.map((label, index) => <div key={label} className={`aside-step${step === index ? ' current' : ''}${step > index ? ' complete' : ''}`}><span>{step > index ? <Check size={13} /> : `0${index + 1}`}</span>{label}</div>)}</div><div className="aside-brand"><BrandLogo compact /><span>Simple tools. Better service.</span></div></aside>
      </section>
    </main>
  )
}
