import { useEffect, useMemo, useState } from 'react'

const TONES = ["Formal", "Polite", "Friendly", "Assertive", "Apologetic", "Persuasive", "Empathetic", "Concise", "Diplomatic"]

function App() {
  const [emailText, setEmailText] = useState("")
  const [tone, setTone] = useState("Formal")
  const [recipient, setRecipient] = useState("")
  
  const [output, setOutput] = useState("")
  const [isLoading, setIsLoading] =  useState(false)
  const [error, setError] =  useState("")
  
  // Settings & Context
  const [showSettings, setShowSettings] = useState(false)
  const [apiBase, setApiBase] = useState("")
  const [demoMode, setDemoMode] = useState(false)
  const [role, setRole] = useState("")
  const [industry, setIndustry] = useState("")
  const [palette, setPalette] = useState("Dark")
  const [activeTab, setActiveTab] = useState("Rewriter")
  const [showProfile, setShowProfile] = useState(false) 

  // AI Analysis Results
  const [scores, setScores] = useState(null)
  const [intent, setIntent] = useState("")
  const [subjects, setSubjects] = useState([])

  useEffect(() => {
    setApiBase(localStorage.getItem("clearmail_api_base") || "")
    setDemoMode(localStorage.getItem("clearmail_demo_mode") === "true")
    setRole(localStorage.getItem("clearmail_role") || "")
    setIndustry(localStorage.getItem("clearmail_industry") || "")
  }, [])
  
  useEffect(() => {
    localStorage.setItem("clearmail_api_base", apiBase || "")
    localStorage.setItem("clearmail_demo_mode", demoMode ? "true" : "false")
    localStorage.setItem("clearmail_role", role || "")
    localStorage.setItem("clearmail_industry", industry || "")
  }, [apiBase, demoMode, role, industry])

  function getStyles(mode) {
    if (mode === "Dark") {
      return {
        from: "from-[#38BDF8]/20", via: "via-[#A78BFA]/18", to: "to-[#38BDF8]/10",
        ring: "focus:ring-[#38BDF8]",
        ringStrong: "focus:ring-[#38BDF8]",
        button: "from-[#38BDF8] via-[#A78BFA] to-[#38BDF8]",
        container: "text-slate-100 bg-[#0F172A]",
        header: "bg-[#0F172A]/80 border-slate-700",
        label: "text-slate-200",
        input: "border-slate-700 bg-[#1E293B] text-slate-100",
        select: "border-slate-700 bg-[#1E293B] text-slate-100",
        card: "border-slate-700 bg-[#1E293B] text-slate-100",
        helper: "text-slate-400",
        error: "text-red-300 bg-red-900/30 border-red-800",
        nav: {
          bar: "bg-[#0F172A] text-white",
          active: "text-white border-[#38BDF8]",
          inactive: "text-white/80 hover:text-white",
          avatarBg: "bg-[#38BDF8]",
          select: "bg-[#1E293B] text-slate-100 border border-slate-600 focus:outline-none",
          underline: "bg-[#38BDF8]",
        }
      }
    }
    if (mode === "SoftTech") {
      return {
        from: "from-[#FFD6F0]/80", via: "via-[#F1E6FF]/75", to: "to-[#AAFFFF]/80",
        ring: "focus:ring-[#EC4899]",
        ringStrong: "focus:ring-[#8B5CF6]",
        button: "from-[#EC4899] to-[#8B5CF6]",
        container: "text-[#1E293B] bg-gradient-to-br from-[#FDECF9] to-[#DDFBFF]",
        header: "bg-white/85 border-[#E2E8F0]",
        label: "text-[#1E293B]",
        input: "border-[#E2E8F0] bg-white text-[#1E293B]",
        select: "border-[#E2E8F0] bg-white text-[#1E293B]",
        card: "border-[#E2E8F0] bg-white text-[#1E293B]",
        helper: "text-[#94A3B8]",
        error: "text-red-600 bg-red-50 border-red-200",
        nav: {
          bar: "bg-gradient-to-r from-[#EC4899] to-[#8B5CF6] text-white",
          active: "text-white border-[#FFFFFF]",
          inactive: "text-white/90 hover:text-white",
          avatarBg: "bg-white text-[#1E293B]",
          select: "bg-white text-[#1E293B] border border-[#E2E8F0]",
          underline: "bg-white",
        }
      }
    }
    return {
      from: "from-[#66CDAA]/25", via: "via-[#DA70D6]/20", to: "to-[#66CDAA]/15",
      ring: "focus:ring-[#7B68EE]",
      ringStrong: "focus:ring-[#7B68EE]",
      button: "from-[#7B68EE] via-[#DA70D6] to-[#7B68EE]",
      container: "text-[#191970] bg-[#F0FFF0]",
      header: "bg-white/85 border-slate-200",
      label: "text-[#191970]",
      input: "border-slate-300 bg-white text-slate-900",
      select: "border-slate-300 bg-white text-slate-900",
      card: "border-slate-300 bg-white text-slate-900",
      helper: "text-slate-600",
      error: "text-red-700 bg-red-50 border-red-200",
      nav: {
        bar: "bg-[#7B68EE] text-white",
        active: "text-white border-[#66CDAA]",
        inactive: "text-white/90 hover:text-white",
        avatarBg: "bg-[#66CDAA]",
        select: "bg-white text-slate-900 border border-slate-200",
        underline: "bg-[#66CDAA]",
      }
    }
  }
  
  const t = getStyles(palette)

  function saveHistoryRecord(params) {
    try {
      const item = {
        id: `${Date.now()}`,
        createdAt: new Date().toISOString(),
        tone: params.tone,
        input: params.input,
        output: params.output,
        scores: params.scores || null
      }
      const prev = JSON.parse(localStorage.getItem("clearmail_history") || "[]")
      localStorage.setItem("clearmail_history", JSON.stringify([item, ...prev].slice(0, 50)))
      window.dispatchEvent(new Event("clearmail_history_updated"))
    } catch {}
  }

  async function handleRewrite() {
    setIsLoading(true)
    setError("")
    setOutput("")
    setScores(null)
    setIntent("")
    setSubjects([])

    try {
      if (demoMode || !(apiBase || "").trim()) {
        const text = String(emailText || "").trim()
        const rewritten = `[${tone}] ${text}`
        for (let w of rewritten.split(" ")) {
            setOutput(prev => prev + w + " ")
            await new Promise(r => setTimeout(r, 50))
        }
        setScores({ clarity: 10, politeness: 8, persuasiveness: 9, actionability: 7, professionalism: 9 })
        setIntent("mock_intent")
        setSubjects(["Mock Subject 1", "Mock Subject 2"])
        saveHistoryRecord({ tone, input: emailText, output: rewritten, scores: { clarity: 10, politeness: 8, persuasiveness: 9, actionability: 7, professionalism: 9 } })
        setIsLoading(false)
        return
      }

      const base = (apiBase || "").replace(/\/$/, "")
      
      const payload = {
        text: emailText,
        tone: tone,
        recipient_context: recipient,
        user_role: role,
        job_description: industry
      }

      // Parralel Pipeline Request 2: JSON Analysis
      const analysisPromise = fetch(`${base}/api/rewrite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      }).then(res => res.json()).catch(() => null)

      // Request 1: Streaming Process
      const streamRes = await fetch(`${base}/api/stream-rewrite`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      })

      if (!streamRes.ok) {
        throw new Error(`Streaming failed: ${streamRes.status}`)
      }

      const reader = streamRes.body.getReader()
      const decoder = new TextDecoder()
      let done = false
      let fullText = ""
      let partial = ""

      while (!done) {
        const { value, done: readerDone } = await reader.read()
        done = readerDone
        if (value) {
          partial += decoder.decode(value, { stream: true })
          const lines = partial.split('\\n')
          partial = lines.pop()
          for (const line of lines) {
            if (line.startsWith('data: ') && !line.includes('[DONE]')) {
              try {
                const parsed = JSON.parse(line.slice(6))
                let delta = ""
                if (parsed.mock) delta = parsed.mock
                else if (parsed.choices?.[0]?.delta?.content) delta = parsed.choices[0].delta.content
                else if (parsed.candidates?.[0]?.content?.parts?.[0]?.text) delta = parsed.candidates[0].content.parts[0].text
                
                fullText += delta
                setOutput(fullText)
              } catch(e) {}
            }
          }
        }
      }

      // Sync and wait for JSON Analysis if it's not done yet natively
      const analysisData = await analysisPromise
      if (analysisData && !analysisData.error) {
        setScores(analysisData.scores)
        setIntent(analysisData.detected_intent)
        setSubjects(analysisData.subject_lines || [])
        fullText = analysisData.rewritten_email || fullText
        setOutput(fullText) // lock exactly to semantic output
      }

      saveHistoryRecord({ tone, input: emailText, output: fullText, scores: analysisData?.scores })

    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong")
    } finally {
      setIsLoading(false)
    }
  }

  const isDisabled = isLoading || emailText.trim().length === 0

  return (
    <div className={`relative min-h-screen ${t.container}`}>
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
        <div className={`absolute -top-24 -left-24 h-96 w-96 rounded-full bg-gradient-to-br ${t.from} ${t.via} ${t.to} blur-3xl opacity-40`} />
        <div className={`absolute -bottom-24 -right-24 h-[28rem] w-[28rem] rounded-full bg-gradient-to-br ${t.from} ${t.via} ${t.to} blur-3xl opacity-35`} />
      </div>

      <div className={`w-full ${t.nav.bar} px-4 py-2 rounded-b-2xl shadow` }>
        <div className="mx-auto max-w-6xl h-10 flex items-center gap-6">
          <nav className="flex items-center gap-6 text-sm">
            {["Dashboard", "History", "Rewriter"].map(name => (
              <div key={name} className="relative">
                <button onClick={()=>setActiveTab(name)} className={`relative pb-2 ${activeTab===name ? t.nav.active : t.nav.inactive}`}>{name}</button>
                {activeTab===name && (<span className={`absolute left-1/2 -translate-x-1/2 bottom-0 h-0.5 w-12 rounded-full ${t.nav.underline}`}></span>)}
              </div>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-3 relative">
            <select value={palette} onChange={(e)=>setPalette(e.target.value)} className={`px-2 py-1 rounded-md text-xs ${t.nav.select}`}>
               <option value="Honeydew">Honeydew</option>
               <option value="Dark">Dark</option>
               <option value="SoftTech">SoftTech</option>
            </select>
            <button onClick={()=>setShowProfile(v=>!v)} className={`h-8 w-8 rounded-full ${t.nav.avatarBg} grid place-items-center text-slate-800 shadow-sm focus:outline-none`} title="Profile">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" className="h-5 w-5">
                <circle cx="12" cy="8" r="3.2" strokeWidth="1.6" />
                <path d="M4.5 19c1.8-3.2 4.7-5 7.5-5s5.7 1.8 7.5 5" strokeWidth="1.6" />
              </svg>
            </button>
            {showProfile && (
              <div className={`absolute right-0 top-10 w-56 rounded-lg border ${t.card} shadow-xl z-50`}> 
                <div className="p-3 flex items-center gap-3 border-b border-slate-600/30">
                  <div className={`h-8 w-8 rounded-full ${t.nav.avatarBg} grid place-items-center text-slate-900`}>A</div>
                  <div className="text-xs">
                    <div className="font-semibold">{role || "No Role Set"}</div>
                    <div className={`${t.helper}`}>{industry || "No Industry"}</div>
                  </div>
                </div>
                <div className="p-2 text-sm">
                  <button onClick={()=>{ setShowSettings(true); setShowProfile(false) }} className="w-full text-left px-3 py-2 rounded-md hover:brightness-110">Settings</button>
                  <button onClick={()=>{ try { localStorage.removeItem("clearmail_history"); window.dispatchEvent(new Event("clearmail_history_updated")) } catch {}; setShowProfile(false) }} className="w-full text-left px-3 py-2 rounded-md hover:brightness-110">Clear history</button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      <header className={`sticky top-0 z-10 backdrop-blur border-b ${t.header}`}>
        <div className="mx-auto max-w-6xl px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`h-9 w-9 rounded-lg bg-gradient-to-br ${t.button} grid place-items-center shadow-md`}>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="white" className="h-5 w-5">
                <path d="M20 4c-6 0-10 4-10 10v6l4-4c6 0 10-4 10-10" strokeWidth="1.6" />
              </svg>
            </div>
            <h1 className="text-xl font-semibold tracking-tight">MailMind AI</h1>
          </div>
        </div>
      </header>

      {activeTab === "Dashboard" && (
        <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
          <h2 className={`text-lg font-semibold ${t.label}`}>Dashboard</h2>
          <DashboardView styles={t} />
        </main>
      )}

      {activeTab === "History" && (
        <main className="mx-auto max-w-6xl px-4 py-8 space-y-6">
          <h2 className={`text-lg font-semibold ${t.label}`}>History</h2>
          <HistoryView styles={t} />
        </main>
      )}

      {activeTab === "Rewriter" && (
      <main className="mx-auto max-w-6xl px-4 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left pane: Inputs */}
        <section className="space-y-4 lg:col-span-4 flex flex-col">
          <div className="space-y-1">
            <label className={`block text-xs font-semibold uppercase tracking-wider ${t.helper}`}>Original Draft</label>
            <textarea
              value={emailText}
              onChange={(e) => setEmailText(e.target.value)}
              placeholder="Paste or type your draft here..."
              className={`w-full h-48 p-3 text-sm rounded-xl border ${t.input} shadow-inner focus:outline-none focus:ring-2 ${t.ringStrong} resize-none`}
            />
          </div>

          <div className="space-y-1">
            <label className={`block text-xs font-semibold uppercase tracking-wider ${t.helper}`}>Recipient Context (Optional)</label>
            <input
              type="text"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              placeholder="e.g. Hiring Manager, CEO, Angry Customer"
              className={`w-full p-2 text-sm rounded-lg border ${t.input} shadow-sm focus:outline-none focus:ring-2 ${t.ringStrong}`}
            />
          </div>

          <div className="space-y-2 flex-grow">
            <label className={`block text-xs font-semibold uppercase tracking-wider ${t.helper}`}>Select Tone</label>
            <div className="flex flex-wrap gap-2">
              {TONES.map(tOption => (
                <button
                  key={tOption}
                  onClick={() => setTone(tOption)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-full border transition-all ${
                    tone === tOption 
                    ? `bg-gradient-to-r ${t.button} text-white border-transparent shadow` 
                    : `${t.card} hover:brightness-110`
                  }`}
                >
                  {tOption}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={handleRewrite}
            disabled={isDisabled}
            className={`w-full inline-flex justify-center items-center gap-2 px-5 py-3 rounded-xl font-semibold text-white bg-gradient-to-r ${t.button} hover:brightness-110 disabled:opacity-50 disabled:cursor-not-allowed shadow-md`}
          >
            {isLoading ? "Rewriting..." : "Rewrite Email"}
          </button>
          
          {error && <div className={`text-sm rounded-md px-3 py-2 border ${t.error}`}>{error}</div>}
        </section>

        {/* Middle pane: Rewrite Output */}
        <section className="space-y-2 lg:col-span-5 flex flex-col">
          <div className="flex items-center justify-between">
            <label className={`block text-xs font-semibold uppercase tracking-wider ${t.helper}`}>Rewritten Email</label>
            {output && (
              <button
                onClick={() => navigator.clipboard.writeText(output)}
                className={`text-xs font-medium px-2 py-1 rounded bg-gradient-to-r ${t.button} text-white shadow-sm hover:brightness-110`}
              >Copy Text</button>
            )}
          </div>
          <div className={`flex-1 min-h-[300px] p-4 rounded-xl border ${t.card} shadow-inner overflow-auto whitespace-pre-wrap text-sm leading-relaxed backdrop-blur-sm relative`}>
             {!output && !isLoading && <span className="opacity-50 italic">Your intelligence-enhanced rewrite will stream here...</span>}
             {output}
             {isLoading && <span className="ml-1 inline-block w-2 h-4 bg-current animate-pulse opacity-50"></span>}
          </div>
        </section>

        {/* Right pane: Analysis Sidebar */}
        <section className="space-y-4 lg:col-span-3 flex flex-col">
          {scores ? (
            <>
              {/* Intent Badge */}
              <div className={`p-4 rounded-xl border ${t.card} shadow-sm space-y-2`}>
                <label className={`block text-xs font-semibold uppercase tracking-wider ${t.helper}`}>Detected Intent</label>
                <div className="inline-block px-3 py-1 rounded border border-[#38BDF8] bg-opacity-10 text-sm font-semibold tracking-wide">
                  {intent || "General"}
                </div>
              </div>

              {/* Subject Lines */}
              {subjects && subjects.length > 0 && (
                <div className={`p-4 rounded-xl border ${t.card} shadow-sm space-y-3`}>
                  <label className={`block text-xs font-semibold uppercase tracking-wider ${t.helper}`}>Subject Lines</label>
                  <ul className="space-y-2">
                    {subjects.map((sub, i) => (
                      <li key={i} onClick={() => navigator.clipboard.writeText(sub)} className="text-sm p-2 rounded-lg border border-slate-500/30 hover:bg-slate-500/10 cursor-pointer text-xs">
                        {sub}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {/* Scorecard */}
              <div className={`p-4 rounded-xl border ${t.card} shadow-sm space-y-4`}>
                <label className={`block text-xs font-semibold uppercase tracking-wider ${t.helper}`}>AI Quality Scorecard</label>
                {Object.entries(scores).map(([key, maxVal]) => {
                  // Ensure maximum is 10
                  const score = typeof maxVal === 'number' ? Math.min(Math.max(maxVal, 0), 10) : 0
                  const perc = (score / 10) * 100
                  return (
                    <div key={key} className="space-y-1">
                      <div className="flex justify-between text-xs font-medium">
                        <span className="capitalize">{key}</span>
                        <span>{score}/10</span>
                      </div>
                      <div className="w-full h-1.5 rounded-full bg-slate-700/30 overflow-hidden">
                         <div className={`h-full bg-gradient-to-r ${t.button}`} style={{ width: `${perc}%` }}></div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </>
          ) : (
             <div className={`h-full grid place-items-center rounded-xl p-6 border border-dashed border-slate-500/30 text-center`}>
               <span className={`text-sm ${t.helper}`}>Awaiting analysis metrics...</span>
             </div>
          )}
        </section>

      </main>
      )}

      {showSettings && (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/50 p-4" onClick={() => setShowSettings(false)}>
          <div className={`w-full max-w-md rounded-xl border ${t.card} p-6 shadow-2xl`} onClick={(e) => e.stopPropagation()}>
            <h2 className="text-lg font-bold mb-4">Workspace Settings</h2>
            
            <div className="space-y-4 mb-6">
              <div>
                <label className="block text-xs font-semibold uppercase mb-1">API Base URL</label>
                <input value={apiBase} onChange={(e) => setApiBase(e.target.value)} placeholder="http://localhost:5175" className={`w-full px-3 py-2 text-sm rounded border ${t.input}`} />
              </div>
              
              <div>
                <label className="block text-xs font-semibold uppercase mb-1">Your Role / Job Title</label>
                <input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Senior Developer" className={`w-full px-3 py-2 text-sm rounded border ${t.input}`} />
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase mb-1">Your Industry</label>
                <input value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="e.g. Technology" className={`w-full px-3 py-2 text-sm rounded border ${t.input}`} />
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input id="demoMode" type="checkbox" checked={demoMode} onChange={(e) => setDemoMode(e.target.checked)} className="h-4 w-4" />
                <label htmlFor="demoMode" className="text-sm">Enable Demo mode (bypass backend API)</label>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <button className={`px-4 py-2 text-sm rounded border bg-transparent hover:brightness-110`} onClick={() => setShowSettings(false)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function useHistoryData() {
  const [items, setItems] = useState([])
  function load() {
    try { setItems(JSON.parse(localStorage.getItem("clearmail_history") || "[]")) } catch {}
  }
  useEffect(() => {
    load()
    window.addEventListener("clearmail_history_updated", load)
    return () => window.removeEventListener("clearmail_history_updated", load)
  }, [])
  return { items, refresh: load }
}

function DashboardView({ styles }) {
  const { items } = useHistoryData()
  const total = items.length
  const byTone = items.reduce((acc, it) => { acc[it.tone] = (acc[it.tone]||0)+1; return acc }, {})
  const avgDelta = items.length ? Math.round(items.reduce((s,it)=> s + ((it.output?.length||0) - (it.input?.length||0)),0)/items.length) : 0
  const avgScore = items.filter(it => it.scores).length ? (items.filter(i=>i.scores).reduce((s,it) => s + (it.scores?.professionalism||0), 0) / items.filter(i => i.scores).length).toFixed(1) : "—"
  const lastFive = items.slice(0,5)

  return (
    <div className="space-y-6">
      <div className="grid sm:grid-cols-4 gap-4">
        <StatCard title="Total Rewrites" value={total} styles={styles} />
        <StatCard title="Avg Length Change" value={(avgDelta>=0? "+":"") + avgDelta + " chars"} styles={styles} />
        <StatCard title="Top Tone" value={Object.entries(byTone).sort((a,b)=>b[1]-a[1])[0]?.[0] || "—"} styles={styles} />
        <StatCard title="Avg Professionalism" value={avgScore} styles={styles} />
      </div>
      <div className={`rounded-xl border p-4 ${styles.card}`}>
        <h3 className="text-sm font-semibold mb-3">Recent Rewrites</h3>
        {lastFive.length === 0 ? (
          <p className={"text-sm "+styles.helper}>No items yet. Give the Rewriter a try.</p>
        ) : (
          <ul className="space-y-3">
            {lastFive.map(it => (
              <li key={it.id} className="text-sm bg-black/5 p-3 rounded-lg border border-slate-500/10">
                <div className="font-semibold text-xs opacity-70 mb-1">[{it.tone}]</div>
                <div className="opacity-90">{it.output?.slice(0,100)}{it.output?.length>100?"…":""}</div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function HistoryView({ styles }) {
  const { items, refresh } = useHistoryData()
  return (
    <div className={`rounded-xl border p-4 ${styles.card}`}>
      <div className="flex items-center gap-3 mb-4">
        <button onClick={refresh} className={`px-4 py-1.5 text-sm font-medium rounded text-white bg-gradient-to-r ${styles.button}`}>Refresh</button>
        <span className={styles.helper+" text-xs font-semibold uppercase tracking-wider"}>{items.length} records</span>
      </div>
      {items.length===0 ? (
        <p className={"text-sm "+styles.helper}>No history recorded yet.</p>
      ) : (
        <ul className="space-y-6">
          {items.map(it => (
            <li key={it.id} className="space-y-3 border-b border-slate-500/20 pb-6">
              <div className="flex items-center gap-3 text-xs opacity-70">
                <span>{new Date(it.createdAt).toLocaleString()}</span>
                <span>•</span>
                <span className="font-semibold px-2 py-0.5 rounded border border-current">{it.tone}</span>
                {it.scores && <span className="text-emerald-400 font-semibold border border-current px-2 rounded">Clarity +{it.scores.clarity}</span>}
              </div>
              <div className="grid md:grid-cols-2 gap-4">
                <div className={`rounded-lg border p-3 ${styles.card}`}>
                  <div className="text-xs font-bold uppercase tracking-widest opacity-50 mb-2">Original</div>
                  <div className="whitespace-pre-wrap text-sm opacity-90">{it.input}</div>
                </div>
                <div className={`rounded-lg border p-3 ${styles.card}`}>
                  <div className="text-xs font-bold uppercase tracking-widest opacity-50 mb-2">MailMind AI Output</div>
                  <div className="whitespace-pre-wrap text-sm opacity-90">{it.output}</div>
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

function StatCard({ title, value, styles }) {
  return (
    <div className={`rounded-xl border p-4 shadow-sm ${styles.card}`}>
      <div className="text-xs uppercase tracking-wider font-semibold opacity-60 mb-2">{title}</div>
      <div className="text-2xl font-bold">{value}</div>
    </div>
  )
}

export default App
