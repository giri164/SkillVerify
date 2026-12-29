import { Outlet } from "react-router-dom";
import { Bell } from "lucide-react";
import { useApp } from "../context/AppContext";
import Sidebar from "./Sidebar";

export default function AppShell() {
  const {user} = useApp();
  const initials = (user?.name || "User").split(" ").map(x=>x[0]).slice(0,2).join("").toUpperCase();
  return <div className="app-shell">
    <Sidebar/>
    <main className="main-content">
      <header className="topbar">
        <div className="mobile-brand">SkillVerify</div>
        <div className="topbar-spacer"/>
        <button className="icon-button" aria-label="Notifications"><Bell size={18}/></button>
        <div className="avatar top-avatar">{initials}</div>
      </header>
      <Outlet/>
    </main>
  </div>;
}
