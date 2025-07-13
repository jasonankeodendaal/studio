export function CamoBackground() {
  return (
    <div className="absolute inset-0 z-10 bg-black/70">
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
      <div className="absolute inset-0 bg-gradient-to-t from-background via-background/50 to-transparent"></div>
    </div>
  );
}
