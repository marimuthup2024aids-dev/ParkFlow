import { useState, useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  FiSearch, FiRefreshCw, FiX, FiMapPin, FiClock,
  FiUser, FiTruck, FiZap, FiArrowLeft, FiCalendar,
  FiCheckCircle, FiAlertCircle, FiInfo
} from 'react-icons/fi'
import {
  MdLocalParking, MdDirectionsCar, MdElectricCar,
  MdAccessible, MdMedicalServices
} from 'react-icons/md'
import { BsBuilding } from 'react-icons/bs'
import './ParkingPage.scss'

// ─── Slot status constants ────────────────────────────────────
const S = {
  AVAILABLE : 'available',
  OCCUPIED  : 'occupied',
  RESERVED  : 'reserved',
  OFFICER   : 'officer',
  EV        : 'ev',
  DISABLED  : 'disabled',
}

// ─── Dummy slot data generator ────────────────────────────────
const NAMES   = ['Dr. Ramesh Kumar','Dr. Priya Nair','Suresh Patel','Anita Sharma','Ravi Menon','Kavitha Iyer','Officer Singh','Nurse Deepa','Dr. Arjun Rao','Mohan Das']
const DEPTS   = ['Cardiology','Orthopaedics','Neurology','Paediatrics','Oncology','General','Administration','Emergency','Radiology','Pharmacy']
const VTYPES  = ['Car','SUV','Motorcycle','Van','Electric Vehicle','Ambulance']
const CATS    = ['Doctor','Officer','Visitor','Nurse','Staff']

function makeSlot(zone, num) {
  const id     = `${zone}${String(num).padStart(2,'0')}`
  const roll   = Math.random()
  let status
  if      (roll < 0.38) status = S.AVAILABLE
  else if (roll < 0.62) status = S.OCCUPIED
  else if (roll < 0.74) status = S.RESERVED
  else if (roll < 0.84) status = S.OFFICER
  else if (roll < 0.92) status = S.EV
  else                  status = S.DISABLED

  const nameIdx = Math.floor(Math.random() * NAMES.length)
  const arrH    = 7 + Math.floor(Math.random() * 10)
  const arrM    = Math.floor(Math.random() * 60)
  const exitH   = arrH + 1 + Math.floor(Math.random() * 5)

  return {
    id, zone, num, status,
    vehicleType : VTYPES[Math.floor(Math.random() * VTYPES.length)],
    vehicleNo   : `TN${Math.floor(10+Math.random()*89)} ${String.fromCharCode(65+Math.floor(Math.random()*26))}${String.fromCharCode(65+Math.floor(Math.random()*26))} ${1000+Math.floor(Math.random()*8999)}`,
    ownerName   : status === S.AVAILABLE ? '—' : NAMES[nameIdx],
    ownerCat    : status === S.AVAILABLE ? '—' : CATS[Math.floor(Math.random()*CATS.length)],
    department  : status === S.AVAILABLE ? '—' : DEPTS[Math.floor(Math.random()*DEPTS.length)],
    arrival     : status === S.AVAILABLE ? '—' : `${String(arrH).padStart(2,'0')}:${String(arrM).padStart(2,'0')} AM`,
    exit        : status === S.AVAILABLE ? '—' : `${String(exitH % 12 || 12).padStart(2,'0')}:${String(arrM).padStart(2,'0')} ${exitH >= 12 ? 'PM' : 'AM'}`,
  }
}

// Build zones A–E with 20 slots each
const ZONES = ['A','B','C','D','E']
const ALL_SLOTS = ZONES.flatMap(z => Array.from({length:20},(_,i) => makeSlot(z, i+1)))

// ─── Summary counts ───────────────────────────────────────────
function getCounts(slots) {
  return {
    total    : slots.length,
    available: slots.filter(s => s.status === S.AVAILABLE).length,
    occupied : slots.filter(s => s.status === S.OCCUPIED).length,
    reserved : slots.filter(s => s.status === S.RESERVED).length,
    officer  : slots.filter(s => s.status === S.OFFICER).length,
    ev       : slots.filter(s => s.status === S.EV).length,
  }
}

