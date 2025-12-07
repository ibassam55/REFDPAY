import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { getMyRafds, contributeToRafd } from '@/api';
import { toast } from 'sonner';

function ManagedRafds({ user }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [rafds, setRafds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showTopUp, setShowTopUp] = useState(false);
  const [selectedRafd, setSelectedRafd] = useState(null);
  const [topUpAmount, setTopUpAmount] = useState('');

  useEffect(() => {
    loadRafds();
  }, []);

  const loadRafds = async () => {
    try {
      const response = await getMyRafds();
      setRafds(response.data);
    } catch (error) {
      console.error('Failed to load rafds', error);
    } finally {
      setLoading(false);
    }
  };

  const handleTopUp = async () => {
    if (!topUpAmount || parseFloat(topUpAmount) <= 0) {
      toast.error('الرجاء إدخال مبلغ صحيح');
      return;
    }

    setLoading(true);
    try {
      await contributeToRafd(selectedRafd.id, parseFloat(topUpAmount), false);
      toast.success('تم الشحن بنجاح!');
      setShowTopUp(false);
      setTopUpAmount('');
      setSelectedRafd(null);
      loadRafds();
    } catch (error) {
      if (error.response?.status === 400) {
        toast.error('رصيد غير كافٍ');
      } else {
        toast.error('فشل الشحن');
      }
    } finally {
      setLoading(false);
    }
  };

  const totalBalance = rafds.reduce((sum, rafd) => sum + rafd.current_amount, 0);

  return (
    <div className="min-h-screen p-6 pb-20">
      <div className="max-w-6xl mx-auto">
        <button
          onClick={() => navigate('/')}
          className="text-brand-primary mb-6 flex items-center gap-2 hover:text-brand-dark"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t('back')}
        </button>

        {/* Header */}
        <div className="bg-gradient-to-r from-brand-primary to-brand-primary-light text-white rounded-3xl p-8 mb-6 shadow-xl">
          <h1 className="text-4xl font-bold mb-2">الرفدات المدارة</h1>
          <p className="text-brand-light/20 mb-4">الرفدات التي قمت بإنشائها وإدارتها</p>
          <div className="flex items-center gap-4">
            <div>
              <p className="text-sm text-brand-light/20">إجمالي الرصيد</p>
              <p className="text-3xl font-bold">{totalBalance.toFixed(2)} {t('sar')}</p>
            </div>
            <div className="h-12 w-px bg-white/30"></div>
            <div>
              <p className="text-sm text-brand-light/20">عدد الرفدات</p>
              <p className="text-3xl font-bold">{rafds.length}</p>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-6">
          <Link
            to="/wallet-templates"
            className="flex-1 bg-brand-primary text-white py-4 rounded-xl font-semibold hover:bg-brand-dark transition text-center"
            data-testid="create-new-rafd-button"
          >
            + إنشاء رفدة جديدة
          </Link>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
          </div>
        ) : rafds.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">لم تنشئ أي رفدة بعد</h3>
            <p className="text-gray-500 mb-6">ابدأ بإنشاء رفدتك الأولى</p>
            <Link
              to="/wallet-templates"
              className="inline-block bg-brand-primary text-white px-8 py-3 rounded-xl font-semibold hover:bg-brand-dark transition"
            >
              {t('create_rafd')}
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {rafds.map((rafd) => {
              const progress = (rafd.current_amount / rafd.target_amount) * 100;
              return (
                <div
                  key={rafd.id}
                  className="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition"
                  data-testid="rafd-card"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-gray-800 mb-1">{rafd.name}</h3>
                      <p className="text-gray-600 text-sm line-clamp-2">{rafd.purpose}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      rafd.status === 'active' ? 'bg-green-100 text-green-700' :
                      rafd.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {t(rafd.status)}
                    </span>
                  </div>

                  {/* Progress */}
                  <div className="mb-4">
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-brand-primary to-brand-light/100 h-3 rounded-full transition-all"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center mb-4">
                    <div>
                      <span className="text-2xl font-bold text-brand-primary">{rafd.current_amount.toFixed(2)}</span>
                      <span className="text-gray-600 text-sm"> / {rafd.target_amount.toFixed(2)} {t('sar')}</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-700">{progress.toFixed(0)}%</span>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-3">
                    <button
                      onClick={() => {
                        setSelectedRafd(rafd);
                        setShowTopUp(true);
                      }}
                      className="flex-1 bg-blue-600 text-white py-2 rounded-lg font-semibold hover:bg-blue-700 transition"
                      data-testid="quick-topup-button"
                    >
                      ⚡ شحن سريع
                    </button>
                    <Link
                      to={`/rafd/${rafd.id}`}
                      className="flex-1 bg-gray-100 text-gray-700 py-2 rounded-lg font-semibold hover:bg-gray-200 transition text-center"
                    >
                      عرض التفاصيل
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Top Up Modal */}
      {showTopUp && selectedRafd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowTopUp(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold text-gray-800 mb-2">شحن الرفدة</h2>
            <p className="text-gray-600 mb-4">{selectedRafd.name}</p>
            <div className="mb-4">
              <label className="block text-gray-700 font-medium mb-2">المبلغ</label>
              <input
                type="number"
                step="0.01"
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-primary focus:outline-none text-2xl"
                data-testid="topup-amount-input"
              />
              <p className="text-sm text-gray-500 mt-2">رصيدك الحالي: {user.balance?.toFixed(2) || '0.00'} ريال</p>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowTopUp(false)}
                className="flex-1 py-3 border-2 border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition"
              >
                {t('cancel')}
              </button>
              <button
                onClick={handleTopUp}
                disabled={loading}
                className="flex-1 py-3 bg-brand-primary text-white rounded-xl font-semibold hover:bg-brand-dark transition disabled:opacity-50"
                data-testid="confirm-topup-button"
              >
                {loading ? '...' : 'تأكيد'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default ManagedRafds;
