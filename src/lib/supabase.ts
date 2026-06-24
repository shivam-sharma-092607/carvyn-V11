import { createClient } from '@supabase/supabase-js';
import { UserProfile, Trip } from '../App';

// Define the schema for database requests
export interface RideRequest {
  id: string;
  rideId: string;
  senderEmail: string;
  senderName: string;
  senderPhone: string;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
  // Included fields for convenience when displaying
  tripDetails?: Trip;
}

// Check environment variables or local storage overrides safely
export const getSupabaseConfig = () => {
  let activeUrl = (import.meta as any).env?.VITE_SUPABASE_URL || '';
  let activeKey = (import.meta as any).env?.VITE_SUPABASE_ANON_KEY || '';

  // Retrieve overrides from localStorage if present
  const localUrl = localStorage.getItem('VITE_SUPABASE_URL');
  const localKey = localStorage.getItem('VITE_SUPABASE_ANON_KEY');

  if (localUrl && localUrl.trim() !== '') {
    activeUrl = localUrl;
  }
  if (localKey && localKey.trim() !== '') {
    activeKey = localKey;
  }

  const isValidHttpUrl = (str: any): boolean => {
    if (typeof str !== 'string' || !str) return false;
    try {
      const parsed = new URL(str);
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch (_) {
      return false;
    }
  };

  const isConfigured = Boolean(
    activeUrl && 
    activeKey && 
    activeUrl.trim() !== '' && 
    activeKey.trim() !== '' && 
    !activeUrl.includes('YOUR_') &&
    isValidHttpUrl(activeUrl)
  );

  return { url: activeUrl, anonKey: activeKey, isConfigured };
};

const activeConfig = getSupabaseConfig();
export const isSupabaseConfigured = activeConfig.isConfigured;

// Log fallback status
if (!isSupabaseConfigured) {
  console.log('Supabase env vars are not configured or invalid. Falling back to robust LocalStorage persistence.');
}

export const supabase = (() => {
  if (!activeConfig.isConfigured) return null;
  try {
    return createClient(activeConfig.url, activeConfig.anonKey);
  } catch (error) {
    console.error('Error creating Supabase client:', error);
    return null;
  }
})();

// --- INITIAL STATE FALLBACKS ---
const INITIAL_PROFILES_KEY = 'campus_carpool_profiles';
const INITIAL_RIDES_KEY = 'campus_carpool_rides';
const INITIAL_REQUESTS_KEY = 'campus_carpool_requests';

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
    seatsTaken: 2,
    price: "₹120",
    phone: "+91 98453 82102",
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
    seatsTaken: 1,
    price: "₹180",
    phone: "+91 88762 93845",
    age: "20",
    gender: "Female"
  },
  {
    id: "trip-3",
    hostName: "David Miller",
    fromLocation: "SJT Academic Building",
    toLocation: "Vellore New Bus Stand",
    date: "2026-06-26",
    time: "04:00 PM",
    vehicle: "Hyundai Creta SX (Luxury)",
    seatsTotal: 4,
    seatsTaken: 0,
    price: "₹150",
    phone: "+91 75641 03849",
    age: "22",
    gender: "Male"
  }
];

const INITIAL_REQUESTS: RideRequest[] = [
  {
    id: "req-1",
    rideId: "trip-1",
    senderEmail: "shrinithish@vitstudent.ac.in",
    senderName: "Shrinithish B",
    senderPhone: "+91 90807 14234",
    status: "approved",
    createdAt: new Date().toISOString()
  },
  {
    id: "req-2",
    rideId: "trip-1",
    senderEmail: "sarah.chen@vitstudent.ac.in",
    senderName: "Sarah Chen",
    senderPhone: "+91 88762 93845",
    status: "approved",
    createdAt: new Date().toISOString()
  },
  {
    id: "req-3",
    rideId: "trip-2",
    senderEmail: "alex.johnson@vitstudent.ac.in",
    senderName: "Alex Johnson",
    senderPhone: "+91 98453 82102",
    status: "pending",
    createdAt: new Date().toISOString()
  }
];

