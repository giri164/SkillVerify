import { useMemo, useState } from "react";
import { Plus, Search, Trash2, Pencil, Download, ShieldCheck } from "lucide-react";
import { useApp } from "../context/AppContext";
import { PageTitle, StatCard } from "../components/Shared";

function AdminTable({columns,rows,renderRow,search,actions}) {
  const [query,setQuery]=useState("");
  const filtered=rows.filter(r=>JSON.stringify(r).toLowerCase().includes(query.toLowerCase()));
  return <section className="panel admin-table-panel"><div className="admin-table-tools"><div className="search-input"><Search size={16}/><input placeholder={`Search ${search}...`} value={query} onChange={e=>setQuery(e.target.value)}/></div>{actions}</div><div className="table-scroll"><table className="data-table"><thead><tr>{columns.map(c=><th key={c}>{c}</th>)}</tr></thead><tbody>{filtered.map(renderRow)}</tbody></table></div>{filtered.length===0&&<p className="empty-inline">No records found.</p>}</section>;
}

export function AdminDashboard() {
  const {adminUsers,questions,history,adminSkills}=useApp();
  return <>
    <PageTitle title="Admin dashboard" subtitle="Users, assessments and platform analytics."/>
    <div className="stats-grid four"><StatCard label="Total users" value={1248} caption="registered accounts"/><StatCard label="Tests completed" value="3,572" caption="all time"/><StatCard label="Average score" value={68} caption="across skills"/><StatCard label="Verified skills" value="1,904" caption="badges awarded"/></div>
    <div className="admin-analytics-grid"><section className="panel"><h2>Tests completed per month</h2><div className="bar-chart">{[["Jul",380],["Aug",450],["Sep",520],["Oct",610],["Nov",740],["Dec",872]].map(([m,v])=><div className="bar-column" key={m}><b>{v}</b><span style={{height:`${v/9}px`}}/><small>{m}</small></div>)}</div></section><section className="panel"><h2>Average score by skill</h2>{[["Python",72],["React.js",69],["SQL",71],["Java",64],["UI/UX",66]].map(([n,v])=><div className="admin-score-row" key={n}><span>{n}</span><div className="progress-track"><span style={{width:`${v}%`}}/></div><b>{v}</b></div>)}</section></div>
    <section className="panel"><div className="section-heading"><div><h2>Platform summary</h2><p>Current records in this demo workspace.</p></div></div><div className="quick-summary"><div><b>{adminUsers.length}</b><span>sample users</span></div><div><b>{adminSkills.length}</b><span>managed skills</span></div><div><b>{questions.length}</b><span>question bank items</span></div><div><b>{history.length}</b><span>assessment records</span></div></div></section>
  </>;
}

export function AdminUsersPage() {
  const {adminUsers,setAdminUsers,notify}=useApp();
  return <><PageTitle title="Users" subtitle="Manage freelancer, client and administrator accounts."/><AdminTable search="users" columns={["Name","Email","Role","Status","Actions"]} rows={adminUsers} renderRow={u=><tr key={u.id}><td><b>{u.name}</b></td><td>{u.email}</td><td>{u.role}</td><td><span className={u.status==="Active"?"status-good":"status-wait"}>{u.status}</span></td><td><button className="text-action" onClick={()=>{setAdminUsers(old=>old.map(x=>x.id===u.id?{...x,status:x.status==="Active"?"Suspended":"Active"}:x));notify("User status updated in demo.");}}> {u.status==="Active"?"Suspend":"Activate"}</button></td></tr>}/></>;
}

export function AdminSkillsPage() {
  const {adminSkills,setAdminSkills,notify}=useApp();
  const [name,setName]=useState("");
  return <><PageTitle title="Skills" subtitle="Manage the skills available for verification."/><section className="panel"><form className="inline-add-form" onSubmit={e=>{e.preventDefault();if(name.trim()&&!adminSkills.includes(name.trim())){setAdminSkills(old=>[...old,name.trim()]);notify("Skill added.");setName("");}}}><input value={name} onChange={e=>setName(e.target.value)} placeholder="Enter a new skill" required/><button className="btn primary"><Plus size={15}/> Add skill</button></form><div className="managed-skill-list">{adminSkills.map(s=><div key={s}><span>{s}</span><button className="icon-button danger" onClick={()=>{setAdminSkills(old=>old.filter(x=>x!==s));notify("Skill removed from demo catalog.");}} aria-label={`Delete ${s}`}><Trash2 size={15}/></button></div>)}</div></section></>;
}

