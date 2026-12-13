import React, { useEffect, useRef, useState } from 'react';
import '../styles/platform-modules.css';

const platformModules = [
  {
    number: '01',
    symbol: '▦',
    title: 'Dashboard',
    description: 'A central space to view textile activity, batches and platform updates.',
    status: 'Available',
    path: '/dashboard',
    available: true,
  },
  {
    number: '02',
    symbol: '↑',
    title: 'Upload Textile',
    description: 'Submit textile images and begin the material identification process.',
    status: 'Available',
    path: '/upload-textile',
    available: true,
  },
  {
    number: '03',
    symbol: '◈',
    title: 'Classification Result',
    description: 'Explore predicted textile materials and their classification details.',
    status: 'In development',
    path: null,
    available: false,
  },
  {
    number: '04',
    symbol: '▤',
    title: 'Batch Management',
    description: 'Organise textile batches and keep their collection details together.',
    status: 'In development',
    path: null,
    available: false,
  },
  {
    number: '05',
    symbol: '⌗',
    title: 'QR Tracking',
    description: 'Follow textile batches through their processing and recovery journey.',
    status: 'Available',
    path: '/qr-tracking',
    available: true,
  },
  {
    number: '06',
    symbol: '↗',
    title: 'Recovery Recommendation',
    description: 'Discover suitable recovery and recycling pathways for identified materials.',
    status: 'Available',
    path: '/recovery-recommendation',
    available: true,
  },
];

function PlatformModules({ onNavigate }) {
  const sectionRef = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12 }
    );

    observer.observe(section);

    return () => observer.disconnect();
  }, []);

  return (
    <section
      id="explore"
      className={`platform-section ${visible ? 'platform-visible' : ''}`}
      ref={sectionRef}
    >
      <div className="platform-container">

        <div className="platform-heading">
          <div>
            <span className="platform-eyebrow">EXPLORE THE PLATFORM · 01—06</span>
            <h2>
              One platform.
              <br />
              <em>Many possibilities.</em>
            </h2>
          </div>

          <p className="platform-intro">
            From the first textile image to its next life, explore the tools
            that make intelligent textile recovery possible.
          </p>
        </div>

        <div className="platform-grid">
          {platformModules.map((module) => (
            module.available ? (
              <button
                key={module.number}
                className="platform-card platform-card-active"
                onClick={() => onNavigate?.(module.path)}
                type="button"
              >
                <span className="platform-card-top">
                  <span className="platform-number">{module.number}</span>
                  <span className="platform-symbol">{module.symbol}</span>
                </span>

                <span className="platform-card-content">
                  <span className="platform-status available">
                    <span className="status-dot"></span>
                    {module.status}
                  </span>

                  <span className="platform-card-title">{module.title}</span>
                  <span className="platform-card-description">
                    {module.description}
                  </span>
                </span>

                <span className="platform-card-bottom">
                  <span>Explore module</span>
                  <span className="platform-arrow">↗</span>
                </span>
              </button>
            ) : (
              <article
                key={module.number}
                className="platform-card platform-card-upcoming"
              >
                <div className="platform-card-top">
                  <span className="platform-number">{module.number}</span>
                  <span className="platform-symbol">{module.symbol}</span>
                </div>

                <div className="platform-card-content">
                  <span className="platform-status upcoming">
                    <span className="status-dot"></span>
                    {module.status}
                  </span>

                  <h3 className="platform-card-title">{module.title}</h3>
                  <p className="platform-card-description">
                    {module.description}
                  </p>
                </div>

                <div className="platform-card-bottom">
                  <span>Coming soon</span>
                  <span className="platform-arrow">✳</span>
                </div>
              </article>
            )
          ))}
        </div>

        <div className="platform-footer">
          <span>TRACE-TEX / PLATFORM OVERVIEW</span>
          <span>DESIGNED FOR A MORE CIRCULAR FUTURE ↗</span>
        </div>

      </div>
    </section>
  );
}

export default PlatformModules;