// Seed initial localStorage items if not set
if (typeof window !== 'undefined') {
  if (!localStorage.getItem(INITIAL_RIDES_KEY)) {
    localStorage.setItem(INITIAL_RIDES_KEY, JSON.stringify(INITIAL_TRIPS));
  }
  if (!localStorage.getItem(INITIAL_REQUESTS_KEY)) {
    localStorage.setItem(INITIAL_REQUESTS_KEY, JSON.stringify(INITIAL_REQUESTS));
  }
}

// --- PROFILE SERVICE METHODS ---
export async function dbGetProfileByEmail(email: string): Promise<UserProfile | null> {
  const normalizedEmail = email.toLowerCase().trim();
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('email', normalizedEmail)
        .single();
      if (error && error.code !== 'PGRST116') {
        console.error('Error fetching profile from Supabase:', error);
      }
      if (data) {
        return {
          fullName: data.full_name,
          email: data.email,
          phone: data.phone,
          age: String(data.age),
          gender: data.gender
        };
      }
    } catch (e) {
      console.error('Supabase query failed:', e);
    }
  }

  // Fallback
  const profilesRaw = localStorage.getItem(INITIAL_PROFILES_KEY);
  const profiles: UserProfile[] = profilesRaw ? JSON.parse(profilesRaw) : [];
  const found = profiles.find(p => p.email.toLowerCase() === normalizedEmail);
  return found || null;
}

export async function dbUpsertProfile(profile: UserProfile): Promise<UserProfile> {
  const normalizedEmail = profile.email.toLowerCase().trim();
  const cleanProfile = {
    ...profile,
    email: normalizedEmail
  };

  if (supabase) {
    try {
      const { error } = await supabase
        .from('profiles')
        .upsert({
          email: normalizedEmail,
          full_name: cleanProfile.fullName,
          phone: cleanProfile.phone,
          age: parseInt(cleanProfile.age, 10) || 20, // Strict integer parsing
          gender: cleanProfile.gender,
          updated_at: new Date().toISOString()
        });
      if (!error) {
        return cleanProfile;
      }
      console.error('Error upserting profile in Supabase:', error);
    } catch (e) {
      console.error('Supabase upsert failed, reverting to LocalStorage:', e);
    }
  }

  // Fallback
  const profilesRaw = localStorage.getItem(INITIAL_PROFILES_KEY);
  let profiles: UserProfile[] = profilesRaw ? JSON.parse(profilesRaw) : [];
  profiles = profiles.filter(p => p.email.toLowerCase() !== normalizedEmail);
  profiles.push(cleanProfile);
  localStorage.setItem(INITIAL_PROFILES_KEY, JSON.stringify(profiles));
  return cleanProfile;
}

// --- RIDES SERVICE METHODS ---
export async function dbGetRides(): Promise<Trip[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('rides')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) {
        console.error('Error fetching rides from Supabase:', error);
      } else if (data) {
        return data.map(item => ({
          id: item.id,
          hostName: item.host_name,
          fromLocation: item.from_location,
          toLocation: item.to_location,
          date: item.date,
          time: item.time,
          vehicle: item.vehicle,
          seatsTotal: item.seats_total,
          seatsTaken: item.seats_taken,
          price: item.price || '0',
          phone: item.phone,
          age: String(item.age),
          gender: item.gender,
          hostEmail: item.host_email
        }));
      }
    } catch (e) {
      console.error('Supabase getRides failed, loading from LocalStorage:', e);
    }
  }

  // Fallback
  const ridesRaw = localStorage.getItem(INITIAL_RIDES_KEY) || '[]';
  return JSON.parse(ridesRaw);
}

export async function dbCreateRide(trip: Trip): Promise<Trip> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('rides')
        .insert({
          id: trip.id, // Explicitly pass the ID since the column is TEXT
          host_name: trip.hostName,
          from_location: trip.fromLocation,
          to_location: trip.toLocation,
          date: trip.date,
          time: trip.time,
          vehicle: trip.vehicle,
          seats_total: trip.seatsTotal,
          seats_taken: trip.seatsTaken,
          price: trip.price,
          phone: trip.phone,
          age: parseInt(trip.age, 10) || 20, // Strict integer parsing
          gender: trip.gender,
          host_email: trip.hostEmail || ''
        })
        .select() 
        .single();
        
      if (!error && data) {
        return trip;
      }
      console.error('Error inserting ride into Supabase:', error);
    } catch (e) {
      console.error('Supabase createRide failed, using LocalStorage:', e);
    }
  }

  // Fallback
  const rides = await dbGetRides();
  const updated = [trip, ...rides];
  localStorage.setItem(INITIAL_RIDES_KEY, JSON.stringify(updated));
  return trip;
}

