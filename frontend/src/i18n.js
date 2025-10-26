import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

const resources = {
  ar: {
    translation: {
      // Auth
      "phone_number": "رقم الهاتف",
      "enter_phone": "أدخل رقم هاتفك",
      "send_code": "إرسال الرمز",
      "verify_code": "تحقق من الرمز",
      "enter_code": "أدخل رمز التحقق",
      "enter_name": "أدخل اسمك",
      "name": "الاسم",
      "verify": "تحقق",
      "login": "تسجيل الدخول",
      
      // Dashboard
      "welcome": "مرحباً",
      "my_balance": "رصيدي",
      "sar": "ريال",
      "send_money": "إرسال",
      "receive_money": "استقبال",
      "create_rafd": "إنشاء رفدة",
      "my_rafds": "رفداتي",
      "notifications": "الإشعارات",
      "recent_transactions": "المعاملات الأخيرة",
      "no_transactions": "لا توجد معاملات",
      
      // Wallet
      "top_up": "شحن المحفظة",
      "withdraw": "سحب",
      "amount": "المبلغ",
      "enter_amount": "أدخل المبلغ",
      "confirm": "تأكيد",
      "cancel": "إلغاء",
      "balance": "الرصيد",
      
      // Send Money
      "send": "إرسال",
      "recipient_phone": "رقم هاتف المستقبل",
      "scan_qr": "مسح QR",
      "send_to": "إرسال إلى",
      
      // Receive Money
      "receive": "استقبال",
      "my_qr_code": "رمز QR الخاص بي",
      "share_phone": "شارك رقم هاتفك",
      
      // Rafd
      "rafd": "رفدة",
      "rafd_name": "اسم الرفدة",
      "purpose": "الغرض",
      "target_amount": "المبلغ المستهدف",
      "current_amount": "المبلغ الحالي",
      "hide_contributors": "إخفاء أسماء المساهمين",
      "create": "إنشاء",
      "contribute": "المساهمة",
      "contributors": "المساهمون",
      "close_rafd": "إغلاق الرفدة",
      "share": "مشاركة",
      "anonymous": "مجهول",
      "active": "نشط",
      "completed": "مكتمل",
      "closed": "مغلق",
      "progress": "التقدم",
      "goal_reached": "تم الوصول للهدف!",
      
      // Notifications
      "no_notifications": "لا توجد إشعارات",
      "mark_as_read": "تحديد كمقروء",
      
      // Settings
      "settings": "الإعدادات",
      "language": "اللغة",
      "arabic": "العربية",
      "english": "English",
      "profile": "الملف الشخصي",
      "logout": "تسجيل خروج",
      
      // Messages
      "success": "نجح",
      "error": "خطأ",
      "insufficient_balance": "رصيد غير كافٍ",
      "transaction_successful": "تمت المعاملة بنجاح",
      "rafd_created": "تم إنشاء الرفدة بنجاح",
      "contribution_successful": "تمت المساهمة بنجاح",
      "rafd_closed": "تم إغلاق الرفدة وتحويل المبلغ",
      
      // Actions
      "back": "رجوع",
      "close": "إغلاق",
      "save": "حفظ",
      "edit": "تعديل",
      "delete": "حذف",
      "view_details": "عرض التفاصيل",
    }
  },
  en: {
    translation: {
      // Auth
      "phone_number": "Phone Number",
      "enter_phone": "Enter your phone number",
      "send_code": "Send Code",
      "verify_code": "Verify Code",
      "enter_code": "Enter verification code",
      "enter_name": "Enter your name",
      "name": "Name",
      "verify": "Verify",
      "login": "Login",
      
      // Dashboard
      "welcome": "Welcome",
      "my_balance": "My Balance",
      "sar": "SAR",
      "send_money": "Send",
      "receive_money": "Receive",
      "create_rafd": "Create Rafd",
      "my_rafds": "My Rafds",
      "notifications": "Notifications",
      "recent_transactions": "Recent Transactions",
      "no_transactions": "No transactions",
      
      // Wallet
      "top_up": "Top Up",
      "withdraw": "Withdraw",
      "amount": "Amount",
      "enter_amount": "Enter amount",
      "confirm": "Confirm",
      "cancel": "Cancel",
      "balance": "Balance",
      
      // Send Money
      "send": "Send",
      "recipient_phone": "Recipient Phone",
      "scan_qr": "Scan QR",
      "send_to": "Send to",
      
      // Receive Money
      "receive": "Receive",
      "my_qr_code": "My QR Code",
      "share_phone": "Share your phone number",
      
      // Rafd
      "rafd": "Rafd",
      "rafd_name": "Rafd Name",
      "purpose": "Purpose",
      "target_amount": "Target Amount",
      "current_amount": "Current Amount",
      "hide_contributors": "Hide Contributors",
      "create": "Create",
      "contribute": "Contribute",
      "contributors": "Contributors",
      "close_rafd": "Close Rafd",
      "share": "Share",
      "anonymous": "Anonymous",
      "active": "Active",
      "completed": "Completed",
      "closed": "Closed",
      "progress": "Progress",
      "goal_reached": "Goal Reached!",
      
      // Notifications
      "no_notifications": "No notifications",
      "mark_as_read": "Mark as Read",
      
      // Settings
      "settings": "Settings",
      "language": "Language",
      "arabic": "العربية",
      "english": "English",
      "profile": "Profile",
      "logout": "Logout",
      
      // Messages
      "success": "Success",
      "error": "Error",
      "insufficient_balance": "Insufficient balance",
      "transaction_successful": "Transaction successful",
      "rafd_created": "Rafd created successfully",
      "contribution_successful": "Contribution successful",
      "rafd_closed": "Rafd closed and funds transferred",
      
      // Actions
      "back": "Back",
      "close": "Close",
      "save": "Save",
      "edit": "Edit",
      "delete": "Delete",
      "view_details": "View Details",
    }
  }
};

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: 'ar', // default language
    fallbackLng: 'ar',
    interpolation: {
      escapeValue: false
    }
  });

export default i18n;
