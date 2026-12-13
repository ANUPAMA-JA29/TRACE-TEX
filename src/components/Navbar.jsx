import React, { useState, useEffect } from 'react';
import '../styles/navbar.css';

function Navbar({ currentPath = '/', onNavigate }) {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isHomePage = currentPath === '/';

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [currentPath]);

  useEffect(() => {
    if (!menuOpen) return undefined;
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [menuOpen]);

  const closeMenu = () => setMenuOpen(false);

  const handleLinkClick = (event, path) => {
    closeMenu();
    if (onNavigate) {
      event.preventDefault();
      onNavigate(path);
    }
  };

  const useLightNavbar = !isHomePage || scrolled;

  const isQrActive =
    currentPath === '/qr-tracking' || currentPath.startsWith('/track/');
  const isRecoveryActive =
    currentPath === '/recovery-recommendation' ||
    currentPath.startsWith('/recovery-recommendation/');
  const isDirectoryActive = currentPath === '/recycler-directory';

  return (
    <header className={`navbar ${useLightNavbar ? 'navbar-scrolled' : ''}`}>
      <a
        href="/"
        className="navbar-brand"
        onClick={(e) => handleLinkClick(e, '/')}
      >
        TRACE<span>-TEX</span>
        <small>TEXTILE INTELLIGENCE</small>
      </a>

      <button
        className="menu-toggle"
        onClick={() => setMenuOpen(!menuOpen)}
        aria-label={menuOpen ? 'Close navigation' : 'Open navigation'}
        aria-expanded={menuOpen}
      >
        <span></span>
        <span></span>
      </button>

      <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'} aria-label="Primary navigation">
        <a
          href="/#journey"
          onClick={(e) => handleLinkClick(e, '/#journey')}
        >
          Our Journey
        </a>
        <a
          href="/dashboard"
          className={currentPath === '/dashboard' ? 'nav-link-active' : ''}
          aria-current={currentPath === '/dashboard' ? 'page' : undefined}
          onClick={(e) => handleLinkClick(e, '/dashboard')}
        >
          Dashboard
        </a>
        <a
          href="/upload-textile"
          className={currentPath === '/upload-textile' ? 'nav-link-active' : ''}
          aria-current={currentPath === '/upload-textile' ? 'page' : undefined}
          onClick={(e) => handleLinkClick(e, '/upload-textile')}
        >
          Upload Textile
        </a>
        <a
          href="/qr-tracking"
          className={isQrActive ? 'nav-link-active' : ''}
          aria-current={isQrActive ? 'page' : undefined}
          onClick={(e) => handleLinkClick(e, '/qr-tracking')}
        >
          QR Tracking
        </a>
        <a
          href="/recovery-recommendation"
          className={isRecoveryActive ? 'nav-link-active' : ''}
          aria-current={isRecoveryActive ? 'page' : undefined}
          onClick={(e) => handleLinkClick(e, '/recovery-recommendation')}
        >
          Recovery Recommendation
        </a>
        <a
          href="/recycler-directory"
          className={isDirectoryActive ? 'nav-link-active' : ''}
          aria-current={isDirectoryActive ? 'page' : undefined}
          onClick={(e) => handleLinkClick(e, '/recycler-directory')}
        >
          Recycler Directory
        </a>
        <a
          href={currentPath === '/upload-textile' ? '/dashboard' : '/upload-textile'}
          className="nav-cta"
          onClick={(e) =>
            handleLinkClick(
              e,
              currentPath === '/upload-textile' ? '/dashboard' : '/upload-textile'
            )
          }
        >
          {currentPath === '/upload-textile' ? 'Dashboard' : 'Register'}{' '}
          <span>↗</span>
        </a>
      </nav>
    </header>
  );
}

export default Navbar;
