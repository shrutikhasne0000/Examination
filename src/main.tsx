import React, { FormEvent, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  BarChart3,
  CalendarDays,
  ChevronDown,
  ClipboardCheck,
  GraduationCap,
  LayoutDashboard,
  Plus,
  ShieldCheck,
  Users,
} from "lucide-react";
import "./index.css";

type Exam = {
  id: number;
  title: string;
  subject: string;
  date: string;
  duration: number;
  proctored: boolean;
};

type Account = {
  name: string;
  email: string;
  passwordHash: string;
};

const initialExams: Exam[] = [
  { id: 1, title: "Data Structures Mid-Term", subject: "Computer Science", date: "2026-12-30", duration: 90, proctored: true },
  { id: 2, title: "Design Fundamentals", subject: "Design", date: "2027-01-08", duration: 60, proctored: false },
];

async function hashPassword(password: string): Promise<string> {
  const bytes = await window.crypto.subtle.digest("SHA-256", new TextEncoder().encode(password));
  return Array.from(new Uint8Array(bytes)).map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

function AuthScreen({ onAuthenticated }: { onAuthenticated: (name: string) => void }) {
  const [mode, setMode] = useState<"login" | "signup" | "forgot">("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    setSuccess("");
    const normalizedEmail = email.trim().toLowerCase();
    const stored = localStorage.getItem("examination-accounts");
    const accounts = stored ? JSON.parse(stored) as Account[] : [];
    const passwordHash = await hashPassword(password);

    if (mode === "forgot") {
      const accountIndex = accounts.findIndex((account) => account.email === normalizedEmail);
      if (accountIndex === -1) {
        setError("No account found with this email.");
        return;
      }
      const updatedAccounts = [...accounts];
      updatedAccounts[accountIndex] = { ...updatedAccounts[accountIndex], passwordHash };
      localStorage.setItem("examination-accounts", JSON.stringify(updatedAccounts));
      setSuccess("Password reset successfully. Login with your new password.");
      setMode("login");
      setPassword("");
      setEmail("");
      return;
    }

    if (mode === "signup") {
      if (!name.trim()) {
        setError("Enter your name.");
        return;
      }
      if (accounts.some((account) => account.email === normalizedEmail)) {
        setError("An account with this email already exists.");
        return;
      }
      const newAccount: Account = { name: name.trim(), email: normalizedEmail, passwordHash };
      localStorage.setItem("examination-accounts", JSON.stringify([...accounts, newAccount]));
      onAuthenticated(newAccount.name);
      return;
    }

    const account = accounts.find((item) => item.email === normalizedEmail);
    if (!account || account.passwordHash !== passwordHash) {
      setError("Invalid email or password.");
      return;
    }
    onAuthenticated(account.name);
  };

  return (
    <div className="grid min-h-screen place-items-center bg-gradient-to-br from-slate-100 to-blue-100 p-5">
      <div className="w-full max-w-md rounded-2xl bg-white p-7 shadow-xl">
        <div className="mb-7 flex items-center gap-3">
          <div className="grid h-11 w-11 place-items-center rounded-xl bg-blue-600 text-white"><GraduationCap /></div>
          <div><p className="text-lg font-bold">Sanjivani Test Hub</p><p className="text-sm text-slate-500">Examination management</p></div>
        </div>
        {mode !== "forgot" && <div className="mb-6 grid grid-cols-2 rounded-lg bg-slate-100 p-1">
          <button type="button" onClick={() => { setMode("login"); setError(""); setSuccess(""); }} className={`rounded-md px-3 py-2 text-sm font-semibold ${mode === "login" ? "bg-white shadow" : "text-slate-500"}`}>Login</button>
          <button type="button" onClick={() => { setMode("signup"); setError(""); setSuccess(""); }} className={`rounded-md px-3 py-2 text-sm font-semibold ${mode === "signup" ? "bg-white shadow" : "text-slate-500"}`}>Sign Up</button>
        </div>}
        <h1 className="text-2xl font-bold">{mode === "login" ? "Welcome back" : mode === "signup" ? "Create your account" : "Reset your password"}</h1>
        <p className="mt-2 text-sm text-slate-500">{mode === "login" ? "Login to manage examinations." : mode === "signup" ? "Sign up to create and manage examinations." : "Enter your account email and a new password."}</p>
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {mode === "signup" && <label className="block"><span className="mb-2 block text-sm font-semibold">Full name</span><input value={name} onChange={(e) => setName(e.target.value)} required className="w-full rounded-lg border border-slate-300 px-3 py-3"/></label>}
          <label className="block"><span className="mb-2 block text-sm font-semibold">Email</span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full rounded-lg border border-slate-300 px-3 py-3"/></label>
          <label className="block"><span className="mb-2 block text-sm font-semibold">{mode === "forgot" ? "New password" : "Password"}</span><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="w-full rounded-lg border border-slate-300 px-3 py-3"/></label>
          {error && <p className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          {success && <p className="rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700">{success}</p>}
          <button type="submit" className="w-full rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white hover:bg-blue-700">{mode === "login" ? "Login" : mode === "signup" ? "Sign Up" : "Reset Password"}</button>
        </form>
        {mode === "login" && <div className="mt-5 flex items-center justify-between text-sm"><button type="button" onClick={() => { setMode("forgot"); setError(""); setSuccess(""); }} className="font-semibold text-blue-600 hover:text-blue-700">Forgot password?</button><button type="button" onClick={() => { setMode("signup"); setError(""); setSuccess(""); }} className="font-semibold text-blue-600 hover:text-blue-700">Create account</button></div>}
        {mode === "signup" && <button type="button" onClick={() => { setMode("login"); setError(""); setSuccess(""); }} className="mt-5 w-full text-center text-sm font-semibold text-blue-600 hover:text-blue-700">Already have an account? Login</button>}
        {mode === "forgot" && <div className="mt-5 flex items-center justify-between text-sm"><button type="button" onClick={() => { setMode("login"); setError(""); setSuccess(""); }} className="font-semibold text-blue-600 hover:text-blue-700">Back to Login</button><button type="button" onClick={() => { setMode("signup"); setError(""); setSuccess(""); }} className="font-semibold text-blue-600 hover:text-blue-700">Create account</button></div>}
        <p className="mt-5 text-center text-xs text-slate-400">Local demo: accounts and password resets are stored only in this browser.</p>
      </div>
    </div>
  );
}

function App({ userName, onLogout }: { userName: string; onLogout: () => void }) {
  const [exams, setExams] = useState<Exam[]>(initialExams);
  const [title, setTitle] = useState("");
  const [subject, setSubject] = useState("Computer Science");
  const [date, setDate] = useState("");
  const [duration, setDuration] = useState(60);
  const [proctored, setProctored] = useState(true);
  const [saved, setSaved] = useState("");

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim() || !date) return;
    setExams((current) => [
      { id: Date.now(), title: title.trim(), subject, date, duration, proctored },
      ...current,
    ]);
    setSaved(`${title.trim()} created successfully`);
    setTitle("");
    setDate("");
  };

  return (
    <div className="min-h-screen md:flex">
      <aside className="hidden w-64 shrink-0 bg-[#111827] px-5 py-6 text-white md:block">
        <div className="mb-10 flex items-center gap-3 px-2">
          <div className="grid h-10 w-10 place-items-center rounded-xl bg-blue-500"><GraduationCap size={23} /></div>
          <div><p className="font-bold">Sanjivani</p><p className="text-xs text-slate-400">Test Hub</p></div>
        </div>
        <nav className="space-y-2 text-sm">
          <a className="flex items-center gap-3 rounded-lg bg-white/10 px-3 py-3" href="#"><LayoutDashboard size={18}/> Dashboard</a>
          <a className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300" href="#"><ClipboardCheck size={18}/> Exams</a>
          <a className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300" href="#"><Users size={18}/> Students</a>
          <a className="flex items-center gap-3 rounded-lg px-3 py-3 text-slate-300" href="#"><BarChart3 size={18}/> Reports</a>
        </nav>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="flex h-20 items-center justify-between border-b border-slate-200 bg-white px-5 md:px-8">
          <div><p className="text-xl font-bold">Exam Management</p><p className="text-sm text-slate-500">Create and manage examinations</p></div>
          <button onClick={onLogout} title="Logout" className="flex items-center gap-2 rounded-full border border-slate-200 px-3 py-2 text-sm"><span className="grid h-8 w-8 place-items-center rounded-full bg-blue-100 font-bold text-blue-700">{userName.slice(0, 2).toUpperCase()}</span><span>{userName}</span><ChevronDown size={16}/></button>
        </header>

        <div className="mx-auto max-w-6xl p-5 md:p-8">
          <div className="grid gap-5 lg:grid-cols-[1fr_320px]">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
              <h2 className="mb-6 text-lg font-bold">Create New Exam</h2>
              {saved && <div className="mb-5 rounded-lg bg-emerald-50 px-4 py-3 text-sm text-emerald-700">{saved}</div>}
              <form onSubmit={handleSubmit} className="space-y-5">
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold">Exam title</span>
                  <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="e.g. Data Structures Final" className="w-full rounded-lg border border-slate-300 px-3 py-3 outline-none focus:border-blue-500"/>
                </label>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold">Subject</span>
                    <select value={subject} onChange={(e) => setSubject(e.target.value)} className="w-full rounded-lg border border-slate-300 px-3 py-3">
                      <option>Computer Science</option><option>Mathematics</option><option>Design</option><option>Management</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="mb-2 block text-sm font-semibold">Exam date</span>
                    <input type="date" value={date} onChange={(e) => setDate(e.target.value)} required className="w-full rounded-lg border border-slate-300 px-3 py-3"/>
                  </label>
                </div>
                <label className="block">
                  <span className="mb-2 block text-sm font-semibold">Duration (minutes)</span>
                  <input type="number" min="1" value={duration} onChange={(e) => setDuration(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 px-3 py-3"/>
                </label>

                <fieldset>
                  <legend className="mb-3 text-sm font-semibold">Proctoring</legend>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className={`cursor-pointer rounded-xl border p-4 ${proctored ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200"}`}>
                      <input type="radio" name="proctoring" checked={proctored} onChange={() => setProctored(true)} className="sr-only"/>
                      <span className="flex items-start gap-3"><ShieldCheck className={proctored ? "text-blue-600" : "text-slate-400"}/><span><b className="block">Proctored</b><small className="text-slate-500">Monitor students during the exam</small></span></span>
                    </label>
                    <label className={`cursor-pointer rounded-xl border p-4 ${!proctored ? "border-blue-500 bg-blue-50 ring-2 ring-blue-100" : "border-slate-200"}`}>
                      <input type="radio" name="proctoring" checked={!proctored} onChange={() => setProctored(false)} className="sr-only"/>
                      <span className="flex items-start gap-3"><ClipboardCheck className={!proctored ? "text-blue-600" : "text-slate-400"}/><span><b className="block">Not proctored</b><small className="text-slate-500">Run the exam without monitoring</small></span></span>
                    </label>
                  </div>
                </fieldset>
                <button className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"><Plus size={18}/> Create Exam</button>
              </form>
            </section>

            <aside className="space-y-5">
              <div className="rounded-2xl bg-[#16243b] p-5 text-white">
                <p className="text-sm text-slate-300">Selected proctoring mode</p>
                <p className="mt-2 flex items-center gap-2 text-lg font-bold">{proctored ? <ShieldCheck/> : <ClipboardCheck/>}{proctored ? "Proctored exam" : "Not proctored"}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 bg-white p-5">
                <p className="text-sm text-slate-500">Scheduled exams</p>
                <p className="mt-1 text-3xl font-bold">{exams.length}</p>
              </div>
            </aside>
          </div>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white">
            <div className="border-b border-slate-200 px-6 py-4"><h2 className="font-bold">Upcoming Exams</h2></div>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-500"><tr><th className="px-6 py-3">Exam</th><th className="px-6 py-3">Date</th><th className="px-6 py-3">Duration</th><th className="px-6 py-3">Proctoring</th></tr></thead>
                <tbody>{exams.map((exam) => (
                  <tr key={exam.id} className="border-t border-slate-100">
                    <td className="px-6 py-4"><b>{exam.title}</b><p className="text-slate-500">{exam.subject}</p></td>
                    <td className="px-6 py-4"><span className="flex items-center gap-2"><CalendarDays size={16}/>{exam.date}</span></td>
                    <td className="px-6 py-4">{exam.duration} min</td>
                    <td className="px-6 py-4"><span className={`rounded-full px-3 py-1 text-xs font-semibold ${exam.proctored ? "bg-blue-50 text-blue-700" : "bg-slate-100 text-slate-600"}`}>{exam.proctored ? "Proctored" : "Not proctored"}</span></td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

function Root() {
  const [authenticated, setAuthenticated] = useState(() => sessionStorage.getItem("examination-authenticated") === "true");
  const [userName, setUserName] = useState(() => sessionStorage.getItem("examination-user") || "");

  const authenticate = (name: string) => {
    sessionStorage.setItem("examination-authenticated", "true");
    sessionStorage.setItem("examination-user", name);
    setUserName(name);
    setAuthenticated(true);
  };

  const logout = () => {
    sessionStorage.removeItem("examination-authenticated");
    sessionStorage.removeItem("examination-user");
    setAuthenticated(false);
  };

  return authenticated ? <App userName={userName} onLogout={logout} /> : <AuthScreen onAuthenticated={authenticate} />;
}

createRoot(document.getElementById("root")!).render(<React.StrictMode><Root /></React.StrictMode>);
