'use client';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Image from 'next/image';
import { Product } from '@/lib/types';
import { ShoppingCart } from 'lucide-react';
import { useEffect, useState } from 'react';
import { collection, getDocs } from 'firebase/firestore';
import { db } from '@/lib/firebase';
import { Skeleton } from '@/components/ui/skeleton';

const ProductSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {[...Array(4)].map((_, i) => (
            <Card key={i} className="overflow-hidden flex flex-col">
                <Skeleton className="w-full h-48" />
                <CardContent className="p-4 space-y-3">
                    <Skeleton className="h-6 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                    <div className="flex-grow" />
                    <div className="flex items-center justify-between mt-4">
                        <Skeleton className="h-8 w-1/3" />
                        <Skeleton className="h-8 w-1/4" />
                    </div>
                </CardContent>
            </Card>
        ))}
    </div>
)


export default function MarketplacePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
      const fetchProducts = async () => {
          try {
              setLoading(true);
              const productCollection = collection(db, 'products');
              const productSnapshot = await getDocs(productCollection);
              const productList = productSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Product));
              setProducts(productList);
          } catch (err) {
              console.error("Error fetching products:", err);
              setError("Failed to load products. Please try again later.");
          } finally {
              setLoading(false);
          }
      };
      fetchProducts();
  }, []);

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('en-UG', {
        style: 'currency',
        currency: 'UGX',
        minimumFractionDigits: 0
    }).format(price);
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto py-8 px-4">
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="font-headline text-3xl">Marketplace</CardTitle>
            <CardDescription>Browse products from local farmers and vendors.</CardDescription>
          </CardHeader>
        </Card>
        
        {loading && <ProductSkeleton />}
        {error && <p className="text-destructive text-center">{error}</p>}
        {!loading && !error && (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {products.map((product) => (
                <Card key={product.id} className="overflow-hidden flex flex-col">
                <div className="relative w-full h-48">
                    <Image
                    src={product.imageUrl}
                    alt={product.name}
                    fill
                    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
                    style={{ objectFit: 'cover' }}
                    data-ai-hint="agricultural product"
                    className="bg-muted"
                    />
                </div>
                <CardContent className="p-4 flex-grow flex flex-col">
                    <h3 className="text-lg font-semibold mb-1">{product.name}</h3>
                    <p className="text-sm text-muted-foreground mb-2">Sold by {product.vendor}</p>
                    <div className="flex-grow" />
                    <div className="flex items-center justify-between mt-4">
                    <p className="text-lg font-bold text-primary">{formatPrice(product.price)}</p>
                    <Button size="sm">
                        <ShoppingCart className="w-4 h-4 mr-2" />
                        Add to Cart
                    </Button>
                    </div>
                </CardContent>
                </Card>
            ))}
            </div>
        )}
      </main>
      <Footer />
    </div>
  );
}
