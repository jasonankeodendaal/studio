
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

const WhatsAppIcon = (props: React.SVGProps<SVGSVGElement>) => (
    <svg 
        xmlns="http://www.w3.org/2000/svg" 
        viewBox="0 0 24 24"
        {...props}
    >
      {/* Simplified and corrected SVG path */}
      <path d="M12.04 2c-5.46 0-9.91 4.45-9.91 9.91 0 1.75.46 3.38 1.25 4.81L2 22l5.3-1.38c1.38.71 2.92 1.12 4.56 1.12h.1c5.46 0 9.91-4.45 9.91-9.91s-4.45-9.91-9.91-9.91zm0 18.13h-.1c-1.47 0-2.89-.38-4.19-1.08l-.3-.18-3.12.81.83-3.04-.2-.31a8.25 8.25 0 0 1-1.26-4.38c0-4.54 3.7-8.24 8.24-8.24 4.54 0 8.24 3.7 8.24 8.24s-3.7 8.24-8.24 8.24zm4.52-6.13c-.25-.12-1.47-.72-1.7-.82s-.39-.12-.56.12c-.17.25-.64.82-.79.98s-.3.17-.56 0c-.25-.12-1.08-.4-2.05-1.26-.76-.67-1.27-1.5-1.42-1.75s-.16-.38 0-.5c.14-.14.3-.38.45-.56.15-.17.2-.25.3-.42.1-.17.05-.3-.02-.42-.08-.12-.56-1.34-.76-1.84s-.4-.42-.56-.42h-.5c-.17 0-.45.08-.69.3s-.9.88-.9 2.13.92 2.45 1.04 2.63c.12.17 1.8 2.75 4.38 3.82.6.25 1.07.4 1.42.5.58.17 1.12.15 1.54.1.48-.08 1.47-.6 1.67-1.18s.2-1.08.15-1.18c-.05-.12-.17-.17-.42-.3z"/>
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
             <a href="#" target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                <WhatsAppIcon className="h-6 w-6 fill-current" />
                <span className="sr-only">WhatsApp</span>
            </a>
        </div>
    </div>
  );
}
