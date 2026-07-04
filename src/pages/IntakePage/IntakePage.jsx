import { useState, useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
/* eslint-disable no-unused-vars */
import './IntakePage.scss'

const PURPOSES = [
  { id: 'appointment', icon: '🩺', label: 'Doctor Appointment' },
  { id: 'parking',     icon: '🅿️', label: 'Parking Only'       },
  { id: 'emergency',   icon: '🚨', label: 'Emergency'           },
  { id: 'pharmacy',    icon: '💊', label: 'Pharmacy / Lab'      },
  { id: 'visit',       icon: '👥', label: 'Visiting a Patient'  },
  { id: 'other',       icon: '📋', label: 'Other'               },
]

const VEHICLE_TYPES = ['Car', 'Motorcycle', 'Auto-Rickshaw', 'Bus / Van', 'Bicycle', 'Other']

const INIT = {
  name: '', age: '', phone: '',
  hasVehicle: null, vehicleType: '', vehicleNo: '',
  purpose: '', notes: '',
}

const STEPS = [
  { n: 1, label: 'Personal' },
  { n: 2, label: 'Vehicle'  },
  { n: 3, label: 'Purpose'  },
]

const PARKING_AVAILABLE = 14

export default function IntakePage() {
  const [step,    setStep]    = useState(1)
  const [data,    setData]    = useState(INIT)
  const [errors,  setErrors]  = useState({})
  const [loading, setLoading] = useState(false)
  const [done,    setDone]    = useState(false)
  const navigate = useNavigate()

  const set = useCallback((field, value) => {
    setData(prev => ({ ...prev, [field]: value }))
    setErrors(prev => ({ ...prev, [field]: '' }))
  }, [])

  const validate = useCallback(() => {
    const e = {}
    if (step === 1) {
      if (!data.name.trim())                              e.name  = 'Full name is required'
      if (!data.age || data.age < 1 || data.age > 120)   e.age   = 'Enter a valid age (1–120)'
      if (!/^\d{10}$/.test(data.phone))                  e.phone = 'Enter a valid 10-digit number'
    }
    if (step === 2) {
      if (data.hasVehicle === null)  e.hasVehicle  = 'Please select an option'
      if (data.hasVehicle) {
        if (!data.vehicleType)       e.vehicleType = 'Select vehicle type'
        if (!data.vehicleNo.trim())  e.vehicleNo   = 'Enter vehicle number'
      }
    }
    if (step === 3) {
      if (!data.purpose) e.purpose = 'Please select your visit purpose'
    }
    setErrors(e)
    return Object.keys(e).length === 0
  }, [step, data])

  const next   = () => { if (validate()) setStep(s => s + 1) }
  const back   = () => { setStep(s => s - 1); setErrors({}) }
  const submit = () => {
    if (!validate()) return
    setLoading(true)
    setTimeout(() => { setLoading(false); setDone(true) }, 1400)
  }

  if (done) return <ConfirmScreen data={data} onBack={() => navigate('/')} />

  return (
    <div className="ip-root">
      {/* ── Left panel — mandala image ── */}
      <div className="ip-left">
        <div className="ip-left-overlay" />
        <div className="ip-left-content">
          <div className="ip-left-logo">🏥</div>
          <h2 className="ip-left-title">Sachin Hospital</h2>
          <p className="ip-left-sub">Healthcare &amp; Wellness</p>
          <div className="ip-left-divider" />
          <p className="ip-left-tagline">
            Your health is our<br />greatest commitment.
          </p>
          <div className={`ip-park-pill ${PARKING_AVAILABLE > 0 ? 'open' : 'full'}`}>
            <span className="pp-dot" />
            {PARKING_AVAILABLE > 0 ? `${PARKING_AVAILABLE} parking spots free` : 'Parking full'}
          </div>
        </div>
      </div>

      {/* ── Right panel — form ── */}
      <div className="ip-right">
        <button className="ip-back-btn" onClick={() => navigate('/')}>
          <ArrowLeft /> Back to Home
        </button>

        {/* Step progress */}
        <div className="ip-stepper">
          {STEPS.map((s, i) => {
            const state = step > s.n ? 'done' : step === s.n ? 'active' : 'idle'
            return (
              <div key={s.n} className="ip-stepper-item">
                {i > 0 && <div className={`ip-step-line ${step > s.n ? 'filled' : ''}`} />}
                <div className={`ip-step-node ${state}`}>
                  <div className="ip-step-circle">
                    {state === 'done' ? <CheckIcon /> : s.n}
                  </div>
                  <span className="ip-step-label">{s.label}</span>
                </div>
              </div>
            )
          })}
        </div>

        {/* Step heading */}
        <div className="ip-form-head">
          <h1 className="ip-form-title">
            {step === 1 && 'Personal Details'}
            {step === 2 && 'Vehicle Information'}
            {step === 3 && 'Purpose of Visit'}
          </h1>
          <p className="ip-form-sub">
            {step === 1 && 'Please fill in your basic information'}
            {step === 2 && `${PARKING_AVAILABLE} parking spots currently available`}
            {step === 3 && 'Select the primary reason for your visit'}
          </p>
        </div>

        {/* Steps */}
        <div className="ip-form-body">
          {step === 1 && <Step1 data={data} errors={errors} set={set} onNext={next} />}
          {step === 2 && <Step2 data={data} errors={errors} set={set} onNext={next} onBack={back} />}
          {step === 3 && <Step3 data={data} errors={errors} set={set} loading={loading} onSubmit={submit} onBack={back} />}
        </div>
      </div>
    </div>
  )
}

/* ── Step 1 — Personal ── */
function Step1({ data, errors, set, onNext }) {
  return (
    <div className="ip-step">
      <Field label="Full Name" required error={errors.name}>
        <input
          type="text"
          placeholder="e.g. Ramesh Kumar"
          value={data.name}
          onChange={e => set('name', e.target.value)}
          className={errors.name ? 'err' : ''}
        />
      </Field>

      <div className="ip-row">
        <Field label="Age" required error={errors.age}>
          <input
            type="number"
            min="1" max="120"
            placeholder="e.g. 35"
            value={data.age}
            onChange={e => set('age', e.target.value)}
            className={errors.age ? 'err' : ''}
          />
        </Field>
        <Field label="Mobile Number" required error={errors.phone}>
          <div className="ip-phone-wrap">
            <span className="ip-phone-prefix">+91</span>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              placeholder="10-digit number"
              value={data.phone}
              onChange={e => set('phone', e.target.value.replace(/\D/g, ''))}
              className={errors.phone ? 'err' : ''}
            />
          </div>
        </Field>
      </div>

      <div className="ip-btn-row right">
        <PrimaryBtn onClick={onNext}>Continue <ArrowRight /></PrimaryBtn>
      </div>
    </div>
  )
}

/* ── Step 2 — Vehicle ── */
function Step2({ data, errors, set, onNext, onBack }) {
  return (
    <div className="ip-step">
      <p className="ip-legend">Are you arriving by vehicle? <span className="req">*</span></p>
      <div className="ip-yn-grid">
        <ToggleCard selected={data.hasVehicle === true}  onClick={() => set('hasVehicle', true)}  icon="🚗" label="Yes, I have a vehicle" />
        <ToggleCard selected={data.hasVehicle === false} onClick={() => set('hasVehicle', false)} icon="🚶" label="No, I'm on foot" />
      </div>
      {errors.hasVehicle && <p className="ip-err">{errors.hasVehicle}</p>}

      {data.hasVehicle && (
        <div className="ip-vehicle-reveal">
          <p className="ip-legend">Vehicle Type <span className="req">*</span></p>
          <div className="ip-chip-grid">
            {VEHICLE_TYPES.map(t => (
              <button
                key={t} type="button"
                className={`ip-chip ${data.vehicleType === t ? 'selected' : ''}`}
                onClick={() => set('vehicleType', t)}
              >{t}</button>
            ))}
          </div>
          {errors.vehicleType && <p className="ip-err">{errors.vehicleType}</p>}

          <Field label="Vehicle Number" required error={errors.vehicleNo}>
            <input
              type="text"
              placeholder="e.g. TN 01 AB 1234"
              value={data.vehicleNo}
              onChange={e => set('vehicleNo', e.target.value.toUpperCase())}
              className={errors.vehicleNo ? 'err' : ''}
            />
          </Field>
        </div>
      )}

      <div className="ip-btn-row">
        <GhostBtn onClick={onBack}><ArrowLeft /> Back</GhostBtn>
        <PrimaryBtn onClick={onNext}>Continue <ArrowRight /></PrimaryBtn>
      </div>
    </div>
  )
}

/* ── Step 3 — Purpose ── */
function Step3({ data, errors, set, loading, onSubmit, onBack }) {
  return (
    <div className="ip-step">
      <div className="ip-purpose-grid">
        {PURPOSES.map(p => (
          <button
            key={p.id} type="button"
            className={`ip-purpose-card ${data.purpose === p.id ? 'selected' : ''}`}
            onClick={() => set('purpose', p.id)}
          >
            <span className="ipc-icon">{p.icon}</span>
            <span className="ipc-label">{p.label}</span>
            {data.purpose === p.id && <span className="ipc-check"><CheckIcon /></span>}
          </button>
        ))}
      </div>
      {errors.purpose && <p className="ip-err">{errors.purpose}</p>}

      <Field label="Additional Notes" optional>
        <textarea
          rows={3}
          placeholder="Any specific doctor, department, or special requirement…"
          value={data.notes}
          onChange={e => set('notes', e.target.value)}
        />
      </Field>

      <div className="ip-btn-row">
        <GhostBtn onClick={onBack} disabled={loading}><ArrowLeft /> Back</GhostBtn>
        <SubmitBtn onClick={onSubmit} loading={loading} />
      </div>
    </div>
  )
}

/* ── Confirmation / Choice Screen ── */
function ConfirmScreen({ data, onBack }) {
  const navigate = useNavigate()
  const refNo = `SH-${Date.now().toString().slice(-6)}`

  return (
    <div className="cs-root">

      {/* ── LEFT — Vehicle Parking ── */}
      <div className="cs-panel cs-parking">
        <div className="cs-particles" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => (
            <span key={i} className={`cs-particle p-${i % 6}`} />
          ))}
        </div>
        <div className="cs-rings" aria-hidden="true">
          <div className="cs-ring r1" />
          <div className="cs-ring r2" />
          <div className="cs-ring r3" />
        </div>
        <div className="cs-panel-content">
          <div className="cs-icon-wrap parking-icon"><span>🅿️</span></div>
          <h2 className="cs-panel-title">Vehicle Parking</h2>
          <button className="cs-cta-btn parking-btn" onClick={() => navigate('/parking')}>
            Book Parking <ArrowRight />
          </button>
        </div>
        <div className="cs-hover-shine" />
      </div>

      {/* ── CENTRE — success toast ── */}
      <div className="cs-centre">
        <div className="cs-success-badge">
          <div className="cs-check-ring"><CheckIcon /></div>
          <p className="cs-name">Hi, {data.name.split(' ')[0]}!</p>
          <p className="cs-ref">Ref <strong>#{refNo}</strong></p>
        </div>
        <p className="cs-choose-label">Choose your service</p>
        <button className="cs-home-link" onClick={onBack}>
          <ArrowLeft /> Home
        </button>
      </div>

      {/* ── RIGHT — Appointment ── */}
      <div className="cs-panel cs-appt">
        <div className="cs-particles" aria-hidden="true">
          {Array.from({ length: 18 }).map((_, i) => (
            <span key={i} className={`cs-particle p-${i % 6}`} />
          ))}
        </div>
        <div className="cs-orbs" aria-hidden="true">
          <div className="cs-orb o1" />
          <div className="cs-orb o2" />
          <div className="cs-orb o3" />
        </div>
        <div className="cs-panel-content">
          <div className="cs-icon-wrap appt-icon"><span>🩺</span></div>
          <h2 className="cs-panel-title">Appointment</h2>
          <button className="cs-cta-btn appt-btn" onClick={() => alert('Appointment module coming soon!')}>
            Book Appointment <ArrowRight />
          </button>
        </div>
        <div className="cs-hover-shine" />
      </div>

    </div>
  )
}

