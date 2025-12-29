
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { TRANSLATIONS } from '../constants';
import { ChevronLeft, BookOpen, Sparkles, Play, FileText, ArrowRight, Loader2, Search } from 'lucide-react';
import { GoogleGenAI } from '@google/genai';

export const Education: React.FC = () => {
  const navigate = useNavigate();
  const { language } = useStore();
  const t = TRANSLATIONS[language];
  const [loading, setLoading] = useState(false);
  const [tip, setTip] = useState<string | null>(null);

  const getAiAdvice = async () => {
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const prompt = `Provide 3 short bullet points for current seasonal farming in ${language === 'hi' ? 'Hindi' : 'English'}. Include pest control and water management.`;
      const response = await ai.models.generateContent({ model: 'gemini-3-flash-preview', contents: prompt });
      setTip(response.text || "Try again later.");
    } catch (e) {
      setTip("Connect to internet for AI learning tips.");
    } finally {
      setLoading(false);
    }
  };

  const courses = [
    { title: 'Organic Farming 101', duration: '12 Mins', icon: <BookOpen className="text-green-500" /> },
    { title: 'Modern Irrigation', duration: '8 Mins', icon: <Play className="text-blue-500" /> },
    { title: 'Pest Management', duration: '15 Mins', icon: <FileText className="text-orange-500" /> },
  ];

  return (
    <div className="space-y-6 pb-24">
      <div className="flex items-center gap-4 px-1 pt-2">
        <button onClick={() => navigate(-1)} className="p-3 bg-white rounded-2xl shadow-sm text-gray-400 border border-gray-100 active:scale-90 transition-transform">
          <ChevronLeft size={24} />
        </button>
        <div>
          <h1 className="text-2xl font-black text-gray-800 tracking-tight">Kisan Pathshala</h1>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Village Academy</p>
        </div>
      </div>

      <div className="bg-primary p-8 rounded-[48px] text-white shadow-2xl shadow-primary/20 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -mr-16 -mt-16 blur-xl" />
        <div className="flex flex-col items-center text-center gap-4 relative z-10">
          <div className="w-16 h-16 bg-white/20 backdrop-blur-md rounded-3xl flex items-center justify-center border border-white/20">
            <Sparkles size={32} />
          </div>
          <div>
            <h2 className="text-xl font-black tracking-tight">AI Smart Advisor</h2>
            <p className="text-[9px] font-black uppercase tracking-widest opacity-60">Personalized Farming Advice</p>
          </div>
          {tip ? (
            <div className="bg-white/10 backdrop-blur-md p-6 rounded-[32px] border border-white/10 text-left w-full">
              <p className="text-xs font-medium leading-relaxed whitespace-pre-line">{tip}</p>
              <button onClick={() => setTip(null)} className="mt-4 text-[9px] font-black uppercase tracking-widest underline opacity-60">Refresh Advice</button>
            </div>
          ) : (
            <button 
              onClick={getAiAdvice} disabled={loading}
              className="w-full h-16 bg-white text-primary rounded-[24px] font-black text-xs uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 active:scale-95 transition-all"
            >
              {loading ? <Loader2 className="animate-spin" /> : <>Get Seasonal Advice <ArrowRight size={16} /></>}
            </button>
          )}
        </div>
      </div>

      <div className="space-y-4">
        <div className="flex justify-between items-center px-2">
          <h3 className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Free Courses</h3>
          <span className="text-[10px] font-black text-primary uppercase tracking-widest">New</span>
        </div>
        <div className="space-y-3">
          {courses.map((course, i) => (
            <div key={i} className="bg-white p-5 rounded-[32px] border border-gray-50 shadow-sm flex items-center justify-between group active:scale-[0.98] transition-all">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-neutral rounded-2xl flex items-center justify-center shadow-inner">
                  {course.icon}
                </div>
                <div>
                  <h4 className="font-black text-gray-800 text-sm leading-tight">{course.title}</h4>
                  <p className="text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-1">{course.duration}</p>
                </div>
              </div>
              <button className="w-10 h-10 bg-primary/5 text-primary rounded-xl flex items-center justify-center">
                <Play size={16} fill="currentColor" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-neutral p-6 rounded-[32px] border border-gray-100 flex gap-4">
        <BookOpen className="text-primary shrink-0" />
        <div>
          <p className="text-[10px] font-black text-gray-800 uppercase tracking-widest">Government Schemes</p>
          <p className="text-[10px] text-gray-500 font-medium leading-relaxed mt-1">
            Browse active agricultural grants and subsidies available for {language === 'hi' ? 'उत्तर प्रदेश' : 'your region'}.
          </p>
        </div>
      </div>
    </div>
  );
};
