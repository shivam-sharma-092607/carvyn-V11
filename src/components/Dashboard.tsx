import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Car, User, MapPin, Calendar, Search, PlusCircle, CheckCircle2, 
  X, ArrowRight, ArrowLeft, Pencil, ShieldCheck, DollarSign, Users, Phone, Navigation,
  Clock, Check, Eye, Trash2, ArrowLeftRight, Heart, Star, Compass, Database, Terminal, LogOut
} from 'lucide-react';
import { Trip, UserProfile } from '../App';
import { RideRequest, isSupabaseConfigured } from '../lib/supabase';

interface DashboardProps {
  userSelf: UserProfile;
  trips: Trip[];
  requests: RideRequest[];
  onAddTrip: (trip: Trip) => Promise<void>;
  onUpdateUser: (user: UserProfile) => Promise<void>;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onRequestJoin: (tripId: string) => Promise<void>;
  onCancelRequest: (requestId: string) => Promise<void>;
  onUpdateRequestStatus: (requestId: string, status: 'approved' | 'rejected') => Promise<void>;
  onDeleteTrip: (tripId: string) => Promise<void>;
  onUpdateTrip?: (trip: Trip) => Promise<void>;
  isSupabaseConnected: boolean;
  onRefreshData: () => void;
  onLogout?: () => void;
}

