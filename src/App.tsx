import { Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Protected } from './components/Protected';
import Login from './pages/Login';
import Dashboard from './pages/Dashboard';
import Leads from './pages/Leads';
import Projects from './pages/Projects';
import ProjectDetail from './pages/ProjectDetail';
import Approvals from './pages/Approvals';
import Workflows from './pages/Workflows';
import Audit from './pages/Audit';

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route element={<Protected><Layout /></Protected>}>
        <Route index element={<Dashboard />} />
        <Route path="leads" element={<Leads />} />
        <Route path="projects" element={<Projects />} />
        <Route path="projects/:id" element={<ProjectDetail />} />
        <Route path="approvals" element={<Approvals />} />
        <Route path="workflows" element={<Protected permission="workflow:view"><Workflows /></Protected>} />
        <Route path="audit" element={<Protected permission="audit:view"><Audit /></Protected>} />
      </Route>
    </Routes>
  );
}
