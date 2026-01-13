import React, { useState, useEffect, useMemo } from 'react';

// ==========================================
// CSS STABILISATOR
// ==========================================
const GlobalStyles = () => (
  <style>{`
    html, body, #root { 
      height: 100vh !important; 
      width: 100vw !important;
      margin: 0; 
      padding: 0; 
      background-color: #0f172a; 
      overflow: hidden;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .app-container {
      width: 100%;
      height: 100%;
      max-width: 430px;
      background: #ffffff;
      position: relative;
      overflow: hidden;
      display: flex;
      flex-direction: column;
      margin: 0 auto;
    }
    @media (min-width: 640px) {
      .app-container {
        height: 92vh;
        border-radius: 3rem;
        border: 12px solid #1e293b;
        box-shadow: 0 50px 100px -20px rgba(0,0,0,0.5);
      }
    }
    .no-scrollbar::-webkit-scrollbar { display: none; }
    
    @keyframes slideUp { from { transform: translateY(100%); } to { transform: translateY(0); } }
    .anim-up { animation: slideUp 0.3s ease-out forwards; }
    
    .btn-pulse {
      animation: shadow-pulse 2s infinite;
    }
    @keyframes shadow-pulse {
      0% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0.4); }
      70% { box-shadow: 0 0 0 10px rgba(34, 197, 94, 0); }
      100% { box-shadow: 0 0 0 0 rgba(34, 197, 94, 0); }
    }
  `}</style>
);

// ==========================================
// ICONS
// ==========================================
const IconBase = ({ size = 24, children, color = "currentColor", fill = "none" }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill} stroke={color} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    {children}
  </svg>
);

const Icons = {
  Pull: (p) => <IconBase {...p}><circle cx="12" cy="12" r="10"/><path d="m16 12-4-4-4 4"/><path d="M12 16V8"/></IconBase>,
  Push: (p) => <IconBase {...p}><path d="M13 2 3 14h9l-1 8 10-12h-9l1-8z"/></IconBase>,
  Play: (p) => <IconBase {...p} fill="currentColor"><polygon points="5 3 19 12 5 21 5 3"/></IconBase>,
  Done: (p) => <IconBase {...p}><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"/><polyline points="22 4 12 14.01 9 11.01"/></IconBase>,
  Lock: (p) => <IconBase {...p}><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></IconBase>,
  Trophy: (p) => <IconBase {...p} color="#eab308"><path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"/><path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"/><path d="M4 22h16"/><path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22"/><path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22"/><path d="M18 2H6v7a6 6 0 0 0 12 0V2Z"/></IconBase>,
  Cal: (p) => <IconBase {...p}><rect x="3" y="4" width="18" height="18" rx="2" ry="2"/><line x1="16" y1="2" x2="16" y2="6"/><line x1="8" y1="2" x2="8" y2="6"/><line x1="3" y1="10" x2="21" y2="10"/></IconBase>,
  Trash: (p) => <IconBase {...p}><path d="M3 6h18"/><path d="M19 6v14c0 1-1 2-2 2H7c-1 0-2-1-2-2V6"/></IconBase>,
  X: (p) => <IconBase {...p}><path d="M18 6 6 18M6 6l12 12"/></IconBase>,
  Back: (p) => <IconBase {...p}><path d="m15 18-6-6 6-6"/></IconBase>,
  Next: (p) => <IconBase {...p}><path d="m9 18 6-6-6-6"/></IconBase>,
  Info: (p) => <IconBase {...p}><circle cx="12" cy="12" r="10"/><path d="M12 16v-4"/><path d="M12 8h.01"/></IconBase>,
  Heart: (p) => <IconBase {...p} color="#ef4444" fill="#ef4444"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/></IconBase>,
  Activity: (p) => <IconBase {...p}><path d="M22 12h-4l-3 9L9 3l-3 9H2"/></IconBase>,
  Flame: (p) => <IconBase {...p} color="#f97316"><path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/></IconBase>
};

