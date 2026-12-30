import { Navigate, Route, Routes, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { useApp } from "./context/AppContext";
import AppShell from "./components/AppShell";
import { Landing, AuthPage } from "./pages/PublicPages";
import {
  FreelancerDashboard, ProfilePage, SkillsPage, AssessmentsPage, AssessmentPage,
  ReportsPage, CertificatesPage, HistoryPage
} from "./pages/FreelancerPages";
import {
  FindFreelancersPage, ComparePage, FreelancerDetailPage, ShortlistPage, ClientSettingsPage
} from "./pages/ClientPages";
import {
  AdminDashboard, AdminUsersPage, AdminSkillsPage, AdminAssessmentsPage,
  AdminQuestionsPage, AdminCertificatesPage, AdminAnalyticsPage
} from "./pages/AdminPages";

function RoleGuard({role,children}) {
  const {user,authReady}=useApp();
  const location=useLocation();
  if(!authReady) return <div className="loading-screen">Loading your secure session…</div>;
  if(!user) return <Navigate to="/login" replace state={{from:location.pathname}}/>;
  if(user.role!==role) return <Navigate to={user.role==="client"?"/client":user.role==="admin"?"/admin":"/freelancer"} replace/>;
  return children;
}
function ProtectedShell({role}) {
  return <RoleGuard role={role}><AppShell/></RoleGuard>;
}

export default function App() {
  const {user,authReady}=useApp();
  useEffect(()=>{document.title="SkillVerify";},[]);
  return <Routes>
    <Route path="/" element={<Landing/>}/>
    <Route path="/login" element={<AuthPage mode="login"/>}/>
    <Route path="/register" element={<AuthPage mode="register"/>}/>
    <Route path="/freelancer" element={<ProtectedShell role="freelancer"/>}>
      <Route index element={<FreelancerDashboard/>}/>
      <Route path="profile" element={<ProfilePage/>}/>
      <Route path="portfolio" element={<ProfilePage/>}/>
      <Route path="skills" element={<SkillsPage/>}/>
      <Route path="assessments" element={<AssessmentsPage/>}/>
      <Route path="assessment/:skill" element={<AssessmentPage/>}/>
      <Route path="reports" element={<ReportsPage/>}/>
      <Route path="certificates" element={<CertificatesPage/>}/>
      <Route path="history" element={<HistoryPage/>}/>
    </Route>
    <Route path="/client" element={<ProtectedShell role="client"/>}>
      <Route index element={<FindFreelancersPage/>}/>
      <Route path="compare" element={<ComparePage/>}/>
      <Route path="shortlist" element={<ShortlistPage/>}/>
      <Route path="settings" element={<ClientSettingsPage/>}/>
      <Route path="freelancer/:id" element={<FreelancerDetailPage/>}/>
    </Route>
    <Route path="/admin" element={<ProtectedShell role="admin"/>}>
      <Route index element={<AdminDashboard/>}/>
      <Route path="users" element={<AdminUsersPage/>}/>
      <Route path="skills" element={<AdminSkillsPage/>}/>
      <Route path="assessments" element={<AdminAssessmentsPage/>}/>
      <Route path="questions" element={<AdminQuestionsPage/>}/>
      <Route path="certificates" element={<AdminCertificatesPage/>}/>
      <Route path="analytics" element={<AdminAnalyticsPage/>}/>
    </Route>
    <Route path="*" element={!authReady?<div className="loading-screen">Loading your secure session…</div>:<Navigate to={user?(user.role==="client"?"/client":user.role==="admin"?"/admin":"/freelancer"):"/"} replace/>}/>
  </Routes>;
}
