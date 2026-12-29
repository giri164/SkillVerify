import { Link } from "react-router-dom";
import { Check, ShieldCheck } from "lucide-react";

export function Brand({light=false}) {
  return <div className={`brand ${light ? "brand-light" : ""}`}><span className="brand-icon"><Check size={16}/></span> SkillVerify</div>;
}

export function LevelBadge({level}) {
  const value = (level || "Beginner").toLowerCase();
  return <span className={`level-badge ${value}`}>{level}</span>;
}

export function VerifiedBadge() {
  return <span className="verified-badge"><ShieldCheck size={13}/> Verified</span>;
}

export function StatCard({label,value,caption,icon:Icon}) {
  return <div className="stat-card">
    <div className="stat-top"><span>{label}</span>{Icon && <Icon size={16}/>}</div>
    <strong>{value}</strong>{caption && <small>{caption}</small>}
  </div>;
}

export function PageTitle({title,subtitle,action}) {
  return <div className="page-title"><div><h1>{title}</h1><p>{subtitle}</p></div>{action}</div>;
}

export function EmptyState({title,description,action}) {
  return <div className="empty-state"><h3>{title}</h3><p>{description}</p>{action}</div>;
}

export function ProgressBar({value}) {
  return <div className="progress-track"><span style={{width:`${Math.max(0,Math.min(100,value))}%`}} /></div>;
}

export function MetricRing({score}) {
  return <div className="metric-ring" style={{"--score":`${score}%`}}><strong>{score}</strong><small>out of 100</small></div>;
}
