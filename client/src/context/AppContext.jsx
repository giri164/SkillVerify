import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { initialAdminUsers, initialHistory, initialProjects, initialQuestions, initialSkills } from "../data/mockData";

const AppContext = createContext(null);

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(() => readStorage("sv-user", null));
  const [profile, setProfile] = useState(() => readStorage("sv-profile", {
    headline: "Full-stack developer (Python, React)",
    education: "B.Tech, Computer Science, 2025",
    experience: "1.5 years, freelance web projects",
    technicalSkills: "Python, Django, React.js, SQL, Figma",
    certifications: "Add certificate name, issuer and file",
    github: "https://github.com/your-username",
    portfolio: "https://your-site.example"
  }));
  const [projects, setProjects] = useState(() => readStorage("sv-projects", initialProjects));
  const [mySkills, setMySkills] = useState(() => readStorage("sv-skills", initialSkills));
  const [selectedSkills, setSelectedSkills] = useState(() => readStorage("sv-selected-skills", ["Python","React.js","Node.js","SQL"]));
  const [history, setHistory] = useState(() => readStorage("sv-history", initialHistory));
  const [saved, setSaved] = useState(() => readStorage("sv-client-saved", []));
  const [compareIds, setCompareIds] = useState(() => readStorage("sv-compare", []));
  const [adminUsers, setAdminUsers] = useState(() => readStorage("sv-admin-users", initialAdminUsers));
  const [questions, setQuestions] = useState(() => readStorage("sv-questions", initialQuestions));
  const [adminSkills, setAdminSkills] = useState(() => readStorage("sv-admin-skills", ["Python","Java","React.js","Node.js","SQL","UI/UX Design"]));
  const [toast, setToast] = useState("");

  const persisted = useMemo(() => ({
    "sv-user": user, "sv-profile": profile, "sv-projects": projects,
    "sv-skills": mySkills, "sv-selected-skills": selectedSkills,
    "sv-history": history, "sv-client-saved": saved, "sv-compare": compareIds,
    "sv-admin-users": adminUsers, "sv-questions": questions, "sv-admin-skills": adminSkills
  }), [user,profile,projects,mySkills,selectedSkills,history,saved,compareIds,adminUsers,questions,adminSkills]);

  useEffect(() => {
    Object.entries(persisted).forEach(([key,value]) => {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, JSON.stringify(value));
    });
  }, [persisted]);

  function notify(message) {
    setToast(message);
    window.clearTimeout(window.__svToastTimer);
    window.__svToastTimer = window.setTimeout(() => setToast(""), 3000);
  }
  function login(role, name, email) {
    setUser({ role, name: name || (role === "client" ? "Alex Morgan" : role === "admin" ? "Admin User" : "Priya Sharma"), email: email || "demo@example.com" });
  }
  function logout() { setUser(null); }
  function switchRole(role) {
    setUser(old => ({ role, name: role === "client" ? "Alex Morgan" : role === "admin" ? "Admin User" : "Priya Sharma", email: old?.email || "demo@example.com" }));
  }
  function finishAssessment(skill, score) {
    const level = score >= 85 ? "Expert" : score >= 70 ? "Advanced" : score >= 50 ? "Intermediate" : "Beginner";
    const verified = score >= 70;
    const date = new Date().toLocaleDateString("en-GB", { day:"2-digit", month:"short", year:"numeric" });
    setMySkills(old => {
      const found = old.some(item => item.name === skill);
      const next = { name:skill, score, level, verified, date };
      return found ? old.map(item => item.name === skill ? next : item) : [...old,next];
    });
    setHistory(old => [{ date, skill, attempt: old.filter(x=>x.skill===skill).length+1, score, level, certificate: verified ? `SV-${new Date().getFullYear()}-${String(Math.floor(Math.random()*90000)+10000)}` : "Not issued", retake: verified ? "Open" : "14 days" }, ...old]);
  }

  const value = {
    user, login, logout, switchRole, profile, setProfile, projects, setProjects,
    mySkills, setMySkills, selectedSkills, setSelectedSkills, history, setHistory,
    saved, setSaved, compareIds, setCompareIds, adminUsers, setAdminUsers,
    questions, setQuestions, adminSkills, setAdminSkills, finishAssessment, notify
  };
  return <AppContext.Provider value={value}>
    {children}
    {toast && <div className="toast" role="status">{toast}</div>}
  </AppContext.Provider>;
}

export function useApp() { return useContext(AppContext); }
