import { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  GoogleAuthProvider, createUserWithEmailAndPassword, onAuthStateChanged,
  sendPasswordResetEmail, signInWithEmailAndPassword, signInWithPopup,
  signOut, updateProfile
} from "firebase/auth";
import { auth } from "../firebase";
import { apiRequest } from "../api";
import { initialAdminUsers, initialHistory, initialProjects, initialQuestions, initialSkills } from "../data/mockData";

const AppContext = createContext(null);

const BLANK_PROFILE = { headline: "", education: "", experience: "", technicalSkills: "", certifications: "", github: "", portfolio: "" };

const formatDate = value => new Date(value).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });

// Server assessments arrive newest first.
function toHistory(items) {
  const counts = {};
  return [...items].reverse().map(a => {
    counts[a.skill] = (counts[a.skill] || 0) + 1;
    return {
      date: formatDate(a.createdAt), skill: a.skill, attempt: counts[a.skill], score: a.score, level: a.level,
      certificate: a.certificateId || "Not issued",
      retake: (()=>{ const d=new Date(a.createdAt); d.setDate(d.getDate()+14); return d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}); })(),
      breakdown: a.breakdown, aiAnalysis: a.aiAnalysis
    };
  }).reverse();
}

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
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
  const [serverReady, setServerReady] = useState(false);
  const [hydratedUid, setHydratedUid] = useState(null);

  const persisted = useMemo(() => ({
    "sv-profile": profile, "sv-projects": projects,
    "sv-skills": mySkills, "sv-selected-skills": selectedSkills,
    "sv-history": history, "sv-client-saved": saved, "sv-compare": compareIds,
    "sv-admin-users": adminUsers, "sv-questions": questions, "sv-admin-skills": adminSkills
  }), [profile,projects,mySkills,selectedSkills,history,saved,compareIds,adminUsers,questions,adminSkills]);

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
  function authError(error) {
    const messages = {
      "auth/email-already-in-use": "That email is already registered.",
      "auth/invalid-credential": "Email or password is incorrect.",
      "auth/user-not-found": "No account found for that email.",
      "auth/wrong-password": "Email or password is incorrect.",
      "auth/popup-closed-by-user": "Google sign-in was cancelled.",
      "auth/popup-blocked": "Allow popups and try Google sign-in again.",
      "auth/too-many-requests": "Too many attempts. Please wait and try again."
    };
    return messages[error?.code] || error?.message || "Authentication failed.";
  }
  async function setAuthenticatedUser(firebaseUser, selectedRole) {
    const tokenResult = await firebaseUser.getIdTokenResult();
    const storedSession = readStorage("sv-session", null);
    const now = Date.now();
    if (storedSession?.expiresAt && storedSession.expiresAt <= now) {
      await signOut(auth);
      localStorage.removeItem("sv-session");
      throw new Error("Your one-hour login session has expired.");
    }
    const sessionExpiresAt = storedSession?.expiresAt || now + 60 * 60 * 1000;
    // Never show (or upload) a previous account's data on a shared browser.
    if (readStorage("sv-owner", null) !== firebaseUser.uid) {
      setProfile(BLANK_PROFILE);
      setProjects([]);
      setMySkills([]);
      setHistory([]);
      setSaved([]);
      setCompareIds([]);
      localStorage.setItem("sv-owner", JSON.stringify(firebaseUser.uid));
    }
    const claimRole = tokenResult.claims.role;
    let role = claimRole || selectedRole || "freelancer";
    try {
      const apiUser = await apiRequest("auth/me", {
        method: "POST",
        body: JSON.stringify({ role: selectedRole })
      });
      role = apiUser.role || role;
      setServerReady(true);
    } catch (error) {
      if (error.message === "Account suspended.") {
        await signOut(auth);
        throw error;
      }
      setServerReady(false);
    }
    localStorage.setItem("sv-selected-role", role);
    localStorage.setItem("sv-session", JSON.stringify({ expiresAt: sessionExpiresAt }));
    setUser({
      role,
      name: firebaseUser.displayName || firebaseUser.email?.split("@")[0] || "SkillVerify user",
      email: firebaseUser.email || "",
      uid: firebaseUser.uid
    });
    return role;
  }
  // The role is stored BEFORE Firebase signs in, because onAuthStateChanged fires immediately.
  async function signIn(role, getCredential) {
    try {
      localStorage.removeItem("sv-session");
      localStorage.setItem("sv-selected-role", role);
      const credential = await getCredential();
      return await setAuthenticatedUser(credential.user, role);
    } catch (error) {
      throw new Error(authError(error));
    }
  }
  const login = (role, email, password) => signIn(role, () => signInWithEmailAndPassword(auth, email, password));
  const register = (role, name, email, password) => signIn(role, async () => {
    const credential = await createUserWithEmailAndPassword(auth, email, password);
    await updateProfile(credential.user, { displayName: name });
    return credential;
  });
  const googleLogin = role => signIn(role, () => signInWithPopup(auth, new GoogleAuthProvider()));
  async function resetPassword(email) {
    try {
      await sendPasswordResetEmail(auth, email);
    } catch (error) {
      throw new Error(authError(error));
    }
  }
  async function logout() {
    await signOut(auth);
    localStorage.removeItem("sv-session");
    localStorage.removeItem("sv-selected-role");
    setServerReady(false);
    setHydratedUid(null);
    setUser(null);
  }
  function switchRole(role) {
    setUser(old => old ? { ...old, role } : old);
    localStorage.setItem("sv-selected-role", role);
  }
  // The server grades and issues certificates; the browser only displays the result.
  async function finishAssessment(skill, answers) {
    const result = await apiRequest(`assessments/${encodeURIComponent(skill)}/submit`, {
      method: "POST", body: JSON.stringify({ answers })
    });
    const next = { name: skill, score: result.score, level: result.level, verified: result.verified, date: formatDate(result.createdAt) };
    setMySkills(old => old.some(item => item.name === skill) ? old.map(item => item.name === skill ? next : item) : [...old, next]);
    setHistory(old => [{
      date: next.date, skill, attempt: old.filter(x => x.skill === skill).length + 1, score: result.score, level: result.level,
      certificate: result.certificateId || "Not issued", retake: (()=>{ const d=new Date(result.createdAt); d.setDate(d.getDate()+14); return d.toLocaleDateString("en-GB",{day:"2-digit",month:"short",year:"numeric"}); })(), breakdown: result.breakdown, aiAnalysis: result.aiAnalysis
    }, ...old]);
    return result;
  }

  useEffect(() => {
    let mounted = true;
    const unsubscribe = onAuthStateChanged(auth, async firebaseUser => {
      if (!firebaseUser) {
        if (mounted) {
          setUser(null);
          setServerReady(false);
          setHydratedUid(null);
          setAuthReady(true);
        }
        localStorage.removeItem("sv-session");
        return;
      }
      try {
        const selectedRole = localStorage.getItem("sv-selected-role") || "freelancer";
        await setAuthenticatedUser(firebaseUser, selectedRole);
      } catch {
        await signOut(auth);
        if (mounted) setUser(null);
      } finally {
        if (mounted) setAuthReady(true);
      }
    });
    return () => {
      mounted = false;
      unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (!authReady) return undefined;
    const timer = window.setInterval(async () => {
      const firebaseUser = auth.currentUser;
      if (!firebaseUser) return;
      try {
        const tokenResult = await firebaseUser.getIdTokenResult(false);
        const storedSession = readStorage("sv-session", null);
        const sessionExpiresAt = storedSession?.expiresAt || 0;
        const tokenExpiresAt = new Date(tokenResult.expirationTime).getTime();
        if (sessionExpiresAt <= Date.now()) {
          await signOut(auth);
          setUser(null);
          localStorage.removeItem("sv-session");
          return;
        }
        if (tokenExpiresAt - Date.now() < 5 * 60 * 1000) {
          const refreshed = await firebaseUser.getIdTokenResult(true);
          localStorage.setItem("sv-session", JSON.stringify({
            token: refreshed.token,
            expiresAt: sessionExpiresAt
          }));
        }
      } catch {
        await signOut(auth);
        setUser(null);
        localStorage.removeItem("sv-session");
      }
    }, 60 * 1000);
    return () => window.clearInterval(timer);
  }, [authReady]);

  useEffect(() => {
    if (!authReady || !user || !serverReady) return;
    Promise.all([
      apiRequest("profile"),
      apiRequest("portfolio"),
      apiRequest("skills"),
      apiRequest("history")
    ]).then(([remoteProfile, remoteProjects, remoteSkills, remoteHistory]) => {
      setProfile({ ...BLANK_PROFILE, ...remoteProfile });
      if (Array.isArray(remoteHistory)) setHistory(toHistory(remoteHistory));
      if (Array.isArray(remoteProjects)) setProjects(remoteProjects);
      if (Array.isArray(remoteSkills)) setMySkills(remoteSkills);
      setHydratedUid(user.uid); // only now is it safe to save the profile back
    }).catch(() => {});
  }, [authReady, user?.uid, serverReady]);

  useEffect(() => {
    if (!serverReady || !user || hydratedUid !== user.uid) return;
    const timer = window.setTimeout(() => {
      apiRequest("profile", { method: "PUT", body: JSON.stringify(profile) }).catch(() => {});
    }, 700);
    return () => window.clearTimeout(timer);
  }, [profile, serverReady, hydratedUid, user?.uid]);

  const value = {
    user, authReady, serverReady, login, register, googleLogin, resetPassword, logout, switchRole,
    profile, setProfile, projects, setProjects,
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
