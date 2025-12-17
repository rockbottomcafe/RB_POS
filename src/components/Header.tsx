'use client';
import Link from 'next/link';
import { Button } from './ui/button';
import { Bell, UtensilsCrossed, Package, PlusCircle, Phone } from 'lucide-react';
import { Badge } from './ui/badge';

const Logo = () => (
    <Link href="/dashboard" className="flex items-center gap-2">
        <div className="bg-primary text-primary-foreground p-2 rounded-md">
            <div className='font-bold'>BP</div>
        </div>
        <div>
            <h1 className="text-xl font-bold text-foreground">BILLERPE</h1>
            <p className='text-xs text-muted-foreground'>SIMPLIFYING BILLING</p>
        </div>
    </Link>
)

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6">
      <div className="flex items-center gap-4">
        <div className='flex items-center gap-2 text-green-600'>
            <Badge className='bg-green-600' />
            <span>Your Online</span>
        </div>
      </div>
      <div className="flex-1" />
      <div className='flex items-center gap-2 text-sm text-muted-foreground'>
        <Phone className='w-4 h-4 text-primary' />
        <div>
            <div>Call For Support</div>
            <div className='font-bold text-foreground'>+91 8490900456</div>
        </div>
      </div>
      <div className="flex items-center gap-4 md:gap-2 lg:gap-4">
        <Button variant="outline" size="icon">
          <Bell className="h-5 w-5" />
          <span className="sr-only">Toggle notifications</span>
        </Button>
        <Button variant="outline">
          <UtensilsCrossed className="mr-2 h-5 w-5" />
          Dine In
        </Button>
         <Button variant="outline">
          <Package className="mr-2 h-5 w-5" />
          Pickup
        </Button>
        <Button variant="outline">
          <PlusCircle className="mr-2 h-5 w-5" />
          New Order
        </Button>
        <Button variant="destructive">
          Log Out
        </Button>
      </div>
    </header>
  );
}
