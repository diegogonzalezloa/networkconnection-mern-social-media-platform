// Import
import { Routes, Route, Navigate } from 'react-router';
import Authentication from './pages/auth';
import Verification from './pages/auth/verification';
import Layout from './Layout';
import Feed from './pages/feed';
import NotFound from './pages/not-found';

/** Entry SPA browser page */
export default function App() {
  return (
    <Routes>
      <Route index element={<Navigate to="/auth" replace />} />
      <Route element={<Layout />}>
        <Route path="feed" element={<Feed />} />
      </Route>
      <Route path="auth">
        <Route index element={<Authentication />} />
        <Route path="verification" element={<Verification />} />
      </Route>
      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
