import { useEffect, useState } from 'react';
import { Menu } from 'lucide-react';

interface NavbarProps {
  onBookClick: () => void;
  onOpenMenu: () => void;
}

const NAV_LINKS = [
  { label: 'Destinations', href: '#destinations' },
  { label: 'Stays', href: '#stays' },
  { label: 'Our Value', href: '#value' },
  { label: 'Dispatches', href: '#dispatches' },
];

export function Navbar({ onBookClick, onOpenMenu }: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 56);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-40 transition-colors duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-neutral-200 text-[#111315]'
          : 'bg-gradient-to-b from-black/50 to-transparent text-white'
      }`}
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 h-16 md:h-20 flex items-center justify-between gap-8">
        {/* Zone 1: Single text element brand wordmark */}
        <a
          href="#top"
          className="font-display text-xl font-semibold tracking-tight whitespace-nowrap shrink-0"
        >
          Wayfare
        </a>

        {/* Zone 2: 4 concise single-line text nav links */}
        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-8 text-sm font-medium"
        >
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className={`whitespace-nowrap shrink-0 underline-offset-4 hover:underline transition-opacity ${
                scrolled
                  ? 'text-[#39404a] hover:text-[#111315]'
                  : 'text-white/90 hover:text-white'
              }`}
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Zone 3: Primary action + clean full-screen menu trigger */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={onBookClick}
            className={`hidden sm:inline-flex items-center justify-center h-10 px-5 rounded-full text-sm font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              scrolled
                ? 'bg-[#111315] text-white hover:bg-[#272b31]'
                : 'bg-white text-[#111315] hover:bg-white/90'
            }`}
          >
            Book a Stay
          </button>

          <button
            type="button"
            aria-label="Open full-screen menu"
            onClick={onOpenMenu}
            className={`inline-flex items-center justify-center w-10 h-10 rounded-full cursor-pointer transition-colors ${
              scrolled
                ? 'text-[#111315] hover:bg-neutral-100'
                : 'text-white hover:bg-white/15'
            }`}
          >
            <Menu className="w-5 h-5" />
          </button>
        </div>
      </div>
    </header>
  );
}