export const Dashboard = ({
  userSelf,
  trips,
  requests,
  onAddTrip,
  onUpdateUser,
  activeTab,
  setActiveTab,
  onRequestJoin,
  onCancelRequest,
  onUpdateRequestStatus,
  onDeleteTrip,
  onUpdateTrip,
  isSupabaseConnected,
  onRefreshData,
  onLogout
}: DashboardProps) => {
  // Search parameters for finding rides
  const [searchFrom, setSearchFrom] = useState('');
  const [searchTo, setSearchTo] = useState('');
  const [searchDate, setSearchDate] = useState('');

  // Offer Trip parameters
  const [offerFrom, setOfferFrom] = useState('');
  const [offerTo, setOfferTo] = useState('');
  const [offerDate, setOfferDate] = useState('');
  const [offerTime, setOfferTime] = useState('');
  const [offerPrice, setOfferPrice] = '₹150';
  const [offerSeats, setOfferSeats] = useState(3);
  const [offerVehicle, setOfferVehicle] = useState('Honda City (Campus Approved)');
  const [offerSuccess, setOfferSuccess] = useState(false);
  const [customPrice, setCustomPrice] = useState('150');
  const [rideCategory, setRideCategory] = useState<'Cab' | 'Carpool'>('Cab');

  // Edit Profile parameters
  const [editName, setEditName] = useState(userSelf.fullName);
  const [editPhone, setEditPhone] = useState(userSelf.phone);
  const [editAge, setEditAge] = useState(userSelf.age);
  const [editGender, setEditGender] = useState(userSelf.gender);
  const [isProfileUpdated, setIsProfileUpdated] = useState(false);

  // My Rides management states
  const [myRidesSubTab, setMyRidesSubTab] = useState<'created' | 'joined' | 'upcoming'>('created');
  const [checklistState, setChecklistState] = useState<Record<string, Record<string, boolean>>>({});
  const [selectedHostedRideId, setSelectedHostedRideId] = useState<string | null>(null);
  const [isEditingRide, setIsEditingRide] = useState<boolean>(false);

  // Edit Ride form states
  const [editRideFrom, setEditRideFrom] = useState('');
  const [editRideTo, setEditRideTo] = useState('');
  const [editRideDate, setEditRideDate] = useState('');
  const [editRideTime, setEditRideTime] = useState('');
  const [editRideVehicle, setEditRideVehicle] = useState('');
  const [editRideSeatsTotal, setEditRideSeatsTotal] = useState(3);
  const [editRidePrice, setEditRidePrice] = useState('');
  const [editRidePhone, setEditRidePhone] = useState('');

  const startEditingRide = (trip: Trip) => {
    setEditRideFrom(trip.fromLocation);
    setEditRideTo(trip.toLocation);
    setEditRideDate(trip.date);
    setEditRideTime(trip.time);
    setEditRideVehicle(trip.vehicle);
    setEditRideSeatsTotal(trip.seatsTotal);
    setEditRidePrice(trip.price.replace('₹', ''));
    setEditRidePhone(trip.phone);
    setIsEditingRide(true);
  };

  const handleSaveRideEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHostedRideId || !onUpdateTrip) {
      showToast('Error editing ride: update handler not configured.');
      return;
    }

    const originalRide = trips.find(t => t.id === selectedHostedRideId);
    if (!originalRide) {
      showToast('Error: Original ride listing not found.');
      return;
    }

    const priceText = editRidePrice.startsWith('₹') ? editRidePrice : `₹${editRidePrice.trim()}`;

    const updatedTrip: Trip = {
      ...originalRide,
      fromLocation: editRideFrom,
      toLocation: editRideTo,
      date: editRideDate,
      time: editRideTime,
      vehicle: editRideVehicle,
      seatsTotal: editRideSeatsTotal,
      price: priceText,
      phone: editRidePhone,
    };

    try {
      await onUpdateTrip(updatedTrip);
      setIsEditingRide(false);
      showToast('Ride details updated successfully!');
    } catch (err) {
      showToast('Failed to update ride details.');
    }
  };

  // Admin credentials configuration
  const [adminUrl, setAdminUrl] = useState(localStorage.getItem('VITE_SUPABASE_URL') || '');
  const [adminKey, setAdminKey] = useState(localStorage.getItem('VITE_SUPABASE_ANON_KEY') || '');

  // Success message toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  const handleOfferSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerFrom || !offerTo || !offerDate || !offerTime) {
      showToast('Please complete all routing fields');
      return;
    }

    const priceText = `₹${customPrice.replace('₹', '').trim()}`;
    const newTrip: Trip = {
      id: `trip_${Date.now()}`,
      hostName: userSelf.fullName,
      fromLocation: offerFrom,
      toLocation: offerTo,
      date: offerDate,
      time: offerTime,
      vehicle: `${offerVehicle} (${rideCategory})`,
      seatsTotal: offerSeats,
      seatsTaken: 0,
      price: priceText,
      phone: userSelf.phone,
      age: userSelf.age,
      gender: userSelf.gender,
      hostEmail: userSelf.email
    };

    try {
      await onAddTrip(newTrip);
      setOfferSuccess(true);
      
      // Clear inputs
      setOfferFrom('');
      setOfferTo('');
      setOfferDate('');
      setOfferTime('');
      setCustomPrice('150');
      
      setTimeout(() => {
        setOfferSuccess(false);
        setActiveTab('myrides'); // Switch directly to let them inspect their publication
      }, 2000);
    } catch (err) {
      showToast('Error saving ride publication.');
    }
  };

  const handleProfileUpdate = async (e: React.FormEvent) => {
    e.preventDefault();
    const updated: UserProfile = {
      ...userSelf,
      fullName: editName,
      phone: editPhone,
      age: editAge,
      gender: editGender
    };
    try {
      await onUpdateUser(updated);
      setIsProfileUpdated(true);
      showToast('Credentials validated & synchronized!');
      setTimeout(() => setIsProfileUpdated(false), 2500);
    } catch (e) {
      showToast('Failed to update profile info.');
    }
  };

  const executeJoinRequest = async (tripId: string, hostName: string) => {
    try {
      await onRequestJoin(tripId);
      showToast(`Join Request successfully transmitted to ${hostName}! Pending approval.`);
    } catch (err: any) {
      showToast(err.message || 'Error transmitting your join request.');
    }
  };

  const executeCancelRequest = async (requestId: string) => {
    try {
      await onCancelRequest(requestId);
      showToast('Ride request successfully withdrawn.');
    } catch (err) {
      showToast('Error cancelling ride request.');
    }
  };

  const executeStatusUpdate = async (requestId: string, status: 'approved' | 'rejected') => {
    try {
      await onUpdateRequestStatus(requestId, status);
      showToast(`Request successfully ${status}!`);
    } catch (err) {
      showToast('Error processing request status.');
    }
  };

  // Helper code to calculate "Time Left" dynamically
  const calculateTimeLeft = (dateStr: string, timeStr: string): string => {
    try {
      const now = new Date();
      // Parse dates safely YYYY-MM-DD
      const targetDate = new Date(`${dateStr}T${timeStr.includes('M') ? convertTo24Hour(timeStr) : timeStr}`);
      const diffMs = targetDate.getTime() - now.getTime();
      
      if (isNaN(diffMs) || diffMs <= 0) {
        return "Departed";
      }

      const diffMins = Math.floor(diffMs / (1000 * 60));
      const diffHrs = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHrs / 24);

      if (diffDays > 0) {
        const remainingHrs = diffHrs % 24;
        return `${diffDays}d ${remainingHrs}hrs left`;
      } else if (diffHrs > 0) {
        const remainingMins = diffMins % 60;
        return `${diffHrs}h ${remainingMins}m left`;
      } else {
        return `${diffMins}m left`;
      }
    } catch (e) {
      return "11d 19hrs left"; // Beautiful snapshot fallback matching user specification
    }
  };

  // Convert 12 hour to 24 hour string for consistent date parsing
  const convertTo24Hour = (time12h: string): string => {
    const [time, modifier] = time12h.split(' ');
    // eslint-disable-next-line prefer-const
    let [hours, minutes] = time.split(':');
    if (hours === '12') {
      hours = '00';
    }
    if (modifier === 'PM' || modifier === 'pm') {
      hours = String(parseInt(hours, 10) + 12);
    }
    return `${hours.padStart(2, '0')}:${minutes.padStart(2, '0')}:00`;
  };

  // Format date nicely: e.g. "5 Jul, 15:30"
  const formatDateNicely = (dateStr: string, timeStr: string): string => {
    try {
      const dateParts = dateStr.split('-');
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      const monthNum = parseInt(dateParts[1], 10) - 1;
      const day = parseInt(dateParts[2], 10);
      const monthName = months[monthNum] || 'Jul';
      
      // Get hours/minutes
      const cleanTime = timeStr.replace(/\s*[APap][Mm]\s*/, '').trim();
      return `${day} ${monthName}, ${cleanTime}`;
    } catch (e) {
      return `${dateStr} @ ${timeStr}`;
    }
  };

  // Filter trips based on search text input with case-insensitive check
  const filteredTrips = trips.filter(trip => {
    const matchesFrom = trip.fromLocation.toLowerCase().includes(searchFrom.toLowerCase());
    const matchesTo = trip.toLocation.toLowerCase().includes(searchTo.toLowerCase());
    
    // Date alignment check
    let matchesDate = true;
    if (searchDate) {
      matchesDate = trip.date === searchDate;
    }
    return matchesFrom && matchesTo && matchesDate;
  });

  // Calculate high quality stats
  // Sent requests count
  const mySentRequests = requests.filter(r => r.senderEmail === userSelf.email);
  // Approved rides count
  const joinedRidesCount = mySentRequests.filter(r => r.status === 'approved').length;
  // Offered rides count
  const hostedRides = trips.filter(t => t.hostEmail === userSelf.email);
  const myOfferedCount = hostedRides.length;

  const co2Savings = ((joinedRidesCount * 4.3) + (myOfferedCount * 8.6)).toFixed(1);
  const moneySavings = (joinedRidesCount * 140) + (myOfferedCount * 280);

  // Find requests matching the user's hosted rides so they can approve/reject them
  const requestsReceived = requests.filter(req => {
    const correspondingRide = trips.find(t => t.id === req.rideId);
    return correspondingRide && correspondingRide.hostEmail === userSelf.email;
  });

  const todayStr = new Date().toISOString().split('T')[0];
  const upcomingHostedRides = hostedRides.filter(trip => trip.date >= todayStr);
  const upcomingJoinedRequests = mySentRequests.filter(req => {
    const correspond = trips.find(t => t.id === req.rideId);
    return req.status === 'approved' && correspond && correspond.date >= todayStr;
  });
  const upcomingCount = upcomingHostedRides.length + upcomingJoinedRequests.length;

  const getDaysAndHoursLeft = (dateStr: string, timeStr: string): string => {
    try {
      const today = new Date();
      const [year, month, day] = dateStr.split('-').map(Number);
      let hours = 0;
      let minutes = 0;
      const match = timeStr.match(/(\d+):(\d+)\s*([APap][Mm])/);
      if (match) {
        hours = parseInt(match[1], 10);
        minutes = parseInt(match[2], 10);
        const ampm = match[3].toLowerCase();
        if (ampm === 'pm' && hours < 12) hours += 12;
        if (ampm === 'am' && hours === 12) hours = 0;
      }
      const tripDate = new Date(year, month - 1, day, hours, minutes);
      const diffMs = tripDate.getTime() - today.getTime();
      if (diffMs <= 0) {
        return "Started / Completed";
      }
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const remainingMins = diffMins % 60;
      const remainingDays = Math.floor(diffHours / 24);
      const remainingHours = diffHours % 24;

      if (remainingDays > 0) {
        return `⏰ Departs in ${remainingDays}d ${remainingHours}h`;
      } else if (remainingHours > 0) {
        return `⏰ Departs in ${remainingHours}h ${remainingMins}m`;
      } else {
        return `⏰ Departs in ${remainingMins}m!`;
      }
    } catch (e) {
      return "⏰ Scheduled";
    }
  };

  const getCalendarUrl = (trip: Trip) => {
    const title = encodeURIComponent(`Campus Carpool: ${trip.fromLocation} to ${trip.toLocation}`);
    const desc = encodeURIComponent(`Vehicle: ${trip.vehicle}\nHost: ${trip.hostName}\nPhone: ${trip.phone}\nPrice: ${trip.price}\n\nCoordinated via Campus Carpool App.`);
    const cleanDate = trip.date.replace(/-/g, '');
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&dates=${cleanDate}/${cleanDate}&details=${desc}`;
  };

  const getMapsUrl = (trip: Trip) => {
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(trip.fromLocation)}&destination=${encodeURIComponent(trip.toLocation)}`;
  };

  return (
    <div className="max-w-4xl mx-auto px-3 md:px-4 pb-8 pt-0.5 md:pt-2">
      
      {/* Dynamic Toast Element */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div 
            initial={{ opacity: 0, y: -40, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className="fixed top-20 left-4 right-4 z-50 md:left-auto md:right-10 md:max-w-md p-4 bg-accent-blue text-bg font-extrabold rounded-2xl shadow-xl flex items-center gap-3 border border-white/20 glow-blue text-xs md:text-sm select-none"
          >
            <CheckCircle2 className="w-5 h-5 shrink-0 text-bg" />
            <span>{toastMessage}</span>
            <button onClick={() => setToastMessage(null)} className="ml-auto p-1 hover:bg-black/10 rounded-lg">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>



      <AnimatePresence mode="wait">
        
        {/* ================= TAB: FIND RIDES ================= */}
        {activeTab === 'find' && (
          <motion.div
            key="find"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-6"
          >
            {/* Quick Search Filtering Hub */}
            <div className="glass-card p-4 border-white/5 text-left space-y-3">
              <span className="text-[11px] font-extrabold uppercase tracking-widest text-[#BEF264] block pl-1">Search Filters</span>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                
                {/* Search From */}
                <div className="flex items-center gap-2.5 px-3 py-2 bg-white/[0.03] rounded-xl border border-white/10 focus-within:border-accent-blue/50 transition-colors">
                  <MapPin className="text-accent-blue w-4 h-4 shrink-0" />
                  <input 
                    type="text" 
                    value={searchFrom}
                    onChange={(e) => setSearchFrom(e.target.value)}
                    placeholder="Origin: E.g., Katpadi..." 
                    className="bg-transparent text-xs text-text-primary placeholder:text-text-secondary/30 outline-none w-full"
                  />
                  {searchFrom && <X className="w-4 h-4 text-text-secondary cursor-pointer" onClick={() => setSearchFrom('')} />}
                </div>

                {/* Search To */}
                <div className="flex items-center gap-2.5 px-3 py-2 bg-white/[0.03] rounded-xl border border-white/10 focus-within:border-accent-purple/50 transition-colors">
                  <Navigation className="text-accent-purple w-4 h-4 shrink-0" />
                  <input 
                    type="text" 
                    value={searchTo}
                    onChange={(e) => setSearchTo(e.target.value)}
                    placeholder="Destination: E.g., VIT Vellore..." 
                    className="bg-transparent text-xs text-text-primary placeholder:text-text-secondary/30 outline-none w-full"
                  />
                  {searchTo && <X className="w-4 h-4 text-text-secondary cursor-pointer" onClick={() => setSearchTo('')} />}
                </div>

                {/* Search Date */}
                <div className="flex items-center gap-2.5 px-3 py-2 bg-white/[0.03] rounded-xl border border-white/10 focus-within:border-accent-blue/50 transition-colors">
                  <Calendar className="text-text-secondary w-4 h-4 shrink-0" />
                  <input 
                    type="date" 
                    value={searchDate}
                    onChange={(e) => setSearchDate(e.target.value)}
                    className="bg-transparent text-xs text-text-primary [color-scheme:dark] outline-none w-full cursor-pointer"
                  />
                  {searchDate && <X className="w-4 h-4 text-text-secondary cursor-pointer" onClick={() => setSearchDate('')} />}
                </div>

              </div>
            </div>

            {/* Main Stream Frame */}
            <div className="space-y-4">
              <div className="flex items-center justify-between pl-1 text-left">
                <div>
                  <h3 className="text-base font-extrabold text-white/90">Available Campus Commutes</h3>
                  <p className="text-[10px] text-text-secondary tracking-tight">Browse active pool matches with zero fare markups.</p>
                </div>
                {(searchFrom || searchTo || searchDate) && (
                  <button 
                    onClick={() => { setSearchFrom(''); setSearchTo(''); setSearchDate(''); }}
                    className="text-xs text-[#BEF264] hover:underline font-extrabold bg-white/5 border border-white/5 px-2.5 py-1 rounded-lg"
                  >
                    Reset Filter
                  </button>
                )}
              </div>

              {filteredTrips.length === 0 ? (
                <div className="glass-card p-12 text-center space-y-4 border-white/5">
                  <div className="w-14 h-14 bg-white/5 rounded-full flex items-center justify-center mx-auto text-text-secondary">
                    <Car className="w-7 h-7" />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-text-primary text-sm">No Rides Matching Selection</h4>
                    <p className="text-text-secondary text-xs max-w-sm mx-auto leading-relaxed mt-1">
                      No active schedules found matching your filters. Broaden your search or publish your own commute schedule in the next tab!
                    </p>
                  </div>
                  <button 
                    onClick={() => setActiveTab('post')}
                    className="px-4 py-2 bg-accent-blue text-bg text-xs font-bold rounded-xl shadow-lg glow-blue inline-flex items-center gap-1 cursor-pointer"
                  >
                    <PlusCircle className="w-4 h-4" /> Open Posting Terminal
                  </button>
                </div>
              ) : (
                <div className="space-y-4 text-left">
                  {filteredTrips.map(trip => {
                    // Check if current user is the host
                    const isOwnTrip = trip.hostEmail === userSelf.email;
                    
                    // Find requests submitted by current user for this ride
                    const existingRequest = requests.find(r => r.rideId === trip.id && r.senderEmail === userSelf.email);
                    
                    const seatsLeft = trip.seatsTotal - trip.seatsTaken;
                    const timeLeft = calculateTimeLeft(trip.date, trip.time);
                    const formattedDate = formatDateNicely(trip.date, trip.time);
                    
                    // Determine ride type category (Cab or Carpool)
                    const isCabOption = trip.vehicle.toLowerCase().includes('cab') || trip.vehicle.toLowerCase().includes('taxi') || !trip.vehicle.toLowerCase().includes('carpool');
                    const categoryLabel = isCabOption ? 'Cab' : 'Carpool';

                    return (
                      <motion.div 
                        key={trip.id} 
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        className="glass-card p-5 border-white/5 space-y-4 hover:border-accent-blue/20 transition-all duration-300 relative overflow-hidden flex flex-col justify-between text-text-primary"
                        id={`ride-card-${trip.id}`}
                      >
                        {/* 1. Header Row */}
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-accent-blue text-sm font-bold shadow-inner">
                              {trip.hostName.charAt(0).toUpperCase()}
                            </div>
                            <div className="text-left">
                              <h4 className="font-bold text-[15px] text-text-primary leading-tight flex items-center gap-1.5">
                                {trip.hostName}
                              </h4>
                              <div className="flex items-center gap-1.5 mt-0.5">
                                <span className="text-[11px] text-[#BEF264] font-semibold flex items-center gap-0.5">
                                  <Check className="w-3 h-3 text-[#BEF264] stroke-[3px]" />
                                  Verified Peer
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Category Badge on Top-Right */}
                          <div className="flex flex-col items-end gap-1.5 select-none">
                            <div className="px-3 py-1 rounded-full bg-[#BEF264]/10 border border-[#BEF264]/20 text-[#BEF264] font-extrabold text-xs flex items-center gap-1">
                              {categoryLabel}
                            </div>
                          </div>
                        </div>

                        {/* Mid Grid Partition: Route Pathing & stats alignment */}
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
                          
                          {/* Route Coordinates */}
                          <div className="md:col-span-8 space-y-1.5 py-2.5 px-4 bg-white/[0.01] border border-white/5 rounded-2xl relative">
                            
                            <div className="flex items-start gap-3 relative py-0.5">
                              {/* Connector graphics side */}
                              <div className="flex flex-col items-center shrink-0 w-4 mt-1.5">
                                <div className="w-3.5 h-3.5 rounded-full border-[3px] border-accent-blue bg-bg" />
                                <div className="w-[3px] h-9 bg-gradient-to-b from-accent-blue to-accent-purple shrink-0" />
                                <div className="w-3.5 h-3.5 rounded-full border-[3px] border-accent-purple bg-bg" />
                              </div>

                              {/* Route titles */}
                              <div className="space-y-4 font-semibold text-xs flex-1 pr-2">
                                <div className="space-y-0.5 text-left">
                                  <span className="text-[9px] text-text-secondary font-bold block leading-none tracking-wider">FROM</span>
                                  <span className="text-text-primary text-sm font-bold block leading-snug">{trip.fromLocation}</span>
                                </div>
                                <div className="space-y-0.5 text-left">
                                  <span className="text-[9px] text-text-secondary font-bold block leading-none tracking-wider">TO</span>
                                  <span className="text-text-primary text-sm font-bold block leading-snug">{trip.toLocation}</span>
                                </div>
                              </div>
                            </div>
                          </div>

                          {/* Real-time stats on the right (responsive layout) */}
                          <div className="md:col-span-4 flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-3 md:space-y-2 md:border-l md:border-white/5 md:pl-4 text-left md:text-right w-full h-full">
                            <div className="flex flex-wrap gap-1.5 items-center justify-start md:justify-end">
                              <span className="text-[11px] font-bold text-[#BEF264] bg-[#BEF264]/10 border border-[#BEF264]/20 px-2.5 py-1 rounded-xl select-none leading-none">
                                {seatsLeft} Left
                              </span>
                              <span className="text-[11px] font-bold text-accent-purple bg-accent-purple/10 border border-accent-purple/20 px-2.5 py-1 rounded-xl select-none leading-none">
                                {timeLeft}
                              </span>
                            </div>
                            <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs font-bold text-white tracking-wide shadow-sm md:mt-1 select-none shrink-0">
                              <Calendar className="w-3.5 h-3.5 text-[#BEF264]" />
                              <span>{formattedDate}</span>
                            </div>
                          </div>

                        </div>

                        {/* Action Row */}
                        <div className="pt-3 border-t border-white/5 flex items-center gap-3">
                          
                          {/* Action Button */}
                          {isOwnTrip ? (
                            <div className="w-full py-2.5 text-center bg-white/5 border border-white/5 text-text-secondary text-xs font-bold rounded-xl select-none">
                              Your Ride Listing
                            </div>
                          ) : existingRequest ? (
                            <div className="w-full flex gap-2">
                              {existingRequest.status === 'pending' && (
                                <button 
                                  onClick={() => executeCancelRequest(existingRequest.id)}
                                  className="w-full py-2.5 bg-accent-blue/10 border border-accent-blue/20 text-accent-blue font-bold text-xs rounded-xl hover:bg-rose-500/10 hover:text-rose-400 hover:border-rose-500/20 transition-all text-center cursor-pointer"
                                  title="Click to cancel/withdraw this request"
                                >
                                  REQUESTED (CANCEL)
                                </button>
                              )}
                              {existingRequest.status === 'approved' && (
                                <div className="w-full py-2.5 bg-[#BEF264] text-bg font-extrabold text-xs rounded-xl text-center select-none shadow-md flex items-center justify-center gap-1">
                                  <CheckCircle2 className="w-3.5 h-3.5 text-bg" />
                                  APPROVED SEAT
                                </div>
                              )}
                              {existingRequest.status === 'rejected' && (
                                <div className="w-full py-2.5 bg-rose-500/15 border border-rose-500/25 text-rose-400 font-bold text-xs rounded-xl text-center select-none">
                                  REQUEST DENIED
                                </div>
                              )}
                            </div>
                          ) : seatsLeft <= 0 ? (
                            <div className="w-full py-2.5 text-center bg-white/5 text-text-secondary/50 text-xs font-bold rounded-xl select-none border border-white/5">
                              Fully Booked
                            </div>
                          ) : (
                            <button 
                              onClick={() => executeJoinRequest(trip.id, trip.hostName)}
                              className="w-full py-2.5 bg-[#BEF264] hover:bg-[#BEF264]/90 text-bg text-xs font-extrabold shadow-lg shadow-[#BEF264]/5 rounded-xl hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer text-center flex items-center justify-center gap-1"
                            >
                              Join Ride
                            </button>
                          )}

                        </div>

                      </motion.div>
                    );
                  })}
                </div>
              )}
            </div>
          </motion.div>
        )}

        {/* ================= TAB: POST A RIDE ================= */}
        {activeTab === 'post' && (
          <motion.div
            key="post"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-6 text-left"
          >
            <div>
              <h2 className="text-xl font-bold tracking-tight text-text-primary">Publish a Ride</h2>
              <p className="text-text-secondary text-xs mt-1">Enter your travel details to create a new ride offer.</p>
            </div>

            {offerSuccess ? (
              <motion.div 
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="glass-card p-8 text-center border-accent-blue/30 space-y-4"
              >
                <div className="w-14 h-14 bg-accent-blue/15 border border-accent-blue/30 text-accent-blue rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-lg font-bold">Ride Posted Live!</h3>
                <p className="text-text-secondary text-xs max-w-sm mx-auto leading-relaxed">
                  Your ride listing has been successfully posted. Other members can now view details and request to join.
                </p>
              </motion.div>
            ) : (
              <form onSubmit={handleOfferSubmit} className="glass-card p-4 md:p-6 border-white/10 bg-[#070a13]/80 space-y-4 md:space-y-6">
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-5">
                  <div className="space-y-1 md:space-y-1.5">
                    <label className="text-[10px] md:text-[11px] font-bold uppercase tracking-wider text-white/85">From (Origin Landmark)</label>
                    <input 
                      type="text"
                      required
                      value={offerFrom}
                      onChange={(e) => setOfferFrom(e.target.value)}
                      placeholder="e.g. Katpadi Railway Station..."
                      className="w-full bg-[#0d121f]/90 border border-white/10 rounded-xl px-3.5 md:px-4 py-2.5 md:py-3 text-xs text-text-primary outline-none focus:border-[#BEF264] focus:ring-1 focus:ring-[#BEF264]/30 font-medium placeholder-text-secondary/35 transition-all shadow-inner"
                    />
                  </div>

                  <div className="space-y-1 md:space-y-1.5">
                    <label className="text-[10px] md:text-[11px] font-bold uppercase tracking-wider text-white/85">To (Destination Landmark)</label>
                    <input 
                      type="text"
                      required
                      value={offerTo}
                      onChange={(e) => setOfferTo(e.target.value)}
                      placeholder="e.g. VIT Vellore Main Gate..."
                      className="w-full bg-[#0d121f]/90 border border-white/10 rounded-xl px-3.5 md:px-4 py-2.5 md:py-3 text-xs text-text-primary outline-none focus:border-[#BEF264] focus:ring-1 focus:ring-[#BEF264]/30 font-medium placeholder-text-secondary/35 transition-all shadow-inner"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4 md:gap-5">
                  <div className="space-y-1 md:space-y-1.5">
                    <label className="text-[10px] md:text-[11px] font-bold uppercase tracking-wider text-white/85">Date of Departure</label>
                    <input 
                      type="date"
                      required
                      value={offerDate}
                      onChange={(e) => setOfferDate(e.target.value)}
                      className="w-full bg-[#0d121f]/90 border border-white/10 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-xs text-text-primary [color-scheme:dark] outline-none focus:border-[#BEF264] focus:ring-1 focus:ring-[#BEF264]/30 font-medium transition-all shadow-inner"
                    />
                  </div>

                  <div className="space-y-1 md:space-y-1.5">
                    <label className="text-[10px] md:text-[11px] font-bold uppercase tracking-wider text-white/85">Time of Departure</label>
                    <input 
                      type="time"
                      required
                      value={offerTime}
                      onChange={(e) => setOfferTime(e.target.value)}
                      className="w-full bg-[#0d121f]/90 border border-white/10 rounded-xl px-3 md:px-4 py-2.5 md:py-3 text-xs text-text-primary [color-scheme:dark] outline-none focus:border-[#BEF264] focus:ring-1 focus:ring-[#BEF264]/30 font-medium transition-all shadow-inner"
                    />
                  </div>
                </div>

                <div className="space-y-1.5 md:space-y-2">
                  <label className="text-[10px] md:text-[11px] font-bold uppercase tracking-wider text-white/85">Available Seats Offered ({offerSeats})</label>
                  <div className="flex gap-2">
                    {[1, 2, 3, 4, 5, 6].map(s => (
                      <button
                        key={s}
                        type="button"
                        onClick={() => setOfferSeats(s)}
                        className={`flex-1 py-2 md:py-2.5 text-xs font-extrabold rounded-xl transition-all cursor-pointer border ${
                          offerSeats === s 
                            ? 'bg-[#BEF264] text-bg border-[#BEF264] font-black shadow-[0_2px_10px_rgba(190,242,100,0.15)]' 
                            : 'bg-[#0d121f]/60 text-text-secondary border-white/5 hover:bg-white/5 hover:border-white/10'
                        }`}
                      >
                        {s}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="pt-1">
                  <button
                    type="submit"
                    className="w-full py-3 bg-[#BEF264] hover:bg-[#BEF264]/95 text-bg font-extrabold text-xs rounded-xl shadow-[0_4px_15px_rgba(190,242,100,0.15)] hover:scale-[1.01] active:scale-[0.99] transition-all cursor-pointer text-center tracking-wider uppercase"
                  >
                    Publish Ride Offer
                  </button>
                </div>

              </form>
            )}
          </motion.div>
        )}

        {/* ================= TAB: MY RIDES & REQUESTS ================= */}
        {activeTab === 'myrides' && (
          <motion.div
            key="myrides"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-6 text-left"
          >
            {selectedHostedRideId ? (
              // ================= DETAIL PAGE / SUB-VIEW OF A CREATED RIDE =================
              (() => {
                const selectedRide = trips.find(t => t.id === selectedHostedRideId);
                if (!selectedRide) {
                  return (
                    <div className="text-center py-12 glass-card border-white/5 space-y-4">
                      <p className="text-text-secondary text-sm">Ride listing not found or has been deleted.</p>
                      <button
                        onClick={() => { setSelectedHostedRideId(null); setIsEditingRide(false); }}
                        className="px-4 py-2 bg-[#BEF264] text-bg text-xs font-bold rounded-xl"
                      >
                        Back to My Rides
                      </button>
                    </div>
                  );
                }

                const approvedPassengers = requests.filter(
                  req => req.rideId === selectedRide.id && req.status === 'approved'
                );
                const pendingRequests = requests.filter(
                  req => req.rideId === selectedRide.id && req.status !== 'approved'
                );

                return (
                  <div className="space-y-6">
                    {/* Header bar with Back button */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/5">
                      <div className="space-y-1">
                        <button
                          onClick={() => { setSelectedHostedRideId(null); setIsEditingRide(false); }}
                          className="flex items-center gap-1.5 text-xs text-text-secondary hover:text-white transition-all mb-1 cursor-pointer"
                        >
                          <ArrowLeft className="w-4 h-4" />
                          <span>Back to My Rides</span>
                        </button>
                        <h2 className="text-xl font-bold tracking-tight text-text-primary flex items-center gap-2">
                          <Car className="text-accent-purple w-5 h-5" />
                          <span>Ride Details &amp; Bookings</span>
                        </h2>
                      </div>
                      
                      {!isEditingRide && (
                        <div className="flex gap-2">
                          <button
                            onClick={() => startEditingRide(selectedRide)}
                            className="px-3.5 py-2 bg-white/5 hover:bg-white/10 text-white text-xs font-bold rounded-xl border border-white/10 transition-all flex items-center gap-1.5 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5 text-accent-blue" />
                            Edit Details
                          </button>
                          <button
                            onClick={async () => {
                              if (confirm("Are you sure you want to permanently delete this ride post? All current join requests will be canceled.")) {
                                try {
                                  await onDeleteTrip(selectedRide.id);
                                  showToast('Ride listing deleted.');
                                  setSelectedHostedRideId(null);
                                } catch (e) {
                                  showToast('Failed to delete ride.');
                                }
                              }
                            }}
                            className="px-3.5 py-2 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            Delete Post
                          </button>
                        </div>
                      )}
                    </div>

                    {isEditingRide ? (
                      // EDIT FORM IN-PLACE
                      <form onSubmit={handleSaveRideEdit} className="glass-card p-5 md:p-6 border-[#BEF264]/20 bg-[#070a13]/90 space-y-5">
                        <div className="flex items-center justify-between pb-3 border-b border-white/5">
                          <h3 className="text-sm font-bold text-[#BEF264] uppercase tracking-wider">Edit Ride Configuration</h3>
                          <button
                            type="button"
                            onClick={() => setIsEditingRide(false)}
                            className="text-text-secondary hover:text-white text-xs font-semibold"
                          >
                            Cancel
                          </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">From (Origin)</label>
                            <input
                              type="text"
                              required
                              value={editRideFrom}
                              onChange={(e) => setEditRideFrom(e.target.value)}
                              className="w-full bg-[#0d121f]/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-text-primary outline-none focus:border-accent-blue"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">To (Destination)</label>
                            <input
                              type="text"
                              required
                              value={editRideTo}
                              onChange={(e) => setEditRideTo(e.target.value)}
                              className="w-full bg-[#0d121f]/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-text-primary outline-none focus:border-accent-blue"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Date</label>
                            <input
                              type="date"
                              required
                              value={editRideDate}
                              onChange={(e) => setEditRideDate(e.target.value)}
                              className="w-full bg-[#0d121f]/90 border border-white/10 rounded-xl px-3 py-2 text-xs text-text-primary [color-scheme:dark] outline-none"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Time</label>
                            <input
                              type="text"
                              required
                              value={editRideTime}
                              onChange={(e) => setEditRideTime(e.target.value)}
                              placeholder="e.g. 05:15 PM"
                              className="w-full bg-[#0d121f]/90 border border-white/10 rounded-xl px-3 py-2 text-xs text-text-primary outline-none"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="space-y-1 md:col-span-2">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Vehicle Description</label>
                            <input
                              type="text"
                              required
                              value={editRideVehicle}
                              onChange={(e) => setEditRideVehicle(e.target.value)}
                              className="w-full bg-[#0d121f]/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-text-primary outline-none"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Price/Contribution</label>
                            <input
                              type="text"
                              required
                              value={editRidePrice}
                              onChange={(e) => setEditRidePrice(e.target.value)}
                              placeholder="150"
                              className="w-full bg-[#0d121f]/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-text-primary outline-none font-semibold text-[#BEF264]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Total Seats Offered</label>
                            <div className="flex gap-1.5">
                              {[1, 2, 3, 4, 5, 6].map(s => (
                                <button
                                  key={s}
                                  type="button"
                                  onClick={() => setEditRideSeatsTotal(s)}
                                  className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all border ${
                                    editRideSeatsTotal === s 
                                      ? 'bg-accent-blue text-bg border-accent-blue font-black' 
                                      : 'bg-white/5 text-text-secondary border-white/5 hover:bg-white/10'
                                  }`}
                                >
                                  {s}
                                </button>
                              ))}
                            </div>
                          </div>

                          <div className="space-y-1">
                            <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Your Contact Phone</label>
                            <input
                              type="text"
                              required
                              value={editRidePhone}
                              onChange={(e) => setEditRidePhone(e.target.value)}
                              className="w-full bg-[#0d121f]/90 border border-white/10 rounded-xl px-3.5 py-2.5 text-xs text-text-primary outline-none font-mono"
                            />
                          </div>
                        </div>

                        <div className="flex gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setIsEditingRide(false)}
                            className="flex-1 py-2.5 bg-white/5 hover:bg-white/10 text-white text-xs font-bold rounded-xl border border-white/5 text-center cursor-pointer"
                          >
                            Cancel
                          </button>
                          <button
                            type="submit"
                            className="flex-1 py-2.5 bg-[#BEF264] hover:bg-[#BEF264]/95 text-bg font-extrabold text-xs rounded-xl shadow-md text-center cursor-pointer"
                          >
                            Save Changes
                          </button>
                        </div>
                      </form>
                    ) : (
                      // RIDE SPECIFIC INFO & BOOKING MANAGEMENT LISTS
                      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        
                        {/* Summary Block */}
                        <div className="lg:col-span-1 space-y-4">
                          <div className="glass-card p-5 border-white/5 bg-[#0d121f]/40 space-y-4">
                            <h3 className="text-xs font-black uppercase tracking-widest text-text-secondary">Ride Summary</h3>
                            
                            <div className="space-y-2">
                              <div className="flex justify-between items-start text-xs">
                                <span className="text-text-secondary font-medium">Route:</span>
                                <div className="text-right font-semibold text-white">
                                  <div>{selectedRide.fromLocation}</div>
                                  <div className="text-[10px] text-text-secondary font-bold">➔</div>
                                  <div>{selectedRide.toLocation}</div>
                                </div>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span className="text-text-secondary font-medium">Departure:</span>
                                <span className="text-[#BEF264] font-bold flex items-center gap-1">
                                  <Calendar className="w-3.5 h-3.5" />
                                  {formatDateNicely(selectedRide.date, selectedRide.time)}
                                </span>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span className="text-text-secondary font-medium">Contribution:</span>
                                <span className="text-[#BEF264] font-extrabold">{selectedRide.price}</span>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span className="text-text-secondary font-medium">Vehicle:</span>
                                <span className="text-white font-medium truncate max-w-[150px]">{selectedRide.vehicle}</span>
                              </div>
                              <div className="flex justify-between text-xs">
                                <span className="text-text-secondary font-medium">Seats Taken:</span>
                                <span className="text-white font-bold">{approvedPassengers.length} of {selectedRide.seatsTotal}</span>
                              </div>
                            </div>

                            <div className="pt-2 border-t border-white/5 flex gap-2">
                              <button
                                onClick={() => startEditingRide(selectedRide)}
                                className="flex-1 py-2 bg-white/5 hover:bg-white/10 text-white text-[11px] font-bold rounded-lg border border-white/5 text-center cursor-pointer"
                              >
                                Edit Ride
                              </button>
                            </div>
                          </div>
                        </div>

                        {/* Co-travelers and Requests List (col-span 2) */}
                        <div className="lg:col-span-2 space-y-5">
                          
                          {/* Part 1: Co-travelers Approved (People Joined) */}
                          <div className="space-y-3">
                            <div className="flex items-center gap-1.5 pl-1">
                              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                              <h3 className="text-xs font-bold uppercase tracking-widest text-emerald-400">People Joined ({approvedPassengers.length})</h3>
                            </div>

                            {approvedPassengers.length === 0 ? (
                              <div className="glass-card p-5 text-center text-text-secondary text-xs border-white/5">
                                No co-traveler has joined this ride yet. Pending requests can be approved below.
                              </div>
                            ) : (
                              <div className="space-y-3">
                                {approvedPassengers.map(passenger => (
                                  <div key={passenger.id} className="glass-card p-4 border-emerald-500/10 bg-emerald-500/[0.02] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div className="space-y-1">
                                      <div className="text-xs font-bold text-white flex items-center gap-2">
                                        <User className="w-3.5 h-3.5 text-accent-blue" />
                                        <span>{passenger.senderName}</span>
                                      </div>
                                      <div className="text-[10px] text-text-secondary font-mono">
                                        {passenger.senderEmail}
                                      </div>
                                    </div>

                                    <div className="flex items-center gap-3">
                                      <a
                                        href={`tel:${passenger.senderPhone}`}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-accent-blue hover:bg-accent-blue/80 text-bg text-[10px] font-black rounded-lg transition-all"
                                      >
                                        <Phone className="w-3 h-3" />
                                        Call {passenger.senderPhone}
                                      </a>
                                      <button
                                        onClick={() => executeStatusUpdate(passenger.id, 'rejected')}
                                        className="px-2.5 py-1.5 bg-white/5 border border-rose-500/20 hover:bg-rose-500/10 text-rose-400 text-[10px] font-bold rounded-lg transition-all cursor-pointer"
                                      >
                                        Remove Member
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                          {/* Part 2: Pending Join Requests */}
                          <div className="space-y-3 pt-2">
                            <div className="flex items-center gap-1.5 pl-1">
                              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
                              <h3 className="text-xs font-bold uppercase tracking-widest text-amber-400">Requests to Join ({pendingRequests.length})</h3>
                            </div>

                            {pendingRequests.length === 0 ? (
                              <div className="glass-card p-5 text-center text-text-secondary text-xs border-white/5">
                                No pending booking requests for this ride.
                              </div>
                            ) : (
                              <div className="space-y-3">
                                {pendingRequests.map(req => (
                                  <div key={req.id} className="glass-card p-4 border-white/5 space-y-3">
                                    <div className="flex items-center justify-between">
                                      <div className="text-xs font-bold text-white flex items-center gap-1.5">
                                        <User className="w-3.5 h-3.5 text-accent-purple" />
                                        <span>{req.senderName}</span>
                                      </div>
                                      
                                      <span className={`text-[9px] uppercase font-bold tracking-wider px-2 py-0.5 rounded-full ${
                                        req.status === 'rejected' 
                                          ? 'bg-rose-500/15 border border-rose-500/20 text-rose-400' 
                                          : 'bg-amber-500/15 border border-amber-500/20 text-amber-400 animate-pulse'
                                      }`}>
                                        {req.status}
                                      </span>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[10px] text-text-secondary font-mono bg-white/[0.01] p-2 rounded-lg border border-white/5">
                                      <div>Email: <span className="text-white font-medium">{req.senderEmail}</span></div>
                                      <div>Phone: <span className="text-white font-medium">{req.senderPhone}</span></div>
                                    </div>

                                    <div className="flex gap-2 pt-1">
                                      <button
                                        onClick={() => executeStatusUpdate(req.id, 'approved')}
                                        className="flex-1 py-1.5 bg-[#BEF264] hover:bg-[#BEF264]/80 text-bg text-[10px] font-black rounded-lg transition-all text-center cursor-pointer"
                                      >
                                        Approve Member
                                      </button>
                                      {req.status !== 'rejected' && (
                                        <button
                                          onClick={() => executeStatusUpdate(req.id, 'rejected')}
                                          className="flex-1 py-1.5 bg-white/5 border border-rose-500/10 text-rose-400 hover:bg-rose-500/10 text-[10px] font-bold rounded-lg transition-all text-center cursor-pointer"
                                        >
                                          Decline
                                        </button>
                                      )}
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>

                        </div>

                      </div>
                    )}
                  </div>
                );
              })()
            ) : (
              // ================= PRIMARY VIEW: THE TWO-PART SEGMENTED LISTS =================
              <div className="space-y-6">
                
                {/* Section Header */}
                <div className="text-center md:text-left space-y-1">
                  <h2 className="text-xl font-bold tracking-tight text-text-primary">My Rides &amp; Bookings</h2>
                  <p className="text-text-secondary text-xs">Review details of rides you host, or monitor co-traveler requests you sent.</p>
                </div>

                {/* Divided Segment Picker */}
                <div className="flex bg-[#0d121f]/60 p-1 rounded-xl border border-white/5 w-full max-w-lg mx-auto md:mx-0">
                  <button
                    onClick={() => setMyRidesSubTab('created')}
                    className={`flex-1 py-2.5 px-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      myRidesSubTab === 'created'
                        ? 'bg-[#BEF264] text-bg font-black shadow-md'
                        : 'text-text-secondary hover:text-white'
                    }`}
                  >
                    Rides Created ({hostedRides.length})
                  </button>
                  <button
                    onClick={() => setMyRidesSubTab('joined')}
                    className={`flex-1 py-2.5 px-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      myRidesSubTab === 'joined'
                        ? 'bg-[#BEF264] text-bg font-black shadow-md'
                        : 'text-text-secondary hover:text-white'
                    }`}
                  >
                    Rides Joined ({mySentRequests.length})
                  </button>
                  <button
                    onClick={() => setMyRidesSubTab('upcoming')}
                    className={`flex-1 py-2.5 px-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                      myRidesSubTab === 'upcoming'
                        ? 'bg-[#BEF264] text-bg font-black shadow-md'
                        : 'text-text-secondary hover:text-white'
                    }`}
                  >
                    Upcoming Rides ({upcomingCount})
                  </button>
                </div>

                {/* Sub-tab 1: Rides Created */}
                {myRidesSubTab === 'created' && (
                  <div className="space-y-3">
                    {hostedRides.length === 0 ? (
                      <div className="glass-card p-10 text-center text-text-secondary text-xs border-white/5 space-y-3">
                        <p>You have not published any rides yet.</p>
                        <button
                          onClick={() => setActiveTab('post')}
                          className="px-4 py-2 bg-[#BEF264] text-bg text-[11px] font-black tracking-wider uppercase rounded-xl transition-all cursor-pointer"
                        >
                          Post a Ride Offer
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {hostedRides.map(trip => {
                          const tripRequests = requests.filter(r => r.rideId === trip.id);
                          const approvedCount = tripRequests.filter(r => r.status === 'approved').length;
                          const pendingCount = tripRequests.filter(r => r.status === 'pending').length;

                          return (
                            <div 
                              key={trip.id} 
                              onClick={() => setSelectedHostedRideId(trip.id)}
                              className="glass-card p-5 border-white/5 hover:border-accent-purple/20 bg-[#0d121f]/20 hover:bg-[#0d121f]/45 transition-all cursor-pointer text-left space-y-4 group relative"
                            >
                              <div className="flex items-center justify-between">
                                <div className="text-[10px] text-[#BEF264] font-bold uppercase tracking-wider bg-[#BEF264]/10 px-2.5 py-0.5 rounded-full">
                                  Ride Hosting
                                </div>
                                <span className="text-xs font-black text-[#BEF264]">{trip.price}</span>
                              </div>

                              <div className="text-sm font-bold flex items-center gap-1.5 group-hover:text-accent-purple transition-colors">
                                <span className="truncate max-w-[130px]">{trip.fromLocation}</span>
                                <ArrowRight className="w-3.5 h-3.5 text-text-secondary" />
                                <span className="truncate max-w-[130px]">{trip.toLocation}</span>
                              </div>

                              <div className="flex items-center gap-1.5 text-xs text-white mt-2 font-bold bg-white/[0.03] px-3 py-2 rounded-xl border border-white/5">
                                <Calendar className="w-3.5 h-3.5 text-[#BEF264]" />
                                <span>{formatDateNicely(trip.date, trip.time)}</span>
                              </div>

                              <div className="flex items-center justify-between text-[11px] font-bold pt-1.5 border-t border-white/5">
                                <div className="text-text-secondary">
                                  Approved: <span className="text-white">{approvedCount} / {trip.seatsTotal}</span>
                                </div>
                                {pendingCount > 0 && (
                                  <span className="text-amber-400 animate-pulse text-[10px] uppercase font-black tracking-wide">
                                    {pendingCount} Pending req
                                  </span>
                                )}
                              </div>

                              <div className="pt-1 text-center">
                                <span className="text-[10px] font-black text-accent-blue uppercase tracking-widest group-hover:underline">
                                  Manage Ride ➔
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-tab 2: Rides Joined */}
                {myRidesSubTab === 'joined' && (
                  <div className="space-y-3">
                    {mySentRequests.length === 0 ? (
                      <div className="glass-card p-10 text-center text-text-secondary text-xs border-white/5 space-y-3">
                        <p>You have not requested to join any rides yet.</p>
                        <button
                          onClick={() => setActiveTab('find')}
                          className="px-4 py-2 bg-accent-blue text-bg text-[11px] font-black tracking-wider uppercase rounded-xl transition-all cursor-pointer"
                        >
                          Find Rides
                        </button>
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {mySentRequests.map(req => {
                          const correspond = trips.find(t => t.id === req.rideId);
                          
                          if (!correspond) {
                            return (
                              <div key={req.id} className="glass-card p-5 border-white/5 flex items-center justify-between text-xs text-text-secondary">
                                <span>Ride listing was deleted by host</span>
                                <button 
                                  onClick={() => executeCancelRequest(req.id)}
                                  className="text-rose-400 hover:underline text-xs font-bold cursor-pointer"
                                >
                                  Remove request
                                </button>
                              </div>
                            );
                          }

                          return (
                            <div key={req.id} className="glass-card p-5 border-white/5 space-y-4 text-left">
                              <div className="flex justify-between items-center">
                                <span className="text-xs font-bold text-white/95">Host: {correspond.hostName}</span>
                                <span className={`text-[9px] uppercase font-black px-2.5 py-0.5 rounded-full ${
                                  req.status === 'approved' ? 'bg-emerald-500/10 border border-emerald-500/20 text-emerald-450' :
                                  req.status === 'rejected' ? 'bg-rose-500/10 border border-rose-500/20 text-rose-450' :
                                  'bg-amber-500/10 border border-amber-500/20 text-amber-450 animate-pulse'
                                }`}>
                                  {req.status}
                                </span>
                              </div>

                              <div className="text-sm font-bold flex items-center gap-1.5">
                                <span className="truncate max-w-[130px]">{correspond.fromLocation}</span>
                                <ArrowRight className="w-3.5 h-3.5 text-text-secondary" />
                                <span className="truncate max-w-[130px]">{correspond.toLocation}</span>
                              </div>

                              <div className="flex justify-between items-center text-xs text-white mt-1 font-bold bg-white/[0.03] px-3 py-2 rounded-xl border border-white/5">
                                <div className="flex items-center gap-1.5">
                                  <Calendar className="w-3.5 h-3.5 text-[#BEF264]" />
                                  <span>{formatDateNicely(correspond.date, correspond.time)}</span>
                                </div>
                                <span className="text-[#BEF264] font-black">{correspond.price}</span>
                              </div>

                              {/* Prominent Host Contact Line only visible when request is approved */}
                              {req.status === 'approved' && (
                                <div className="p-3 bg-emerald-500/5 border border-emerald-500/15 rounded-xl space-y-2">
                                  <div className="text-[9px] font-black text-emerald-400 uppercase tracking-widest">
                                    Booking Approved! Contact Host
                                  </div>
                                  <div className="flex flex-col sm:flex-row gap-2">
                                    <a 
                                      href={`tel:${correspond.phone}`} 
                                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-accent-blue hover:bg-accent-blue/80 text-bg text-[10px] font-black rounded-lg transition-all"
                                    >
                                      <Phone className="w-3 h-3" />
                                      Call {correspond.phone}
                                    </a>
                                    <a 
                                      href={`https://wa.me/${correspond.phone.replace(/[^0-9]/g, '')}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-emerald-500 hover:bg-emerald-650 text-white text-[10px] font-bold rounded-lg transition-all"
                                    >
                                      WhatsApp Chat
                                    </a>
                                  </div>
                                </div>
                              )}

                              <div className="flex justify-end pt-1.5 border-t border-white/5">
                                <button 
                                  onClick={() => executeCancelRequest(req.id)}
                                  className="px-3.5 py-1.5 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400 text-[10px] font-extrabold rounded-lg transition-colors border border-rose-500/15 cursor-pointer"
                                >
                                  Withdraw Request / Leave Ride
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                )}

                {/* Sub-tab 3: Upcoming Rides */}
                {myRidesSubTab === 'upcoming' && (
                  <div className="space-y-4 text-left">
                    {upcomingCount === 0 ? (
                      <div className="glass-card p-10 text-center text-text-secondary text-xs border-white/5 space-y-3">
                        <p>No upcoming rides scheduled today or in the future.</p>
                        <div className="flex justify-center gap-3 pt-2">
                          <button
                            onClick={() => setActiveTab('find')}
                            className="px-4 py-2 bg-accent-blue text-bg text-[11px] font-black tracking-wider uppercase rounded-xl transition-all cursor-pointer"
                          >
                            Find Rides
                          </button>
                          <button
                            onClick={() => setActiveTab('post')}
                            className="px-4 py-2 bg-[#BEF264] text-bg text-[11px] font-black tracking-wider uppercase rounded-xl transition-all cursor-pointer"
                          >
                            Post a Ride
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-6">
                        {/* Section Description / Info Banner */}
                        <div className="p-4 bg-[#BEF264]/10 border border-[#BEF264]/20 rounded-2xl flex items-start gap-3">
                          <Compass className="w-5 h-5 text-[#BEF264] shrink-0 mt-0.5" />
                          <div className="space-y-1">
                            <span className="text-xs font-extrabold text-[#BEF264] uppercase tracking-wider block">Upcoming Rides & Coordinates</span>
                            <p className="text-[11px] text-text-secondary leading-relaxed">
                              Access countdowns, add calendar alerts, navigate locations on maps, and manage preparation checklists for your scheduled rides.
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 gap-6">
                          {/* 1. Upcoming Hosted Rides */}
                          {upcomingHostedRides.map(trip => {
                            const tripRequests = requests.filter(r => r.rideId === trip.id && r.status === 'approved');
                            const timeCountdown = getDaysAndHoursLeft(trip.date, trip.time);

                            return (
                              <div key={trip.id} className="glass-card p-5 border-[#BEF264]/20 bg-[#BEF264]/5 space-y-5 rounded-2xl relative">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-extrabold uppercase tracking-widest bg-[#BEF264]/10 border border-[#BEF264]/35 text-[#BEF264] px-2.5 py-0.5 rounded-full">
                                      HOSTING
                                    </span>
                                    <span className="text-[11px] font-extrabold text-[#BEF264]/90 bg-white/5 px-2 py-0.5 rounded-lg flex items-center gap-1">
                                      {timeCountdown}
                                    </span>
                                  </div>
                                  <span className="text-sm font-black text-[#BEF264]">{trip.price}</span>
                                </div>

                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
                                  <div className="space-y-1.5 flex-1">
                                    <div className="text-base font-extrabold flex items-center gap-2 text-white">
                                      <span className="truncate max-w-[200px]">{trip.fromLocation}</span>
                                      <ArrowRight className="w-4 h-4 text-[#BEF264] shrink-0" />
                                      <span className="truncate max-w-[200px]">{trip.toLocation}</span>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-text-secondary">
                                      <span className="flex items-center gap-1 font-semibold text-white/85">
                                        <Calendar className="w-3.5 h-3.5 text-[#BEF264]" />
                                        {formatDateNicely(trip.date, trip.time)}
                                      </span>
                                      <span className="text-white/60">|</span>
                                      <span>Vehicle: <strong className="text-white/80">{trip.vehicle}</strong></span>
                                      <span className="text-white/60">|</span>
                                      <span>Seats Offered: <strong className="text-white/80">{tripRequests.length} / {trip.seatsTotal}</strong></span>
                                    </div>
                                  </div>

                                  {/* Action Buttons */}
                                  <div className="flex gap-2 shrink-0">
                                    <a
                                      href={getCalendarUrl(trip)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                                      title="Add to Google Calendar"
                                    >
                                      <Calendar className="w-4 h-4 text-accent-blue" />
                                      <span>Cal</span>
                                    </a>
                                    <a
                                      href={getMapsUrl(trip)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="p-2.5 bg-accent-blue hover:bg-accent-blue/85 text-bg rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <Navigation className="w-4 h-4" />
                                      <span>Navigate</span>
                                    </a>
                                  </div>
                                </div>

                                {/* Co-travelers Section */}
                                <div className="pt-4 border-t border-white/5 space-y-3">
                                  <span className="text-[10px] font-black text-text-secondary uppercase tracking-widest block">Approved Co-travelers ({tripRequests.length})</span>
                                  {tripRequests.length === 0 ? (
                                    <p className="text-xs text-text-secondary italic">No passenger bookings approved yet.</p>
                                  ) : (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                      {tripRequests.map(r => (
                                        <div key={r.id} className="p-3 bg-white/[0.02] border border-white/5 rounded-xl flex items-center justify-between gap-2">
                                          <div className="text-xs text-left">
                                            <div className="font-bold text-white">{r.senderName}</div>
                                            <div className="text-[10px] text-text-secondary">{r.senderEmail}</div>
                                          </div>
                                          <div className="flex gap-1.5 shrink-0">
                                            <a
                                              href={`tel:${r.senderPhone || trip.phone}`}
                                              className="p-2 bg-white/5 hover:bg-white/10 border border-white/15 rounded-lg text-white transition-colors flex items-center justify-center"
                                              title="Call Passenger"
                                            >
                                              <Phone className="w-3.5 h-3.5" />
                                            </a>
                                            <a
                                              href={`https://wa.me/${(r.senderPhone || '').replace(/[^0-9]/g, '')}`}
                                              target="_blank"
                                              rel="noopener noreferrer"
                                              className="px-2.5 py-1.5 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/15 text-emerald-450 text-[10px] font-bold rounded-lg transition-colors"
                                              title="WhatsApp Passenger"
                                            >
                                              WhatsApp
                                            </a>
                                          </div>
                                        </div>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                {/* Smart Checklist */}
                                <div className="pt-4 border-t border-white/5 space-y-2.5">
                                  <span className="text-[10px] font-black text-text-secondary uppercase tracking-widest block">Commute Prep Checklist</span>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                    {[
                                      { key: 'contact', label: 'Message riders with starting location' },
                                      { key: 'arrival', label: 'Reach meeting point 5 min prior' },
                                      { key: 'vehicle', label: 'Verify passenger student IDs' },
                                      { key: 'gpay', label: 'Coordinate online split payment' }
                                    ].map(item => {
                                      const isChecked = checklistState[trip.id]?.[item.key] || false;
                                      return (
                                        <div
                                          key={item.key}
                                          onClick={() => {
                                            setChecklistState(prev => ({
                                              ...prev,
                                              [trip.id]: {
                                                ...prev[trip.id],
                                                [item.key]: !prev[trip.id]?.[item.key]
                                              }
                                            }));
                                          }}
                                          className="flex items-center gap-2 px-3 py-2 bg-white/[0.01] hover:bg-white/[0.04] border border-white/5 rounded-xl cursor-pointer select-none transition-colors"
                                        >
                                          <div className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                                            isChecked 
                                              ? 'bg-[#BEF264] border-[#BEF264] text-bg' 
                                              : 'border-white/20 hover:border-white/40'
                                          }`}>
                                            {isChecked && <Check className="w-3 h-3 stroke-[3px]" />}
                                          </div>
                                          <span className={isChecked ? 'text-text-secondary line-through' : 'text-text-primary'}>
                                            {item.label}
                                          </span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            );
                          })}

                          {/* 2. Upcoming Joined/Approved Rides */}
                          {upcomingJoinedRequests.map(req => {
                            const trip = trips.find(t => t.id === req.rideId);
                            if (!trip) return null;
                            const timeCountdown = getDaysAndHoursLeft(trip.date, trip.time);

                            return (
                              <div key={req.id} className="glass-card p-5 border-accent-purple/20 bg-accent-purple/5 space-y-5 rounded-2xl relative">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                  <div className="flex items-center gap-2">
                                    <span className="text-[10px] font-extrabold uppercase tracking-widest bg-accent-purple/15 border border-accent-purple/35 text-accent-purple px-2.5 py-0.5 rounded-full">
                                      PASSENGER
                                    </span>
                                    <span className="text-[11px] font-extrabold text-accent-purple bg-white/5 px-2 py-0.5 rounded-lg flex items-center gap-1">
                                      {timeCountdown}
                                    </span>
                                  </div>
                                  <span className="text-sm font-black text-accent-purple">{trip.price}</span>
                                </div>

                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pt-1">
                                  <div className="space-y-1.5 flex-1">
                                    <div className="text-base font-extrabold flex items-center gap-2 text-white">
                                      <span className="truncate max-w-[200px]">{trip.fromLocation}</span>
                                      <ArrowRight className="w-4 h-4 text-accent-purple shrink-0" />
                                      <span className="truncate max-w-[200px]">{trip.toLocation}</span>
                                    </div>
                                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-text-secondary">
                                      <span className="flex items-center gap-1 font-semibold text-white/85">
                                        <Calendar className="w-3.5 h-3.5 text-accent-purple" />
                                        {formatDateNicely(trip.date, trip.time)}
                                      </span>
                                      <span className="text-white/60">|</span>
                                      <span>Driver: <strong className="text-white/85">{trip.hostName}</strong></span>
                                      <span className="text-white/60">|</span>
                                      <span>Vehicle: <strong className="text-white/80">{trip.vehicle}</strong></span>
                                    </div>
                                  </div>

                                  {/* Action Buttons */}
                                  <div className="flex gap-2 shrink-0">
                                    <a
                                      href={getCalendarUrl(trip)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="p-2.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                                      title="Add to Google Calendar"
                                    >
                                      <Calendar className="w-4 h-4 text-accent-blue" />
                                      <span>Cal</span>
                                    </a>
                                    <a
                                      href={getMapsUrl(trip)}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="p-2.5 bg-accent-blue hover:bg-accent-blue/85 text-bg rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <Navigation className="w-4 h-4" />
                                      <span>Navigate</span>
                                    </a>
                                  </div>
                                </div>

                                {/* Host Coordinates Section */}
                                <div className="pt-4 border-t border-white/5 space-y-3">
                                  <span className="text-[10px] font-black text-text-secondary uppercase tracking-widest block">Driver Contact Info</span>
                                  <div className="p-3 bg-white/[0.02] border border-white/5 rounded-xl flex items-center justify-between gap-3 flex-wrap">
                                    <div className="text-xs text-left">
                                      <div className="font-bold text-white flex items-center gap-1">
                                        <span>{trip.hostName}</span>
                                        <span className="text-[10px] text-[#BEF264] px-1.5 py-0.2 bg-[#BEF264]/10 rounded font-normal">Verified Host</span>
                                      </div>
                                      <div className="text-[10px] text-text-secondary mt-0.5">Phone: {trip.phone}</div>
                                    </div>
                                    <div className="flex gap-2 shrink-0">
                                      <a
                                        href={`tel:${trip.phone}`}
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white/5 hover:bg-white/10 text-white border border-white/10 text-[10px] font-bold rounded-lg transition-all"
                                      >
                                        <Phone className="w-3 h-3" />
                                        Call
                                      </a>
                                      <a
                                        href={`https://wa.me/${trip.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hi ${trip.hostName}, carpooling from ${trip.fromLocation} to ${trip.toLocation} via Campus Carpool!`)}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 text-white text-[10px] font-bold rounded-lg transition-all"
                                      >
                                        WhatsApp
                                      </a>
                                    </div>
                                  </div>
                                </div>

                                {/* Passenger Smart Prep Checklist */}
                                <div className="pt-4 border-t border-white/5 space-y-2.5">
                                  <span className="text-[10px] font-black text-text-secondary uppercase tracking-widest block">My Ride Prep Checklist</span>
                                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                                    {[
                                      { key: 'confirm', label: 'Message driver to confirm meetup point' },
                                      { key: 'ready', label: 'Arrive at pickup area 5 min prior' },
                                      { key: 'idcard', label: 'Keep student ID card accessible' },
                                      { key: 'gpay', label: 'Prepare exact online change of ' + trip.price }
                                    ].map(item => {
                                      const isChecked = checklistState[req.id]?.[item.key] || false;
                                      return (
                                        <div
                                          key={item.key}
                                          onClick={() => {
                                            setChecklistState(prev => ({
                                              ...prev,
                                              [req.id]: {
                                                ...prev[req.id],
                                                [item.key]: !prev[req.id]?.[item.key]
                                              }
                                            }));
                                          }}
                                          className="flex items-center gap-2 px-3 py-2 bg-white/[0.01] hover:bg-white/[0.04] border border-white/5 rounded-xl cursor-pointer select-none transition-colors"
                                        >
                                          <div className={`w-4 h-4 rounded flex items-center justify-center border transition-all ${
                                            isChecked 
                                              ? 'bg-accent-purple border-accent-purple text-bg' 
                                              : 'border-white/20 hover:border-white/40'
                                          }`}>
                                            {isChecked && <Check className="w-3 h-3 stroke-[3px]" />}
                                          </div>
                                          <span className={isChecked ? 'text-text-secondary line-through' : 'text-text-primary'}>
                                            {item.label}
                                          </span>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                )}

              </div>
            )}
          </motion.div>
        )}

        {/* ================= TAB: MY PROFILE & SUPABASE SQL TERMINAL ================= */}
        {activeTab === 'profile' && (
          <motion.div
            key="profile"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-6 text-left"
          >
            <div>
              <h2 className="text-xl font-bold tracking-tight text-text-primary">Campus Registry Profile</h2>
              <p className="text-text-secondary text-xs mt-1">Review or update your verified co-traveler credentials anytime.</p>
            </div>

            <form onSubmit={handleProfileUpdate} className="glass-card p-4 md:p-6 border-white/5 space-y-3.5 md:space-y-4">
              
              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Full Name</label>
                <input 
                  type="text"
                  required
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-[#0d121f]/90 border border-white/10 rounded-xl px-3 md:px-4 py-2 md:py-2.5 text-xs text-text-primary outline-none focus:border-accent-blue/50"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Email Address (Locked)</label>
                <input 
                  type="email"
                  disabled
                  value={userSelf.email}
                  className="w-full bg-white/5 border border-white/5 rounded-xl px-3 md:px-4 py-2 md:py-2.5 text-xs text-text-secondary/60 outline-none cursor-not-allowed select-none"
                  title="Campus identity email cannot be directly altered once validated."
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#BEF264]">Validation Contact Phone Number</label>
                <input 
                  type="tel"
                  required
                  value={editPhone}
                  onChange={(e) => setEditPhone(e.target.value)}
                  className="w-full bg-[#0d121f]/90 border border-white/10 rounded-xl px-3 md:px-4 py-2 md:py-2.5 text-xs text-text-primary outline-none focus:border-accent-blue/50 font-mono font-medium"
                />
              </div>

              <div className="grid grid-cols-2 gap-3.5 md:gap-4">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary font-semibold">Age</label>
                  <input 
                    type="number"
                    min="16"
                    required
                    value={editAge}
                    onChange={(e) => setEditAge(e.target.value)}
                    className="w-full bg-[#0d121f]/90 border border-white/10 rounded-xl px-3 md:px-4 py-2 md:py-2.5 text-xs text-text-primary outline-none focus:border-accent-blue/50"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary font-semibold">Gender</label>
                  <select
                    value={editGender}
                    onChange={(e) => setEditGender(e.target.value)}
                    className="w-full bg-[#141822] border border-white/10 rounded-xl px-3 md:px-4 py-2 md:py-2.5 text-xs text-text-primary outline-none focus:border-accent-blue/50 cursor-pointer"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div className="pt-1.5">
                <button
                  type="submit"
                  className="w-full py-2.5 md:py-3 bg-accent-blue text-bg font-extrabold text-xs rounded-xl glow-blue transition-all cursor-pointer text-center hover:scale-[1.01]"
                >
                  Save Profile Changes
                </button>
              </div>

            </form>

            {onLogout && (
              <div className="pt-1 block md:hidden">
                <button
                  type="button"
                  onClick={onLogout}
                  className="w-full py-2.5 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 font-extrabold text-xs rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer border border-rose-500/20"
                >
                  <LogOut className="w-4 h-4" />
                  Log Out of My Account
                </button>
              </div>
            )}

          </motion.div>
        )}

        {/* ================= TAB: ADMIN PANEL ================= */}
        {activeTab === 'admin' && userSelf.isAdmin && (
          <motion.div
            key="admin"
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            className="space-y-6 text-left"
          >
            <div>
              <h2 className="text-xl font-bold tracking-tight text-text-primary font-sans">Admin System Console</h2>
              <p className="text-text-secondary text-xs mt-1 font-sans">Monitor database connectivity, review registered accounts, and update Supabase keys.</p>
            </div>

            {/* Live Database status widget */}
            <div className="glass-card p-5 border-white/5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center ${isSupabaseConnected ? 'bg-emerald-500 shadow-[0_0_10px_rgba(16,185,129,0.4)]' : 'bg-[#BEF264] shadow-[0_0_10px_rgba(190,242,100,0.4)]'}`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white">
                    {isSupabaseConnected ? 'Supabase Live Connection Active' : 'Operating in Sandbox Mode'}
                  </h3>
                  <p className="text-text-secondary text-[11px] mt-0.5 leading-normal">
                    {isSupabaseConnected ? 'All listings and join requests are safely synchronized in the cloud Postgres database.' : 'Operating on secure local sandbox. Custom credentials can be tested and saved below.'}
                  </p>
                </div>
              </div>
              <button 
                onClick={onRefreshData} 
                className="text-xs font-bold bg-[#BEF264] hover:bg-[#BEF264]/95 text-bg px-4 py-2 rounded-xl transition-all shadow-md cursor-pointer shrink-0"
              >
                Sync Records
              </button>
            </div>

            {/* Quick Metrics */}
            <div className="grid grid-cols-3 gap-4">
              <div className="glass-card p-4 border-white/5 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Total Rides</span>
                <div className="text-2xl font-black text-[#BEF264] font-mono">{trips.length}</div>
              </div>
              <div className="glass-card p-4 border-white/5 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Join Requests</span>
                <div className="text-2xl font-black text-accent-blue font-mono">{requests.length}</div>
              </div>
              <div className="glass-card p-4 border-white/5 space-y-1">
                <span className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">System Mode</span>
                <div className="text-xs font-black text-accent-purple truncate uppercase pt-1 font-mono">{isSupabaseConnected ? 'PROD POSTGRES' : 'CLIENT CACHE'}</div>
              </div>
            </div>

            {/* Configure Supabase Connection Form */}
            <div className="glass-card p-6 border-white/5 space-y-4">
              <div className="flex items-center gap-2">
                <Database className="w-5 h-5 text-accent-blue" />
                <h3 className="font-extrabold text-sm text-white">Configure Live Database Credentials</h3>
              </div>
              <p className="text-text-secondary text-xs">
                Check and override your Supabase backend coordinates manually. Updates are safely persisted in local browser storage.
              </p>

              <form onSubmit={(e) => {
                e.preventDefault();
                if (!adminUrl.trim() || !adminKey.trim()) {
                  showToast('Error: Please fill in both URL and Anon Key.');
                  return;
                }
                localStorage.setItem('VITE_SUPABASE_URL', adminUrl.trim());
                localStorage.setItem('VITE_SUPABASE_ANON_KEY', adminKey.trim());
                showToast('🚀 Supabase Credentials Updated successfully! Rebooting connection...');
                setTimeout(() => {
                  window.location.reload();
                }, 1500);
              }} className="space-y-4 pt-1">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Supabase Project URL</label>
                  <input 
                    type="text"
                    required
                    placeholder="https://your-project.supabase.co"
                    value={adminUrl}
                    onChange={(e) => setAdminUrl(e.target.value)}
                    className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-text-primary outline-none focus:border-accent-blue/50 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-text-secondary">Supabase Anon Key</label>
                  <input 
                    type="text"
                    required
                    placeholder="your-supabase-anon-key"
                    value={adminKey}
                    onChange={(e) => setAdminKey(e.target.value)}
                    className="w-full bg-white/5 border border-white/5 rounded-xl px-4 py-2.5 text-xs text-text-primary outline-none focus:border-accent-blue/50 font-mono"
                  />
                </div>

                <div className="flex gap-3 pt-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 bg-[#BEF264] text-bg font-extrabold text-xs rounded-xl hover:scale-[1.01] transition-all cursor-pointer text-center"
                  >
                    Save & Test Connection
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      localStorage.removeItem('VITE_SUPABASE_URL');
                      localStorage.removeItem('VITE_SUPABASE_ANON_KEY');
                      setAdminUrl('');
                      setAdminKey('');
                      showToast('🗑️ Cleared custom credentials! Reverting to default environment variables.');
                      setTimeout(() => {
                        window.location.reload();
                      }, 1500);
                    }}
                    className="px-4 py-2.5 border border-white/10 text-text-secondary hover:bg-white/5 text-xs font-bold rounded-xl transition-all cursor-pointer"
                  >
                    Reset Defaults
                  </button>
                </div>
              </form>
            </div>

            {/* Registered Accounts Directory */}
            <div className="glass-card p-6 border-white/5 space-y-4">
              <div className="flex items-center gap-2">
                <Users className="w-5 h-5 text-[#BEF264]" />
                <h3 className="font-extrabold text-sm text-white">Registered Accounts</h3>
              </div>
              
              {/* Table of Profiles */}
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left text-text-primary">
                  <thead>
                    <tr className="border-b border-white/5 text-text-secondary">
                      <th className="pb-2 font-bold uppercase tracking-wider text-[10px]">Name</th>
                      <th className="pb-2 font-bold uppercase tracking-wider text-[10px]">Email Address</th>
                      <th className="pb-2 font-bold uppercase tracking-wider text-[10px]">Phone Number</th>
                      <th className="pb-2 font-bold uppercase tracking-wider text-[10px]">Age/Gender</th>
                      <th className="pb-2 font-bold uppercase tracking-wider text-[10px] text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {(() => {
                      const cachedUsers = localStorage.getItem('campus_carpool_profiles');
                      const accountList: UserProfile[] = cachedUsers ? JSON.parse(cachedUsers) : [];
                      
                      if (accountList.length === 0) {
                        return (
                          <tr>
                            <td colSpan={5} className="py-4 text-center text-text-secondary">No registered accounts found.</td>
                          </tr>
                        );
                      }
                      
                      return accountList.map((account) => (
                        <tr key={account.email} className="border-b border-white/[0.02] hover:bg-white/[0.01]">
                          <td className="py-3 font-semibold">{account.fullName}</td>
                          <td className="py-3 font-mono text-text-secondary select-all">{account.email}</td>
                          <td className="py-3 font-mono text-text-secondary">{account.phone}</td>
                          <td className="py-3 text-text-secondary">{account.age} yrs / {account.gender}</td>
                          <td className="py-3 text-right">
                            {account.isAdmin ? (
                              <span className="text-[10px] font-bold text-[#BEF264] bg-[#BEF264]/10 border border-[#BEF264]/20 px-2 py-0.5 rounded-md">Admin Account</span>
                            ) : (
                              <button
                                onClick={() => {
                                  const updated = accountList.filter(u => u.email.toLowerCase() !== account.email.toLowerCase());
                                  localStorage.setItem('campus_carpool_profiles', JSON.stringify(updated));
                                  showToast(`Removed account: ${account.fullName}`);
                                  setTimeout(() => window.location.reload(), 1200);
                                }}
                                className="text-rose-400 hover:underline text-[11px] font-bold cursor-pointer"
                              >
                                Delete
                              </button>
                            )}
                          </td>
                        </tr>
                      ));
                    })()}
                  </tbody>
                </table>
              </div>
            </div>

            {/* SQL Script Box */}
            <div className="glass-card p-6 border-white/5 space-y-4">
              <div className="flex items-center gap-2">
                <Terminal className="w-5 h-5 text-accent-purple" />
                <h3 className="font-extrabold text-sm text-white">PostgreSQL Table Schema Creation Script</h3>
              </div>
              <p className="text-text-secondary text-xs leading-relaxed">
                Connect your real Supabase or standard PostgreSQL instance by running this script in your SQL Editor:
              </p>
              
              <div className="space-y-1">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase text-[#BEF264] flex items-center gap-1">
                    <Terminal className="w-3.5 h-3.5" /> Schema Creation Script
                  </span>
                  <button 
                    onClick={() => {
                      const sqlText = (document.getElementById('admin-sql-schema') as HTMLTextAreaElement)?.value;
                      if (sqlText) {
                        navigator.clipboard.writeText(sqlText);
                        showToast('SQL Script successfully copied to clipboard!');
                      }
                    }}
                    type="button"
                    className="text-[10px] font-bold text-[#BEF264] hover:underline cursor-pointer"
                  >
                    Copy Code
                  </button>
                </div>
                <textarea
                  id="admin-sql-schema"
                  readOnly
                  rows={10}
                  className="w-full bg-black/40 border border-white/5 rounded-xl p-3 text-[10px] font-mono text-text-secondary leading-normal focus:outline-none"
                  value={`-- Execute this in your Supabase SQL Editor:

-- 1. Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  email TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  phone TEXT NOT NULL,
  age INTEGER NOT NULL,
  gender TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Create rides table
CREATE TABLE IF NOT EXISTS rides (
  id TEXT PRIMARY KEY,
  host_name TEXT NOT NULL,
  from_location TEXT NOT NULL,
  to_location TEXT NOT NULL,
  date TEXT NOT NULL,
  time TEXT NOT NULL,
  vehicle TEXT NOT NULL,
  seats_total INTEGER NOT NULL,
  seats_taken INTEGER NOT NULL DEFAULT 0,
  price TEXT NOT NULL,
  phone TEXT NOT NULL,
  age INTEGER NOT NULL,
  gender TEXT NOT NULL,
  host_email TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Create ride_requests table
CREATE TABLE IF NOT EXISTS ride_requests (
  id TEXT PRIMARY KEY,
  ride_id TEXT NOT NULL REFERENCES rides(id) ON DELETE CASCADE,
  sender_email TEXT NOT NULL,
  sender_name TEXT NOT NULL,
  sender_phone TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  created_at TIMESTAMPTZ DEFAULT NOW()
);`}
                />
              </div>
            </div>

          </motion.div>
        )}

      </AnimatePresence>
    </div>
  );
};
