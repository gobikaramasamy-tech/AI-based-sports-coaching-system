import { useEffect, useMemo, useState } from 'react'
import './App.css'

const defaultUser = 'Maya Chen'
const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000'

function App() {
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark')
  const [isLoggedIn, setIsLoggedIn] = useState(false)
  const [authUser, setAuthUser] = useState(null)
  const [formData, setFormData] = useState({ username: defaultUser, password: 'coach123' })
  const [selectedFile, setSelectedFile] = useState(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [analysis, setAnalysis] = useState(null)
  const [dashboardData, setDashboardData] = useState(null)
  const [statusMessage, setStatusMessage] = useState(
    'Upload a recent training clip to generate your AI coaching snapshot.'
  )

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    localStorage.setItem('theme', theme)
  }, [theme])

  useEffect(() => {
    const savedToken = localStorage.getItem('token')
    const savedUser = localStorage.getItem('user')

    if (savedToken && savedUser) {
      setIsLoggedIn(true)
      setAuthUser(JSON.parse(savedUser))
      void loadDashboard(savedToken)
    }

    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl)
      }
    }
  }, [previewUrl])

  const loadDashboard = async (token) => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/dashboard`, {
        headers: { Authorization: `Bearer ${token}` },
      })

      if (!response.ok) {
        throw new Error('Unable to load dashboard data')
      }

      const data = await response.json()
      setDashboardData(data)
    } catch (error) {
      console.error(error)
    }
  }

  const metrics = useMemo(() => {
    if (dashboardData) {
      return [
        { label: 'Overall', value: `${dashboardData.overallScore || 0}%`, change: '+5%' },
        { label: 'Sessions', value: `${dashboardData.trainingSessions || 0}`, change: '+2' },
        { label: 'Recovery', value: `${dashboardData.recoveryStatus?.sleepHours || 7}h`, change: '+1h' },
      ]
    }

    if (analysis) {
      return [
        { label: 'Posture', value: `${analysis.postureScore}%`, change: '+3%' },
        { label: 'Movement', value: `${analysis.techniqueScore}%`, change: '+5%' },
        { label: 'Recovery', value: `${analysis.recoveryScore}%`, change: '+6%' },
      ]
    }

    return [
      { label: 'Posture', value: '86%', change: '+4%' },
      { label: 'Mobility', value: '91%', change: '+3%' },
      { label: 'Recovery', value: '82%', change: '+7%' },
    ]
  }, [analysis, dashboardData])

  const handleLogin = async (event) => {
    event.preventDefault()

    if (!formData.username.trim()) {
      setStatusMessage('Please enter your athlete name to continue.')
      return
    }

    try {
      const email = `${formData.username.toLowerCase().replace(/\s+/g, '')}@athlete.local`
      const payload = { email, password: formData.password }

      let response = await fetch(`${API_BASE_URL}/api/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      })

      let data = await response.json()
      if (!response.ok) {
        response = await fetch(`${API_BASE_URL}/api/auth/register`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ username: formData.username.trim(), email, password: formData.password }),
        })
        data = await response.json()
      }

      if (!response.ok) {
        throw new Error(data.message || 'Unable to sign in')
      }

      localStorage.setItem('token', data.token)
      localStorage.setItem('user', JSON.stringify(data.user))
      setAuthUser(data.user)
      setIsLoggedIn(true)
      setStatusMessage(`Connected to backend. Welcome, ${data.user.username}.`)
      await loadDashboard(data.token)
    } catch (error) {
      setStatusMessage(error.message)
    }
  }

  const handleFileChange = (event) => {
    const file = event.target.files?.[0]
    if (!file) return

    setSelectedFile(file)
    setAnalysis(null)
    setStatusMessage(`Video ready: ${file.name}`)

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl)
    }

    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleAnalyze = async () => {
    if (!selectedFile) {
      setStatusMessage('Select a video before running pose analysis.')
      return
    }

    const token = localStorage.getItem('token')
    if (!token) {
      setStatusMessage('Please sign in before uploading a video.')
      return
    }

    try {
      const formDataPayload = new FormData()
      formDataPayload.append('video', selectedFile)
      formDataPayload.append('sessionType', 'Training')

      const response = await fetch(`${API_BASE_URL}/api/analysis/analyze`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formDataPayload,
      })

      const data = await response.json()
      if (!response.ok) {
        throw new Error(data.message || 'Analysis failed')
      }

      const backendAnalysis = data.analysis
      const feedback = [
        {
          title: 'AI feedback',
          text: backendAnalysis.aiFeedback,
        },
        {
          title: 'Posture',
          text: `Pose score reached ${backendAnalysis.poseScore}% with a technique score of ${backendAnalysis.techniqueScore}%.`,
        },
        {
          title: 'Recovery',
          text: `Recovery is at ${backendAnalysis.recoveryScore}% and injury risk is ${backendAnalysis.injuryRisk}%.`,
        },
      ]

      setAnalysis({
        ...backendAnalysis,
        feedback,
      })
      setStatusMessage(`Analysis complete for ${selectedFile.name}. Review the coaching insights below.`)
      await loadDashboard(token)
    } catch (error) {
      setStatusMessage(error.message)
    }
  }

  return (
    <div className="app-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">AI sports coaching</p>
          <h1>Train smarter with posture-aware coaching.</h1>
        </div>
        <div className="topbar-actions">
          <button type="button" className="ghost-btn" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? '☀️ Light' : '🌙 Dark'}
          </button>
          {isLoggedIn ? (
            <button
              type="button"
              className="ghost-btn"
              onClick={() => {
                localStorage.removeItem('token')
                localStorage.removeItem('user')
                setIsLoggedIn(false)
                setAuthUser(null)
                setDashboardData(null)
                setStatusMessage('You are signed out. Sign in again to reconnect to the backend.')
              }}
            >
              Logout
            </button>
          ) : null}
        </div>
      </header>

      {!isLoggedIn ? (
        <section className="auth-card">
          <div>
            <p className="eyebrow">Athlete access</p>
            <h2>Log in to your coaching workspace</h2>
            <p className="subtext">Monitor recovery, review video insights, and stay ahead of every session.</p>
          </div>
          <form className="auth-form" onSubmit={handleLogin}>
            <label>
              Athlete name
              <input
                value={formData.username}
                onChange={(event) => setFormData({ ...formData, username: event.target.value })}
                placeholder="e.g. Maya Chen"
              />
            </label>
            <label>
              Password
              <input
                type="password"
                value={formData.password}
                onChange={(event) => setFormData({ ...formData, password: event.target.value })}
                placeholder="coach"
              />
            </label>
            <button type="submit" className="primary-btn">Enter dashboard</button>
            {statusMessage && !isLoggedIn ? <p className="status-text">{statusMessage}</p> : null}
          </form>
        </section>
      ) : (
        <>
          <section className="hero-card">
            <div>
              <p className="eyebrow">Today’s coaching pulse</p>
              <h2>Hi {authUser?.username || formData.username}, your recovery and movement quality are trending up.</h2>
              <p className="subtext">The dashboard blends video analysis, posture tracking, and a recovery plan into one smooth coaching loop.</p>
            </div>
            <div className="hero-stats">
              {metrics.map((item) => (
                <article key={item.label} className="mini-card">
                  <span>{item.label}</span>
                  <strong>{item.value}</strong>
                  <small>{item.change}</small>
                </article>
              ))}
            </div>
          </section>

          <section className="dashboard-grid">
            <article className="panel upload-panel">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">Video intake</p>
                  <h3>Upload a training clip</h3>
                </div>
                <label className="upload-label">
                  <input type="file" accept="video/*" onChange={handleFileChange} />
                  Select video
                </label>
              </div>
              <p className="subtext">Upload a session video to trigger AI posture analysis and coaching feedback.</p>
              {previewUrl ? (
                <video className="preview-player" src={previewUrl} controls playsInline />
              ) : (
                <div className="empty-state">No video selected yet. Drop in a short clip from training, sprint work, or skill rehearsal.</div>
              )}
              <button type="button" className="primary-btn" onClick={handleAnalyze}>
                Run AI analysis
              </button>
              <p className="status-text">{statusMessage}</p>
            </article>

            <article className="panel insights-panel">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">AI insights</p>
                  <h3>Personalized coaching feedback</h3>
                </div>
              </div>
              {analysis ? (
                <>
                  <div className="score-bar">
                    <div>
                      <span>Posture</span>
                      <strong>{analysis.postureScore}%</strong>
                    </div>
                    <div className="bar"><span style={{ width: `${analysis.postureScore}%` }} /></div>
                  </div>
                  <div className="score-bar">
                    <div>
                      <span>Movement</span>
                      <strong>{analysis.movementScore}%</strong>
                    </div>
                    <div className="bar"><span style={{ width: `${analysis.movementScore}%` }} /></div>
                  </div>
                  <div className="score-bar">
                    <div>
                      <span>Recovery</span>
                      <strong>{analysis.recoveryScore}%</strong>
                    </div>
                    <div className="bar"><span style={{ width: `${analysis.recoveryScore}%` }} /></div>
                  </div>
                  <ul className="feedback-list">
                    {analysis.feedback.map((item) => (
                      <li key={item.title}>
                        <h4>{item.title}</h4>
                        <p>{item.text}</p>
                      </li>
                    ))}
                  </ul>
                </>
              ) : (
                <div className="empty-state">Insights will appear here after your first video review.</div>
              )}
            </article>
          </section>

          <section className="bottom-grid">
            <article className="panel">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">Recovery status</p>
                  <h3>Recovery readiness</h3>
                </div>
              </div>
              <div className="recovery-row">
                <div>
                  <strong>82%</strong>
                  <p>Sleep quality</p>
                </div>
                <div>
                  <strong>7.1 L</strong>
                  <p>Hydration</p>
                </div>
                <div>
                  <strong>Low</strong>
                  <p>Fatigue</p>
                </div>
              </div>
            </article>

            <article className="panel">
              <div className="panel-header">
                <div>
                  <p className="eyebrow">Progress</p>
                  <h3>Athlete progress tracker</h3>
                </div>
              </div>
              <div className="progress-list">
                <div>
                  <span>Weekly volume</span>
                  <strong>+12%</strong>
                </div>
                <div>
                  <span>Consistency</span>
                  <strong>94%</strong>
                </div>
                <div>
                  <span>Mobility score</span>
                  <strong>91%</strong>
                </div>
              </div>
            </article>
          </section>
        </>
      )}
    </div>
  )
}

export default App
