import { useEffect, useMemo, useState } from "react";
import { Plus, Search, Trash2, Pencil, Download, ShieldCheck } from "lucide-react";
import { useApp } from "../context/AppContext";
import { apiRequest } from "../api";
import { PageTitle, StatCard } from "../components/Shared";

function AdminTable({columns,rows,renderRow,search,actions}) {
  const [query,setQuery]=useState("");
  const filtered=rows.filter(r=>JSON.stringify(r).toLowerCase().includes(query.toLowerCase()));
  return <section className="panel admin-table-panel"><div className="admin-table-tools"><div className="search-input"><Search size={16}/><input placeholder={`Search ${search}...`} value={query} onChange={e=>setQuery(e.target.value)}/></div>{actions}</div><div className="table-scroll"><table className="data-table"><thead><tr>{columns.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{filtered.map(renderRow)}</tbody></table></div>{filtered.length===0&&<p className="empty-inline">No records found.</p>}</section>;
}

export function AdminDashboard() {
  const [analytics,setAnalytics]=useState({users:0,assessments:0,certificates:0,verifiedSkills:0,averageScore:0,monthly:[],bySkill:[]});
  const [counts,setCounts]=useState({skills:0,questions:0});
  useEffect(()=>{Promise.all([apiRequest("admin/analytics"),apiRequest("admin/skills"),apiRequest("admin/questions")]).then(([a,s,q])=>{setAnalytics(a);setCounts({skills:s.length,questions:q.length});}).catch(()=>{});},[]);
  return <>
    <PageTitle title="Admin dashboard" subtitle="Users, assessments and platform analytics."/>
    <div className="stats-grid four"><StatCard label="Total users" value={analytics.users} caption="registered accounts"/><StatCard label="Tests completed" value={analytics.assessments} caption="all time"/><StatCard label="Average score" value={Math.round(analytics.averageScore)} caption="across skills"/><StatCard label="Verified skills" value={analytics.verifiedSkills} caption="badges awarded"/></div>
    <div className="admin-analytics-grid"><section className="panel"><h2>Tests completed per month</h2><div className="bar-chart">{analytics.monthly.slice(-6).map(x=><div className="bar-column" key={`${x._id.year}-${x._id.month}`}><b>{x.count}</b><span style={{height:`${Math.max(8,x.count)}px`}}/><small>{x._id.month}/{x._id.year}</small></div>)}</div></section><section className="panel"><h2>Average score by skill</h2>{analytics.bySkill.map(x=><div className="admin-score-row" key={x._id}><span>{x._id}</span><div className="progress-track"><span style={{width:`${Math.round(x.average)}%`}}/></div><b>{Math.round(x.average)}</b></div>)}</section></div>
    <section className="panel"><div className="section-heading"><div><h2>Platform summary</h2><p>Current database records.</p></div></div><div className="quick-summary"><div><b>{analytics.users}</b><span>users</span></div><div><b>{counts.skills}</b><span>managed skills</span></div><div><b>{counts.questions}</b><span>question bank items</span></div><div><b>{analytics.assessments}</b><span>assessment records</span></div></div></section>
  </>;
}

export function AdminUsersPage() {
  const {notify}=useApp(); const [adminUsers,setAdminUsers]=useState([]);
  useEffect(()=>{apiRequest("admin/users").then(setAdminUsers).catch(e=>notify(e.message));},[]);
  return <><PageTitle title="Users" subtitle="Manage freelancer, client and administrator accounts."/><AdminTable search="users" columns={["Name","Email","Role","Status","Actions"]} rows={adminUsers} renderRow={u=><tr key={u.uid}><td><b>{u.name}</b></td><td>{u.email}</td><td>{u.role}</td><td><span className={u.status==="Active"?"status-good":"status-wait"}>{u.status}</span></td><td><button className="text-action" onClick={async()=>{const status=u.status==="Active"?"Suspended":"Active";try{const saved=await apiRequest(`admin/users/${u.uid}`,{method:"PATCH",body:JSON.stringify({status})});setAdminUsers(old=>old.map(x=>x.uid===u.uid?saved:x));notify("User status updated.");}catch(e){notify(e.message);}}}> {u.status==="Active"?"Suspend":"Activate"}</button></td></tr>}/></>;
}

export function AdminSkillsPage() {
  const {notify}=useApp(); const [adminSkills,setAdminSkills]=useState([]);
  useEffect(()=>{apiRequest("admin/skills").then(items=>setAdminSkills(items.map(x=>x.name))).catch(e=>notify(e.message));},[]);
  const [name,setName]=useState("");
  return <><PageTitle title="Skills" subtitle="Manage the skills available for verification."/><section className="panel"><form className="inline-add-form" onSubmit={async e=>{e.preventDefault();try{await apiRequest("admin/skills",{method:"POST",body:JSON.stringify({name:name.trim()})});setAdminSkills(old=>[...old,name.trim()]);notify("Skill added.");setName("");}catch(error){notify(error.message);}}}><input value={name} onChange={e=>setName(e.target.value)} placeholder="Enter a new skill" required/><button className="btn primary"><Plus size={15}/> Add skill</button></form><div className="managed-skill-list">{adminSkills.map(s=><div key={s}><span>{s}</span><button className="icon-button danger" onClick={async()=>{try{await apiRequest(`admin/skills/${encodeURIComponent(s)}`,{method:"DELETE"});setAdminSkills(old=>old.filter(x=>x!==s));notify("Skill removed.");}catch(e){notify(e.message);}}} aria-label={`Delete ${s}`}><Trash2 size={15}/></button></div>)}</div></section></>;
}

export function AdminAssessmentsPage() {
  const {notify}=useApp();
  const [items,setItems]=useState([]);
  useEffect(()=>{apiRequest("admin/assessments").then(setItems).catch(e=>notify(e.message));},[]);
  return <><PageTitle title="Assessments" subtitle="Configure assessment availability, duration and question sets."/><AdminTable search="assessments" columns={["Skill","Questions","Duration","Status","Actions"]} rows={items} renderRow={a=><tr key={a.skill}><td><b>{a.skill}</b></td><td>{a.mcq?.length||0} MCQ</td><td>{a.duration} min</td><td><span className={a.status==="Published"?"status-good":"status-wait"}>{a.status}</span></td><td><button className="text-action" onClick={async()=>{const status=a.status==="Published"?"Draft":"Published";try{const saved=await apiRequest(`admin/assessments/${encodeURIComponent(a.skill)}`,{method:"PATCH",body:JSON.stringify({status})});setItems(old=>old.map(x=>x.skill===a.skill?saved:x));notify("Assessment status changed.");}catch(e){notify(e.message);}}}>{a.status==="Published"?"Disable":"Publish"}</button></td></tr>}/></>;
}

export function AdminQuestionsPage() {
  const {notify}=useApp(); const [questions,setQuestions]=useState([]);
  useEffect(()=>{apiRequest("admin/questions").then(setQuestions).catch(e=>notify(e.message));},[]);
  const [adding,setAdding]=useState(false);
  const [draft,setDraft]=useState({title:"",skill:"Python",type:"Multiple choice",difficulty:"Easy",status:"Active"});
  return <><PageTitle title="Question bank" subtitle="Create and manage multiple-choice, theory, coding and practical questions." action={<button className="btn primary" onClick={()=>setAdding(!adding)}><Plus size={15}/> Add question</button>}/>
    {adding&&<section className="panel add-question-panel"><form className="inline-add-form wrap-form" onSubmit={async e=>{e.preventDefault();try{const saved=await apiRequest("admin/questions",{method:"POST",body:JSON.stringify({...draft,prompt:draft.title})});setQuestions(old=>[saved,...old]);setAdding(false);setDraft({title:"",skill:"Python",type:"Multiple choice",difficulty:"Easy",status:"Active"});notify("Question added.");}catch(error){notify(error.message);}}}><input placeholder="Question title" value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})} required/><select value={draft.skill} onChange={e=>setDraft({...draft,skill:e.target.value})}>{["Python","Java","React.js","Node.js","SQL","UI/UX Design"].map(x=><option key={x}>{x}</option>)}</select><select value={draft.type} onChange={e=>setDraft({...draft,type:e.target.value})}>{["Multiple choice","Theory","Coding","Practical"].map(x=><option key={x}>{x}</option>)}</select><select value={draft.difficulty} onChange={e=>setDraft({...draft,difficulty:e.target.value})}>{["Easy","Medium","Hard"].map(x=><option key={x}>{x}</option>)}</select><button className="btn primary">Save question</button></form></section>}
    <AdminTable search="questions" columns={["Question","Skill","Type","Difficulty","Actions"]} rows={questions} renderRow={q=><tr key={q._id}><td><b>{q.title}</b></td><td>{q.skill}</td><td>{q.type}</td><td>{q.difficulty}</td><td><button className="text-action" onClick={async()=>{try{await apiRequest(`admin/questions/${q._id}`,{method:"DELETE"});setQuestions(old=>old.filter(x=>x._id!==q._id));notify("Question removed.");}catch(e){notify(e.message);}}}>Delete</button></td></tr>}/></>;
}

