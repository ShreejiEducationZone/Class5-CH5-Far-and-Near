import React, { useState, useCallback, useEffect } from 'react';
import { AppProvider } from './context/AppContext';
import { MascotProvider } from './context/MascotContext';
import { Sidebar } from './components/layout/Sidebar';
import { TopNavbar } from './components/layout/TopNavbar';
import { ContentArea } from './components/layout/ContentArea';
import { SplashScreen } from './components/layout/SplashScreen';
import { PointerLaser } from './components/layout/PointerLaser';

export default function App() {
  const [showSplash, setShowSplash] = useState(true);

  const handleSplashComplete = useCallback(() => {
    setShowSplash(false);
  }, []);

  useEffect(() => {
    if (!showSplash) return;
    const failsafe = window.setTimeout(() => {
      setShowSplash(false);
    }, 4000);
    return () => window.clearTimeout(failsafe);
  }, [showSplash]);

  return (
    <AppProvider>
      <MascotProvider>
        {showSplash && <SplashScreen onComplete={handleSplashComplete} />}
        <PointerLaser />
        <div className="h-dvh w-full flex bg-[#f5f6f8] font-sans text-slate-900 overflow-hidden flex-col md:flex-row">
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0 h-dvh md:h-auto overflow-hidden">
            <TopNavbar />
            <ContentArea />
          </div>
        </div>
      </MascotProvider>
    </AppProvider>
  );
}
