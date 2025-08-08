'use client';

import Link from 'next/link';

export function Footer() {

  return (
    <footer className="border-t py-6 px-6 mt-12">
      <div className="container mx-auto flex flex-col md:flex-row justify-between items-center text-sm text-muted-foreground">
        <p>&copy; 2024 Agnect. All rights reserved.</p>
        <div className="flex gap-4 mt-4 md:mt-0">
          <Link href="/about-us" className="hover:text-primary">About Us</Link>
          <Link href="/contact-us" className="hover:text-primary">Contact Us</Link>
          <Link href="/terms-of-service" className="hover:text-primary">Terms</Link>
          <Link href="/privacy-policy" className="hover:text-primary">Privacy</Link>
        </div>
      </div>
    </footer>
  );
}
