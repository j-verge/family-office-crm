import { useState, useEffect, useMemo, useRef } from 'react'
import { supabase } from './supabaseClient'

const STATUS_COLORS = {
  'Prospect':'badge-prospect','Contact Made':'badge-contacted',
  'In Discussion':'badge-discussion','Client':'badge-client','Passed':'badge-passed'
}
const TIER_CONFIG = {
  'Tier 1':{ label:'★ Tier 1', cls:'badge-tier1', row:'row-tier1' },
  'Tier 2':{ label:'◆ Tier 2', cls:'badge-tier2', row:'row-tier2' },
  'Tier 3':{ label:'◇ Tier 3', cls:'badge-tier3', row:'' },
  'TBD':   { label:'— TBD',   cls:'badge-tbd',   row:'' },
}
function TierBadge({ tier }) {
  const cfg = TIER_CONFIG[tier] || TIER_CONFIG['TBD']
  return <span className={`badge ${cfg.cls}`}>{cfg.label}</span>
}

// Tag color categories
const TAG_CATEGORY = {
  direct_pe_focus:'strategy', has_own_pe_arm:'strategy', co_investment_focus:'strategy',
  endowment_model:'strategy', middle_market:'strategy',
  impact_only:'values', esg_required:'values', faith_based:'values',
  warm_intro_required:'approach', relationship_first:'approach',
  requires_institutional_pitch:'approach', founder_accessible:'approach',
  not_lp:'alert', post_acquisition:'alert', post_rebrand:'alert',
  coordinate_outreach:'alert', no_contact_info:'alert',
  latam_network:'profile', sports_entertainment:'profile',
  uhnw_focus:'profile', first_gen_wealth:'profile', tech_focus:'profile',
  referral_channel:'partner', distribution_partner:'partner',
}
const TAG_LABELS = {
  direct_pe_focus:'Direct PE Focus', has_own_pe_arm:'Has Own PE Arm',
  co_investment_focus:'Co-Invest Focus', endowment_model:'Endowment Model',
  middle_market:'Middle Market', impact_only:'Impact Only',
  esg_required:'ESG Required', faith_based:'Faith-Based',
  warm_intro_required:'Warm Intro Required', relationship_first:'Relationship First',
  requires_institutional_pitch:'Institutional Pitch', founder_accessible:'Founder Accessible',
  not_lp:'Not LP', post_acquisition:'Post-Acquisition', post_rebrand:'Post-Rebrand',
  coordinate_outreach:'Coordinate Outreach', no_contact_info:'No Contact Info',
  latam_network:'LatAm Network', sports_entertainment:'Sports/Entertainment',
  uhnw_focus:'UHNW Focus', first_gen_wealth:'First-Gen Wealth', tech_focus:'Tech Focus',
  referral_channel:'Referral Channel', distribution_partner:'Distribution Partner',
}
const TAG_GROUPS = [
  { label:'Investment Strategy', keys:['direct_pe_focus','has_own_pe_arm','co_investment_focus','endowment_model','middle_market'] },
  { label:'Values & Mission',    keys:['impact_only','esg_required','faith_based'] },
  { label:'Approach Required',   keys:['warm_intro_required','relationship_first','requires_institutional_pitch','founder_accessible'] },
  { label:'Alerts & Flags',      keys:['not_lp','post_acquisition','post_rebrand','coordinate_outreach','no_contact_info'] },
  { label:'Client Profile',      keys:['latam_network','sports_entertainment','uhnw_focus','first_gen_wealth','tech_focus'] },
  { label:'Partner Type',        keys:['referral_channel','distribution_partner'] },
]
function tagClass(tag) { return `tag-chip tag-${TAG_CATEGORY[tag]||'partner'}` }

function TagChip({ tag, small }) {
  return <span className={tagClass(tag)} style={small ? {fontSize:9,padding:'1px 5px'} : {}}>
    {TAG_LABELS[tag] || tag}
  </span>
}

function missionBadge(val) {
  if (val==='true'||val===true) return <span className="badge badge-yes">Yes</span>
  if (val==='false'||val===false) return <span className="badge badge-no">No</span>
  return <span className="badge badge-tbd">TBD</span>
}

