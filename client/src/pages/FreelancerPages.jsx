import { useEffect, useRef, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Award, BookOpen, BriefcaseBusiness, CheckCircle2, Download, ExternalLink, FileText, Plus, Save, Upload, X } from "lucide-react";
import { skillCatalog } from "../data/mockData";
import { useApp } from "../context/AppContext";
import { apiRequest, apiUpload } from "../api";
import { LevelBadge, MetricRing, PageTitle, ProgressBar, StatCard, VerifiedBadge } from "../components/Shared";

export function FreelancerDashboard() {
  const {user,mySkills,history,projects} = useApp();
  const verified = mySkills.filter(s=>s.verified).length;
  const average = mySkills.length ? Math.round(mySkills.reduce((a,b)=>a+b.score,0)/mySkills.length) : 0;
  const unassessed = ["Python","Java","React.js","Node.js","SQL","UI/UX Design"].filter(n=>!mySkills.some(s=>s.name===n));
  const lowest = [...mySkills].sort((a,b)=>a.score-b.score)[0];
  const recommendations = (unassessed.length ? unassessed.slice(0,3) : [lowest?.name].filter(Boolean)).map(n=>({title:`Assess ${n}`,detail:"Verification assessment available"}));
  const latest = history[0];
  const continueSkill = latest?.skill || unassessed[0] || lowest?.name || "Python";
  return <>
    <PageTitle title={`Welcome back, ${user?.name?.split(" ")[0] || "Priya"}`} subtitle="Your verification progress at a glance."/>
    <div className="stats-grid four"><StatCard label="Verified skills" value={verified} caption={`of ${mySkills.length} assessed`}/><StatCard label="Average score" value={average} caption="across all skills"/><StatCard label="Certificates" value={history.filter(h=>h.certificate!=="Not issued").length} caption="ready to download"/><StatCard label="Portfolio projects" value={projects.length} caption="shared with clients"/></div>
    <div className="dashboard-columns">
      <section className="panel"><div className="section-heading"><div><h2>My skills</h2><p>Your current verification status.</p></div><Link className="text-link" to="/freelancer/skills">Manage skills →</Link></div>
        <div className="table-scroll"><table className="data-table"><thead><tr><th>Skill</th><th>Score</th><th>Level</th><th>Status</th><th>Verified on</th></tr></thead><tbody>{mySkills.map(s=><tr key={s.name}><td><b>{s.name}</b></td><td>{s.score}</td><td><LevelBadge level={s.level}/></td><td>{s.verified?<VerifiedBadge/>:<span className="status-wait">Retake available</span>}</td><td>{s.date}</td></tr>)}</tbody></table></div>
      </section>
      <section className="panel"><div className="section-heading"><div><h2>Recommended next</h2><p>Based on your progress.</p></div></div>{recommendations.map(r=><div className="recommend-card" key={r.title}><b>{r.title}</b><small>{r.detail}</small></div>)}</section>
    </div>
    <section className="panel continue-panel"><div><h2>Continue where you left off</h2><p>{continueSkill} assessment</p><small>{latest?`Latest attempt: ${latest.score}/100 · ${latest.level}`:"Start your first verification assessment"}</small><div className="continue-progress"><ProgressBar value={latest?.score || 0}/></div><Link className="btn primary" to={`/freelancer/assessment/${encodeURIComponent(continueSkill)}`}>{latest?"Retake / review":"Start assessment"}</Link></div><div className="continue-icon"><BookOpen size={32}/></div></section>
  </>;
}

