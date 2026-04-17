import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Login from './screens/auth/Login';
import Register from './screens/auth/Register';
import Welcome from './screens/onboarding/Welcome';
import ProfileSelect from './screens/profiles/ProfileSelect';
import Dashboard from './screens/dashboard/Dashboard';
import AddChild from './screens/child/AddChildStepper';
import ChildProfile from './screens/child/ChildProfile';
import Assessment from './screens/assessment/Assessment';

function PrivateRoute({ children }: { children: React.ReactNode }) {
  const token = localStorage.getItem('token');
  return token ? <>{children}</> : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/welcome" element={<PrivateRoute><Welcome /></PrivateRoute>} />
        <Route path="/profiles" element={<PrivateRoute><ProfileSelect /></PrivateRoute>} />
        <Route path="/dashboard" element={<PrivateRoute><Dashboard /></PrivateRoute>} />
        <Route path="/child/add" element={<PrivateRoute><AddChild /></PrivateRoute>} />
        <Route path="/child/:id" element={<PrivateRoute><ChildProfile /></PrivateRoute>} />
        <Route path="/assessment/:id" element={<PrivateRoute><Assessment /></PrivateRoute>} />
        <Route path="/" element={<Navigate to={localStorage.getItem('token') ? '/profiles' : '/login'} replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
