import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { withdrawWallet, getBankAccounts } from '@/api';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';

function WithdrawPage({ user, onUpdate }) {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [amount, setAmount] = useState('');
  const [selectedAccount, setSelectedAccount] = useState('');
  const [bankAccounts, setBankAccounts] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    loadBankAccounts();
  }, []);

  const loadBankAccounts = async () => {
    try {
      const response = await getBankAccounts();
      setBankAccounts(response.data);
      
      // Auto-select default account if exists
      const defaultAccount = response.data.find(acc => acc.is_default);
      if (defaultAccount) {
        setSelectedAccount(defaultAccount.id);
      } else if (response.data.length > 0) {
        setSelectedAccount(response.data[0].id);
      }
    } catch (error) {
      console.error('Error loading bank accounts:', error);
      toast.error('حدث خطأ أثناء تحميل الحسابات البنكية');
    }
  };

  const handleWithdraw = async () => {
    if (!amount || parseFloat(amount) <= 0) {
      toast.error('يرجى إدخال مبلغ صحيح');
      return;
    }

    if (!selectedAccount) {
      toast.error('يرجى اختيار حساب بنكي');
      return;
    }

    if (parseFloat(amount) > user.balance) {
      toast.error('الرصيد غير كافٍ');
      return;
    }

    setLoading(true);
    try {
      await withdrawWallet(parseFloat(amount), selectedAccount);
      toast.success('تم السحب بنجاح');
      onUpdate();
      navigate('/');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'حدث خطأ أثناء السحب');
    } finally {
      setLoading(false);
    }
  };

  const selectedBankAccount = bankAccounts.find(acc => acc.id === selectedAccount);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-6 pb-20">
      <div className="max-w-md mx-auto">
        <button
          onClick={() => navigate('/')}
          className="text-brand-primary dark:text-brand-light mb-6 flex items-center gap-2 hover:text-brand-dark dark:hover:text-brand-light/60"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t('back')}
        </button>

        <h1 className="text-3xl font-bold text-gray-800 dark:text-white mb-2">سحب من المحفظة</h1>
        <p className="text-gray-600 dark:text-gray-400 mb-6">قم بسحب أموالك إلى حسابك البنكي</p>

        {/* Balance Card */}
        <div className="bg-gradient-to-br from-brand-primary to-brand-primary rounded-2xl shadow-xl p-6 mb-6 text-white">
          <p className="text-brand-light/20 mb-2">الرصيد الحالي</p>
          <p className="text-4xl font-bold">{user.balance.toFixed(2)} ريال</p>
        </div>

        {/* Withdraw Form */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-6 mb-6">
          {/* Bank Account Selection */}
          <div className="mb-6">
            <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
              الحساب البنكي
            </label>
            
            {bankAccounts.length === 0 ? (
              <div className="text-center py-8 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-xl">
                <svg className="w-12 h-12 mx-auto mb-3 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                </svg>
                <p className="text-gray-600 dark:text-gray-400 mb-3">لم تقم بإضافة أي حساب بنكي بعد</p>
                <button
                  onClick={() => navigate('/settings')}
                  className="bg-brand-primary text-white px-4 py-2 rounded-lg font-semibold hover:bg-brand-dark transition"
                >
                  إضافة حساب بنكي
                </button>
              </div>
            ) : (
              <>
                <select
                  value={selectedAccount}
                  onChange={(e) => setSelectedAccount(e.target.value)}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-brand-primary focus:outline-none dark:bg-gray-700 dark:text-white mb-3"
                >
                  {bankAccounts.map(account => (
                    <option key={account.id} value={account.id}>
                      {account.bank_name} - {account.account_number.slice(-4)}
                      {account.is_default ? ' (افتراضي)' : ''}
                    </option>
                  ))}
                </select>

                {/* Selected Account Details */}
                {selectedBankAccount && (
                  <div className="p-4 bg-brand-bg dark:bg-emerald-900/20 border-2 border-brand-light/40 dark:border-brand-dark rounded-xl">
                    <div className="flex items-center gap-2 mb-2">
                      <svg className="w-5 h-5 text-brand-primary dark:text-brand-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
                      </svg>
                      <h3 className="font-bold text-gray-800 dark:text-white">{selectedBankAccount.bank_name}</h3>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">{selectedBankAccount.account_holder_name}</p>
                    <p className="text-sm text-gray-500 dark:text-gray-500 font-mono mt-1">{selectedBankAccount.account_number}</p>
                  </div>
                )}

                <button
                  onClick={() => navigate('/settings')}
                  className="mt-3 text-brand-primary dark:text-brand-light text-sm font-medium hover:underline flex items-center gap-1"
                >
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                  إدارة الحسابات البنكية
                </button>
              </>
            )}
          </div>

          {/* Amount Input */}
          {bankAccounts.length > 0 && (
            <>
              <div className="mb-6">
                <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                  المبلغ
                </label>
                <div className="relative">
                  <input
                    type="number"
                    value={amount}
                    onChange={(e) => setAmount(e.target.value)}
                    placeholder="0.00"
                    className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-brand-primary focus:outline-none text-lg dark:bg-gray-700 dark:text-white"
                    min="0"
                    step="0.01"
                  />
                  <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-500 dark:text-gray-400">ريال</span>
                </div>
              </div>

              {/* Quick Amount Buttons */}
              <div className="grid grid-cols-4 gap-2 mb-6">
                {[100, 500, 1000, user.balance].map((val) => (
                  <button
                    key={val}
                    onClick={() => setAmount(val.toString())}
                    className="py-2 px-3 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-brand-light/20 dark:hover:bg-emerald-900/30 hover:text-brand-dark dark:hover:text-brand-light transition text-sm"
                  >
                    {val === user.balance ? 'الكل' : val}
                  </button>
                ))}
              </div>

              {/* Withdraw Button */}
              <button
                onClick={handleWithdraw}
                disabled={loading || !amount || !selectedAccount || parseFloat(amount) <= 0}
                className="w-full bg-brand-primary text-white py-4 rounded-xl font-semibold hover:bg-brand-dark transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? 'جاري السحب...' : 'تأكيد السحب'}
              </button>

              {/* Warning Note */}
              <div className="mt-4 p-4 bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-700 rounded-xl">
                <div className="flex gap-3">
                  <svg className="w-5 h-5 text-yellow-600 dark:text-yellow-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  <div>
                    <p className="text-sm text-yellow-800 dark:text-yellow-300 font-semibold mb-1">ملاحظة هامة</p>
                    <p className="text-xs text-yellow-700 dark:text-yellow-400">
                      سيتم تحويل المبلغ إلى الحساب البنكي المحدد. قد تستغرق العملية من 1-3 أيام عمل.
                    </p>
                  </div>
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

export default WithdrawPage;
