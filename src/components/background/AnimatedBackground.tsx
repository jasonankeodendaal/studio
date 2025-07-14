
"use client";

import React from 'react';

import { BackgroundImage } from './BackgroundImage';
import { Plexus } from './Plexus';
import { Particles } from './Particles';
import { BackgroundLasers } from './BackgroundLasers';
import { Soldier } from './Soldier';
import { Fog } from './Fog';
import { Laser } from './Laser';
import { Vignette } from './Vignette';

export const AnimatedBackground: React.FC = () => {
  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden bg-black">
      <div className="absolute inset-0 z-0 pointer-events-none">
        <BackgroundImage />
      </div>
      <div className="absolute inset-0 z-1">
        <Plexus />
      </div>
      <div className="absolute inset-0 z-5 pointer-events-none">
        <Particles />
      </div>
      <div className="absolute inset-0 z-8 pointer-events-none">
        <BackgroundLasers />
      </div>
       <Soldier />
      <div className="absolute inset-0 z-15 pointer-events-none">
        <Fog color={0x0a2a1a} speed={0.015} opacity={1.0} />
      </div>
      <div className="absolute inset-0 z-20 pointer-events-none">
         <Laser />
      </div>
      <Vignette />
    </div>
  );
};
