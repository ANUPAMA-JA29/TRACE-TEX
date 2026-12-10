
import React, { useState, useEffect } from 'react';
import '../styles/navbar.css';

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 50);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className={`navbar ${scrolled ? 'navbar-scrolled' : ''}`}>
      <a href="#home" className="navbar-brand" onClick={closeMenu}>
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

      <nav className={menuOpen ? 'nav-links nav-open' : 'nav-links'}>
        <a href="#about" onClick={closeMenu}>About</a>
        <a href="#journey" onClick={closeMenu}>Our Journey</a>
        <a href="#features" onClick={closeMenu}>Platform</a>
        <a href="#impact" onClick={closeMenu}>Impact</a>
        <a href="#journey" className="nav-cta" onClick={closeMenu}>
          Explore <span>↗</span>
        </a>
      </nav>
    </header>
  );
}

export default Navbar;
