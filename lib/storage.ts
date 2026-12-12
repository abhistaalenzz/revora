
const SESSION_KEY = "revora_session";
const MOTORCYCLE_KEY = "revora_motorcycles";
const ACTIVE_MOTORCYCLE_KEY = "revora_active_motorcycle";

export interface Motorcycle {
  id: string;
  name: string;
  brand: string;
  model: string;
  year: number;
  cc: number;
  photo: string;
}

export function saveSession(username: string) {
  localStorage.setItem(SESSION_KEY, username);
}

export function getSession() {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem(SESSION_KEY);
}

export function clearSession() {
  localStorage.removeItem(SESSION_KEY);
}

export function getMotorcycles(): Motorcycle[] {
  if (typeof window === "undefined") {
    return [];
  }

  const data = localStorage.getItem(MOTORCYCLE_KEY);

  return data ? JSON.parse(data) : [];
}

export function saveMotorcycles(motorcycles: Motorcycle[]) {
  localStorage.setItem(MOTORCYCLE_KEY, JSON.stringify(motorcycles));
}

export function getActiveMotorcycle(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem(ACTIVE_MOTORCYCLE_KEY);
}

export function setActiveMotorcycle(id: string) {
  localStorage.setItem(ACTIVE_MOTORCYCLE_KEY, id);
}


export interface Ride {
  id: string;
  motorcycleId: string;
  motorcycleName: string;
  date: string;
  startTime: string;
  distance: number;
  duration: number;
  averageSpeed: number;
  maxSpeed: number;
  route: {
    lat: number;
    lng: number;
  }[];
}

const RIDES_KEY = "revora_rides";

export function getRides(): Ride[] {
  if (typeof window === "undefined") {
    return [];
  }

  const data = localStorage.getItem(RIDES_KEY);

  return data ? JSON.parse(data) : [];
}

export function saveRides(rides: Ride[]) {
  localStorage.setItem(RIDES_KEY, JSON.stringify(rides));
}
