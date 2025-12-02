import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';
import { getBalance, getTransactions, topUpWallet, getNotifications, getDashboardStats } from '@/api';
import { toast } from 'sonner';
import ThemeLanguageToggle from '@/components/ThemeLanguageToggle';

function Dashboard({ user, onLogout }) {
  const { t } = useTranslation();
  const [balance, setBalance] = useState(0);
  const [transactions, setTransactions] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [stats, setStats] = useState({
    my_balance: 0,
    managed_balance: 0,
    managed_count: 0,
    participating_count: 0,
    total_rafds: 0
  });
  const [showTopUp, setShowTopUp] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [balanceRes, transactionsRes, notificationsRes, statsRes] = await Promise.all([
        getBalance(),
        getTransactions(),
        getNotifications(),
        getDashboardStats()
      ]);
      setBalance(balanceRes.data.balance);
      setTransactions(transactionsRes.data.slice(0, 5));
      setNotifications(notificationsRes.data.filter(n => !n.read).slice(0, 3));
      setStats(statsRes.data);
    } catch (error) {
      console.error('Failed to load data', error);
    }
  };

  const handleTopUp = async () => {
    if (!topUpAmount || parseFloat(topUpAmount) <= 0) {
      toast.error(t('enter_amount'));
      return;
    }

    setLoading(true);
    try {
      await topUpWallet(parseFloat(topUpAmount));
      toast.success(t('transaction_successful'));
      setShowTopUp(false);
      setTopUpAmount('');
      loadData();
    } catch (error) {
      toast.error(t('error'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen pb-20 bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-700 dark:to-teal-700 text-white p-6 rounded-b-3xl shadow-lg">
        <div className="max-w-6xl mx-auto">
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-2xl font-bold">{t('welcome')}, {user.name}</h1>
              <p className="text-emerald-100 dark:text-emerald-200">{user.phone}</p>
            </div>
            <div className="flex items-center gap-2">
              <ThemeLanguageToggle />
              <Link
                to="/notifications"
                className="relative p-2 bg-white/20 dark:bg-gray-700 rounded-full hover:bg-white/30 dark:hover:bg-gray-600 transition"
                data-testid="notifications-icon"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
                {notifications.length > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-xs w-5 h-5 rounded-full flex items-center justify-center">
                    {notifications.length}
                  </span>
                )}
              </Link>
              <Link
                to="/settings"
                className="p-2 bg-white/20 dark:bg-gray-700 rounded-full hover:bg-white/30 dark:hover:bg-gray-600 transition"
                data-testid="settings-icon"
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </Link>
            </div>
          </div>

          {/* Balance Card */}
          <div className="bg-white/10 backdrop-blur-sm rounded-2xl p-6 dark:bg-gray-800/50">
            <p className="text-emerald-100 dark:text-emerald-200 mb-3">{t('my_balance')}</p>
            <div className="mb-4">
              <span className="text-5xl font-bold" data-testid="balance-amount">{balance.toFixed(2)}</span>
              <span className="text-2xl ml-2">{t('sar')}</span>
            </div>
            
            {/* Wallet Action Buttons */}
            <div className="grid grid-cols-2 gap-3 mt-4">
              <button
                onClick={() => setShowTopUp(true)}
                className="bg-white text-emerald-600 dark:bg-gray-700 dark:text-emerald-400 px-4 py-3 rounded-xl font-semibold hover:bg-emerald-50 dark:hover:bg-gray-600 transition flex items-center justify-center gap-2"
                data-testid="top-up-button"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                </svg>
                {t('top_up')}
              </button>
              <Link
                to="/withdraw"
                className="bg-white text-rose-600 dark:bg-gray-700 dark:text-rose-400 px-4 py-3 rounded-xl font-semibold hover:bg-rose-50 dark:hover:bg-gray-600 transition flex items-center justify-center gap-2"
                data-testid="withdraw-button"
              >
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
                سحب
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Wallet Statistics */}
      <div className="max-w-6xl mx-auto px-6 mt-6">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Link
            to="/managed-rafds"
            className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition cursor-pointer group"
            data-testid="managed-balance-card"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-emerald-100 rounded-full flex items-center justify-center group-hover:scale-110 transition">
                <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <span className="text-sm text-gray-600">رصيد الرفدات المدارة</span>
            </div>
            <p className="text-2xl font-bold text-emerald-600" data-testid="managed-balance">{stats.managed_balance.toFixed(2)} {t('sar')}</p>
          </Link>

          <Link
            to="/managed-rafds"
            className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition cursor-pointer group"
            data-testid="managed-count-card"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center group-hover:scale-110 transition">
                <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <span className="text-sm text-gray-600">الرفدات المدارة</span>
            </div>
            <p className="text-2xl font-bold text-blue-600" data-testid="managed-count">{stats.managed_count}</p>
          </Link>

          <Link
            to="/participating-rafds"
            className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition cursor-pointer group"
            data-testid="participating-count-card"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center group-hover:scale-110 transition">
                <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <span className="text-sm text-gray-600">الرفدات المشارك فيها</span>
            </div>
            <p className="text-2xl font-bold text-purple-600" data-testid="participating-count">{stats.participating_count}</p>
          </Link>

          <Link
            to="/all-rafds"
            className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition cursor-pointer group"
            data-testid="total-rafds-card"
          >
            <div className="flex items-center gap-3 mb-2">
              <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center group-hover:scale-110 transition">
                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <span className="text-sm text-gray-600">إجمالي الرفدات</span>
            </div>
            <p className="text-2xl font-bold text-amber-600" data-testid="total-rafds">{stats.total_rafds}</p>
          </Link>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="max-w-6xl mx-auto px-6 mt-6">
        <div className="grid grid-cols-3 gap-4">
          <Link
            to="/send"
            className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition text-center"
            data-testid="send-money-button"
          >
            <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
              </svg>
            </div>
            <p className="font-semibold text-gray-800">{t('send_money')}</p>
          </Link>

          <Link
            to="/receive"
            className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition text-center"
            data-testid="receive-money-button"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m0 0l-4-4m4 4l4-4" />
              </svg>
            </div>
            <p className="font-semibold text-gray-800">{t('receive_money')}</p>
          </Link>

          <Link
            to="/wallet-templates"
            className="bg-white rounded-2xl p-6 shadow-md hover:shadow-lg transition text-center"
            data-testid="create-rafd-button"
          >
            <div className="w-12 h-12 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <p className="font-semibold text-gray-800">{t('create_rafd')}</p>
          </Link>
        </div>
      </div>

      {/* My Rafds Link */}
      <div className="max-w-6xl mx-auto px-6 mt-6">
        <Link
          to="/my-rafds"
          className="block bg-white rounded-2xl p-4 shadow-md hover:shadow-lg transition"
          data-testid="my-rafds-link"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-amber-100 rounded-full flex items-center justify-center">
                <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                </svg>
              </div>
              <span className="font-semibold text-gray-800">{t('my_rafds')}</span>
            </div>
            <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
            </svg>
          </div>
        </Link>
      </div>

      {/* Recent Transactions */}
      <div className="max-w-6xl mx-auto px-6 mt-6">
        <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">{t('recent_transactions')}</h2>
            <span className="text-sm text-gray-500 dark:text-gray-400">آخر 5 عمليات</span>
          </div>
          {transactions.length === 0 ? (
            <p className="text-gray-500 text-center py-8">{t('no_transactions')}</p>
          ) : (
            <div className="space-y-2">
              {transactions.map((tx) => (
                <div key={tx.id} className="flex items-start gap-3 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl hover:bg-gray-100 dark:hover:bg-gray-700 transition" data-testid="transaction-item">
                  <div className={`w-12 h-12 rounded-full flex items-center justify-center flex-shrink-0 ${
                    tx.type === 'topup' ? 'bg-green-100 dark:bg-green-900/30' :
                    tx.type === 'withdraw' ? 'bg-red-100 dark:bg-red-900/30' :
                    tx.type === 'transfer' ? 'bg-blue-100 dark:bg-blue-900/30' : 'bg-purple-100 dark:bg-purple-900/30'
                  }`}>
                    <svg className={`w-6 h-6 ${
                      tx.type === 'topup' ? 'text-green-600 dark:text-green-400' :
                      tx.type === 'withdraw' ? 'text-red-600 dark:text-red-400' :
                      tx.type === 'transfer' ? 'text-blue-600 dark:text-blue-400' : 'text-purple-600 dark:text-purple-400'
                    }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      {tx.type === 'topup' ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                      ) : tx.type === 'withdraw' ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" />
                      ) : tx.type === 'transfer' ? (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
                      ) : (
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      )}
                    </svg>
                  </div>
                  <div className="flex-1 min-w-0">
                    {/* السطر الأول: مسمى العملية */}
                    <p className="font-semibold text-gray-800 dark:text-white text-base leading-tight mb-1 line-clamp-2">
                      {tx.description}
                    </p>
                    {/* السطر الثاني: المبلغ والتاريخ */}
                    <div className="flex items-center justify-between gap-2 mt-2">
                      <span className={`font-bold text-lg ${
                        tx.from_user_id === user.id ? 'text-red-600 dark:text-red-400' : 'text-green-600 dark:text-green-400'
                      }`}>
                        {tx.from_user_id === user.id ? '-' : '+'}{tx.amount.toFixed(2)} {t('sar')}
                      </span>
                      <span className="text-xs text-gray-500 dark:text-gray-400 whitespace-nowrap">
                        {new Date(tx.created_at).toLocaleDateString('ar-SA', { 
                          month: 'short', 
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Top Up Modal */}
      {showTopUp && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowTopUp(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">{t('top_up')}</h2>
            
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">{t('amount')}</label>
              <input
                type="number"
                step="0.01"
                value={topUpAmount}
                onChange={(e) => setTopUpAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none text-2xl"
              />
            </div>

            <div className="flex gap-3">
              <button
                onClick={() => setShowTopUp(false)}
                className="flex-1 py-3 bg-gray-100 text-gray-700 rounded-xl font-semibold hover:bg-gray-200 transition"
              >
                {t('cancel')}
              </button>
              <button
                onClick={handleTopUp}
                disabled={loading}
                className="flex-1 py-3 bg-emerald-600 text-white rounded-xl font-semibold hover:bg-emerald-700 transition disabled:opacity-50"
                data-testid="confirm-top-up-button"
              >
                {loading ? '...' : t('confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer with emotional message */}
      <div className="max-w-6xl mx-auto px-6 mt-12 mb-8">
        <div className="flex flex-col items-center justify-center py-8">
          {/* Decorative line */}
          <div className="w-32 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent mb-6"></div>
          
          {/* Main message with icon */}
          <div className="flex items-center gap-3 mb-2">
            <svg className="w-6 h-6 text-emerald-600 dark:text-emerald-400 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
            <p className="text-lg font-semibold bg-gradient-to-r from-emerald-600 to-teal-600 dark:from-emerald-400 dark:to-teal-400 bg-clip-text text-transparent">
              من مكة تبدأ القصة
            </p>
            <svg className="w-6 h-6 text-emerald-600 dark:text-emerald-400 animate-pulse" fill="currentColor" viewBox="0 0 20 20">
              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
            </svg>
          </div>
          
          {/* Subtitle */}
          <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
            صُنع بحب لتسهيل جمع التبرعات والمساهمات
          </p>
          
          {/* Decorative line */}
          <div className="w-32 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent mt-6"></div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;