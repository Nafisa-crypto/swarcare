import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Documents from './pages/Documents';
import CarePlan from './pages/CarePlan';
import Medicines from './pages/Medicines';
import Monitoring from './pages/Monitoring';
import CareGuides from './pages/CareGuides';
import Records from './pages/Records';
import FollowUp from './pages/FollowUp';
import VoiceAssistant from './pages/VoiceAssistant';
import Notifications from './pages/Notifications';
import Settings from './pages/Settings';
import PrescriptionCompare from './pages/PrescriptionCompare';
import { AppProvider } from './context/AppContext';

function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard"    element={<Dashboard />} />
            <Route path="documents"    element={<Documents />} />
            <Route path="care-plan"    element={<CarePlan />} />
            <Route path="medicines"    element={<Medicines />} />
            <Route path="monitoring"   element={<Monitoring />} />
            <Route path="care-guides"  element={<CareGuides />} />
            <Route path="records"      element={<Records />} />
            <Route path="compare"      element={<PrescriptionCompare />} />
            <Route path="follow-up"    element={<FollowUp />} />
            <Route path="voice"        element={<VoiceAssistant />} />
            <Route path="notifications" element={<Notifications />} />
            <Route path="settings"     element={<Settings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AppProvider>
  );
}

export default App;