export async function dbUpdateRide(trip: Trip): Promise<Trip> {
  if (supabase) {
    try {
      const { error } = await supabase
        .from('rides')
        .update({
          host_name: trip.hostName,
          from_location: trip.fromLocation,
          to_location: trip.toLocation,
          date: trip.date,
          time: trip.time,
          vehicle: trip.vehicle,
          seats_total: trip.seatsTotal,
          seats_taken: trip.seatsTaken,
          price: trip.price,
          phone: trip.phone,
          age: parseInt(trip.age, 10) || 20,
          gender: trip.gender,
          host_email: trip.hostEmail || ''
        })
        .eq('id', trip.id);
      if (!error) {
        return trip;
      }
      console.error('Error updating ride in Supabase:', error);
    } catch (e) {
      console.error('Supabase updateRide failed, using LocalStorage:', e);
    }
  }

  // Fallback
  const rides = await dbGetRides();
  const index = rides.findIndex(r => r.id === trip.id);
  if (index !== -1) {
    rides[index] = trip;
    localStorage.setItem(INITIAL_RIDES_KEY, JSON.stringify(rides));
  }
  return trip;
}

export async function dbDeleteRide(rideId: string): Promise<boolean> {
  if (supabase) {
    try {
      const { error } = await supabase
        .from('rides')
        .delete()
        .eq('id', rideId);
      if (!error) {
        return true;
      }
      console.error('Error deleting ride in Supabase:', error);
    } catch (e) {
      console.error('Supabase deleteRide failed, using LocalStorage:', e);
    }
  }

  // Fallback
  const rides = await dbGetRides();
  const filtered = rides.filter(r => r.id !== rideId);
  localStorage.setItem(INITIAL_RIDES_KEY, JSON.stringify(filtered));

  // Also clean up requests associated with this ride
  const requests = await dbGetRequests();
  const cleanRequests = requests.filter(req => req.rideId !== rideId);
  localStorage.setItem(INITIAL_REQUESTS_KEY, JSON.stringify(cleanRequests));

  return true;
}

// --- RIDE REQUEST SERVICE METHODS ---
export async function dbGetRequests(): Promise<RideRequest[]> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('ride_requests')
        .select('*')
        .order('created_at', { ascending: false });
      if (error) {
        console.error('Error fetching requests from Supabase:', error);
      } else if (data) {
        return data.map(item => ({
          id: item.id,
          rideId: item.ride_id,
          senderEmail: item.sender_email,
          senderName: item.sender_name,
          senderPhone: item.sender_phone,
          status: item.status,
          createdAt: item.created_at
        }));
      }
    } catch (e) {
      console.error('Supabase getRequests failed, using LocalStorage:', e);
    }
  }

  // Fallback
  const requestsRaw = localStorage.getItem(INITIAL_REQUESTS_KEY) || '[]';
  return JSON.parse(requestsRaw);
}

export async function dbCreateRequest(request: RideRequest): Promise<RideRequest> {
  if (supabase) {
    try {
      const { data, error } = await supabase
        .from('ride_requests')
        .insert({
          id: request.id, // Explicitly pass the ID
          ride_id: request.rideId,
          sender_email: request.senderEmail,
          sender_name: request.senderName,
          sender_phone: request.senderPhone,
          status: request.status,
          created_at: request.createdAt // Explicitly pass the creation date
        })
        .select() 
        .single();
        
      if (!error && data) {
        return request;
      }
      console.error('Error inserting request in Supabase:', error);
    } catch (e) {
      console.error('Supabase createRequest failed, using LocalStorage:', e);
    }
  }

  // Fallback
  const requests = await dbGetRequests();
  const updated = [request, ...requests];
  localStorage.setItem(INITIAL_REQUESTS_KEY, JSON.stringify(updated));
  return request;
}

