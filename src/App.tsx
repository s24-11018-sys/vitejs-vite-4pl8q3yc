import { useState, useEffect } from "react";

/* ── utils ── */
function uid() { return Math.random().toString(36).slice(2, 9); }
function useLS(key, init) {
  const [val, setVal] = useState(() => {
    try { const s = localStorage.getItem(key); return s ? JSON.parse(s) : init; } catch { return init; }
  });
  useEffect(() => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} }, [key, val]);
  return [val, setVal];
}

const YEARS = [
  { year: 2026, months: [5,6,7,8,9,10,11,12] },
  { year: 2027, months: [1,2,3,4,5,6,7,8,9,10,11,12] },
];
const DAY_KR = ["일","월","화","수","목","금","토"];
const MOODS = ["🌟","😊","😌","😐","😢","😤","🥱","🤒"];
const MOOD_LABELS = ["최고","좋아","평온","그냥","슬퍼","화남","피곤","아픔"];

function getWeeksOfMonth(year, month) {
  const firstDay = new Date(year, month - 1, 1);
  const lastDay = new Date(year, month, 0);
  const startMonday = new Date(firstDay);
  const dow = firstDay.getDay();
  startMonday.setDate(firstDay.getDate() + (dow === 0 ? -6 : 1 - dow));
  const weeks = [];
  let cur = new Date(startMonday);
  while (cur <= lastDay) {
    const monday = new Date(cur);
    const sunday = new Date(cur); sunday.setDate(sunday.getDate() + 6);
    weeks.push({ monday, sunday });
    cur.setDate(cur.getDate() + 7);
  }
  return weeks;
}
function getDaysOfWeek(monday) {
  return Array.from({ length: 7 }, (_, i) => { const d = new Date(monday); d.setDate(d.getDate() + i); return d; });
}
function fmtDate(d) {
  return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}
function fmtShort(d) { return `${d.getMonth()+1}/${d.getDate()}`; }
function fmtWeekLabel(mon, sun) { return `${fmtShort(mon)} – ${fmtShort(sun)}`; }
function isToday(d) { return fmtDate(d) === fmtDate(new Date()); }
function isCurrentMonth(d, month) { return d.getMonth() + 1 === month; }

/* ── GoalList ── */
function GoalList({ goals, onAdd, onToggle, onDelete }) {
  const [input, setInput] = useState("");
  const submit = () => { const t = input.trim(); if (!t) return; onAdd(t); setInput(""); };
  const done = goals.filter(g => g.done).length;
  const pct = goals.length ? Math.round((done / goals.length) * 100) : 0;
  return (
    <div>
      {goals.length > 0 && (
        <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:12 }}>
          <div style={{ flex:1, height:7, background:"var(--green-light)", borderRadius:10, overflow:"hidden" }}>
            <div style={{ height:"100%", width:`${pct}%`, background:"linear-gradient(90deg,var(--green-deep),var(--pink))", borderRadius:10, transition:"width .4s" }} />
          </div>
          <span style={{ fontSize:11, color:"var(--text-soft)", fontWeight:500, whiteSpace:"nowrap" }}>{done}/{goals.length} · {pct}%</span>
        </div>
      )}
      <ul style={{ listStyle:"none", display:"flex", flexDirection:"column", gap:7, marginBottom:10 }}>
        {goals.map(g => (
          <li key={g.id} style={{ display:"flex", alignItems:"center", gap:9, padding:"9px 11px", background:g.done?"white":"var(--green-pale)", borderRadius:11, border:`1.5px solid ${g.done?"var(--pink-light)":"var(--border)"}`, opacity:g.done?.8:1, transition:"all .2s" }}>
            <button onClick={() => onToggle(g.id)} style={{ width:24, height:24, borderRadius:"50%", border:"2px solid var(--green)", background:g.done?"var(--green)":"white", color:"white", fontSize:12, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0, fontWeight:700, transition:"all .2s" }}>{g.done?"✓":""}</button>
            <span style={{ flex:1, fontSize:13, lineHeight:1.4, textDecoration:g.done?"line-through":"none", color:g.done?"var(--text-soft)":"var(--text)" }}>{g.text}</span>
            <button onClick={() => onDelete(g.id)} style={{ background:"none", border:"none", color:"#ccc", fontSize:17, cursor:"pointer", lineHeight:1, padding:"0 2px" }} onMouseEnter={e=>e.target.style.color="var(--pink-deep)"} onMouseLeave={e=>e.target.style.color="#ccc"}>×</button>
          </li>
        ))}
      </ul>
      <div style={{ display:"flex", gap:7 }}>
        <input style={{ flex:1, border:"1.5px solid var(--border)", borderRadius:11, padding:"9px 13px", fontSize:13, color:"var(--text)", outline:"none", background:"var(--green-pale)" }} placeholder="목표 추가 ✏️" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&submit()} />
        <button onClick={submit} style={{ width:40, height:40, borderRadius:11, background:"var(--green)", border:"none", color:"white", fontSize:20, cursor:"pointer", display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }} onMouseEnter={e=>e.currentTarget.style.background="var(--green-deep)"} onMouseLeave={e=>e.currentTarget.style.background="var(--green)"}>+</button>
      </div>
    </div>
  );
}

