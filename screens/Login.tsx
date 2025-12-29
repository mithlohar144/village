
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useStore } from '../store';
import { TRANSLATIONS } from '../constants';
import { Phone, ArrowRight, Loader2, AlertCircle } from 'lucide-react';

export const Login: React.FC = () => {
  const navigate = useNavigate();
  const { language, login, isLoading, showPopup } = useStore();
  const t = TRANSLATIONS[language];
  
  const [phone, setPhone] = useState('');
  const [step, setStep] = useState<'phone' | 'otp'>('phone');
  const [otp, setOtp] = useState(['', '', '', '']);
  const [error, setError] = useState<string | null>(null);

  // Auto-submit when OTP is complete
  useEffect(() => {
    if (otp.join('').length === 4 && step === 'otp' && !isLoading) {
      handleVerifyOtp();
    }
  }, [otp]);

  const handleSendOtp = () => {
    if (phone.length === 10) {
      setStep('otp');
      setError(null);
    } else {
      setError('Please enter a valid 10-digit number');
    }
  };

  const handleVerifyOtp = async () => {
    setError(null);
    const success = await login(phone);
    if (success) {
      navigate('/onboarding-provider');
    } else {
      setError('Verification failed. Please try again.');
      setOtp(['', '', '', '']);
      document.getElementById('otp-0')?.focus();
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    // Only allow numbers
    const cleanValue = value.replace(/\D/g, '');
    if (cleanValue.length <= 1) {
      const newOtp = [...otp];
      newOtp[index] = cleanValue;
      setOtp(newOtp);
      
      // Auto-focus next
      if (cleanValue && index < 3) {
        document.getElementById(`otp-${index + 1}`)?.focus();
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent, index?: number) => {
    if (e.key === 'Enter') {
      if (step === 'phone' && phone.length === 10) handleSendOtp();
      else if (step === 'otp' && otp.join('').length === 4) handleVerifyOtp();
    } else if (e.key === 'Backspace' && index !== undefined && !otp[index] && index > 0) {
      document.getElementById(`otp-${index - 1}`)?.focus();
    }
  };

  return (
    <div className="min-h-screen bg-white p-6 flex flex-col animate-in fade-in">
      <div className="mt-12 mb-12">
        <h1 className="text-3xl font-black text-gray-800 tracking-tight">{t.login}</h1>
        <p className="text-gray-400 font-bold uppercase tracking-widest text-[10px] mt-2">
          {step === 'phone' ? 'Enter Village ID' : 'Verify Mobile'}
        </p>
      </div>

      {step === 'phone' ? (
        <div className="space-y-6">
          <div className="space-y-2">
            <div className="relative">
              <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-black">
                <Phone size={20} className="text-primary" />
                <span className="ml-2 border-r pr-2 border-gray-200 font-bold">+91</span>
              </div>
              <input
                type="tel"
                maxLength={10}
                value={phone}
                onKeyDown={handleKeyDown}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))}
                placeholder="00000 00000"
                className="w-full h-18 pl-24 pr-4 text-black bg-neutral border-2 border-gray-100 rounded-2xl text-xl font-black tracking-widest focus:border-primary focus:bg-white transition-all outline-none"
              />
            </div>
            {error && (
              <p className="text-red-500 text-[10px] font-black uppercase tracking-widest ml-4 flex items-center gap-1">
                <AlertCircle size={12} /> {error}
              </p>
            )}
          </div>

          <button
            onClick={handleSendOtp}
            disabled={phone.length !== 10 || isLoading}
            className={`w-full h-18 rounded-[24px] font-black text-lg flex items-center justify-center gap-2 transition-all shadow-xl ${
              phone.length === 10 ? 'bg-primary text-white shadow-primary/20' : 'bg-gray-100 text-gray-400'
            }`}
          >
            Request Access
            <ArrowRight size={20} />
          </button>
        </div>
      ) : (
        <div className="space-y-8">
          <div className="space-y-4">
            <div className="flex justify-between gap-4">
              {otp.map((val, idx) => (
                <input
                  key={idx}
                  id={`otp-${idx}`}
                  type="tel"
                  maxLength={1}
                  value={val}
                  onKeyDown={(e) => handleKeyDown(e, idx)}
                  onChange={(e) => handleOtpChange(idx, e.target.value)}
                  className="w-full h-20 text-black bg-neutral border-2 border-gray-100 rounded-[24px] text-center text-3xl font-black focus:border-primary focus:bg-white transition-all outline-none"
                />
              ))}
            </div>
            {error && (
              <p className="text-red-500 text-[10px] font-black uppercase tracking-widest text-center flex items-center justify-center gap-1">
                <AlertCircle size={12} /> {error}
              </p>
            )}
          </div>

          <button
            onClick={handleVerifyOtp}
            disabled={isLoading || otp.join('').length !== 4}
            className="w-full h-18 bg-primary text-white rounded-[24px] font-black text-lg flex items-center justify-center gap-3 transition-all shadow-xl shadow-primary/20 active:scale-95"
          >
            {isLoading ? <Loader2 className="animate-spin" /> : 'Enter Village Hub'}
          </button>

          <button 
            onClick={() => setStep('phone')}
            disabled={isLoading}
            className="w-full text-center text-gray-400 font-black uppercase tracking-widest text-[10px] active:scale-95"
          >
            Edit Number
          </button>
        </div>
      )}
    </div>
  );
};
