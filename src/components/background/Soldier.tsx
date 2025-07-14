
"use client";

import React from 'react';

export const Soldier: React.FC = () => {
  return (
    <div className="soldier-container absolute inset-0 flex justify-center items-end pointer-events-none z-10">
      <img
        src="https://iili.io/FVhTn7S.png"
        alt="Soldier emerging from fog"
        className="h-full w-auto soldier-image"
      />
    </div>
  );
};
