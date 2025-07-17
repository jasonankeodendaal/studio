
"use client";

import React, { useEffect, useRef } from 'react';

const sounds = [
  'https://cdn.pixabay.com/download/audio/2022/03/15/audio_b2515b6a71.mp3', // Radio static
  'https://cdn.pixabay.com/download/audio/2022/11/20/audio_51792f33d7.mp3', // Gunfire
  'https://cdn.pixabay.com/download/audio/2022/02/07/audio_c89b888863.mp3', // Distant explosion
  'https://cdn.pixabay.com/download/audio/2021/08/04/audio_34beb4e664.mp3', // Radio chatter
];

export const AmbientAudioPlayer = () => {
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    // Create an audio element if it doesn't exist
    if (!audioRef.current) {
      audioRef.current = new Audio();
      audioRef.current.volume = 0.3; // Set a reasonable volume
    }
    const audio = audioRef.current;

    let soundTimeout: NodeJS.Timeout | null = null;

    const playSoundCycle = () => {
      // 1. Select a random sound
      const randomSoundSrc = sounds[Math.floor(Math.random() * sounds.length)];
      audio.src = randomSoundSrc;

      // 2. Play the sound
      audio.play().catch(error => {
        // Autoplay can be blocked by browsers, log error if it fails
        // console.error("Audio play failed:", error);
      });
      
      // 3. Set a timeout to pause the sound after 3 seconds
      soundTimeout = setTimeout(() => {
        audio.pause();
        audio.currentTime = 0; // Reset for next play
      }, 3000);
    };

    // Start the first cycle immediately for instant feedback
    playSoundCycle();
    
    // Set an interval to run the cycle every 8 seconds (3s play + 5s wait)
    const cycleInterval = setInterval(playSoundCycle, 8000);

    // Cleanup function to stop audio and clear timers when the component unmounts
    return () => {
      clearInterval(cycleInterval);
      if (soundTimeout) {
        clearTimeout(soundTimeout);
      }
      if (audio) {
        audio.pause();
        audio.src = ""; // Clear source
      }
    };
  }, []); // Empty dependency array means this effect runs once on mount

  // This component does not render anything to the DOM
  return null;
};
