import { NavLink, useNavigate } from "react-router-dom";
import { useApp } from "../context/AppContext";
import { Brand } from "./Shared";
import {
  LayoutDashboard, UserRound, FolderKanban, Code2, ClipboardList,
  FileBarChart, Award, History, Search, GitCompareArrows, Bookmark,
  Settings, Users, Tags, BookOpen, BadgeCheck, BarChart3, LogOut
} from "lucide-react";

const roleLinks = {
  freelancer: [
    {to:"/freelancer",label:"Dashboard",icon:LayoutDashboard,end:true},
    {to:"/freelancer/profile",label:"My Profile",icon:UserRound},
    {to:"/freelancer/portfolio",label:"Portfolio",icon:FolderKanban},
    {to:"/freelancer/skills",label:"Skills",icon:Code2},
    {to:"/freelancer/assessments",label:"Assessments",icon:ClipboardList},
    {to:"/freelancer/reports",label:"Skill Reports",icon:FileBarChart},
    {to:"/freelancer/certificates",label:"Certificates",icon:Award},
    {to:"/freelancer/history",label:"History",icon:History}
  ],
  client: [
    {to:"/client",label:"Find Freelancers",icon:Search,end:true},
    {to:"/client/compare",label:"Compare",icon:GitCompareArrows},
    {to:"/client/shortlist",label:"Shortlist",icon:Bookmark},
    {to:"/client/settings",label:"Settings",icon:Settings}
  ],
  admin: [
    {to:"/admin",label:"Overview",icon:LayoutDashboard,end:true},
    {to:"/admin/users",label:"Users",icon:Users},
    {to:"/admin/skills",label:"Skills",icon:Tags},
    {to:"/admin/assessments",label:"Assessments",icon:ClipboardList},
    {to:"/admin/questions",label:"Questions",icon:BookOpen},
    {to:"/admin/certificates",label:"Certificates",icon:BadgeCheck},
    {to:"/admin/analytics",label:"Analytics",icon:BarChart3}
  ]
};

export default function Sidebar() {
  const {user,logout} = useApp();
  const navigate = useNavigate();
  const role = user?.role || "freelancer";
  const roleLabel = role === "client" ? "Client account" : role === "admin" ? "Admin account" : "Freelancer account";
  return <aside className="sidebar">
    <Brand />
    <nav className="side-nav" aria-label={`${role} navigation`}>
      {roleLinks[role].map(({to,label,icon:Icon,end}) =>
        <NavLink key={to} to={to} end={end} className={({isActive})=>`nav-link ${isActive?"active":""}`}>
          <Icon size={17}/><span>{label}</span>
        </NavLink>
      )}
    </nav>
    <div className="sidebar-bottom">
      <div className="role-switch"><span>{roleLabel}</span></div>
      <button className="logout-link" onClick={()=>{logout();navigate("/");}}><LogOut size={15}/> Log out</button>
    </div>
  </aside>;
}
