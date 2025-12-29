
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { SERVICES, TRANSLATIONS } from '../constants';
import { Search, Sparkles, Navigation, Droplets, Wind, Sun, CloudRain, CloudSun, Cloud, Loader2, RefreshCw, ChevronRight, Award, MessageCircle, AlertTriangle, ArrowUpRight, ArrowDownRight, Grid } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

const MandiTicker = () => {
  const { mandiItems } = useStore();
  return (
    <div className="bg-white/50 backdrop-blur-sm border-y border-gray-100 py-2.5 overflow-hidden whitespace-nowrap">
      <div className="flex animate-marquee gap-8 items-center">
        {mandiItems.concat(mandiItems).map((item, i) => (
          <div key={i} className="flex items-center gap-2">
            <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">{item.name}:</span>
            <span className="text-xs font-black text-gray-800">₹{item.price}</span>
            {item.trend === 'up' ? 
              <ArrowUpRight size={14} className="text-green-500" /> : 
              <ArrowDownRight size={14} className="text-red-500" />
            }
          </div>
        ))}
      </div>
    </div>
  );
};

export const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const { language, walletBalance, addTransaction, weather, setWeather, currentVillage, showPopup } = useStore();
  const t = TRANSLATIONS[language];
  const [weatherLoading, setWeatherLoading] = useState(!weather);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (!weather) fetchWeather();
  }, []);

  const fetchWeather = async () => {
    setWeatherLoading(true);
    try {
      const pos = await new Promise<GeolocationPosition>((res, rej) => {
        navigator.geolocation.getCurrentPosition(res, rej, { timeout: 10000 });
      }).catch(() => null);

      const lat = pos?.coords.latitude || 28.6139;
      const lng = pos?.coords.longitude || 77.2090;

      const weatherRes = await fetch(
        `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true&hourly=relativehumidity_2m&timezone=auto`
      );
      const data = await weatherRes.json();
      const current = data.current_weather;
      
      let advisory = language === 'hi' ? 'मौसम के अनुसार अपनी फसलों का ध्यान रखें।' : 'Take care of your crops according to the weather.';

      try {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const prompt = `Weather: ${current.temperature}°C. Provide a 1-sentence agricultural advice for a farmer in ${language === 'hi' ? 'Hindi' : 'English'}.`;
        const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
        if (response.text) advisory = response.text.trim();
      } catch (aiErr) { console.error("AI Error:", aiErr); }

      setWeather({
        temp: Math.round(current.temperature), 
        condition: 'Clear Sky', 
        humidity: data.hourly.relativehumidity_2m[0],
        windSpeed: current.windspeed, 
        forecast: [], 
        advisory
      });
    } catch (err) { console.error("Weather failed:", err); } finally { setWeatherLoading(false); setRefreshing(false); }
  };

  const handleServiceClick = (id: string) => {
    if (id === 'mandi') navigate('/mandi');
    else if (id === 'wallet') navigate('/wallet');
    else if (id === 'emergency') navigate('/emergency');
    else if (id === 'education') navigate('/education');
    else navigate(`/services/${id}`);
  };

  return (
    <div className="space-y-6">
      <div className="-mx-4">
        <MandiTicker />
      </div>

      <div className="flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-[20px] bg-primary shadow-lg shadow-primary/20 flex items-center justify-center text-white">
            <Sparkles size={22} />
          </div>
          <div>
            <p className="text-[10px] font-black uppercase text-gray-400 tracking-[0.2em]">Village Connect</p>
            <h2 className="text-xl font-black text-gray-800 tracking-tight">Namaste, Farmer</h2>
          </div>
        </div>
        <button 
          onClick={() => { setRefreshing(true); fetchWeather(); }}
          className={`p-3 bg-white rounded-2xl shadow-sm border border-gray-50 active:scale-90 transition-all ${refreshing ? 'animate-spin' : ''}`}
        >
          <RefreshCw size={18} className="text-primary" />
        </button>
      </div>

      <div 
        onClick={() => navigate('/weather')}
        className="bg-white rounded-[40px] p-7 border border-gray-100 shadow-xl shadow-gray-200/40 relative overflow-hidden group active:scale-[0.98] transition-all"
      >
        <div className="flex justify-between items-start relative z-10">
          <div className="space-y-1">
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Village Forecast</p>
            <div className="flex items-baseline gap-2">
              <h3 className="text-5xl font-black text-gray-800 tracking-tighter">{weather?.temp || '--'}°</h3>
              <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{weather?.condition}</span>
            </div>
          </div>
          <div className="w-16 h-16 bg-primary/5 rounded-3xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
            <Sun size={36} />
          </div>
        </div>
        
        {weather?.advisory && (
          <div className="mt-6 p-4 bg-primary/5 rounded-[24px] border border-primary/10 flex items-start gap-3">
             <div className="w-8 h-8 bg-primary rounded-xl flex items-center justify-center text-white shrink-0 shadow-lg shadow-primary/20">
                <Sparkles size={16} />
             </div>
             <p className="text-[11px] font-bold text-gray-700 leading-snug">{weather.advisory}</p>
          </div>
        )}
      </div>

      <div>
        <div className="flex justify-between items-center mb-4 px-2">
          <h3 className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Quick Services</h3>
          <button onClick={() => navigate('/explore')} className="text-[10px] font-black text-primary uppercase tracking-widest flex items-center gap-1">
            View All <ChevronRight size={14} />
          </button>
        </div>
        <div className="grid grid-cols-4 gap-3">
          {SERVICES.slice(0, 7).map((service) => (
            <button
              key={service.id}
              onClick={() => handleServiceClick(service.id)}
              className="bg-white aspect-square rounded-[28px] shadow-sm border border-gray-50 flex flex-col items-center justify-center gap-2 active:scale-90 transition-all group"
            >
              <div className="text-primary group-hover:scale-110 transition-transform">
                {React.cloneElement(service.icon as React.ReactElement<any>, { size: 24 })}
              </div>
              <span className="text-[8px] font-black uppercase text-gray-500 tracking-widest">{language === 'en' ? service.name : service.nameHi}</span>
            </button>
          ))}
          <button
            onClick={() => navigate('/explore')}
            className="bg-neutral aspect-square rounded-[28px] shadow-sm border border-gray-50 flex flex-col items-center justify-center gap-2 active:scale-90 transition-all group"
          >
            <div className="text-gray-400 group-hover:scale-110 transition-transform">
              <Grid size={24} />
            </div>
            <span className="text-[8px] font-black uppercase text-gray-400 tracking-widest">More</span>
          </button>
        </div>
      </div>

      <div 
        onClick={() => navigate('/wallet')}
        className="bg-primary p-7 rounded-[40px] text-white shadow-2xl shadow-primary/30 relative overflow-hidden group active:scale-[0.98] transition-all"
      >
        <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -mr-24 -mt-24 blur-3xl" />
        <div className="flex justify-between items-center relative z-10">
          <div>
            <p className="text-[10px] font-black uppercase tracking-[0.2em] opacity-60">Available Balance</p>
            <h3 className="text-4xl font-black mt-1 tracking-tighter">₹{walletBalance}</h3>
          </div>
          <div className="bg-white/20 backdrop-blur-md p-4 rounded-2xl border border-white/20">
            <ChevronRight size={24} />
          </div>
        </div>
      </div>

      <div className="bg-white p-7 rounded-[40px] border border-gray-100 shadow-sm space-y-5">
        <div className="flex justify-between items-center">
          <h3 className="font-black text-gray-800 tracking-tight">Village Pulse</h3>
          <span className="bg-accent/10 text-accent px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-widest">+₹2 Reward</span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <button 
            onClick={() => {
              addTransaction({ type: 'credit', amount: 2, description: 'Reward: Issue Reported' });
              showPopup({ type: 'success', title: 'Report Filed', message: 'The community has been notified. ₹2 added!' });
            }}
            className="bg-neutral p-4 rounded-[24px] border border-gray-50 flex flex-col gap-2 items-start active:bg-gray-100 transition-colors"
          >
            <AlertTriangle size={18} className="text-accent" />
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-600">Report Issue</span>
          </button>
          <button 
            onClick={() => navigate('/chats')}
            className="bg-neutral p-4 rounded-[24px] border border-gray-50 flex flex-col gap-2 items-start active:bg-gray-100 transition-colors"
          >
            <MessageCircle size={18} className="text-primary" />
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-600">Voice Assistant</span>
          </button>
        </div>
      </div>
    </div>
  );
};
