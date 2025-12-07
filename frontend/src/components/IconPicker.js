import { useState } from 'react';
import * as Icons from 'lucide-react';

// قائمة شاملة من الأيقونات المصنفة حسب الفئات
const iconCategories = {
  'سفر وطيران': [
    'Plane', 'PlaneTakeoff', 'PlaneLanding', 'MapPin', 'Map', 'Globe', 
    'Compass', 'Luggage', 'Ship', 'Train', 'Bus', 'Car', 'Bike'
  ],
  'زواج وعائلة': [
    'Heart', 'HeartHandshake', 'Users', 'Baby', 'Rings', 'PartyPopper',
    'Gift', 'GiftOpen', 'Cake', 'Wine', 'Music', 'Camera'
  ],
  'تعليم': [
    'GraduationCap', 'Book', 'BookOpen', 'Library', 'School', 'Microscope',
    'FlaskConical', 'Trophy', 'Medal', 'Award', 'Lightbulb', 'Pencil'
  ],
  'صحة ورياضة': [
    'Heart', 'Activity', 'Dumbbell', 'Apple', 'Pill', 'Stethoscope',
    'Hospital', 'Ambulance', 'Cross', 'Zap', 'Bike', 'Watch'
  ],
  'مال وأعمال': [
    'DollarSign', 'CreditCard', 'Wallet', 'Banknote', 'Coins', 'PiggyBank',
    'TrendingUp', 'TrendingDown', 'BarChart', 'PieChart', 'Calculator', 'Briefcase'
  ],
  'منزل وعقار': [
    'Home', 'Building', 'Building2', 'Key', 'Door', 'BedDouble',
    'Sofa', 'Lamp', 'Armchair', 'Warehouse', 'Store', 'MapPin'
  ],
  'طعام وشراب': [
    'Coffee', 'Pizza', 'IceCream', 'Cake', 'Wine', 'Beer',
    'Utensils', 'ChefHat', 'CookingPot', 'Apple', 'Salad', 'Cookie'
  ],
  'تسوق وهدايا': [
    'ShoppingCart', 'ShoppingBag', 'Gift', 'GiftOpen', 'Tag', 'Percent',
    'Store', 'Package', 'Box', 'Shirt', 'Watch', 'Gem'
  ],
  'تقنية': [
    'Smartphone', 'Laptop', 'Monitor', 'Tablet', 'Gamepad', 'Headphones',
    'Speaker', 'Wifi', 'Bluetooth', 'Cpu', 'HardDrive', 'Usb'
  ],
  'ترفيه': [
    'Tv', 'Film', 'Music', 'Video', 'Gamepad2', 'Ticket',
    'PartyPopper', 'Sparkles', 'Star', 'Sun', 'Moon', 'Drama'
  ],
  'طبيعة': [
    'Flower', 'TreePine', 'Trees', 'Leaf', 'Mountain', 'Waves',
    'Cloud', 'CloudRain', 'Sun', 'Moon', 'Star', 'Sparkles'
  ],
  'حيوانات': [
    'Cat', 'Dog', 'Bird', 'Fish', 'Rabbit', 'Turtle',
    'Bug', 'Squirrel', 'Footprints', 'Bone', 'PawPrint', 'Egg'
  ],
  'أخرى': [
    'CircleDot', 'Square', 'Triangle', 'Star', 'Heart', 'Smile',
    'Flag', 'Bell', 'Clock', 'Calendar', 'Lock', 'Unlock'
  ]
};

function IconPicker({ selectedIcon, onSelectIcon, className = '' }) {
  const [activeCategory, setActiveCategory] = useState(Object.keys(iconCategories)[0]);
  const [searchTerm, setSearchTerm] = useState('');

  // الحصول على مكون الأيقونة من اسمها
  const getIconComponent = (iconName) => {
    const IconComponent = Icons[iconName];
    return IconComponent || Icons.Circle;
  };

  // تصفية الأيقونات بناءً على البحث
  const getFilteredIcons = () => {
    if (searchTerm) {
      const allIcons = Object.values(iconCategories).flat();
      return allIcons.filter(icon => 
        icon.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    return iconCategories[activeCategory] || [];
  };

  const filteredIcons = getFilteredIcons();

  return (
    <div className={`bg-white dark:bg-gray-800 rounded-xl border-2 border-gray-200 dark:border-gray-600 p-4 ${className}`}>
      {/* البحث */}
      <div className="mb-4">
        <input
          type="text"
          placeholder="ابحث عن أيقونة..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full px-3 py-2 border-2 border-gray-200 dark:border-gray-600 rounded-lg focus:border-brand-primary focus:outline-none dark:bg-gray-700 dark:text-white"
        />
      </div>

      {/* الفئات */}
      {!searchTerm && (
        <div className="mb-4 flex flex-wrap gap-2">
          {Object.keys(iconCategories).map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
                activeCategory === category
                  ? 'bg-brand-primary text-white'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {/* الأيقونة المختارة حالياً */}
      {selectedIcon && (
        <div className="mb-4 p-3 bg-brand-bg dark:bg-emerald-900/20 border-2 border-emerald-200 dark:border-brand-dark rounded-lg flex items-center gap-3">
          <div className="w-10 h-10 bg-brand-light/20 dark:bg-emerald-800 rounded-lg flex items-center justify-center">
            {(() => {
              const IconComponent = getIconComponent(selectedIcon);
              return <IconComponent className="w-6 h-6 text-brand-primary dark:text-brand-light" />;
            })()}
          </div>
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            الأيقونة المختارة: {selectedIcon}
          </span>
        </div>
      )}

      {/* شبكة الأيقونات */}
      <div className="grid grid-cols-6 sm:grid-cols-8 md:grid-cols-10 gap-2 max-h-96 overflow-y-auto">
        {filteredIcons.map((iconName) => {
          const IconComponent = getIconComponent(iconName);
          const isSelected = selectedIcon === iconName;
          
          return (
            <button
              key={iconName}
              onClick={() => onSelectIcon(iconName)}
              className={`w-12 h-12 rounded-lg flex items-center justify-center transition-all hover:scale-110 ${
                isSelected
                  ? 'bg-brand-primary text-white ring-2 ring-brand-primary ring-offset-2'
                  : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-600'
              }`}
              title={iconName}
            >
              <IconComponent className="w-6 h-6" />
            </button>
          );
        })}
      </div>

      {filteredIcons.length === 0 && (
        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
          لم يتم العثور على أيقونات
        </div>
      )}

      {/* عدد الأيقونات */}
      <div className="mt-3 text-xs text-gray-500 dark:text-gray-400 text-center">
        {filteredIcons.length} أيقونة متاحة
      </div>
    </div>
  );
}

export default IconPicker;
