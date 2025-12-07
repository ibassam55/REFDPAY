import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useNavigate } from 'react-router-dom';
import { getMyRafds, getParticipatingRafds } from '@/api';

function AllRafds({ user }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [managedRafds, setManagedRafds] = useState([]);
  const [participatingRafds, setParticipatingRafds] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('all'); // 'all', 'managed', 'participating'

  useEffect(() => {
    loadRafds();
  }, []);

  const loadRafds = async () => {
    try {
      const [managedRes, participatingRes] = await Promise.all([
        getMyRafds(),
        getParticipatingRafds()
      ]);
      setManagedRafds(managedRes.data);
      setParticipatingRafds(participatingRes.data);
    } catch (error) {
      console.error('Failed to load rafds', error);
    } finally {
      setLoading(false);
    }
  };

  const allRafds = [...managedRafds, ...participatingRafds];
  const filteredRafds = 
    filter === 'all' ? allRafds :
    filter === 'managed' ? managedRafds :
    participatingRafds;

  const totalBalance = managedRafds.reduce((sum, rafd) => sum + rafd.current_amount, 0);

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
        <div className="bg-gradient-to-r from-amber-600 to-orange-600 text-white rounded-3xl p-8 mb-6 shadow-xl">
          <h1 className="text-4xl font-bold mb-2">جميع الرفدات</h1>
          <p className="text-amber-100 mb-4">الرفدات المدارة والمشارك فيها</p>
          <div className="grid grid-cols-3 gap-4">
            <div>
              <p className="text-sm text-amber-100">المدارة</p>
              <p className="text-2xl font-bold">{managedRafds.length}</p>
            </div>
            <div>
              <p className="text-sm text-amber-100">المشارك فيها</p>
              <p className="text-2xl font-bold">{participatingRafds.length}</p>
            </div>
            <div>
              <p className="text-sm text-amber-100">الإجمالي</p>
              <p className="text-2xl font-bold">{allRafds.length}</p>
            </div>
          </div>
        </div>

        {/* Filter Tabs */}
        <div className="flex gap-2 mb-6 bg-white rounded-2xl p-2 shadow-md">
          <button
            onClick={() => setFilter('all')}
            className={`flex-1 py-3 rounded-xl font-semibold transition ${
              filter === 'all' 
                ? 'bg-amber-600 text-white' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
            data-testid="filter-all"
          >
            الكل ({allRafds.length})
          </button>
          <button
            onClick={() => setFilter('managed')}
            className={`flex-1 py-3 rounded-xl font-semibold transition ${
              filter === 'managed' 
                ? 'bg-amber-600 text-white' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
            data-testid="filter-managed"
          >
            المدارة ({managedRafds.length})
          </button>
          <button
            onClick={() => setFilter('participating')}
            className={`flex-1 py-3 rounded-xl font-semibold transition ${
              filter === 'participating' 
                ? 'bg-amber-600 text-white' 
                : 'text-gray-600 hover:bg-gray-100'
            }`}
            data-testid="filter-participating"
          >
            المشارك فيها ({participatingRafds.length})
          </button>
        </div>

        {loading ? (
          <div className="flex justify-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600"></div>
          </div>
        ) : filteredRafds.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-md p-12 text-center">
            <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-10 h-10 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4" />
              </svg>
            </div>
            <h3 className="text-xl font-semibold text-gray-700 mb-2">لا توجد رفدات</h3>
            <p className="text-gray-500">لم تقم بإنشاء أو المشاركة في أي رفدة بعد</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {filteredRafds.map((rafd) => {
              const progress = (rafd.current_amount / rafd.target_amount) * 100;
              const isManaged = managedRafds.some(r => r.id === rafd.id);
              
              return (
                <Link
                  key={rafd.id}
                  to={`/rafd/${rafd.id}`}
                  className="bg-white rounded-2xl shadow-md p-6 hover:shadow-lg transition"
                  data-testid="rafd-card"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="text-xl font-bold text-gray-800">{rafd.name}</h3>
                        {isManaged && (
                          <span className="px-2 py-1 bg-brand-light/20 text-brand-dark text-xs rounded-full font-semibold">
                            مدير
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 text-sm line-clamp-2">{rafd.purpose}</p>
                      {!isManaged && (
                        <p className="text-sm text-gray-500 mt-1">منشئ: {rafd.creator_name}</p>
                      )}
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
                        className={`h-3 rounded-full transition-all ${
                          isManaged 
                            ? 'bg-gradient-to-r from-brand-primary to-brand-light/100'
                            : 'bg-gradient-to-r from-purple-500 to-indigo-500'
                        }`}
                        style={{ width: `${Math.min(progress, 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="flex justify-between items-center">
                    <div>
                      <span className={`text-2xl font-bold ${isManaged ? 'text-brand-primary' : 'text-purple-600'}`}>
                        {rafd.current_amount.toFixed(2)}
                      </span>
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

export default AllRafds;
