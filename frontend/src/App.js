import { useState, useEffect } from 'react';
import '@/App.css';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import '@/i18n';
import { getCurrentUser, removeToken } from '@/api';
import { Toaster } from 'sonner';

// Pages
import AuthPage from '@/pages/AuthPage';
import Dashboard from '@/pages/Dashboard';
import SendMoney from '@/pages/SendMoney';
import ReceiveMoney from '@/pages/ReceiveMoney';
import WalletTemplates from '@/pages/WalletTemplates';
import CreateRafd from '@/pages/CreateRafd';
import RafdDetails from '@/pages/RafdDetails';
import MyRafds from '@/pages/MyRafds';
import ManagedRafds from '@/pages/ManagedRafds';
import ParticipatingRafds from '@/pages/ParticipatingRafds';
import AllRafds from '@/pages/AllRafds';
import Notifications from '@/pages/Notifications';
import Settings from '@/pages/Settings';
import WithdrawPage from '@/pages/WithdrawPage';

function App() {
  const { i18n } = useTranslation();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    // Set document direction based on language
    document.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
  }, [i18n.language]);

  const checkAuth = async () => {
    try {
      const response = await getCurrentUser();
      setUser(response.data);
      // Set user's preferred language
      if (response.data.language) {
        i18n.changeLanguage(response.data.language);
      }
    } catch (error) {
      console.log('Not authenticated');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    removeToken();
    setUser(null);
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-teal-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
      </div>
    );
  }

  return (
    <div className="App min-h-screen bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-gray-900 dark:to-gray-800">
      <Toaster position="top-center" richColors />
      <BrowserRouter>
        <Routes>
          <Route
            path="/auth"
            element={!user ? <AuthPage onLogin={checkAuth} /> : <Navigate to="/" />}
          />
          <Route
            path="/"
            element={user ? <Dashboard user={user} onLogout={handleLogout} /> : <Navigate to="/auth" />}
          />
          <Route
            path="/send"
            element={user ? <SendMoney user={user} /> : <Navigate to="/auth" />}
          />
          <Route
            path="/receive"
            element={user ? <ReceiveMoney user={user} /> : <Navigate to="/auth" />}
          />
          <Route
            path="/wallet-templates"
            element={user ? <WalletTemplates user={user} /> : <Navigate to="/auth" />}
          />
          <Route
            path="/create-rafd"
            element={user ? <CreateRafd user={user} /> : <Navigate to="/auth" />}
          />
          <Route
            path="/rafd/:id"
            element={user ? <RafdDetails user={user} /> : <Navigate to="/auth" />}
          />
          <Route
            path="/my-rafds"
            element={user ? <MyRafds user={user} /> : <Navigate to="/auth" />}
          />
          <Route
            path="/managed-rafds"
            element={user ? <ManagedRafds user={user} /> : <Navigate to="/auth" />}
          />
          <Route
            path="/participating-rafds"
            element={user ? <ParticipatingRafds user={user} /> : <Navigate to="/auth" />}
          />
          <Route
            path="/all-rafds"
            element={user ? <AllRafds user={user} /> : <Navigate to="/auth" />}
          />
          <Route
            path="/notifications"
            element={user ? <Notifications user={user} /> : <Navigate to="/auth" />}
          />
          <Route
            path="/settings"
            element={user ? <Settings user={user} onUpdate={checkAuth} /> : <Navigate to="/auth" />}
          />
          <Route
            path="/withdraw"
            element={user ? <WithdrawPage user={user} onUpdate={checkAuth} /> : <Navigate to="/auth" />}
          />
        </Routes>
      </BrowserRouter>
    </div>
  );
}

export default App;