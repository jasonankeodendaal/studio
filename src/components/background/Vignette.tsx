
"use client";

import React from 'react';

export const Vignette: React.FC = () => {
  return (
    <div
      className="absolute inset-0 z-30 pointer-events-none"
      style={{
        boxShadow: 'inset 0 0 15vw 5vw rgba(0,0,0,0.9)',
      }}
      aria-hidden="true"
    />
  );
};
