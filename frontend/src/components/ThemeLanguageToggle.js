import { useTranslation } from 'react-i18next';
import { useTheme } from '@/hooks/useTheme';

function ThemeLanguageToggle() {
  const { i18n } = useTranslation();
  const { theme, toggleTheme } = useTheme();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'ar' ? 'en' : 'ar';
    i18n.changeLanguage(newLang);
    document.dir = newLang === 'ar' ? 'rtl' : 'ltr';
    localStorage.setItem('language', newLang);
  };

  return (
    <div className="flex items-center gap-2">
      {/* Language Toggle */}
      <button
        onClick={toggleLanguage}
        className="p-2 bg-white/20 dark:bg-gray-700 rounded-full hover:bg-white/30 dark:hover:bg-gray-600 transition"
        title={i18n.language === 'ar' ? 'Switch to English' : 'التبديل للعربية'}
        data-testid="language-toggle"
      >
        <span className="text-sm font-bold text-white dark:text-gray-200">
          {i18n.language === 'ar' ? 'EN' : 'AR'}
        </span>
      </button>

      {/* Theme Toggle */}
      <button
        onClick={toggleTheme}
        className="p-2 bg-white/20 dark:bg-gray-700 rounded-full hover:bg-white/30 dark:hover:bg-gray-600 transition"
        title={theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
        data-testid="theme-toggle"
      >
        {theme === 'dark' ? (
          <svg className="w-5 h-5 text-yellow-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M16 12a4 4 0 11-8 0 4 4 0 018 0z" />
          </svg>
        ) : (
          <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
          </svg>
        )}
      </button>
    </div>
  );
}

export default ThemeLanguageToggle;
