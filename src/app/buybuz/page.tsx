
'use client';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import type { AnyListing, BusinessListing, HouseListing, LandListing } from '@/lib/types';
import { Briefcase, Home, Mountain, MapPin, DollarSign } from 'lucide-react';
import { useEffect, useState } from 'react';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';

function ListingCard({ listing }: { listing: AnyListing }) {
    let hint = "property";
    if (listing.type === 'house') hint = "house exterior";
    if (listing.type === 'land') hint = "land plot";
    if (listing.type === 'business') hint = "business storefront";

    const formatPrice = (price: number) => {
        return new Intl.NumberFormat('en-UG', {
            style: 'currency',
            currency: 'UGX',
            minimumFractionDigits: 0
        }).format(price);
    }
    
     const formatRevenue = (revenue: number) => {
        return `${new Intl.NumberFormat('en-UG', {
            style: 'currency',
            currency: 'UGX',
            notation: 'compact',
            minimumFractionDigits: 0,
            maximumFractionDigits: 1,
        }).format(revenue)}/yr`;
    }

    return (
        <Card className="overflow-hidden flex flex-col">
            <div className="relative w-full h-48">
                <Image
                    src={listing.imageUrl}
                    alt={listing.title}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    style={{ objectFit: 'cover' }}
                    data-ai-hint={hint}
                    className="bg-muted"
                />
            </div>
            <CardContent className="p-4 flex-grow flex flex-col">
                <h3 className="text-lg font-semibold mb-2">{listing.title}</h3>
                
                <div className="flex items-center text-sm text-muted-foreground mb-2">
                    <MapPin className="w-4 h-4 mr-2" />
                    {listing.location}
                </div>

                {listing.type === 'land' && (
                     <div className="flex items-center text-sm text-muted-foreground mb-2">
                        <Mountain className="w-4 h-4 mr-2" />
                        {(listing as LandListing).size}
                    </div>
                )}

                {listing.type === 'house' && (
                     <div className="flex items-center text-sm text-muted-foreground mb-2">
                        <Home className="w-4 h-4 mr-2" />
                        {(listing as HouseListing).bedrooms} Beds, {(listing as HouseListing).bathrooms} Baths
                    </div>
                )}

                {listing.type === 'business' && (
                     <div className="flex items-center text-sm text-muted-foreground mb-2">
                        <DollarSign className="w-4 h-4 mr-2" />
                        {formatRevenue((listing as BusinessListing).revenue)} (Revenue)
                    </div>
                )}
                
                <div className="flex-grow" />
                <div className="flex items-center justify-between mt-4">
                    <p className="text-xl font-bold text-primary">{formatPrice(listing.price)}</p>
                    <Button size="sm">
                        View Details
                    </Button>
                </div>
            </CardContent>
        </Card>
    )
}

const ListingsSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
            <Card key={i} className="overflow-hidden flex flex-col">
                <Skeleton className="w-full h-48" />
                <CardContent className="p-4 space-y-3">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <Skeleton className="h-4 w-1/3" />
                     <div className="flex-grow" />
                     <div className="flex items-center justify-between mt-4">
                         <Skeleton className="h-8 w-1/3" />
                         <Skeleton className="h-8 w-1/4" />
                     </div>
                </CardContent>
            </Card>
        ))}
    </div>
);


export default function BuyBuzPage() {
  const [listings, setListings] = useState<AnyListing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchListings = async () => {
      try {
        setLoading(true);
        const q = query(collection(db, 'listings'));
        const querySnapshot = await getDocs(q);
        const listingsData = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as AnyListing));
        setListings(listingsData);
      } catch (err) {
        console.error("Error fetching listings:", err);
        setError("Failed to load listings. Please try again later.");
      } finally {
        setLoading(false);
      }
    };
    fetchListings();
  }, []);

  const filterListings = (type: AnyListing['type']) => {
    return listings.filter(listing => listing.type === type);
  }

  const renderContent = (type: AnyListing['type']) => {
      if (loading) return <ListingsSkeleton />;
      if (error) return <p className="text-destructive text-center">{error}</p>;
      const data = filterListings(type);
      if (data.length === 0) return <p className="text-muted-foreground text-center">No {type} listings found.</p>

      return (
         <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {data.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
            ))}
         </div>
      )
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto py-8 px-4">
        <Card className="mb-8 text-center">
          <CardHeader>
            <div className="flex justify-center items-center gap-4">
                 <Briefcase className="w-10 h-10 text-primary" />
                 <Home className="w-10 h-10 text-primary" />
                 <Mountain className="w-10 h-10 text-primary" />
            </div>
            <CardTitle className="font-headline text-4xl mt-4">BuyBuz</CardTitle>
            <CardDescription className="text-xl text-muted-foreground">
                Buy Business, Houses, and Land easily.
            </CardDescription>
          </CardHeader>
        </Card>
        
        <Tabs defaultValue="business" className="w-full">
          <TabsList className="grid w-full grid-cols-3 mb-6">
            <TabsTrigger value="business"><Briefcase className="w-4 h-4 mr-2"/>Businesses</TabsTrigger>
            <TabsTrigger value="house"><Home className="w-4 h-4 mr-2"/>Houses</TabsTrigger>
            <TabsTrigger value="land"><Mountain className="w-4 h-4 mr-2"/>Land</TabsTrigger>
          </TabsList>
          
          <TabsContent value="business">
             {renderContent('business')}
          </TabsContent>
          <TabsContent value="house">
             {renderContent('house')}
          </TabsContent>
          <TabsContent value="land">
             {renderContent('land')}
          </TabsContent>
        </Tabs>
      </main>
      <Footer />
    </div>
  );
}