// ── Tag Selector Dropdown ──
function TagSelector({ selected, onChange }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function handle(e) { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handle)
    return () => document.removeEventListener('mousedown', handle)
  }, [])

  function toggle(tag) {
    onChange(selected.includes(tag) ? selected.filter(t=>t!==tag) : [...selected, tag])
  }

  return (
    <div className="tag-selector-wrap" ref={ref}>
      <div className={`tag-selector-btn ${selected.length>0?'active':''}`} onClick={()=>setOpen(o=>!o)}>
        ⬡ Filter by Tag
        {selected.length > 0 && <span className="count-badge">{selected.length}</span>}
        <span style={{marginLeft:'auto',fontSize:10,opacity:0.5}}>{open?'▲':'▼'}</span>
      </div>
      {open && (
        <div className="tag-selector-dropdown">
          {TAG_GROUPS.map(g => (
            <div key={g.label}>
              <div className="tag-group-label">{g.label}</div>
              <div className="tag-options">
                {g.keys.map(tag => (
                  <span key={tag}
                    className={`tag-option ${selected.includes(tag)?'selected':''}`}
                    onClick={()=>toggle(tag)}>
                    <TagChip tag={tag} />
                  </span>
                ))}
              </div>
            </div>
          ))}
          {selected.length > 0 && (
            <div style={{marginTop:12,paddingTop:10,borderTop:'1px solid var(--border)'}}>
              <button className="btn btn-ghost btn-sm" style={{width:'100%'}}
                onClick={()=>onChange([])}>Clear tag filters</button>
            </div>
          )}
        </div>
      )}
    </div>
  )
}

