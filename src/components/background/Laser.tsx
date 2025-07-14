
"use client";

import React, { useState, useEffect } from 'react';

export const Laser: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  const [topPosition, setTopPosition] = useState('50%');

  useEffect(() => {
    let timeoutId: ReturnType<typeof setTimeout>;

    const scheduleLaser = () => {
      const randomDelay = Math.random() * 2000 + 3000; // 3 to 5 seconds
      
      timeoutId = setTimeout(() => {
        // Set a random vertical position for the laser
        const randomTop = Math.floor(Math.random() * 30) + 40; // Between 40% and 70% from the top
        setTopPosition(`${randomTop}%`);
        
        // Show the laser
        setIsVisible(true);

        // Hide the laser after the animation completes (400ms)
        setTimeout(() => {
          setIsVisible(false);
        }, 400);

        // Schedule the next laser
        scheduleLaser();

      }, randomDelay);
    };

    scheduleLaser();

    // Cleanup on component unmount
    return () => clearTimeout(timeoutId);
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <div
      className="laser-beam-animated absolute h-[2px] w-[200%]"
      style={{
        top: topPosition,
        left: '-50%',
        background: 'linear-gradient(90deg, rgba(0,255,100,0) 0%, rgba(0,255,100,1) 50%, rgba(0,255,100,0) 100%)',
        filter: 'drop-shadow(0 0 5px #00ff64) drop-shadow(0 0 15px #00ff64)',
      }}
    />
  );
};