// ─── Status meta ──────────────────────────────────────────────
const STATUS_META = {
  [S.AVAILABLE] : { label:'Available',       color:'#22c55e', bg:'#dcfce7', dot:'#16a34a' },
  [S.OCCUPIED]  : { label:'Occupied',        color:'#ef4444', bg:'#fee2e2', dot:'#dc2626' },
  [S.RESERVED]  : { label:'Reserved',        color:'#f59e0b', bg:'#fef3c7', dot:'#d97706' },
  [S.OFFICER]   : { label:'Doctor/Officer',  color:'#3b82f6', bg:'#dbeafe', dot:'#2563eb' },
  [S.EV]        : { label:'EV Charging',     color:'#a855f7', bg:'#f3e8ff', dot:'#9333ea' },
  [S.DISABLED]  : { label:'Disabled',        color:'#6b7280', bg:'#f3f4f6', dot:'#4b5563' },
}

// ─── MAIN PAGE ────────────────────────────────────────────────
export default function ParkingPage() {
  const navigate = useNavigate()
  const [slots,     setSlots]     = useState(ALL_SLOTS)
  const [selected,  setSelected]  = useState(null)
  const [filters,   setFilters]   = useState({ hospital:'', vehicleType:'', zone:'', date:'', time:'' })
  const [reserving, setReserving] = useState(false)
  const [reserved,  setReserved]  = useState(new Set())

  const counts = useMemo(() => getCounts(slots), [slots])

  const setF = (k,v) => setFilters(p => ({...p,[k]:v}))
  const resetFilters = () => setFilters({ hospital:'', vehicleType:'', zone:'', date:'', time:'' })

  const visibleSlots = useMemo(() => {
    return slots.filter(s => {
      if (filters.zone && s.zone !== filters.zone) return false
      if (filters.vehicleType && s.vehicleType !== filters.vehicleType) return false
      return true
    })
  }, [slots, filters])

  const handleReserve = (slot) => {
    setReserving(true)
    setTimeout(() => {
      setSlots(prev => prev.map(s => s.id === slot.id ? {...s, status: S.RESERVED, ownerName:'You', ownerCat:'Visitor'} : s))
      setReserved(prev => new Set([...prev, slot.id]))
      setSelected(s => ({...s, status: S.RESERVED}))
      setReserving(false)
    }, 1200)
  }

  return (
    <div className="pk-page">

      {/* ── Hero banner ── */}
      <div className="pk-hero">
        <div className="pk-hero-img" />
        <div className="pk-hero-overlay" />
        <div className="pk-hero-content">
          <button className="pk-back-btn" onClick={() => navigate('/intake')}>
            <FiArrowLeft /> Back
          </button>
          <div className="pk-hero-text">
            <div className="pk-hero-badge"><MdLocalParking /> Smart Parking</div>
            <h1 className="pk-hero-title">Smart Parking Reservation</h1>
            <p className="pk-hero-sub">Sachin Hospital · Real-time slot management system</p>
          </div>
          <div className="pk-hero-stats">
            <div className="pk-hs-item"><span className="pk-hs-num">{counts.available}</span><span className="pk-hs-lbl">Free Now</span></div>
            <div className="pk-hs-div" />
            <div className="pk-hs-item"><span className="pk-hs-num">{counts.total}</span><span className="pk-hs-lbl">Total Slots</span></div>
            <div className="pk-hs-div" />
            <div className="pk-hs-item"><span className="pk-hs-num">{counts.ev}</span><span className="pk-hs-lbl">EV Spots</span></div>
          </div>
        </div>
      </div>

      <div className="pk-body">

        {/* ── Search / Filter ── */}
        <div className="pk-filter-card">
          <div className="pk-filter-title">
            <FiSearch /> Search &amp; Filter Slots
          </div>
          <div className="pk-filter-grid">
            <div className="pk-filter-field">
              <label><BsBuilding /> Hospital</label>
              <select className="input" value={filters.hospital} onChange={e => setF('hospital', e.target.value)}>
                <option value="">All Hospitals</option>
                <option>Sachin Hospital – Main</option>
                <option>Sachin Hospital – Annex</option>
                <option>Sachin Diagnostics</option>
              </select>
            </div>
            <div className="pk-filter-field">
              <label><MdDirectionsCar /> Vehicle Type</label>
              <select className="input" value={filters.vehicleType} onChange={e => setF('vehicleType', e.target.value)}>
                <option value="">All Types</option>
                {['Bike','Car','SUV','Van','Ambulance','Mini Truck','Lorry','Electric Vehicle'].map(v => <option key={v}>{v}</option>)}
              </select>
            </div>
            <div className="pk-filter-field">
              <label><FiMapPin /> Parking Zone</label>
              <select className="input" value={filters.zone} onChange={e => setF('zone', e.target.value)}>
                <option value="">All Zones</option>
                {ZONES.map(z => <option key={z}>Zone {z}</option>)}
              </select>
            </div>
            <div className="pk-filter-field">
              <label><FiCalendar /> Date</label>
              <input type="date" className="input" value={filters.date} onChange={e => setF('date', e.target.value)} />
            </div>
            <div className="pk-filter-field">
              <label><FiClock /> Time</label>
              <input type="time" className="input" value={filters.time} onChange={e => setF('time', e.target.value)} />
            </div>
            <div className="pk-filter-actions">
              <button className="btn btn-primary" onClick={() => {}}>
                <FiSearch /> Search
              </button>
              <button className="btn btn-ghost" onClick={resetFilters}>
                <FiRefreshCw /> Reset
              </button>
            </div>
          </div>
        </div>

        {/* ── Summary cards ── */}
        <div className="pk-summary-grid">
          <SummaryCard icon={<MdLocalParking />} label="Total Slots"     value={counts.total}     color="#6366f1" bg="#eef2ff" />
          <SummaryCard icon={<FiCheckCircle />}  label="Available"       value={counts.available} color="#22c55e" bg="#dcfce7" />
          <SummaryCard icon={<FiAlertCircle />}  label="Occupied"        value={counts.occupied}  color="#ef4444" bg="#fee2e2" />
          <SummaryCard icon={<FiClock />}        label="Reserved"        value={counts.reserved}  color="#f59e0b" bg="#fef3c7" />
          <SummaryCard icon={<MdMedicalServices/>}label="Officer Parking" value={counts.officer}  color="#3b82f6" bg="#dbeafe" />
          <SummaryCard icon={<MdElectricCar />}  label="EV Parking"      value={counts.ev}        color="#a855f7" bg="#f3e8ff" />
        </div>

        {/* ── Map + Panel ── */}
        <div className="pk-map-wrap">

          {/* Parking map */}
          <div className="pk-map-card">
            <div className="pk-map-header">
              <h3><FiMapPin /> Parking Map — Live View</h3>
              <span className="pk-map-hint">Click any slot to view details</span>
            </div>

            <div className="pk-map">
              {/* Entry / Exit labels */}
              <div className="pk-road pk-road-top">
                <div className="pk-entry-exit entry"><span>▶</span> ENTRY</div>
                <div className="pk-road-label">MAIN DRIVEWAY</div>
                <div className="pk-entry-exit exit">EXIT <span>▶</span></div>
              </div>

              {/* Zones */}
              {ZONES.map((zone, zi) => {
                const zoneSlots = visibleSlots.filter(s => s.zone === zone)
                const left  = zoneSlots.slice(0, 10)
                const right = zoneSlots.slice(10, 20)
                return (
                  <div key={zone} className="pk-zone-row">
                    <div className="pk-zone-label">Zone {zone}</div>
                    <div className="pk-slots-block">
                      <div className="pk-slots-row">
                        {left.map(slot => (
                          <SlotCell key={slot.id} slot={slot} selected={selected?.id === slot.id} onClick={() => setSelected(slot)} />
                        ))}
                      </div>
                      <div className="pk-lane">
                        <div className="pk-lane-line" />
                        <span className="pk-lane-arrow">↕</span>
                        <div className="pk-lane-line" />
                      </div>
                      <div className="pk-slots-row">
                        {right.map(slot => (
                          <SlotCell key={slot.id} slot={slot} selected={selected?.id === slot.id} onClick={() => setSelected(slot)} />
                        ))}
                      </div>
                    </div>
                    {zi < ZONES.length - 1 && <div className="pk-road-between" />}
                  </div>
                )
              })}

              {/* Bottom road */}
              <div className="pk-road pk-road-bottom">
                <div className="pk-road-label">EXIT LANE</div>
              </div>
            </div>

            {/* Legend */}
            <div className="pk-legend">
              {Object.entries(STATUS_META).map(([key, meta]) => (
                <div key={key} className="pk-legend-item">
                  <span className="pk-legend-dot" style={{background: meta.color}} />
                  {meta.label}
                </div>
              ))}
            </div>
          </div>

          {/* Detail panel */}
          {selected && (
            <SlotPanel
              slot={selected}
              reserving={reserving}
              alreadyReserved={reserved.has(selected.id)}
              onReserve={() => handleReserve(selected)}
              onClose={() => setSelected(null)}
            />
          )}
        </div>

      </div>
    </div>
  )
}

