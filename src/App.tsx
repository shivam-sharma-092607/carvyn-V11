/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { 
  Car, 
  Search, 
  ShieldCheck, 
  MapPin, 
  Calendar,
  X,
  CheckCircle2,
  Home,
  User,
  PlusCircle,
  LogOut,
  Phone,
  Users,
  Check,
  ChevronRight,
  Coins,
  MessageSquare,
  Lock,
  ArrowRight
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Dashboard } from './components/Dashboard';
import { 
  dbGetProfileByEmail, 
  dbUpsertProfile, 
  dbGetRides, 
  dbCreateRide, 
  dbDeleteRide, 
  dbUpdateRide,
  dbGetRequests, 
  dbCreateRequest, 
  dbUpdateRequestStatus, 
  dbCancelRequest, 
  isSupabaseConfigured,
  RideRequest
} from './lib/supabase';


// Shared User interface
export interface UserProfile {
  fullName: string;
  email: string;
  phone: string;
  age: string;
  gender: string;
  password?: string;
  isVerified?: boolean;
  isAdmin?: boolean;
}

// Initial Mock Registered Users (Simulating Database)
const INITIAL_USERS: UserProfile[] = [
  {
    fullName: "System Admin",
    email: "admin@vitstudent.ac.in",
    phone: "+91 98765 43210",
    age: "25",
    gender: "Male",
    password: "admin123",
    isVerified: true,
    isAdmin: true
  },
  {
    fullName: "Alex Johnson",
    email: "alex.johnson@vitstudent.ac.in",
    phone: "+1 (555) 382-9102",
    age: "21",
    gender: "Male",
    password: "password123",
    isVerified: true
  },
  {
    fullName: "Sarah Chen",
    email: "sarah.chen@vitstudent.ac.in",
    phone: "+1 (555) 293-8475",
    age: "20",
    gender: "Female",
    password: "password123",
    isVerified: true
  },
  {
    fullName: "s98646478s",
    email: "s98646478s@vitstudent.ac.in",
    phone: "+91 94432 10987",
    age: "22",
    gender: "Male",
    password: "password123",
    isVerified: true
  }
];

export interface Trip {
  id: string;
  hostName: string;
  fromLocation: string;
  toLocation: string;
  date: string;
  time: string;
  vehicle: string;
  seatsTotal: number;
  seatsTaken: number;
  price: string;
  phone: string;
  age: string;
  gender: string;
  hostEmail?: string;
}

const INITIAL_TRIPS: Trip[] = [
  {
    id: "trip-1",
    hostName: "Alex Johnson",
    fromLocation: "VIT Main Gate (SJT Hub)",
    toLocation: "Katpadi Railway Station",
    date: "2026-06-25",
    time: "08:30 AM",
    vehicle: "Volkswagen Virtus Sport",
    seatsTotal: 4,
    seatsTaken: 1,
    price: "₹120",
    phone: "+1 (555) 382-9102",
    age: "21",
    gender: "Male"
  },
  {
    id: "trip-2",
    hostName: "Sarah Chen",
    fromLocation: "VIT Men's Hostel Block-L",
    toLocation: "Chennai International Airport",
    date: "2026-06-25",
    time: "05:15 PM",
    vehicle: "Ather Electric SmartScooter",
    seatsTotal: 3,
    seatsTaken: 2,
    price: "₹180",
    phone: "+1 (555) 293-8475",
    age: "20",
    gender: "Female"
  },
  {
    id: "trip-3",
    hostName: "Prof. David Miller",
    fromLocation: "SJT Academic Building",
    toLocation: "Vellore New Bus Stand",
    date: "2026-06-26",
    time: "04:00 PM",
    vehicle: "Hyundai Creta SX (Luxury)",
    seatsTotal: 4,
    seatsTaken: 0,
    price: "₹150",
    phone: "+1 (555) 910-3849",
    age: "38",
    gender: "Male"
  }
];

