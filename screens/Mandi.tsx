
import React, { useState, useEffect, useMemo, useRef } from 'react';
import { useStore, MandiListing } from '../store';
import { TRANSLATIONS } from '../constants';
import { 
  TrendingUp, 
  TrendingDown, 
  Filter, 
  Plus, 
  Camera, 
  CheckCircle2, 
  ShoppingBag, 
  MapPin, 
  X,
  Search,
  ArrowRight,
  History as HistoryIcon,
  Gavel,
  Sparkles,
  Timer,
  Loader2,
  ArrowUpRight,
  ArrowDownLeft,
  LayoutGrid,
  ClipboardList,
  ChevronRight,
  Package,
  Tags,
  Scale,
  Wheat,
  Cherry,
  Leaf,
  Boxes,
  Info,
  Clock,
  User,
  Zap,
  History,
  TrendingUp as TrendingIcon,
  RefreshCw
} from 'lucide-react';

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
        resolve(canvas.toDataURL('image/jpeg', 0.6));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  });
};

const CountdownTimer: React.FC<{ endTime: string; onExpire?: () => void }> = ({ endTime, onExpire }) => {
  const [timeLeft, setTimeLeft] = useState<string>('');
  useEffect(() => {
    const calc = () => {
      const diff = new Date(endTime).getTime() - Date.now();
      if (diff <= 0) {
        if (onExpire) onExpire();
        return setTimeLeft('00:00:00');
      }
      const h = Math.floor(diff / 3600000).toString().padStart(2, '0');
      const m = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
      const s = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
      setTimeLeft(`${h}:${m}:${s}`);
    };
    calc();
    const timer = setInterval(calc, 1000);
    return () => clearInterval(timer);
  }, [endTime]);

  return <span className="text-[10px] font-black text-accent tracking-widest">{timeLeft}</span>;
};

