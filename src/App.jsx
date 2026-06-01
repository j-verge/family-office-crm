import { useState, useEffect, createContext, useContext } from 'react'
import { supabase } from './supabaseClient'
import Login from './Login'
import OfficeList from './OfficeList'
import OfficeDetail from './OfficeDetail'
import TeamManagement from './TeamManagement'

export const AuthContext = createContext(null)
export const useAuth = () => useContext(AuthContext)

export default function App() {
  const [session, setSession]     = useState(null)
  const [profile, setProfile]     = useState(null)
  const [page, setPage]           = useState('database')
  const [selectedOffice, setSelected] = useState(null)
  const [loading, setLoading]     = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session)
      if (session) fetchProfile(session.user.id)
      else setLoading(false)
    })
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session)
      if (session) fetchProfile(session.user.id)
      else { setProfile(null); setLoading(false) }
    })
    return () => subscription.unsubscribe()
  }, [])

  async function fetchProfile(userId) {
    const { data } = await supabase.from('team_profiles').select('*').eq('id', userId).single()
    setProfile(data)
    setLoading(false)
  }

  function openOffice(office) { setSelected(office); setPage('detail') }
  function backToList()       { setSelected(null); setPage('database') }

  if (loading) return (
    <div style={{ display:'flex', alignItems:'center', justifyContent:'center', height:'100vh', fontFamily:'var(--mono)', color:'var(--text3)', fontSize:12 }}>
      LOADING...
    </div>
  )

  if (!session) return <Login />

  const initials = profile?.full_name
    ? profile.full_name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0,2)
    : (session.user.email[0].toUpperCase())

  return (
    <AuthContext.Provider value={{ session, profile, fetchProfile }}>
      <div className="app-shell">

        {/* SIDEBAR */}
        <aside className="sidebar">
          <div className="sidebar-logo">
            <div className="logo-mark">FO <span className="otv-chrome">INTEL</span></div>
            <div className="logo-sub">Fund Prospect CRM</div>
          </div>

          <nav className="sidebar-nav">
            <div className="nav-label">Workspace</div>
            <div className={`nav-item ${page === 'database' || page === 'detail' ? 'active' : ''}`}
              onClick={() => { setPage('database'); setSelected(null) }}>
              <span className="nav-icon">◈</span> Database
            </div>
            {profile?.role === 'admin' && (
              <>
                <div className="nav-label" style={{marginTop:8}}>Admin</div>
                <div className={`nav-item ${page === 'team' ? 'active' : ''}`}
                  onClick={() => setPage('team')}>
                  <span className="nav-icon">◎</span> Team
                </div>
              </>
            )}
          </nav>

          <div className="sidebar-footer">
            <div className="user-pill">
              <div className="user-avatar">{initials}</div>
              <div className="user-info">
                <div className="user-name">{profile?.full_name || 'User'}</div>
                <div className="user-role">{profile?.role || 'member'}</div>
              </div>
            </div>
            <button className="btn-logout" onClick={() => supabase.auth.signOut()}>
              Sign Out
            </button>
          </div>
        </aside>

        {/* MAIN */}
        <main className="main-content">
          {page === 'database' && <OfficeList onOpen={openOffice} />}
          {page === 'detail'   && <OfficeDetail office={selectedOffice} onBack={backToList} />}
          {page === 'team'     && <TeamManagement />}
        </main>

      </div>
    </AuthContext.Provider>
  )
}
