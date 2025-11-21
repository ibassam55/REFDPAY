import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { sendOTP, verifyOTP, setToken } from '@/api';
import { toast } from 'sonner';

function AuthPage({ onLogin }) {
  const { t } = useTranslation();
  const [step, setStep] = useState('phone'); // 'phone' or 'verify'
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [name, setName] = useState('');
  const [demoCode, setDemoCode] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendOTP = async (e) => {
    e.preventDefault();
    if (!phone || phone.length < 10) {
      toast.error('Please enter a valid phone number');
      return;
    }

    setLoading(true);
    try {
      const response = await sendOTP(phone);
      setDemoCode(response.data.demo_code);
      setStep('verify');
      toast.success(t('send_code') + ' ✓');
    } catch (error) {
      toast.error('Failed to send OTP');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    if (!code || code.length !== 6) {
      toast.error('Please enter 6-digit code');
      return;
    }

    setLoading(true);
    try {
      const response = await verifyOTP(phone, code, name || undefined);
      setToken(response.data.token);
      toast.success('Login successful!');
      onLogin();
    } catch (error) {
      if (error.response?.status === 400 && error.response?.data?.detail?.includes('Name required')) {
        toast.error('Please enter your name for first-time registration');
      } else {
        toast.error('Invalid code or expired');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <div className="inline-block p-4 bg-emerald-600 rounded-2xl mb-4">
            <svg className="w-12 h-12 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <h1 className="text-4xl font-bold text-emerald-900 mb-2">Rafda Pay</h1>
          <p className="text-emerald-700">محفظتك الإلكترونية الاجتماعية</p>
        </div>

        {/* Auth Card */}
        <div className="bg-white rounded-3xl shadow-xl p-8">
          {step === 'phone' ? (
            <form onSubmit={handleSendOTP}>
              <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">{t('login')}</h2>
              <div className="mb-6">
                <label className="block text-gray-700 font-medium mb-2">
                  {t('phone_number')}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05xxxxxxxx"
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none transition"
                  data-testid="phone-input"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 transition disabled:opacity-50"
                data-testid="send-otp-button"
              >
                {loading ? '...' : t('send_code')}
              </button>
            </form>
          ) : (
            <form onSubmit={handleVerifyOTP}>
              <button
                type="button"
                onClick={() => setStep('phone')}
                className="text-emerald-600 mb-4 hover:text-emerald-700"
              >
                ← {t('back')}
              </button>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">{t('verify_code')}</h2>
              <p className="text-gray-600 mb-6">تم إرسال الرمز إلى {phone}</p>
              
              {demoCode && (
                <div className="mb-4 p-3 bg-yellow-50 border border-yellow-200 rounded-lg text-center">
                  <p className="text-sm text-yellow-800">Demo Code: <span className="font-bold text-lg">{demoCode}</span></p>
                </div>
              )}

              <div className="mb-4">
                <label className="block text-gray-700 font-medium mb-2">
                  {t('enter_code')}
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  maxLength={6}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none transition text-center text-2xl tracking-widest"
                  data-testid="otp-input"
                />
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 font-medium mb-2">
                  {t('name')} (للمستخدمين الجدد)
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('enter_name')}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none transition"
                  data-testid="name-input"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 transition disabled:opacity-50"
                data-testid="verify-button"
              >
                {loading ? '...' : t('verify')}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default AuthPage;