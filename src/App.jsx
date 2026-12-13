import React, { useCallback, useEffect, useState } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import TextileJourney from './components/TextileJourney';
import Dashboard from './pages/Dashboard';
import UploadTextile from './pages/UploadTextile';
import QRTracking from './pages/QRTracking';
import BatchDetails from './pages/BatchDetails';
import RecoveryRecommendation from './pages/RecoveryRecommendation';
import RecommendationDetails from './pages/RecommendationDetails';
import RecyclerDirectory from './pages/RecyclerDirectory';
import './styles/global.css';
import About from './components/About';
import HowItWorks from './components/HowItWorks';
import Impact from "./components/Impact";
import PlatformModules from './components/PlatformModules';
import Footer from './components/Footer';
function normalizePath(pathname) {
  if (!pathname || pathname === '/') return '/';
  return pathname.replace(/\/+$/, '') || '/';
}

function App() {
  const [currentPath, setCurrentPath] = useState(() =>
    normalizePath(window.location.pathname)
  );

  useEffect(() => {
    const handlePopState = () => {
      setCurrentPath(normalizePath(window.location.pathname));
    };

    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  const navigate = useCallback((target) => {
    if (!target) return;

    if (target.startsWith('/#') || target.startsWith('#')) {
      const hash = target.startsWith('/#') ? target.slice(1) : target;
      if (normalizePath(window.location.pathname) !== '/') {
        window.history.pushState({}, '', `/${hash}`);
        setCurrentPath('/');
        window.setTimeout(() => {
          const el = document.querySelector(hash);
          if (el) el.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        window.history.pushState({}, '', `/${hash}`);
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }
      return;
    }

    const nextPath = normalizePath(target);
    if (normalizePath(window.location.pathname) !== nextPath) {
      window.history.pushState({}, '', nextPath);
      setCurrentPath(nextPath);
    }
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, []);

  const renderPage = () => {
    if (currentPath === '/dashboard') {
      return <Dashboard onNavigate={navigate} />;
    }
    if (currentPath === '/upload-textile') {
      return <UploadTextile onNavigate={navigate} />;
    }
    if (currentPath === '/qr-tracking') {
      return <QRTracking onNavigate={navigate} />;
    }
    if (currentPath.startsWith('/track/')) {
      const batchId = decodeURIComponent(currentPath.slice('/track/'.length));
      return <BatchDetails batchId={batchId} onNavigate={navigate} />;
    }
    if (currentPath === '/recovery-recommendation') {
      return <RecoveryRecommendation onNavigate={navigate} />;
    }
    if (currentPath.startsWith('/recovery-recommendation/')) {
      const batchId = decodeURIComponent(
        currentPath.slice('/recovery-recommendation/'.length)
      );
      return <RecommendationDetails batchId={batchId} onNavigate={navigate} />;
    }
    if (currentPath === '/recycler-directory') {
      return <RecyclerDirectory onNavigate={navigate} />;
    }
    return (
     <>
  <Hero />
  <PlatformModules onNavigate={navigate} />
  <TextileJourney />
  <About />
  <HowItWorks />
  <Impact />
</>
    );
  };

  return (
  <>
    <Navbar currentPath={currentPath} onNavigate={navigate} />
    <main>{renderPage()}</main>
    <Footer onNavigate={navigate} />
  </>
);
}

export default App;
