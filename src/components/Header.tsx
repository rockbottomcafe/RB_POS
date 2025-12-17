'use client';
import Link from 'next/link';
import { Button } from './ui/button';
import { Bell } from 'lucide-react';
import { Badge } from './ui/badge';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuTrigger,
  } from "@/components/ui/dropdown-menu"
import { useEffect, useState } from 'react';
import Image from 'next/image';

const DefaultLogo = () => (
    <div className="bg-red-600 text-white p-2 rounded-full">
         <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-coffee"><path d="M17 8h-7a4 4 0 0 0-4 4 4 4 0 0 0 4 4h7"/><path d="M20 8v8"/><path d="M16 16v-4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v4"/></svg>
    </div>
);

const Logo = () => {
    const [logo, setLogo] = useState<string | null>(null);
    const [isClient, setIsClient] = useState(false);

    const updateLogo = () => {
        const savedLogo = localStorage.getItem('cafe-logo');
        setLogo(savedLogo);
    };

    useEffect(() => {
        setIsClient(true);
        updateLogo();
        window.addEventListener('storage', updateLogo);
        return () => {
            window.removeEventListener('storage', updateLogo);
        };
    }, []);

    return (
        <Link href="/dashboard" className="flex items-center gap-2">
            {isClient && logo ? (
                <div className="w-10 h-10 relative">
                    <Image src={logo} alt="Cafe Logo" layout="fill" objectFit="contain" className="rounded-md" />
                </div>
            ) : (
                <DefaultLogo />
            )}
            <div>
                <h1 className="text-lg font-bold text-foreground">Cafe Rock Bottom</h1>
                <p className='text-xs text-muted-foreground'>COFFEE HOUSE</p>
            </div>
        </Link>
    );
};

export function Header() {
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background px-4 sm:px-6">
       <div className='hidden sm:block'>
            <Logo />
       </div>
      <div className="flex items-center gap-4">
        <div className='flex items-center gap-2 text-green-600'>
            <Badge className='bg-green-600' />
            <span>Your Online</span>
        </div>
      </div>
      <div className="flex-1" />

       {isClient && <nav className='flex items-center gap-4'>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="ghost" className="hover:text-primary">Management</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem asChild><Link href="/management/items">Menu Items</Link></DropdownMenuItem>
                    <DropdownMenuItem disabled>Menu Categories</DropdownMenuItem>
                    <DropdownMenuItem asChild><Link href="/management/tables">Table Management</Link></DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
             <DropdownMenu>
                <DropdownMenuTrigger asChild>
                     <Button variant="ghost" className='text-foreground hover:text-primary'>Settings</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent>
                    <DropdownMenuItem asChild><Link href="/settings">General</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link href="/settings">Printer</Link></DropdownMenuItem>
                    <DropdownMenuItem asChild><Link href="/settings">Appearance</Link></DropdownMenuItem>
                </DropdownMenuContent>
            </DropdownMenu>
        </nav>}
      
      <div className='flex items-center gap-2 text-sm text-muted-foreground'>
        <div className="w-4 h-4 text-primary" />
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
        <Button variant="destructive">
          Log Out
        </Button>
      </div>
    </header>
  );
}
