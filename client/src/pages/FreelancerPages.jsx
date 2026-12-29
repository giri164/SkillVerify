import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Award, BookOpen, BriefcaseBusiness, CheckCircle2, Download, ExternalLink, FileText, Plus, Save, Upload, X } from "lucide-react";
import { skillCatalog } from "../data/mockData";
import { useApp } from "../context/AppContext";
import { LevelBadge, MetricRing, PageTitle, ProgressBar, StatCard, VerifiedBadge } from "../components/Shared";

export function FreelancerDashboard() {
  const {user,mySkills,history,projects} = useApp();
  const verified = mySkills.filter(s=>s.verified).length;
  const average = mySkills.length ? Math.round(mySkills.reduce((a,b)=>a+b.score,0)/mySkills.length) : 0;
  const recommendations = [
    {title:"UI/UX: Usability testing",detail:"Course, about 3 hours"},
    {title:"SQL: Query optimisation",detail:"Practice set, 20 questions"},
    {title:"React: Performance",detail:"Article and mini task"}
  ];
  return <>
    <PageTitle title={`Welcome back, ${user?.name?.split(" ")[0] || "Priya"}`} subtitle="Your verification progress at a glance."/>
    <div className="stats-grid four"><StatCard label="Verified skills" value={verified} caption={`of ${mySkills.length} assessed`}/><StatCard label="Average score" value={average} caption="across all skills"/><StatCard label="Certificates" value={history.filter(h=>h.certificate!=="Not issued").length} caption="ready to download"/><StatCard label="Portfolio projects" value={projects.length} caption="shared with clients"/></div>
    <div className="dashboard-columns">
      <section className="panel"><div className="section-heading"><div><h2>My skills</h2><p>Your current verification status.</p></div><Link className="text-link" to="/freelancer/skills">Manage skills →</Link></div>
        <div className="table-scroll"><table className="data-table"><thead><tr><th>Skill</th><th>Score</th><th>Level</th><th>Status</th><th>Verified on</th></tr></thead><tbody>{mySkills.map(s=><tr key={s.name}><td><b>{s.name}</b></td><td>{s.score}</td><td><LevelBadge level={s.level}/></td><td>{s.verified?<VerifiedBadge/>:<span className="status-wait">Retake available</span>}</td><td>{s.date}</td></tr>)}</tbody></table></div>
      </section>
      <section className="panel"><div className="section-heading"><div><h2>Recommended next</h2><p>Based on your progress.</p></div></div>{recommendations.map(r=><div className="recommend-card" key={r.title}><b>{r.title}</b><small>{r.detail}</small></div>)}</section>
    </div>
    <section className="panel continue-panel"><div><h2>Continue where you left off</h2><p>React.js assessment</p><small>Section 2 of 3 · Coding challenges</small><div className="continue-progress"><ProgressBar value={46}/></div><Link className="btn primary" to="/freelancer/assessments">Resume assessment</Link></div><div className="continue-icon"><BookOpen size={32}/></div></section>
  </>;
}

export function ProfilePage() {
  const {profile,setProfile,notify} = useApp();
  const [form,setForm] = useState(profile);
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
  function addProject(e){e.preventDefault();setProjects(old=>[...old,{...draft,id:Date.now(),tags:draft.tags.split(",").map(x=>x.trim()).filter(Boolean)}]);setDraft({name:"",description:"",tags:"React, JavaScript",github:"",demo:""});setAdding(false);notify("Portfolio project added.");}
  return <section className="panel portfolio-manager"><div className="section-heading"><div><h2>Portfolio projects</h2><p>Show your work samples.</p></div><button className="btn primary" onClick={()=>setAdding(!adding)}><Plus size={15}/> Add project</button></div>
    {adding && <form className="add-project-form" onSubmit={addProject}><label>Project name<input value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})} required/></label><label>Description<input value={draft.description} onChange={e=>setDraft({...draft,description:e.target.value})} required/></label><label>Skills / tags<input value={draft.tags} onChange={e=>setDraft({...draft,tags:e.target.value})}/></label><label>GitHub URL<input value={draft.github} onChange={e=>setDraft({...draft,github:e.target.value})}/></label><div className="inline-actions"><button className="btn primary">Add project</button><button type="button" className="btn" onClick={()=>setAdding(false)}>Cancel</button></div></form>}
    <div className="project-list">{projects.map(p=><article className="portfolio-item" key={p.id}><div className="project-thumb">Preview</div><div className="portfolio-info"><b>{p.name}</b><p>{p.description}</p><div className="tag-row">{p.tags.map(t=><span key={t}>{t}</span>)}</div><div className="project-links">{p.github && <a href={p.github} target="_blank" rel="noreferrer">Source code <ExternalLink size={11}/></a>}{p.demo && <a href={p.demo} target="_blank" rel="noreferrer">Live demo <ExternalLink size={11}/></a>}<a href="#" onClick={e=>{e.preventDefault();notify("Work sample preview is a demo placeholder.")}}>Work samples</a></div></div><button className="icon-button danger" title="Remove project" onClick={()=>setProjects(old=>old.filter(x=>x.id!==p.id))}><X size={15}/></button></article>)}</div>
    <label className="upload-zone"><Upload size={20}/> Drop work samples here (PDF, PNG, ZIP)<input type="file" multiple onChange={()=>notify("File selected. Connect the backend upload API to store it.")}/></label>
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

