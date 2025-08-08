import type { LucideIcon } from 'lucide-react';
import type { Timestamp } from 'firebase/firestore';

export type WeatherData = {
  day: string;
  icon: LucideIcon;
  temp: string;
  description: string;
};

export type Commodity = {
  id?: string;
  name: string;
  price: string;
  change: string;
  changeType: 'increase' | 'decrease';
};

export type Expert = {
  id?: string;
  name:string;
  title: string;
  avatarUrl: string;
};

export type Language = 'en-US' | 'lug-UG' | 'sw-KE' | 'nyn-UG' | 'fr-FR' | 'es-ES' | 'ach-UG' | 'teo-UG' | 'lgg-UG' | 'rto-UG' | 'nyo-UG' | 'lko-UG' | 'rw-RW' | 'ln-CD' | 'am-ET';

export type Product = {
  id: string;
  name: string;
  price: number;
  vendor: string;
  imageUrl: string;
  category: string;
  description: string;
  stock: number;
  videoUrl?: string;
};

export interface Listing {
    id: string;
    title: string;
    price: number;
    location: string;
    imageUrl: string;
    videoUrl?: string;
}

export interface BusinessListing extends Listing {
    type: 'business';
    revenue: number;
}

export interface HouseListing extends Listing {
    type: 'house';
    bedrooms: number;
    bathrooms: number;
}

export interface LandListing extends Listing {
    type: 'land';
    size: string;
}

export type AnyListing = BusinessListing | HouseListing | LandListing;


export type UserRole = 'Farmer' | 'Vendor' | 'Admin';

export type UserProfile = {
  uid: string;
  name: string;
  email: string;
  role: UserRole;
  joined: Timestamp;
};

export type Vendor = {
  uid: string;
  name: string;
  contact: string;
  status: 'Active' | 'Pending';
  joined: Timestamp;
}
