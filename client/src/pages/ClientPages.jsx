import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Bookmark, BookmarkCheck, BriefcaseBusiness, ExternalLink, GitCompareArrows, MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { apiRequest } from "../api";
import { useApp } from "../context/AppContext";
import { LevelBadge, MetricRing, PageTitle, VerifiedBadge } from "../components/Shared";

export function FindFreelancersPage() {
  const {saved,setSaved,compareIds,setCompareIds,notify} = useApp();
  const [query,setQuery]=useState("");
  const [skill,setSkill]=useState("All skills");
  const [level,setLevel]=useState("Any level");
  const [minScore,setMinScore]=useState("0");
  const [experience,setExperience]=useState("Any experience");
  const [filters,setFilters]=useState(false);
  const [freelancers,setFreelancers]=useState([]);
  useEffect(()=>{apiRequest("client/freelancers").then(items=>setFreelancers(items.map(p=>({
    id:p.uid,name:p.user?.name||"Freelancer",initials:(p.user?.name||"F").split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase(),
    role:p.headline||"Freelancer",education:p.education||"Not provided",experience:parseInt(p.experience)||0,
    averageScore:p.skills?.length?Math.round(p.skills.reduce((a,s)=>a+s.score,0)/p.skills.length):0,
    certificates:p.skills?.filter(s=>s.verified).length||0,projects:p.projects?.length||0,
    location:"Not provided",email:p.user?.email||"",github:p.github||"",portfolio:p.portfolio||"",
    skills:(p.skills||[]).map(s=>({name:s.name,score:s.score,level:s.level})),
    samples:(p.projects||[]).map(x=>({name:x.name,type:(x.tags||[])[0]||"Project",description:x.description}))
  })))).catch(()=>setFreelancers([]));},[]);
  const results=useMemo(()=>freelancers.filter(p=>{
    const q=query.toLowerCase();
    const matchQ=!q||`${p.name} ${p.role} ${p.location} ${p.skills.map(s=>s.name).join(" ")}`.toLowerCase().includes(q);
    const matchSkill=skill==="All skills"||p.skills.some(s=>s.name===skill);
    const matchLevel=level==="Any level"||p.skills.some(s=>s.level===level);
    const matchScore=p.averageScore>=Number(minScore||0);
    const matchExp=experience==="Any experience"||(experience==="1+ years"?p.experience>=1:experience==="3+ years"?p.experience>=3:p.experience>=5);
    return matchQ&&matchSkill&&matchLevel&&matchScore&&matchExp;
  }).sort((a,b)=>b.averageScore-a.averageScore),[freelancers,query,skill,level,minScore,experience]);
  function toggle(id){setSaved(old=>old.includes(id)?old.filter(x=>x!==id):[...old,id]);}
  function compare(id){if(!compareIds.includes(id)&&compareIds.length>=3){notify("You can compare up to three freelancers.");return;}setCompareIds(old=>old.includes(id)?old.filter(x=>x!==id):old.length<3?[...old,id]:old);}
  return <>
    <PageTitle title="Find verified freelancers" subtitle="Filter by skill, experience, score and level."/>
    <div className="client-search-layout">
      <aside className={`filter-panel ${filters?"filter-visible":""}`}><div className="section-heading"><h2>Filters</h2><button className="mobile-only icon-button" onClick={()=>setFilters(false)}><X size={17}/></button></div>
        <label>Skill<select value={skill} onChange={e=>setSkill(e.target.value)}>{["All skills","Python","Java","React.js","Node.js","SQL","UI/UX Design"].map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Level<select value={level} onChange={e=>setLevel(e.target.value)}>{["Any level","Beginner","Intermediate","Advanced","Expert"].map(x=><option key={x}>{x}</option>)}</select></label>
        <label>Minimum score<input type="number" min="0" max="100" value={minScore} onChange={e=>setMinScore(e.target.value)}/></label>
        <label>Experience<select value={experience} onChange={e=>setExperience(e.target.value)}>{["Any experience","1+ years","3+ years","5+ years"].map(x=><option key={x}>{x}</option>)}</select></label>
        <button className="btn primary full" onClick={()=>setFilters(false)}>Apply filters</button><button className="text-button full" onClick={()=>{setSkill("All skills");setLevel("Any level");setMinScore("0");setExperience("Any experience");setQuery("");}}>Clear all</button>
      </aside>
      <section className="client-results"><div className="search-controls"><div className="search-input"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search by skill, name or role"/></div><button className="btn filter-trigger" onClick={()=>setFilters(true)}><SlidersHorizontal size={15}/> Filters</button></div>
        <div className="results-count"><b>{results.length} freelancers match</b><span>Sorted by score</span></div>
        {results.length?results.map(p=><article className="freelancer-result panel" key={p.id}><div className="freelancer-result-main"><div className="avatar">{p.initials}</div><div><h3>{p.name} <VerifiedBadge/></h3><p>{p.role} · {p.experience} yrs</p><div className="tag-row">{p.skills.map(s=><span key={s.name}>{s.name} {s.score} · {s.level}</span>)}</div></div></div><div className="result-score"><strong>{p.averageScore}</strong><small>Average score</small></div><div className="result-actions"><Link to={`/client/freelancer/${p.id}`} className="btn primary">View profile</Link><button className="btn" onClick={()=>compare(p.id)}><GitCompareArrows size={14}/>{compareIds.includes(p.id)?"Added to compare":"Add to compare"}</button><button className="icon-button" title="Save freelancer" onClick={()=>toggle(p.id)}>{saved.includes(p.id)?<BookmarkCheck size={18}/>:<Bookmark size={18}/>}</button></div></article>):<div className="panel empty-state"><h3>No freelancers found</h3><p>Try changing your search terms or filters.</p></div>}
        {compareIds.length>0&&<div className="compare-floating">{compareIds.length} freelancer(s) selected · <Link to="/client/compare">Open comparison →</Link></div>}
      </section>
    </div>
  </>;
}

export function ComparePage() {
  const {compareIds,setCompareIds}=useApp();
  const [freelancers,setFreelancers]=useState([]);
  useEffect(()=>{apiRequest("client/freelancers").then(items=>setFreelancers(items.map(p=>({id:p.uid,name:p.user?.name||"Freelancer",initials:(p.user?.name||"F").slice(0,2).toUpperCase(),experience:parseInt(p.experience)||0,averageScore:p.skills?.length?Math.round(p.skills.reduce((a,s)=>a+s.score,0)/p.skills.length):0,certificates:p.skills?.filter(s=>s.verified).length||0,projects:p.projects?.length||0,skills:(p.skills||[]).map(s=>({name:s.name,score:s.score,level:s.level}))})))).catch(()=>{});},[]);
  const people=freelancers.filter(p=>compareIds.includes(p.id));
  const rows=["Python","React.js","SQL","Average score","Experience","Certificates","Portfolio projects"];
  return <section className="panel compare-panel"><div className="section-heading"><div><h2>Compare freelancers</h2><p>Verified skills and assessment performance side by side.</p></div><Link to="/client" className="btn">Find freelancers</Link></div>
    {people.length<2?<div className="empty-state"><GitCompareArrows size={34}/><h3>Select two or more freelancers</h3><p>Go to Find Freelancers and choose Add to compare. You can compare up to three.</p><Link className="btn primary" to="/client">Find freelancers</Link></div>:<div className="table-scroll"><table className="compare-table"><thead><tr><th>Performance</th>{people.map(p=><th key={p.id}><div className="avatar table-avatar">{p.initials}</div>{p.name}<button className="remove-compare" onClick={()=>setCompareIds(old=>old.filter(id=>id!==p.id))} aria-label={`Remove ${p.name}`}><X size={13}/></button></th>)}</tr></thead><tbody>{rows.map(row=><tr key={row}><th>{row}</th>{people.map(p=>{const s=p.skills.find(x=>x.name===row);const value=s?s.score:row==="Average score"?p.averageScore:row==="Experience"?`${p.experience} years`:row==="Certificates"?p.certificates:p.projects;return <td key={p.id} className={row==="Average score"?"highlight-cell":""}>{s?<><b>{value}</b><small>{s.level}</small></>:value}</td>})}</tr>)}<tr><th>Profile</th>{people.map(p=><td key={p.id}><Link to={`/client/freelancer/${p.id}`} className="btn primary small-btn">View profile</Link></td>)}</tr></tbody></table></div>}
  </section>;
}

export function FreelancerDetailPage() {
  const {id}=useParams();
  const [person,setPerson]=useState(undefined);
  useEffect(()=>{apiRequest(`client/freelancers/${encodeURIComponent(id)}`).then(p=>setPerson({id:p.uid,name:p.user?.name||"Freelancer",initials:(p.user?.name||"F").split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase(),role:p.headline||"Freelancer",education:p.education||"Not provided",experience:parseInt(p.experience)||0,email:p.user?.email||"",github:p.github||"",portfolio:p.portfolio||"",skills:(p.skills||[]).map(s=>({name:s.name,score:s.score,level:s.level})),samples:(p.projects||[]).map(x=>({name:x.name,type:(x.tags||[])[0]||"Project",description:x.description}))})).catch(()=>setPerson(null));},[id]);
  const {saved,setSaved,notify}=useApp();
  if(person===undefined)return <div className="panel empty-state"><h3>Loading freelancer…</h3></div>;
  if(!person)return <div className="panel empty-state"><h3>Freelancer not found</h3><Link to="/client">Back to search</Link></div>;
  const isSaved=saved.includes(person.id);
  return <div className="detail-page">
    <Link className="back-link" to="/client">← Back to freelancers</Link>
    <section className="panel freelancer-profile-hero"><div className="avatar large-avatar">{person.initials}</div><div className="profile-identity"><h2>{person.name} <VerifiedBadge/></h2><p>{person.role} · {person.education} · {person.experience} years</p><div className="profile-links"><a href={person.github} target="_blank" rel="noreferrer">GitHub <ExternalLink size={12}/></a><a href={person.portfolio} target="_blank" rel="noreferrer">Portfolio website <ExternalLink size={12}/></a></div></div><div className="profile-contact"><button className="btn" onClick={()=>setSaved(old=>isSaved?old.filter(x=>x!==person.id):[...old,person.id])}>{isSaved?"Saved ✓":"Save profile"}</button><a className="btn primary" href={`mailto:${person.email}`}>Contact</a></div></section>
    <section className="detail-skill-grid">{person.skills.map(s=><article className="panel profile-skill-card" key={s.name}><h3>{s.name}</h3><MetricRing score={s.score}/><LevelBadge level={s.level}/><small>{s.score>=70?"Verified 2026":"Not yet verified"}</small></article>)}</section>
    <section className="panel"><div className="section-heading"><div><h2>Work samples</h2><p>Projects shared by this freelancer.</p></div></div><div className="work-sample-grid">{person.samples.map(s=><article key={s.name}><div className="sample-preview">{s.type}</div><b>{s.name}</b><p>{s.description}</p><span>{s.type}</span></article>)}</div></section>
    <section className="panel contact-note"><div><b>Interested in working together?</b><p>Contact the freelancer to discuss project requirements and availability.</p></div><a href={`mailto:${person.email}`} className="btn primary">Contact freelancer</a></section>
  </div>;
}

export function ShortlistPage() {
  const {saved,setSaved}=useApp();
  const [freelancers,setFreelancers]=useState([]);
  useEffect(()=>{apiRequest("client/freelancers").then(items=>setFreelancers(items.map(p=>({id:p.uid,name:p.user?.name||"Freelancer",initials:(p.user?.name||"F").slice(0,2).toUpperCase(),role:p.headline||"Freelancer",averageScore:p.skills?.length?Math.round(p.skills.reduce((a,s)=>a+s.score,0)/p.skills.length):0,skills:(p.skills||[]).map(s=>({name:s.name,score:s.score}))})))).catch(()=>{});},[]);
  const people=freelancers.filter(p=>saved.includes(p.id));
  return <><PageTitle title="Shortlist" subtitle="Freelancers you have saved for future hiring decisions."/><div className="freelancer-list">{people.length?people.map(p=><article className="freelancer-result panel" key={p.id}><div className="freelancer-result-main"><div className="avatar">{p.initials}</div><div><h3>{p.name} <VerifiedBadge/></h3><p>{p.role}</p><div className="tag-row">{p.skills.map(s=><span key={s.name}>{s.name} {s.score}</span>)}</div></div></div><div className="result-score"><strong>{p.averageScore}</strong><small>Average score</small></div><div className="result-actions"><Link className="btn primary" to={`/client/freelancer/${p.id}`}>View profile</Link><button className="btn" onClick={()=>setSaved(old=>old.filter(id=>id!==p.id))}>Remove</button></div></article>):<div className="panel empty-state"><Bookmark size={32}/><h3>Your shortlist is empty</h3><p>Save freelancers from the search page to see them here.</p><Link className="btn primary" to="/client">Find freelancers</Link></div>}</div></>;
}

export function ClientSettingsPage() {
  const {notify}=useApp();
  const [form,setForm]=useState({name:"",company:"",email:"",visibility:"Private",updates:true});
  useEffect(()=>{apiRequest("client/settings").then(setForm).catch(()=>{});},[]);
  function update(k,v){setForm(old=>({...old,[k]:v}));}
  return <><PageTitle title="Settings" subtitle="Manage your client profile and preferences."/><section className="panel settings-panel"><h2>Client profile</h2><form className="stack-form" onSubmit={async e=>{e.preventDefault();try{await apiRequest("client/settings",{method:"PUT",body:JSON.stringify(form)});notify("Settings saved.");}catch(error){notify(error.message);}}}><label>Full name<input value={form.name} onChange={e=>update("name",e.target.value)} required/></label><label>Company name<input value={form.company} onChange={e=>update("company",e.target.value)}/></label><label>Email address<input type="email" value={form.email} onChange={e=>update("email",e.target.value)} required/></label><label>Profile visibility<select value={form.visibility} onChange={e=>update("visibility",e.target.value)}><option>Private</option><option>Visible to freelancers</option></select></label><label className="check-label"><input type="checkbox" checked={form.updates} onChange={e=>update("updates",e.target.checked)}/> Receive product and account updates</label><button className="btn primary">Save settings</button></form></section></>;
}
