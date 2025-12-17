'use client';
import Image from "next/image";
import { useEffect, useState } from "react";

export const Logo = () => {
    const [logo, setLogo] = useState<string | null>(null);

    useEffect(() => {
        const savedLogo = localStorage.getItem('cafe-logo');
        if (savedLogo) {
            setLogo(savedLogo);
        }
    }, []);

    return (
        <div className="flex flex-col items-center justify-center text-center">
            {logo ? (
                 <div className="w-16 h-16 relative">
                    <Image src={logo} alt="Cafe Logo" layout="fill" objectFit="contain" />
                 </div>
            ) : (
                <div className="p-2 rounded-full bg-red-600 text-white">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-coffee"><path d="M17 8h-7a4 4 0 0 0-4 4 4 4 0 0 0 4 4h7"/><path d="M20 8v8"/><path d="M16 16v-4a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v4"/></svg>
                </div>
            )}
            <h1 className="text-xl font-bold text-black mt-2">Cafe Rock Bottom</h1>
            <p className="text-xs">COFFEE HOUSE</p>
        </div>
    );
};
