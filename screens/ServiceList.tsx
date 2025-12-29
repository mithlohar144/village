
import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useStore, Provider } from '../store';
import { TRANSLATIONS, TRANSPORT_TYPES, WORKER_TYPES, MEDICAL_TYPES } from '../constants';
import { GoogleGenAI } from "@google/genai";
import { 
  Star, 
  Phone, 
  MapPin, 
  ChevronLeft, 
  ShieldCheck, 
  CheckCircle, 
  Truck, 
  Zap, 
  Clock,
  Search,
  Map as MapIcon,
  List as ListIcon,
  Navigation,
  ArrowRight,
  CreditCard,
  Banknote,
  PlusSquare,
  Pill,
  Stethoscope,
  HeartPulse,
  Activity,
  User,
  X,
  Loader2,
  Hospital,
  ExternalLink,
  MapPinned,
  Bike,
  Car,
  Wrench,
  Hammer,
  HardHat,
  Settings,
  Trash2,
  Wheat,
  HandHelping,
  Users,
  LocateFixed,
  Compass,
  Layers,
  Info,
  RefreshCcw,
  Gauge,
  MapPin as MapPinIcon,
  Wallet,
  Calendar,
  Award,
  Briefcase,
  ThumbsUp,
  Radar,
  Sparkles,
  Map as MapLucide,
  Navigation2,
  Circle
} from 'lucide-react';

const DiscoveryRadar: React.FC<{ category: string, onRetry: () => void }> = ({ category, onRetry }) => {
  const isMedical = category === 'medical';
  return (
    <div className="bg-white p-8 rounded-[48px] border border-gray-100 shadow-sm flex flex-col items-center text-center gap-6 animate-in zoom-in duration-500 overflow-hidden relative">
      <div className="absolute top-0 right-0 w-32 h-32 bg-primary/5 rounded-full -mr-16 -mt-16 blur-2xl"></div>
      
      <div className="relative">
        <div className="absolute inset-0 rounded-full bg-primary/20 animate-ping"></div>
        <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping [animation-delay:0.5s]"></div>
        <div className="absolute inset-0 rounded-full bg-primary/5 animate-ping [animation-delay:1s]"></div>
        
        <div className="w-24 h-24 bg-primary text-white rounded-full flex items-center justify-center relative z-10 shadow-xl shadow-primary/30 ring-8 ring-white">
          {isMedical ? <Hospital size={40} /> : <Truck size={40} />}
        </div>

        <div className="absolute inset-[-10px] border-2 border-primary/20 rounded-full animate-spin [animation-duration:3s]">
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-3 bg-primary rounded-full shadow-[0_0_15px_rgba(15,122,93,0.8)]"></div>
        </div>
      </div>

      <div className="space-y-2 relative z-10">
        <h3 className="text-lg font-black text-gray-800 tracking-tight">AI is Scanning Village</h3>
        <p className="text-[10px] text-gray-500 font-bold uppercase tracking-[0.2em] leading-relaxed">
          Locating real-world {isMedical ? 'Medical Care' : 'Transport Hubs'} <br/> near your current location.
        </p>
      </div>

      <button 
        onClick={onRetry}
        className="flex items-center gap-2 bg-neutral px-6 py-3 rounded-full border border-gray-100 hover:bg-gray-50 active:scale-95 transition-all shadow-sm"
      >
        <RefreshCcw size={14} className="text-primary" />
        <span className="text-[10px] font-black uppercase text-gray-600 tracking-widest">Search Again</span>
      </button>
      
      <div className="flex items-center gap-2">
        <Sparkles size={12} className="text-accent" />
        <span className="text-[8px] font-black uppercase text-gray-300 tracking-widest">Maps Live Integration</span>
      </div>
    </div>
  );
};

