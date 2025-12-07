import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { getParticipatingRafds } from '@/api';

function ParticipatingRafds({ user }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [rafds, setRafds] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadRafds();
  }, []);

  const loadRafds = async () => {
    try {
      const response = await getParticipatingRafds();
      setRafds(response.data);
    } catch (error) {
      console.error('Failed to load rafds', error);
    } finally {
      setLoading(false);
    }
  };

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
        <div className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-3xl p-8 mb-6 shadow-xl">
          <h1 className="text-4xl font-bold mb-2">الرفدات المشارك فيها</h1>
          <p className="text-purple-100 mb-4">الرفدات التي ساهمت فيها</p>
          <div className="flex items-center gap-4">
            <div>
              <p className="text-sm text-purple-100">عدد الرفدات</p>
              <p className="text-3xl font-bold">{rafds.length}</p>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          </div>
        ) : rafds.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">لم تشارك في أي رفدة بعد</h3>
            <p className="text-gray-500">قم بزيارة رفدة الأصدقاء والعائلة للمساهمة</p>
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
                    <div>
                      <h3 className="text-xl font-bold text-gray-800 mb-1">{rafd.name}</h3>
                      <p className="text-gray-600 text-sm line-clamp-2">{rafd.purpose}</p>
                      <p className="text-sm text-gray-500 mt-1">منشئ الرفدة: {rafd.creator_name}</p>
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
                        className="bg-gradient-to-r from-purple-500 to-indigo-500 h-3 rounded-full transition-all"
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <span className="text-2xl font-bold text-purple-600">{rafd.current_amount.toFixed(2)}</span>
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

export default ParticipatingRafds;
