import { Navigate, Route, Routes } from 'react-router-dom';
import FirebaseSetup from './components/FirebaseSetup';
import { isFirebaseConfigured } from './lib/firebase';
import AdminPage from './pages/AdminPage';
import HomePage from './pages/HomePage';

export default function App() {
  if (!isFirebaseConfigured) {
    return <FirebaseSetup />;
  }

  return (
    <Routes>
      <Route path="/" element={<HomePage />} />
      <Route path="/admin" element={<AdminPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
