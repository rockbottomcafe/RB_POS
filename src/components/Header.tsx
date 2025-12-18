'use client';
import Link from 'next/link';
import { Button } from './ui/button';
import { Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useAuth } from '@/firebase';

const DefaultLogo = () => (
    <div className="bg-red-600 text-white p-2 rounded-full">
         <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-coffee"><path d="M17 8h-7a4 4 0 0 0-4 4 4 4 0 0 0 4 4h7"/><path d="M20 8v8"/><path d="M16 16v-4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v4"/></svg>
    </div>
);

const Logo = () => {
    const [logo, setLogo] = useState<string | null>(null);
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
        const savedLogo = localStorage.getItem('cafe-logo');
        setLogo(savedLogo);
        
        const handleStorageChange = () => {
            const savedLogo = localStorage.getItem('cafe-logo');
            setLogo(savedLogo);
        };
        window.addEventListener('storage', handleStorageChange);
        return () => {
            window.removeEventListener('storage', handleStorageChange);
        };
    }, []);

    if (!isClient) {
        return null;
    }

    return (
        <Link href="/dashboard" className="flex items-center gap-2">
            {logo ? (
                <div className="w-10 h-10 relative">
                    <Image src={logo} alt="Cafe Logo" layout="fill" objectFit="contain" className="rounded-md" />
                </div>
            ) : (
                <DefaultLogo />
            )}
            <div>
                <h1 className="text-xl font-extrabold text-foreground">Cafe Rock Bottom</h1>
                <p className='text-sm font-semibold text-muted-foreground tracking-wider'>COFFEE HOUSE</p>
            </div>
        </Link>
    );
};

const HeaderClientContent = () => {
    const { signOut, user } = useAuth();
    const [isClient, setIsClient] = useState(false);

    useEffect(() => {
        setIsClient(true);
    }, []);

    return (
        <>
            <div className='hidden sm:block'>
                <Logo />
            </div>
            <div className="flex-1" />
            <nav className='flex items-center gap-4'>
                <Button asChild variant="ghost" className="hover:text-primary"><Link href="/management">Management</Link></Button>
                <Button asChild variant="ghost" className='text-foreground hover:text-primary'><Link href="/settings">Settings</Link></Button>
            </nav>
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
                {isClient && user && (
                    <Button variant="destructive" onClick={signOut}>
                        Log Out
                    </Button>
                )}
            </div>
        </>
    )
}

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-card px-4 sm:px-6">
        <HeaderClientContent />
    </header>
  );
}
