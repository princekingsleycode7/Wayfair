import { useEffect, useMemo, useState } from 'react';
import { AuthAccountPage } from './components/AuthAccountPage';
import { BookingDrawer, DrawerMode } from './components/BookingDrawer';
import { DispatchesAndFooter } from './components/DispatchesAndFooter';
import { FullscreenNav, NavItemId } from './components/FullscreenNav';
import { HeroSection } from './components/HeroSection';
import { LegalPage, LegalTab } from './components/LegalPage';
import { MobileDetailView } from './components/MobileDetailView';
import { MobileExperience, MobileTab } from './components/MobileExperience';
import { MobileLandingHero } from './components/MobileLandingHero';
import { Navbar } from './components/Navbar';
import { PickPlaceSection } from './components/PickPlaceSection';
import { PopularToursShowcase } from './components/PopularToursShowcase';
import { StatementSection } from './components/StatementSection';
import { StaysSpotlight } from './components/StaysSpotlight';
import { ValueShowcase } from './components/ValueShowcase';
import { useAuth } from './context/AuthContext';
import { DESTINATIONS } from './data/destinations';
import {
  addSavedStay,
  cancelReservationDoc,
  loadReservations,
  loadSavedStays,
  removeSavedStay,
  saveReservation,
} from './lib/firestoreData';
import { useSmoothScroll } from './lib/useSmoothScroll';
import { FilterState, Reservation } from './types/travel';

const DEFAULT_FILTERS: FilterState = {
  query: '',
  category: 'All',
  budget: 'Any',
  season: 'Any Month',
  savedOnly: false,
};

const STORAGE_SAVED = 'wayfare_saved_ids';
const STORAGE_RESERVATIONS = 'wayfare_reservations';

type ActivePage = 'home' | 'account' | 'legal';

function readJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function App() {
  const { authReady, user, profile } = useAuth();

  const [filters, setFilters] = useState<FilterState>(DEFAULT_FILTERS);
  const [savedIds, setSavedIds] = useState<string[]>(() =>
    readJson<string[]>(STORAGE_SAVED, [])
  );
  const [reservations, setReservations] = useState<Reservation[]>(() =>
    readJson<Reservation[]>(STORAGE_RESERVATIONS, [])
  );
  const [drawerMode, setDrawerMode] = useState<DrawerMode>(null);
  const [activeDestId, setActiveDestId] = useState<string | null>(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [mobileTab, setMobileTab] = useState<MobileTab>('home');
  const [showMobileIntro, setShowMobileIntro] = useState(true);
  const [activePage, setActivePage] = useState<ActivePage>('home');
  const [legalTab, setLegalTab] = useState<LegalTab>('privacy');

  const [isMobile, setIsMobile] = useState(
    () => typeof window !== 'undefined' && window.innerWidth < 768
  );

  useEffect(() => {
    const mq = window.matchMedia('(max-width: 767px)');
    const update = () => setIsMobile(mq.matches);
    update();
    mq.addEventListener('change', update);
    return () => mq.removeEventListener('change', update);
  }, []);

  // Only mount Lenis on desktop — mobile ALWAYS uses unlocked native momentum scroll!
  const { scrollToSection } = useSmoothScroll(
    !isMobile,
    menuOpen || drawerMode !== null || activePage !== 'home'
  );

  // Sync local guest state with Cloud Firestore once authenticated
  useEffect(() => {
    if (!authReady || !user) return;
    let cancelled = false;

    const syncFromCloud = async () => {
      try {
        const [cloudSaved, cloudRes] = await Promise.all([
          loadSavedStays(user.uid),
          loadReservations(user.uid),
        ]);
        if (!cancelled) {
          setSavedIds(cloudSaved);
          setReservations(cloudRes);
        }
      } catch {
        // Keep local fallback state if cloud sync fails
      }
    };

    void syncFromCloud();
    return () => {
      cancelled = true;
    };
  }, [authReady, user]);

  // Persist guest shortlist & bookings locally while signed out
  useEffect(() => {
    if (user) return;
    try {
      localStorage.setItem(STORAGE_SAVED, JSON.stringify(savedIds));
    } catch {
      // Ignore quota errors
    }
  }, [savedIds, user]);

  useEffect(() => {
    if (user) return;
    try {
      localStorage.setItem(STORAGE_RESERVATIONS, JSON.stringify(reservations));
    } catch {
      // Ignore quota errors
    }
  }, [reservations, user]);

  const filteredDestinations = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    return DESTINATIONS.filter((dest) => {
      if (filters.savedOnly && !savedIds.includes(dest.id)) return false;
      if (filters.category !== 'All' && dest.category !== filters.category) {
        return false;
      }
      if (filters.season !== 'Any Month' && dest.season !== filters.season) {
        return false;
      }
      if (filters.budget === 'Under $180' && dest.nightlyRate >= 180) {
        return false;
      }
      if (
        filters.budget === '$180 – $350' &&
        (dest.nightlyRate < 180 || dest.nightlyRate > 350)
      ) {
        return false;
      }
      if (filters.budget === '$350+' && dest.nightlyRate <= 350) {
        return false;
      }
      if (q) {
        const hay =
          `${dest.title} ${dest.region} ${dest.country} ${dest.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [filters, savedIds]);

  const featuredStays = useMemo(
    () => DESTINATIONS.filter((d) => d.featuredStay),
    []
  );

  const activeDestination = useMemo(
    () => DESTINATIONS.find((d) => d.id === activeDestId) ?? null,
    [activeDestId]
  );

  const userShortLabel = user
    ? profile?.displayName?.split(' ')[0] || 'Account'
    : undefined;

  const handleFilterChange = (patch: Partial<FilterState>) => {
    setFilters((prev) => ({ ...prev, ...patch }));
  };

  const handleExploreFromHero = (partial: Partial<FilterState>) => {
    setFilters({ ...DEFAULT_FILTERS, ...partial });
    requestAnimationFrame(() => {
      scrollToSection('#destinations');
    });
  };

  const handleToggleSave = (id: string) => {
    const exists = savedIds.includes(id);
    setSavedIds((prev) =>
      exists ? prev.filter((item) => item !== id) : [...prev, id]
    );
    if (user && user.emailVerified) {
      const task = exists
        ? removeSavedStay(user.uid, id)
        : addSavedStay(user.uid, id);
      void task.catch(() => {
        // Keep optimistic UI state intact on transient network failure
      });
    }
  };

  const handleOpenDestination = (id: string) => {
    setMenuOpen(false);
    setActiveDestId(id);
    setDrawerMode('detail');
  };

  const handleMobileTabChange = (tab: MobileTab) => {
    setActivePage('home');
    setMobileTab(tab);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleOpenTrips = () => {
    setMenuOpen(false);
    setActivePage('home');
    if (isMobile) {
      setShowMobileIntro(false);
      handleMobileTabChange('trips');
      setDrawerMode(null);
    } else {
      setDrawerMode('trips');
    }
  };

  const handleOpenLegal = (tab: LegalTab = 'privacy') => {
    setMenuOpen(false);
    setDrawerMode(null);
    setLegalTab(tab);
    setActivePage('legal');
  };

  const handleOpenAccount = () => {
    setMenuOpen(false);
    setDrawerMode(null);
    setShowMobileIntro(false);
    setActivePage('account');
  };

  const handleMenuNavigate = (item: NavItemId) => {
    setMenuOpen(false);

    if (item === 'account') {
      handleOpenAccount();
      return;
    }
    if (item === 'policies') {
      handleOpenLegal('privacy');
      return;
    }

    setActivePage('home');

    if (isMobile) {
      setShowMobileIntro(false);
      switch (item) {
        case 'trips':
          handleMobileTabChange('trips');
          break;
        case 'saved':
          handleMobileTabChange('saved');
          break;
        case 'explore':
        case 'popular':
        case 'stays':
          handleMobileTabChange('explore');
          break;
      }
      return;
    }

    window.setTimeout(() => {
      switch (item) {
        case 'trips':
          setDrawerMode('trips');
          break;
        case 'saved':
          setFilters({ ...DEFAULT_FILTERS, savedOnly: true });
          scrollToSection('#destinations');
          break;
        case 'explore':
          setFilters(DEFAULT_FILTERS);
          scrollToSection('#destinations');
          break;
        case 'popular':
          setFilters(DEFAULT_FILTERS);
          scrollToSection('#popular-tours');
          break;
        case 'stays':
          scrollToSection('#stays');
          break;
      }
    }, 180);
  };

  const handleConfirmReservation = (reservation: Reservation) => {
    setReservations((prev) => [reservation, ...prev]);
    if (user && user.emailVerified) {
      void saveReservation(user.uid, reservation).catch(() => {
        // Optimistic entry remains visible if network drops
      });
    }
  };

  const handleCancelReservation = (confirmationCode: string) => {
    setReservations((prev) =>
      prev.filter((item) => item.confirmationCode !== confirmationCode)
    );
    if (user && user.emailVerified) {
      void cancelReservationDoc(user.uid, confirmationCode).catch(() => {
        // Optimistic removal stays intact
      });
    }
  };

  if (activePage === 'account') {
    return (
      <AuthAccountPage
        savedCount={savedIds.length}
        tripsCount={reservations.length}
        onBack={() => setActivePage('home')}
        onOpenLegal={handleOpenLegal}
        onOpenTrips={handleOpenTrips}
        onOpenSaved={() => {
          setActivePage('home');
          if (isMobile) {
            setShowMobileIntro(false);
            handleMobileTabChange('saved');
          } else {
            setFilters({ ...DEFAULT_FILTERS, savedOnly: true });
            window.setTimeout(() => scrollToSection('#destinations'), 120);
          }
        }}
      />
    );
  }

  if (activePage === 'legal') {
    return (
      <LegalPage
        initialTab={legalTab}
        onBack={() => setActivePage('home')}
      />
    );
  }

  return (
    <div className="min-h-screen bg-white text-[#111315]">
      {/* Dedicated Mobile Splash Hero transitioning smoothly into Find The Perfect Place */}
      {isMobile && showMobileIntro && (
        <MobileLandingHero
          onGetStarted={() => {
            setShowMobileIntro(false);
            setMobileTab('home');
            window.scrollTo({ top: 0 });
          }}
          onViewTrips={() => {
            setShowMobileIntro(false);
            setMobileTab('trips');
            window.scrollTo({ top: 0 });
          }}
        />
      )}

      {/* Dedicated native-feeling Mobile App Experience (< 768px) */}
      <MobileExperience
        destinations={DESTINATIONS}
        savedIds={savedIds}
        reservations={reservations}
        activeTab={mobileTab}
        onTabChange={handleMobileTabChange}
        onToggleSave={handleToggleSave}
        onSelectDestination={handleOpenDestination}
        onCancelReservation={handleCancelReservation}
        onOpenFullMenu={() => setMenuOpen(true)}
        onShowIntro={() => setShowMobileIntro(true)}
        onOpenAccount={handleOpenAccount}
        onOpenLegal={() => handleOpenLegal('privacy')}
        userLabel={userShortLabel}
      />

      {/* Full Editorial Desktop Experience (>= 768px) */}
      <div className="hidden md:block">
        <Navbar
          onBookClick={() => handleOpenDestination('ubud-ridge-suites')}
          onOpenMenu={() => setMenuOpen(true)}
        />

        <main>
          <HeroSection onExplore={handleExploreFromHero} />
          <StatementSection />
          <PopularToursShowcase
            destinations={DESTINATIONS}
            onExploreDestination={handleOpenDestination}
            onViewAll={() => scrollToSection('#destinations')}
          />
          <ValueShowcase
            onSelectDestination={handleOpenDestination}
            onReserveClick={() => handleOpenDestination('bangli-highlands')}
          />
          <PickPlaceSection
            destinations={filteredDestinations}
            filters={filters}
            onFilterChange={handleFilterChange}
            onResetFilters={() => setFilters(DEFAULT_FILTERS)}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onOpenDestination={handleOpenDestination}
            reservationCount={reservations.length}
            onOpenTrips={handleOpenTrips}
          />
          <StaysSpotlight
            stays={featuredStays}
            onReserveStay={handleOpenDestination}
          />
          <DispatchesAndFooter
            onOpenBooking={() => handleOpenDestination('ubud-ridge-suites')}
            onOpenLegal={handleOpenLegal}
            onOpenAccount={handleOpenAccount}
          />
        </main>
      </div>

      {/* Shared GSAP Dark Full-Screen Navigation Overlay */}
      <FullscreenNav
        isOpen={menuOpen}
        destinations={DESTINATIONS}
        savedCount={savedIds.length}
        tripsCount={reservations.length}
        userLabel={userShortLabel}
        onClose={() => setMenuOpen(false)}
        onNavigate={handleMenuNavigate}
        onSelectDestination={handleOpenDestination}
      />

      {/* Mobile full-screen detail & booking sheet */}
      {isMobile && drawerMode === 'detail' && (
        <MobileDetailView
          destination={activeDestination}
          isSaved={activeDestination ? savedIds.includes(activeDestination.id) : false}
          onClose={() => setDrawerMode(null)}
          onToggleSave={handleToggleSave}
          onConfirmReservation={handleConfirmReservation}
        />
      )}

      {/* Desktop slide-over booking & trips drawer */}
      {!isMobile && (
        <BookingDrawer
          mode={drawerMode}
          destination={activeDestination}
          allDestinations={DESTINATIONS}
          savedIds={savedIds}
          reservations={reservations}
          onClose={() => setDrawerMode(null)}
          onSelectDestination={handleOpenDestination}
          onToggleSave={handleToggleSave}
          onConfirmReservation={handleConfirmReservation}
          onCancelReservation={handleCancelReservation}
        />
      )}
    </div>
  );
}
