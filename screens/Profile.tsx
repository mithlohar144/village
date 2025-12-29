
import React from 'react';
import { useStore } from '../store';
import { TRANSLATIONS } from '../constants';
import { 
  ShieldCheck, 
  LogOut, 
  ChevronRight, 
  Settings, 
  Bell, 
  HelpCircle, 
  CalendarCheck, 
  Award, 
  MapPin, 
  Phone, 
  Edit3, 
  ShieldAlert,
  FileText,
  Lock,
  Share2,
  Info,
  Loader2,
  Heart,
  Server,
  CloudOff,
  Cloud,
  Languages,
  ArrowLeftRight,
  Briefcase
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const Profile: React.FC = () => {
  const navigate = useNavigate();
  const { user, language, setLanguage, setUser, walletBalance, serviceBookings, apiStatus, currentMode, setMode, showPopup } = useStore();
  const t = TRANSLATIONS[language];

  if (!user) return null;

  const handleLogout = () => {
    setUser(null);
    navigate('/language');
  };

  const handleSwitchMode = () => {
    const newMode = currentMode === 'consumer' ? 'provider' : 'consumer';
    setMode(newMode);
    showPopup({
      type: 'success',
      title: `Switched to ${newMode === 'provider' ? 'Provider' : 'Consumer'} Mode`,
      message: `You are now in the ${newMode} dashboard.`
    });
    navigate(newMode === 'provider' ? '/provider' : '/');
  };

  const menuSections = [
    {
      title: 'Activity',
      items: [
        { icon: <CalendarCheck size={20} />, label: 'My Bookings', color: 'text-primary bg-primary/10', path: '/bookings' },
        { icon: <Award size={20} />, label: 'Rewards & Earnings', color: 'text-accent bg-accent/10', path: '/wallet' },
      ]
    },
    {
      title: 'App Settings',
      items: [
        { 
          icon: <Languages size={20} />, 
          label: language === 'en' ? 'Switch to Hindi' : 'English में बदलें', 
          color: 'text-orange-500 bg-orange-50', 
          action: () => setLanguage(language === 'en' ? 'hi' : 'en') 
        },
        { icon: <Bell size={20} />, label: 'Notifications', color: 'text-blue-500 bg-blue-50', path: '/notifications' },
      ]
    },
    {
      title: 'Security',
      items: [
        { icon: <Lock size={20} />, label: 'Privacy & Security', color: 'text-purple-500 bg-purple-50', path: '#' },
        { icon: <Settings size={20} />, label: 'App Settings', color: 'text-gray-500 bg-gray-100', path: '#' },
      ]
    }
  ];

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-500">
      <div className="relative pt-8 pb-6 px-6 bg-white rounded-[48px] border border-gray-100 shadow-sm overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
        
        <div className="absolute top-6 left-6 z-20">
           <div className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[8px] font-black uppercase tracking-widest border transition-all ${
             apiStatus === 'online' ? 'bg-green-50 text-green-600 border-green-100' : 'bg-gray-100 text-gray-400 border-gray-200'
           }`}>
             {apiStatus === 'online' ? <Cloud size={10} /> : <CloudOff size={10} />}
             Server: {apiStatus}
           </div>
        </div>

        <div className="relative z-10 flex flex-col items-center">
          <div className="relative group">
            <div className="w-28 h-28 rounded-full p-1.5 border-4 border-primary/10 bg-white shadow-xl relative overflow-hidden">
              <img 
                src={user.avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.phone}`} 
                className="w-full h-full rounded-full object-cover bg-neutral" 
                alt="Avatar" 
              />
            </div>
            <button 
              onClick={() => navigate('/profile/edit')}
              className="absolute bottom-1 right-1 bg-primary text-white p-2 rounded-full border-2 border-white shadow-lg active:scale-90 transition-transform"
            >
              <Edit3 size={14} />
            </button>
            {user.kycStatus === 'verified' && (
              <div className="absolute -top-1 -right-1 bg-green-500 text-white p-1 rounded-full border-2 border-white shadow-md">
                <ShieldCheck size={12} />
              </div>
            )}
          </div>

          <div className="mt-4 text-center">
            <h2 className="text-2xl font-black text-gray-800 tracking-tight">
              {user.name || 'Village Member'}
            </h2>
            <div className="flex items-center justify-center gap-2 mt-1 text-gray-400 font-bold uppercase text-[10px] tracking-widest">
              <Phone size={10} className="text-primary" />
              <span>+91 {user.phone}</span>
            </div>
          </div>

          <div className="mt-6 flex flex-col items-center gap-3">
             <div className="flex gap-3">
               <span className="px-4 py-2 bg-primary/10 text-primary text-[10px] font-black uppercase rounded-full border border-primary/5 tracking-wider">
                 {currentMode === 'provider' ? 'Service Provider' : 'Village Member'}
               </span>
             </div>
          </div>
        </div>
      </div>

      {/* Mode Switch Card */}
      <div 
        onClick={handleSwitchMode}
        className="bg-accent p-6 rounded-[40px] text-white shadow-xl shadow-accent/20 flex items-center justify-between group active:scale-[0.98] transition-all cursor-pointer overflow-hidden relative"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-2xl group-hover:scale-125 transition-transform duration-700"></div>
        <div className="flex items-center gap-4 relative z-10">
           <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center backdrop-blur-md">
              <Briefcase size={28} />
           </div>
           <div>
              <p className="text-[10px] font-black uppercase tracking-widest opacity-80">
                {currentMode === 'consumer' ? 'Earnings Waiting' : 'Switch to Buying'}
              </p>
              <p className="text-lg font-black tracking-tight">
                {currentMode === 'consumer' ? 'Switch to Provider Panel' : 'Switch to Consumer Mode'}
              </p>
           </div>
        </div>
        <ArrowLeftRight size={24} className="opacity-40 group-hover:rotate-180 transition-transform duration-500 relative z-10" />
      </div>

      <div className="grid grid-cols-3 gap-3">
        {[
          { label: 'Bookings', value: serviceBookings.length, icon: <CalendarCheck size={16} />, color: 'text-blue-500' },
          { label: 'Earnings', value: `₹${walletBalance}`, icon: <Award size={16} />, color: 'text-accent' },
          { label: 'Rating', value: '5.0', icon: <Heart size={16} />, color: 'text-green-500' },
        ].map((stat, i) => (
          <div key={i} className="bg-white p-4 rounded-[28px] border border-gray-100 shadow-sm flex flex-col items-center text-center">
            <div className={`${stat.color} mb-2 opacity-80`}>{stat.icon}</div>
            <p className="text-lg font-black text-gray-800">{stat.value}</p>
            <p className="text-[9px] font-black uppercase text-gray-400 tracking-widest">{stat.label}</p>
          </div>
        ))}
      </div>

      <div className="space-y-6">
        {menuSections.map((section, sIdx) => (
          <div key={sIdx} className="space-y-3">
            <h3 className="px-4 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">{section.title}</h3>
            <div className="bg-white rounded-[32px] border border-gray-50 shadow-sm overflow-hidden">
              {section.items.map((item, iIdx) => (
                <button 
                  key={iIdx} 
                  onClick={() => item.action ? item.action() : item.path !== '#' && navigate(item.path)}
                  className={`w-full p-4 flex items-center justify-between hover:bg-neutral active:bg-neutral transition-colors ${
                    iIdx !== section.items.length - 1 ? 'border-b border-gray-50/50' : ''
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${item.color}`}>
                      {item.icon}
                    </div>
                    <span className="font-bold text-gray-700 text-sm">{item.label}</span>
                  </div>
                  <ChevronRight size={18} className="text-gray-300" />
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <button 
        onClick={handleLogout}
        className="w-full h-16 bg-red-50 text-red-600 rounded-[28px] border border-red-100/50 flex items-center justify-center gap-3 font-black text-sm transition-all active:scale-[0.98] mt-4"
      >
        <LogOut size={20} />
        Log Out
      </button>
    </div>
  );
};
