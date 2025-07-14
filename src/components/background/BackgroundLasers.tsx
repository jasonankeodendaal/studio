
"use client";

import React, { useState, useEffect } from 'react';

type LaserColor = 'green' | 'red';

interface LaserInfo {
  id: number;
  top: string;
  left: string;
  rotation: number;
  width: string;
  animationDuration: number;
  color: LaserColor;
}

export const BackgroundLasers: React.FC = () => {
  const [lasers, setLasers] = useState<LaserInfo[]>([]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      // Don't add more if we already have a few active to prevent clutter
      if (lasers.length > 8) {
        return;
      }
      
      const animationDuration = Math.random() * 500 + 500; // 0.5s to 1s
      const newLaser: LaserInfo = {
        id: Date.now() * Math.random(),
        top: `${Math.random() * 80 + 10}%`,      // Position between 10% and 90% vertically
        left: `${Math.random() * 80 + 10}%`,     // Position between 10% and 90% horizontally
        rotation: Math.random() * 180 - 90,      // -90 to +90 degrees
        width: `${Math.random() * 20 + 20}%`,    // 20% to 40% of parent width
        animationDuration: animationDuration,
        color: Math.random() > 0.5 ? 'green' : 'red',
      };

      setLasers(prev => [...prev, newLaser]);

      // Schedule removal of the laser after its animation
      setTimeout(() => {
        setLasers(prev => prev.filter(l => l.id !== newLaser.id));
      }, animationDuration);

    }, 400); // Attempt to add a new laser every 400ms

    return () => clearInterval(intervalId);
  }, [lasers.length]);

  return (
    <div className="absolute inset-0 w-full h-full overflow-hidden">
      {lasers.map((laser) => (
        <div
          key={laser.id}
          className={`bg-laser-animated absolute h-[1px] ${laser.color === 'green' ? 'laser-green' : 'laser-red'}`}
          style={{
            top: laser.top,
            left: laser.left,
            width: laser.width,
            transform: `rotate(${laser.rotation}deg) translate(-50%, -50%)`,
            transformOrigin: 'center',
            animationDuration: `${laser.animationDuration}ms`,
          }}
        />
      ))}
    </div>
  );
};
