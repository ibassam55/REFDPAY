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
          className="text-emerald-600 mb-6 flex items-center gap-2 hover:text-emerald-700"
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
              className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-emerald-500 focus:outline-none"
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
                    ? 'bg-emerald-600 text-white'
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
                    ? 'bg-emerald-600 text-white'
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
            className="w-full bg-emerald-600 text-white py-3 rounded-xl font-semibold hover:bg-emerald-700 transition disabled:opacity-50"
            data-testid="save-button"
          >
            {loading ? '...' : t('save')}
          </button>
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