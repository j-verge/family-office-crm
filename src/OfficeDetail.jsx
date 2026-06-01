import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import { useAuth } from './App'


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
function TagChip({ tag }) {
  const cat = TAG_CATEGORY[tag] || 'partner'
  return <span className={`tag-chip tag-${cat}`}>{TAG_LABELS[tag]||tag}</span>
}

const METHODS = ['Email','Phone','LinkedIn','Meeting','Event','Intro/Referral','Other']

function StatusBadge({ status }) {
  const map = { 'Prospect':'badge-prospect','Contact Made':'badge-contacted','In Discussion':'badge-discussion','Client':'badge-client','Passed':'badge-passed' }
  return <span className={`badge ${map[status] || 'badge-prospect'}`}>{status}</span>
}

export default function OfficeDetail({ office: initialOffice, onBack }) {
  const { profile } = useAuth()
  const [office, setOffice]   = useState(initialOffice)
  const [logs, setLogs]       = useState([])
  const [tab, setTab]         = useState('overview')
  const [editing, setEditing] = useState(false)
  const [logging, setLogging] = useState(false)

  useEffect(() => { fetchLogs() }, [office.id])

  async function fetchLogs() {
    const { data } = await supabase.from('outreach_logs')
      .select('*').eq('family_office_id', office.id).order('contact_date', { ascending: false })
    setLogs(data || [])
  }

  async function refreshOffice() {
    const { data } = await supabase.from('family_offices').select('*').eq('id', office.id).single()
    if (data) setOffice(data)
  }

  const focusAreas = Array.isArray(office.focus_areas) ? office.focus_areas : []

  return (
    <>
      <div className="page-header">
        <div>
          <button className="back-btn" onClick={onBack}>← Back to Database</button>
          <div className="page-title">{office.company_name}</div>
          <div className="page-subtitle" style={{display:'flex', gap:8, alignItems:'center', marginTop:6}}>
            <span>{office.city}, {office.state}</span>
            {office.website && office.website !== 'N/A' && (
              <a href={office.website} target="_blank" rel="noreferrer"
                style={{color:'var(--accent)', fontFamily:'var(--mono)', fontSize:11, textDecoration:'none'}}>
                ↗ {office.website.replace(/https?:\/\//, '')}
              </a>
            )}
          </div>
        </div>
        <div className="flex-gap">
          <StatusBadge status={office.relationship_status} />
          <button className="btn btn-ghost btn-sm" onClick={() => setEditing(true)}>Edit</button>
          <button className="btn btn-accent btn-sm" onClick={() => setLogging(true)}>+ Log Outreach</button>
        </div>
      </div>

      <div className="page-body">
        <div className="tabs">
          <div className={`tab ${tab==='overview'?'active':''}`} onClick={() => setTab('overview')}>
            Overview
          </div>
          <div className={`tab ${tab==='crm'?'active':''}`} onClick={() => setTab('crm')}>
            Outreach Log <span className="count-badge">{logs.length}</span>
          </div>
        </div>

        {tab === 'overview' && (
          <>
          {/* Pitch Headline */}
          {office.pitch_headline && (
            <div className="headline-card">
              <div className="headline-label">⚡ Pitch Intelligence</div>
              <div className="headline-text">"{office.pitch_headline}"</div>
            </div>
          )}

          {/* Tags */}
          {(office.tags||[]).length > 0 && (
            <div style={{marginBottom:20}}>
              <div className="tag-row">
                {(office.tags||[]).map(tag => <TagChip key={tag} tag={tag} />)}
              </div>
            </div>
          )}

          <div className="detail-grid">

            {/* Contact */}
            <div className="detail-card">
              <div className="detail-card-title">Contact Info</div>
              <div className="field-row"><span className="field-key">Name</span><span className="field-val">{office.contact_name || '—'}</span></div>
              <div className="field-row"><span className="field-key">Title</span><span className="field-val">{office.contact_title || '—'}</span></div>
              <div className="field-row"><span className="field-key">Email</span>
                <span className="field-val">
                  {office.contact_email && !office.contact_email.startsWith('Contact') ?
                    <a href={`mailto:${office.contact_email}`} style={{color:'var(--accent)'}}>{office.contact_email}</a> :
                    office.contact_email || '—'}
                </span>
              </div>
              <div className="field-row"><span className="field-key">Phone</span><span className="field-val">{office.contact_phone || '—'}</span></div>
            </div>

            {/* Investment Profile */}
            <div className="detail-card">
              <div className="detail-card-title">Investment Profile</div>
              <div className="field-row"><span className="field-key">Check Size</span><span className="field-val">{office.check_size || 'TBD'}</span></div>
              <div className="field-row"><span className="field-key">Stage</span><span className="field-val">{office.stage_preference || 'TBD'}</span></div>
              <div className="field-row"><span className="field-key">Risk</span><span className="field-val">{office.risk_tolerance || 'TBD'}</span></div>
              <div className="field-row"><span className="field-key">Mission-Based</span>
                <span className="field-val">{office.mission_based === 'true' ? '✓ Yes' : office.mission_based === 'false' ? '✗ No' : 'TBD'}</span>
              </div>
              <div className="field-row"><span className="field-key">AUM (est.)</span><span className="field-val">{office.aum_estimate || 'TBD'}</span></div>
              <div className="field-row"><span className="field-key">Philosophy</span><span className="field-val">{office.investment_philosophy || 'TBD'}</span></div>
            </div>

            {/* Focus Areas */}
            {focusAreas.length > 0 && (
              <div className="detail-card">
                <div className="detail-card-title">Focus Areas</div>
                <div>{focusAreas.map((f, i) => <span key={i} className="tag">{f}</span>)}</div>
                {office.key_sectors && office.key_sectors !== 'TBD' && (
                  <div style={{marginTop:12}}>
                    <div style={{fontFamily:'var(--mono)', fontSize:10, color:'var(--text3)', marginBottom:6}}>KEY SECTORS</div>
                    <div style={{color:'var(--text2)', fontSize:13}}>{office.key_sectors}</div>
                  </div>
                )}
              </div>
            )}

            {/* Pitch Strategy */}
            <div className="detail-card">
              <div className="detail-card-title">Pitch Strategy</div>
              {office.key_messaging && office.key_messaging !== 'TBD' && (
                <div className="field-row" style={{flexDirection:'column', alignItems:'flex-start', gap:4, marginBottom:14}}>
                  <span className="field-key">Key Messaging</span>
                  <span className="field-val full">{office.key_messaging}</span>
                </div>
              )}
              {office.pitch_approach && office.pitch_approach !== 'TBD' && (
                <div className="field-row" style={{flexDirection:'column', alignItems:'flex-start', gap:4, marginBottom:14}}>
                  <span className="field-key">Approach</span>
                  <span className="field-val full">{office.pitch_approach}</span>
                </div>
              )}
              {office.fit_assessment && office.fit_assessment !== 'TBD' && (
                <div className="field-row" style={{flexDirection:'column', alignItems:'flex-start', gap:4}}>
                  <span className="field-key">Fit Assessment</span>
                  <span className="field-val full" style={{color:'var(--green)'}}>{office.fit_assessment}</span>
                </div>
              )}
            </div>

            {/* Research */}
            <div className="detail-card">
              <div className="detail-card-title">Research</div>
              <div className="field-row"><span className="field-key">Confidence</span><span className="field-val">{office.confidence_level || '—'}</span></div>
              {office.research_notes && (
                <div style={{marginTop:8, color:'var(--text2)', fontSize:12}}>{office.research_notes}</div>
              )}
            </div>


            {/* Strategic Notes */}
            {office.strategic_notes && (
              <div className="detail-card" style={{borderColor:'rgba(239,68,68,0.25)', gridColumn:'1 / -1'}}>
                <div className="detail-card-title" style={{color:'#f87171'}}>
                  {office.priority_tier === 'Tier 1' ? '★ Tier 1 — Strategic Intelligence' :
                   office.priority_tier === 'Tier 2' ? '◆ Tier 2 — Strategic Intelligence' :
                   'Strategic Intelligence'}
                </div>
                <div style={{color:'var(--text)', fontSize:13, lineHeight:1.8}}>{office.strategic_notes}</div>
              </div>
            )}

            {/* Internal Notes */}
            <div className="detail-card">
              <div className="detail-card-title">Internal Notes</div>
              <InternalNotes office={office} onSaved={refreshOffice} />
            </div>

          </div>
          </>
        )}

        {tab === 'crm' && (
          <div>
            <div style={{display:'flex', justifyContent:'flex-end', marginBottom:16}}>
              <button className="btn btn-accent btn-sm" onClick={() => setLogging(true)}>+ Log Outreach</button>
            </div>
            {logs.length === 0 ? (
              <div className="empty-state">
                <div className="empty-icon">◌</div>
                No outreach logged yet.
              </div>
            ) : (
              logs.map(log => (
                <div key={log.id} className="log-entry">
                  <div className="log-meta">
                    <span className="log-date">{new Date(log.contact_date).toLocaleDateString('en-US', {month:'short',day:'numeric',year:'numeric'})}</span>
                    <span className="log-method">{log.method}</span>
                    <span className="log-user">{log.user_name}</span>
                    {log.contact_person && <span style={{fontSize:12, color:'var(--text2)'}}>with {log.contact_person}</span>}
                  </div>
                  {log.summary && <div className="log-field"><div className="log-field-label">Summary</div><div className="log-field-val">{log.summary}</div></div>}
                  {log.outcome && <div className="log-field"><div className="log-field-label">Outcome</div><div className="log-field-val">{log.outcome}</div></div>}
                  {log.next_steps && <div className="log-field"><div className="log-field-label">Next Steps</div><div className="log-field-val" style={{color:'var(--accent)'}}>{log.next_steps}</div></div>}
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {editing && <EditOfficeModal office={office} onClose={() => setEditing(false)} onSaved={() => { refreshOffice(); setEditing(false) }} />}
      {logging && <LogOutreachModal officeId={office.id} userName={profile?.full_name} onClose={() => setLogging(false)} onSaved={() => { fetchLogs(); setLogging(false) }} />}
    </>
  )
}

/* ---------- INTERNAL NOTES ---------- */
function InternalNotes({ office, onSaved }) {
  const [notes, setNotes] = useState(office.internal_notes || '')
  const [saved, setSaved] = useState(true)

  async function save() {
    await supabase.from('family_offices').update({ internal_notes: notes, last_updated: new Date().toISOString() }).eq('id', office.id)
    setSaved(true); onSaved()
  }

  return (
    <div>
      <textarea className="form-textarea" style={{minHeight:100, width:'100%'}}
        value={notes} onChange={e => { setNotes(e.target.value); setSaved(false) }}
        placeholder="Add notes, context, or action items for your team..." />
      {!saved && (
        <button className="btn btn-accent btn-sm" style={{marginTop:8}} onClick={save}>Save Notes</button>
      )}
    </div>
  )
}

/* ---------- EDIT OFFICE MODAL ---------- */
function EditOfficeModal({ office, onClose, onSaved }) {
  const [form, setForm] = useState({ ...office })
  const [saving, setSaving] = useState(false)

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  async function save() {
    setSaving(true)
    const { id, created_at, ...rest } = form
    await supabase.from('family_offices').update({ ...rest, last_updated: new Date().toISOString() }).eq('id', id)
    onSaved()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{maxWidth:720}}>
        <div className="modal-header">
          <div className="modal-title">Edit — {office.company_name}</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group full"><label className="form-label">Company Name</label>
              <input className="form-input" value={form.company_name || ''} onChange={e => set('company_name', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">City</label>
              <input className="form-input" value={form.city || ''} onChange={e => set('city', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">State</label>
              <input className="form-input" value={form.state || ''} onChange={e => set('state', e.target.value)} /></div>
            <div className="form-group full"><label className="form-label">Website</label>
              <input className="form-input" value={form.website || ''} onChange={e => set('website', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Contact Name</label>
              <input className="form-input" value={form.contact_name || ''} onChange={e => set('contact_name', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Contact Email</label>
              <input className="form-input" value={form.contact_email || ''} onChange={e => set('contact_email', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Check Size</label>
              <input className="form-input" value={form.check_size || ''} onChange={e => set('check_size', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Stage Preference</label>
              <input className="form-input" value={form.stage_preference || ''} onChange={e => set('stage_preference', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Risk Tolerance</label>
              <select className="form-select" value={form.risk_tolerance || 'TBD'} onChange={e => set('risk_tolerance', e.target.value)}>
                <option>TBD</option><option>Conservative</option><option>Conservative to Moderate</option>
                <option>Moderate</option><option>Moderate to High</option><option>High</option>
              </select></div>
            <div className="form-group"><label className="form-label">Mission-Based</label>
              <select className="form-select" value={form.mission_based || 'TBD'} onChange={e => set('mission_based', e.target.value)}>
                <option>TBD</option><option value="true">Yes</option><option value="false">No</option>
              </select></div>
            <div className="form-group"><label className="form-label">AUM Estimate</label>
              <input className="form-input" value={form.aum_estimate || ''} onChange={e => set('aum_estimate', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Relationship Status</label>
              <select className="form-select" value={form.relationship_status || 'Prospect'} onChange={e => set('relationship_status', e.target.value)}>
                <option>Prospect</option><option>Contact Made</option>
                <option>In Discussion</option><option>Client</option><option>Passed</option>
              </select></div>
            <div className="form-group full"><label className="form-label">Investment Philosophy</label>
              <input className="form-input" value={form.investment_philosophy || ''} onChange={e => set('investment_philosophy', e.target.value)} /></div>
            <div className="form-group full"><label className="form-label">Key Messaging</label>
              <textarea className="form-textarea" value={form.key_messaging || ''} onChange={e => set('key_messaging', e.target.value)} /></div>
            <div className="form-group full"><label className="form-label">Pitch Approach</label>
              <textarea className="form-textarea" value={form.pitch_approach || ''} onChange={e => set('pitch_approach', e.target.value)} /></div>
            <div className="form-group full"><label className="form-label">Fit Assessment</label>
              <textarea className="form-textarea" value={form.fit_assessment || ''} onChange={e => set('fit_assessment', e.target.value)} /></div>
            <div className="form-group full"><label className="form-label">Research Notes</label>
              <textarea className="form-textarea" value={form.research_notes || ''} onChange={e => set('research_notes', e.target.value)} /></div>
            <div className="form-group full"><label className="form-label">Pitch Headline</label>
              <input className="form-input" placeholder="One sentence — the key insight for this prospect"
                value={form.pitch_headline||''} onChange={e=>set('pitch_headline',e.target.value)} /></div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>{saving ? 'Saving...' : 'Save Changes'}</button>
        </div>
      </div>
    </div>
  )
}

/* ---------- LOG OUTREACH MODAL ---------- */
function LogOutreachModal({ officeId, userName, onClose, onSaved }) {
  const { session } = useAuth()
  const [form, setForm] = useState({
    contact_date: new Date().toISOString().split('T')[0],
    method: 'Email', contact_person: '', summary: '', outcome: '', next_steps: ''
  })
  const [saving, setSaving] = useState(false)

  function set(k, v) { setForm(f => ({ ...f, [k]: v })) }

  async function save() {
    if (!form.summary) return
    setSaving(true)
    await supabase.from('outreach_logs').insert([{
      family_office_id: officeId,
      user_id: session.user.id,
      user_name: userName || session.user.email,
      ...form,
      contact_date: new Date(form.contact_date).toISOString()
    }])
    onSaved()
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <div className="modal-title">Log Outreach</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div className="form-grid">
            <div className="form-group"><label className="form-label">Date</label>
              <input className="form-input" type="date" value={form.contact_date} onChange={e => set('contact_date', e.target.value)} /></div>
            <div className="form-group"><label className="form-label">Method</label>
              <select className="form-select" value={form.method} onChange={e => set('method', e.target.value)}>
                {METHODS.map(m => <option key={m}>{m}</option>)}
              </select></div>
            <div className="form-group full"><label className="form-label">Contact Person (at their firm)</label>
              <input className="form-input" value={form.contact_person} onChange={e => set('contact_person', e.target.value)} placeholder="Who you spoke with..." /></div>
            <div className="form-group full"><label className="form-label">Summary *</label>
              <textarea className="form-textarea" value={form.summary} onChange={e => set('summary', e.target.value)} placeholder="What happened? What did you say / send?" /></div>
            <div className="form-group full"><label className="form-label">Outcome</label>
              <textarea className="form-textarea" style={{minHeight:60}} value={form.outcome} onChange={e => set('outcome', e.target.value)} placeholder="What was the result? Interested / no response / meeting scheduled..." /></div>
            <div className="form-group full"><label className="form-label">Next Steps</label>
              <textarea className="form-textarea" style={{minHeight:60}} value={form.next_steps} onChange={e => set('next_steps', e.target.value)} placeholder="What's the follow-up action?" /></div>
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={save} disabled={saving || !form.summary}>{saving ? 'Saving...' : 'Log It'}</button>
        </div>
      </div>
    </div>
  )
}