export function AdminCertificatesPage() {
  const [certificates,setCertificates]=useState([]);
  useEffect(()=>{apiRequest("admin/certificates").then(setCertificates).catch(()=>{});},[]);
  return <><PageTitle title="Certificates" subtitle="Review certificate references issued by the platform."/><AdminTable search="certificates" columns={["Certificate ID","Skill","Score","Level","Date","Status"]} rows={certificates} renderRow={(c,i)=><tr key={`${c.certificateId}-${i}`}><td><b>{c.certificateId}</b></td><td>{c.skill}</td><td>{c.score}</td><td>{c.level}</td><td>{new Date(c.issuedAt).toLocaleDateString()}</td><td><span className="status-good">Issued</span></td></tr>}/></>;
}

export function AdminAnalyticsPage() {
  const [a,setA]=useState({users:0,assessments:0,certificates:0,verifiedSkills:0,averageScore:0,monthly:[],bySkill:[]});
  useEffect(()=>{apiRequest("admin/analytics").then(setA).catch(()=>{});},[]);
  return <><PageTitle title="Analytics" subtitle="Platform-wide test completion, scores and skill verification."/><div className="stats-grid four"><StatCard label="Completed tests" value={a.assessments}/><StatCard label="Average score" value={`${Math.round(a.averageScore)}/100`}/><StatCard label="Verified skills" value={a.verifiedSkills}/><StatCard label="Active users" value={a.users}/></div><div className="admin-analytics-grid"><section className="panel"><h2>Monthly assessment completions</h2><div className="bar-chart">{a.monthly.slice(-6).map(x=><div className="bar-column" key={`${x._id.year}-${x._id.month}`}><b>{x.count}</b><span style={{height:`${Math.max(8,x.count)}px`}}/><small>{x._id.month}/{x._id.year}</small></div>)}</div></section><section className="panel"><h2>Average score by skill</h2>{a.bySkill.map(x=><div className="admin-score-row" key={x._id}><span>{x._id}</span><div className="progress-track"><span style={{width:`${Math.round(x.average)}%`}}/></div><b>{Math.round(x.average)}</b></div>)}</section></div><section className="panel info-note"><ShieldCheck/><div><b>AI score transparency</b><p>Production reports show score components and allow authorised admin review. All changes should be audit logged by the backend.</p></div></section></>;
}
