
"use client";

import { Facebook, Instagram, Youtube } from 'lucide-react';

const TikTokIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 28.57 32.5"
      {...props}
    >
      <path d="M20.69,0H14.15V20.85a8.21,8.21,0,1,1-8.19-8.2h6.54V6.54H6A14.71,14.71,0,1,0,20.69,14.7Z"/>
    </svg>
);
  

export function SocialLinks() {
  return (
    <div className="bg-card/50 border-y border-primary/20 p-4">
        <div className="container mx-auto flex items-center justify-center gap-6 md:gap-8">
            <a href="#" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                <Facebook className="h-6 w-6" />
                <span className="sr-only">Facebook</span>
            </a>
            <a href="#" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                <Instagram className="h-6 w-6" />
                <span className="sr-only">Instagram</span>
            </a>
             <a href="#" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                <TikTokIcon className="h-6 w-6 fill-current" />
                <span className="sr-only">TikTok</span>
            </a>
            <a href="#" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                <Youtube className="h-6 w-6" />
                <span className="sr-only">YouTube</span>
            </a>
        </div>
    </div>
  );
}