export const Mandi: React.FC = () => {
  const { 
    language, mandiItems, mandiListings, fetchMandiListings, addMandiListing, 
    user, addTransaction, walletBalance, mandiHistory, addMandiHistoryEntry, 
    placeBid, showPopup, isLoading 
  } = useStore();
  
  const t = TRANSLATIONS[language];
  const [activeTab, setActiveTab] = useState<'prices' | 'buy' | 'sell' | 'history'>('prices');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState('All');
  const [isRefreshing, setIsRefreshing] = useState(false);
  
  const [sellLoading, setSellLoading] = useState(false);
  const [listingType, setListingType] = useState<'fixed' | 'auction'>('fixed');
  const [cropPhoto, setCropPhoto] = useState<string>('');
  const cropFileInputRef = useRef<HTMLInputElement>(null);

  const [formData, setFormData] = useState({ 
    crop: '', 
    price: '', 
    qty: '', 
    location: 'Local Field', 
    category: 'Grains' as MandiListing['category'],
    duration: '24' 
  });

  const [selectedListing, setSelectedListing] = useState<MandiListing | null>(null);
  const [actionLoading, setActionLoading] = useState(false);
  const [bidAmount, setBidAmount] = useState<number>(0);
  const rivalBidIntervalRef = useRef<number | null>(null);

  // Sync with backend on mount
  useEffect(() => {
    fetchMandiListings();
  }, []);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchMandiListings();
    setIsRefreshing(false);
  };

  const currentListing = useMemo(() => {
    if (!selectedListing) return null;
    return mandiListings.find(l => l.id === selectedListing.id) || selectedListing;
  }, [mandiListings, selectedListing]);

  // Initialize bid amount when a listing is selected
  useEffect(() => {
    if (selectedListing) {
      setBidAmount(selectedListing.price + 100);
    }
  }, [selectedListing]);

  useEffect(() => {
    if (currentListing && currentListing.type === 'auction') {
      rivalBidIntervalRef.current = window.setInterval(() => {
        const shouldBid = Math.random() > 0.85;
        if (shouldBid) {
          const rivalNames = ['Vikram', 'Rajeev', 'Sunil', 'Parth', 'Deepak'];
          const name = rivalNames[Math.floor(Math.random() * rivalNames.length)];
          const increment = 50 + Math.floor(Math.random() * 3) * 50;
          const newBid = currentListing.price + increment;
          placeBid(currentListing.id, newBid, name, false);
        }
      }, 8000);
    }
    return () => {
      if (rivalBidIntervalRef.current) clearInterval(rivalBidIntervalRef.current);
    };
  }, [currentListing?.id, placeBid]);

  const handleCropPhotoChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const resized = await resizeImage(file);
      setCropPhoto(resized);
    }
  };

  const handleSellSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    setSellLoading(true);
    try {
      const newListing: MandiListing = {
        id: Math.random().toString(36).substr(2, 9),
        sellerId: user.id,
        sellerName: user.name || 'Anonymous Farmer',
        cropName: formData.crop,
        category: formData.category,
        price: parseInt(formData.price),
        quantity: formData.qty,
        image: cropPhoto || `https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&q=80&w=400`,
        location: formData.location,
        status: 'active',
        type: listingType,
        endTime: listingType === 'auction' ? new Date(Date.now() + 86400000).toISOString() : undefined,
        bidsCount: listingType === 'auction' ? 0 : undefined,
        bidHistory: []
      };
      await addMandiListing(newListing);
      addMandiHistoryEntry({ type: 'sell', cropName: formData.crop, price: parseInt(formData.price), quantity: formData.qty, status: 'Listed' });
      setCropPhoto('');
      showPopup({
        type: 'success',
        title: 'Listing Live!',
        message: `${formData.crop} is now available in the Mandi.`
      });
      setActiveTab('history');
    } finally {
      setSellLoading(false);
    }
  };

  const handleBuyOrBid = async () => {
    if (!currentListing) return;
    const amountToBid = currentListing.type === 'auction' ? bidAmount : currentListing.price;
    
    if (currentListing.type === 'auction') {
      if (amountToBid <= currentListing.price) {
        showPopup({ type: 'error', title: 'Invalid Bid', message: 'Your bid must be higher than the current price.' });
        return;
      }
      setActionLoading(true);
      try {
        await addTransaction({ type: 'debit', amount: 5, description: `Auction Fee: ${currentListing.cropName}` });
        placeBid(currentListing.id, amountToBid, user?.name || 'Me', true);
        showPopup({ type: 'success', title: 'Bid Placed!', message: `Your bid of ₹${amountToBid} is now active.` });
      } catch (err) {
        showPopup({ type: 'error', title: 'Payment Failed', message: 'Unable to process transaction.' });
      } finally {
        setActionLoading(false);
      }
    } else {
      if (walletBalance < currentListing.price) {
        showPopup({ type: 'error', title: 'Low Balance', message: 'Please add money to your wallet to buy this produce.' });
        return;
      }
      setActionLoading(true);
      try {
        await addTransaction({ type: 'debit', amount: currentListing.price, description: `Purchase: ${currentListing.cropName}` });
        addMandiHistoryEntry({ type: 'buy', cropName: currentListing.cropName, price: currentListing.price, quantity: currentListing.quantity, status: 'Completed' });
        setSelectedListing(null);
        showPopup({ type: 'success', title: 'Purchase Successful!', message: `You have bought ${currentListing.quantity} of ${currentListing.cropName}.` });
        setActiveTab('history');
      } catch (err) {
         showPopup({ type: 'error', title: 'Purchase Failed', message: 'Unable to process payment.' });
      } finally {
        setActionLoading(false);
      }
    }
  };

  const filteredListings = useMemo(() => {
    return mandiListings.filter(l => {
      const matchesSearch = l.cropName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesCategory = activeCategory === 'All' || l.category === activeCategory;
      return matchesSearch && matchesCategory;
    });
  }, [mandiListings, searchQuery, activeCategory]);

  const isUserWinning = currentListing?.bidHistory?.[0]?.isUser;

  return (
    <div className="space-y-6 pb-24">
      <div className="flex justify-between items-center px-1 pt-2">
        <div>
          <h1 className="text-3xl font-black text-gray-800 tracking-tight">{t.mandi}</h1>
          <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mt-1">Direct Market</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={handleRefresh}
            className={`p-3 bg-white rounded-2xl shadow-sm border border-gray-100 text-primary transition-all active:scale-90 ${isRefreshing ? 'animate-spin' : ''}`}
          >
            <RefreshCw size={20} />
          </button>
          <button onClick={() => setActiveTab('sell')} className="p-3 bg-primary text-white rounded-2xl shadow-lg shadow-primary/20 transition-transform active:scale-95"><Plus size={20} /></button>
        </div>
      </div>

      <div className="flex bg-gray-100 p-1.5 rounded-[24px] overflow-x-auto no-scrollbar">
        {(['prices', 'buy', 'sell', 'history'] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`flex-1 min-w-[70px] py-3 text-[10px] font-black rounded-[18px] transition-all uppercase tracking-widest px-3 ${
              activeTab === tab ? 'bg-white text-primary shadow-sm' : 'text-gray-500'
            }`}
          >
            {tab === 'prices' ? t.mandiPrices : tab === 'buy' ? t.buyProduce : tab === 'sell' ? t.sellProduce : t.history}
          </button>
        ))}
      </div>

      {activeTab === 'prices' && (
        <div className="space-y-4 animate-in fade-in">
          {mandiItems.map((item) => (
            <div key={item.id} className="bg-white p-6 rounded-[40px] border border-gray-100 shadow-sm flex items-center justify-between group active:scale-[0.98] transition-all">
              <div className="flex items-center gap-5">
                <div className="w-16 h-16 bg-neutral rounded-3xl flex items-center justify-center text-3xl shadow-inner group-hover:scale-105 transition-transform">
                  {item.name.includes('Wheat') ? '🌾' : item.name.includes('Mustard') ? '🌼' : '📦'}
                </div>
                <div>
                  <p className="font-black text-gray-800 text-lg leading-tight">{item.name}</p>
                  <p className="text-[10px] text-gray-500 font-bold uppercase mt-1.5 tracking-widest">per {item.unit}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-2xl font-black text-gray-800 tracking-tighter">₹{item.price}</p>
              </div>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'buy' && (
        <div className="space-y-6 animate-in fade-in">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
            <input 
              type="text" placeholder="Search crop or category..." value={searchQuery} onChange={e => setSearchQuery(e.target.value)}
              className="w-full h-14 pl-12 pr-4 bg-white border border-gray-100 rounded-2xl shadow-sm outline-none font-medium text-sm text-black"
            />
          </div>

          {isLoading && mandiListings.length === 0 ? (
            <div className="grid grid-cols-2 gap-4">
              {[1, 2, 3, 4].map(i => (
                <div key={i} className="bg-gray-50 h-64 rounded-[40px] animate-pulse" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {filteredListings.map(listing => (
                <div key={listing.id} className="bg-white p-3 rounded-[40px] border border-gray-100 shadow-sm space-y-4 flex flex-col">
                  <div className="relative h-36 w-full rounded-3xl overflow-hidden shrink-0">
                    <img src={listing.image} className="w-full h-full object-cover" alt={listing.cropName} />
                    <div className={`absolute top-2 right-2 backdrop-blur-md px-2 py-1 rounded-xl text-[8px] font-black uppercase border border-white shadow-sm ${listing.type === 'auction' ? 'bg-accent/90 text-white' : 'bg-primary/90 text-white'}`}>
                      {listing.type === 'auction' ? 'Auction' : 'Fixed'}
                    </div>
                  </div>
                  <div className="px-2 space-y-1 flex-1">
                    <h4 className="font-black text-gray-800 text-sm truncate">{listing.cropName}</h4>
                    <p className="text-xl font-black text-primary pt-2">₹{listing.price}<span className="text-[10px] text-gray-500 ml-1 font-bold">/qtl</span></p>
                    {listing.type === 'auction' && (
                      <div className="flex items-center gap-1 text-[8px] text-accent font-black uppercase mt-1">
                        <Timer size={10} /> <CountdownTimer endTime={listing.endTime!} />
                      </div>
                    )}
                  </div>
                  <button 
                    onClick={() => setSelectedListing(listing)}
                    className="w-full h-12 bg-primary text-white text-[10px] font-black uppercase rounded-2xl shadow-lg active:scale-95 mt-auto"
                  >
                    {listing.type === 'auction' ? 'Join Auction' : 'Buy Now'}
                  </button>
                </div>
              ))}
            </div>
          )}
          
          {filteredListings.length === 0 && !isLoading && (
            <div className="py-20 text-center space-y-4">
              <div className="w-20 h-20 bg-gray-50 rounded-full flex items-center justify-center mx-auto opacity-20">
                <Boxes size={48} />
              </div>
              <p className="text-[10px] font-black uppercase text-gray-300 tracking-widest">No listings found</p>
            </div>
          )}
        </div>
      )}

      {/* Modal for Buying/Bidding */}
      {selectedListing && currentListing && (
        <div className="fixed inset-0 z-[150] flex items-end justify-center bg-black/60 backdrop-blur-sm animate-in fade-in">
           <div className="bg-white w-full max-w-md rounded-t-[56px] p-8 shadow-2xl animate-in slide-in-from-bottom max-h-[95vh] overflow-y-auto no-scrollbar">
              <div className="flex justify-between items-center mb-6">
                <div className="flex items-center gap-3">
                   <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                     {currentListing.type === 'auction' ? <Gavel size={20} /> : <ShoppingBag size={20} />}
                   </div>
                   <h3 className="text-xl font-black text-gray-800">{currentListing.type === 'auction' ? 'Live Bidding' : 'Purchase'}</h3>
                </div>
                <button onClick={() => setSelectedListing(null)} className="p-2 bg-neutral rounded-full text-gray-400"><X size={24} /></button>
              </div>

              <div className="space-y-6">
                <div className="relative h-48 w-full rounded-[32px] overflow-hidden">
                  <img src={currentListing.image} className="w-full h-full object-cover" alt={currentListing.cropName} />
                  <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-md px-4 py-2 rounded-2xl border border-white">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Current Price</p>
                    <p className="text-2xl font-black text-primary">₹{currentListing.price}</p>
                  </div>
                </div>

                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-2xl font-black text-gray-800 tracking-tight">{currentListing.cropName}</h2>
                    <div className="flex items-center gap-2 mt-1">
                      <MapPin size={12} className="text-gray-400" />
                      <span className="text-[10px] font-bold text-gray-400 uppercase tracking-widest">{currentListing.location}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-black text-gray-800">{currentListing.quantity}</p>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-widest">Quantity</p>
                  </div>
                </div>

                {currentListing.type === 'auction' ? (
                  <div className="space-y-6">
                    <div className="bg-neutral p-6 rounded-[32px] border border-gray-100 space-y-4">
                      <div className="flex justify-between items-center">
                        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">Enter Your Bid</p>
                        <div className="flex items-center gap-1.5 bg-accent/10 text-accent px-3 py-1 rounded-full">
                           <Clock size={12} />
                           <CountdownTimer endTime={currentListing.endTime!} />
                        </div>
                      </div>
                      <div className="flex items-center gap-4">
                        <button 
                          onClick={() => setBidAmount(prev => Math.max(currentListing.price + 50, prev - 100))}
                          className="w-12 h-12 bg-white rounded-xl border border-gray-200 flex items-center justify-center font-black text-xl active:scale-90"
                        >-</button>
                        <div className="flex-1 h-14 bg-white rounded-xl border border-gray-200 flex items-center justify-center font-black text-2xl tracking-tighter text-primary">
                          ₹{bidAmount}
                        </div>
                        <button 
                          onClick={() => setBidAmount(prev => prev + 100)}
                          className="w-12 h-12 bg-white rounded-xl border border-gray-200 flex items-center justify-center font-black text-xl active:scale-90"
                        >+</button>
                      </div>
                      {isUserWinning && (
                        <div className="flex items-center justify-center gap-2 text-green-600 animate-pulse">
                          <CheckCircle2 size={14} />
                          <span className="text-[10px] font-black uppercase tracking-widest">You are high bidder</span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-3">
                      <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Recent Bids</p>
                      <div className="space-y-2 max-h-32 overflow-y-auto no-scrollbar">
                        {currentListing.bidHistory?.map((bid, i) => (
                          <div key={bid.id} className={`flex justify-between items-center p-3 rounded-2xl border ${bid.isUser ? 'bg-primary/5 border-primary/20' : 'bg-white border-gray-50 shadow-sm'}`}>
                             <div className="flex items-center gap-3">
                                <div className="w-8 h-8 bg-neutral rounded-lg flex items-center justify-center text-xs">
                                  {bid.isUser ? 'ME' : bid.bidderName[0]}
                                </div>
                                <span className="text-xs font-bold text-gray-700">{bid.isUser ? 'You' : bid.bidderName}</span>
                             </div>
                             <span className="text-sm font-black text-gray-800">₹{bid.amount}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="bg-primary/5 p-6 rounded-[32px] border border-primary/10 flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary rounded-2xl flex items-center justify-center text-white shadow-lg">
                      <Info size={24} />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-gray-700">Immediate Purchase</p>
                      <p className="text-[10px] text-gray-500 font-medium">The produce will be reserved for you instantly upon payment confirmation.</p>
                    </div>
                  </div>
                )}

                <div className="pt-4">
                  <button 
                    onClick={handleBuyOrBid}
                    disabled={actionLoading}
                    className="w-full h-18 bg-primary text-white rounded-[24px] font-black text-lg shadow-2xl shadow-primary/30 flex items-center justify-center gap-3 active:scale-95 transition-all"
                  >
                    {actionLoading ? <Loader2 className="animate-spin" /> : (
                      currentListing.type === 'auction' ? `Place Bid ₹${bidAmount}` : `Confirm Purchase ₹${currentListing.price}`
                    )}
                    <ArrowRight size={20} />
                  </button>
                  <p className="text-center text-[9px] text-gray-400 font-bold uppercase tracking-widest mt-4">
                    Secure Village Transaction • {currentListing.type === 'auction' ? '₹5 Bid Fee' : 'Final Price'}
                  </p>
                </div>
              </div>
           </div>
        </div>
      )}

      {activeTab === 'sell' && (
        <form onSubmit={handleSellSubmit} className="space-y-6 animate-in fade-in">
           <div className="bg-white p-8 rounded-[48px] border border-gray-100 shadow-sm space-y-8">
            <div className="flex flex-col items-center">
              <button 
                type="button"
                onClick={() => cropFileInputRef.current?.click()}
                className="w-full h-32 bg-neutral rounded-[32px] border-2 border-dashed border-gray-200 flex flex-col items-center justify-center text-gray-400 gap-2 active:bg-gray-50 transition-colors overflow-hidden"
              >
                {cropPhoto ? (
                  <img src={cropPhoto} className="w-full h-full object-cover" alt="Selected Crop" />
                ) : (
                  <>
                    <Camera size={28} />
                    <span className="text-[9px] font-black uppercase tracking-widest">Add Produce Photo</span>
                  </>
                )}
              </button>
              <input 
                type="file" 
                ref={cropFileInputRef} 
                className="hidden" 
                accept="image/*" 
                onChange={handleCropPhotoChange} 
              />
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2 flex items-center gap-2"><Package size={12}/> Crop Name</label>
                <input 
                  type="text" required value={formData.crop} onChange={e => setFormData({...formData, crop: e.target.value})}
                  placeholder="e.g. Organic Wheat"
                  className="w-full h-16 bg-neutral border border-gray-50 rounded-2xl px-6 font-bold text-black outline-none focus:border-primary transition-all"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Price (₹/qtl)</label>
                    <input 
                      type="number" required value={formData.price} onChange={e => setFormData({...formData, price: e.target.value})}
                      placeholder="2100"
                      className="w-full h-16 bg-neutral border border-gray-50 rounded-2xl px-6 font-bold text-black outline-none"
                    />
                 </div>
                 <div className="space-y-2">
                    <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Qty (Qtls)</label>
                    <input 
                      type="text" required value={formData.qty} onChange={e => setFormData({...formData, qty: e.target.value})}
                      placeholder="10"
                      className="w-full h-16 bg-neutral border border-gray-50 rounded-2xl px-6 font-bold text-black outline-none"
                    />
                 </div>
              </div>
              
              <div className="space-y-4">
                <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest ml-2">Listing Format</p>
                <div className="flex bg-neutral p-1.5 rounded-[24px]">
                  <button 
                    type="button" onClick={() => setListingType('fixed')}
                    className={`flex-1 h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${listingType === 'fixed' ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}
                  >Fixed Price</button>
                  <button 
                    type="button" onClick={() => setListingType('auction')}
                    className={`flex-1 h-12 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${listingType === 'auction' ? 'bg-white text-primary shadow-sm' : 'text-gray-400'}`}
                  >Auction</button>
                </div>
              </div>
            </div>

            <button 
              type="submit" disabled={sellLoading}
              className="w-full h-18 bg-primary text-white rounded-[28px] font-black text-lg shadow-2xl active:scale-95 transition-all disabled:opacity-50"
            >
              {sellLoading ? <Loader2 className="animate-spin" /> : <>List Produce <ArrowRight size={20} /></>}
            </button>
          </div>
        </form>
      )}

      {activeTab === 'history' && (
        <div className="space-y-4 animate-in fade-in">
          {mandiHistory.length > 0 ? mandiHistory.map((entry) => (
            <div key={entry.id} className="bg-white p-5 rounded-[40px] border border-gray-100 shadow-sm flex items-center justify-between group">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center text-xl shadow-inner ${entry.type === 'sell' ? 'bg-orange-50 text-orange-500' : 'bg-blue-50 text-blue-500'}`}>
                  {entry.type === 'sell' ? <ArrowUpRight size={24} /> : <ArrowDownLeft size={24} />}
                </div>
                <div>
                  <p className="font-black text-gray-800 text-base leading-tight">{entry.cropName}</p>
                  <p className="text-[9px] text-gray-500 font-black uppercase mt-1.5">{entry.status}</p>
                </div>
              </div>
              <p className="text-lg font-black text-gray-800">₹{entry.price}</p>
            </div>
          )) : (
            <div className="py-24 text-center text-gray-300">
               <History size={48} className="mx-auto opacity-20" />
               <p className="font-black uppercase tracking-widest text-[10px] mt-4">No recent activity</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