export function ProfilePage() {
  const {profile,setProfile,notify} = useApp();
  const [form,setForm] = useState(profile);
  useEffect(()=>setForm(profile),[profile]);
  function update(key,value){setForm(old=>({...old,[key]:value}));}
  function save(e){e.preventDefault();setProfile(form);notify("Profile details saved in this browser.");}
  return <>
    <PageTitle title="Profile and portfolio" subtitle="What clients see about you."/>
    <div className="profile-edit-grid">
      <section className="panel"><h2>Profile details</h2><form onSubmit={save} className="stack-form">
        <label>Headline<input value={form.headline} onChange={e=>update("headline",e.target.value)}/></label>
        <label>Education<input value={form.education} onChange={e=>update("education",e.target.value)}/></label>
        <label>Experience<input value={form.experience} onChange={e=>update("experience",e.target.value)}/></label>
        <label>Technical skills<input value={form.technicalSkills} onChange={e=>update("technicalSkills",e.target.value)}/></label>
        <label>Certifications<input value={form.certifications} onChange={e=>update("certifications",e.target.value)}/></label>
        <label>GitHub<input value={form.github} onChange={e=>update("github",e.target.value)}/></label>
        <label>Portfolio website<input value={form.portfolio} onChange={e=>update("portfolio",e.target.value)}/></label>
        <button className="btn primary"><Save size={15}/> Save profile</button>
      </form></section>
      <PortfolioManager/>
    </div>
  </>;
}

function PortfolioManager() {
  const {projects,setProjects,notify} = useApp();
  const [adding,setAdding] = useState(false);
  const [draft,setDraft] = useState({name:"",description:"",tags:"React, JavaScript",github:"",demo:""});
  async function addProject(e){
    e.preventDefault();
    const project={...draft,tags:draft.tags.split(",").map(x=>x.trim()).filter(Boolean)};
    try {
      const saved=await apiRequest("portfolio",{method:"POST",body:JSON.stringify(project)});
      setProjects(old=>[...old,saved]);
      notify("Portfolio project added.");
    } catch (error) {
      if (!(error instanceof TypeError)) { notify(error.message); return; }
      setProjects(old=>[...old,{...project,id:Date.now()}]);
      notify("API unavailable; project saved in this browser.");
    }
    setDraft({name:"",description:"",tags:"React, JavaScript",github:"",demo:""});
    setAdding(false);
  }
  return <section className="panel portfolio-manager"><div className="section-heading"><div><h2>Portfolio projects</h2><p>Show your work samples.</p></div><button className="btn primary" onClick={()=>setAdding(!adding)}><Plus size={15}/> Add project</button></div>
    {adding && <form className="add-project-form" onSubmit={addProject}><label>Project name<input value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})} required/></label><label>Description<input value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})} required/></label><label>Skills / tags<input value={draft.tags} onChange={e=>setDraft({...draft,tags:e.target.value})}/></label><label>GitHub URL<input value={draft.github} onChange={e=>setDraft({...draft,github:e.target.value})}/></label><div className="inline-actions"><button className="btn primary">Add project</button><button type="button" className="btn" onClick={()=>setAdding(false)}>Cancel</button></div></form>}
    <div className="project-list">{projects.map(p=><article className="portfolio-item" key={p.id||p._id}><div className="project-thumb">Preview</div><div className="portfolio-info"><b>{p.name}</b><p>{p.description}</p><div className="tag-row">{(p.tags||[]).map(t=><span key={t}>{t}</span>)}</div><div className="project-links">{p.github && <a href={p.github} target="_blank" rel="noreferrer">Source code <ExternalLink size={11}/></a>}{p.demo && <a href={p.demo} target="_blank" rel="noreferrer">Live demo <ExternalLink size={11}/></a>}<a href="#" onClick={e=>{e.preventDefault();notify("Work sample preview is a demo placeholder.")}}>Work samples</a></div></div><button className="icon-button danger" title="Remove project" onClick={async()=>{if(p._id){try{await apiRequest(`portfolio/${p._id}`,{method:"DELETE"});}catch{notify("API unavailable; project removed locally.");}}setProjects(old=>old.filter(x=>(x.id||x._id)!==(p.id||p._id)));}}><X size={15}/></button></article>)}</div>
    <label className="upload-zone"><Upload size={20}/> Drop work samples here (PDF, PNG, ZIP)<input type="file" multiple accept=".zip,.pdf,.png" onChange={async e=>{const files=[...e.target.files||[]];try{for(const f of files){const uploaded=await apiUpload("uploads/work-sample",f,"file");notify(`${uploaded.name} uploaded to ${uploaded.url}`);} }catch(error){notify(error.message);}}}/></label>
  </section>;
}