export async function dbUpdateRequestStatus(
  requestId: string, 
  newStatus: 'pending' | 'approved' | 'rejected'
): Promise<boolean> {
  if (supabase) {
    try {
      const { error } = await supabase
        .from('ride_requests')
        .update({ status: newStatus })
        .eq('id', requestId);
        
      if (!error) {
        if (newStatus === 'approved') {
          const reqs = await dbGetRequests();
          const targetReq = reqs.find(r => r.id === requestId);
          if (targetReq) {
            const rides = await dbGetRides();
            const matchingRide = rides.find(rd => rd.id === targetReq.rideId);
            if (matchingRide) {
              await supabase
                .from('rides')
                .update({ seats_taken: Math.min(matchingRide.seatsTotal, matchingRide.seatsTaken + 1) })
                .eq('id', targetReq.rideId);
            }
          }
        }
        return true;
      }
      console.error('Error updating status in Supabase:', error);
    } catch (e) {
      console.error('Supabase updateRequestStatus failed, using LocalStorage:', e);
    }
  }

  // Fallback LocalStorage update
  const reqs = JSON.parse(localStorage.getItem(INITIAL_REQUESTS_KEY) || '[]') as RideRequest[];
  const reqIndex = reqs.findIndex(r => r.id === requestId);
  if (reqIndex !== -1) {
    const prevStatus = reqs[reqIndex].status;
    reqs[reqIndex].status = newStatus;
    localStorage.setItem(INITIAL_REQUESTS_KEY, JSON.stringify(reqs));

    const targetRideId = reqs[reqIndex].rideId;
    const rides = JSON.parse(localStorage.getItem(INITIAL_RIDES_KEY) || '[]') as Trip[];
    const rideIndex = rides.findIndex(rd => rd.id === targetRideId);
    
    if (rideIndex !== -1) {
      if (newStatus === 'approved' && prevStatus !== 'approved') {
        rides[rideIndex].seatsTaken = Math.min(rides[rideIndex].seatsTotal, rides[rideIndex].seatsTaken + 1);
      } else if (newStatus !== 'approved' && prevStatus === 'approved') {
        rides[rideIndex].seatsTaken = Math.max(0, rides[rideIndex].seatsTaken - 1);
      }
      localStorage.setItem(INITIAL_RIDES_KEY, JSON.stringify(rides));
    }
    return true;
  }
  return false;
}

export async function dbCancelRequest(requestId: string): Promise<boolean> {
  if (supabase) {
    try {
      const reqs = await dbGetRequests();
      const targetReq = reqs.find(r => r.id === requestId);
      
      const { error } = await supabase
        .from('ride_requests')
        .delete()
        .eq('id', requestId);
        
      if (!error) {
        if (targetReq && targetReq.status === 'approved') {
          const rides = await dbGetRides();
          const matchingRide = rides.find(rd => rd.id === targetReq.rideId);
          if (matchingRide) {
            await supabase
              .from('rides')
              .update({ seats_taken: Math.max(0, matchingRide.seatsTaken - 1) })
              .eq('id', targetReq.rideId);
          }
        }
        return true;
      }
    } catch (e) {
      console.error('Supabase cancelRequest failed:', e);
    }
  }

  // Fallback
  const reqs = JSON.parse(localStorage.getItem(INITIAL_REQUESTS_KEY) || '[]') as RideRequest[];
  const targetReq = reqs.find(r => r.id === requestId);
  if (targetReq) {
    const updated = reqs.filter(r => r.id !== requestId);
    localStorage.setItem(INITIAL_REQUESTS_KEY, JSON.stringify(updated));

    if (targetReq.status === 'approved') {
      const rides = JSON.parse(localStorage.getItem(INITIAL_RIDES_KEY) || '[]') as Trip[];
      const rideIndex = rides.findIndex(rd => rd.id === targetReq.rideId);
      if (rideIndex !== -1) {
        rides[rideIndex].seatsTaken = Math.max(0, rides[rideIndex].seatsTaken - 1);
        localStorage.setItem(INITIAL_RIDES_KEY, JSON.stringify(rides));
      }
    }
    return true;
  }
  return false;
}

// --- AUTHENTICATION (NEW GOOGLE OAUTH) ---
export async function signInWithGoogle() {
  if (!supabase) return;
  const { error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: window.location.origin,
      queryParams: {
        hd: 'vitstudent.ac.in', // Force Google to only accept VIT emails
      },
    },
  });
  if (error) throw error;
}

export async function signOut() {
  if (!supabase) return;
  await supabase.auth.signOut();
}