// ─── Slot cell ────────────────────────────────────────────────
function SlotCell({ slot, selected, onClick }) {
  const meta = STATUS_META[slot.status]
  return (
    <button
      className={`pk-slot ${slot.status} ${selected ? 'pk-slot-selected' : ''}`}
      onClick={onClick}
      title={`Slot ${slot.id} — ${meta.label}`}
      style={{ '--slot-color': meta.color, '--slot-bg': meta.bg }}
    >
      <span className="pk-slot-id">{slot.id}</span>
      <span className="pk-slot-icon">
        {slot.status === S.EV       && <MdElectricCar />}
        {slot.status === S.DISABLED && <MdAccessible />}
        {slot.status === S.OFFICER  && <MdMedicalServices />}
        {slot.status === S.OCCUPIED && <MdDirectionsCar />}
        {slot.status === S.RESERVED && <FiClock />}
        {slot.status === S.AVAILABLE && <span className="pk-slot-free">P</span>}
      </span>
    </button>
  )
}

// ─── Summary card ─────────────────────────────────────────────
function SummaryCard({ icon, label, value, color, bg }) {
  return (
    <div className="pk-sum-card" style={{ '--sc-color': color, '--sc-bg': bg }}>
      <div className="pk-sum-icon">{icon}</div>
      <div className="pk-sum-info">
        <span className="pk-sum-value">{value}</span>
        <span className="pk-sum-label">{label}</span>
      </div>
      <div className="pk-sum-bar">
        <div className="pk-sum-bar-fill" />
      </div>
    </div>
  )
}