export default function OfficeList({ onOpen }) {
  const [offices, setOffices]   = useState([])
  const [loading, setLoading]   = useState(true)
  const [showAdd, setShowAdd]   = useState(false)
  const [filters, setFilters]   = useState({
    keyword:'', state:'', risk:'', mission:'',
    stage:'', philosophy:'', status:'', tier:'', tags:[]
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
      o.pitch_headline?.toLowerCase().includes(k) ||
      o.contact_name?.toLowerCase().includes(k) ||
      (o.focus_areas||[]).some(f=>f.toLowerCase().includes(k)) ||
      (o.tags||[]).some(t=>t.toLowerCase().includes(k))
    )
    if (filters.state)      out = out.filter(o => o.state === filters.state)
    if (filters.risk)       out = out.filter(o => o.risk_tolerance === filters.risk)
    if (filters.mission)    out = out.filter(o => String(o.mission_based) === filters.mission)
    if (filters.stage)      out = out.filter(o => o.stage_preference?.toLowerCase().includes(filters.stage.toLowerCase()))
    if (filters.philosophy) out = out.filter(o => o.investment_philosophy?.toLowerCase().includes(filters.philosophy.toLowerCase()))
    if (filters.status)     out = out.filter(o => o.relationship_status === filters.status)
    if (filters.tier)       out = out.filter(o => o.priority_tier === filters.tier)
    if (filters.tags.length > 0) out = out.filter(o => filters.tags.some(t => (o.tags||[]).includes(t)))
    return out
  }, [offices, filters])

  const states = [...new Set(offices.map(o=>o.state).filter(Boolean))].sort()
  function setFilter(k,v) { setFilters(f=>({...f,[k]:v})) }
  function clearFilters()  { setFilters({keyword:'',state:'',risk:'',mission:'',stage:'',philosophy:'',status:'',tier:'',tags:[]}) }

  function exportCSV() {
    const headers = ['Company','City','State','Contact','Email','Check Size','Stage','Risk','Mission-Based','Philosophy','Pitch Headline','Tags','Status']
    const rows = filtered.map(o => [
      o.company_name, o.city, o.state, o.contact_name, o.contact_email,
      o.check_size, o.stage_preference, o.risk_tolerance, o.mission_based,
      o.investment_philosophy, o.pitch_headline, (o.tags||[]).join(' | '), o.relationship_status
    ].map(v=>`"${(v||'').toString().replace(/"/g,'""')}"`))
    const csv = [headers.join(','), ...rows.map(r=>r.join(','))].join('\n')
    const blob = new Blob([csv], {type:'text/csv'})
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a'); a.href=url; a.download='family_offices.csv'; a.click()
  }

  const stats = {
    total: offices.length,
    active: offices.filter(o=>['Contact Made','In Discussion'].includes(o.relationship_status)).length,
    clients: offices.filter(o=>o.relationship_status==='Client').length,
    researched: offices.filter(o=>o.confidence_level?.includes('High')).length,
  }

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Family Office <span className="otv-chrome">Database</span></div>
          <div className="page-subtitle">{stats.total} offices tracked · {stats.researched} research complete</div>
        </div>
        <div className="flex-gap">
          <button className="btn btn-ghost btn-sm" onClick={exportCSV}>↓ Export CSV</button>
          <button className="btn btn-primary btn-sm" onClick={()=>setShowAdd(true)}>+ Add Office</button>
        </div>
      </div>

      <div className="page-body">
        {/* Stats */}
        <div className="stats-row">
          <div className="stat-card"><div className="stat-value">{stats.total}</div><div className="stat-label">Total Offices</div></div>
          <div className="stat-card"><div className="stat-value text-accent">{filtered.length}</div><div className="stat-label">Showing</div></div>
          <div className="stat-card"><div className="stat-value text-amber">{stats.active}</div><div className="stat-label">In Outreach</div></div>
          <div className="stat-card"><div className="stat-value text-green">{stats.clients}</div><div className="stat-label">Clients</div></div>
          <div className="stat-card"><div className="stat-value">{stats.researched}</div><div className="stat-label">Researched</div></div>
        </div>

        {/* Filters */}
        <div className="filter-bar">
          <div className="filter-row">
            <div className="filter-group">
              <div className="filter-label">Keyword Search</div>
              <input className="filter-input wide" placeholder="Company, sector, tag, headline..."
                value={filters.keyword} onChange={e=>setFilter('keyword',e.target.value)} />
            </div>
            <div className="filter-group">
              <div className="filter-label">State</div>
              <select className="filter-select" value={filters.state} onChange={e=>setFilter('state',e.target.value)}>
                <option value="">All States</option>
                {states.map(s=><option key={s}>{s}</option>)}
              </select>
            </div>
            <div className="filter-group">
              <div className="filter-label">Risk</div>
              <select className="filter-select" value={filters.risk} onChange={e=>setFilter('risk',e.target.value)}>
                <option value="">All</option>
                <option>Conservative</option><option>Conservative to Moderate</option>
                <option>Moderate</option><option>Moderate to High</option><option>High</option>
              </select>
            </div>
            <div className="filter-group">
              <div className="filter-label">Mission</div>
              <select className="filter-select" value={filters.mission} onChange={e=>setFilter('mission',e.target.value)}>
                <option value="">All</option>
                <option value="true">Yes</option><option value="false">No</option>
              </select>
            </div>
            <div className="filter-group">
              <div className="filter-label">Stage</div>
              <select className="filter-select" value={filters.stage} onChange={e=>setFilter('stage',e.target.value)}>
                <option value="">All</option>
                <option>Early</option><option>Growth</option><option>Late</option><option>Established</option>
              </select>
            </div>
            <div className="filter-group">
              <div className="filter-label">Philosophy</div>
              <select className="filter-select" value={filters.philosophy} onChange={e=>setFilter('philosophy',e.target.value)}>
                <option value="">All</option>
                <option>Stability</option><option>Growth</option><option>Impact</option>
                <option>Purpose</option><option>Legacy</option>
              </select>
            </div>
            <div className="filter-group">
              <div className="filter-label">Status</div>
              <select className="filter-select" value={filters.status} onChange={e=>setFilter('status',e.target.value)}>
                <option value="">All</option>
                <option>Prospect</option><option>Contact Made</option>
                <option>In Discussion</option><option>Client</option><option>Passed</option>
              </select>
            </div>
            <div className="filter-group">
              <div className="filter-label">Priority Tier</div>
              <select className="filter-select" value={filters.tier} onChange={e=>setFilter('tier',e.target.value)}>
                <option value="">All Tiers</option>
                <option>Tier 1</option><option>Tier 2</option><option>Tier 3</option><option>TBD</option>
              </select>
            </div>
            <div className="filter-group" style={{justifyContent:'flex-end'}}>
              <div className="filter-label">&nbsp;</div>
              <button className="btn btn-ghost btn-sm" onClick={clearFilters}>Clear All</button>
            </div>
          </div>

          {/* Tag filter row */}
          <div style={{marginTop:12,paddingTop:12,borderTop:'1px solid var(--border)',display:'flex',alignItems:'flex-start',gap:12,flexWrap:'wrap'}}>
            <TagSelector selected={filters.tags} onChange={tags=>setFilter('tags',tags)} />
            {filters.tags.length > 0 && (
              <div className="active-tags-row">
                <span className="active-tags-label">ACTIVE:</span>
                {filters.tags.map(tag => (
                  <span key={tag} className={tagClass(tag)} style={{cursor:'pointer',fontSize:10,padding:'2px 6px'}}
                    onClick={()=>setFilter('tags',filters.tags.filter(t=>t!==tag))}>
                    {TAG_LABELS[tag]||tag} ✕
                  </span>
                ))}
              </div>
            )}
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
                  <th>Tags</th>
                  <th>Check Size</th>
                  <th>Risk</th>
                  <th>Mission</th>
                  <th>Tier</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map(office => (
                  <tr key={office.id} onClick={()=>onOpen(office)}
                    className={TIER_CONFIG[office.priority_tier]?.row||''}>
                    <td>
                      <div style={{fontWeight:600,color:office.priority_tier==='Tier 1'?'#f87171':'var(--text)'}}>
                        {office.company_name}
                      </div>
                      {office.pitch_headline && (
                        <div style={{fontSize:11,color:'var(--text3)',marginTop:2,maxWidth:300,
                          overflow:'hidden',textOverflow:'ellipsis',whiteSpace:'nowrap'}}>
                          {office.pitch_headline}
                        </div>
                      )}
                    </td>
                    <td style={{fontSize:12}}>{office.city}, {office.state}</td>
                    <td>
                      <div className="tag-row-inline">
                        {(office.tags||[]).slice(0,3).map(tag=>(
                          <TagChip key={tag} tag={tag} small />
                        ))}
                        {(office.tags||[]).length > 3 && (
                          <span style={{fontSize:10,color:'var(--text3)',fontFamily:'var(--mono)'}}>
                            +{office.tags.length-3}
                          </span>
                        )}
                      </div>
                    </td>
                    <td style={{fontFamily:'var(--mono)',fontSize:11}}>{office.check_size||'TBD'}</td>
                    <td style={{fontSize:12}}>{office.risk_tolerance||'TBD'}</td>
                    <td>{missionBadge(office.mission_based)}</td>
                    <td><TierBadge tier={office.priority_tier||'TBD'} /></td>
                    <td>
                      <span className={`badge ${STATUS_COLORS[office.relationship_status]||'badge-prospect'}`}>
                        {office.relationship_status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showAdd && <AddOfficeModal onClose={()=>setShowAdd(false)} onSaved={fetchOffices} />}
    </>
  )
}

function AddOfficeModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    company_name:'',city:'',state:'',website:'',contact_name:'',contact_title:'',
    contact_email:'',contact_phone:'',check_size:'TBD',stage_preference:'TBD',
    key_sectors:'TBD',risk_tolerance:'TBD',mission_based:'TBD',
    investment_philosophy:'TBD',pitch_approach:'TBD',relationship_status:'Prospect',
    pitch_headline:'',tags:[]
  })
  const [saving, setSaving] = useState(false)
  function set(k,v) { setForm(f=>({...f,[k]:v})) }

  async function save() {
    if (!form.company_name) return
    setSaving(true)
    await supabase.from('family_offices').insert([form])
    onSaved(); onClose()
  }

  return (
    <div className="modal-overlay" onClick={e=>e.target===e.currentTarget&&onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">Add Family Office</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group full">
              <label className="form-label">Company Name *</label>
              <input className="form-input" value={form.company_name} onChange={e=>set('company_name',e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">City</label>
              <input className="form-input" value={form.city} onChange={e=>set('city',e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">State</label>
              <input className="form-input" value={form.state} onChange={e=>set('state',e.target.value)} />
            </div>
            <div className="form-group full">
              <label className="form-label">Website</label>
              <input className="form-input" value={form.website} onChange={e=>set('website',e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Name</label>
              <input className="form-input" value={form.contact_name} onChange={e=>set('contact_name',e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Contact Email</label>
              <input className="form-input" value={form.contact_email} onChange={e=>set('contact_email',e.target.value)} />
            </div>
            <div className="form-group full">
              <label className="form-label">Pitch Headline</label>
              <input className="form-input" placeholder="One sentence that captures the key insight for this prospect..."
                value={form.pitch_headline} onChange={e=>set('pitch_headline',e.target.value)} />
            </div>
            <div className="form-group">
              <label className="form-label">Relationship Status</label>
              <select className="form-select" value={form.relationship_status} onChange={e=>set('relationship_status',e.target.value)}>
                <option>Prospect</option><option>Contact Made</option>
                <option>In Discussion</option><option>Client</option><option>Passed</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Risk Tolerance</label>
              <select className="form-select" value={form.risk_tolerance} onChange={e=>set('risk_tolerance',e.target.value)}>
                <option>TBD</option><option>Conservative</option><option>Conservative to Moderate</option>
                <option>Moderate</option><option>Moderate to High</option><option>High</option>
              </select>
            </div>
            <div className="form-group full">
              <label className="form-label">Pitch Approach</label>
              <textarea className="form-textarea" value={form.pitch_approach} onChange={e=>set('pitch_approach',e.target.value)} />
            </div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={saving||!form.company_name}>
            {saving?'Saving...':'Add Office'}
          </button>
        </div>
      </div>
    </div>
  )
}
