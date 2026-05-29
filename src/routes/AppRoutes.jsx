import { Routes, Route, Navigate } from 'react-router-dom';
import PublicRoute from './PublicRoute';
import PrivateRoute from './PrivateRoute';
import MainLayout from '../layouts/MainLayout';
import Dashboard from '../pages/Dashboard';
import Users from '../pages/Users';
import Login from '../pages/Login';
import Register from '../pages/Register';
import SettingsProfile from '../pages/SettingsProfile';
import SettingsTeam from '../pages/SettingsTeam';
import SettingsBilling from '../pages/SettingsBilling';
import Projects from '../pages/Projects';
import ProjectSettings from '../pages/ProjectSettings';
import ProjectKanban from '../pages/ProjectKanban';
import ProjectBacklog from '../pages/ProjectBacklog';
import AcceptInvite from '../pages/AcceptInvite';

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/invite/:token" element={<AcceptInvite />} />
      <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
      <Route path="/" element={<PrivateRoute><MainLayout><Dashboard /></MainLayout></PrivateRoute>} />
      <Route path="/users" element={<PrivateRoute><MainLayout><Users /></MainLayout></PrivateRoute>} />
      <Route path="/settings" element={<PrivateRoute><MainLayout><Navigate to="/settings/team" replace /></MainLayout></PrivateRoute>} />
      <Route path="/settings/profile" element={<PrivateRoute><MainLayout><SettingsProfile /></MainLayout></PrivateRoute>} />
      <Route path="/settings/team" element={<PrivateRoute><MainLayout><SettingsTeam /></MainLayout></PrivateRoute>} />
      <Route path="/settings/billing" element={<PrivateRoute><MainLayout><SettingsBilling /></MainLayout></PrivateRoute>} />
      <Route path="/projects" element={<PrivateRoute><MainLayout><Projects /></MainLayout></PrivateRoute>} />
      <Route path="/projects/:id/board" element={<PrivateRoute><MainLayout><ProjectKanban /></MainLayout></PrivateRoute>} />
      <Route path="/projects/:id/backlog" element={<PrivateRoute><MainLayout><ProjectBacklog /></MainLayout></PrivateRoute>} />
      <Route path="/project/:id/settings" element={<PrivateRoute><MainLayout><ProjectSettings /></MainLayout></PrivateRoute>} />
    </Routes>
  );
}