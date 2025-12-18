'use client';
import Image from "next/image";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";

type LogoPlacement = 'left' | 'center' | 'right';

const DefaultLogo = () => (
    <div className="w-10 h-10 rounded-full bg-red-600 flex flex-col items-center justify-center text-white p-1">
        <div className="text-[0.5rem] font-bold leading-none">PREMIUM</div>
        <div className="text-sm font-extrabold leading-tight tracking-tighter">Rock</div>
        <div className="text-sm font-extrabold leading-tight tracking-tighter">Bott..m</div>
        <div className="text-[0.4rem] font-semibold leading-none">COFFEE HOUSE</div>
    </div>
);

export const Logo = ({ onLogoLoad }: { onLogoLoad?: () => void }) => {
    const [logo, setLogo] = useState<string | null>(null);
    const [placement, setPlacement] = useState<LogoPlacement>('center');
    const [headerText, setHeaderText] = useState<string | null>(null);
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
        const savedHeaderText = localStorage.getItem('cafe-invoice-header');
        setHeaderText(savedHeaderText || 'COFFEE HOUSE');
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
                <DefaultLogo />
            )}
            <h1 className="text-xl font-bold text-black mt-2">Cafe Rock Bottom</h1>
            {headerText && <p className="text-xs whitespace-pre-wrap">{headerText}</p>}
        </div>
    );
};
