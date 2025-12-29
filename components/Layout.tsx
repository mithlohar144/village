
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { 
  Home, 
  Sprout, 
  Wallet, 
  MessageSquare, 
  UserCircle, 
  Bell, 
  MapPin, 
  Briefcase,
  LayoutGrid,
  TrendingUp,
  Database,
  DatabaseZap
} from 'lucide-react';
import { useStore } from '../store';
import { TRANSLATIONS } from '../constants';
import { SOSButton } from './SOSButton';
import { PopupMessage } from './PopupMessage';

export const Layout = ({ children }: { children?: React.ReactNode }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { language, currentVillage, apiStatus, notifications, currentMode } = useStore();
  const t = TRANSLATIONS[language];

  const unreadCount = notifications.filter(n => !n.isRead).length;

  const consumerNav = [
    { icon: <Home size={22} />, label: t.home, path: '/' },
    { icon: <Sprout size={22} />, label: t.mandi, path: '/mandi' },
    { icon: <Wallet size={22} />, label: t.wallet, path: '/wallet' },
    { icon: <MessageSquare size={22} />, label: t.chats, path: '/chats' },
    { icon: <UserCircle size={22} />, label: t.profile, path: '/profile' },
  ];

  const providerNav = [
    { icon: <LayoutGrid size={22} />, label: 'Dashboard', path: '/provider' },
    { icon: <Briefcase size={22} />, label: 'Jobs', path: '/bookings' },
    { icon: <TrendingUp size={22} />, label: 'Earnings', path: '/wallet' },
    { icon: <MessageSquare size={22} />, label: t.chats, path: '/chats' },
    { icon: <UserCircle size={22} />, label: t.profile, path: '/profile' },
  ];

  const navItems = currentMode === 'provider' ? providerNav : consumerNav;

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-neutral">
      {/* Top Bar with Notch Support */}
      <header className="bg-primary text-white p-4 safe-pt flex justify-between items-center shadow-lg z-50">
        <div className="flex items-center gap-2">
          <div className="bg-white/20 p-1.5 rounded-lg">
            <MapPin size={16} className="text-accent" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold tracking-tight text-xs">{currentVillage}</span>
            <div className="flex items-center gap-1">
              {apiStatus === 'online' ? (
                <div className="flex items-center gap-1">
                  <DatabaseZap size={8} className="text-accent animate-pulse" />
                  <span className="text-[7px] font-black uppercase tracking-tighter text-accent">DB Connected</span>
                </div>
              ) : (
                <div className="flex items-center gap-1">
                  <Database size={8} className="text-red-300" />
                  <span className="text-[7px] font-black uppercase tracking-tighter text-red-300">Offline Mode</span>
                </div>
              )}
            </div>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button 
            onClick={() => navigate('/notifications')}
            className="relative p-2.5 bg-white/10 rounded-xl active:scale-90 transition-all border border-white/5"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-[9px] font-black rounded-full border-2 border-primary flex items-center justify-center">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </button>
        </div>
      </header>

      {/* Content Area */}
      <main className="flex-1 overflow-y-auto pb-32 p-4 no-scrollbar">
        {children}
      </main>

      <PopupMessage />
      {currentMode === 'consumer' && <SOSButton />}

      {/* Bottom Nav with Safe Bottom Support */}
      <nav className="fixed bottom-0 left-0 right-0 max-w-md mx-auto bg-white/80 backdrop-blur-xl border-t border-gray-100 flex justify-around items-center pt-3 pb-safe-mb px-2 z-40 shadow-[0_-4px_20px_rgba(0,0,0,0.03)] rounded-t-[32px]">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate(item.path)}
              className={`flex flex-col items-center gap-1.5 transition-all min-w-[60px] pb-2 ${
                isActive ? 'text-primary' : 'text-gray-400'
              }`}
            >
              <div className={`p-1 rounded-xl transition-all ${isActive ? 'bg-primary/5 scale-110' : ''}`}>
                {item.icon}
              </div>
              <span className={`text-[9px] font-black uppercase tracking-widest ${isActive ? 'opacity-100' : 'opacity-40'}`}>
                {item.label}
              </span>
            </button>
          );
        })}
      </nav>
    </div>
  );
};
