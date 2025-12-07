import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { getMyRafds } from '@/api';
import RafdIcon from '@/components/RafdIcon';

function MyRafds({ user }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [rafds, setRafds] = useState([]);
  const [loading, setLoading] = useState(true);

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

  return (
    <div className="min-h-screen p-6 pb-20">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/')}
          className="text-brand-primary mb-6 flex items-center gap-2 hover:text-brand-dark"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t('back')}
        </button>

        <div className="flex items-center justify-between mb-6">
          <h1 className="text-3xl font-bold text-gray-800">{t('my_rafds')}</h1>
          <Link
            to="/create-rafd"
            className="bg-brand-primary text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-dark transition"
            data-testid="create-new-rafd-button"
          >
            + {t('create')}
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
              to="/create-rafd"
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
                <Link
                  key={rafd.id}
                  to={`/rafd/${rafd.id}`}
                  className="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition"
                  data-testid="rafd-card"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-start gap-3 flex-1">
                      {rafd.icon && (
                        <div className="w-10 h-10 bg-brand-light/20 dark:bg-emerald-900/30 rounded-lg flex items-center justify-center flex-shrink-0">
                          <RafdIcon iconName={rafd.icon} className="w-5 h-5 text-brand-primary dark:text-brand-light" />
                        </div>
                      )}
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-1">{rafd.name}</h3>
                        <p className="text-gray-600 dark:text-gray-400 text-sm line-clamp-2">{rafd.purpose}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                      rafd.status === 'active' ? 'bg-green-100 text-green-700' :
                      rafd.status === 'completed' ? 'bg-blue-100 text-blue-700' :
                      'bg-gray-100 text-gray-700'
                    }`}>
                      {t(rafd.status)}
                    </span>
                  </div>

                  <div className="mb-3">
                    <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-brand-primary to-brand-light/100 h-3 rounded-full transition-all"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-2xl font-bold text-brand-primary">{rafd.current_amount.toFixed(2)}</span>
                      <span className="text-gray-600 text-sm"> / {rafd.target_amount.toFixed(2)} {t('sar')}</span>
                    </div>
                    <span className="text-sm font-semibold text-gray-700">{progress.toFixed(0)}%</span>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default MyRafds;