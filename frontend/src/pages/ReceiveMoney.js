import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';
import { getUserQR } from '@/api';
import { QRCodeSVG } from 'qrcode.react';

function ReceiveMoney({ user }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [qrData, setQrData] = useState(null);

  useEffect(() => {
    loadQR();
  }, []);

  const loadQR = async () => {
    try {
      const response = await getUserQR();
      setQrData(response.data);
    } catch (error) {
      console.error('Failed to load QR', error);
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
            <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m0 0l-4-4m4 4l4-4" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">{t('receive_money')}</h1>
            <p className="text-gray-600">{t('share_phone')}</p>
          </div>

          {/* QR Code */}
          <div className="bg-gray-50 rounded-2xl p-8 mb-6">
            <div className="bg-white p-4 rounded-xl inline-block mx-auto" data-testid="qr-code-container">
              {qrData && (
                <QRCodeSVG
                  value={`rafda://user/${qrData.phone}`}
                  size={200}
                  level="H"
                  includeMargin={true}
                />
              )}
            </div>
          </div>

          {/* Phone Number */}
          <div className="text-center">
            <p className="text-gray-600 mb-2">{t('phone_number')}</p>
            <p className="text-3xl font-bold text-gray-800" data-testid="user-phone">{user.phone}</p>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ReceiveMoney;