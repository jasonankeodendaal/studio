
"use client";

import React from 'react';

const imageUrl = "https://iili.io/FVhnaGp.png";

export const BackgroundImage: React.FC = () => {
  return (
    <div
      className="absolute inset-0 w-full h-full bg-cover bg-center"
      style={{
        backgroundImage: `url(${imageUrl})`,
        opacity: 0.15,
        filter: 'blur(1px)',
      }}
      aria-hidden="true"
    />
  );
};
