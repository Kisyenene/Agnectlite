import type { WeatherData, Commodity, Expert, Product, BusinessListing, HouseListing, LandListing } from '@/lib/types';
import { Sun, Cloudy, CloudRain, CloudSun } from 'lucide-react';

export const weatherData: WeatherData[] = [
  { day: 'Today', icon: Sun, temp: '28°C', description: 'Sunny and clear skies.' },
  { day: 'Tomorrow', icon: CloudSun, temp: '26°C', description: 'Partly cloudy with a chance of sun.' },
  { day: 'Wednesday', icon: Cloudy, temp: '24°C', description: 'Overcast skies throughout the day.' },
  { day: 'Thursday', icon: CloudRain, temp: '23°C', description: 'Expect scattered showers in the afternoon.' },
  { day: 'Friday', icon: Sun, temp: '27°C', description: 'Returning to sunny and clear conditions.' },
];

// The rest of this data is now fetched from Firestore and this file is only used for weatherData
export const commodities: Commodity[] = [
    { name: 'Maize', price: 'UGX 1,500/kg', change: '+2.5%', changeType: 'increase' },
    { name: 'Beans', price: 'UGX 3,200/kg', change: '-1.2%', changeType: 'decrease' },
    { name: 'Coffee (Robusta)', price: 'UGX 8,500/kg', change: '+5.0%', changeType: 'increase' },
    { name: 'Matooke', price: 'UGX 25,000/bunch', change: '+0.8%', changeType: 'increase' },
    { name: 'Cassava', price: 'UGX 800/kg', change: '-3.1%', changeType: 'decrease' },
];

export const experts: Expert[] = [
  { name: 'Dr. Aisha Nanteza', title: 'Crop Scientist', avatarUrl: 'https://placehold.co/100x100' },
  { name: 'Samuel Kibuuka', title: 'Agri-Business Advisor', avatarUrl: 'https://placehold.co/100x100' },
  { name: 'Esther Mirembe', title: 'Pest Control Specialist', avatarUrl: 'https://placehold.co/100x100' },
  { name: 'Kisyenene Jamusi', title: 'Agricultural Officer', avatarUrl: 'https://placehold.co/100x100' },
];

export const products: Product[] = [
  { id: '1', name: 'Premium Maize Seeds', price: 25000, vendor: 'Farm Supplies Ltd.', imageUrl: 'https://placehold.co/400x400', category: 'Seeds', description: '', stock: 100 },
  { id: '2', name: 'Organic Fertilizer (50kg)', price: 80000, vendor: 'AgroChemicals Inc.', imageUrl: 'https://placehold.co/400x400', category: 'Fertilizer', description: '', stock: 100 },
  { id: '3', name: 'Handheld Sprayer', price: 120000, vendor: 'Farm Supplies Ltd.', imageUrl: 'https://placehold.co/400x400', category: 'Equipment', description: '', stock: 100 },
  { id: '4', name: 'High-Yield Bean Seeds', price: 35000, vendor: 'Seedling Stop', imageUrl: 'https://placehold.co/400x400', category: 'Seeds', description: '', stock: 100 },
];

export const businessListings: BusinessListing[] = [
  { id: '1', title: 'Thriving Supermarket in Kampala', type: 'business', price: 500000000, location: 'Kampala', revenue: 200000000, imageUrl: 'https://placehold.co/400x400' },
  { id: '2', title: 'Established Boda Boda Business', type: 'business', price: 80000000, location: 'Jinja', revenue: 50000000, imageUrl: 'https://placehold.co/400x400' },
];

export const houseListings: HouseListing[] = [
  { id: '1', title: 'Spacious 4-Bedroom House', type: 'house', price: 450000000, location: 'Muyenga, Kampala', bedrooms: 4, bathrooms: 3, imageUrl: 'https://placehold.co/400x400' },
  { id: '2', title: 'Cozy 2-Bedroom Bungalow', type: 'house', price: 200000000, location: 'Kyanja, Kampala', bedrooms: 2, bathrooms: 2, imageUrl: 'https://placehold.co/400x400' },
];

export const landListings: LandListing[] = [
  { id: '1', title: '5 Acres of Farmland', type: 'land', price: 100000000, location: 'Wakiso', size: '5 Acres', imageUrl: 'https://placehold.co/400x400' },
  { id: '2', title: 'Plot in Gated Community', type: 'land', price: 80000000, location: 'Kira', size: '50x100 ft', imageUrl: 'https://placehold.co/400x400' },
];