// ─── Slot detail panel ────────────────────────────────────────
function SlotPanel({ slot, reserving, alreadyReserved, onReserve, onClose }) {
  const meta = STATUS_META[slot.status]
  const canReserve = slot.status === S.AVAILABLE && !alreadyReserved

  return (
    <div className="pk-panel">
      <div className="pk-panel-header">
        <div className="pk-panel-title">
          <div className="pk-panel-slot-badge" style={{ background: meta.bg, color: meta.color }}>
            Slot {slot.id}
          </div>
          <span className="pk-panel-status" style={{ color: meta.color }}>
            <span className="pk-panel-dot" style={{ background: meta.color }} />
            {meta.label}
          </span>
        </div>
        <button className="pk-panel-close" onClick={onClose}><FiX /></button>
      </div>

      <div className="pk-panel-body">
        <PanelRow icon={<FiMapPin />}        label="Zone"           value={`Zone ${slot.zone}`} />
        <PanelRow icon={<MdDirectionsCar />} label="Vehicle Type"   value={slot.vehicleType} />
        <PanelRow icon={<FiTruck />}         label="Vehicle No."    value={slot.vehicleNo} />
        <PanelRow icon={<FiUser />}          label="Owner Name"     value={slot.ownerName} />
        <PanelRow icon={<BsBuilding />}      label="Category"       value={slot.ownerCat} />
        <PanelRow icon={<MdMedicalServices/>}label="Department"     value={slot.department} />
        <PanelRow icon={<FiClock />}         label="Arrival Time"   value={slot.arrival} />
        <PanelRow icon={<FiCalendar />}      label="Expected Exit"  value={slot.exit} />
      </div>

      <div className="pk-panel-footer">
        {canReserve ? (
          <button className="btn btn-primary pk-reserve-btn" onClick={onReserve} disabled={reserving}>
            {reserving
              ? <><span className="spinner" style={{width:14,height:14,borderWidth:2}} /> Reserving…</>
              : <><FiCheckCircle /> Reserve This Slot</>
            }
          </button>
        ) : alreadyReserved ? (
          <div className="pk-reserved-msg">
            <FiCheckCircle /> Slot reserved successfully!
          </div>
        ) : (
          <button className="btn pk-reserve-btn" disabled style={{background:'#f1f5f9',color:'#94a3b8',border:'none'}}>
            <FiAlertCircle /> Slot Unavailable
          </button>
        )}
        <p className="pk-panel-note">
          <FiInfo /> {slot.status === S.AVAILABLE ? 'This slot is free. Reserve it now.' : 'Contact reception to modify this booking.'}
        </p>
      </div>
    </div>
  )
}

function PanelRow({ icon, label, value }) {
  return (
    <div className="pk-panel-row">
      <span className="pk-pr-icon">{icon}</span>
      <span className="pk-pr-label">{label}</span>
      <span className="pk-pr-value">{value}</span>
    </div>
  )
}
