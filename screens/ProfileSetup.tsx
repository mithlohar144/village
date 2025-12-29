
import React, { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { TRANSLATIONS } from '../constants';
import { User, MapPin, Camera, ArrowRight, Loader2 } from 'lucide-react';

const resizeImage = (file: File): Promise<string> => {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 400;
        const scale = MAX_WIDTH / img.width;
        canvas.width = MAX_WIDTH;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', 0.7));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
};

export const ProfileSetup: React.FC = () => {
  const navigate = useNavigate();
  const { user, updateProfile, isLoading } = useStore();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [name, setName] = useState('');
  const [village, setVillage] = useState('');
  const [avatar, setAvatar] = useState('');

  if (!user) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const resized = await resizeImage(file);
      setAvatar(resized);
    }
  };

  const handleComplete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !village.trim()) return;

    await updateProfile({ name, village, avatar });

    if (user.role === 'provider') {
      navigate('/kyc');
    } else {
      navigate('/');
    }
  };

  return (
    <div className="min-h-screen bg-white p-6 flex flex-col items-center animate-in fade-in duration-500">
      <div className="w-full pt-8 flex flex-col items-center space-y-4">
        <div className="flex items-center gap-2">
           <div className="w-8 h-1 bg-primary rounded-full"></div>
           <div className="w-8 h-1 bg-primary rounded-full"></div>
           <div className="w-8 h-1 bg-primary rounded-full"></div>
        </div>
        <p className="text-[10px] font-black text-primary uppercase tracking-[0.2em]">Step 3: Identity Setup</p>
      </div>

      <div className="mt-10 text-center space-y-2">
        <h1 className="text-3xl font-black text-gray-800 tracking-tight">One Last Step</h1>
        <p className="text-gray-400 text-[10px] font-bold uppercase tracking-widest">Connect to village database</p>
      </div>

      <div className="w-full mt-10 space-y-10">
        <div className="flex flex-col items-center">
          <div className="relative">
            <div className="w-32 h-32 rounded-full p-1.5 border-4 border-primary/10 bg-neutral shadow-xl relative overflow-hidden">
               <img 
                src={avatar || `https://api.dicebear.com/7.x/avataaars/svg?seed=${user.phone}`} 
                className="w-full h-full rounded-full object-cover" 
                alt="Profile Avatar" 
              />
            </div>
            <button 
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="absolute bottom-0 right-0 bg-primary text-white p-2.5 rounded-full border-4 border-white shadow-lg active:scale-95"
            >
              <Camera size={18} />
            </button>
            <input 
              type="file" 
              ref={fileInputRef} 
              className="hidden" 
              accept="image/*" 
              onChange={handleFileChange} 
            />
          </div>
          <p className="mt-4 text-[10px] font-black uppercase text-gray-400 tracking-widest">Public Photo</p>
        </div>

        <form onSubmit={handleComplete} className="space-y-6">
          <div className="space-y-5">
            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase ml-2 tracking-widest flex items-center gap-2">
                <User size={12} className="text-primary" /> Full Name
              </label>
              <input 
                required 
                type="text" 
                value={name} 
                onChange={(e) => setName(e.target.value)} 
                placeholder="Full Legal Name" 
                className="w-full h-18 bg-neutral border-2 border-gray-100 rounded-2xl px-6 font-black outline-none focus:border-primary focus:bg-white transition-all text-black" 
              />
            </div>

            <div className="space-y-2">
              <label className="text-[10px] font-black text-gray-400 uppercase ml-2 tracking-widest flex items-center gap-2">
                <MapPin size={12} className="text-accent" /> Nearest Village
              </label>
              <input 
                required 
                type="text" 
                value={village} 
                onChange={(e) => setVillage(e.target.value)} 
                placeholder="Village Center" 
                className="w-full h-18 bg-neutral border-2 border-gray-100 rounded-2xl px-6 font-black outline-none focus:border-primary focus:bg-white transition-all text-black" 
              />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={isLoading || !name.trim() || !village.trim()}
            className={`w-full h-18 text-white rounded-[24px] font-black text-lg shadow-2xl active:scale-95 transition-all flex items-center justify-center gap-3 ${
              isLoading ? 'bg-gray-400' : 'bg-primary shadow-primary/20'
            }`}
          >
            {isLoading ? <Loader2 className="animate-spin" /> : <>Finalize Profile <ArrowRight size={20} /></>}
          </button>
        </form>
      </div>
    </div>
  );
};
