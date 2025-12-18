'use client';
import Link from 'next/link';
import { Button } from './ui/button';
import { Bell } from 'lucide-react';
import { useEffect, useState } from 'react';
import Image from 'next/image';
import { useAuth } from '@/firebase';

const DefaultLogo = () => (
    <div className="w-10 h-10 rounded-full bg-red-600 flex flex-col items-center justify-center text-white p-1">
        <div className="text-[0.5rem] font-bold leading-none">PREMIUM</div>
        <div className="text-sm font-extrabold leading-tight tracking-tighter">Rock</div>
        <div className="text-sm font-extrabold leading-tight tracking-tighter">Bott..m</div>
        <div className="text-[0.4rem] font-semibold leading-none">COFFEE HOUSE</div>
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
        return (
            <div className="flex items-center gap-2">
                <div className="w-10 h-10 rounded-full bg-muted animate-pulse" />
                <div>
                    <div className="h-6 w-40 rounded-md bg-muted animate-pulse" />
                    <div className="h-4 w-24 mt-1 rounded-md bg-muted animate-pulse" />
                </div>
            </div>
        );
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
                <h1 className="text-3xl font-extrabold text-foreground">Cafe Rock Bottom</h1>
                <p className='text-md font-semibold text-primary tracking-wider'>COFFEE HOUSE</p>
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
                <Button asChild variant="ghost" className="hover:text-primary text-lg"><Link href="/management">Management</Link></Button>
                <Button asChild variant="ghost" className='text-foreground hover:text-primary text-lg'><Link href="/settings">Settings</Link></Button>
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
    <header className="sticky top-0 z-30 flex h-20 items-center gap-4 border-b bg-card px-4 sm:px-6">
        <HeaderClientContent />
    </header>
  );
}
