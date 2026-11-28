import { Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import Discover from './pages/lab/Discover';
import Daily from './pages/lab/Daily';
import Gallery from './pages/lab/Gallery';
import Detail from './pages/lab/Detail';
import Generator from './pages/lab/Generator';
import Playground from './pages/lab/Playground';
import Favorites from './pages/lab/Favorites';
import History from './pages/lab/History';
import Automation from './pages/lab/Automation';
import Settings from './pages/lab/Settings';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/daily-ui-lab" replace />} />
      <Route element={<Layout />}>
        <Route path="/daily-ui-lab" element={<Discover />} />
        <Route path="/daily-ui-lab/daily" element={<Daily />} />
        <Route path="/daily-ui-lab/gallery" element={<Gallery />} />
        <Route path="/daily-ui-lab/components/:id" element={<Detail />} />
        <Route path="/daily-ui-lab/generator" element={<Generator />} />
        <Route path="/daily-ui-lab/playground" element={<Playground />} />
        <Route path="/daily-ui-lab/favorites" element={<Favorites />} />
        <Route path="/daily-ui-lab/history" element={<History />} />
        <Route path="/daily-ui-lab/automation" element={<Automation />} />
        <Route path="/daily-ui-lab/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/daily-ui-lab" replace />} />
    </Routes>
  );
}
