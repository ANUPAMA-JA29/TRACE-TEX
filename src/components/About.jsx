
import React from 'react';
import '../styles/about.css';

const capabilities = [
  {
    number: '01',
    title: 'AI Identification',
    description:
      'Camera-based textile classification identifies supported materials and detects uncertain or potentially mixed compositions.',
    label: 'INTELLIGENT ANALYSIS',
  },
  {
    number: '02',
    title: 'Digital Traceability',
    description:
      'Every registered batch receives a unique identity through QR codes, allowing its information and processing history to be tracked.',
    label: 'CONNECTED RECORDS',
  },
  {
    number: '03',
    title: 'Recovery Intelligence',
    description:
      'An intelligent decision engine evaluates material information and helps recommend compatible recycling and recovery pathways.',
    label: 'SMART RECOVERY',
  },
];

function About() {
  return (
    <section className="about-section" id="about">
      <div className="about-intro">
        <p className="eyebrow">03 / ABOUT TRACE-TEX</p>

        <h2>
          Not just identifying
          <br />
          waste. <em>Giving it direction.</em>
        </h2>

        <p className="about-intro-text">
          A smart textile waste identification and recovery
          system designed to connect artificial intelligence,
          digital traceability and intelligent decision-making.
        </p>
      </div>

      <div className="about-explanation">
        <div className="about-side-label">
          <span>THE CHALLENGE</span>
          <span>01 — 03</span>
        </div>

        <div className="about-explanation-content">
          <h3>
            Every textile has a composition.
            But not every textile comes with an identity.
          </h3>

          <p>
            Textile waste includes cotton, polyester, nylon,
            wool, silk and blended materials. When material
            information is unavailable or different fabrics
            are mixed, identifying the right composition
            becomes difficult.
          </p>

          <p>
            Traditional manual segregation can be time-consuming
            and prone to errors. Incorrect identification may
            lead to unsuitable recycling processes and missed
            recovery opportunities.
          </p>

          <p>
            TRACE-TEX aims to make this process smarter by
            combining image-based AI classification,
            digital batch identification and intelligent
            recovery recommendations.
          </p>
        </div>
      </div>

      <div className="about-structure">
        <div className="structure-heading">
          <p className="eyebrow">THE SYSTEM / THREE CONNECTED LAYERS</p>
          <h3>
            One system.
            <br />
            <em>Three capabilities.</em>
          </h3>
        </div>

        <div className="capability-list">
          {capabilities.map((item) => (
            <article className="capability-card" key={item.number}>
              <span className="capability-number">{item.number}</span>

              <div>
                <p className="capability-label">{item.label}</p>
                <h4>{item.title}</h4>
                <p className="capability-description">
                  {item.description}
                </p>
              </div>

              <span className="capability-arrow">↗</span>
            </article>
          ))}
        </div>
      </div>

      <div className="about-statement">
        <span>THE CORE IDEA</span>
        <p>
          From identifying a material to understanding where
          it belongs next — every batch deserves a traceable
          path towards recovery.
        </p>
      </div>
    </section>
  );
}

export default About;
