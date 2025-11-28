import * as Icons from 'lucide-react';

function RafdIcon({ iconName, className = 'w-6 h-6', fallback = 'Wallet' }) {
  // Get icon component by name, fallback to Wallet if not found
  const IconComponent = Icons[iconName] || Icons[fallback];
  
  return <IconComponent className={className} />;
}

export default RafdIcon;