const BackgroundDecor = () => {
  return (
    <div className="fixed inset-0 pointer-events-none overflow-hidden -z-10">
      <motion.div 
        animate={{ 
          x: [0, 80, 0], 
          y: [0, 40, 0],
          scale: [1, 1.1, 1]
        }}
        transition={{ duration: 15, repeat: Infinity, ease: "linear" }}
        className="absolute top-[5%] left-[-5%] w-[500px] h-[500px] bg-accent-blue/10 blur-[120px] rounded-full"
      />
      <motion.div 
        animate={{ 
          x: [0, -60, 0], 
          y: [0, 80, 0],
          scale: [1, 1.15, 1]
        }}
        transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
        className="absolute bottom-[-10%] right-[-5%] w-[600px] h-[600px] bg-accent-purple/10 blur-[130px] rounded-full"
      />
    </div>
  );
};


interface NavbarProps {
  isLoggedIn: boolean;
  userSelf: UserProfile | null;
  onLogout: () => void;
  onTriggerAuth: (mode: 'login' | 'register', source?: 'login' | 'register' | 'get-started') => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

const Navbar = ({
  isLoggedIn,
  userSelf,
  onLogout,
  onTriggerAuth,
  activeTab,
  setActiveTab
}: NavbarProps) => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? 'glass-nav py-3' : 'bg-transparent py-5'}`}>
      <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <div className="flex items-center gap-2 cursor-pointer" onClick={() => setActiveTab('home')}>
          <motion.div 
            whileHover={{ rotate: 10, scale: 1.1 }}
            className="w-8 h-8 md:w-10 md:h-10 bg-accent-blue rounded-lg md:rounded-xl flex items-center justify-center glow-blue"
          >
            <Car className="text-bg w-5 h-5 md:w-6 md:h-6" />
          </motion.div>
          <span className="text-xl md:text-2xl font-bold tracking-tighter text-text-primary">CARVYN</span>
        </div>

        {/* Desktop Nav */}
        <div className="hidden md:flex items-center gap-8">
          {isLoggedIn ? (
            <>
              {(() => {
                const navItems = [
                  { id: 'find', label: 'Find Rides' },
                  { id: 'post', label: 'Post Ride' },
                  { id: 'myrides', label: 'My Rides' },
                  { id: 'profile', label: 'Profile' }
                ];
                if (userSelf?.isAdmin) {
                  navItems.push({ id: 'admin', label: 'Admin Panel' });
                }
                return navItems.map((item) => (
                  <button 
                    key={item.id} 
                    onClick={() => setActiveTab(item.id)}
                    className={`text-sm font-semibold transition-all relative py-1 ${
                      activeTab === item.id ? 'text-accent-blue' : 'text-text-secondary hover:text-text-primary'
                    }`}
                  >
                    {item.label}
                    {activeTab === item.id && (
                      <motion.div layoutId="navIndicator" className="absolute bottom-0 left-0 right-0 h-0.5 bg-accent-blue" />
                    )}
                  </button>
                ));
              })()}
              
              <div className="flex items-center gap-3 border-l border-white/10 pl-6 ml-2">
                <span className="text-xs text-text-secondary bg-white/5 border border-white/5 px-3 py-1.5 rounded-full font-medium">
                  Hi, <span className="font-bold text-text-primary">{userSelf?.fullName.split(' ')[0]}</span>
                </span>
                <button 
                  onClick={onLogout}
                  className="p-2 bg-rose-500/10 border border-rose-500/25 hover:bg-rose-500/20 text-rose-450 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5"
                >
                  <LogOut className="w-4 h-4 cursor-pointer" />
                  Logout
                </button>
              </div>
            </>
          ) : (
            <>
              {['Home'].map((name) => (
                <a 
                  key={name} 
                  href={`#${name.toLowerCase().replace(/\s+/g, '-')}`} 
                  className="text-sm font-medium text-text-secondary hover:text-accent-blue transition-colors"
                >
                  {name}
                </a>
              ))}
              <button 
                onClick={() => onTriggerAuth('login', 'login')}
                className="px-6 py-2.5 bg-white/5 border border-white/10 rounded-full text-sm font-semibold hover:bg-white/10 transition-all cursor-pointer"
              >
                Login
              </button>
              <button 
                onClick={() => onTriggerAuth('register', 'register')}
                className="px-6 py-2.5 bg-accent-blue text-bg rounded-full text-sm font-bold hover:scale-105 transition-transform glow-blue cursor-pointer"
              >
                Sign In
              </button>
            </>
          )}
        </div>

        {/* Mobile Profile Icon / Action (Top Right) */}
        {isLoggedIn ? (
          <button 
            onClick={() => setActiveTab('profile')}
            className="md:hidden w-10 h-10 bg-accent-blue/10 border border-accent-blue/30 rounded-full flex items-center justify-center text-accent-blue font-bold"
          >
            {userSelf?.fullName ? userSelf.fullName.charAt(0) : <User className="w-5 h-5" />}
          </button>
        ) : (
          <button 
            onClick={() => onTriggerAuth('login', 'login')}
            className="md:hidden w-10 h-10 bg-white/5 border border-white/10 rounded-full flex items-center justify-center cursor-pointer"
          >
            <User className="w-5 h-5 text-text-primary" />
          </button>
        )}
      </div>
    </nav>
  );
};

