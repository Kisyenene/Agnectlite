'use client';
import { Header } from '@/components/Header';
import { Footer } from '@/components/Footer';
import { UserProfileForm } from '@/components/UserProfileForm';
import { useAppContext } from '@/hooks/use-app-context';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export default function ProfilePage() {
  const { user, loading } = useAppContext();

  if (loading) {
      return (
         <div className="flex flex-col min-h-screen">
          <Header />
            <main className="flex-grow container mx-auto py-8 px-4 flex items-center justify-center">
                <p>Loading...</p>
            </main>
          <Footer />
        </div>
      )
  }

  if (!user) {
     return (
         <div className="flex flex-col min-h-screen">
            <Header />
            <main className="flex-grow container mx-auto py-8 px-4 flex items-center justify-center">
                 <Card className="w-full max-w-md text-center">
                    <CardHeader>
                        <CardTitle>Access Denied</CardTitle>
                        <CardDescription>You must be signed in to view this page.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Button asChild>
                            <Link href="/sign-in">Sign In</Link>
                        </Button>
                    </CardContent>
                </Card>
            </main>
            <Footer />
        </div>
     )
  }

  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-grow container mx-auto py-8 px-4">
        <div className="max-w-2xl mx-auto">
          <UserProfileForm />
        </div>
      </main>
      <Footer />
    </div>
  );
}