/* ── DayView ── */
function DayView({ date, allData, setAllData, onBack }) {
  const dKey = fmtDate(date);
  const getData = () => allData.daily?.[dKey] || { goals:[], mood:null, diary:"" };
  const upd = patch => setAllData(prev => ({ ...prev, daily:{ ...prev.daily, [dKey]:{ ...getData(), ...patch } } }));
  const data = getData();
  return (
    <div style={{ animation:"fadeUp .25s ease" }}>
      <button onClick={onBack} style={{ display:"flex", alignItems:"center", gap:6, background:"none", border:"none", color:"var(--green-deep)", fontSize:13, fontWeight:600, cursor:"pointer", marginBottom:14, fontFamily:"'Noto Sans KR',sans-serif" }}>← 주간으로</button>
      <Card>
        <p style={{ fontFamily:"'Gaegu',cursive", fontSize:20, color:"var(--green-deep)", marginBottom:0 }}>
          {date.getMonth()+1}월 {date.getDate()}일 <span style={{ fontSize:15, color:"var(--text-soft)" }}>({DAY_KR[date.getDay()]})</span>
          {isToday(date) && <span style={{ marginLeft:8, fontSize:11, background:"var(--pink-light)", color:"var(--pink-deep)", borderRadius:20, padding:"2px 10px", fontFamily:"'Noto Sans KR',sans-serif", fontWeight:600 }}>오늘</span>}
        </p>
      </Card>
      <Card>
        <STitle pink>💗 오늘의 기분</STitle>
        <div style={{ display:"flex", gap:7, flexWrap:"wrap" }}>
          {MOODS.map((emoji, i) => (
            <button key={i} onClick={() => upd({ mood:data.mood===i?null:i })} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:2, background:data.mood===i?"var(--pink-light)":"var(--green-pale)", border:`2px solid ${data.mood===i?"var(--pink)":"transparent"}`, borderRadius:13, padding:"7px 9px", cursor:"pointer", transition:"all .2s", minWidth:44 }}>
              <span style={{ fontSize:20 }}>{emoji}</span>
              <span style={{ fontSize:9, color:"var(--text-soft)", fontWeight:500 }}>{MOOD_LABELS[i]}</span>
            </button>
          ))}
        </div>
      </Card>
      <Card>
        <STitle>✅ 오늘의 목표</STitle>
        <GoalList goals={data.goals}
          onAdd={t => upd({ goals:[...data.goals,{id:uid(),text:t,done:false}] })}
          onToggle={id => upd({ goals:data.goals.map(g=>g.id===id?{...g,done:!g.done}:g) })}
          onDelete={id => upd({ goals:data.goals.filter(g=>g.id!==id) })} />
      </Card>
      <Card>
        <STitle pink>📝 오늘의 일기</STitle>
        <TA value={data.diary} onChange={e=>upd({diary:e.target.value})} placeholder="오늘 하루는 어땠어? 🍃" rows={5} />
      </Card>
    </div>
  );
}

