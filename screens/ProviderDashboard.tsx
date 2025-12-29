
import React, { useState, useEffect } from 'react';
import { useStore, ServiceBooking } from '../store';
import { TRANSLATIONS } from '../constants';
import { 
  TrendingUp, 
  Users, 
  Star, 
  MapPin, 
  CheckCircle2, 
  XCircle, 
  Clock, 
  ChevronRight, 
  Wallet, 
  ArrowUpRight,
  ShieldCheck,
  Bell,
  RefreshCw,
  Power,
  MessageCircle,
  Phone,
  LayoutGrid,
  Loader2
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export const ProviderDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user, serviceBookings, updateBookingStatus, language, walletBalance, showPopup } = useStore();
  const [isOnline, setIsOnline] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const pendingRequests = serviceBookings.filter(b => b.status === 'Pending');
  const activeJobs = serviceBookings.filter(b => b.status === 'Accepted' || b.status === 'In Progress');

  const handleStatusUpdate = (id: string, status: ServiceBooking['status']) => {
    updateBookingStatus(id, status);
    showPopup({
      type: status === 'Accepted' ? 'success' : 'info',
      title: `Job ${status}`,
      message: status === 'Accepted' ? 'Start moving to the customer location.' : 'Job has been updated.'
    });
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    await new Promise(r => setTimeout(r, 1000));
    setRefreshing(false);
  };

  return (
    <div className="space-y-6 pb-28 animate-in fade-in duration-500">
      {/* Header */}
      <div className="flex justify-between items-center px-1">
        <div>
          <h1 className="text-2xl font-black text-gray-800 tracking-tight">Provider Hub</h1>
          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-1">Village Service Network</p>
        </div>
        <div className="flex items-center gap-2">
           <button 
             onClick={handleRefresh}
             className={`p-3 bg-white rounded-2xl shadow-sm border border-gray-100 ${refreshing ? 'animate-spin text-primary' : 'text-gray-400'}`}
           >
             <RefreshCw size={20} />
           </button>
           <button 
             onClick={() => setIsOnline(!isOnline)}
             className={`p-3 rounded-2xl shadow-lg flex items-center gap-2 transition-all ${isOnline ? 'bg-primary text-white shadow-primary/20' : 'bg-gray-100 text-gray-400'}`}
           >
             <Power size={20} />
             <span className="text-[10px] font-black uppercase tracking-widest">{isOnline ? 'Online' : 'Offline'}</span>
           </button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm">
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Today's Earnings</p>
           <div className="flex items-baseline gap-1">
              <h3 className="text-3xl font-black text-gray-800 tracking-tighter">₹450</h3>
              <span className="text-[10px] font-bold text-green-500">+12%</span>
           </div>
        </div>
        <div className="bg-white p-6 rounded-[32px] border border-gray-100 shadow-sm">
           <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Success Rate</p>
           <div className="flex items-baseline gap-1">
              <h3 className="text-3xl font-black text-gray-800 tracking-tighter">98%</h3>
              <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
           </div>
        </div>
      </div>

      {/* Pending Requests Section */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-2">
           <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Incoming Requests ({pendingRequests.length})</h3>
        </div>

        {pendingRequests.length > 0 ? (
          <div className="space-y-3">
            {pendingRequests.map((req) => (
              <div key={req.id} className="bg-white p-6 rounded-[40px] border border-gray-100 shadow-md animate-in slide-in-from-right duration-300">
                 <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-4">
                       <div className="w-14 h-14 bg-neutral rounded-2xl flex items-center justify-center text-primary shadow-inner">
                          <LayoutGrid size={24} />
                       </div>
                       <div>
                          <h4 className="font-black text-gray-800 text-base">{req.customerName || 'Customer'}</h4>
                          <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{req.category}</p>
                       </div>
                    </div>
                    <div className="text-right">
                       <p className="text-lg font-black text-primary">₹{req.amount}</p>
                       <p className="text-[8px] font-bold text-gray-400 uppercase tracking-widest">Est. Fare</p>
                    </div>
                 </div>

                 <div className="bg-neutral p-4 rounded-3xl border border-gray-50 space-y-2 mb-6">
                    <div className="flex items-center gap-3">
                       <MapPin size={12} className="text-primary" />
                       <p className="text-xs font-bold text-gray-600 truncate">From: {req.pickup}</p>
                    </div>
                    <div className="flex items-center gap-3">
                       <MapPin size={12} className="text-accent" />
                       <p className="text-xs font-bold text-gray-600 truncate">To: {req.drop}</p>
                    </div>
                 </div>

                 <div className="flex gap-3">
                    <button 
                      onClick={() => handleStatusUpdate(req.id, 'Cancelled')}
                      className="flex-1 h-14 bg-neutral text-gray-500 rounded-2xl font-black text-[10px] uppercase tracking-widest border border-gray-100 active:scale-95 transition-all"
                    >
                      Decline
                    </button>
                    <button 
                      onClick={() => handleStatusUpdate(req.id, 'Accepted')}
                      className="flex-[2] h-14 bg-primary text-white rounded-2xl font-black text-[10px] uppercase tracking-widest shadow-xl shadow-primary/20 active:scale-95 transition-all"
                    >
                      Accept Job
                    </button>
                 </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="bg-white p-12 rounded-[40px] border border-dashed border-gray-200 text-center space-y-4">
             <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-200">
                <Bell size={32} />
             </div>
             <div>
                <p className="text-sm font-black text-gray-400 uppercase tracking-widest">No New Requests</p>
                <p className="text-[10px] text-gray-300 font-bold mt-1">We'll alert you when a customer books.</p>
             </div>
          </div>
        )}
      </div>

      {/* Active Jobs Section */}
      <div className="space-y-4">
        <h3 className="px-2 text-[10px] font-black text-gray-400 uppercase tracking-widest">Active Duties ({activeJobs.length})</h3>
        {activeJobs.map(job => (
          <div key={job.id} className="bg-primary/5 p-6 rounded-[40px] border border-primary/10 flex items-center justify-between group active:scale-[0.98] transition-all">
             <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm">
                   <Clock size={24} className="animate-spin-slow" />
                </div>
                <div>
                   <h4 className="font-black text-gray-800 text-sm tracking-tight">{job.customerName}</h4>
                   <div className="flex items-center gap-2 mt-0.5">
                      <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse" />
                      <p className="text-[10px] font-black text-primary uppercase tracking-widest">{job.status}</p>
                   </div>
                </div>
             </div>
             <button 
               onClick={() => navigate('/chats', { state: { threadId: `direct-${job.id}` } })}
               className="w-12 h-12 bg-white rounded-xl flex items-center justify-center text-primary shadow-sm border border-primary/5"
             >
                <MessageCircle size={20} />
             </button>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="bg-white p-7 rounded-[40px] border border-gray-100 shadow-sm space-y-5">
        <h3 className="font-black text-gray-800 tracking-tight">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-3">
          <button className="bg-neutral p-4 rounded-[24px] border border-gray-50 flex flex-col gap-2 items-start active:bg-gray-100 transition-colors">
            <Users size={18} className="text-blue-500" />
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-600">Refer a Provider</span>
          </button>
          <button onClick={() => navigate('/wallet')} className="bg-neutral p-4 rounded-[24px] border border-gray-50 flex flex-col gap-2 items-start active:bg-gray-100 transition-colors">
            <Wallet size={18} className="text-accent" />
            <span className="text-[10px] font-black uppercase tracking-widest text-gray-600">Settlement Hub</span>
          </button>
        </div>
      </div>
    </div>
  );
};