export function SkillsPage() {
  const {selectedSkills,setSelectedSkills,notify} = useApp();
  const [query,setQuery] = useState("");
  const [category,setCategory] = useState("All");
  const filtered = skillCatalog.filter(s=>(category==="All"||s.category===category)&&s.name.toLowerCase().includes(query.toLowerCase()));
  function toggle(name){setSelectedSkills(old=>old.includes(name)?old.filter(x=>x!==name):[...old,name]);}
  return <>
    <PageTitle title="Choose skills to verify" subtitle="Each assessment has questions, coding challenges and a practical task."/>
    <div className="skills-toolbar"><input placeholder="Search skills" value={query} onChange={e=>setQuery(e.target.value)}/><div className="filter-chips">{["All","Programming","Web","Data","Design"].map(c=><button key={c} className={category===c?"chip active":"chip"} onClick={()=>setCategory(c)}>{c}</button>)}</div></div>
    <div className="skill-catalog-grid">{filtered.map(s=><article className={`skill-choice ${selectedSkills.includes(s.name)?"chosen":""}`} key={s.name}><span className="skill-abbr">{s.short}</span><h3>{s.name}</h3><p>{s.duration} · {s.sections} sections</p><button className={selectedSkills.includes(s.name)?"btn primary full":"btn full"} onClick={()=>toggle(s.name)}>{selectedSkills.includes(s.name)?"Selected":"Add skill"}</button></article>)}</div>
    <div className="selected-footer"><b>{selectedSkills.length} skills selected</b><button className="btn primary" disabled={!selectedSkills.length} onClick={()=>notify("Your selected skills are ready. Open Assessments to begin.")}>Start assessment</button></div>
  </>;
}

const durationOf = skill => parseInt(skillCatalog.find(s=>s.name===skill)?.duration,10) || 60;

export function AssessmentsPage() {
  const {selectedSkills,mySkills} = useApp();
  const [meta,setMeta]=useState({});
  useEffect(()=>{Promise.all(selectedSkills.map(async skill=>{try{return [skill,await apiRequest(`assessments/${encodeURIComponent(skill)}`)]}catch{return [skill,null]}})).then(items=>setMeta(Object.fromEntries(items)));},[selectedSkills]);
  return <>
    <PageTitle title="Assessments" subtitle="Take an assessment for a selected skill and track your progress."/>
    <div className="assessment-cards">{selectedSkills.map(skill=>{
      const result=mySkills.find(s=>s.name===skill);
      return <article className="assessment-card" key={skill}><div className="assessment-symbol">{skill.slice(0,2)}</div><h3>{skill}</h3><p>MCQ, theory, coding and practical task</p><div className="assessment-meta"><span>{meta[skill]?.mcq?.length || 0} MCQ</span><span>·</span><span>About {meta[skill]?.duration || durationOf(skill)} min</span></div>{result?<div className="assessment-result">Latest score: <b>{result.score}/100</b> <LevelBadge level={result.level}/></div>:<div className="assessment-result">Not attempted yet</div>}<Link className="btn primary full" to={`/freelancer/assessment/${encodeURIComponent(skill)}`}>{result?"Retake assessment":"Start assessment"}</Link></article>;
    })}</div>
  </>;
}

