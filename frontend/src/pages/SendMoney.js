import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { sendMoney } from '@/api';
import { toast } from 'sonner';

function SendMoney({ user }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [phone, setPhone] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSend = async (e) => {
    e.preventDefault();
    
    if (!phone || !amount || parseFloat(amount) <= 0) {
      toast.error(t('enter_amount'));
      return;
    }

    setLoading(true);
    try {
      await sendMoney(phone, parseFloat(amount));
      toast.success(t('transaction_successful'));
      navigate('/');
    } catch (error) {
      if (error.response?.status === 400) {
        toast.error(t('insufficient_balance'));
      } else if (error.response?.status === 404) {
        toast.error('Recipient not found');
      } else {
        toast.error(t('error'));
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-md mx-auto">
        <button
          onClick={() => navigate('/')}
          className="text-brand-primary mb-6 flex items-center gap-2 hover:text-brand-dark"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t('back')}
        </button>

        <div className="bg-white rounded-2xl shadow-xl p-8">
          <div className="text-center mb-6">
            <div className="w-16 h-16 bg-brand-light/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-brand-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-800">{t('send_money')}</h1>
          </div>

          <form onSubmit={handleSend}>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">{t('recipient_phone')}</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="05xxxxxxxx"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-primary focus:outline-none"
                data-testid="recipient-phone-input"
              />
            </div>

            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">{t('amount')}</label>
              <input
                type="number"
                step="0.01"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-primary focus:outline-none text-2xl"
                data-testid="amount-input"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-primary text-white py-4 rounded-xl font-semibold text-lg hover:bg-brand-dark transition disabled:opacity-50"
              data-testid="send-button"
            >
              {loading ? '...' : t('send')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default SendMoney;