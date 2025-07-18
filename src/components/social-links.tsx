

"use client";

import Image from 'next/image';

const socialIcons = [
    { name: 'Facebook', urlKey: 'socialFacebook', iconUrl: 'https://iili.io/FhSN21I.png' },
    { name: 'Instagram', urlKey: 'socialInstagram', iconUrl: 'https://iili.io/FhSwsqB.png' },
    { name: 'TikTok', urlKey: 'socialTikTok', iconUrl: 'https://iili.io/FhSNHsp.png' },
    { name: 'YouTube', urlKey: 'socialYouTube', iconUrl: 'https://iili.io/FhSeUen.png' },
    { name: 'WhatsApp', urlKey: 'socialWhatsApp', iconUrl: 'https://iili.io/FhSwPsV.png' },
    { name: 'Twitter', urlKey: 'socialTwitter', iconUrl: 'https://iili.io/FhSwQg1.png' },
];

export function SocialLinks({ settings }: { settings: { [key: string]: any } }) {
  return (
    <div className="bg-card/50 border-y border-primary/20 p-4">
        <div className="container mx-auto flex items-center justify-center gap-6 md:gap-8">
            {socialIcons.map(social => (
                <a 
                    key={social.name} 
                    href={settings[social.urlKey] || '#'} 
                    target="_blank" 
                    rel="noopener noreferrer" 
                    className="text-muted-foreground hover:opacity-80 transition-opacity"
                >
                    <Image src={social.iconUrl} alt={social.name} width={24} height={24} className="h-6 w-6" />
                    <span className="sr-only">{social.name}</span>
                </a>
            ))}
            <a 
                href={settings['socialArena'] || '#'}
                target="_blank" 
                rel="noopener noreferrer" 
                className="text-muted-foreground hover:opacity-80 transition-opacity"
            >
                <Image src="https://iili.io/FhSwL0P.png" alt="Bosjol multi sports arena" width={24} height={24} className="h-6 w-6" />
                <span className="sr-only">Bosjol multi sports arena</span>
            </a>
        </div>
    </div>
  );
}
