import { useState, useEffect, useMemo } from 'react'
import { supabase } from './supabaseClient'

const STATUS_COLORS = {
  'Prospect': 'badge-prospect', 'Contact Made': 'badge-contacted',
  'In Discussion': 'badge-discussion', 'Client': 'badge-client', 'Passed': 'badge-passed'
}
const RISK_COLORS = {
  'High': 'badge-high', 'Moderate to High': 'badge-medium',
  'Moderate': 'badge-medium', 'Conservative to Moderate': 'badge-low', 'Conservative': 'badge-low', 'TBD': 'badge-tbd'
}

function missionBadge(val) {
  if (val === 'true' || val === true) return <span className="badge badge-yes">Yes</span>
  if (val === 'false' || val === false) return <span className="badge badge-no">No</span>
  return <span className="badge badge-tbd">TBD</span>
}

export default function OfficeList({ onOpen }) {
  const [offices, setOffices]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [showAdd, setShowAdd]   = useState(false)
  const [filters, setFilters]   = useState({
    keyword: '', state: '', risk: '', mission: '',
    stage: '', philosophy: '', status: ''
  })

  useEffect(() => { fetchOffices() }, [])

  async function fetchOffices() {
    setLoading(true)
    const { data } = await supabase.from('family_offices').select('*').order('company_name')
    setOffices(data || [])
    setLoading(false)
  }

  const filtered = useMemo(() => {
    let out = [...offices]
    const k = filters.keyword.toLowerCase()
    if (k) out = out.filter(o =>
      o.company_name?.toLowerCase().includes(k) ||
      o.city?.toLowerCase().includes(k) ||
      o.key_sectors?.toLowerCase().includes(k) ||
      o.pitch_approach?.toLowerCase().includes(k) ||
      o.contact_name?.toLowerCase().includes(k) ||
      (o.focus_areas || []).some(f => f.toLowerCase().includes(k))
    )
    if (filters.state)       out = out.filter(o => o.state === filters.state)
    if (filters.risk)        out = out.filter(o => o.risk_tolerance === filters.risk)
    if (filters.mission)     out = out.filter(o => String(o.mission_based) === filters.mission)
    if (filters.stage)       out = out.filter(o => o.stage_preference?.toLowerCase().includes(filters.stage.toLowerCase()))
    if (filters.philosophy)  out = out.filter(o => o.investment_philosophy?.toLowerCase().includes(filters.philosophy.toLowerCase()))
    if (filters.status)      out = out.filter(o => o.relationship_status === filters.status)
    return out
  }, [offices, filters])

  const states = [...new Set(offices.map(o => o.state).filter(Boolean))].sort()

  function setFilter(k, v) { setFilters(f => ({ ...f, [k]: v })) }
  function clearFilters()  { setFilters({ keyword:'', state:'', risk:'', mission:'', stage:'', philosophy:'', status:'' }) }

  function exportCSV() {
    const headers = ['Company','City','State','Contact','Email','Check Size','Stage','Risk','Mission-Based','Philosophy','Pitch Approach','Status']
    const rows = filtered.map(o => [
      o.company_name, o.city, o.state, o.contact_name, o.contact_email,
      o.check_size, o.stage_preference, o.risk_tolerance, o.mission_based,
      o.investment_philosophy, o.pitch_approach, o.relationship_status
    ].map(v => `"${(v || '').toString().replace(/"/g, '""')}"`))
    const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href = url; a.download = 'family_offices.csv'; a.click()
  }

  const stats = {
    total: offices.length,
    prospects: offices.filter(o => o.relationship_status === 'Prospect').length,
    active: offices.filter(o => ['Contact Made','In Discussion'].includes(o.relationship_status)).length,
    clients: offices.filter(o => o.relationship_status === 'Client').length,
    researched: offices.filter(o => o.confidence_level?.includes('High')).length,
  }

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Family Office Database</div>
          <div className="page-subtitle">{stats.total} offices tracked / {stats.researched} research complete</div>
        </div>
        <div className="flex-gap">
          <button className="btn btn-ghost btn-sm" onClick={exportCSV}>↓ Export CSV</button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowAdd(true)}>+ Add Office</button>
        </div>
      </div>

      <div className="page-body">

        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card"><div className="stat-value">{stats.total}</div><div className="stat-label">Total Offices</div></div>
          <div className="stat-card"><div className="stat-value text-accent">{filtered.length}</div><div className="stat-label">Showing</div></div>
          <div className="stat-card"><div className="stat-value text-amber">{stats.active}</div><div className="stat-label">In Outreach</div></div>
          <div className="stat-card"><div className="stat-value text-green">{stats.clients}</div><div className="stat-label">Clients</div></div>
          <div className="stat-card"><div className="stat-value">{stats.researched}</div><div className="stat-label">Fully Researched</div></div>
        </div>

        {/* Filters */}
        <div className="filter-bar">
          <div className="filter-row">
            <div className="filter-group">
              <div className="filter-label">Keyword Search</div>
              <input className="filter-input wide" placeholder="Company, sector, pitch angle..."
                value={filters.keyword} onChange={e => setFilter('keyword', e.target.value)} />
            </div>
            <div className="filter-group">
              <div className="filter-label">State</div>
              <select className="filter-select" value={filters.state} onChange={e => setFilter('state', e.target.value)}>
                <option value="">All States</option>
                {states.map(s => <option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="filter-group">
              <div className="filter-label">Risk Tolerance</div>
              <select className="filter-select" value={filters.risk} onChange={e => setFilter('risk', e.target.value)}>
                <option value="">All</option>
                <option>Conservative</option>
                <option>Conservative to Moderate</option>
                <option>Moderate</option>
                <option>Moderate to High</option>
                <option>High</option>
              </select>
            </div>
            <div className="filter-group">
              <div className="filter-label">Mission-Based</div>
              <select className="filter-select" value={filters.mission} onChange={e => setFilter('mission', e.target.value)}>
                <option value="">All</option>
                <option value="true">Yes</option>
                <option value="false">No</option>
              </select>
            </div>
            <div className="filter-group">
              <div className="filter-label">Stage Focus</div>
              <select className="filter-select" value={filters.stage} onChange={e => setFilter('stage', e.target.value)}>
                <option value="">All</option>
                <option>Early</option>
                <option>Growth</option>
                <option>Late</option>
                <option>Established</option>
              </select>
            </div>
            <div className="filter-group">
              <div className="filter-label">Philosophy</div>
              <select className="filter-select" value={filters.philosophy} onChange={e => setFilter('philosophy', e.target.value)}>
                <option value="">All</option>
                <option>Stability</option>
                <option>Growth</option>
                <option>Impact</option>
                <option>Purpose</option>
                <option>Legacy</option>
              </select>
            </div>
            <div className="filter-group">
              <div className="filter-label">Status</div>
              <select className="filter-select" value={filters.status} onChange={e => setFilter('status', e.target.value)}>
                <option value="">All</option>
                <option>Prospect</option>
                <option>Contact Made</option>
                <option>In Discussion</option>
                <option>Client</option>
                <option>Passed</option>
              </select>
            </div>
            <div className="filter-group" style={{justifyContent:'flex-end'}}>
              <div className="filter-label">&nbsp;</div>
              <button className="btn btn-ghost btn-sm" onClick={clearFilters}>Clear</button>
            </div>
          </div>
        </div>

        {/* Table */}
        {loading ? (
          <div className="empty-state"><div className="empty-icon">⊙</div>Loading database...</div>
        ) : filtered.length === 0 ? (
          <div className="empty-state"><div className="empty-icon">◌</div>No offices match your filters.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Company</th>
                  <th>Location</th>
                  <th>Contact</th>
                  <th>Check Size</th>
                  <th>Stage</th>
                  <th>Risk</th>
                  <th>Mission</th>
                  <th>Status</th>
                  <th>Fit</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(office => (
                  <tr key={office.id} onClick={() => onOpen(office)}>
                    <td className="primary">{office.company_name}</td>
                    <td>{office.city}, {office.state}</td>
                    <td style={{fontFamily:'var(--mono)', fontSize:11}}>{office.contact_name || '—'}</td>
                    <td style={{fontFamily:'var(--mono)', fontSize:11}}>{office.check_size || 'TBD'}</td>
                    <td style={{fontSize:12}}>{office.stage_preference?.replace(' and ', '/')?.slice(0,20) || 'TBD'}</td>
                    <td><span className={`badge ${RISK_COLORS[office.risk_tolerance] || 'badge-tbd'}`}>{office.risk_tolerance || 'TBD'}</span></td>
                    <td>{missionBadge(office.mission_based)}</td>
                    <td><span className={`badge ${STATUS_COLORS[office.relationship_status] || 'badge-prospect'}`}>{office.relationship_status}</span></td>
                    <td style={{fontSize:12, color:'var(--text3)', maxWidth:120}}>{office.fit_assessment?.split('—')[0]?.trim() || '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAdd && <AddOfficeModal onClose={() => setShowAdd(false)} onSaved={fetchOffices} />}
    </>
  )
}

function AddOfficeModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    company_name:'', city:'', state:'', website:'', contact_name:'', contact_title:'',
    contact_email:'', contact_phone:'', check_size:'TBD', stage_preference:'TBD',
    key_sectors:'TBD', risk_tolerance:'TBD', mission_based:'TBD',
    investment_philosophy:'TBD', pitch_approach:'TBD', relationship_status:'Prospect'
  })
  const [saving, setSaving] = useState(false)

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  async function save() {
    if (!form.company_name) return
    setSaving(true)
    await supabase.from('family_offices').insert([form])
    onSaved(); onClose()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">Add Family Office</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group full">
              <label className="form-label">Company Name *</label>
              <input className="form-input" value={form.company_name} onChange={e => set('company_name', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">City</label>
              <input className="form-input" value={form.city} onChange={e => set('city', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <input className="form-input" value={form.state} onChange={e => set('state', e.target.value)} />
            </div>
            <div className="form-group full">
              <label className="form-label">Website</label>
              <input className="form-input" value={form.website} onChange={e => set('website', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Primary Contact</label>
              <input className="form-input" value={form.contact_name} onChange={e => set('contact_name', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Email</label>
              <input className="form-input" value={form.contact_email} onChange={e => set('contact_email', e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Relationship Status</label>
              <select className="form-select" value={form.relationship_status} onChange={e => set('relationship_status', e.target.value)}>
                <option>Prospect</option><option>Contact Made</option>
                <option>In Discussion</option><option>Client</option><option>Passed</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Risk Tolerance</label>
              <select className="form-select" value={form.risk_tolerance} onChange={e => set('risk_tolerance', e.target.value)}>
                <option>TBD</option><option>Conservative</option><option>Conservative to Moderate</option>
                <option>Moderate</option><option>Moderate to High</option><option>High</option>
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Pitch Approach</label>
              <textarea className="form-textarea" value={form.pitch_approach} onChange={e => set('pitch_approach', e.target.value)} />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={saving || !form.company_name}>
            {saving ? 'Saving...' : 'Add Office'}
          </button>
        </div>
      </div>
    </div>
  )
}