export function AssessmentPage() {
  const {skill:encodedSkill} = useParams();
  const skill=decodeURIComponent(encodedSkill || "Python");
  const {finishAssessment,notify} = useApp();
  const navigate=useNavigate();
  const [section,setSection]=useState("Multiple choice");
  const [answers,setAnswers]=useState({});
  const [theory,setTheory]=useState("");
  const [code,setCode]=useState("def two_sum(nums, target):\n    seen = {}\n    for i, n in enumerate(nums):\n        if target - n in seen:\n            return [seen[target - n], i]\n        seen[n] = i\n    return []");
  const [results,setResults]=useState(null);
  const [running,setRunning]=useState(false);
  const [practical,setPractical]=useState({github:"",demo:"",approach:""});
  const [file,setFile]=useState(null);
  const [time,setTime]=useState(()=>durationOf(skill)*60);
  const [config,setConfig]=useState(null);
  const [qIndex,setQIndex]=useState(0);
  const [submitted,setSubmitted]=useState(null);
  const [busy,setBusy]=useState(false);
  const submitRef=useRef();
  useEffect(()=>{const timer=window.setInterval(()=>setTime(t=>Math.max(0,t-1)),1000);return ()=>window.clearInterval(timer);},[]);
  useEffect(()=>{apiRequest(`assessments/${encodeURIComponent(skill)}`).then(c=>{setConfig(c);setCode(c.coding.starter||"");setTime(c.duration*60);}).catch(e=>notify(e.message));},[skill]);
  const current=config?.mcq?.[qIndex];
  const total=config?.mcq?.length || 0;
  const formatted=`${String(Math.floor(time/60)).padStart(2,"0")}:${String(time%60).padStart(2,"0")}`;
  async function submit(){
    if(submitted||busy)return;
    setBusy(true);
    try {
      let zipUrl="";
      if(file) zipUrl=(await apiUpload("uploads/assessment",file,"zip")).url;
      const result=await finishAssessment(skill,{mcq:answers,theory,code,approach:practical.approach,github:practical.github,demo:practical.demo,zipUrl});
      setSubmitted(result);
      notify("Assessment submitted.");
    } catch (error) {
      notify(`Could not submit: ${error.message} Your answers are still here.`);
    } finally {
      setBusy(false);
    }
  }
  submitRef.current=submit;
  useEffect(()=>{if(time===0)submitRef.current();},[time]);
  async function runCode(){
    setRunning(true);
    try {
      const data=await apiRequest("code/test",{method:"POST",body:JSON.stringify({source_code:code,skill})});
      setResults(data.results);
    } catch (error) {
      notify(error.message);
    } finally {
      setRunning(false);
    }
  }
  const resultCell=i=><span className={results?.[i]?"status-good":"status-wait"}>{results?(results[i]?"Passed":"Failed"):"Not run"}</span>;
  if(submitted) return <div className="panel submitted-panel"><CheckCircle2 size={42}/><h2>Assessment submitted</h2><p>You scored {submitted.score}/100. {submitted.breakdown?.codingChecked===false?"The code runner was unavailable, so coding was not graded and no certificate was issued. Please retake later.":submitted.verified?"Skill verified and certificate issued.":"A score of 70 or more is needed for a certificate."}</p><Link className="btn primary" to="/freelancer/reports">View skill report</Link></div>;
  return <>
    <div className="assessment-topline"><div><h1>{skill} assessment</h1><p>Complete the multiple choice, theory, coding and practical sections.</p></div><div className="assessment-top-actions"><span className="timer-pill">Time left {formatted}</span><button className="btn primary" onClick={submit} disabled={busy}>{busy?"Grading…":"Submit assessment"}</button></div></div>
    <div className="assessment-tabs">{["Multiple choice","Theory","Coding","Practical task"].map(s=><button key={s} className={section===s?"active":""} onClick={()=>setSection(s)}>{s}</button>)}</div>
    {section==="Multiple choice" && <div className="assessment-layout"><aside className="panel question-nav"><b>Questions</b><div className="question-grid">{config?.mcq?.map((_,i)=><button className={`${qIndex===i?"current":""} ${answers[i]!==undefined?"answered":""}`} key={i} onClick={()=>setQIndex(i)}>{i+1}</button>)}</div><small>{Object.keys(answers).length} answered · {total} total</small></aside><section className="panel question-panel"><small>Question {qIndex+1} of {total} | Multiple choice</small><h2>{current?.prompt}</h2><div className="answer-options">{current?.options?.map((option,i)=><label className={answers[qIndex]===i?"selected":""} key={option}><input type="radio" name={`question-${qIndex}`} checked={answers[qIndex]===i} onChange={()=>setAnswers(old=>({...old,[qIndex]:i}))}/>{option}</label>)}</div><div className="question-actions"><button className="btn" onClick={()=>setQIndex(Math.max(0,qIndex-1))}>Previous</button><button className="btn primary" onClick={()=>setQIndex(Math.min(total-1,qIndex+1))}>Next</button></div></section></div>}
    {section==="Theory" && <section className="panel theory-panel"><small>Theory question</small><h2>{config?.theory?.prompt}</h2><p>Write a structured answer. Scores are evaluated against the rubric by the server.</p><textarea rows="9" value={theory} onChange={e=>setTheory(e.target.value)} placeholder="Type your answer here..."/><div className="field-hint">{theory.trim().split(/\s+/).filter(Boolean).length} words</div></section>}
    {section==="Coding" && <div className="coding-layout"><section className="panel coding-problem"><h2>{skill} coding task <LevelBadge level="Intermediate"/></h2><p>{config?.coding?.prompt}</p><h3>Visible tests</h3>{config?.coding?.visibleTests?.map((t,i)=><code key={i}>{t.call} → {t.expected}<br/></code>)}</section><section className="coding-workspace"><div className="code-editor"><div className="editor-head"><span>solution.py</span><span>Python 3</span></div><textarea spellCheck="false" value={code} onChange={e=>{setCode(e.target.value);setResults(null);}} aria-label="Code editor"/></div><div className="panel testcase-panel"><div className="section-heading"><h2>Visible test cases</h2><button className="btn primary" onClick={runCode} disabled={running}>{running?"Running…":"Run code"}</button></div><table className="data-table"><thead><tr><th>Case</th><th>Expected</th><th>Result</th></tr></thead><tbody>{config?.coding?.visibleTests?.map((t,i)=><tr key={i}><td>{t.call}</td><td>{t.expected}</td><td>{resultCell(i)}</td></tr>)}</tbody></table><small>Hidden tests are added during final server grading.</small></div></section></div>}
    {section==="Practical task" && <div className="practical-layout"><section className="panel"><h2>Practical task</h2><p>{config?.practical?.prompt}</p><h3>Evaluation rubric</h3><table className="data-table"><tbody>{config?.practical?.rubric?.criteria?.map(c=><tr key={c.label}><td>{c.label}</td><td>{c.points}</td></tr>)}</tbody></table></section><section className="panel"><h2>Your submission</h2><form className="stack-form" onSubmit={e=>{e.preventDefault();notify("Kept on this page. It is sent when you submit the assessment.");}}><label>GitHub repository link<input value={practical.github} onChange={e=>setPractical({...practical,github:e.target.value})} placeholder="https://github.com/username/repo"/></label><label>Live demo link (optional)<input value={practical.demo} onChange={e=>setPractical({...practical,demo:e.target.value})} placeholder="https://"/></label><label className="upload-zone"><Upload/>Upload ZIP (max 25 MB)<input type="file" accept=".zip" onChange={e=>setFile(e.target.files?.[0]||null)}/>{file && <small>{file.name}</small>}</label><label>Explain your approach<textarea rows="6" value={practical.approach} onChange={e=>setPractical({...practical,approach:e.target.value})} placeholder="Key decisions and trade-offs"/></label><button className="btn primary full">Save task</button></form></section></div>}
    <div className="assessment-bottom"><button className="btn" onClick={()=>navigate("/freelancer/assessments")}>Save and exit</button><button className="btn primary" onClick={()=>setSection(section==="Multiple choice"?"Theory":section==="Theory"?"Coding":section==="Coding"?"Practical task":"Multiple choice")}>Next section</button></div>
  </>;
}