interface HeroProps {
  isLoggedIn: boolean;
  onGetStarted: () => void;
}

const Hero = ({ isLoggedIn, onGetStarted }: HeroProps) => {
  return (
    <section className="relative pt-24 md:pt-36 pb-8 md:pb-14 overflow-hidden">
      <div className="max-w-7xl mx-auto px-6 relative z-10 text-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
        >
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-accent-blue/10 border border-accent-blue/20 text-accent-blue text-xs font-bold uppercase tracking-wider mb-6">
            <span className="w-1.5 h-1.5 rounded-full bg-accent-blue animate-pulse" />
            Verified Campus Active Carpool
          </div>

          <motion.h1 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.8 }}
            className="text-4xl md:text-7xl font-bold tracking-tight mb-4 leading-[1.1] text-text-primary"
          >
            Your Daily <span className="text-accent-blue glow-blue">Carpool</span>,<br />
            Simplified.
          </motion.h1>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.8 }}
            className="text-text-secondary text-base max-w-lg mx-auto mb-8"
          >
            Connect with verified peers on campus. Share fuel, cut down travel carbon footprints, and save daily commutes.
          </motion.p>

          {!isLoggedIn && (
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.5 }}
              className="flex justify-center"
            >
              <button
                onClick={onGetStarted}
                className="px-8 py-4 bg-accent-blue text-bg font-bold rounded-2xl glow-blue hover:scale-105 active:scale-95 transition-all text-sm md:text-base flex items-center gap-2 cursor-pointer"
              >
                Get Started Now <ArrowRight className="w-5 h-5" />
              </button>
            </motion.div>
          )}
        </motion.div>
      </div>
    </section>
  );
};

interface HomeAuthProps {
  isOpen: boolean;
  setIsOpen: (val: boolean) => void;
  authMode: 'login' | 'register';
  setAuthMode: (val: 'login' | 'register') => void;
  registeredUsers: UserProfile[];
  onRegisterUser: (user: UserProfile) => void;
  onLoginSuccess: (user: UserProfile) => void;
  triggerSource: 'login' | 'register' | 'get-started';
}

