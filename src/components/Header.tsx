
'use client';

import { Leaf, ShoppingCart, User, LogOut, Menu, Languages } from 'lucide-react';
import Link from 'next/link';
import { Button } from './ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Avatar, AvatarFallback, AvatarImage } from './ui/avatar';
import { Separator } from './ui/separator';
import Image from 'next/image';
import { useAppContext } from '@/hooks/use-app-context';
import { auth } from '@/lib/firebase';
import { useState } from 'react';
import type { Language } from '@/lib/types';

export function Header() {
  const { user, language, setLanguage } = useAppContext();
  const isSignedIn = !!user;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleSignOut = async () => {
    try {
        await auth.signOut();
        // You might want to redirect the user to the homepage after sign out.
    } catch (error) {
        console.error("Error signing out: ", error);
    }
  }

  const navLinks = (
    <>
      <Button asChild variant="ghost">
        <Link href="/disease-detection">Disease Detection</Link>
      </Button>
      <Button asChild variant="ghost">
        <Link href="/marketplace">Marketplace</Link>
      </Button>
      <Button asChild variant="ghost">
        <Link href="/buybuz">BuyBuz</Link>
      </Button>
    </>
  );

  return (
    <header className="py-4 px-4 sm:px-6 border-b bg-card">
      <div className="container mx-auto flex items-center justify-between">
        <Link href="/" className="flex items-center gap-2">
          <Leaf className="w-8 h-8 text-primary" />
          <h1 className="text-2xl font-bold font-headline text-foreground">
            Agnect
          </h1>
        </Link>
        <nav className="hidden md:flex items-center gap-2">
           {navLinks}
        </nav>
        <div className="flex items-center gap-2">
          
          <Select
            value={language}
            onValueChange={(value) => setLanguage(value as Language)}
          >
            <SelectTrigger className="w-auto h-10 px-3 border-none shadow-none focus:ring-0 focus:ring-offset-0 bg-transparent">
               <div className='flex items-center gap-2'>
                <Languages className='w-5 h-5' />
                <SelectValue />
               </div>
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="en-US">English</SelectItem>
              <SelectItem value="lug-UG">Luganda</SelectItem>
              <SelectItem value="sw-KE">Swahili</SelectItem>
              <SelectItem value="nyn-UG">Runyankole</SelectItem>
              <SelectItem value="ach-UG">Acholi</SelectItem>
              <SelectItem value="teo-UG">Ateso</SelectItem>
              <SelectItem value="lgg-UG">Lugbara</SelectItem>
              <SelectItem value="rto-UG">Rutooro</SelectItem>
              <SelectItem value="nyo-UG">Runyoro</SelectItem>
              <SelectItem value="lko-UG">Lukonzo</SelectItem>
              <SelectItem value="rw-RW">Kinyarwanda</SelectItem>
              <SelectItem value="ln-CD">Lingala</SelectItem>
              <SelectItem value="am-ET">Amharic</SelectItem>
              <SelectItem value="fr-FR">Français</SelectItem>
              <SelectItem value="es-ES">Español</SelectItem>
            </SelectContent>
          </Select>

          {isSignedIn ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-8 w-8 rounded-full">
                  <Avatar className="h-9 w-9">
                    <AvatarImage asChild src={user.photoURL || "https://placehold.co/100x100"}>
                        <Image src={user.photoURL || "https://placehold.co/100x100"} alt="User Avatar" width={36} height={36} sizes="36px" data-ai-hint="person avatar" />
                    </AvatarImage>
                    <AvatarFallback>{user.displayName ? user.displayName.charAt(0).toUpperCase() : user.email?.charAt(0).toUpperCase() || 'U'}</AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end" forceMount>
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">
                      {user.displayName || 'User'}
                    </p>
                    <p className="text-xs leading-none text-muted-foreground">
                      {user.email || user.phoneNumber}
                    </p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/profile">
                    <User className="mr-2 h-4 w-4" />
                    <span>Profile</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleSignOut}>
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
             <div className="hidden sm:flex items-center gap-2">
              <Button asChild variant="ghost">
                <Link href="/sign-in">Sign In</Link>
              </Button>
              <Button asChild>
                <Link href="/sign-up">Sign Up</Link>
              </Button>
             </div>
          )}

          <Button size="icon" variant="outline">
            <ShoppingCart className="h-5 w-5" />
            <span className="sr-only">Shopping Cart</span>
          </Button>

           <div className="md:hidden">
            <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
              <SheetTrigger asChild>
                 <Button size="icon" variant="outline">
                    <Menu className="h-5 w-5" />
                    <span className="sr-only">Open menu</span>
                 </Button>
              </SheetTrigger>
              <SheetContent side="left" className="w-[300px] sm:w-[400px]">
                 <nav className="flex flex-col gap-4 mt-8">
                  {navLinks}
                   <Separator />
                  {!isSignedIn && (
                    <>
                      <Button asChild>
                        <Link href="/sign-in">Sign In</Link>
                      </Button>
                      <Button asChild variant="outline">
                        <Link href="/sign-up">Sign Up</Link>
                      </Button>
                    </>
                  )}
                 </nav>
              </SheetContent>
            </Sheet>
           </div>
        </div>
      </div>
    </header>
  );
}