/* ── WeekView ── */
function WeekView({ monday, month, allData, setAllData, onBack }) {
  const [selectedDay, setSelectedDay] = useState(null);
  const days = getDaysOfWeek(monday);
  const wKey = `${monday.getFullYear()}-W-${fmtDate(monday)}`;
  const getData = () => allData.weekly?.[wKey] || { goals:[], memo:"" };
  const upd = patch => setAllData(prev => ({ ...prev, weekly:{ ...prev.weekly, [wKey]:{ ...getData(), ...patch } } }));
  const wd = getData();

  if (selectedDay) return <DayView date={selectedDay} allData={allData} setAllData={setAllData} onBack={() => setSelectedDay(null)} />;

  return (
    <div style={{ animation:"fadeUp .25s ease" }}>
      <button onClick={onBack} style={{ display:"flex", alignItems:"center", gap:6, background:"none", border:"none", color:"var(--green-deep)", fontSize:13, fontWeight:600, cursor:"pointer", marginBottom:14, fontFamily:"'Noto Sans KR',sans-serif" }}>← 월간으로</button>
      <Card>
        <STitle>🗓️ {fmtWeekLabel(monday, days[6])}</STitle>
        <div style={{ display:"grid", gridTemplateColumns:"repeat(7,1fr)", gap:6 }}>
          {days.map((d, i) => {
            const dKey = fmtDate(d);
            const dd = allData.daily?.[dKey];
            const hasGoals = dd?.goals?.length > 0;
            const donePct = hasGoals ? Math.round((dd.goals.filter(g=>g.done).length/dd.goals.length)*100) : 0;
            const today = isToday(d);
            const inMonth = isCurrentMonth(d, month);
            return (
              <button key={i} onClick={() => setSelectedDay(d)} style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:4, padding:"10px 4px", borderRadius:13, border:`2px solid ${today?"var(--pink)":"var(--border)"}`, background:today?"var(--pink-light)":inMonth?"var(--green-pale)":"#f8f8f8", cursor:"pointer", transition:"all .2s", opacity:inMonth?1:.45 }}>
                <span style={{ fontSize:9, color:"var(--text-soft)", fontWeight:500 }}>{DAY_KR[i]}</span>
                <span style={{ fontSize:15, fontWeight:today?700:400, color:today?"var(--pink-deep)":i===0?"#e55":i===6?"#55c":"var(--text)", fontFamily:"'Gaegu',cursive" }}>{d.getDate()}</span>
                {dd?.mood!=null && <span style={{ fontSize:12 }}>{MOODS[dd.mood]}</span>}
                {hasGoals && <div style={{ width:"80%", height:4, background:"var(--green-light)", borderRadius:4, overflow:"hidden" }}><div style={{ height:"100%", width:`${donePct}%`, background:donePct===100?"var(--green-deep)":"var(--green)", borderRadius:4 }}/></div>}
                {dd?.diary && <span style={{ fontSize:8, color:"var(--pink-deep)" }}>✏️</span>}
              </button>
            );
          })}
        </div>
      </Card>
      <Card>
        <STitle>🌿 주간 목표</STitle>
        <GoalList goals={wd.goals}
          onAdd={t => upd({ goals:[...wd.goals,{id:uid(),text:t,done:false}] })}
          onToggle={id => upd({ goals:wd.goals.map(g=>g.id===id?{...g,done:!g.done}:g) })}
          onDelete={id => upd({ goals:wd.goals.filter(g=>g.id!==id) })} />
      </Card>
      <Card>
        <STitle pink>📒 주간 메모</STitle>
        <TA value={wd.memo||""} onChange={e=>upd({memo:e.target.value})} placeholder="이번 주 느낀 점, 배운 것 🌱" rows={4} />
      </Card>
    </div>
  );
}