export function ReportsPage() {
  const {mySkills,history,notify} = useApp();
  return <>
    <PageTitle title="Skill reports" subtitle="AI analysis of your assessment results and proficiency."/>
    <div className="reports-grid">{mySkills.map(s=>{const latest=history.find(h=>h.skill===s.name);const b=latest?.breakdown;return <article className="report-card panel" key={s.name}><div><h2>{s.name}</h2><span className="report-date">Analysis based on your latest assessment · {s.date}</span></div><div className="report-content"><div className="score-summary"><MetricRing score={s.score}/><LevelBadge level={s.level}/>{s.verified?<VerifiedBadge/>:<span className="status-wait">Not verified</span>}</div><div className="score-breakdown"><h3>Score breakdown</h3>{!b&&<p>No breakdown stored for this result.</p>}{b&&[["MCQ and theory (30%)",b.mcqTheory],["Coding challenges (40%)",b.coding],["Practical task (30%)",b.practical]].map(([label,value])=><div className="breakdown-row" key={label}><div><span>{label}</span><b>{value}/100</b></div><ProgressBar value={value}/></div>)}</div></div>{latest?.aiAnalysis && <div className="report-insights">{Object.entries(latest.aiAnalysis).map(([k,v])=><div key={k}><h3>{k}</h3><p>{[v].flat().map(x=>typeof x==="object"?JSON.stringify(x):String(x)).join("; ")}</p></div>)}</div>}<div className="report-actions"><Link className="btn primary" to="/freelancer/certificates">Download certificate</Link><button className="btn" onClick={()=>notify("Share link is available after connecting the backend.")}>Share profile</button><small>Retake availability is controlled by the server.</small></div></article>;})}</div>
  </>;
}

