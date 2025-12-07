import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useLocation } from 'react-router-dom';
import { createRafd } from '@/api';
import { toast } from 'sonner';
import IconPicker from '@/components/IconPicker';

function CreateRafd({ user }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const template = location.state?.template || 'custom';
  
  const [name, setName] = useState('');
  const [purpose, setPurpose] = useState('');
  const [targetAmount, setTargetAmount] = useState('');
  const [endDate, setEndDate] = useState('');
  const [hideContributors, setHideContributors] = useState(false);
  const [selectedIcon, setSelectedIcon] = useState(null);
  const [showIconPicker, setShowIconPicker] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // Set placeholder based on template
    const placeholders = {
      wedding: { name: 'زفاف محمد وسارة', purpose: 'مساهمة في تكاليف الزفاف' },
      trip: { name: 'رحلة العائلة', purpose: 'رحلة صيفية إلى أبها' },
      event: { name: 'حفل التخرج', purpose: 'تنظيم حفل التخرج' },
      group: { name: 'هدية جماعية', purpose: 'شراء هدية للأستاذ' },
      custom: { name: '', purpose: '' }
    };
    
    if (placeholders[template]) {
      // Just keep them as hints, don't set values
    }
  }, [template]);

  const handleCreate = async (e) => {
    e.preventDefault();
    
    if (!name || !targetAmount || parseFloat(targetAmount) <= 0) {
      toast.error('الرجاء إدخال الاسم والمبلغ');
      return;
    }

    if (!endDate) {
      toast.error('الرجاء تحديد تاريخ الإغلاق');
      return;
    }

    setLoading(true);
    try {
      const response = await createRafd({
        name,
        purpose,
        target_amount: parseFloat(targetAmount),
        hide_contributors: hideContributors,
        template: template,
        icon: selectedIcon,
        end_date: endDate
      });
      toast.success(t('rafd_created'));
      navigate(`/rafd/${response.data.id}`);
    } catch (error) {
      toast.error(t('error'));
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
            <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-800">{t('create_rafd')}</h1>
          </div>

          <form onSubmit={handleCreate}>
            <div className="mb-4">
              <label className="block text-gray-700 font-medium mb-2">{t('rafd_name')}</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="زفاف أحمد"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-primary focus:outline-none"
                data-testid="rafd-name-input"
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 font-medium mb-2">الغرض (اختياري)</label>
              <textarea
                value={purpose}
                onChange={(e) => setPurpose(e.target.value)}
                placeholder="مساهمة في تكاليف الزفاف"
                rows={3}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-primary focus:outline-none"
                data-testid="rafd-purpose-input"
              />
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 font-medium mb-2">{t('target_amount')}</label>
              <input
                type="number"
                step="0.01"
                value={targetAmount}
                onChange={(e) => setTargetAmount(e.target.value)}
                placeholder="10000.00"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-primary focus:outline-none text-2xl"
                data-testid="rafd-target-input"
              />
            </div>

            {/* Icon Selection */}
            <div className="mb-4">
              <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                أيقونة المحفظة (اختياري)
              </label>
              <button
                type="button"
                onClick={() => setShowIconPicker(!showIconPicker)}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl hover:border-brand-primary transition flex items-center justify-between dark:bg-gray-700 dark:text-white"
              >
                <span className="text-gray-600 dark:text-gray-400">
                  {selectedIcon ? `تم اختيار: ${selectedIcon}` : 'اضغط لاختيار أيقونة'}
                </span>
                <svg className={`w-5 h-5 transition-transform ${showIconPicker ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                </svg>
              </button>
              {showIconPicker && (
                <div className="mt-3">
                  <IconPicker
                    selectedIcon={selectedIcon}
                    onSelectIcon={(icon) => {
                      setSelectedIcon(icon);
                      setShowIconPicker(false);
                    }}
                  />
                </div>
              )}
            </div>

            <div className="mb-4">
              <label className="block text-gray-700 dark:text-gray-300 font-medium mb-2">
                <span className="text-red-600">*</span> تاريخ إغلاق الرفدة
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                min={new Date().toISOString().split('T')[0]}
                className="w-full px-4 py-3 border-2 border-gray-200 dark:border-gray-600 rounded-xl focus:border-brand-primary focus:outline-none dark:bg-gray-700 dark:text-white"
                data-testid="rafd-end-date-input"
                required
              />
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">حدد آخر يوم لاستقبال المساهمات</p>
            </div>

            <div className="mb-6">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={hideContributors}
                  onChange={(e) => setHideContributors(e.target.checked)}
                  className="w-5 h-5 text-brand-primary rounded focus:ring-brand-primary"
                  data-testid="hide-contributors-checkbox"
                />
                <span className="text-gray-700 dark:text-gray-300">{t('hide_contributors')}</span>
              </label>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-brand-primary text-white py-4 rounded-xl font-semibold text-lg hover:bg-brand-dark transition disabled:opacity-50"
              data-testid="create-rafd-button"
            >
              {loading ? '...' : t('create')}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}

export default CreateRafd;