export function AdminAssessmentsPage() {
  const {notify}=useApp();
  const [items]=useState([{id:1,skill:"Python",questions:20,duration:"75 minutes",status:"Published"},{id:2,skill:"React.js",questions:20,duration:"70 minutes",status:"Published"},{id:3,skill:"SQL",questions:18,duration:"60 minutes",status:"Draft"},{id:4,skill:"Java",questions:20,duration:"75 minutes",status:"Published"}]);
  return <><PageTitle title="Assessments" subtitle="Configure assessment availability, duration and question sets."/><AdminTable search="assessments" columns={["Skill","Questions","Duration","Status","Actions"]} rows={items} renderRow={a=><tr key={a.id}><td><b>{a.skill}</b></td><td>{a.questions}</td><td>{a.duration}</td><td><span className={a.status==="Published"?"status-good":"status-wait"}>{a.status}</span></td><td><button className="text-action" onClick={()=>notify("Assessment editor requires backend configuration.")}>Edit</button> · <button className="text-action" onClick={()=>notify("Assessment status changed in demo.")}>Disable</button></td></tr>}/></>;
}

export function AdminQuestionsPage() {
  const {questions,setQuestions,notify}=useApp();
  const [adding,setAdding]=useState(false);
  const [draft,setDraft]=useState({title:"",skill:"Python",type:"Multiple choice",difficulty:"Easy",status:"Active"});
  return <><PageTitle title="Question bank" subtitle="Create and manage multiple-choice, theory, coding and practical questions." action={<button className="btn primary" onClick={()=>setAdding(!adding)}><Plus size={15}/> Add question</button>}/>
    {adding&&<section className="panel add-question-panel"><form className="inline-add-form wrap-form" onSubmit={e=>{e.preventDefault();setQuestions(old=>[...old,{...draft,id:Date.now()}]);setAdding(false);setDraft({title:"",skill:"Python",type:"Multiple choice",difficulty:"Easy",status:"Active"});notify("Question added to demo bank.");}}><input placeholder="Question title" value={draft.title} onChange={e=>setDraft({...draft,title:e.target.value})} required/><select value={draft.skill} onChange={e=>setDraft({...draft,skill:e.target.value})}>{["Python","Java","React.js","Node.js","SQL","UI/UX Design"].map(x=><option key={x}>{x}</option>)}</select><select value={draft.type} onChange={e=>setDraft({...draft,type:e.target.value})}>{["Multiple choice","Theory","Coding","Practical"].map(x=><option key={x}>{x}</option>)}</select><select value={draft.difficulty} onChange={e=>setDraft({...draft,difficulty:e.target.value})}>{["Easy","Medium","Hard"].map(x=><option key={x}>{x}</option>)}</select><button className="btn primary">Save question</button></form></section>}
    <AdminTable search="questions" columns={["Question","Skill","Type","Difficulty","Actions"]} rows={questions} renderRow={q=><tr key={q.id}><td><b>{q.title}</b></td><td>{q.skill}</td><td>{q.type}</td><td>{q.difficulty}</td><td><button className="text-action" onClick={()=>notify("Question editing UI can be connected to your backend.")}>Edit</button> · <button className="text-action" onClick={()=>{setQuestions(old=>old.filter(x=>x.id!==q.id));notify("Question removed.");}}>Disable</button></td></tr>}/></>;
}

export function AdminCertificatesPage() {
  const {history}=useApp();
  const certificates=history.filter(h=>h.certificate!=="Not issued");
  return <><PageTitle title="Certificates" subtitle="Review certificate references issued by the platform."/><AdminTable search="certificates" columns={["Certificate ID","Skill","Score","Level","Date","Status"]} rows={certificates} renderRow={(c,i)=><tr key={`${c.certificate}-${i}`}><td><b>{c.certificate}</b></td><td>{c.skill}</td><td>{c.score}</td><td>{c.level}</td><td>{c.date}</td><td><span className="status-good">Issued</span></td></tr>}/></>;
}

export function AdminAnalyticsPage() {
  return <><PageTitle title="Analytics" subtitle="Platform-wide test completion, scores and skill verification."/><div className="stats-grid four"><StatCard label="Completed tests" value="3,572"/><StatCard label="Average score" value="68/100"/><StatCard label="Verified skills" value="1,904"/><StatCard label="Active users" value="1,248"/></div><div className="admin-analytics-grid"><section className="panel"><h2>Monthly assessment completions</h2><div className="bar-chart">{[["Jul",380],["Aug",450],["Sep",520],["Oct",610],["Nov",740],["Dec",872]].map(([m,v])=><div className="bar-column" key={m}><b>{v}</b><span style={{height:`${v/8}px`}}/><small>{m}</small></div>)}</div></section><section className="panel"><h2>Average score by skill</h2>{[["Python",72],["React.js",69],["SQL",71],["Java",64],["UI/UX",66]].map(([n,v])=><div className="admin-score-row" key={n}><span>{n}</span><div className="progress-track"><span style={{width:`${v}%`}}/></div><b>{v}</b></div>)}</section></div><section className="panel info-note"><ShieldCheck/><div><b>AI score transparency</b><p>Production reports should show score components and allow authorised admin review and override. All changes should be audit logged by the backend.</p></div></section></>;
}
