import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

function WalletTemplates({ user }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const templates = [
    {
      id: 'wedding',
      name: 'زفاف',
      nameEn: 'Wedding',
      icon: '💍',
      color: 'from-pink-500 to-rose-500',
      bgColor: 'bg-pink-100',
      textColor: 'text-pink-600'
    },
    {
      id: 'trip',
      name: 'رحلة',
      nameEn: 'Trip',
      icon: '✈️',
      color: 'from-blue-500 to-cyan-500',
      bgColor: 'bg-blue-100',
      textColor: 'text-blue-600'
    },
    {
      id: 'group',
      name: 'مساهمة جماعية',
      nameEn: 'Group Contribution',
      icon: '👥',
      color: 'from-purple-500 to-indigo-500',
      bgColor: 'bg-purple-100',
      textColor: 'text-purple-600'
    },
    {
      id: 'event',
      name: 'حدث',
      nameEn: 'Event',
      icon: '🎉',
      color: 'from-amber-500 to-orange-500',
      bgColor: 'bg-amber-100',
      textColor: 'text-amber-600'
    },
    {
      id: 'custom',
      name: 'مخصص',
      nameEn: 'Custom',
      icon: '⚙️',
      color: 'from-gray-500 to-slate-500',
      bgColor: 'bg-gray-100',
      textColor: 'text-gray-600'
    }
  ];

  const handleSelectTemplate = (template) => {
    navigate('/create-rafd', { state: { template: template.id } });
  };

  return (
    <div className="min-h-screen p-6 pb-20">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate('/')}
          className="text-emerald-600 mb-6 flex items-center gap-2 hover:text-emerald-700"
        >
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          {t('back')}
        </button>

        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-2">اختر نوع الرفدة</h1>
          <p className="text-gray-600">اختر القالب المناسب لإنشاء رفدتك</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {templates.map((template) => (
            <button
              key={template.id}
              onClick={() => handleSelectTemplate(template)}
              className="group relative bg-white rounded-3xl p-8 shadow-md hover:shadow-2xl transition-all duration-300 text-center overflow-hidden"
              data-testid={`template-${template.id}`}
            >
              {/* Background Gradient */}
              <div className={`absolute inset-0 bg-gradient-to-br ${template.color} opacity-0 group-hover:opacity-10 transition-opacity`}></div>
              
              {/* Content */}
              <div className="relative z-10">
                <div className={`w-20 h-20 ${template.bgColor} rounded-full flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform`}>
                  <span className="text-4xl">{template.icon}</span>
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-2">{template.name}</h3>
                <p className={`text-sm font-semibold ${template.textColor}`}>{template.nameEn}</p>
              </div>

              {/* Arrow */}
              <div className="absolute bottom-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <svg className="w-6 h-6 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
                </svg>
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}

export default WalletTemplates;
