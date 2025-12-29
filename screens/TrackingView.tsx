
import React, { useEffect, useState, useRef } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useStore, ServiceBooking } from '../store';
import { 
  ChevronLeft, 
  MapPin, 
  Phone, 
  Navigation, 
  Clock, 
  Info, 
  ShieldCheck, 
  Truck,
  MessageCircle,
  MoreVertical,
  CheckCircle2,
  X
} from 'lucide-react';

export const TrackingView: React.FC = () => {
  const navigate = useNavigate();
  const { bookingId } = useParams();
  const { serviceBookings, updateBookingLocation, updateBookingStatus } = useStore();
  const booking = serviceBookings.find(b => b.id === bookingId);
  
  const [eta, setEta] = useState(12);
  const [distance, setDistance] = useState(2.4);
  const simulationIntervalRef = useRef<number | null>(null);

  useEffect(() => {
    if (booking && (booking.status === 'Accepted' || booking.status === 'In Progress')) {
      simulationIntervalRef.current = window.setInterval(() => {
        if (!booking.providerLocation || !booking.destinationLocation) return;
        
        // Simple linear interpolation for simulation
        const step = 0.0005;
        const dLat = booking.destinationLocation.lat - booking.providerLocation.lat;
        const dLng = booking.destinationLocation.lng - booking.providerLocation.lng;
        const dist = Math.sqrt(dLat * dLat + dLng * dLng);
        
        if (dist < 0.001) {
          if (booking.status === 'Accepted') {
            updateBookingStatus(booking.id, 'In Progress');
          } else if (booking.status === 'In Progress') {
             updateBookingStatus(booking.id, 'Completed');
             if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
          }
          return;
        }

        const newLat = booking.providerLocation.lat + (dLat / dist) * step;
        const newLng = booking.providerLocation.lng + (dLng / dist) * step;
        
        updateBookingLocation(booking.id, { lat: newLat, lng: newLng });
        setEta(prev => Math.max(1, prev - 0.1));
        setDistance(prev => Math.max(0.1, prev - 0.05));
      }, 3000);
    }

    return () => {
      if (simulationIntervalRef.current) clearInterval(simulationIntervalRef.current);
    };
  }, [booking?.id, booking?.status]);

  if (!booking) return null;

  return (
    <div className="fixed inset-0 z-[200] bg-neutral flex flex-col animate-in fade-in">
      {/* Map Simulation Background */}
      <div className="flex-1 bg-neutral relative overflow-hidden">
        {/* Mock Map Texture */}
        <div className="absolute inset-0 opacity-10 pointer-events-none" style={{
          backgroundImage: `radial-gradient(circle at 2px 2px, #0F7A5D 1px, transparent 0)`,
          backgroundSize: '32px 32px'
        }} />
        
        {/* Route Path (Simulated) */}
        <svg className="absolute inset-0 w-full h-full pointer-events-none">
          <line 
            x1="50%" y1="50%" x2="50%" y2="80%" 
            stroke="#0F7A5D" strokeWidth="4" strokeDasharray="8 8" className="opacity-20"
          />
        </svg>

        {/* Marker: Destination */}
        <div className="absolute top-[30%] left-1/2 -translate-x-1/2 -translate-y-1/2 flex flex-col items-center gap-2">
           <div className="bg-primary text-white p-3 rounded-full shadow-2xl ring-4 ring-white">
              <MapPin size={24} />
           </div>
           <div className="bg-white px-3 py-1 rounded-full shadow-sm border border-gray-100">
             <span className="text-[10px] font-black uppercase text-gray-500 tracking-widest">Your Location</span>
           </div>
        </div>

        {/* Marker: Provider (Moving) */}
        <div 
          className="absolute transition-all duration-3000 ease-linear flex flex-col items-center gap-2"
          style={{ 
            top: '70%', 
            left: '50%', 
            transform: 'translate(-50%, -50%)' 
          }}
        >
           <div className="bg-accent text-white p-4 rounded-3xl shadow-2xl ring-4 ring-white animate-bounce">
              <Truck size={32} />
           </div>
           <div className="bg-white px-4 py-2 rounded-2xl shadow-md border border-gray-100 flex items-center gap-2">
             <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
             <span className="text-xs font-black uppercase text-gray-800 tracking-widest">{booking.providerName}</span>
           </div>
        </div>

        {/* Top Header Overlay */}
        <div className="absolute top-0 left-0 right-0 p-6 safe-pt bg-gradient-to-b from-white/90 to-transparent flex justify-between items-start">
           <button onClick={() => navigate(-1)} className="p-3 bg-white rounded-2xl shadow-xl border border-gray-100 active:scale-90 transition-all">
             <X size={24} className="text-gray-400" />
           </button>
           <div className="bg-white px-6 py-4 rounded-[32px] shadow-xl border border-gray-100 flex items-center gap-6">
              <div className="text-center">
                 <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Distance</p>
                 <p className="text-lg font-black text-primary">{distance.toFixed(1)} km</p>
              </div>
              <div className="w-px h-8 bg-gray-100" />
              <div className="text-center">
                 <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">ETA</p>
                 <p className="text-lg font-black text-primary">{Math.round(eta)} mins</p>
              </div>
           </div>
           <button className="p-3 bg-white rounded-2xl shadow-xl border border-gray-100 active:scale-90 transition-all">
             <MoreVertical size={24} className="text-gray-400" />
           </button>
        </div>
      </div>

      {/* Driver Card Overlay */}
      <div className="bg-white rounded-t-[56px] p-8 shadow-[0_-20px_50px_rgba(0,0,0,0.1)] space-y-6">
         <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-16 h-16 rounded-3xl bg-neutral border border-gray-100 p-1">
                  <img 
                    src={`https://api.dicebear.com/7.x/avataaars/svg?seed=${booking.providerId}`} 
                    className="w-full h-full rounded-2xl object-cover" 
                    alt="Driver" 
                  />
               </div>
               <div>
                  <h3 className="text-xl font-black text-gray-800 tracking-tight">{booking.providerName}</h3>
                  <div className="flex items-center gap-2 mt-0.5">
                    <ShieldCheck size={14} className="text-primary" />
                    <span className="text-[10px] font-black text-primary uppercase tracking-widest">Verified Village Pro</span>
                  </div>
               </div>
            </div>
            <div className="flex gap-3">
               <a 
                href={`tel:${booking.providerPhone || '0000000000'}`} 
                className="w-14 h-14 bg-primary/10 text-primary rounded-2xl flex items-center justify-center shadow-sm border border-primary/10 active:scale-90"
               >
                 <Phone size={24} />
               </a>
               <button className="w-14 h-14 bg-accent/10 text-accent rounded-2xl flex items-center justify-center shadow-sm border border-accent/10 active:scale-90">
                 <MessageCircle size={24} />
               </button>
            </div>
         </div>

         <div className="bg-neutral p-6 rounded-[32px] border border-gray-100 flex items-center justify-between">
            <div className="flex items-center gap-4">
               <div className="w-12 h-12 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm">
                  <Navigation size={24} />
               </div>
               <div>
                  <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Route Status</p>
                  <p className="text-sm font-black text-gray-800">Heading towards Pickup</p>
               </div>
            </div>
            <div className="flex flex-col items-end">
               <p className="text-[9px] font-black text-primary uppercase bg-primary/10 px-3 py-1 rounded-full">{booking.status}</p>
            </div>
         </div>

         <div className="flex gap-4">
            <button className="flex-1 h-18 bg-neutral rounded-[24px] font-black text-xs uppercase tracking-widest text-gray-500 border border-gray-100">Cancel Trip</button>
            <button className="flex-[2] h-18 bg-primary text-white rounded-[24px] font-black text-lg shadow-2xl shadow-primary/30 flex items-center justify-center gap-3 active:scale-95 transition-all">
              Arriving Soon
            </button>
         </div>
      </div>
    </div>
  );
};
