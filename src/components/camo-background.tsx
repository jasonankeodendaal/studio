export function CamoBackground() {
  return (
    <div className="absolute inset-0 z-10 overflow-hidden bg-black/70">
      {/* Black Camo Pattern */}
      <svg className="absolute inset-0 h-full w-full" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <pattern
            id="camo"
            patternUnits="userSpaceOnUse"
            width="100"
            height="100"
            className="text-primary/10"
          >
            <path d="M0 50h50v50H0zM50 0h50v50H50z" fill="currentColor" />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#camo)" />
      </svg>
      
      {/* Moving Fog Layer */}
      <div 
        className="absolute -inset-1/2 animate-move-fog"
        style={{
          backgroundImage: 'radial-gradient(ellipse at center, rgba(10, 15, 10, 0.6) 0%, rgba(10, 15, 10, 0) 70%)',
          backgroundRepeat: 'repeat',
          backgroundSize: '400px 400px',
        }}
      />

      {/* Thin Laser Lines */}
      <div 
        className="absolute -inset-1/2 animate-move-lasers opacity-20"
        style={{
          backgroundImage: `
            repeating-linear-gradient(45deg, transparent, transparent 20px, hsl(var(--destructive) / 0.5) 20.5px, transparent 21px),
            repeating-linear-gradient(-45deg, transparent, transparent 20px, hsl(var(--destructive) / 0.5) 20.5px, transparent 21px)
          `,
           backgroundSize: '100px 100px',
        }}
      />

      {/* Gradient Overlay for Depth */}
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent"></div>
    </div>
  );
}
