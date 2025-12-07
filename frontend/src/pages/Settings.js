import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { updateProfile, removeToken, getBankAccounts, addBankAccount, updateBankAccount, deleteBankAccount } from '@/api';
import { toast } from 'sonner';

function Settings({ user, onUpdate }) {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [name, setName] = useState(user.name);
  const [language, setLanguage] = useState(user.language || 'ar');
  const [loading, setLoading] = useState(false);
  
  // Bank Accounts State
  const [bankAccounts, setBankAccounts] = useState([]);
  const [showAddBankForm, setShowAddBankForm] = useState(false);
  const [editingAccount, setEditingAccount] = useState(null);
  const [bankForm, setBankForm] = useState({
    bank_name: '',
    account_number: '',
    account_holder_name: '',
    is_default: false
  });

  // List of Saudi Banks
  const saudiBanks = [
    'مصرف الراجحي',
    'البنك الأهلي السعودي',
    'بنك الرياض',
    'بنك سامبا',
    'البنك العربي الوطني',
    'بنك الإنماء',
    'بنك البلاد',
    'البنك السعودي للاستثمار',
    'البنك السعودي الفرنسي',
    'البنك السعودي البريطاني (ساب)',
    'بنك الجزيرة',
    'بنك الخليج الدولي'
  ];

  // Load bank accounts
  useEffect(() => {
    loadBankAccounts();
  }, []);

  const loadBankAccounts = async () => {
    try {
      const response = await getBankAccounts();
      setBankAccounts(response.data);
    } catch (error) {
      console.error('Error loading bank accounts:', error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      await updateProfile({ name, language });
      i18n.changeLanguage(language);
      toast.success(t('success'));
      onUpdate();
    } catch (error) {
      toast.error(t('error'));
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    if (window.confirm('هل أنت متأكد من تسجيل الخروج؟')) {
      removeToken();
      window.location.href = '/auth';
    }
  };

  const resetBankForm = () => {
    setBankForm({
      bank_name: '',
      account_number: '',
      account_holder_name: '',
      is_default: false
    });
    setEditingAccount(null);
    setShowAddBankForm(false);
  };

  const handleAddBankAccount = async () => {
    if (!bankForm.bank_name || !bankForm.account_number || !bankForm.account_holder_name) {
      toast.error('يرجى ملء جميع الحقول');
      return;
    }

    setLoading(true);
    try {
      await addBankAccount(bankForm);
      toast.success('تم إضافة الحساب البنكي بنجاح');
      resetBankForm();
      loadBankAccounts();
    } catch (error) {
      toast.error('حدث خطأ أثناء إضافة الحساب البنكي');
    } finally {
      setLoading(false);
    }
  };

  const handleUpdateBankAccount = async () => {
    if (!bankForm.bank_name || !bankForm.account_number || !bankForm.account_holder_name) {
      toast.error('يرجى ملء جميع الحقول');
      return;
    }

    setLoading(true);
    try {
      await updateBankAccount(editingAccount.id, bankForm);
      toast.success('تم تحديث الحساب البنكي بنجاح');
      resetBankForm();
      loadBankAccounts();
    } catch (error) {
      toast.error('حدث خطأ أثناء تحديث الحساب البنكي');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteBankAccount = async (accountId) => {
    if (!window.confirm('هل أنت متأكد من حذف هذا الحساب البنكي؟')) {
      return;
    }

    setLoading(true);
    try {
      await deleteBankAccount(accountId);
      toast.success('تم حذف الحساب البنكي بنجاح');
      loadBankAccounts();
    } catch (error) {
      toast.error('حدث خطأ أثناء حذف الحساب البنكي');
    } finally {
      setLoading(false);
    }
  };

  const handleEditBankAccount = (account) => {
    setBankForm({
      bank_name: account.bank_name,
      account_number: account.account_number,
      account_holder_name: account.account_holder_name,
      is_default: account.is_default
    });
    setEditingAccount(account);
    setShowAddBankForm(true);
  };

  const handleSetDefaultAccount = async (accountId) => {
    setLoading(true);
    try {
      await updateBankAccount(accountId, { is_default: true });
      toast.success('تم تعيين الحساب كافتراضي');
      loadBankAccounts();
    } catch (error) {
      toast.error('حدث خطأ أثناء تعيين الحساب الافتراضي');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen p-6 pb-20">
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

        <h1 className="text-3xl font-bold text-gray-800 mb-6">{t('settings')}</h1>

        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-6">{t('profile')}</h2>
          
          {/* Name */}
          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">{t('name')}</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-primary focus:outline-none"
              data-testid="name-input"
            />
          </div>

          {/* Phone (read-only) */}
          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">{t('phone_number')}</label>
            <input
              type="text"
              value={user.phone}
              disabled
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-gray-600"
            />
          </div>

          {/* Language */}
          <div className="mb-6">
            <label className="block text-gray-700 font-medium mb-2">{t('language')}</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                onClick={() => setLanguage('ar')}
                className={`py-3 rounded-xl font-semibold transition ${
                  language === 'ar'
                    ? 'bg-brand-primary text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                data-testid="arabic-button"
              >
                {t('arabic')}
              </button>
              <button
                onClick={() => setLanguage('en')}
                className={`py-3 rounded-xl font-semibold transition ${
                  language === 'en'
                    ? 'bg-brand-primary text-white'
                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}
                data-testid="english-button"
              >
                {t('english')}
              </button>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={loading}
            className="w-full bg-brand-primary text-white py-3 rounded-xl font-semibold hover:bg-brand-dark transition disabled:opacity-50"
            data-testid="save-button"
          >
            {loading ? '...' : t('save')}
          </button>
        </div>

        {/* Bank Accounts Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-xl font-bold text-gray-800 dark:text-white">الحسابات البنكية</h2>
            <button
              onClick={() => setShowAddBankForm(!showAddBankForm)}
              className="bg-brand-primary text-white px-4 py-2 rounded-lg font-semibold hover:bg-brand-dark transition flex items-center gap-2"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
              {showAddBankForm ? 'إلغاء' : 'إضافة حساب'}
            </button>
          </div>

          {/* Add/Edit Bank Account Form */}
          {showAddBankForm && (
            <div className="mb-6 p-4 border-2 border-brand-light/40 dark:border-brand-dark rounded-xl bg-brand-bg dark:bg-gray-700">
              <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">
                {editingAccount ? 'تعديل الحساب البنكي' : 'إضافة حساب بنكي جديد'}
              </h3>
              
              {/* Bank Name */}
              <div className="mb-4">
                <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">البنك</label>
                <select
                  value={bankForm.bank_name}
                  onChange={(e) => setBankForm({ ...bankForm, bank_name: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-brand-primary focus:outline-none dark:bg-gray-800 dark:text-white"
                >
                  <option value="">اختر البنك</option>
                  {saudiBanks.map(bank => (
                    <option key={bank} value={bank}>{bank}</option>
                  ))}
                </select>
              </div>

              {/* Account Number (IBAN) */}
              <div className="mb-4">
                <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">رقم الحساب (IBAN)</label>
                <input
                  type="text"
                  value={bankForm.account_number}
                  onChange={(e) => setBankForm({ ...bankForm, account_number: e.target.value })}
                  placeholder="SA00 0000 0000 0000 0000 0000"
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-brand-primary focus:outline-none dark:bg-gray-800 dark:text-white"
                />
              </div>

              {/* Account Holder Name */}
              <div className="mb-4">
                <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">اسم صاحب الحساب</label>
                <input
                  type="text"
                  value={bankForm.account_holder_name}
                  onChange={(e) => setBankForm({ ...bankForm, account_holder_name: e.target.value })}
                  placeholder="الاسم الكامل"
                  className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-brand-primary focus:outline-none dark:bg-gray-800 dark:text-white"
                />
              </div>

              {/* Default Account Checkbox */}
              <div className="mb-4 flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_default"
                  checked={bankForm.is_default}
                  onChange={(e) => setBankForm({ ...bankForm, is_default: e.target.checked })}
                  className="w-5 h-5 text-brand-primary rounded focus:ring-brand-primary"
                />
                <label htmlFor="is_default" className="text-gray-700 dark:text-gray-300 font-medium">
                  جعله الحساب الافتراضي
                </label>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-3">
                <button
                  onClick={editingAccount ? handleUpdateBankAccount : handleAddBankAccount}
                  disabled={loading}
                  className="flex-1 bg-brand-primary text-white py-3 rounded-xl font-semibold hover:bg-brand-dark transition disabled:opacity-50"
                >
                  {loading ? '...' : editingAccount ? 'تحديث' : 'إضافة'}
                </button>
                <button
                  onClick={resetBankForm}
                  className="flex-1 bg-gray-300 dark:bg-gray-600 text-gray-700 dark:text-white py-3 rounded-xl font-semibold hover:bg-gray-400 dark:hover:bg-gray-500 transition"
                >
                  إلغاء
                </button>
              </div>
            </div>
          )}

          {/* Bank Accounts List */}
          {bankAccounts.length === 0 ? (
            <div className="text-center py-8 text-gray-500 dark:text-gray-400">
              <svg className="w-16 h-16 mx-auto mb-4 opacity-50" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" />
              </svg>
              <p className="font-semibold">لا توجد حسابات بنكية محفوظة</p>
              <p className="text-sm mt-2">قم بإضافة حساب بنكي للسحب السريع</p>
            </div>
          ) : (
            <div className="space-y-3">
              {bankAccounts.map(account => (
                <div
                  key={account.id}
                  className={`p-4 rounded-xl border-2 ${
                    account.is_default
                      ? 'border-brand-primary bg-brand-bg dark:bg-emerald-900/20'
                      : 'border-gray-200 dark:border-gray-600 bg-gray-50 dark:bg-gray-700'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h3 className="font-bold text-gray-800 dark:text-white">{account.bank_name}</h3>
                        {account.is_default && (
                          <span className="bg-brand-primary text-white text-xs px-2 py-1 rounded-full">
                            افتراضي
                          </span>
                        )}
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 text-sm">{account.account_holder_name}</p>
                      <p className="text-gray-500 dark:text-gray-500 text-sm font-mono">{account.account_number}</p>
                    </div>
                    
                    <div className="flex gap-2">
                      {!account.is_default && (
                        <button
                          onClick={() => handleSetDefaultAccount(account.id)}
                          className="p-2 text-brand-primary hover:bg-brand-light/20 dark:hover:bg-emerald-900/30 rounded-lg transition"
                          title="جعله افتراضي"
                        >
                          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                          </svg>
                        </button>
                      )}
                      <button
                        onClick={() => handleEditBankAccount(account)}
                        className="p-2 text-blue-600 hover:bg-blue-100 dark:hover:bg-blue-900/30 rounded-lg transition"
                        title="تعديل"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button
                        onClick={() => handleDeleteBankAccount(account.id)}
                        className="p-2 text-red-600 hover:bg-red-100 dark:hover:bg-red-900/30 rounded-lg transition"
                        title="حذف"
                      >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Logout */}
        <button
          onClick={handleLogout}
          className="w-full bg-red-600 text-white py-4 rounded-xl font-semibold hover:bg-red-700 transition"
          data-testid="logout-button"
        >
          {t('logout')}
        </button>
      </div>
    </div>
  );
}

export default Settings;