// ==========================================
// PULL UP TAB
// ==========================================
const PullUpTab = () => {
  const [active, setActive] = useState(null);
  const [resetting, setResetting] = useState(false);
  const [state, setState] = useState(() => JSON.parse(localStorage.getItem('pu-final-v1')) || { current: 1, streak: 0, last: null, history: [] });

  useEffect(() => localStorage.setItem('pu-final-v1', JSON.stringify(state)), [state]);

  const WorkoutOverlay = ({ levelData, onComplete, onCancel }) => {
    const [step, setStep] = useState(0);
    const [rest, setRest] = useState(false);
    const [timer, setTimer] = useState(60);
    const [done, setDone] = useState(false);

    useEffect(() => {
      let t;
      if (rest && timer > 0) t = setInterval(() => setTimer(v => v - 1), 1000);
      else if (timer === 0) { setRest(false); setTimer(60); if (step < levelData.exercises.length - 1) setStep(s => s + 1); }
      return () => clearInterval(t);
    }, [rest, timer, step]);

    if (done) return <div className="absolute inset-0 z-[200] bg-blue-600 flex flex-col items-center justify-center text-white p-6 rounded-[2.5rem]"><h2 className="text-5xl font-black italic tracking-tighter">FERTIG!</h2></div>;

    const ex = levelData.exercises[step];
    return (
      <div className="absolute inset-0 z-[150] bg-slate-900 text-white flex flex-col">
        <div className="p-4 bg-slate-800 flex justify-between items-center"><button onClick={onCancel} className="text-xs font-bold text-slate-400">EXIT</button><span className="font-black italic">LEVEL {levelData.id}</span><div className="w-8"></div></div>
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center overflow-y-auto no-scrollbar">
          {rest ? <div className="animate-pulse"><p className="text-slate-500 font-bold uppercase text-xs mb-2">Pause</p><h2 className="text-9xl font-black text-blue-500 tabular-nums">{timer}</h2></div> : 
          <div className="w-full"><p className="text-blue-500 font-black uppercase text-xs mb-2 tracking-widest">Satz {step + 1}</p><h2 className="text-3xl font-black mb-4 uppercase italic leading-tight">{ex.name}</h2><div className="text-[100px] font-black leading-none mb-10 tabular-nums">{ex.reps}</div>{ex.desc && <div className="bg-blue-900/30 p-4 rounded-2xl text-slate-300 text-sm text-left flex gap-3"><Icons.Info size={20} className="shrink-0 text-blue-400" />{ex.desc}</div>}</div>}
        </div>
        <div className="p-6 pb-12"><button onClick={rest ? () => {setRest(false); setTimer(60); if (step < levelData.exercises.length - 1) setStep(s => s + 1);} : () => step < levelData.exercises.length - 1 ? (setRest(true), setTimer(60)) : (setDone(true), setTimeout(onComplete, 2000))} className="w-full bg-blue-600 py-5 rounded-2xl text-xl font-black shadow-xl">{rest ? "PAUSE ÜBERSPRINGEN" : (step === levelData.exercises.length - 1 ? "FINISH" : "SATZ ERLEDIGT")}</button></div>
      </div>
    );
  };

  function getLevelData(id) {
    const staticL = PULLUP_PLAN.find(l => l.id === id);
    if (staticL) return staticL;
    const f = Math.floor((id - 8) / 3);
    return { id, title: `Level ${id}`, exercises: [{ name: "Pull-ups", reps: `${2 + Math.floor(f/2)} Wdh.`, desc: "Konzentriere dich auf die Rückenmuskulatur." }, { name: "Negative", reps: `3 x ${5 + f} Wdh.`, desc: "Lass dich langsam und kontrolliert ab." }] };
  }

  return (
    <div className="h-full flex flex-col bg-slate-50 relative">
      <div className="bg-slate-900 text-white p-6 pb-8 rounded-b-[3rem] shadow-xl shrink-0">
        <div className="flex justify-between items-center mb-6">
          <div className="font-black italic text-xl flex items-center gap-2"><Icons.Pull size={24} color="#3b82f6" /> HERO-PULL</div>
          <div className="bg-white/10 px-3 py-1 rounded-xl text-xs font-black flex items-center gap-2 uppercase">
            <Icons.Trophy size={14} /> {state.streak} TAGE
          </div>
        </div>
        <div onClick={() => setActive(getLevelData(state.current))} className="bg-blue-600 p-5 rounded-[2rem] shadow-xl cursor-pointer active:scale-[0.98] transition-all">
          <div className="flex justify-between items-start mb-2">
             <div className="text-blue-200 text-[10px] font-black uppercase tracking-widest">Bereit für</div>
             <div className="bg-white/20 p-2 rounded-full"><Icons.Play size={20} /></div>
          </div>
          <h2 className="text-3xl font-black text-white italic tracking-tighter leading-none">LEVEL {state.current}</h2>
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-5 pt-6 no-scrollbar pb-32">
        <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4 px-1">Deine Progression</h4>
        {[...Array(state.current + 3)].map((_, i) => {
          const l = i + 1; const isL = l > state.current; const isDone = state.history.includes(l); const isC = l === state.current;
          return <div key={l} onClick={() => !isL && setActive(getLevelData(l))} className={`flex items-center gap-4 p-4 rounded-2xl border mb-3 transition-all ${isC ? 'bg-slate-900 text-white shadow-xl scale-[1.02] border-slate-800' : 'bg-white border-slate-100'} ${isL ? 'opacity-30 grayscale pointer-events-none' : 'cursor-pointer active:bg-slate-50'}`}><div className={`w-10 h-10 rounded-xl flex items-center justify-center font-black ${isDone ? 'bg-green-100 text-green-600' : isC ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-400'}`}>{isDone ? <Icons.Done size={20} /> : isL ? <Icons.Lock size={18} /> : l}</div><div className="flex-1 font-bold text-sm">Level {l}</div>{!isL && <Icons.Next size={16} color={isC ? "#475569" : "#cbd5e1"} />}</div>;
        })}
        <button onClick={() => { if(resetting) { setState({current:1, streak:0, last:null, history:[]}); setResetting(false); } else { setResetting(true); setTimeout(()=>setResetting(false), 3000); } }} className="w-full mt-10 p-4 text-[9px] font-black uppercase text-slate-300 italic tracking-widest">{resetting ? "KLICKEN ZUM BESTÄTIGEN" : "FORTSCHRITT LÖSCHEN"}</button>
      </div>
      {active && <WorkoutOverlay levelData={active} onCancel={() => setActive(null)} onComplete={() => { const today = new Date().toDateString(); setState(prev => ({ current: active.id === prev.current ? prev.current + 1 : prev.current, streak: prev.last === today ? prev.streak : prev.streak + 1, last: today, history: [...new Set([...prev.history, active.id])] })); setActive(null); }} />}
    </div>
  );
};

