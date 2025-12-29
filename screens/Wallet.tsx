
import React, { useState } from 'react';
import { useStore } from '../store';
import { TRANSLATIONS } from '../constants';
import { 
  ArrowUpRight, 
  ArrowDownLeft, 
  Coins, 
  History, 
  Wallet as WalletIcon,
  Sparkles,
  ShieldCheck,
  X,
  Plus,
  ArrowRight,
  Loader2,
  Banknote,
  Landmark,
  CreditCard,
  CheckCircle2,
  Smartphone
} from 'lucide-react';

export const Wallet: React.FC = () => {
  const { language, walletBalance, transactions, addTransaction, showPopup } = useStore();
  const t = TRANSLATIONS[language];
  
  const [modalMode, setModalMode] = useState<'none' | 'add' | 'withdraw'>('none');
  const [loading, setLoading] = useState(false);
  
  // Form States
  const [amount, setAmount] = useState('');
  const [selectedUpi, setSelectedUpi] = useState('GPay');
  const [bankDetail, setBankDetail] = useState('');
  const [withdrawMethod, setWithdrawMethod] = useState<'upi' | 'bank'>('upi');

  const presets = [100, 500, 1000, 2000];

  const handleAddMoney = async () => {
    const val = parseInt(amount);
    if (isNaN(val) || val <= 0) {
      showPopup({ type: 'error', title: 'Invalid Amount', message: 'Please enter a valid amount to add.' });
      return;
    }
    
    setLoading(true);
    await new Promise(r => setTimeout(r, 1500));
    
    addTransaction({ 
      type: 'credit', 
      amount: val, 
      description: `Added via ${selectedUpi}` 
    });
    
    setLoading(false);
    setModalMode('none');
    setAmount('');
    showPopup({
      type: 'success',
      title: 'Money Added!',
      message: `₹${val} has been added to your village wallet.`
    });
  };

  const handleWithdraw = async () => {
    const val = parseInt(amount);
    if (isNaN(val) || val <= 0) {
      showPopup({ type: 'error', title: 'Invalid Amount', message: 'Please enter a valid withdrawal amount.' });
      return;
    }
    if (val > walletBalance) {
      showPopup({ type: 'error', title: 'Low Balance', message: 'You do not have enough funds to withdraw this amount.' });
      return;
    }
    if (!bankDetail.trim()) {
      showPopup({ type: 'error', title: 'Missing Details', message: `Please enter your ${withdrawMethod === 'upi' ? 'UPI ID' : 'Bank Details'}.` });
      return;
    }

    setLoading(true);
    await new Promise(r => setTimeout(r, 2000));
    
    addTransaction({ 
      type: 'debit', 
      amount: val, 
      description: `Withdrawal to ${withdrawMethod === 'upi' ? 'UPI' : 'Bank'}` 
    });
    
    setLoading(false);
    setModalMode('none');
    setAmount('');
    setBankDetail('');
    showPopup({
      type: 'success',
      title: 'Withdrawal Started',
      message: `₹${val} will be credited to your account within 24 hours.`
    });
  };

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex items-center justify-between px-1">
        <div>
          <h1 className="text-3xl font-black text-gray-800 tracking-tight">{t.wallet}</h1>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Village Digital Ledger</p>
        </div>
        <div className="bg-primary/5 px-4 py-2 rounded-2xl flex items-center gap-2 border border-primary/10">
           <ShieldCheck size={16} className="text-primary" />
           <span className="text-[10px] font-black text-primary uppercase tracking-widest">Secure Payments</span>
        </div>
      </div>

      {/* Hero Card */}
      <div className="relative h-64 bg-primary rounded-[48px] p-10 text-white overflow-hidden shadow-2xl shadow-primary/30 group">
        <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-24 -mt-24 blur-3xl group-hover:scale-110 transition-transform duration-1000" />
        <div className="absolute bottom-0 left-0 w-48 h-48 bg-accent/20 rounded-full -ml-24 -mb-24 blur-2xl" />
        
        <div className="relative z-10 h-full flex flex-col justify-between">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <p className="text-white/60 font-black uppercase tracking-[0.2em] text-[10px]">Your Balance</p>
              <h2 className="text-6xl font-black tracking-tighter flex items-start">
                <span className="text-2xl mt-3 mr-1 opacity-70">₹</span>
                {walletBalance.toLocaleString()}
              </h2>
            </div>
            <div className="bg-white/10 p-3 rounded-2xl backdrop-blur-md border border-white/20">
              <WalletIcon size={24} className="text-accent" />
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-white/50">
            <Sparkles size={14} className="text-accent" />
            <span className="text-[10px] font-black uppercase tracking-[0.15em]">Verified Village Trust Member</span>
          </div>
        </div>
      </div>

      {/* Core Actions */}
      <div className="grid grid-cols-2 gap-4">
        <button 
          onClick={() => setModalMode('add')}
          className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex flex-col items-center gap-3 active:scale-95 transition-all group"
        >
          <div className="w-16 h-16 bg-primary/10 text-primary rounded-[24px] flex items-center justify-center group-hover:scale-110 transition-transform">
            <Plus size={28} />
          </div>
          <span className="text-[11px] font-black text-gray-700 uppercase tracking-widest">Add Money</span>
        </button>

        <button 
          onClick={() => setModalMode('withdraw')}
          className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm flex flex-col items-center gap-3 active:scale-95 transition-all group"
        >
          <div className="w-16 h-16 bg-accent/10 text-accent rounded-[24px] flex items-center justify-center group-hover:scale-110 transition-transform">
            <Banknote size={28} />
          </div>
          <span className="text-[11px] font-black text-gray-700 uppercase tracking-widest">Withdraw</span>
        </button>
      </div>

      {/* Transaction History */}
      <div className="pt-4 space-y-6">
        <div className="flex justify-between items-center px-2">
          <div>
            <h2 className="text-xl font-black text-gray-800 tracking-tight">{t.history}</h2>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Recent Activity</p>
          </div>
          <History size={18} className="text-gray-300" />
        </div>
        
        <div className="space-y-3">
          {transactions.length > 0 ? transactions.map((tx) => (
            <div key={tx.id} className="bg-white p-5 rounded-[36px] border border-gray-50 flex items-center justify-between shadow-sm active:bg-neutral transition-all">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-inner ${
                  tx.type === 'credit' ? 'bg-green-50 text-green-600' : 'bg-red-50 text-red-600'
                }`}>
                  {tx.type === 'credit' ? <ArrowDownLeft size={24} /> : <ArrowUpRight size={24} />}
                </div>
                <div>
                  <p className="font-black text-gray-800 text-sm leading-tight">{tx.description}</p>
                  <p className="text-[10px] text-gray-400 font-bold uppercase mt-1 tracking-widest">
                    {new Date(tx.date).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <div className="text-right">
                <p className={`font-black text-lg tracking-tight ${tx.type === 'credit' ? 'text-green-600' : 'text-red-500'}`}>
                  {tx.type === 'credit' ? '+' : '-'}₹{tx.amount}
                </p>
                <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Completed</span>
              </div>
            </div>
          )) : (
            <div className="py-20 text-center space-y-4">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto opacity-20">
                 <History size={48} />
              </div>
              <p className="text-[10px] font-black uppercase text-gray-300 tracking-widest">No transactions found</p>
            </div>
          )}
        </div>
      </div>

      {/* ACTION MODAL */}
      {modalMode !== 'none' && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 backdrop-blur-sm animate-in fade-in duration-300">
          <div className="bg-white w-full max-w-md rounded-t-[56px] p-10 shadow-2xl animate-in slide-in-from-bottom duration-400 flex flex-col max-h-[95vh]">
            <div className="w-12 h-1.5 bg-gray-200 rounded-full mx-auto mb-8 shrink-0" />
            
            <div className="flex justify-between items-center mb-8 shrink-0">
               <h3 className="text-2xl font-black text-gray-800 tracking-tight">
                 {modalMode === 'add' ? 'Add Funds' : 'Withdraw Funds'}
               </h3>
               <button onClick={() => setModalMode('none')} className="p-3 bg-neutral rounded-full text-gray-400 active:scale-90"><X size={24} /></button>
            </div>

            <div className="flex-1 overflow-y-auto space-y-8 no-scrollbar pb-6">
              {/* Withdrawal Method Selection */}
              {modalMode === 'withdraw' && (
                <div className="flex bg-neutral p-1.5 rounded-[24px]">
                  <button 
                    onClick={() => { setWithdrawMethod('upi'); setBankDetail(''); }}
                    className={`flex-1 h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${withdrawMethod === 'upi' ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}
                  >UPI ID</button>
                  <button 
                    onClick={() => { setWithdrawMethod('bank'); setBankDetail(''); }}
                    className={`flex-1 h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${withdrawMethod === 'bank' ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}
                  >Bank Account</button>
                </div>
              )}

              {/* Amount Input */}
              <div className="space-y-4">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2 flex items-center gap-2">
                   <Coins size={12} className="text-accent" /> Enter Amount
                </label>
                <div className="relative">
                   <span className="absolute left-6 top-1/2 -translate-y-1/2 font-black text-gray-400 text-2xl">₹</span>
                   <input 
                    type="number" value={amount} onChange={e => setAmount(e.target.value)}
                    className="w-full h-24 bg-neutral border-2 border-gray-100 rounded-[32px] pl-12 pr-6 font-black text-5xl text-black outline-none focus:border-primary focus:bg-white transition-all tracking-tighter"
                    placeholder="0"
                  />
                </div>

                <div className="flex gap-2 overflow-x-auto no-scrollbar py-2">
                   {presets.map(p => (
                     <button 
                        key={p} 
                        onClick={() => setAmount(p.toString())}
                        className="px-6 h-12 rounded-2xl bg-neutral border border-gray-100 text-gray-600 font-black text-xs whitespace-nowrap active:bg-primary active:text-white transition-all shadow-sm"
                      >
                       + ₹{p}
                     </button>
                   ))}
                </div>
              </div>

              {/* Conditional Inputs */}
              {modalMode === 'add' ? (
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Select Payment App</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'GPay', icon: <Smartphone size={18} /> },
                      { id: 'PhonePe', icon: <Smartphone size={18} /> },
                      { id: 'Paytm', icon: <Smartphone size={18} /> }
                    ].map(app => (
                       <button 
                        key={app.id} 
                        onClick={() => setSelectedUpi(app.id)}
                        className={`h-20 rounded-[28px] border-2 flex flex-col items-center justify-center gap-2 transition-all ${
                          selectedUpi === app.id ? 'border-primary bg-primary/5' : 'border-gray-50 bg-neutral'
                        }`}
                       >
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                            selectedUpi === app.id ? 'bg-primary text-white' : 'bg-white text-gray-400'
                          }`}>
                            {app.icon}
                          </div>
                          <span className={`text-[9px] font-black uppercase ${selectedUpi === app.id ? 'text-primary' : 'text-gray-400'}`}>{app.id}</span>
                       </button>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">
                    {withdrawMethod === 'upi' ? 'Transfer to UPI ID' : 'Transfer to Account Number'}
                  </label>
                  <div className="relative">
                    <div className="absolute left-6 top-1/2 -translate-y-1/2 text-gray-400">
                      {withdrawMethod === 'upi' ? <Smartphone size={20} /> : <Landmark size={20} />}
                    </div>
                    <input 
                      type="text" value={bankDetail} onChange={e => setBankDetail(e.target.value)}
                      className="w-full h-18 bg-neutral border-2 border-gray-100 rounded-[24px] pl-16 pr-6 font-bold text-black outline-none focus:border-primary transition-all"
                      placeholder={withdrawMethod === 'upi' ? "username@upi" : "0000 0000 0000"}
                    />
                  </div>
                </div>
              )}

              {/* Security Badge */}
              <div className="bg-blue-50 p-6 rounded-[32px] border border-blue-100 flex gap-4">
                 <ShieldCheck size={24} className="text-blue-500 shrink-0" />
                 <div>
                    <p className="text-[10px] font-black text-blue-800 uppercase tracking-widest mb-1">Encrypted Transfer</p>
                    <p className="text-[10px] text-blue-600 font-medium leading-relaxed">
                      All transfers are protected by banking grade SSL encryption.
                    </p>
                 </div>
              </div>
            </div>

            <div className="pt-4 shrink-0">
               <button 
                onClick={modalMode === 'add' ? handleAddMoney : handleWithdraw}
                disabled={loading || !amount}
                className={`w-full h-20 rounded-[32px] font-black text-lg shadow-2xl flex items-center justify-center gap-3 active:scale-95 transition-all ${
                  loading ? 'bg-gray-400' : (modalMode === 'add' ? 'bg-primary text-white shadow-primary/20' : 'bg-accent text-white shadow-accent/20')
                }`}
              >
                {loading ? <Loader2 className="animate-spin" /> : (
                  <>
                    {modalMode === 'add' ? `Add ₹${amount || 0}` : `Withdraw ₹${amount || 0}`} 
                    <ArrowRight size={24} />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
