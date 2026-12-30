import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BadgeCheck, CheckCircle2, Code2, FileCheck2, Search, ShieldCheck, Users } from "lucide-react";
import { useApp } from "../context/AppContext";
import { Brand } from "../components/Shared";

export function Landing() {
  return <div className="landing">
    <header className="landing-header"><Brand/><nav><a href="#how">How it works</a><a href="#skills">Skills</a><a href="#clients">For clients</a></nav><Link to="/login" className="btn">Log in</Link></header>
    <section className="hero">
      <div className="hero-copy">
        <span className="eyebrow">AI-powered skill reports</span>
        <h1>Prove your skills.<br/><span>Get hired with trust.</span></h1>
        <p>Take tests, coding challenges and real tasks. Share a verified score that clients can check before they hire you.</p>
        <div className="hero-actions"><Link to="/register" className="btn primary">Get verified <ArrowRight size={16}/></Link><a href="#clients" className="btn">Hire verified talent</a></div>
        <div className="hero-trust"><ShieldCheck size={16}/> Skill scores, verified badges and certificates in one place.</div>
      </div>
      <div className="hero-preview">
        <div className="preview-person"><div className="avatar">PS</div><div><b>Priya Sharma</b><small>Full-stack developer</small></div><span className="verified-badge">Verified</span></div>
        {[
          ["Python",91,"Expert"],["React.js",82,"Advanced"],["SQL",74,"Advanced"],["UI/UX Design",63,"Intermediate"]
        ].map(([name,score,level])=><div className="preview-skill" key={name}><div><span>{name}</span><b>{score}</b><small>{level}</small></div><div className="progress-track"><span style={{width:`${score}%`}}/></div></div>)}
      </div>
    </section>
    <section className="steps-section" id="how"><h2>From skills to opportunities</h2><p>One simple process for freelancers, clients and administrators.</p><div className="steps-grid">
      {[["1. Choose skills","Pick Python, Java, React, SQL and more."],["2. Take assessments","MCQ, theory, coding and practical tasks."],["3. Get your report","Score, proficiency level, badge and certificate."],["4. Get discovered","Clients search and compare verified talent."]].map(([h,p])=><div className="step-card" key={h}><span>{h}</span><p>{p}</p></div>)}
    </div></section>
    <section className="audience-section" id="clients"><div><Users/><h2>For clients</h2><p>Search, inspect and compare freelancers using their verified skills, scores and work samples.</p><Link to="/login" className="text-link">Explore client portal →</Link></div><div id="skills"><Code2/><h2>For freelancers</h2><p>Build your profile, verify your technical skills and share downloadable certificates.</p><Link to="/register" className="text-link">Create an account →</Link></div><div><FileCheck2/><h2>For admins</h2><p>Manage users, questions, assessments, certificates and platform analytics.</p><Link to="/login" className="text-link">Open admin demo →</Link></div></section>
    <footer className="landing-footer"><Brand/><span>SkillVerify · Prove skills with confidence</span></footer>
  </div>;
}

export function AuthPage({mode="login"}) {
  const {login,register,googleLogin,resetPassword,notify} = useApp();
  const navigate = useNavigate();
  const [role,setRole] = useState("freelancer");
  const [name,setName] = useState("");
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [confirm,setConfirm] = useState("");
  const isRegister = mode === "register";
  const [busy,setBusy] = useState(false);
  async function submit(e) {
    e.preventDefault();
    if (isRegister && password !== confirm) { notify("Passwords do not match."); return; }
    setBusy(true);
    try {
      const actualRole = isRegister ? await register(role,name,email,password) : await login(role,email,password);
      notify(isRegister ? "Account created." : "Welcome to SkillVerify.");
      navigate(`/${actualRole}`);
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function google() {
    setBusy(true);
    try {
      const actualRole = await googleLogin(role);
      notify("Signed in with Google.");
      navigate(`/${actualRole}`);
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  }
  async function forgot() {
    if (!email) { notify("Enter your email first."); return; }
    try {
      await resetPassword(email);
      notify("Password reset email sent.");
    } catch (error) {
      notify(error.message);
    }
  }
  return <div className="auth-layout">
    <aside className="auth-aside"><Brand light/><div><h1>One account.<br/>Three ways to use it.</h1><p>Freelancers verify skills, clients hire talent, admins manage the platform.</p></div><span>SKILLVERIFY</span></aside>
    <main className="auth-main"><form className="auth-form" onSubmit={submit}>
      <h1>{isRegister?"Create your account":"Welcome back"}</h1><p className="auth-switch">{isRegister?"Already registered? ":"New to SkillVerify? "}<Link to={isRegister?"/login":"/register"}>{isRegister?"Log in":"Create account"}</Link></p>
      <label>I am a<select value={role} onChange={e=>setRole(e.target.value)}><option value="freelancer">Freelancer — verify my skills</option><option value="client">Client — hire talent</option>{!isRegister && <option value="admin">Admin — manage platform</option>}</select></label>
      {isRegister && <label>Full name<input value={name} onChange={e=>setName(e.target.value)} placeholder="Your full name" required/></label>}
      <label>Email<input type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com" required/></label>
      <label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="Enter password" minLength={6} required/></label>
      {isRegister && <label>Confirm password<input type="password" value={confirm} onChange={e=>setConfirm(e.target.value)} placeholder="Confirm password" required/></label>}
      {!isRegister && <div className="forgot-row"><button type="button" className="text-button" onClick={forgot}>Forgot password?</button></div>}
      <button className="btn primary auth-submit" type="submit" disabled={busy}>{busy?"Please wait…":isRegister?"Create account":"Log in"}</button>
      <button className="btn google-button" type="button" onClick={google} disabled={busy}><span className="google-mark">G</span> Continue with Google</button>
      {isRegister && <small className="admin-note">Admin accounts should be created using a secure invitation in the production backend.</small>}
      <p className="demo-note">Firebase session ID tokens expire after one hour. Admin access requires a Firebase custom claim of <b>role: admin</b>.</p>
    </form></main>
  </div>;
}
