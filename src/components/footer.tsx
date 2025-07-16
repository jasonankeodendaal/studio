import Image from "next/image";

export function Footer() {
  const currentYear = new Date().getFullYear();
  return (
    <footer className="bg-card/50 border-t border-primary/20 p-4 text-center text-muted-foreground text-xs">
      <div className="container mx-auto flex items-center justify-center gap-2">
        <Image src="https://iili.io/FXGMdFt.png" alt="Bosjol Logo" width={16} height={16} className="h-4 w-4" />
        <p>&copy; {currentYear} BOSJOL TACTICAL OPS. All Rights Reserved.</p>
      </div>
      <p className="mt-1">STATUS: SYSTEM NOMINAL</p>
    </footer>
  );
}