export function CertificatesPage() {
  const {history,user,notify} = useApp();
  const certs=history.filter(h=>h.certificate!=="Not issued");
  return <>
    <PageTitle title="Certificates" subtitle="Download or share your verified achievements."/>
    {certs.length===0?<div className="panel empty-state"><Award size={36}/><h3>No certificates yet</h3><p>Complete an assessment with a score of 70 or above to receive a certificate.</p></div>:<div className="certificate-list">{certs.map(c=><article className="panel certificate-row" key={c.certificate}><div className="certificate-mini"><div className="certificate-brand">✓ SkillVerify</div><small>CERTIFICATE OF SKILL VERIFICATION</small><h2>{user?.name || "Priya Sharma"}</h2><p>has successfully completed the assessment for</p><h3>{c.skill}</h3><span>Score {c.score}/100 · Level {c.level}</span><small>{c.certificate}</small></div><div className="certificate-buttons"><button className="btn primary" onClick={e=>{const row=e.currentTarget.closest(".certificate-row");row.classList.add("printing");window.addEventListener("afterprint",()=>row.classList.remove("printing"),{once:true});window.print();}}><Download size={15}/> Download / Print PDF</button><button className="btn" onClick={()=>{navigator.clipboard?.writeText(c.certificate);notify("Certificate ID copied.");}}>Copy verification ID</button></div></article>)}</div>}
  </>;
}

export function HistoryPage() {
  const {history} = useApp();
  return <>
    <PageTitle title="Verification history" subtitle="Every completed assessment, score and certificate."/>
    <section className="panel table-panel"><div className="table-scroll"><table className="data-table"><thead><tr><th>Date</th><th>Skill</th><th>Attempt</th><th>Score</th><th>Level</th><th>Certificate</th><th>Retake</th></tr></thead><tbody>{history.map((h,i)=><tr key={`${h.skill}-${i}`}><td>{h.date}</td><td><b>{h.skill}</b></td><td>{h.attempt}</td><td>{h.score}</td><td><LevelBadge level={h.level}/></td><td>{h.certificate}</td><td>{h.retake}</td></tr>)}</tbody></table></div></section>
  </>;
}