/* ── MonthView ── */
function MonthView({ year, month, allData, setAllData }) {
  const [selectedWeek, setSelectedWeek] = useState(null);
  const weeks = getWeeksOfMonth(year, month);
  const mKey = `${year}-${String(month).padStart(2,"0")}`;
  const getData = () => allData.monthly?.[mKey] || { goals:[], memo:"" };
  const upd = patch => setAllData(prev => ({ ...prev, monthly:{ ...prev.monthly, [mKey]:{ ...getData(), ...patch } } }));
  const md = getData();

  if (selectedWeek !== null) return <WeekView monday={weeks[selectedWeek].monday} month={month} allData={allData} setAllData={setAllData} onBack={() => setSelectedWeek(null)} />;

  return (
    <div style={{ animation:"fadeUp .25s ease" }}>
      <Card>
        <STitle>🗓️ 주차 선택</STitle>
        <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
          {weeks.map((w, i) => {
            const days = getDaysOfWeek(w.monday);
            let totalGoals=0, doneGoals=0, diaryDays=0, moodDays=0;
            days.forEach(d => {
              const dd = allData.daily?.[fmtDate(d)];
              if (dd?.goals?.length) { totalGoals+=dd.goals.length; doneGoals+=dd.goals.filter(g=>g.done).length; }
              if (dd?.diary) diaryDays++;
              if (dd?.mood!=null) moodDays++;
            });
            const pct = totalGoals ? Math.round((doneGoals/totalGoals)*100) : null;
            const hasThisWeek = days.some(d => isToday(d));
            return (
              <button key={i} onClick={() => setSelectedWeek(i)} style={{ display:"flex", alignItems:"center", gap:12, padding:"12px 14px", borderRadius:14, border:`1.5px solid ${hasThisWeek?"var(--pink)":"var(--border)"}`, background:hasThisWeek?"var(--pink-light)":"var(--green-pale)", cursor:"pointer", textAlign:"left", transition:"all .2s" }}>
                <div style={{ flex:1 }}>
                  <p style={{ fontSize:13, fontWeight:600, color:hasThisWeek?"var(--pink-deep)":"var(--text)", marginBottom:2 }}>
                    {i+1}주차 {hasThisWeek && <span style={{ fontSize:10, marginLeft:4, background:"var(--pink)", color:"white", borderRadius:10, padding:"1px 7px" }}>이번 주</span>}
                  </p>
                  <p style={{ fontSize:11, color:"var(--text-soft)" }}>{fmtWeekLabel(w.monday, w.sunday)}</p>
                </div>
                <div style={{ display:"flex", alignItems:"center", gap:8 }}>
                  {moodDays>0 && <span style={{ fontSize:11, color:"var(--text-soft)" }}>😊×{moodDays}</span>}
                  {diaryDays>0 && <span style={{ fontSize:11, color:"var(--text-soft)" }}>✏️×{diaryDays}</span>}
                  {pct!==null && (
                    <div style={{ display:"flex", flexDirection:"column", alignItems:"center", gap:2 }}>
                      <div style={{ width:36, height:6, background:"var(--green-light)", borderRadius:6, overflow:"hidden" }}>
                        <div style={{ height:"100%", width:`${pct}%`, background:"var(--green)", borderRadius:6 }}/>
                      </div>
                      <span style={{ fontSize:9, color:"var(--green-deep)", fontWeight:700 }}>{pct}%</span>
                    </div>
                  )}
                  <span style={{ fontSize:16, color:"var(--text-soft)" }}>›</span>
                </div>
              </button>
            );
          })}
        </div>
      </Card>
      <Card>
        <STitle>🌙 월간 목표</STitle>
        <GoalList goals={md.goals}
          onAdd={t => upd({ goals:[...md.goals,{id:uid(),text:t,done:false}] })}
          onToggle={id => upd({ goals:md.goals.map(g=>g.id===id?{...g,done:!g.done}:g) })}
          onDelete={id => upd({ goals:md.goals.filter(g=>g.id!==id) })} />
      </Card>
      <Card>
        <STitle pink>📓 이달의 메모</STitle>
        <TA value={md.memo||""} onChange={e=>upd({memo:e.target.value})} placeholder="이달의 다짐, 하고 싶은 것들 🌸" rows={4} />
      </Card>
    </div>
  );
}

/* ── shared mini components ── */
function Card({ children }) {
  return <div style={{ background:"white", borderRadius:18, padding:16, marginBottom:12, border:"1.5px solid var(--green-light)", boxShadow:"0 2px 10px rgba(100,160,90,.08)" }}>{children}</div>;
}
function STitle({ children, pink }) {
  return <p style={{ fontFamily:"'Gaegu',cursive", fontSize:17, color:pink?"var(--pink-deep)":"var(--green-deep)", marginBottom:12 }}>{children}</p>;
}
function TA({ value, onChange, placeholder, rows }) {
  return <textarea value={value} onChange={onChange} placeholder={placeholder} rows={rows} style={{ width:"100%", border:"1.5px solid var(--border)", borderRadius:13, padding:11, fontSize:13, color:"var(--text)", resize:"vertical", background:"var(--green-pale)", lineHeight:1.7, outline:"none" }} />;
}

