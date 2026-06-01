import { useState, useEffect } from 'react'
import { supabase } from './supabaseClient'
import { useAuth } from './App'

export default function TeamManagement() {
  const { profile } = useAuth()
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [showInvite, setShowInvite] = useState(false)

  useEffect(() => { fetchMembers() }, [])

  async function fetchMembers() {
    const { data } = await supabase.from('team_profiles').select('*').order('created_at')
    setMembers(data || [])
    setLoading(false)
  }

  async function changeRole(id, role) {
    await supabase.from('team_profiles').update({ role }).eq('id', id)
    fetchMembers()
  }

  const appUrl = window.location.origin

  return (
    <>
      <div className="page-header">
        <div>
          <div className="page-title">Team <span className="otv-chrome">Management</span></div>
          <div className="page-subtitle">{members.length} member{members.length !== 1 ? 's' : ''} with access</div>
        </div>
        <button className="btn btn-primary btn-sm" onClick={() => setShowInvite(true)}>+ Invite Member</button>
      </div>

      <div className="page-body">

        {/* How to add members */}
        <div style={{background:'rgba(6,182,212,0.06)', border:'1px solid rgba(6,182,212,0.2)', borderRadius:10, padding:'16px 20px', marginBottom:24}}>
          <div style={{fontFamily:'var(--mono)', fontSize:11, color:'var(--accent)', marginBottom:8, letterSpacing:'0.06em'}}>HOW TO ADD TEAM MEMBERS</div>
          <div style={{color:'var(--text2)', fontSize:13, lineHeight:1.6}}>
            Share your app URL with your team member: <span style={{fontFamily:'var(--mono)', color:'var(--text)', background:'var(--surface2)', padding:'2px 8px', borderRadius:4}}>{appUrl}</span>
            <br />They create their own account, then you assign their role below. Admins can manage team members; Members can view and edit all data.
          </div>
        </div>

        {loading ? (
          <div className="empty-state"><div className="empty-icon">⊙</div>Loading team...</div>
        ) : (
          <div style={{background:'var(--surface)', border:'1px solid var(--border)', borderRadius:10, overflow:'hidden'}}>
            <table style={{width:'100%', borderCollapse:'collapse'}}>
              <thead>
                <tr>
                  <th style={{padding:'12px 20px', textAlign:'left', fontFamily:'var(--mono)', fontSize:10, color:'var(--text3)', letterSpacing:'0.1em', textTransform:'uppercase', borderBottom:'1px solid var(--border)'}}>Member</th>
                  <th style={{padding:'12px 20px', textAlign:'left', fontFamily:'var(--mono)', fontSize:10, color:'var(--text3)', letterSpacing:'0.1em', textTransform:'uppercase', borderBottom:'1px solid var(--border)'}}>Email</th>
                  <th style={{padding:'12px 20px', textAlign:'left', fontFamily:'var(--mono)', fontSize:10, color:'var(--text3)', letterSpacing:'0.1em', textTransform:'uppercase', borderBottom:'1px solid var(--border)'}}>Joined</th>
                  <th style={{padding:'12px 20px', textAlign:'left', fontFamily:'var(--mono)', fontSize:10, color:'var(--text3)', letterSpacing:'0.1em', textTransform:'uppercase', borderBottom:'1px solid var(--border)'}}>Role</th>
                </tr>
              </thead>
              <tbody>
                {members.map(m => (
                  <tr key={m.id} style={{borderBottom:'1px solid var(--border)'}}>
                    <td style={{padding:'14px 20px'}}>
                      <div style={{display:'flex', alignItems:'center', gap:10}}>
                        <div style={{width:32, height:32, borderRadius:'50%', background: m.role === 'admin' ? 'var(--primary)' : 'var(--surface3)', display:'flex', alignItems:'center', justifyContent:'center', fontWeight:700, fontSize:12, color:'white', flexShrink:0}}>
                          {(m.full_name || m.email || '?')[0].toUpperCase()}
                        </div>
                        <span style={{fontWeight:600, color:'var(--text)'}}>{m.full_name || '—'}</span>
                        {m.id === profile?.id && <span style={{fontFamily:'var(--mono)', fontSize:10, color:'var(--text3)'}}>(you)</span>}
                      </div>
                    </td>
                    <td style={{padding:'14px 20px', fontFamily:'var(--mono)', fontSize:12, color:'var(--text2)'}}>{m.email}</td>
                    <td style={{padding:'14px 20px', fontFamily:'var(--mono)', fontSize:11, color:'var(--text3)'}}>
                      {new Date(m.created_at).toLocaleDateString('en-US', {month:'short', day:'numeric', year:'numeric'})}
                    </td>
                    <td style={{padding:'14px 20px'}}>
                      {m.id === profile?.id ? (
                        <span className={`badge ${m.role === 'admin' ? 'badge-discussion' : 'badge-prospect'}`}>{m.role}</span>
                      ) : (
                        <select
                          style={{background:'var(--surface2)', border:'1px solid var(--border2)', color:'var(--text)', borderRadius:6, padding:'5px 10px', fontFamily:'var(--sans)', fontSize:12, cursor:'pointer', outline:'none'}}
                          value={m.role}
                          onChange={e => changeRole(m.id, e.target.value)}
                        >
                          <option value="member">member</option>
                          <option value="admin">admin</option>
                        </select>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showInvite && <InviteModal onClose={() => setShowInvite(false)} appUrl={appUrl} />}
    </>
  )
}

function InviteModal({ onClose, appUrl }) {
  const [copied, setCopied] = useState(false)

  function copy() {
    navigator.clipboard.writeText(appUrl)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal" style={{maxWidth:480}}>
        <div className="modal-header">
          <div className="modal-title">Invite a Team Member</div>
          <button className="modal-close" onClick={onClose}>✕</button>
        </div>
        <div className="modal-body">
          <div style={{color:'var(--text2)', fontSize:13, lineHeight:1.7, marginBottom:20}}>
            Send your team member the app URL below. They'll create an account with their email and password. Once they sign up, they'll appear in your team list and you can assign their role.
          </div>
          <div style={{background:'var(--surface2)', border:'1px solid var(--border2)', borderRadius:8, padding:'12px 16px', display:'flex', alignItems:'center', justifyContent:'space-between', gap:12}}>
            <span style={{fontFamily:'var(--mono)', fontSize:12, color:'var(--text)'}}>{appUrl}</span>
            <button className="btn btn-accent btn-sm" onClick={copy}>{copied ? '✓ Copied' : 'Copy'}</button>
          </div>
          <div style={{marginTop:16, color:'var(--text3)', fontSize:12, fontFamily:'var(--mono)'}}>
            Note: Anyone with this URL can create an account. After sign-up, assign admin or member role above.
          </div>
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>Close</button>
        </div>
      </div>
    </div>
  )
}