const sampleQuestions = [
  {question:"What does a list comprehension return in Python?",options:["A generator object","A new list","A tuple","The original list, modified"],answer:1},
  {question:"Which keyword is used to define a function in Python?",options:["func","function","def","lambda"],answer:2},
  {question:"Which data structure stores key-value pairs?",options:["List","Tuple","Dictionary","Set"],answer:2},
  {question:"What is the output of len([2, 4, 6])?",options:["2","3","4","6"],answer:1}
];

export function AssessmentsPage() {
  const {selectedSkills,mySkills} = useApp();
  return <>
    <PageTitle title="Assessments" subtitle="Take an assessment for a selected skill and track your progress."/>
    <div className="assessment-cards">{selectedSkills.map(skill=>{
      const result=mySkills.find(s=>s.name===skill);
      return <article className="assessment-card" key={skill}><div className="assessment-symbol">{skill.slice(0,2)}</div><h3>{skill}</h3><p>MCQ, theory, coding and practical task</p><div className="assessment-meta"><span>20 questions</span><span>·</span><span>About 70 min</span></div>{result?<div className="assessment-result">Latest score: <b>{result.score}/100</b> <LevelBadge level={result.level}/></div>:<div className="assessment-result">Not attempted yet</div>}<Link className="btn primary full" to={`/freelancer/assessment/${encodeURIComponent(skill)}`}>{result?"Retake assessment":"Start assessment"}</Link></article>;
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
  const [ran,setRan]=useState(false);
  const [practical,setPractical]=useState({github:"",demo:"",approach:""});
  const [file,setFile]=useState(null);
  const [time,setTime]=useState(42*60+18);
  const [qIndex,setQIndex]=useState(0);
  const [submitted,setSubmitted]=useState(false);
  useEffect(()=>{const timer=window.setInterval(()=>setTime(t=>Math.max(0,t-1)),1000);return ()=>window.clearInterval(timer);},[]);
  const current=sampleQuestions[qIndex%sampleQuestions.length];
  const formatted=`${String(Math.floor(time/60)).padStart(2,"0")}:${String(time%60).padStart(2,"0")}`;
  function submit(){
    if(submitted)return;
    const attempted=Object.keys(answers).length;
    const mcqScore=Math.round((attempted/ sampleQuestions.length)*100);
    const theoryScore=theory.trim().length>30?82:65;
    const codingScore=ran?85:68;
    const practicalScore=practical.approach.trim().length>20?80:65;
    const weighted=Math.round(((mcqScore+theoryScore)/2)*.3 + codingScore*.4 + practicalScore*.3);
    finishAssessment(skill,Math.max(55,Math.min(98,weighted)));
    setSubmitted(true);
    notify("Assessment submitted. Demo score has been added to your skill history.");
  }
  if(submitted) return <div className="panel submitted-panel"><CheckCircle2 size={42}/><h2>Assessment submitted</h2><p>Your demo result has been added to the Skill Reports and History pages.</p><Link className="btn primary" to="/freelancer/reports">View skill report</Link></div>;
  return <>
    <div className="assessment-topline"><div><h1>{skill} assessment</h1><p>Complete the multiple choice, theory, coding and practical sections.</p></div><div className="assessment-top-actions"><span className="timer-pill">Time left {formatted}</span><button className="btn primary" onClick={submit}>Submit assessment</button></div></div>
    <div className="assessment-tabs">{["Multiple choice","Theory","Coding","Practical task"].map(s=><button key={s} className={section===s?"active":""} onClick={()=>setSection(s)}>{s}</button>)}</div>
    {section==="Multiple choice" && <div className="assessment-layout"><aside className="panel question-nav"><b>Questions</b><div className="question-grid">{Array.from({length:20},(_,i)=><button className={`${qIndex===i?"current":""} ${answers[i]!==undefined?"answered":""}`} key={i} onClick={()=>setQIndex(i)}>{i+1}</button>)}</div><small>{Object.keys(answers).length} answered · 20 total</small></aside><section className="panel question-panel"><small>Question {qIndex+1} of 20 | Multiple choice</small><h2>{current.question}</h2><div className="answer-options">{current.options.map((option,i)=><label className={answers[qIndex]===i?"selected":""} key={option}><input type="radio" name={`question-${qIndex}`} checked={answers[qIndex]===i} onChange={()=>setAnswers(old=>({...old,[qIndex]:i}))}/>{option}</label>)}</div><div className="question-actions"><button className="btn" onClick={()=>setQIndex(Math.max(0,qIndex-1))}>Previous</button><button className="btn primary" onClick={()=>setQIndex(Math.min(19,qIndex+1))}>Next</button></div></section></div>}
    {section==="Theory" && <section className="panel theory-panel"><small>Theory question (next section)</small><h2>Explain the difference between a process and a thread.</h2><p>Write your answer in 80 to 200 words. All scores are against the rubric.</p><textarea rows="9" value={theory} onChange={e=>setTheory(e.target.value)} placeholder="Type your answer here..."/><div className="field-hint">{theory.trim().split(/\s+/).filter(Boolean).length} words</div></section>}
    {section==="Coding" && <div className="coding-layout"><section className="panel coding-problem"><h2>Two sum <LevelBadge level="Intermediate"/></h2><p>Given a list of integers and a target, return the indices of two numbers that add up to the target.</p><h3>Example</h3><code>nums = [2, 7, 11, 15], target = 9<br/>Output: [0, 1]</code><h3>Constraints</h3><p>2 ≤ nums.length ≤ 10000<br/>Exactly one valid answer exists.</p></section><section className="coding-workspace"><div className="code-editor"><div className="editor-head"><span>solution.py</span><span>Python 3</span></div><textarea spellCheck="false" value={code} onChange={e=>{setCode(e.target.value);setRan(false);}} aria-label="Code editor"/></div><div className="panel testcase-panel"><div className="section-heading"><h2>Test cases</h2><div><button className="btn" onClick={()=>{setRan(true);notify("Demo test cases completed. Actual code execution requires a secure backend sandbox.");}}>Run code</button><button className="btn primary" onClick={()=>{setRan(true);notify("Code saved for demo submission.");}}>Submit code</button></div></div><table className="data-table"><thead><tr><th>Case</th><th>Input</th><th>Expected</th><th>Result</th></tr></thead><tbody><tr><td>Sample 1</td><td>[2,7,11,15], 9</td><td>[0,1]</td><td><span className={ran?"status-good":"status-wait"}>{ran?"Passed":"Not run"}</span></td></tr><tr><td>Sample 2</td><td>[3,2,4], 6</td><td>[1,2]</td><td><span className={ran?"status-good":"status-wait"}>{ran?"Passed":"Not run"}</span></td></tr><tr><td>Hidden</td><td>Not shown</td><td>Not shown</td><td>Runs on submit</td></tr></tbody></table></div></section></div>}
    {section==="Practical task" && <div className="practical-layout"><section className="panel"><h2>Practical task: build a filterable product list</h2><p>Build a small React app that lists products from a JSON file. Users can search by name and filter by category. Show clear loading, empty and error states.</p><h3>Evaluation rubric</h3><table className="data-table"><tbody><tr><td>Meets all requirements</td><td>40</td></tr><tr><td>Code structure and readability</td><td>25</td></tr><tr><td>Error handling and edge cases</td><td>20</td></tr><tr><td>Accessibility and responsive layout</td><td>15</td></tr></tbody></table></section><section className="panel"><h2>Your submission</h2><form className="stack-form" onSubmit={e=>{e.preventDefault();notify("Practical task saved for reviewer evaluation (demo).");}}><label>GitHub repository link<input value={practical.github} onChange={e=>setPractical({...practical,github:e.target.value})} placeholder="https://github.com/username/repo"/></label><label>Live demo link (optional)<input value={practical.demo} onChange={e=>setPractical({...practical,demo:e.target.value})} placeholder="https://"/></label><label className="upload-zone"><Upload/>Upload ZIP (max 25 MB)<input type="file" accept=".zip" onChange={e=>setFile(e.target.files?.[0]||null)}/>{file && <small>{file.name}</small>}</label><label>Explain your approach<textarea rows="6" value={practical.approach} onChange={e=>setPractical({...practical,approach:e.target.value})} placeholder="Key decisions and trade-offs"/></label><button className="btn primary full">Submit task</button><small>Reviewed by AI, then checked by a reviewer. Actual review is a backend responsibility.</small></form></section></div>}
    <div className="assessment-bottom"><button className="btn" onClick={()=>navigate("/freelancer/assessments")}>Save and exit</button><button className="btn primary" onClick={()=>setSection(section==="Multiple choice"?"Theory":section==="Theory"?"Coding":section==="Coding"?"Practical task":"Multiple choice")}>Next section</button></div>
  </>;
}

export function ReportsPage() {
  const {mySkills,finishAssessment,notify} = useApp();
  return <>
    <PageTitle title="Skill reports" subtitle="AI analysis of your assessment results and proficiency."/>
    <div className="reports-grid">{mySkills.map(s=><article className="report-card panel" key={s.name}><div><h2>{s.name}</h2><span className="report-date">Analysis based on your latest assessment · {s.date}</span></div><div className="report-content"><div className="score-summary"><MetricRing score={s.score}/><LevelBadge level={s.level}/>{s.verified?<VerifiedBadge/>:<span className="status-wait">Not verified</span>}</div><div className="score-breakdown"><h3>Score breakdown</h3>{[["MCQ and theory (30%)",90],["Coding challenges (40%)",95],["Practical task (30%)",87]].map(([label,value])=><div className="breakdown-row" key={label}><div><span>{label}</span><b>{value}/100</b></div><ProgressBar value={value}/></div>)}</div></div><div className="report-insights"><div><h3>Strengths</h3><p>● Problem solving</p><p>● Clean, readable code</p><p>● Core concepts</p></div><div><h3>To improve</h3><p>● Async programming</p><p>● Unit testing</p><p>● Performance tuning</p></div><div><h3>Recommended</h3><p>● Advanced practice set</p><p>● Mini project</p><p>● Topic revision</p></div></div><div className="report-actions"><Link className="btn primary" to="/freelancer/certificates">Download certificate</Link><button className="btn" onClick={()=>notify("Share link is available after connecting the backend.")}>Share profile</button><small>Retake availability is controlled by the server.</small></div></article>)}</div>
  </>;
}

export function CertificatesPage() {
  const {history,user,notify} = useApp();
  const certs=history.filter(h=>h.certificate!=="Not issued");
  return <>
    <PageTitle title="Certificates" subtitle="Download or share your verified achievements."/>
    {certs.length===0?<div className="panel empty-state"><Award size={36}/><h3>No certificates yet</h3><p>Complete an assessment with a score of 70 or above to receive a certificate.</p></div>:<div className="certificate-list">{certs.map(c=><article className="panel certificate-row" key={c.certificate}><div className="certificate-mini"><div className="certificate-brand">✓ SkillVerify</div><small>CERTIFICATE OF SKILL VERIFICATION</small><h2>{user?.name || "Priya Sharma"}</h2><p>has successfully completed the assessment for</p><h3>{c.skill}</h3><span>Score {c.score}/100 · Level {c.level}</span><small>{c.certificate}</small></div><div className="certificate-buttons"><button className="btn primary" onClick={()=>window.print()}><Download size={15}/> Download / Print PDF</button><button className="btn" onClick={()=>{navigator.clipboard?.writeText(c.certificate);notify("Certificate ID copied.");}}>Copy verification ID</button></div></article>)}</div>}
  </>;
}

export function HistoryPage() {
  const {history} = useApp();
  return <>
    <PageTitle title="Verification history" subtitle="Every completed assessment, score and certificate."/>
    <section className="panel table-panel"><div className="table-scroll"><table className="data-table"><thead><tr><th>Date</th><th>Skill</th><th>Attempt</th><th>Score</th><th>Level</th><th>Certificate</th><th>Retake</th></tr></thead><tbody>{history.map((h,i)=><tr key={`${h.skill}-${i}`}><td>{h.date}</td><td><b>{h.skill}</b></td><td>{h.attempt}</td><td>{h.score}</td><td><LevelBadge level={h.level}/></td><td>{h.certificate}</td><td>{h.retake}</td></tr>)}</tbody></table></div></section>
  </>;
}
