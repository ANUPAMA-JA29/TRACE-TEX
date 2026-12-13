
import React, { useEffect } from 'react';
import '../styles/footer.css';

function Footer({ onNavigate }) {
  useEffect(() => {
    const elements = document.querySelectorAll('.footer-reveal');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('footer-visible');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  const handleNavigation = (event, path) => {
    if (onNavigate) {
      event.preventDefault();
      onNavigate(path);
    }
  };

  return (
    <footer className="site-footer">
      <div className="footer-main container">

        <div className="footer-brand footer-reveal">
          <a
            href="/"
            className="footer-logo"
            onClick={(e) => handleNavigation(e, '/')}
          >
            TRACE<span>-TEX</span>
          </a>

          <p className="footer-tagline">TEXTILE INTELLIGENCE</p>

          <p className="footer-description">
            Giving discarded textiles a new direction through intelligent
            identification, digital traceability, and responsible recovery.
          </p>

          <span className="footer-brand-note">
            Designed for a more circular textile future.
          </span>
        </div>

        <div className="footer-links-group footer-reveal">
          <h3>Explore</h3>
          <a href="/#journey" onClick={(e) => handleNavigation(e, '/#journey')}>
            Our Journey
          </a>
          <a href="/#about" onClick={(e) => handleNavigation(e, '/#about')}>
            About Us
          </a>
          <a href="/#platform" onClick={(e) => handleNavigation(e, '/#platform')}>
            How It Works
          </a>
          <a href="/#impact" onClick={(e) => handleNavigation(e, '/#impact')}>
            Our Impact
          </a>
        </div>

        <div className="footer-links-group footer-reveal">
          <h3>Platform</h3>
          <a href="/dashboard" onClick={(e) => handleNavigation(e, '/dashboard')}>
            Dashboard
          </a>
          <a
            href="/upload-textile"
            onClick={(e) => handleNavigation(e, '/upload-textile')}
          >
            Upload Textile
          </a>
          <a
            href="/qr-tracking"
            onClick={(e) => handleNavigation(e, '/qr-tracking')}
          >
            QR Tracking
          </a>
          <a
            href="/recovery-recommendation"
            onClick={(e) => handleNavigation(e, '/recovery-recommendation')}
          >
            Recovery Recommendation
          </a>
          <a
            href="/recycler-directory"
            onClick={(e) => handleNavigation(e, '/recycler-directory')}
          >
            Recycler Directory
          </a>
        </div>

        <div className="footer-closing footer-reveal">
          <span className="footer-eyebrow">A NEW LIFE FOR EVERY FIBRE</span>
          <h2>
            The end of waste
            <br />
            is the beginning
            <br />
            of <em>something new.</em>
          </h2>
          <span className="footer-decoration">✳</span>
        </div>

      </div>

      <div className="footer-bottom container">
        <span>© {new Date().getFullYear()} TRACE-TEX</span>
        <span>Rethinking textile waste. Reimagining tomorrow.</span>
        <a
          href="/"
          onClick={(e) => handleNavigation(e, '/')}
          className="footer-back-top"
        >
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}

export default Footer;
