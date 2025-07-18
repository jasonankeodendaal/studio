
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
        <path d="M16.75 13.96c.25.42.42.88.5 1.39.08.5-.08 1-.33 1.42-.25.42-.67.75-1.17.92-.5.17-1.08.17-1.67 0-.58-.17-1.17-.42-1.67-.75-.5-.33-1-.75-1.42-1.25-.42-.5-.75-1-1.08-1.58-.33-.58-.58-1.17-.75-1.84s-.25-1.42-.25-2.25.17-1.59.42-2.34c.25-.75.67-1.42 1.17-2 .5-.58 1.17-1.08 1.92-1.5.75-.42 1.5-.67 2.25-.83.75-.17 1.5-.17 2.25 0 .75.17 1.42.42 2 .83.58.42 1.08.92 1.5 1.58.42.67.67 1.33.83 2.08.17.75.17 1.5 0 2.25-.17.75-.42 1.42-.83 2.08-.42.67-.92 1.17-1.5 1.58-.58.42-1.25.75-2 1.08-.75.33-1.5.5-2.25.58-.75.08-1.5.08-2.25-.08-.75-.17-1.42-.42-2.08-.83-.67-.42-1.17-.92-1.58-1.5s-.75-1.25-1-2c-.25-.75-.33-1.5-.33-2.25s.08-1.5.33-2.25.5-1.42.83-2.08.75-1.25 1.25-1.84c.5-.58 1.08-1.08 1.75-1.5.67-.42 1.42-.75 2.17-.92.75-.17 1.5-.17 2.25 0 .75.17 1.5.42 2.17.83.67.42 1.25.92 1.75 1.58.5.67.92 1.33 1.17 2.08.25.75.42 1.5.42 2.25s-.17 1.5-.42 2.25c-.25.75-.58 1.42-1.08 2.08-.5.67-1.08 1.25-1.75 1.75-.67.5-1.42.92-2.25 1.17-.83.25-1.67.42-2.58.42-.92 0-1.75-.17-2.5-.42s-1.5-.58-2.17-1c-.67-.42-1.25-.92-1.75-1.5-.5-.58-.92-1.25-1.25-1.92s-.58-1.42-.75-2.17c-.17-.75-.25-1.5-.25-2.25s.08-1.5.25-2.25.42-1.42.75-2.08.75-1.25 1.25-1.75.92-1.08 1.5-1.5c.58-.42 1.25-.75 1.92-.92.67-.17 1.33-.25 2-.25s1.33.08 2 .25c.67.17 1.25.42 1.84.83.58.42 1.08.83 1.5 1.42.42.58.75 1.17.92 1.84.17.67.25 1.33.25 2s-.08 1.33-.25 2c-.17.67-.42 1.25-.83 1.84-.42.58-.83 1.08-1.42 1.5s-1.17.75-1.84 1c-.67.25-1.33.33-2 .42Z" />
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