/* ── App ── */
export default function App() {
  const now = new Date();
  const todayYear = now.getFullYear();
  const todayMonth = now.getMonth() + 1;

  const [activeYear, setActiveYear] = useState(todayYear);
  const monthsForYear = YEARS.find(y => y.year === activeYear)?.months || [];
  const defaultMonth = monthsForYear.includes(todayMonth) ? todayMonth : monthsForYear[0];
  const [activeMonth, setActiveMonth] = useState(defaultMonth);
  const [allData, setAllData] = useLS("diary-v3", { daily:{}, weekly:{}, monthly:{} });

  // when year changes, reset month to appropriate default
  const handleYearChange = (yr) => {
    setActiveYear(yr);
    const months = YEARS.find(y => y.year === yr)?.months || [];
    const def = months.includes(todayMonth) ? todayMonth : months[0];
    setActiveMonth(def);
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Gaegu:wght@400;700&family=Noto+Sans+KR:wght@300;400;500;700&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0;}
        :root{
          --green:#a8d5a2;--green-light:#d4edcf;--green-pale:#f0f9ee;--green-deep:#6ab26a;
          --pink:#f4a7b9;--pink-light:#fce4ec;--pink-deep:#e87fa0;
          --text:#3d4a3a;--text-soft:#7a8f78;--border:#c8e0c4;
        }
        body{font-family:'Noto Sans KR',sans-serif;background:var(--green-pale);min-height:100vh;color:var(--text);
          background-image:radial-gradient(circle at 10% 20%,rgba(244,167,185,.15) 0%,transparent 50%),radial-gradient(circle at 90% 80%,rgba(168,213,162,.2) 0%,transparent 50%);}
        textarea,input{font-family:'Noto Sans KR',sans-serif;}
        input::placeholder,textarea::placeholder{color:#b0c4ae;}
        input:focus,textarea:focus{border-color:var(--green-deep)!important;outline:none;}
        @keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}
        ::-webkit-scrollbar{width:4px;} ::-webkit-scrollbar-thumb{background:var(--green-light);border-radius:4px;}
        .scroll-hide::-webkit-scrollbar{display:none;}
      `}</style>

      <div style={{ maxWidth:480, margin:"0 auto", minHeight:"100vh", paddingBottom:80 }}>

        {/* HEADER */}
        <div style={{ background:"white", borderBottom:"2px solid var(--green-light)", padding:"16px 16px 0", position:"sticky", top:0, zIndex:100, boxShadow:"0 2px 12px rgba(168,213,162,.2)" }}>

          {/* title + year tabs */}
          <div style={{ display:"flex", justifyContent:"space-between", alignItems:"center", marginBottom:12 }}>
            <p style={{ fontFamily:"'Gaegu',cursive", fontSize:24, color:"var(--green-deep)", lineHeight:1 }}>
              🌿 my diary <span style={{ color:"var(--pink-deep)" }}>♡</span>
            </p>
            <div style={{ display:"flex", gap:6 }}>
              {YEARS.map(({ year }) => {
                const active = activeYear === year;
                return (
                  <button key={year} onClick={() => handleYearChange(year)} style={{ padding:"6px 16px", border:`2px solid ${active?"var(--green-deep)":"var(--border)"}`, borderRadius:20, background:active?"var(--green-deep)":"transparent", fontFamily:"'Noto Sans KR',sans-serif", fontSize:13, fontWeight:700, color:active?"white":"var(--text-soft)", cursor:"pointer", transition:"all .2s", boxShadow:active?"0 2px 8px rgba(106,178,106,.4)":"none" }}>
                    {year}
                  </button>
                );
              })}
            </div>
          </div>

          {/* month tabs */}
          <div className="scroll-hide" style={{ display:"flex", gap:6, overflowX:"auto", paddingBottom:12 }}>
            {monthsForYear.map(m => {
              const active = activeMonth === m;
              const isCurMonth = m === todayMonth && activeYear === todayYear;
              return (
                <button key={m} onClick={() => setActiveMonth(m)} style={{ flexShrink:0, padding:"7px 16px", border:`1.5px solid ${active?"var(--green)":isCurMonth?"var(--pink)":"var(--border)"}`, borderRadius:20, background:active?"var(--green)":isCurMonth?"var(--pink-light)":"transparent", fontSize:13, fontWeight:600, color:active?"white":isCurMonth?"var(--pink-deep)":"var(--text-soft)", cursor:"pointer", transition:"all .2s", boxShadow:active?"0 2px 8px rgba(106,178,106,.3)":"none", fontFamily:"'Noto Sans KR',sans-serif" }}>
                  {m}월
                </button>
              );
            })}
          </div>
        </div>

        {/* CONTENT */}
        <div style={{ padding:16 }}>
          <MonthView key={`${activeYear}-${activeMonth}`} year={activeYear} month={activeMonth} allData={allData} setAllData={setAllData} />
        </div>
      </div>
    </>
  );
}