export const ServiceList: React.FC = () => {
  const { category } = useParams();
  const navigate = useNavigate();
  const { language, providers, walletBalance, addTransaction, addServiceBooking, createDirectThread, user, showPopup, serviceBookings } = useStore();
  const t = TRANSLATIONS[language];
  
  const [viewMode, setViewMode] = useState<'list' | 'map'>('list');
  const [activeFilter, setActiveFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  
  const [realProviders, setRealProviders] = useState<Provider[]>([]);
  const [isLoadingReal, setIsLoadingReal] = useState(false);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);

  const [viewProvider, setViewProvider] = useState<Provider | null>(null);
  const [bookingProvider, setBookingProvider] = useState<Provider | null>(null);
  const [isBooking, setIsBooking] = useState(false);
  const [booked, setBooked] = useState(false);
  
  const [pickup, setPickup] = useState('');
  const [drop, setDrop] = useState('');
  const [jobDescription, setJobDescription] = useState('');
  const [durationHours, setDurationHours] = useState(2);
  const [patientName, setPatientName] = useState(user?.name || '');
  const [concern, setConcern] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'wallet' | 'cash'>('wallet');

  const isMedical = category === 'medical';
  const isTransport = category === 'transport';
  const isWorkers = category === 'workers';

  const activeTransportBookings = serviceBookings.filter(b => b.category === 'transport' && (b.status === 'Accepted' || b.status === 'In Progress'));

  useEffect(() => {
    if (isMedical || isTransport) {
      fetchDiscoveryData();
    }
  }, [category]);

  const fetchDiscoveryData = async () => {
    if (isLoadingReal) return;
    setIsLoadingReal(true);
    setIsScanning(true);
    setLocationError(null);
    try {
      const position = await new Promise<GeolocationPosition>((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0
        });
      });
      const { latitude, longitude } = position.coords;
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const query = isMedical 
        ? "Find the nearest active hospitals, government clinics, and pharmacies near these coordinates. Prioritize currently open facilities." 
        : "Find the nearest active transport stands, bus stops, and taxi hubs near these coordinates.";
        
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: query,
        config: { 
          tools: [{ googleMaps: {} }], 
          toolConfig: { 
            retrievalConfig: { 
              latLng: { latitude, longitude } 
            } 
          } 
        },
      });
      
      const chunks = response.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
      const places: Provider[] = chunks.filter((chunk: any) => chunk.maps?.uri).map((chunk: any, index: number) => ({
          id: `real-${index}`,
          name: chunk.maps.title || (isMedical ? "Medical Center" : "Transport Hub"),
          address: chunk.maps.address || "Nearby in Village",
          uri: chunk.maps.uri,
          distance: "Nearby",
          rating: Number((4 + Math.random()).toFixed(1)),
          ratingCount: Math.floor(Math.random() * 500),
          experience: 5,
          jobsCompleted: 10,
          isAvailable: true,
          verified: true,
          category: category || 'general',
          price: isMedical ? 'Govt Rates' : 'Public Price',
          priceValue: 0,
          phone: '9876543210',
          isRealHub: true,
          coordinates: { 
            lat: latitude + (Math.random() - 0.5) * 0.01, 
            lng: longitude + (Math.random() - 0.5) * 0.01 
          }
      }));
      
      setRealProviders(places);
      if (places.length === 0) {
        setLocationError("No facilities found in immediate radius.");
      }
    } catch (err: any) {
      console.error("Discovery Error:", err);
      setLocationError("Location access required for nearby scanning.");
      showPopup({ type: 'error', title: 'Location Error', message: 'Please enable GPS to find nearby hubs.' });
    } finally {
      setIsLoadingReal(false);
      setTimeout(() => setIsScanning(false), 2000);
    }
  };

  const filteredProviders = useMemo(() => {
    const local = providers.filter(p => p.category === category);
    const combined = isTransport ? [...local, ...realProviders] : (isMedical ? realProviders : local);
    return combined.filter(p => {
      const matchType = activeFilter === 'all' || (isTransport ? p.vehicleType === activeFilter : isMedical ? p.medicalType === activeFilter : p.workerType === activeFilter);
      const matchSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase());
      return matchType && matchSearch;
    });
  }, [providers, realProviders, category, activeFilter, searchQuery]);

  const handleBookNow = (provider: Provider) => {
    if (!provider.isAvailable) {
      showPopup({ type: 'error', title: 'Unavailable', message: 'Provider is currently busy.' });
      return;
    }
    setBookingProvider(provider);
    setViewProvider(null);
  };

  const confirmBooking = async () => {
    if (!bookingProvider) return;
    let totalAmount = isMedical ? bookingProvider.priceValue : (isWorkers ? bookingProvider.priceValue * durationHours : 50); // Default transport base fare
    if (paymentMethod === 'wallet' && walletBalance < totalAmount) {
      showPopup({ type: 'error', title: 'Low Balance', message: `Add ₹${totalAmount - walletBalance} to book.` });
      return;
    }
    setIsBooking(true);
    await new Promise(r => setTimeout(r, 1500));
    if (paymentMethod === 'wallet') addTransaction({ type: 'debit', amount: totalAmount, description: `Booking: ${bookingProvider.name}` });
    addServiceBooking({
      providerId: bookingProvider.id,
      providerName: bookingProvider.name,
      providerPhone: bookingProvider.phone,
      category: category || 'general',
      status: 'Pending',
      amount: totalAmount,
      pickup: isTransport ? pickup : undefined,
      drop: isTransport ? drop : undefined,
      jobDescription: isWorkers ? jobDescription : undefined,
      durationHours: isWorkers ? durationHours : undefined,
      patientName: isMedical ? patientName : undefined,
      concern: isMedical ? concern : undefined,
      paymentMethod
    });
    createDirectThread(bookingProvider.id, bookingProvider.name);
    setBooked(true);
    setBookingProvider(null);
    setIsBooking(false);
    setTimeout(() => { setBooked(false); navigate('/bookings'); }, 1500);
  };

  const getProviderIcon = (p: Provider, size = 32) => {
    if (p.isRealHub) return isMedical ? <Hospital size={size} /> : <MapPinned size={size} />;
    if (p.category === 'transport') {
      switch(p.vehicleType) {
        case 'bike': return <Bike size={size} />;
        case 'car': return <Car size={size} />;
        case 'auto': return <Navigation size={size} />;
        case 'tractor': return <Truck size={size} className="text-orange-600" />;
        default: return <Truck size={size} />;
      }
    } else if (p.category === 'medical') {
      switch(p.medicalType) {
        case 'hospital': return <Hospital size={size} />;
        case 'pharmacy': return <Pill size={size} />;
        default: return <Stethoscope size={size} />;
      }
    } else {
      switch(p.workerType) {
        case 'electrician': return <Zap size={size} />;
        case 'plumber': return <Wrench size={size} />;
        default: return <Users size={size} />;
      }
    }
  };

  return (
    <div className="space-y-6 pb-20">
      {/* Enhanced Header */}
      <div className="flex items-center justify-between px-1">
        <div className="flex items-center gap-4">
          <button onClick={() => navigate('/')} className="p-3 bg-white rounded-2xl shadow-sm text-gray-400 border border-gray-100 active:scale-90 transition-all"><ChevronLeft size={24} /></button>
          <div>
            <h1 className="text-2xl font-black text-gray-800 capitalize tracking-tight">
              {isTransport ? 'Local Transport' : isWorkers ? 'Available Workers' : 'Medical Care'}
            </h1>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">Village Discovery</p>
          </div>
        </div>
        <div className="flex bg-gray-100 p-1 rounded-xl">
          <button onClick={() => setViewMode('list')} className={`p-2 rounded-lg transition-all ${viewMode === 'list' ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}><ListIcon size={20} /></button>
          <button onClick={() => setViewMode('map')} className={`p-2 rounded-lg transition-all ${viewMode === 'map' ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}><MapLucide size={20} /></button>
        </div>
      </div>

      {/* Transport Booking Context Info */}
      {isTransport && activeTransportBookings.length > 0 && (
        <div 
          onClick={() => navigate('/bookings')}
          className="bg-accent p-6 rounded-[32px] text-white shadow-xl shadow-accent/20 flex items-center justify-between group active:scale-[0.98] transition-all"
        >
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-white/20 rounded-2xl flex items-center justify-center animate-pulse">
                <Navigation2 size={24} />
             </div>
             <div>
                <p className="text-[10px] font-black uppercase tracking-widest opacity-80">Active Ride</p>
                <p className="text-sm font-black tracking-tight">{activeTransportBookings[0].providerName} is on the way</p>
             </div>
          </div>
          <ArrowRight size={24} className="group-hover:translate-x-1 transition-transform" />
        </div>
      )}

      {/* Search and Filters */}
      <div className="space-y-4">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
          <input 
            type="text" placeholder={`Search ${category}...`} value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-14 pl-12 pr-4 bg-white border border-gray-100 rounded-2xl shadow-sm outline-none font-medium text-sm text-black"
          />
        </div>
        <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
          <button 
            onClick={fetchDiscoveryData}
            disabled={isLoadingReal}
            className="px-4 h-11 rounded-xl flex items-center gap-2 whitespace-nowrap bg-primary/10 text-primary border border-primary/20 font-black text-[10px] uppercase tracking-widest active:scale-95 transition-all"
          >
            {isLoadingReal ? <Loader2 size={14} className="animate-spin" /> : <LocateFixed size={14} />}
            Scan Nearby
          </button>
          <div className="w-px h-6 bg-gray-100 my-auto mx-1" />
          {(isTransport ? TRANSPORT_TYPES : isWorkers ? WORKER_TYPES : MEDICAL_TYPES).map((type) => (
            <button
              key={type.id} onClick={() => setActiveFilter(type.id)}
              className={`px-4 h-11 rounded-xl flex items-center gap-2 whitespace-nowrap transition-all border font-black text-[10px] uppercase tracking-widest ${
                activeFilter === type.id ? 'bg-primary text-white border-primary shadow-lg shadow-primary/20' : 'bg-white text-gray-400 border-gray-100'
              }`}
            >
              {type.icon} {type.name}
            </button>
          ))}
        </div>
      </div>

      {viewMode === 'list' ? (
        <div className="space-y-4 animate-in fade-in">
          {isScanning && <DiscoveryRadar category={category!} onRetry={fetchDiscoveryData} />}

          {filteredProviders.length === 0 && !isScanning && !isLoadingReal && (
            <div className="p-10 text-center space-y-4">
               <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto text-gray-200">
                  <LocateFixed size={40} />
               </div>
               <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">No local results yet. Use 'Scan Nearby' to find real facilities.</p>
            </div>
          )}

          {filteredProviders.map((p) => (
            <div key={p.id} className="bg-white p-5 rounded-[40px] border border-gray-100 shadow-sm space-y-4 relative overflow-hidden active:scale-[0.98] transition-all group">
              {p.isRealHub && (
                <div className="absolute top-0 right-0 bg-accent text-white px-3 py-1 rounded-bl-2xl text-[8px] font-black uppercase tracking-widest flex items-center gap-1 shadow-sm">
                   <div className="w-1 h-1 bg-white rounded-full animate-pulse" /> LIVE RESULT
                </div>
              )}
              {p.verified && !p.isRealHub && (
                <div className="absolute top-0 right-0 bg-green-50 px-3 py-1.5 rounded-bl-2xl text-[8px] font-black text-green-600 uppercase tracking-widest flex items-center gap-1 border-l border-b border-green-100 shadow-inner">
                   <ShieldCheck size={10} /> Verified Pro
                </div>
              )}
              
              <div className="flex justify-between items-start">
                <div className="flex gap-4">
                  <div className="w-18 h-18 bg-neutral rounded-3xl flex items-center justify-center text-primary shadow-inner group-hover:scale-105 transition-transform">
                    {getProviderIcon(p, 36)}
                  </div>
                  <div className="flex-1 min-w-0 pr-10">
                    <h3 className="font-black text-gray-800 text-lg leading-tight truncate">{p.name}</h3>
                    <div className="flex items-center gap-2 mt-1.5">
                      <div className="flex items-center gap-0.5 bg-accent/10 px-2 py-0.5 rounded-full">
                        <Star size={10} className="fill-accent text-accent" />
                        <span className="text-[10px] text-accent font-black">{p.rating}</span>
                      </div>
                      <span className="text-[10px] text-gray-400 font-bold uppercase tracking-widest">{p.distance}</span>
                      {p.capacity && (
                         <>
                           <span className="w-1 h-1 bg-gray-200 rounded-full" />
                           <span className="text-[10px] text-gray-500 font-bold uppercase tracking-widest">{p.capacity}</span>
                         </>
                      )}
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-xl font-black text-primary leading-none">{p.price}</p>
                  <p className="text-[8px] text-gray-400 font-bold uppercase mt-1">Estimates</p>
                </div>
              </div>

              {/* Direct Access Footer */}
              <div className="flex gap-3 pt-2">
                <a 
                  href={`tel:${p.phone}`}
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 h-14 bg-neutral rounded-[20px] text-primary font-black text-[10px] uppercase tracking-widest border border-primary/10 flex items-center justify-center gap-2 shadow-sm active:scale-95 transition-all"
                >
                  <Phone size={16} /> Call
                </a>
                <button 
                  onClick={() => (p.isRealHub && p.uri) ? window.open(p.uri) : handleBookNow(p)} 
                  className={`flex-[2] h-14 rounded-[20px] font-black text-[10px] uppercase tracking-widest shadow-xl flex items-center justify-center gap-2 ${
                    p.isAvailable ? 'bg-primary text-white shadow-primary/20' : 'bg-gray-100 text-gray-400'
                  }`}
                >
                  {p.isRealHub ? <>Open Maps <ExternalLink size={18} /></> : <>Book Now <ArrowRight size={18} /></>}
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="h-[60vh] bg-white rounded-[40px] flex items-center justify-center text-gray-300 font-black uppercase text-xs tracking-widest border border-gray-100 italic p-10 text-center">
          Map integration uses AI Discovery Scan results. Enable GPS and press 'Scan Nearby' to refresh data.
        </div>
      )}

      {/* Details Modal */}
      {viewProvider && (
        <div className="fixed inset-0 z-[100] flex items-end justify-center bg-black/60 backdrop-blur-sm animate-in fade-in">
          <div className="bg-white w-full max-w-md rounded-t-[56px] overflow-hidden shadow-2xl animate-in slide-in-from-bottom flex flex-col max-h-[90vh]">
            <div className="relative p-10 flex flex-col items-center text-center">
              <button onClick={() => setViewProvider(null)} className="absolute top-8 right-8 p-2 bg-neutral rounded-full text-gray-300 active:scale-90"><X size={24} /></button>
              
              <div className="w-32 h-32 bg-neutral rounded-[48px] flex items-center justify-center text-primary shadow-inner mb-6 ring-8 ring-primary/5">
                {getProviderIcon(viewProvider, 64)}
              </div>
              
              <h2 className="text-3xl font-black text-gray-800 tracking-tight">{viewProvider.name}</h2>
              <p className="text-sm text-gray-400 font-bold uppercase tracking-widest mt-1">{viewProvider.category}</p>
              
              {!viewProvider.isRealHub ? (
                <>
                  <div className="flex gap-4 mt-8 w-full">
                    <div className="flex-1 flex flex-col items-center p-4 bg-neutral rounded-3xl">
                       <p className="text-xl font-black text-black">{viewProvider.experience}y</p>
                       <p className="text-[8px] font-black uppercase text-gray-400 tracking-widest">Experience</p>
                    </div>
                    {viewProvider.capacity && (
                       <div className="flex-1 flex flex-col items-center p-4 bg-neutral rounded-3xl">
                          <p className="text-xl font-black text-primary">{viewProvider.capacity}</p>
                          <p className="text-[8px] font-black uppercase text-gray-400 tracking-widest">Capacity</p>
                       </div>
                    )}
                    <div className="flex-1 flex flex-col items-center p-4 bg-neutral rounded-3xl">
                       <p className="text-xl font-black text-accent flex items-center gap-1">★ {viewProvider.rating}</p>
                       <p className="text-[8px] font-black uppercase text-gray-400 tracking-widest">({viewProvider.ratingCount})</p>
                    </div>
                  </div>

                  <div className="w-full mt-8 p-6 bg-primary/5 rounded-[32px] border border-primary/10 text-left">
                     <h4 className="text-[10px] font-black text-primary uppercase tracking-widest mb-2 flex items-center gap-2"><ThumbsUp size={12}/> About</h4>
                     <p className="text-xs text-gray-600 font-medium leading-relaxed">{viewProvider.bio || 'Highly recommended village professional.'}</p>
                  </div>

                  <div className="w-full pt-8 flex gap-4">
                     <a href={`tel:${viewProvider.phone}`} className="flex-1 h-18 bg-neutral rounded-[24px] flex items-center justify-center gap-2 text-primary font-black uppercase tracking-widest text-[11px] shadow-sm active:scale-95 transition-all"><Phone size={20}/> Call</a>
                     <button onClick={() => handleBookNow(viewProvider)} className="flex-[2] h-18 bg-primary text-white rounded-[24px] shadow-2xl shadow-primary/20 font-black text-lg flex items-center justify-center gap-3 active:scale-95 transition-all">Book Service <ArrowRight size={24}/></button>
                  </div>
                </>
              ) : (
                <div className="w-full mt-8 space-y-6">
                  <div className="p-6 bg-neutral rounded-[32px] text-left">
                     <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-1">Live Address</p>
                     <p className="text-sm font-bold text-gray-700">{viewProvider.address}</p>
                  </div>
                  <button onClick={() => viewProvider.uri && window.open(viewProvider.uri)} className="w-full h-18 bg-primary text-white rounded-[24px] shadow-2xl shadow-primary/20 font-black text-lg flex items-center justify-center gap-3 active:scale-95 transition-all">Open Google Maps <ExternalLink size={24}/></button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Booking Form Modal */}
      {bookingProvider && (
        <div className="fixed inset-0 z-[110] flex items-end justify-center bg-black/60 backdrop-blur-sm animate-in fade-in">
           <div className="bg-white w-full max-w-md rounded-t-[56px] p-10 shadow-2xl animate-in slide-in-from-bottom max-h-[90vh] overflow-y-auto no-scrollbar">
              <div className="flex justify-between items-center mb-10">
                 <div>
                    <h3 className="text-2xl font-black text-gray-800">Finalize Booking</h3>
                    <p className="text-[10px] text-primary font-black uppercase tracking-widest mt-1">Booking with {bookingProvider.name}</p>
                 </div>
                 <button onClick={() => setBookingProvider(null)} className="p-2 text-gray-300 active:scale-90"><X size={24} /></button>
              </div>

              <div className="space-y-6">
                {isTransport ? (
                  <div className="space-y-6">
                    {/* Vehicle Details */}
                    <div className="flex items-center gap-4 bg-primary/5 p-5 rounded-[32px] border border-primary/10">
                       <div className="w-14 h-14 bg-white rounded-2xl flex items-center justify-center text-primary shadow-sm border border-primary/5">
                          {getProviderIcon(bookingProvider, 32)}
                       </div>
                       <div className="flex-1">
                          <p className="text-[10px] font-black uppercase text-gray-400 tracking-widest">Selected Vehicle</p>
                          <p className="text-base font-black text-gray-800 capitalize">{bookingProvider.vehicleType || 'Transport'} • {bookingProvider.capacity}</p>
                       </div>
                       <div className={`px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest ${bookingProvider.isAvailable ? 'bg-green-100 text-green-600' : 'bg-red-100 text-red-600'}`}>
                          {bookingProvider.isAvailable ? 'Available' : 'Busy'}
                       </div>
                    </div>

                    {/* Route Planner Visual */}
                    <div className="space-y-4 relative pl-8">
                       <div className="absolute left-3 top-3 bottom-14 w-0.5 bg-gray-200 border-dashed border-l-2" />
                       
                       <div className="relative">
                          <div className="absolute -left-[26px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-4 border-primary shadow-sm z-10" />
                          <div className="bg-neutral p-5 rounded-[24px] border border-gray-100 focus-within:border-primary transition-colors">
                            <p className="text-[9px] font-black text-gray-400 uppercase mb-1 tracking-widest">Pickup Location</p>
                            <input 
                              type="text" 
                              value={pickup} 
                              onChange={e => setPickup(e.target.value)} 
                              placeholder="Where to pick you up?" 
                              className="w-full bg-transparent font-black text-sm outline-none text-black" 
                            />
                          </div>
                       </div>

                       <div className="relative">
                          <div className="absolute -left-[26px] top-1/2 -translate-y-1/2 w-4 h-4 rounded-full bg-white border-4 border-accent shadow-sm z-10" />
                          <div className="bg-neutral p-5 rounded-[24px] border border-gray-100 focus-within:border-primary transition-colors">
                            <p className="text-[9px] font-black text-gray-400 uppercase mb-1 tracking-widest">Drop Location</p>
                            <input 
                              type="text" 
                              value={drop} 
                              onChange={e => setDrop(e.target.value)} 
                              placeholder="Where are you going?" 
                              className="w-full bg-transparent font-black text-sm outline-none text-black" 
                            />
                          </div>
                       </div>
                    </div>
                    
                    {/* Price Estimation */}
                    <div className="bg-neutral p-6 rounded-[32px] border border-gray-100 flex items-center justify-between">
                       <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-white rounded-xl flex items-center justify-center text-primary shadow-inner">
                             <Banknote size={20} />
                          </div>
                          <div>
                             <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Estimated Fare</p>
                             <p className="text-xs font-bold text-gray-600">{bookingProvider.price} (Base fare ₹50)</p>
                          </div>
                       </div>
                       <div className="text-right">
                          <p className="text-2xl font-black text-primary tracking-tighter">₹50.00</p>
                          <p className="text-[8px] font-black text-gray-300 uppercase tracking-widest">Min. Amount</p>
                       </div>
                    </div>
                  </div>
                ) : isWorkers ? (
                  <div className="bg-neutral p-5 rounded-3xl border border-gray-100">
                    <p className="text-[9px] font-black text-gray-400 uppercase mb-2 tracking-widest">Job Description</p>
                    <textarea value={jobDescription} onChange={e => setJobDescription(e.target.value)} placeholder="Describe what you need..." className="w-full h-24 bg-transparent font-black text-sm outline-none resize-none text-black" />
                  </div>
                ) : (
                   <div className="space-y-4">
                    <div className="bg-neutral p-5 rounded-3xl border border-gray-100">
                      <p className="text-[9px] font-black text-gray-400 uppercase mb-2 tracking-widest">Patient Name</p>
                      <input type="text" value={patientName} onChange={e => setPatientName(e.target.value)} placeholder="Full Name" className="w-full bg-transparent font-black text-sm outline-none text-black" />
                    </div>
                    <div className="bg-neutral p-5 rounded-3xl border border-gray-100">
                      <p className="text-[9px] font-black text-gray-400 uppercase mb-2 tracking-widest">Medical Concern</p>
                      <input type="text" value={concern} onChange={e => setConcern(e.target.value)} placeholder="Reason for consultation" className="w-full bg-transparent font-black text-sm outline-none text-black" />
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-2 gap-4">
                   <button onClick={() => setPaymentMethod('wallet')} className={`p-5 rounded-[28px] border-2 flex flex-col items-center gap-2 transition-all ${paymentMethod === 'wallet' ? 'border-primary bg-primary/5' : 'border-gray-50 bg-neutral'}`}>
                      <Wallet size={24} className={paymentMethod === 'wallet' ? 'text-primary' : 'text-gray-300'} />
                      <span className="text-[9px] font-black uppercase tracking-widest">Online Pay</span>
                   </button>
                   <button onClick={() => setPaymentMethod('cash')} className={`p-5 rounded-[28px] border-2 flex flex-col items-center gap-2 transition-all ${paymentMethod === 'cash' ? 'border-primary bg-primary/5' : 'border-gray-50 bg-neutral'}`}>
                      <Banknote size={24} className={paymentMethod === 'cash' ? 'text-primary' : 'text-gray-300'} />
                      <span className="text-[9px] font-black uppercase tracking-widest">Pay in Person</span>
                   </button>
                </div>

                <div className="pt-4">
                   <button 
                     onClick={confirmBooking} 
                     disabled={isBooking || (isTransport && (!pickup.trim() || !drop.trim()))} 
                     className="w-full h-20 bg-primary text-white rounded-[32px] font-black text-lg shadow-2xl shadow-primary/30 flex items-center justify-center gap-3 active:scale-95 transition-all disabled:opacity-50 disabled:bg-gray-400 disabled:shadow-none"
                   >
                      {isBooking ? <Loader2 className="animate-spin" /> : <>Confirm {isTransport ? 'Ride' : 'Booking'} <ArrowRight size={24}/></>}
                   </button>
                </div>
              </div>
           </div>
        </div>
      )}

      {booked && (
        <div className="fixed inset-0 z-[120] bg-primary flex flex-col items-center justify-center text-white text-center p-8 animate-in fade-in">
           <div className="w-32 h-32 bg-white/20 rounded-full flex items-center justify-center mb-8 animate-pulse">
              <CheckCircle size={64} className="text-accent" />
           </div>
           <h2 className="text-4xl font-black mb-4 tracking-tight">Booking Sent!</h2>
           <p className="text-white/70 font-bold uppercase tracking-widest text-xs">Waiting for provider response...</p>
        </div>
      )}
    </div>
  );
};