// ==========================================
// PUSH UP TAB (RADIKAL KOMPAKT & FIX SNELBUTTONS)
// ==========================================
const PushUpTab = () => {
  const [day, setDay] = useState(() => Number(localStorage.getItem('push-day-v12')) || 1);
  const [sets, setSets] = useState(() => JSON.parse(localStorage.getItem('push-sets-v12')) || []);
  const [hist, setHist] = useState(() => JSON.parse(localStorage.getItem('push-hist-v12')) || {});
  const [input, setInput] = useState("");
  const [calOpen, setCalOpen] = useState(false);

  useEffect(() => {
    localStorage.setItem('push-day-v12', day);
    localStorage.setItem('push-sets-v12', JSON.stringify(sets));
    localStorage.setItem('push-hist-v12', JSON.stringify(hist));
  }, [day, sets, hist]);

  const totalCurrent = sets.reduce((a, b) => a + b, 0);
  const reached = totalCurrent >= day;
  const lifetime = useMemo(() => Object.values(hist).reduce((sum, e) => sum + (e.total || 0), 0) + totalCurrent, [hist, totalCurrent]);
  const streak = useMemo(() => { let c = 0; let d = day - 1; while(d > 0 && hist[d]) { c++; d--; } return c; }, [hist, day]);

  // Funktion für Schnell-Buttons (Functional Update für Verlässlichkeit)
  const quickAdd = (n) => {
    setSets(prev => [...prev, n]);
  };

  return (
    <div className="h-full flex flex-col bg-slate-50 relative overflow-hidden">
      <div className="bg-slate-900 text-white p-5 pb-6 rounded-b-[2.5rem] shadow-xl shrink-0 z-20">
        <div className="flex justify-between items-center mb-4 px-1">
          <div className="font-black italic text-xl flex items-center gap-2 tracking-tighter"><Icons.Push size={24} color="#22c55e" /> PUSH-365</div>
          <div className="flex gap-2">
            <button onClick={() => setCalOpen(true)} className="p-2 bg-white/10 rounded-xl"><Icons.Cal size={18} /></button>
            <div className="bg-white/10 px-3 py-1 rounded-xl text-[10px] font-black flex items-center gap-2 tracking-tighter uppercase"><Icons.Flame size={14} /> {streak}</div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 p-4 rounded-[2rem] shadow-inner relative overflow-hidden">
           <div className="flex justify-between items-center mb-3">
              <button onClick={() => setDay(v => Math.max(1, v-1))} className="p-1.5 active:scale-75"><Icons.Back size={18} /></button>
              <div className="text-center">
                 <p className="text-[9px] text-slate-500 font-black uppercase tracking-widest mb-0.5">Tag {day} Ziel</p>
                 <h2 className="text-5xl font-black tabular-nums italic leading-none">{day}</h2>
              </div>
              <button onClick={() => setDay(v => v + 1)} className="p-1.5 active:scale-75"><Icons.Next size={18} /></button>
           </div>
           
           <div className="flex justify-between text-[8px] font-black uppercase text-slate-500 mb-1.5 px-1 tracking-widest">
              <span>Fortschritt</span>
              <span className={reached ? "text-green-400" : ""}>{totalCurrent} / {day}</span>
           </div>
           <div className="h-1.5 w-full bg-white/10 rounded-full overflow-hidden">
              <div className="h-full bg-green-500 transition-all duration-700" style={{ width: `${Math.min(100, (totalCurrent/day)*100)}%` }} />
           </div>
        </div>
      </div>

      <div className="flex-1 p-5 pt-6 flex flex-col overflow-y-auto no-scrollbar pb-40">
        {reached && (
          <button 
            onClick={() => { setHist({...hist, [day]: {total: totalCurrent}}); setDay(day+1); setSets([]); }} 
            className="w-full mb-6 py-5 rounded-[2rem] bg-green-600 text-white font-black text-xl shadow-xl active:scale-95 transition-all anim-up btn-pulse"
          >
            TAG ABSCHLIESSEN
          </button>
        )}

        <div className="flex gap-2 mb-6">
           <div className="flex-1 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm text-center">
              <p className="text-[8px] font-black text-slate-400 uppercase">Lifetime</p>
              <h4 className="text-lg font-black text-slate-900 tabular-nums">{lifetime}</h4>
           </div>
           <div className="flex-1 bg-white p-3 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-center gap-2">
              <Icons.Activity size={14} color="#3b82f6" />
              <p className="text-[9px] font-bold text-slate-600 uppercase tracking-tighter leading-tight text-center">Starke<br/>Haltung</p>
           </div>
        </div>

        {/* INPUT BAR - ULTRA KOMPAKT & FIX BUTTONS */}
        <div className="bg-slate-900 p-3 rounded-[1.8rem] shadow-xl mb-6 shrink-0 border border-white/5">
          <div className="flex gap-2 mb-2.5">
            <input 
                type="number" 
                inputMode="numeric" 
                value={input} 
                onChange={e => setInput(e.target.value)} 
                placeholder="0" 
                className="flex-1 bg-white/5 border border-white/10 rounded-xl p-2 font-black text-white text-lg outline-none focus:border-green-500 transition-all placeholder:text-slate-600" 
            />
            <button 
                onClick={() => { if(parseInt(input)>0) { setSets(prev => [...prev, parseInt(input)]); setInput(""); } }} 
                className="bg-green-600 text-white px-5 rounded-xl font-black text-xs uppercase"
            >
                ADD
            </button>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            {[5, 10, 25, 50].map(n => (
              <button 
                key={n} 
                onClick={() => quickAdd(n)} 
                className="bg-white/10 py-1.5 rounded-lg font-black text-[10px] text-white active:bg-green-500 transition-colors"
              >
                +{n}
              </button>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2 mb-8">
          {sets.map((s, i) => (
            <div key={i} onClick={() => setSets(sets.filter((_, j) => i !== j))} className="bg-white border border-slate-200 px-3 py-1.5 rounded-xl flex items-center gap-2 font-black shadow-sm active:bg-red-50 transition-all cursor-pointer">
              <span className="text-xs">{s}</span> <Icons.Trash size={12} color="#ef4444" />
            </div>
          ))}
        </div>

        <div className="mt-auto bg-slate-100 rounded-2xl p-4 border border-slate-200 flex items-center gap-3">
           <Icons.Heart size={20} color="#ef4444" />
           <p className="text-[10px] text-slate-500 leading-tight"><b>Disziplin:</b> Jeder Satz bringt dich näher an dein Ziel. Bleib dran!</p>
        </div>
      </div>

      {calOpen && (
        <div className="absolute inset-0 z-[180] bg-white flex flex-col anim-up">
           <div className="p-6 flex justify-between items-center bg-slate-50 border-b shrink-0">
             <h2 className="text-2xl font-black italic tracking-tighter text-slate-900 uppercase">Verlauf</h2>
             <button onClick={()=>setCalOpen(false)} className="p-2 bg-slate-200 rounded-full active:scale-90"><Icons.X size={20}/></button>
           </div>
           <div className="flex-1 overflow-y-auto p-6 scrollbar-hide pb-32">
             <div className="grid grid-cols-5 gap-3">
               {[...Array(day + 30)].map((_, i) => {
                 const d = i + 1; const done = hist[d];
                 return <button key={d} onClick={() => { setDay(d); setCalOpen(false); }} className={`aspect-square rounded-2xl border-2 font-black text-sm transition-all ${day === d ? 'border-slate-900 bg-slate-900 text-white shadow-xl' : done ? 'border-green-100 bg-green-50 text-green-600' : 'border-slate-50 bg-slate-100 text-slate-400'}`}>{d}</button>;
               })}
             </div>
           </div>
        </div>
      )}
    </div>
  );
};

const PULLUP_PLAN = [
  { id: 1, title: "Der Anfang", exercises: [{ name: "Negative Klimmzüge", reps: "5 Wdh.", desc: "Nutz einen Stuhl. Lass dich 5 Sek. langsam ab." }, { name: "Oben Halten", reps: "10 Sek.", desc: "Kinn über Stange halten." }] },
  { id: 2, title: "Kraftaufbau", exercises: [{ name: "Negative Klimmzüge", reps: "6 Wdh.", desc: "Volle Bewegungsamplitude nutzen." }, { name: "Australian Pullups", reps: "10 Wdh.", desc: "Füße am Boden, Brust zur Stange ziehen." }] },
  { id: 3, title: "Erster Klimmzug", exercises: [{ name: "Max Pull-up", reps: "1 Wdh.", desc: "Zieh explosiv aus dem Rücken nach oben." }, { name: "Negative", reps: "5 Wdh.", desc: "Treibstoff für mehr Wiederholungen." }] }
];

// ==========================================
// MAIN APP COMPONENT
// ==========================================
export default function App() {
  const [tab, setTab] = useState('pull');
  useEffect(() => {
    if (!document.getElementById('tw-cdn')) {
      const s = document.createElement('script'); s.id = 'tw-cdn'; s.src = "https://cdn.tailwindcss.com"; document.head.appendChild(s);
    }
  }, []);

  return (
    <div style={{ width: '100vw', height: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <GlobalStyles />
      <div className="app-container shadow-2xl">
        <div className="flex-1 relative overflow-hidden">{tab === 'pull' ? <PullUpTab /> : <PushUpTab />}</div>
        <div className="absolute bottom-8 left-0 right-0 px-8 z-[100] pointer-events-none flex justify-center">
          <div className="bg-white/95 backdrop-blur-xl border border-slate-200/60 rounded-[2.5rem] p-1.5 shadow-[0_40px_80px_-15px_rgba(0,0,0,0.4)] pointer-events-auto flex items-center justify-around gap-1 w-full max-w-[280px]">
            <button onClick={() => setTab('pull')} className={`flex-1 flex flex-col items-center py-4 rounded-[2.2rem] transition-all gap-1.5 ${tab === 'pull' ? 'bg-blue-600 text-white shadow-lg scale-105' : 'text-slate-400 hover:bg-slate-50'}`}>
              <Icons.Pull size={22} color={tab === 'pull' ? "white" : "currentColor"} />
              <span className="text-[9px] font-black uppercase tracking-widest leading-none">Hero Pull</span>
            </button>
            <button onClick={() => setTab('push')} className={`flex-1 flex flex-col items-center py-4 rounded-[2.2rem] transition-all gap-1.5 ${tab === 'push' ? 'bg-green-600 text-white shadow-lg scale-105' : 'text-slate-400 hover:bg-slate-50'}`}>
              <Icons.Push size={22} color={tab === 'push' ? "white" : "currentColor"} />
              <span className="text-[9px] font-black uppercase tracking-widest leading-none">Hero Push</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}