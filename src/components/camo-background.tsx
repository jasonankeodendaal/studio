
export function CamoBackground() {
  return (
    <div className="absolute inset-0 z-10 overflow-hidden">
      {/* Vignette and Darkening Overlay */}
      <div className="absolute inset-0 bg-gradient-radial from-transparent to-black/80" />
      
      {/* Generated Fog Layers */}
      <div className="relative h-full w-full">
        <div className="fog-layer fog-layer-1 animate-fog-1"></div>
        <div className="fog-layer fog-layer-2 animate-fog-2"></div>
      </div>

      {/* Thin Laser Lines for texture */}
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
    </div>
  );
}