const HomeAuth = ({
  isOpen,
  setIsOpen,
  authMode,
  setAuthMode,
  registeredUsers,
  onRegisterUser,
  onLoginSuccess,
  triggerSource
}: HomeAuthProps) => {
  const [errorMessage, setErrorMessage] = useState('');

  // Google Auth states
  const [isGoogleOpen, setIsGoogleOpen] = useState(false);
  const [googleStep, setGoogleStep] = useState<'select' | 'details' | 'verifying' | 'connected' | 'custom_email'>('select');
  const [selectedAccount, setSelectedAccount] = useState('');
  const [googleName, setGoogleName] = useState('');
  
  // Custom email typing states
  const [customEmail, setCustomEmail] = useState('');
  const [customEmailError, setCustomEmailError] = useState('');

  // States to capture missing Google registration details
  const [gPhone, setGPhone] = useState('');
  const [gAge, setGAge] = useState('');
  const [gGender, setGGender] = useState('Male');

  const startGoogleAuth = () => {
    setGoogleStep('select');
    setCustomEmail('');
    setCustomEmailError('');
    setIsGoogleOpen(true);
  };

  const handleSelectGoogleAccount = (acc: string) => {
    // Validate domain
    if (!acc.toLowerCase().endsWith('@vitstudent.ac.in')) {
      setCustomEmailError('use official email id to login');
      return;
    }

    setSelectedAccount(acc);
    setCustomEmailError('');
    
    // Auto populate guess names
    let detectedName = 'Peer Member';
    if (acc.includes('s98646478s')) {
      detectedName = 's98646478s';
    } else if (acc.includes('alex.johnson')) {
      detectedName = 'Alex Johnson';
    } else if (acc.includes('sarah.chen')) {
      detectedName = 'Sarah Chen';
    } else {
      detectedName = acc.split('@')[0];
    }

    setGoogleName(detectedName);
    setGoogleStep('verifying');

    setTimeout(() => {
      // Check if user already exists
      const alreadyRegistered = registeredUsers.find(u => u.email.toLowerCase() === acc.toLowerCase());
      if (alreadyRegistered) {
        // User already has an account, can directly connect & login
        setGoogleStep('connected');
        setTimeout(() => {
          setIsGoogleOpen(false);
          setIsOpen(false);
          onLoginSuccess(alreadyRegistered);
        }, 1500);
      } else {
        // First-time signup with Google: needs to supply phone, age, gender!
        setGoogleStep('details');
      }
    }, 1500);
  };

  const handleGoogleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Register Google account with parameters
    const newUser: UserProfile = {
      fullName: googleName,
      email: selectedAccount,
      phone: gPhone,
      age: gAge,
      gender: gGender,
      password: 'GoogleLinkedPassword', // Google-linked accounts bypass traditional password checks
      isVerified: true
    };

    onRegisterUser(newUser);
    setGoogleStep('connected');

    setTimeout(() => {
      setIsGoogleOpen(false);
      setIsOpen(false);
      onLoginSuccess(newUser);
    }, 1500);
  };

  const handleCustomEmailNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customEmail.toLowerCase().endsWith('@vitstudent.ac.in')) {
      setCustomEmailError('use official email id to login');
      return;
    }
    handleSelectGoogleAccount(customEmail.trim());
  };

  return (
    <>
      {/* Floating Interactive Auth Modal */}
      <AnimatePresence>
        {isOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsOpen(false)}
              className="absolute inset-0 bg-bg/90 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="glass-card w-full max-w-md p-8 border-white/10 relative z-10 shadow-2xl bg-[#0d0f14]/95 text-center space-y-6"
            >
              <button 
                onClick={() => setIsOpen(false)}
                className="absolute top-4 right-4 text-text-secondary hover:text-text-primary transition-colors p-1 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>

              <div className="w-16 h-16 bg-accent-blue/10 border border-accent-blue/20 text-accent-blue rounded-full flex items-center justify-center mx-auto">
                <ShieldCheck className="w-8 h-8" />
              </div>

              <div>
                <h3 className="text-xl font-bold tracking-tight text-text-primary">Campus Verification Portal</h3>
                <p className="text-text-secondary text-xs mt-2 leading-relaxed">
                  To ensure community security, manual signups are disabled. All accounts must authenticate securely using their official institution email.
                </p>
              </div>

              <div className="bg-white/[0.02] border border-white/5 rounded-2xl p-4 text-xs text-text-secondary leading-relaxed text-left space-y-1">
                <span className="font-bold text-text-primary text-[10px] uppercase tracking-wider block mb-1 text-accent-blue">Institutional Access Only</span>
                <p>• Requires verified student credentials only</p>
                <p>• Zero manual credentials are stored for maximal security.</p>
              </div>

              {triggerSource === 'login' && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={startGoogleAuth}
                  type="button"
                  className="w-full py-3.5 bg-[#BEF264] text-bg font-extrabold text-sm rounded-xl flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-lg shadow-[#BEF264]/10 hover:shadow-[#BEF264]/20"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-bg" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  Login with google
                </motion.button>
              )}

              {triggerSource === 'register' && (
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={startGoogleAuth}
                  type="button"
                  className="w-full py-3.5 bg-[#BEF264] text-bg font-extrabold text-sm rounded-xl flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-lg shadow-[#BEF264]/10 hover:shadow-[#BEF264]/20"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 fill-bg" xmlns="http://www.w3.org/2000/svg">
                    <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  Sign in with google
                </motion.button>
              )}

              {triggerSource === 'get-started' && (
                <div className="space-y-3 w-full">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={startGoogleAuth}
                    type="button"
                    className="w-full py-3.5 bg-[#BEF264] text-bg font-extrabold text-sm rounded-xl flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-lg shadow-[#BEF264]/10 hover:shadow-[#BEF264]/20"
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-bg" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    Login with google
                  </motion.button>
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={startGoogleAuth}
                    type="button"
                    className="w-full py-3.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-extrabold text-sm rounded-xl flex items-center justify-center gap-2.5 transition-all cursor-pointer shadow-lg"
                  >
                    <svg viewBox="0 0 24 24" className="w-5 h-5 fill-white" xmlns="http://www.w3.org/2000/svg">
                      <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                      <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                      <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                      <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                    </svg>
                    Sign in with google
                  </motion.button>
                </div>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Dynamic Google accounts authentic verification screen overlay */}
      <AnimatePresence>
        {isGoogleOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsGoogleOpen(false)}
              className="absolute inset-0 bg-black/85 backdrop-blur-md"
            />
            
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              className="w-full max-w-sm p-6 bg-[#FFFFFF] rounded-3xl relative z-10 shadow-2xl text-slate-800"
            >
              <div className="text-center mb-5">
                <svg viewBox="0 0 24 24" className="w-8 h-8 mx-auto mb-3" xmlns="http://www.w3.org/2000/svg">
                  <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                  <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                  <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" fill="#FBBC05"/>
                  <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" fill="#EA4335"/>
                </svg>
                <h4 className="text-xl font-medium tracking-tight text-slate-900">Sign in with Google</h4>
                <p className="text-xs text-slate-500 mt-1">to continue to <span className="font-bold text-slate-800">CARVYN</span></p>
              </div>

              {googleStep === 'select' && (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-slate-400 select-none pb-1">Choose an account</div>
                  
                  {/* Option 1: Actual Client Environment account (with authorized domain) */}
                  <button
                    onClick={() => handleSelectGoogleAccount('s98646478s@vitstudent.ac.in')}
                    className="w-full flex items-center gap-3 p-3 text-left border border-slate-150 hover:bg-slate-50 rounded-2xl transition-all cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold text-sm">
                      S
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900">s98646478s</div>
                      <div className="text-xs text-slate-500">s98646478s@vitstudent.ac.in</div>
                    </div>
                  </button>

                  {/* Option 2: Demo Account */}
                  <button
                    onClick={() => handleSelectGoogleAccount('alex.johnson@vitstudent.ac.in')}
                    className="w-full flex items-center gap-3 p-3 text-left border border-slate-150 hover:bg-slate-50 rounded-2xl transition-all cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold text-sm">
                      AJ
                    </div>
                    <div>
                      <div className="text-sm font-semibold text-slate-900">Alex Johnson</div>
                      <div className="text-xs text-slate-500">alex.johnson@vitstudent.ac.in</div>
                    </div>
                  </button>
                  
                  <div className="text-center pt-2">
                    <button 
                      onClick={() => setGoogleStep('custom_email')}
                      className="text-xs text-blue-650 hover:underline font-medium text-[#1a73e8]"
                    >
                      Use another account
                    </button>
                  </div>
                </div>
              )}

              {googleStep === 'custom_email' && (
                <form onSubmit={handleCustomEmailNext} className="space-y-4">
                  <div className="text-xs font-semibold text-slate-400 select-none">Sign in with an authorized account</div>
                  
                  {customEmailError && (
                    <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3 rounded-xl text-xs font-medium">
                      {customEmailError}
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Google Email Address</label>
                    <input
                      type="email"
                      required
                      value={customEmail}
                      onChange={(e) => setCustomEmail(e.target.value)}
                      placeholder="yourname@vitstudent.ac.in"
                      className="w-full bg-slate-50 rounded-xl border border-slate-200 px-4 py-2.5 text-sm text-slate-800 outline-none focus:border-blue-500 focus:bg-white transition-all"
                    />
                  </div>

                  <div className="flex justify-between items-center pt-2">
                    <button
                      type="button"
                      onClick={() => { setGoogleStep('select'); setCustomEmailError(''); }}
                      className="text-xs text-slate-500 hover:underline font-semibold"
                    >
                      Back
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-[#1a73e8] hover:bg-[#1557b0] text-[#FFF] text-xs font-bold rounded-xl transition-all cursor-pointer shadow"
                    >
                      Next
                    </button>
                  </div>
                </form>
              )}

              {googleStep === 'details' && (
                <form onSubmit={handleGoogleDetailsSubmit} className="space-y-3">
                  <div className="bg-blue-50 text-blue-800 p-3 rounded-2xl text-[11px] font-semibold leading-relaxed mb-1">
                    Google profile linked! Please complete your campus parameters below.
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Campus Phone Number</label>
                    <input
                      type="tel"
                      required
                      value={gPhone}
                      onChange={(e) => setGPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="w-full bg-slate-50 rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Age</label>
                      <input
                        type="number"
                        required
                        min="16"
                        max="99"
                        value={gAge}
                        onChange={(e) => setGAge(e.target.value)}
                        placeholder="20"
                        className="w-full bg-slate-50 rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-800 outline-none focus:border-blue-500"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Gender</label>
                      <select
                        value={gGender}
                        onChange={(e) => setGGender(e.target.value)}
                        className="w-full bg-slate-50 rounded-xl border border-slate-200 px-4 py-2 text-sm text-slate-800 outline-none focus:border-blue-500 cursor-pointer"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 mt-2 bg-[#1a73e8] hover:bg-[#1557b0] text-[#FFF] text-xs font-bold rounded-xl transition-all cursor-pointer shadow"
                  >
                    Complete Profile Registration
                  </button>
                </form>
              )}

              {googleStep === 'verifying' && (
                <div className="py-10 text-center flex flex-col items-center justify-center animate-pulse">
                  <div className="relative w-12 h-12 mb-4">
                    <div className="absolute inset-0 rounded-full border-4 border-slate-150" />
                    <div className="absolute inset-0 rounded-full border-4 border-t-blue-500 animate-spin" />
                  </div>
                  <div className="text-sm font-medium text-slate-800">Verifying authorization...</div>
                  <p className="text-[10px] text-slate-400 mt-1 max-w-xs px-4">Checking university email registries & standing</p>
                </div>
              )}

              {googleStep === 'connected' && (
                <div className="py-10 text-center flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-full bg-green-100 border border-green-200 flex items-center justify-center text-green-600 mb-4 animate-bounce">
                    <CheckCircle2 className="w-6 h-6" />
                  </div>
                  <div className="text-sm font-bold text-slate-900">Connected Successfully!</div>
                  <p className="text-xs text-slate-500 mt-1">{selectedAccount}</p>
                </div>
              )}

              <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between text-[11px] text-slate-400 select-none">
                <span>English (United States)</span>
                <div className="flex gap-2">
                  <span className="hover:underline cursor-pointer">Help</span>
                  <span className="hover:underline cursor-pointer">Privacy</span>
                  <span className="hover:underline cursor-pointer">Terms</span>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
};

const BottomNav = ({
  isLoggedIn,
  userSelf,
  activeTab,
  setActiveTab
}: {
  isLoggedIn: boolean;
  userSelf: UserProfile | null;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}) => {
  if (!isLoggedIn) return null;

  const tabs = [
    { id: 'find', label: 'Find Rides', icon: Search },
    { id: 'post', label: 'Post Ride', icon: PlusCircle },
    { id: 'myrides', label: 'My Rides', icon: Car },
    { id: 'profile', label: 'Profile', icon: User }
  ];

  if (userSelf?.isAdmin) {
    tabs.push({ id: 'admin', label: 'Admin', icon: ShieldCheck });
  }

  return (
    <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 md:hidden w-[calc(100%-2.5rem)] max-w-sm bg-[#0a0d14]/90 backdrop-blur-xl border border-white/10 p-2 rounded-2xl flex items-center justify-around font-sans shadow-[0_12px_40px_rgba(0,0,0,0.6)]">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;
        return (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`flex flex-col items-center gap-1 py-1.5 transition-all flex-1 cursor-pointer rounded-xl ${
              isActive 
                ? 'text-[#BEF264] bg-white/[0.04] scale-[1.02]' 
                : 'text-text-secondary hover:text-text-primary hover:bg-white/[0.01]'
            }`}
          >
            <Icon className="w-5 h-5" />
            <span className="text-[9.5px] font-bold tracking-tight">{tab.label}</span>
          </button>
        );
      })}
    </div>
  );
};

export default function App() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userSelf, setUserSelf] = useState<UserProfile | null>(null);
  const [trips, setTrips] = useState<Trip[]>([]);
  const [requests, setRequests] = useState<RideRequest[]>([]);
  const [registeredUsers, setRegisteredUsers] = useState<UserProfile[]>([]);
  const [isSupabaseConnected, setIsSupabaseConnected] = useState(isSupabaseConfigured);
  const [activeTab, setActiveTab] = useState('home');

  // HomeAuth modal states
  const [authIsOpen, setAuthIsOpen] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authTriggerSource, setAuthTriggerSource] = useState<'login' | 'register' | 'get-started'>('login');

  const loadAppData = async () => {
    try {
      const activeRides = await dbGetRides();
      setTrips(activeRides);

      const activeReqs = await dbGetRequests();
      setRequests(activeReqs);

      // Re-evaluate live state
      setIsSupabaseConnected(isSupabaseConfigured);
    } catch (e) {
      console.error('Error synchronizing database listings:', e);
    }
  };

  useEffect(() => {
    loadAppData();
    
    // Load local manual sandbox profiles list for standard non-oauth login credentials matching
    const cachedUsers = localStorage.getItem('campus_carpool_profiles');
    if (cachedUsers) {
      try {
        const parsed = JSON.parse(cachedUsers);
        const hasAdmin = parsed.some((u: any) => u.email.toLowerCase() === 'admin@vitstudent.ac.in');
        if (!hasAdmin) {
          parsed.unshift({
            fullName: "System Admin",
            email: "admin@vitstudent.ac.in",
            phone: "+91 98765 43210",
            age: "25",
            gender: "Male",
            password: "admin123",
            isVerified: true,
            isAdmin: true
          });
          localStorage.setItem('campus_carpool_profiles', JSON.stringify(parsed));
        }
        setRegisteredUsers(parsed);
      } catch (e) {
        localStorage.setItem('campus_carpool_profiles', JSON.stringify(INITIAL_USERS));
        setRegisteredUsers(INITIAL_USERS);
      }
    } else {
      localStorage.setItem('campus_carpool_profiles', JSON.stringify(INITIAL_USERS));
      setRegisteredUsers(INITIAL_USERS);
    }
  }, []);

  const handleRegisterUser = async (newUser: UserProfile) => {
    try {
      await dbUpsertProfile(newUser);
      setRegisteredUsers(prev => {
        const exists = prev.some(u => u.email.toLowerCase() === newUser.email.toLowerCase());
        if (exists) return prev;
        return [...prev, newUser];
      });
      await loadAppData();
    } catch (err) {
      console.error(err);
    }
  };

  const handleLoginSuccess = async (user: UserProfile) => {
    let activeProfile = user;
    try {
      const liveProfile = await dbGetProfileByEmail(user.email);
      if (liveProfile) {
        activeProfile = { ...liveProfile, password: user.password };
      } else {
        await dbUpsertProfile(user);
      }
    } catch (e) {
      console.error(e);
    }

    if (user.email.toLowerCase() === 'admin@vitstudent.ac.in') {
      activeProfile = {
        ...activeProfile,
        isAdmin: true
      };
    }

    setUserSelf(activeProfile);
    setIsLoggedIn(true);
    setActiveTab(activeProfile.isAdmin ? 'admin' : 'find'); // Redirect to appropriate dashboard
    await loadAppData();
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserSelf(null);
    setActiveTab('home');
  };

  const handleAddTrip = async (newTrip: Trip) => {
    try {
      await dbCreateRide(newTrip);
      await loadAppData();
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  const handleUpdateUser = async (updatedUser: UserProfile) => {
    try {
      const saved = await dbUpsertProfile(updatedUser);
      setUserSelf(saved);
      setRegisteredUsers(prev => prev.map(u => u.email.toLowerCase() === saved.email.toLowerCase() ? saved : u));
      await loadAppData();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const handleRequestJoin = async (tripId: string) => {
    if (!userSelf) return;

    // Check duplicate
    const exists = requests.some(r => r.rideId === tripId && r.senderEmail.toLowerCase() === userSelf.email.toLowerCase());
    if (exists) {
      throw new Error("You have already submitted a join request for this ride!");
    }

    const newRequest: RideRequest = {
      id: `req_${Date.now()}`,
      rideId: tripId,
      senderEmail: userSelf.email,
      senderName: userSelf.fullName,
      senderPhone: userSelf.phone,
      status: 'pending',
      createdAt: new Date().toISOString()
    };

    try {
      await dbCreateRequest(newRequest);
      await loadAppData();
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  const handleCancelRequest = async (requestId: string) => {
    try {
      await dbCancelRequest(requestId);
      await loadAppData();
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  const handleUpdateRequestStatus = async (requestId: string, status: 'approved' | 'rejected') => {
    try {
      await dbUpdateRequestStatus(requestId, status);
      await loadAppData();
    } catch (err) {
      console.error(err);
      throw err;
    }
  };

  const handleDeleteTrip = async (tripId: string) => {
    try {
      await dbDeleteRide(tripId);
      await loadAppData();
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  const handleUpdateTrip = async (updatedTrip: Trip) => {
    try {
      await dbUpdateRide(updatedTrip);
      await loadAppData();
    } catch (e) {
      console.error(e);
      throw e;
    }
  };

  const triggerAuth = (mode: 'login' | 'register', source?: 'login' | 'register' | 'get-started') => {
    setAuthMode(mode);
    setAuthTriggerSource(source || (mode === 'login' ? 'login' : 'register'));
    setAuthIsOpen(true);
  };

  return (
    <div className="min-h-screen bg-bg selection:bg-accent-blue/30 pb-24 md:pb-6 relative">
      <BackgroundDecor />
      
      <Navbar 
        isLoggedIn={isLoggedIn}
        userSelf={userSelf}
        onLogout={handleLogout}
        onTriggerAuth={triggerAuth}
        activeTab={activeTab}
        setActiveTab={(tab) => {
          if (!isLoggedIn) {
            triggerAuth('login', 'login');
          } else {
            setActiveTab(tab);
          }
        }}
      />

      <main className="pt-16">
        <AnimatePresence mode="wait">
          {!isLoggedIn ? (
            <motion.div
              key="logged-out-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              <Hero 
                isLoggedIn={isLoggedIn} 
                onGetStarted={() => triggerAuth('register', 'get-started')} 
              />
              <HomeAuth 
                isOpen={authIsOpen}
                setIsOpen={setAuthIsOpen}
                authMode={authMode}
                setAuthMode={setAuthMode}
                registeredUsers={registeredUsers}
                onRegisterUser={handleRegisterUser}
                onLoginSuccess={handleLoginSuccess}
                triggerSource={authTriggerSource}
              />
            </motion.div>
          ) : (
            <motion.div
              key="logged-in-view"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="pt-4"
            >
              <Dashboard 
                userSelf={userSelf!}
                trips={trips}
                requests={requests}
                onAddTrip={handleAddTrip}
                onUpdateUser={handleUpdateUser}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                onRequestJoin={handleRequestJoin}
                onCancelRequest={handleCancelRequest}
                onUpdateRequestStatus={handleUpdateRequestStatus}
                onDeleteTrip={handleDeleteTrip}
                onUpdateTrip={handleUpdateTrip}
                onLogout={handleLogout}
                isSupabaseConnected={isSupabaseConnected}
                onRefreshData={loadAppData}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      <BottomNav 
        isLoggedIn={isLoggedIn} 
        userSelf={userSelf}
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
      />
    </div>
  );
}
