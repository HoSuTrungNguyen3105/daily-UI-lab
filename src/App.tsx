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
import Concepts from './pages/lab/Concepts';
import ConceptDetail from './pages/lab/ConceptDetail';

export default function App() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Discover />} />
        <Route path="/daily" element={<Daily />} />
        <Route path="/gallery" element={<Gallery />} />
        <Route path="/concepts" element={<Concepts />} />
        <Route path="/concepts/:slug" element={<ConceptDetail />} />
        <Route path="/components/:id" element={<Detail />} />
        <Route path="/generator" element={<Generator />} />
        <Route path="/playground" element={<Playground />} />
        <Route path="/favorites" element={<Favorites />} />
        <Route path="/history" element={<History />} />
        <Route path="/automation" element={<Automation />} />
        <Route path="/settings" element={<Settings />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
