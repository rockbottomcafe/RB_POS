'use client';
import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type LogoPlacement = 'left' | 'center' | 'right';

export const Logo = ({ onLogoLoad }: { onLogoLoad?: () => void }) => {
    const [logo, setLogo] = useState<string | null>(null);
    const [placement, setPlacement] = useState<LogoPlacement>('center');
    const [hasLoaded, setHasLoaded] = useState(false);

    useEffect(() => {
        const savedLogo = localStorage.getItem('cafe-logo');
        if (savedLogo) {
            setLogo(savedLogo);
        } else {
            // If there's no logo, we can consider it "loaded" immediately
            if (onLogoLoad && !hasLoaded) {
                onLogoLoad();
                setHasLoaded(true);
            }
        }
        const savedPlacement = localStorage.getItem('cafe-logo-placement') as LogoPlacement;
        if (savedPlacement) {
            setPlacement(savedPlacement);
        }
    }, [onLogoLoad, hasLoaded]);

    const handleImageLoad = () => {
      if (onLogoLoad && !hasLoaded) {
          onLogoLoad();
          setHasLoaded(true);
      }
    };

    const alignmentClasses = {
        'left': 'items-start text-left',
        'center': 'items-center text-center',
        'right': 'items-end text-right'
    };

    return (
        <div className={cn("flex flex-col", alignmentClasses[placement])}>
            {logo ? (
                 <div className="w-16 h-16 relative">
                    <Image 
                        src={logo} 
                        alt="Cafe Logo" 
                        layout="fill" 
                        objectFit="contain" 
                        onLoad={handleImageLoad}
                        onError={handleImageLoad} // Also trigger on error to not block printing
                    />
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
