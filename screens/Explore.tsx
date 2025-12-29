
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { SERVICES, TRANSLATIONS } from '../constants';
import { ChevronLeft, Grid, Search, ArrowRight, Sparkles } from 'lucide-react';

export const Explore: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useStore();
  const t = TRANSLATIONS[language];

  const categories = [
    { name: 'Farming', items: SERVICES.filter(s => s.category === 'Market' || s.category === 'Labour') },
    { name: 'Health & Safety', items: SERVICES.filter(s => s.category === 'Health' || s.category === 'Safety') },
    { name: 'Utilities', items: SERVICES.filter(s => s.category === 'Utility' || s.category === 'Info') },
    { name: 'Finance', items: SERVICES.filter(s => s.category === 'Finance') },
  ];

  const handleModuleClick = (id: string) => {
    if (id === 'mandi') navigate('/mandi');
    else if (id === 'wallet') navigate('/wallet');
    else if (id === 'emergency') navigate('/emergency');
    else if (id === 'education') navigate('/education');
    else navigate(`/services/${id}`);
  };

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-4 px-1 pt-2">
        <button onClick={() => navigate(-1)} className="p-3 bg-white rounded-2xl shadow-sm text-gray-400 border border-gray-100 active:scale-90 transition-transform">
          <ChevronLeft size={24} />
        </button>
        <div>
          <h1 className="text-2xl font-black text-gray-800 tracking-tight">All Modules</h1>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Village Super Directory</p>
        </div>
      </div>

      <div className="relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
        <input 
          type="text" placeholder="Search a service..." 
          className="w-full h-14 pl-12 pr-4 bg-white border border-gray-100 rounded-2xl shadow-sm outline-none font-medium text-sm text-black"
        />
      </div>

      <div className="space-y-8">
        {categories.map((cat, idx) => (
          <div key={idx} className="space-y-4">
            <h3 className="px-2 text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">{cat.name}</h3>
            <div className="grid grid-cols-2 gap-4">
              {cat.items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => handleModuleClick(item.id)}
                  className="bg-white p-6 rounded-[32px] border border-gray-50 shadow-sm flex flex-col items-center text-center gap-3 active:scale-95 transition-all group"
                >
                  <div className="w-14 h-14 bg-neutral rounded-2xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform shadow-inner">
                    {React.cloneElement(item.icon as React.ReactElement<any>, { size: 28 })}
                  </div>
                  <div>
                    <p className="font-black text-gray-800 text-xs tracking-tight">{language === 'en' ? item.name : item.nameHi}</p>
                    <p className="text-[8px] text-gray-400 font-bold uppercase tracking-widest mt-1">{item.category}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-primary/5 p-8 rounded-[40px] border border-primary/10 flex flex-col items-center text-center gap-4">
        <div className="w-16 h-16 bg-primary rounded-3xl flex items-center justify-center text-white shadow-xl shadow-primary/20">
          <Sparkles size={32} />
        </div>
        <div>
          <h4 className="text-lg font-black text-gray-800 tracking-tight">Missing something?</h4>
          <p className="text-[10px] text-gray-500 font-bold uppercase tracking-widest mt-1">Request a new village module</p>
        </div>
        <button className="h-14 px-8 bg-primary text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 active:scale-95 transition-all">
          Suggest Feature
        </button>
      </div>
    </div>
  );
};
