
import React from 'react';
import '../styles/hero.css';

function Hero() {
  return (
    <section className="hero" id="home">
      <video
        className="hero-video"
        autoPlay
        muted
        loop
        playsInline
        preload="metadata"
        aria-hidden="true"
      >
        <source src="/videos/hero-demo.mp4" type="video/mp4" />
      </video>

      <div className="hero-overlay"></div>

      <div className="hero-content">
        <p className="hero-eyebrow">
          A NEW PERSPECTIVE ON TEXTILE WASTE
        </p>

        <h1>
          Every Fabric
          <br />
          Has a <em>Next Life.</em>
        </h1>

        <p className="hero-description">
          From discarded textiles to meaningful possibilities.
          Discover a smarter way to trace, understand and transform
          textile waste.
        </p>

        <a href="#journey" className="hero-link">
          Discover the journey
          <span>↗</span>
        </a>
      </div>

      <div className="hero-bottom">
        <span>RETHINK. RECOVER. REIMAGINE.</span>
        <span>01 — THE BEGINNING</span>
      </div>

      <div className="hero-scroll">
        <span>SCROLL TO EXPLORE</span>
        <div className="scroll-line"></div>
      </div>
    </section>
  );
}

export default Hero;
