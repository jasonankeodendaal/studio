export function CamoBackground() {
  return (
    <div className="absolute inset-0 z-10 overflow-hidden">
      {/* Vignette and Darkening Overlay */}
      <div className="absolute inset-0 bg-gradient-radial from-transparent to-black/80" />
      
      {/* Moving Fog Layer from Image */}
      <div 
        className="absolute inset-0 h-full w-full animate-move-fog"
        style={{
          backgroundImage: 'url(https://iili.io/FVxPqut.jpg)',
          backgroundRepeat: 'repeat',
          backgroundSize: 'cover',
          opacity: 0.3,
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
