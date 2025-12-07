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
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-brand-bg to-brand-light/20 dark:from-brand-dark dark:to-gray-900">
      <div className="w-full max-w-md">
        {/* Logo/Brand */}
        <div className="text-center mb-8">
          <div className="inline-block mb-4">
            <img 
              src="/logo.png" 
              alt="REFDPAY Logo" 
              className="w-32 h-32 rounded-2xl shadow-lg object-cover"
            />
          </div>
          <h1 className="text-4xl font-bold text-brand-dark dark:text-brand-light mb-2">REFDPAY</h1>
          <p className="text-brand-primary dark:text-brand-light">محفظتك الإلكترونية الاجتماعية</p>
        </div>

        {/* Auth Card */}
        <div className="bg-white dark:bg-brand-dark/50 rounded-3xl shadow-xl p-8 border border-brand-light/20 dark:border-brand-light/10">
          {step === 'phone' ? (
            <form onSubmit={handleSendOTP}>
              <h2 className="text-2xl font-bold text-gray-800 dark:text-gray-100 mb-6 text-center">{t('login')}</h2>
              <div className="mb-6">
                <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                  {t('phone_number')}
                </label>
                <input
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="05xxxxxxxx"
                  className="w-full px-4 py-3 border-2 border-brand-light/30 dark:border-brand-light/20 dark:bg-brand-dark/70 dark:text-white rounded-xl focus:border-brand-primary dark:focus:border-brand-light focus:outline-none transition"
                  data-testid="phone-input"
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-primary text-white py-3 rounded-xl font-semibold hover:bg-brand-primary-hover transition disabled:opacity-50 shadow-lg shadow-brand-primary/30"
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
                className="text-brand-primary dark:text-brand-light mb-4 hover:text-brand-primary-hover dark:hover:text-brand-light-hover"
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
                <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                  {t('enter_code')}
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                  placeholder="123456"
                  maxLength={6}
                  className="w-full px-4 py-3 border-2 border-brand-light/30 dark:border-brand-light/20 dark:bg-brand-dark/70 dark:text-white rounded-xl focus:border-brand-primary dark:focus:border-brand-light focus:outline-none transition text-center text-2xl tracking-widest"
                  data-testid="otp-input"
                />
              </div>

              <div className="mb-6">
                <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                  {t('name')} (للمستخدمين الجدد)
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t('enter_name')}
                  className="w-full px-4 py-3 border-2 border-brand-light/30 dark:border-brand-light/20 dark:bg-brand-dark/70 dark:text-white rounded-xl focus:border-brand-primary dark:focus:border-brand-light focus:outline-none transition"
                  data-testid="name-input"
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-brand-primary text-white py-3 rounded-xl font-semibold hover:bg-brand-primary-hover transition disabled:opacity-50 shadow-lg shadow-brand-primary/30"
                data-testid="verify-button"
              >
                {loading ? '...' : t('verify')}
              </button>
            </form>
          )}
        </div>

        {/* Footer with emotional message */}
        <div className="mt-12 mb-8">
          <div className="flex flex-col items-center justify-center py-6">
            {/* Decorative line */}
            <div className="w-32 h-0.5 bg-gradient-to-r from-transparent via-brand-accent to-transparent mb-6"></div>
            
            {/* Main message with icon */}
            <div className="flex items-center gap-3">
              <svg className="w-6 h-6 text-brand-accent dark:text-brand-accent animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
              <p className="text-lg font-semibold bg-gradient-to-r from-brand-primary to-brand-light dark:from-brand-light dark:to-brand-accent bg-clip-text text-transparent">
                من مكة تبدأ القصة
              </p>
              <svg className="w-6 h-6 text-brand-accent dark:text-brand-accent animate-pulse" fill="currentColor" viewBox="0 0 20 20">
                <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
              </svg>
            </div>
            
            {/* Decorative line */}
            <div className="w-32 h-0.5 bg-gradient-to-r from-transparent via-brand-accent to-transparent mt-6"></div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default AuthPage;