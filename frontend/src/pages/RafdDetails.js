import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useParams, useNavigate } from 'react-router-dom';
import { getRafd, contributeToRafd, getRafdContributors, closeRafd, addManualContribution, updateContribution, deleteContribution, updateRafd, deleteRafd } from '@/api';
import { toast } from 'sonner';
import { QRCodeSVG } from 'qrcode.react';
import RafdIcon from '@/components/RafdIcon';

function RafdDetails({ user }) {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [rafd, setRafd] = useState(null);
  const [contributors, setContributors] = useState([]);
  const [showContribute, setShowContribute] = useState(false);
  const [showShareModal, setShowShareModal] = useState(false);
  const [showManualAdd, setShowManualAdd] = useState(false);
  const [showEditContribution, setShowEditContribution] = useState(false);
  const [showEditRafd, setShowEditRafd] = useState(false);
  const [selectedContribution, setSelectedContribution] = useState(null);
  const [contributeAmount, setContributeAmount] = useState('');
  const [anonymous, setAnonymous] = useState(false);
  const [loading, setLoading] = useState(false);
  
  // Manual contribution fields
  const [manualName, setManualName] = useState('');
  const [manualAmount, setManualAmount] = useState('');
  const [manualNote, setManualNote] = useState('');
  
  // Edit contribution fields
  const [editName, setEditName] = useState('');
  const [editAmount, setEditAmount] = useState('');
  
  // Edit rafd fields
  const [editRafdTarget, setEditRafdTarget] = useState('');

  useEffect(() => {
    loadData();
    
    // Real-time updates every 5 seconds
    const interval = setInterval(() => {
      loadData();
    }, 5000);
    
    return () => clearInterval(interval);
  }, [id]);

  const loadData = async () => {
    try {
      const [rafdRes, contributorsRes] = await Promise.all([
        getRafd(id),
        getRafdContributors(id)
      ]);
      setRafd(rafdRes.data);
      setContributors(contributorsRes.data);
    } catch (error) {
      toast.error('Failed to load rafd');
    }
  };

  const handleContribute = async () => {
    if (!contributeAmount || parseFloat(contributeAmount) <= 0) {
      toast.error(t('enter_amount'));
      return;
    }

    setLoading(true);
    try {
      await contributeToRafd(id, parseFloat(contributeAmount), anonymous);
      toast.success(t('contribution_successful'));
      setShowContribute(false);
      setContributeAmount('');
      setAnonymous(false);
      loadData();
    } catch (error) {
      if (error.response?.status === 400) {
        toast.error(t('insufficient_balance'));
      } else {
        toast.error(t('error'));
      }
    } finally {
      setLoading(false);
    }
  };

  const handleClose = async () => {
    if (!window.confirm('هل أنت متأكد من إغلاق الرفدة؟')) return;

    setLoading(true);
    try {
      await closeRafd(id);
      toast.success(t('rafd_closed'));
      navigate('/');
    } catch (error) {
      toast.error(t('error'));
    } finally {
      setLoading(false);
    }
  };

  const handleManualAdd = async () => {
    if (!manualName || !manualAmount || parseFloat(manualAmount) <= 0) {
      toast.error('الرجاء إدخال الاسم والمبلغ');
      return;
    }

    setLoading(true);
    try {
      await addManualContribution(id, manualName, parseFloat(manualAmount), manualNote);
      toast.success('تمت إضافة المساهمة بنجاح!');
      setShowManualAdd(false);
      setManualName('');
      setManualAmount('');
      setManualNote('');
      loadData();
    } catch (error) {
      toast.error('فشلت إضافة المساهمة');
    } finally {
      setLoading(false);
    }
  };

  const handleEditContribution = async () => {
    if (!editName && !editAmount) {
      toast.error('الرجاء تعديل الاسم أو المبلغ');
      return;
    }

    setLoading(true);
    try {
      const updateData = {};
      if (editName) updateData.contributor_name = editName;
      if (editAmount && parseFloat(editAmount) > 0) updateData.amount = parseFloat(editAmount);

      await updateContribution(id, selectedContribution.id, updateData);
      toast.success('تم تحديث المساهمة بنجاح!');
      setShowEditContribution(false);
      setSelectedContribution(null);
      setEditName('');
      setEditAmount('');
      loadData();
    } catch (error) {
      toast.error('فشل تحديث المساهمة');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteContribution = async (contributionId) => {
    if (!window.confirm('هل أنت متأكد من حذف هذه المساهمة؟')) return;

    setLoading(true);
    try {
      await deleteContribution(id, contributionId);
      toast.success('تم حذف المساهمة بنجاح!');
      loadData();
    } catch (error) {
      toast.error('فشل حذف المساهمة');
    } finally {
      setLoading(false);
    }
  };

  const handleEditRafd = async () => {
    if (!editRafdTarget || parseFloat(editRafdTarget) <= 0) {
      toast.error('الرجاء إدخال مبلغ صحيح');
      return;
    }

    setLoading(true);
    try {
      await updateRafd(id, { target_amount: parseFloat(editRafdTarget) });
      toast.success('تم تحديث الرفدة بنجاح!');
      setShowEditRafd(false);
      setEditRafdTarget('');
      loadData();
    } catch (error) {
      toast.error('فشل تحديث الرفدة');
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteRafd = async () => {
    if (!window.confirm('هل أنت متأكد من إلغاء الرفدة بالكامل؟ سيتم حذف جميع المساهمات!')) return;

    setLoading(true);
    try {
      await deleteRafd(id);
      toast.success('تم إلغاء الرفدة بنجاح');
      navigate('/managed-rafds');
    } catch (error) {
      toast.error('فشل إلغاء الرفدة');
    } finally {
      setLoading(false);
    }
  };

  if (!rafd) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-brand-primary"></div>
      </div>
    );
  }

  const progress = (rafd.current_amount / rafd.target_amount) * 100;
  const isOwner = rafd.creator_id === user.id;

  // Get template icon
  const getTemplateIcon = (template) => {
    const icons = {
      wedding: '💍',
      trip: '✈️',
      event: '🎉',
      group: '👥',
      custom: '⚙️'
    };
    return icons[template] || '📦';
  };

  return (
    <div className="min-h-screen p-6 pb-20">
      <div className="max-w-2xl mx-auto">
        <button
          onClick={() => navigate('/my-rafds')}
          className="text-brand-primary mb-6 flex items-center gap-2 hover:text-brand-dark"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t('back')}
        </button>

        {/* Rafd Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 mb-6">
          <div className="flex items-start justify-between mb-6">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                {/* Show custom icon if selected, otherwise show template emoji */}
                {rafd.icon ? (
                  <div className="w-12 h-12 bg-brand-light/20 dark:bg-emerald-900/30 rounded-xl flex items-center justify-center">
                    <RafdIcon iconName={rafd.icon} className="w-7 h-7 text-brand-primary dark:text-brand-light" />
                  </div>
                ) : rafd.template && (
                  <span className="text-4xl">{getTemplateIcon(rafd.template)}</span>
                )}
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white" data-testid="rafd-name">{rafd.name}</h1>
              </div>
              {rafd.purpose && <p className="text-gray-600 dark:text-gray-400">{rafd.purpose}</p>}
              <p className="text-sm text-gray-500 dark:text-gray-400 mt-2">منشئ بواسطة: {rafd.creator_name}</p>
            </div>
            <span className={`px-4 py-2 rounded-full text-sm font-semibold ${
              rafd.status === 'active' ? 'bg-green-100 text-green-700' :
              rafd.status === 'completed' ? 'bg-blue-100 text-blue-700' :
              'bg-gray-100 text-gray-700'
            }`} data-testid="rafd-status">
              {t(rafd.status)}
            </span>
          </div>

          {/* Progress */}
          <div className="mb-6">
            <div className="flex justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">{t('progress')}</span>
              <span className="text-sm font-medium text-gray-700">{progress.toFixed(1)}%</span>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-4 overflow-hidden">
              <div
                className="bg-gradient-to-r from-brand-primary to-brand-light/100 h-4 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(progress, 100)}%` }}
                data-testid="progress-bar"
              ></div>
            </div>
            <div className="flex justify-between mt-2">
              <span className="text-2xl font-bold text-brand-primary" data-testid="current-amount">{rafd.current_amount.toFixed(2)} {t('sar')}</span>
              <span className="text-lg text-gray-600" data-testid="target-amount">{rafd.target_amount.toFixed(2)} {t('sar')}</span>
            </div>
          </div>

          {/* Remaining/Surplus Amount */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
            {rafd.current_amount < rafd.target_amount ? (
              <div className="bg-amber-50 border-2 border-amber-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-5 h-5 text-amber-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm font-semibold text-amber-800">المبلغ المتبقي</span>
                </div>
                <p className="text-2xl font-bold text-amber-600" data-testid="remaining-amount">
                  {(rafd.target_amount - rafd.current_amount).toFixed(2)} {t('sar')}
                </p>
              </div>
            ) : (
              <div className="bg-green-50 border-2 border-green-200 rounded-xl p-4">
                <div className="flex items-center gap-2 mb-2">
                  <svg className="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                  </svg>
                  <span className="text-sm font-semibold text-green-800">فائض</span>
                </div>
                <p className="text-2xl font-bold text-green-600" data-testid="surplus-amount">
                  +{(rafd.current_amount - rafd.target_amount).toFixed(2)} {t('sar')}
                </p>
              </div>
            )}

            {/* Days Remaining Counter */}
            {rafd.end_date && (() => {
              const today = new Date();
              const endDate = new Date(rafd.end_date);
              const diffTime = endDate - today;
              const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
              
              return (
                <div className={`border-2 rounded-xl p-4 ${
                  diffDays < 0 ? 'bg-red-50 border-red-200' :
                  diffDays <= 3 ? 'bg-orange-50 border-orange-200' :
                  'bg-blue-50 border-blue-200'
                }`}>
                  <div className="flex items-center gap-2 mb-2">
                    <svg className={`w-5 h-5 ${
                      diffDays < 0 ? 'text-red-600' :
                      diffDays <= 3 ? 'text-orange-600' :
                      'text-blue-600'
                    }`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className={`text-sm font-semibold ${
                      diffDays < 0 ? 'text-red-800' :
                      diffDays <= 3 ? 'text-orange-800' :
                      'text-blue-800'
                    }`}>
                      {diffDays < 0 ? 'منتهية' : 'الأيام المتبقية'}
                    </span>
                  </div>
                  <p className={`text-2xl font-bold ${
                    diffDays < 0 ? 'text-red-600' :
                    diffDays <= 3 ? 'text-orange-600' :
                    'text-blue-600'
                  }`} data-testid="days-remaining">
                    {diffDays < 0 ? `منذ ${Math.abs(diffDays)} يوم` : `${diffDays} يوم`}
                  </p>
                  <p className="text-xs text-gray-600 mt-1">
                    تاريخ الإغلاق: {new Date(rafd.end_date).toLocaleDateString('ar-SA')}
                  </p>
                </div>
              );
            })()}
          </div>

          {/* Actions */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
            {!isOwner && rafd.status === 'active' && (
              <button
                onClick={() => setShowContribute(true)}
                className="col-span-2 bg-brand-primary text-white py-3 rounded-xl font-semibold hover:bg-brand-dark transition"
                data-testid="contribute-button"
              >
                {t('contribute')}
              </button>
            )}
            <button
              onClick={() => setShowShareModal(true)}
              className="bg-blue-600 text-white py-3 rounded-xl font-semibold hover:bg-blue-700 transition"
              data-testid="share-button"
            >
              <span className="flex items-center justify-center gap-2">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z" />
                </svg>
                <span className="hidden md:inline">مشاركة</span>
              </span>
            </button>
            {isOwner && rafd.status === 'active' && (
              <button
                onClick={() => {
                  setEditRafdTarget(rafd.target_amount.toString());
                  setShowEditRafd(true);
                }}
                className="bg-orange-600 text-white py-3 rounded-xl font-semibold hover:bg-orange-700 transition"
                data-testid="edit-rafd-button"
              >
                <span className="flex items-center justify-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                  </svg>
                  <span className="hidden md:inline">تعديل</span>
                </span>
              </button>
            )}
            {isOwner && rafd.status !== 'closed' && (
              <>
                <button
                  onClick={handleClose}
                  disabled={loading}
                  className="bg-brand-primary-light text-white py-3 rounded-xl font-semibold hover:bg-teal-700 transition disabled:opacity-50"
                  data-testid="close-rafd-button"
                >
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                    <span className="hidden md:inline">إغلاق</span>
                  </span>
                </button>
                <button
                  onClick={handleDeleteRafd}
                  disabled={loading}
                  className="col-span-2 md:col-span-4 bg-red-600 text-white py-3 rounded-xl font-semibold hover:bg-red-700 transition disabled:opacity-50"
                  data-testid="delete-rafd-button"
                >
                  {loading ? '...' : '🗑️ إلغاء الرفدة'}
                </button>
              </>
            )}
          </div>
        </div>

        {/* Manual Contribution Section (Owner Only) */}
        {isOwner && rafd.status === 'active' && (
          <div className="bg-gradient-to-r from-indigo-50 to-purple-50 rounded-2xl shadow-md p-6 mb-6 border-2 border-indigo-200">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-indigo-100 rounded-full flex items-center justify-center">
                  <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                  </svg>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-gray-800">إضافة مساهمة يدوية</h3>
                  <p className="text-sm text-gray-600">أضف مساهمة لشخص غير مسجل في التطبيق</p>
                </div>
              </div>
              <button
                onClick={() => setShowManualAdd(true)}
                className="bg-indigo-600 text-white px-6 py-2 rounded-lg font-semibold hover:bg-indigo-700 transition"
                data-testid="add-manual-contribution-button"
              >
                + إضافة
              </button>
            </div>
          </div>
        )}

        {/* Contributors */}
        <div className="bg-white rounded-2xl shadow-xl p-8">
          <h2 className="text-xl font-bold text-gray-800 mb-4">{t('contributors')} ({contributors.length})</h2>
          {contributors.length === 0 ? (
            <p className="text-gray-500 text-center py-8">لا توجد مساهمات بعد</p>
          ) : (
            <div className="space-y-3">
              {contributors.map((contrib) => (
                <div key={contrib.id} className="flex items-center justify-between py-3 border-b last:border-0" data-testid="contributor-item">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                      <svg className="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                      </svg>
                    </div>
                    <div>
                      <p className="font-medium text-gray-800">{contrib.contributor_name}</p>
                      <p className="text-sm text-gray-500">{new Date(contrib.created_at).toLocaleDateString('ar')}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-brand-primary">{contrib.amount.toFixed(2)} {t('sar')}</span>
                    {isOwner && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => {
                            setSelectedContribution(contrib);
                            setEditName(contrib.contributor_name);
                            setEditAmount(contrib.amount.toString());
                            setShowEditContribution(true);
                          }}
                          className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition"
                          title="تعديل"
                          data-testid="edit-contribution-button"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                          </svg>
                        </button>
                        <button
                          onClick={() => handleDeleteContribution(contrib.id)}
                          className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                          title="حذف"
                          data-testid="delete-contribution-button"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowShareModal(false)}>
          <div className="bg-white rounded-2xl p-8 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">مشاركة الرفدة</h2>
              <button onClick={() => setShowShareModal(false)} className="text-gray-500 hover:text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            {/* QR Code */}
            <div className="flex justify-center mb-6">
              <div className="bg-gray-50 p-4 rounded-xl">
                <QRCodeSVG
                  value={`${window.location.origin}/rafd/${rafd.id}`}
                  size={200}
                  level="H"
                  includeMargin={true}
                />
              </div>
            </div>

            {/* Shareable Link */}
            <div className="mb-4">
              <label className="block text-gray-700 font-medium mb-2">رابط الرفدة</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={`${window.location.origin}/rafd/${rafd.id}`}
                  readOnly
                  className="flex-1 px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 text-sm"
                  data-testid="share-link"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(`${window.location.origin}/rafd/${rafd.id}`);
                    toast.success('تم نسخ الرابط!');
                  }}
                  className="px-4 py-3 bg-brand-primary text-white rounded-xl hover:bg-brand-dark transition"
                  data-testid="copy-link-button"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </button>
              </div>
            </div>

            <p className="text-sm text-gray-600 text-center">شارك هذا الرابط أو QR Code مع الأصدقاء والعائلة للمساهمة</p>
          </div>
        </div>
      )}

      {/* Contribute Modal */}
      {showContribute && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowContribute(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">{t('contribute')}</h2>
            <div className="mb-4">
              <label className="block text-gray-700 font-medium mb-2">{t('amount')}</label>
              <input
                type="number"
                step="0.01"
                value={contributeAmount}
                onChange={(e) => setContributeAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-primary focus:outline-none text-2xl"
                data-testid="contribute-amount-input"
              />
            </div>
            <div className="mb-6">
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={anonymous}
                  onChange={(e) => setAnonymous(e.target.checked)}
                  className="w-5 h-5 text-brand-primary rounded focus:ring-brand-primary"
                  data-testid="anonymous-checkbox"
                />
                <span className="text-gray-700">{t('anonymous')}</span>
              </label>
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowContribute(false)}
                className="flex-1 py-3 border-2 border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition"
              >
                {t('cancel')}
              </button>
              <button
                onClick={handleContribute}
                disabled={loading}
                className="flex-1 py-3 bg-brand-primary text-white rounded-xl font-semibold hover:bg-brand-dark transition disabled:opacity-50"
                data-testid="confirm-contribute-button"
              >
                {loading ? '...' : t('confirm')}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Manual Add Modal */}
      {showManualAdd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowManualAdd(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">إضافة مساهمة يدوية</h2>
            <div className="mb-4">
              <label className="block text-gray-700 font-medium mb-2">اسم المساهم</label>
              <input
                type="text"
                value={manualName}
                onChange={(e) => setManualName(e.target.value)}
                placeholder="أحمد محمد"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-primary focus:outline-none"
                data-testid="manual-name-input"
              />
            </div>
            <div className="mb-4">
              <label className="block text-gray-700 font-medium mb-2">المبلغ</label>
              <input
                type="number"
                step="0.01"
                value={manualAmount}
                onChange={(e) => setManualAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-primary focus:outline-none text-2xl"
                data-testid="manual-amount-input"
              />
            </div>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">ملاحظة (اختياري)</label>
              <textarea
                value={manualNote}
                onChange={(e) => setManualNote(e.target.value)}
                placeholder="ملاحظة..."
                rows={2}
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-primary focus:outline-none"
                data-testid="manual-note-input"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowManualAdd(false)}
                className="flex-1 py-3 border-2 border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition"
              >
                إلغاء
              </button>
              <button
                onClick={handleManualAdd}
                disabled={loading}
                className="flex-1 py-3 bg-indigo-600 text-white rounded-xl font-semibold hover:bg-indigo-700 transition disabled:opacity-50"
                data-testid="confirm-manual-add-button"
              >
                {loading ? '...' : 'إضافة'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Contribution Modal */}
      {showEditContribution && selectedContribution && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowEditContribution(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">تعديل المساهمة</h2>
            <div className="mb-4">
              <label className="block text-gray-700 font-medium mb-2">اسم المساهم</label>
              <input
                type="text"
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                placeholder="اسم جديد"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-primary focus:outline-none"
                data-testid="edit-name-input"
              />
            </div>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">المبلغ</label>
              <input
                type="number"
                step="0.01"
                value={editAmount}
                onChange={(e) => setEditAmount(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-primary focus:outline-none text-2xl"
                data-testid="edit-amount-input"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowEditContribution(false)}
                className="flex-1 py-3 border-2 border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition"
              >
                إلغاء
              </button>
              <button
                onClick={handleEditContribution}
                disabled={loading}
                className="flex-1 py-3 bg-blue-600 text-white rounded-xl font-semibold hover:bg-blue-700 transition disabled:opacity-50"
                data-testid="confirm-edit-button"
              >
                {loading ? '...' : 'حفظ'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Rafd Modal */}
      {showEditRafd && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50" onClick={() => setShowEditRafd(false)}>
          <div className="bg-white rounded-2xl p-6 max-w-md w-full" onClick={(e) => e.stopPropagation()}>
            <h2 className="text-2xl font-bold text-gray-800 mb-4">تعديل المبلغ المستهدف</h2>
            <div className="mb-4">
              <label className="block text-gray-700 font-medium mb-2">المبلغ الحالي</label>
              <p className="text-xl font-bold text-gray-600">{rafd.target_amount.toFixed(2)} ريال</p>
            </div>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">المبلغ الجديد</label>
              <input
                type="number"
                step="0.01"
                value={editRafdTarget}
                onChange={(e) => setEditRafdTarget(e.target.value)}
                placeholder="0.00"
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-brand-primary focus:outline-none text-2xl"
                data-testid="edit-rafd-target-input"
              />
            </div>
            <div className="flex gap-3">
              <button
                onClick={() => setShowEditRafd(false)}
                className="flex-1 py-3 border-2 border-gray-300 rounded-xl font-semibold text-gray-700 hover:bg-gray-50 transition"
              >
                إلغاء
              </button>
              <button
                onClick={handleEditRafd}
                disabled={loading}
                className="flex-1 py-3 bg-orange-600 text-white rounded-xl font-semibold hover:bg-orange-700 transition disabled:opacity-50"
                data-testid="confirm-edit-rafd-button"
              >
                {loading ? '...' : 'حفظ'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default RafdDetails;