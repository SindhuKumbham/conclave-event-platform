import { useState, useEffect, useMemo, useCallback } from "react";
import {
  Users, Megaphone, Gavel, Trophy, CheckCircle2, Circle,
  Send, BarChart3, Radio, UserPlus, ChevronRight,
  AlertTriangle, Info, Calendar, TrendingUp, Zap
} from "lucide-react";

const initialParticipants = [
  { id: "p1", name: "You (Aisha Khan)", skills: ["React", "UI/UX"], role: "Frontend", team: "t1", checkedIn: true },
  { id: "p2", name: "Marcus Lee", skills: ["Node.js", "Cloud"], role: "Backend", team: "t1", checkedIn: true },
  { id: "p3", name: "Priya Nair", skills: ["Python", "ML/AI"], role: "ML Engineer", team: "t2", checkedIn: true },
  { id: "p4", name: "Diego Torres", skills: ["Figma", "UI/UX"], role: "Designer", team: "t2", checkedIn: false },
  { id: "p5", name: "Wei Zhang", skills: ["Solidity", "Node.js"], role: "Blockchain", team: "t3", checkedIn: true },
  { id: "p6", name: "Fatima Yusuf", skills: ["Data Viz", "Python"], role: "Data Analyst", team: "t3", checkedIn: false },
  { id: "p7", name: "Noah Bergström", skills: ["Mobile", "React"], role: "Mobile Dev", team: null, checkedIn: true },
  { id: "p8", name: "Lena Fischer", skills: ["ML/AI", "Cloud"], role: "ML Engineer", team: null, checkedIn: false },
];

const initialTeams = [
  { id: "t1", name: "ByteForce", project: "AI-powered accessibility scanner", lookingFor: ["Python"] },
  { id: "t2", name: "Nocturne", project: "Offline-first disaster relief app", lookingFor: ["Node.js", "Cloud"] },
  { id: "t3", name: "QuantumLeap", project: "On-chain carbon credit tracker", lookingFor: ["Data Viz"] },
];

const judges = [
  { id: "j1", name: "Dr. Amara Chen" },
  { id: "j2", name: "Raj Patel" },
  { id: "j3", name: "Sofia Nowak" },
];

const rubric = [
  { key: "innovation", label: "Innovation" },
  { key: "technical", label: "Technical execution" },
  { key: "impact", label: "Impact" },
  { key: "presentation", label: "Presentation" },
];

const initialAnnouncements = [
  { id: "a1", title: "Wifi credentials updated", body: "Network: HACKNET-2026 / Password: buildit26", severity: "info", time: Date.now() - 1000 * 60 * 42 },
  { id: "a2", title: "Lunch is now served", body: "Head to Hall B, second floor.", severity: "info", time: Date.now() - 1000 * 60 * 20 },
  { id: "a3", title: "Submission deadline moved up", body: "All projects now due 6:00 PM, not 7:00 PM.", severity: "alert", time: Date.now() - 1000 * 60 * 5 },
];

const cleanName = (n) => n.replace("You (", "").replace(")", "");
const initials = (n) => cleanName(n).split(" ").map((w) => w[0]).slice(0, 2).join("").toUpperCase();

function timeAgo(ts) {
  const s = Math.max(1, Math.floor((Date.now() - ts) / 1000));
  if (s < 60) return `${s}s ago`;
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  return `${Math.floor(m / 60)}h ago`;
}

const ACCENT = {
  checkin: { text: "text-teal-300", bg: "bg-teal-500/15", border: "border-teal-400/40", dot: "bg-teal-400", solid: "bg-teal-500" },
  team: { text: "text-indigo-300", bg: "bg-indigo-500/15", border: "border-indigo-400/40", dot: "bg-indigo-400", solid: "bg-indigo-500" },
  announce: { text: "text-amber-300", bg: "bg-amber-500/15", border: "border-amber-400/40", dot: "bg-amber-400", solid: "bg-amber-500" },
  judge: { text: "text-violet-300", bg: "bg-violet-500/15", border: "border-violet-400/40", dot: "bg-violet-400", solid: "bg-violet-500" },
  board: { text: "text-emerald-300", bg: "bg-emerald-500/15", border: "border-emerald-400/40", dot: "bg-emerald-400", solid: "bg-emerald-500" },
};