/* ── Shared UI ── */
function Field({ label, required, optional, error, children }) {
  return (
    <div className={`ip-field ${error ? 'has-error' : ''}`}>
      <label className="ip-label">
        {label}
        {required && <span className="req"> *</span>}
        {optional && <span className="opt"> (optional)</span>}
      </label>
      {children}
      {error && <p className="ip-err">{error}</p>}
    </div>
  )
}

function ToggleCard({ selected, onClick, icon, label }) {
  return (
    <button type="button" className={`ip-toggle-card ${selected ? 'selected' : ''}`} onClick={onClick}>
      <span className="itc-icon">{icon}</span>
      <span className="itc-label">{label}</span>
      {selected && <span className="itc-check"><CheckIcon /></span>}
    </button>
  )
}

function SumRow({ icon, label, value, green }) {
  return (
    <div className="ip-sum-row">
      <span className="sr-icon">{icon}</span>
      <span className="sr-label">{label}</span>
      <span className={`sr-value ${green ? 'green' : ''}`}>{value}</span>
    </div>
  )
}

function PrimaryBtn({ onClick, children, disabled, fullWidth }) {
  return (
    <button type="button" className={`ip-btn-primary ${fullWidth ? 'full' : ''}`} onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}

function GhostBtn({ onClick, children, disabled }) {
  return (
    <button type="button" className="ip-btn-ghost" onClick={onClick} disabled={disabled}>
      {children}
    </button>
  )
}

function SubmitBtn({ onClick, loading }) {
  return (
    <button type="button" className={`ip-btn-submit ${loading ? 'loading' : ''}`} onClick={onClick} disabled={loading}>
      {loading ? <><Spinner /> Submitting…</> : <><CheckIcon /> Confirm &amp; Submit</>}
    </button>
  )
}

const CheckIcon  = () => <svg viewBox="0 0 20 20" fill="none" width="16" height="16"><path d="M4 10l4.5 4.5L16 6" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round"/></svg>
const ArrowRight = () => <svg viewBox="0 0 20 20" fill="none" width="16" height="16"><path d="M4 10h12M11 5l5 5-5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
const ArrowLeft  = () => <svg viewBox="0 0 20 20" fill="none" width="16" height="16"><path d="M16 10H4M9 5L4 10l5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/></svg>
const Spinner    = () => <span className="ip-spinner" aria-hidden="true" />