export default function EventDashboard() {
  const [role, setRole] = useState("participant");
  const [participants, setParticipants] = useState(initialParticipants);
  const [teams] = useState(initialTeams);
  const [announcements, setAnnouncements] = useState(initialAnnouncements);
  const [scores, setScores] = useState({});
  const [feed, setFeed] = useState([
    { id: "f0", label: "Doors opened, check-in live", accent: "checkin", time: Date.now() - 1000 * 60 * 90 },
  ]);
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    const t = setInterval(() => setClock(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  const pushFeed = useCallback((label, accent) => {
    setFeed((f) => [{ id: `${Date.now()}-${Math.random()}`, label, accent, time: Date.now() }, ...f].slice(0, 30));
  }, []);

  const toggleCheckIn = useCallback((id) => {
    setParticipants((ps) => {
      const person = ps.find((p) => p.id === id);
      pushFeed(`${cleanName(person.name)} ${person.checkedIn ? "checked out" : "checked in"}`, "checkin");
      return ps.map((p) => (p.id === id ? { ...p, checkedIn: !p.checkedIn } : p));
    });
  }, [pushFeed]);

  const postAnnouncement = useCallback((title, body, severity) => {
    setAnnouncements((list) => [{ id: `a-${Date.now()}`, title, body, severity, time: Date.now() }, ...list]);
    pushFeed(`Announcement: ${title}`, "announce");
  }, [pushFeed]);

  const joinTeam = useCallback((personId, teamId) => {
    setParticipants((ps) => {
      const team = teams.find((t) => t.id === teamId);
      const person = ps.find((p) => p.id === personId);
      pushFeed(`${cleanName(person.name)} joined ${team.name}`, "team");
      return ps.map((p) => (p.id === personId ? { ...p, team: teamId } : p));
    });
  }, [teams, pushFeed]);

  const submitScore = useCallback((teamId, judgeId, values, feedback) => {
    setScores((s) => ({ ...s, [teamId]: { ...(s[teamId] || {}), [judgeId]: { ...values, feedback, submittedAt: Date.now() } } }));
    const team = teams.find((t) => t.id === teamId);
    const judge = judges.find((j) => j.id === judgeId);
    pushFeed(`${judge.name} scored ${team.name}`, "judge");
  }, [teams, pushFeed]);

  const leaderboard = useMemo(() => {
    return teams
      .map((team) => {
        const entries = Object.values(scores[team.id] || {});
        const totals = entries.map((e) => rubric.reduce((sum, r) => sum + (e[r.key] || 0), 0));
        const avg = totals.length ? totals.reduce((a, b) => a + b, 0) / totals.length : 0;
        return { ...team, avg: Math.round(avg * 10) / 10, judged: entries.length, members: participants.filter((p) => p.team === team.id) };
      })
      .sort((a, b) => b.avg - a.avg);
  }, [teams, scores, participants]);

  const checkedInCount = participants.filter((p) => p.checkedIn).length;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-950 via-[#0d1224] to-slate-950 text-slate-100 font-sans">
      <div className="max-w-5xl mx-auto px-4 py-6">
        <Header clock={clock} checkedInCount={checkedInCount} total={participants.length} feed={feed} />
        <RoleTabs role={role} setRole={setRole} />

        {role === "participant" && (
          <ParticipantView participants={participants} teams={teams} announcements={announcements} toggleCheckIn={toggleCheckIn} joinTeam={joinTeam} />
        )}
        {role === "judge" && (
          <JudgeView teams={teams} participants={participants} scores={scores} submitScore={submitScore} />
        )}
        {role === "organizer" && (
          <OrganizerView participants={participants} teams={teams} announcements={announcements} postAnnouncement={postAnnouncement} toggleCheckIn={toggleCheckIn} leaderboard={leaderboard} />
        )}
      </div>
    </div>
  );
}

function Header({ clock, checkedInCount, total, feed }) {
  return (
    <div className="mb-6">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2.5">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-fuchsia-500 via-violet-500 to-indigo-500 flex items-center justify-center shadow-lg shadow-violet-500/30">
            <Zap size={18} className="text-white" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight bg-gradient-to-r from-white to-slate-300 bg-clip-text text-transparent">Conclave</h1>
            <span className="text-[11px] text-slate-500 font-mono">unified event ops</span>
          </div>
          <span className="flex items-center gap-1.5 ml-2 px-2 py-0.5 rounded-full bg-teal-500/10 border border-teal-400/30">
            <span className="relative flex h-1.5 w-1.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-teal-400" />
            </span>
            <span className="text-[10px] font-medium text-teal-300 tracking-wide">LIVE</span>
          </span>
        </div>
        <div className="flex items-center gap-4 text-xs font-mono text-slate-400">
          <span className="px-2.5 py-1 rounded-md bg-slate-800/60 border border-slate-700/60">{checkedInCount}/{total} checked in</span>
          <span>{clock.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" })}</span>
        </div>
      </div>
      <div className="rounded-xl border border-slate-700/60 bg-slate-900/70 backdrop-blur overflow-hidden shadow-inner">
        <div className="flex items-center gap-2 px-3.5 py-2.5 overflow-x-auto whitespace-nowrap">
          <Radio size={13} className="text-slate-500 shrink-0" />
          {feed.slice(0, 6).map((item) => (
            <span key={item.id} className="flex items-center gap-1.5 text-xs text-slate-300 shrink-0 pr-4 border-r border-slate-700/60 last:border-r-0">
              <span className={`h-1.5 w-1.5 rounded-full ${ACCENT[item.accent].dot}`} />
              {item.label}
              <span className="text-slate-600 font-mono">· {timeAgo(item.time)}</span>
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}

function RoleTabs({ role, setRole }) {
  const tabs = [
    { id: "participant", label: "Participant", icon: Users, accent: "team" },
    { id: "judge", label: "Judge", icon: Gavel, accent: "judge" },
    { id: "organizer", label: "Organizer", icon: BarChart3, accent: "board" },
  ];
  return (
    <div className="flex gap-1.5 mb-6 p-1 rounded-xl bg-slate-900/70 border border-slate-700/60 w-fit">
      {tabs.map((t) => {
        const Icon = t.icon;
        const active = role === t.id;
        const a = ACCENT[t.accent];
        return (
          <button
            key={t.id}
            onClick={() => setRole(t.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-medium transition-all ${
              active ? `${a.solid} text-white shadow-md` : "text-slate-400 hover:text-slate-200 hover:bg-slate-800/60"
            }`}
          >
            <Icon size={15} />
            {t.label}
          </button>
        );
      })}
    </div>
  );
}

function SubTabs({ tabs, active, onChange }) {
  return (
    <div className="flex gap-1.5 mb-4 flex-wrap">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors border ${
            active === t.id ? "bg-slate-800 text-white border-slate-600" : "text-slate-500 border-transparent hover:text-slate-300 hover:bg-slate-800/50"
          }`}
        >
          {t.label}
        </button>
      ))}
    </div>
  );
}

function Card({ children, className = "" }) {
  return (
    <div className={`rounded-xl border border-slate-700/60 bg-slate-900/60 backdrop-blur-sm p-4 shadow-sm hover:border-slate-600/80 transition-colors ${className}`}>
      {children}
    </div>
  );
}

function ParticipantView({ participants, teams, announcements, toggleCheckIn, joinTeam }) {
  const [sub, setSub] = useState("qr");
  const me = participants[0];
  const myTeam = teams.find((t) => t.id === me.team);

  return (
    <div>
      <SubTabs tabs={[{ id: "qr", label: "My check-in" }, { id: "teams", label: "Find a team" }, { id: "feed", label: "Announcements" }]} active={sub} onChange={setSub} />

      {sub === "qr" && (
        <Card className="flex flex-col sm:flex-row gap-5 items-center">
          <MockQr seed={me.id} />
          <div className="flex-1">
            <div className="text-sm text-slate-400 mb-1">Registered as</div>
            <div className="text-base font-semibold mb-2">{me.name}</div>
            <div className="flex flex-wrap gap-1.5 mb-3">
              {me.skills.map((s) => (
                <span key={s} className="text-xs px-2.5 py-1 rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-400/30">{s}</span>
              ))}
            </div>
            <div className="text-xs font-mono text-slate-500 mb-4">badge id · EVT-2026-{me.id.toUpperCase()}</div>
            <button
              onClick={() => toggleCheckIn(me.id)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                me.checkedIn ? "bg-teal-500/15 text-teal-300 border border-teal-400/40" : "bg-slate-800 text-slate-400 border border-slate-700"
              }`}
            >
              {me.checkedIn ? <CheckCircle2 size={16} /> : <Circle size={16} />}
              {me.checkedIn ? "Checked in" : "Not checked in yet"}
            </button>
            <p className="text-xs text-slate-500 mt-3">Show this code at the entrance, or an organizer can check you in from the Organizer tab.</p>
          </div>
        </Card>
      )}

      {sub === "teams" && (
        <div className="space-y-4">
          <Card>
            <div className="text-sm text-slate-400 mb-1">Your team</div>
            {myTeam ? (
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-semibold text-indigo-300">{myTeam.name}</div>
                  <div className="text-xs text-slate-500">{myTeam.project}</div>
                </div>
                <div className="flex -space-x-2">
                  {participants.filter((p) => p.team === myTeam.id).map((p) => (
                    <div key={p.id} title={p.name} className="h-8 w-8 rounded-full bg-gradient-to-br from-indigo-500 to-violet-500 border-2 border-slate-900 flex items-center justify-center text-[10px] font-semibold text-white">
                      {initials(p.name)}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="text-sm text-slate-500">You haven't joined a team yet. Browse open teams below.</div>
            )}
          </Card>

          <div>
            <div className="text-sm text-slate-400 mb-2">Open teams looking for teammates</div>
            <div className="grid sm:grid-cols-2 gap-3">
              {teams.map((team) => {
                const members = participants.filter((p) => p.team === team.id);
                return (
                  <Card key={team.id}>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-semibold text-sm">{team.name}</span>
                      <span className="text-xs text-slate-500">{members.length} members</span>
                    </div>
                    <p className="text-xs text-slate-400 mb-2">{team.project}</p>
                    <div className="flex flex-wrap gap-1.5 mb-3">
                      {team.lookingFor.map((s) => (
                        <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-300 border border-amber-400/30">needs {s}</span>
                      ))}
                    </div>
                    <button
                      onClick={() => joinTeam(me.id, team.id)}
                      disabled={me.team === team.id}
                      className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-indigo-500 text-white disabled:opacity-30 hover:bg-indigo-400 transition-colors"
                    >
                      <UserPlus size={13} />
                      {me.team === team.id ? "Joined" : "Request to join"}
                    </button>
                  </Card>
                );
              })}
            </div>
          </div>

          <div>
            <div className="text-sm text-slate-400 mb-2">Participants looking for a team</div>
            <div className="grid sm:grid-cols-2 gap-3">
              {participants.filter((p) => !p.team).map((p) => (
                <Card key={p.id}>
                  <div className="text-sm font-semibold">{p.name}</div>
                  <div className="text-xs text-slate-500">{p.role}</div>
                  <div className="flex flex-wrap gap-1.5 mt-1.5">
                    {p.skills.map((s) => (
                      <span key={s} className="text-xs px-2 py-0.5 rounded-full bg-slate-800 text-slate-300">{s}</span>
                    ))}
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}

      {sub === "feed" && <AnnouncementList announcements={announcements} />}
    </div>
  );
}

function MockQr({ seed }) {
  const cells = useMemo(() => {
    let h = 0;
    for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) >>> 0;
    return Array.from({ length: 121 }, () => {
      h = (h * 1103515245 + 12345) >>> 0;
      return (h >>> 16) % 3 === 0;
    });
  }, [seed]);
  return (
    <div className="shrink-0 bg-white rounded-lg p-3 shadow-lg">
      <div className="grid grid-cols-11 gap-[2px] w-[132px] h-[132px]">
        {cells.map((on, i) => (
          <div key={i} className={on ? "bg-slate-950" : "bg-white"} />
        ))}
      </div>
    </div>
  );
}

function AnnouncementList({ announcements }) {
  return (
    <div className="space-y-2.5">
      {announcements.map((a) => (
        <Card key={a.id} className="flex gap-3">
          {a.severity === "alert" ? (
            <AlertTriangle size={16} className="text-amber-400 shrink-0 mt-0.5" />
          ) : (
            <Info size={16} className="text-indigo-400 shrink-0 mt-0.5" />
          )}
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-semibold">{a.title}</span>
              <span className="text-xs text-slate-500 font-mono">{timeAgo(a.time)}</span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{a.body}</p>
          </div>
        </Card>
      ))}
    </div>
  );
}

function JudgeView({ teams, participants, scores, submitScore }) {
  const [judgeId, setJudgeId] = useState("j1");
  const [openTeam, setOpenTeam] = useState(null);
  const [draft, setDraft] = useState({ innovation: 5, technical: 5, impact: 5, presentation: 5 });
  const [feedback, setFeedback] = useState("");

  function openPanel(teamId) {
    const existing = scores[teamId]?.[judgeId];
    setDraft(existing ? { innovation: existing.innovation, technical: existing.technical, impact: existing.impact, presentation: existing.presentation } : { innovation: 5, technical: 5, impact: 5, presentation: 5 });
    setFeedback(existing?.feedback || "");
    setOpenTeam(teamId);
  }

  function handleSubmit() {
    submitScore(openTeam, judgeId, draft, feedback);
    setOpenTeam(null);
  }

  return (
    <div>
      <Card className="mb-4 flex items-center justify-between flex-wrap gap-3">
        <div className="text-sm text-slate-400">Judging as</div>
        <select value={judgeId} onChange={(e) => setJudgeId(e.target.value)} className="bg-slate-800 text-sm text-white px-3 py-1.5 rounded-lg border border-slate-700">
          {judges.map((j) => <option key={j.id} value={j.id}>{j.name}</option>)}
        </select>
      </Card>

      <div className="grid sm:grid-cols-2 gap-3">
        {teams.map((team) => {
          const done = scores[team.id]?.[judgeId];
          const membersCount = participants.filter((p) => p.team === team.id).length;
          return (
            <Card key={team.id}>
              <div className="flex items-start justify-between mb-1.5">
                <div>
                  <div className="font-semibold text-sm">{team.name}</div>
                  <div className="text-xs text-slate-500">{membersCount} members</div>
                </div>
                {done ? (
                  <span className="flex items-center gap-1 text-xs text-emerald-400"><CheckCircle2 size={13} /> scored</span>
                ) : (
                  <span className="text-xs text-slate-500">not yet scored</span>
                )}
              </div>
              <p className="text-xs text-slate-400 mb-3">{team.project}</p>

              {openTeam === team.id ? (
                <div className="space-y-3 border-t border-slate-700/60 pt-3">
                  {rubric.map((r) => (
                    <div key={r.key}>
                      <div className="flex items-center justify-between text-xs mb-1">
                        <span className="text-slate-400">{r.label}</span>
                        <span className="font-mono text-violet-300">{draft[r.key]}/10</span>
                      </div>
                      <input type="range" min="0" max="10" value={draft[r.key]} onChange={(e) => setDraft((d) => ({ ...d, [r.key]: Number(e.target.value) }))} className="w-full accent-violet-500" />
                    </div>
                  ))}
                  <textarea value={feedback} onChange={(e) => setFeedback(e.target.value)} placeholder="Structured feedback for the team..." rows={2} className="w-full bg-slate-950/60 border border-slate-700 rounded-lg p-2 text-xs text-white placeholder:text-slate-600 resize-none" />
                  <div className="flex gap-2">
                    <button onClick={handleSubmit} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-violet-500 text-white hover:bg-violet-400 transition-colors">
                      <Send size={12} /> Submit score
                    </button>
                    <button onClick={() => setOpenTeam(null)} className="text-xs px-3 py-1.5 rounded-lg text-slate-500 hover:text-slate-300">Cancel</button>
                  </div>
                </div>
              ) : (
                <button onClick={() => openPanel(team.id)} className="flex items-center gap-1 text-xs px-3 py-1.5 rounded-lg bg-slate-800 text-white hover:bg-slate-700 transition-colors">
                  {done ? "Update score" : "Score this team"} <ChevronRight size={13} />
                </button>
              )}
            </Card>
          );
        })}
      </div>
    </div>
  );
}

function OrganizerView({ participants, teams, announcements, postAnnouncement, toggleCheckIn, leaderboard }) {
  const [sub, setSub] = useState("checkin");
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [severity, setSeverity] = useState("info");
  const [error, setError] = useState("");

  function handlePost() {
    if (!title.trim() || !body.trim()) {
      setError("Add a title and message before broadcasting.");
      return;
    }
    postAnnouncement(title.trim(), body.trim(), severity);
    setTitle("");
    setBody("");
    setError("");
  }

  const checkedIn = participants.filter((p) => p.checkedIn).length;
  const teamed = participants.filter((p) => p.team).length;

  return (
    <div>
      <SubTabs tabs={[{ id: "checkin", label: "Check-in" }, { id: "broadcast", label: "Broadcast" }, { id: "leaderboard", label: "Leaderboard" }, { id: "analytics", label: "Analytics" }]} active={sub} onChange={setSub} />

      {sub === "checkin" && (
        <Card>
          <div className="flex items-center justify-between mb-3">
            <span className="text-sm text-slate-400">Attendee roster</span>
            <span className="text-xs font-mono text-teal-300">{checkedIn}/{participants.length} checked in</span>
          </div>
          <div className="space-y-1.5">
            {participants.map((p) => (
              <div key={p.id} className="flex items-center justify-between py-1.5 px-2 rounded-lg hover:bg-slate-800/50">
                <div className="flex items-center gap-2.5">
                  <div className="h-8 w-8 rounded-full bg-gradient-to-br from-slate-700 to-slate-800 flex items-center justify-center text-[10px] font-semibold">{initials(p.name)}</div>
                  <div>
                    <div className="text-sm">{p.name}</div>
                    <div className="text-xs text-slate-500">{p.role}</div>
                  </div>
                </div>
                <button onClick={() => toggleCheckIn(p.id)} className={`flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-lg border transition-colors ${p.checkedIn ? "bg-teal-500/15 text-teal-300 border-teal-400/40" : "bg-transparent text-slate-500 border-slate-700"}`}>
                  {p.checkedIn ? <CheckCircle2 size={13} /> : <Circle size={13} />}
                  {p.checkedIn ? "Checked in" : "Scan / check in"}
                </button>
              </div>
            ))}
          </div>
        </Card>
      )}

      {sub === "broadcast" && (
        <div className="space-y-4">
          <Card>
            <div className="flex items-center gap-2 mb-3">
              <Megaphone size={15} className="text-amber-400" />
              <span className="text-sm font-semibold">New broadcast</span>
            </div>
            <input value={title} onChange={(e) => { setTitle(e.target.value); if (error) setError(""); }} placeholder="Title" className="w-full bg-slate-950/60 border border-slate-700 rounded-lg px-3 py-2 text-sm mb-2 placeholder:text-slate-600" />
            <textarea value={body} onChange={(e) => { setBody(e.target.value); if (error) setError(""); }} placeholder="Message" rows={2} className="w-full bg-slate-950/60 border border-slate-700 rounded-lg px-3 py-2 text-sm mb-2 placeholder:text-slate-600 resize-none" />
            <div className="flex items-center justify-between">
              <div className="flex gap-1.5">
                {["info", "alert"].map((s) => (
                  <button key={s} onClick={() => setSeverity(s)} className={`text-xs px-2.5 py-1 rounded-lg border ${severity === s ? "bg-slate-800 border-slate-600 text-white" : "border-transparent text-slate-500"}`}>
                    {s === "alert" ? "Urgent" : "Info"}
                  </button>
                ))}
              </div>
              <button onClick={handlePost} className="flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-lg bg-amber-500 text-slate-900 font-medium hover:bg-amber-400 transition-colors">
                <Send size={12} /> Broadcast to all
              </button>
            </div>
            {error && <p className="text-xs text-rose-400 mt-2">{error}</p>}
          </Card>
          <AnnouncementList announcements={announcements} />
        </div>
      )}

      {sub === "leaderboard" && (
        <div className="space-y-2">
          {leaderboard.map((team, i) => (
            <Card key={team.id} className="flex items-center gap-4">
              <div className={`text-lg font-mono w-6 text-center font-semibold ${i === 0 ? "text-emerald-400" : "text-slate-600"}`}>{i + 1}</div>
              <div className="flex-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-semibold">{team.name}</span>
                  {i === 0 && team.judged > 0 && <Trophy size={13} className="text-emerald-400" />}
                </div>
                <div className="text-xs text-slate-500">{team.project}</div>
                <div className="w-full h-1.5 bg-slate-800 rounded-full mt-2 overflow-hidden">
                  <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all" style={{ width: `${(team.avg / 40) * 100}%` }} />
                </div>
              </div>
              <div className="text-right">
                <div className="text-sm font-mono font-semibold">{team.avg}/40</div>
                <div className="text-xs text-slate-500">{team.judged}/{judges.length} judged</div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {sub === "analytics" && (
        <div className="grid sm:grid-cols-3 gap-3">
          <StatCard icon={CheckCircle2} label="Checked in" value={`${checkedIn}/${participants.length}`} accent="checkin" />
          <StatCard icon={Users} label="On a team" value={`${teamed}/${participants.length}`} accent="team" />
          <StatCard icon={Megaphone} label="Broadcasts sent" value={announcements.length} accent="announce" />
          <StatCard icon={Gavel} label="Teams scored" value={`${leaderboard.filter((t) => t.judged > 0).length}/${teams.length}`} accent="judge" />
          <StatCard icon={TrendingUp} label="Avg team score" value={leaderboard.length ? Math.round((leaderboard.reduce((s, t) => s + t.avg, 0) / leaderboard.length) * 10) / 10 : 0} accent="board" />
          <StatCard icon={Calendar} label="Teams formed" value={teams.length} accent="team" />
        </div>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, accent }) {
  const a = ACCENT[accent];
  return (
    <Card>
      <div className={`h-9 w-9 rounded-lg flex items-center justify-center mb-2.5 ${a.bg} ${a.border} border`}>
        <Icon size={16} className={a.text} />
      </div>
      <div className="text-xl font-semibold font-mono">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </Card>
  );
}
