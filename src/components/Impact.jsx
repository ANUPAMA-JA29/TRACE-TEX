import React from 'react';

import { useEffect } from "react";
import "../styles/impact.css";

const impactAreas = [
  {
    number: "01",
    category: "IDENTIFICATION",
    title: "Know what\nit is made of.",
    description:
      "AI-based textile classification helps identify material categories from fabric images, bringing greater clarity to the sorting process.",
    detail: "FROM IMAGE TO MATERIAL INSIGHT",
    visual: "impact-visual-identify",
    symbol: "◉",
  },
  {
    number: "02",
    category: "RECOVERY",
    title: "Give waste\na better direction.",
    description:
      "Material information and recycler requirements come together to support more suitable recycling and recovery recommendations.",
    detail: "FROM CLASSIFICATION TO RECOVERY",
    visual: "impact-visual-recover",
    symbol: "↗",
  },
  {
    number: "03",
    category: "TRACEABILITY",
    title: "Keep every\njourney connected.",
    description:
      "Unique batch identities and QR-based records help connect textile waste with its collection details and processing history.",
    detail: "FROM COLLECTION TO RECORD",
    visual: "impact-visual-trace",
    symbol: "⌘",
  },
];

function Impact() {
  useEffect(() => {
    const elements = document.querySelectorAll(".impact-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("impact-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 }
    );

    elements.forEach((element) => observer.observe(element));

    return () => observer.disconnect();
  }, []);

  return (
    <section className="impact-section" id="impact">

      {/* INTRODUCTION */}

      <div className="impact-intro container">
        <div className="impact-intro-top">
          <span className="eyebrow">05 / THE IMPACT</span>
          <span className="impact-side-note">
            RETHINKING THE VALUE OF TEXTILE WASTE
          </span>
        </div>

        <div className="impact-heading impact-reveal">
          <h2>
            Waste is not
            <br />
            <span>the end of the story.</span>
          </h2>

          <p>
            When materials are understood, decisions become more informed.
            TRACE-TEX connects identification, recovery and traceability
            to help textile waste find a more meaningful next step.
          </p>
        </div>

        <div className="impact-divider">
          <span>THREE WAYS WE MAKE A DIFFERENCE</span>
          <span className="impact-divider-line"></span>
          <span>01 — 03</span>
        </div>
      </div>

      {/* IMPACT AREAS */}

      <div className="impact-areas container">
        {impactAreas.map((area, index) => (
          <article
            className={`impact-card impact-reveal ${area.visual}`}
            key={area.number}
          >
            <div className="impact-card-top">
              <span className="impact-card-number">
                {area.number}
              </span>
              <span className="impact-card-category">
                {area.category}
              </span>
            </div>

            <div className="impact-card-visual">
              <div className="impact-orbit impact-orbit-one"></div>
              <div className="impact-orbit impact-orbit-two"></div>
              <div className="impact-orbit impact-orbit-three"></div>

              <span className="impact-symbol">{area.symbol}</span>

              <span className="impact-visual-caption">
                {area.detail}
              </span>
            </div>

            <div className="impact-card-content">
              <h3>
                {area.title.split("\n").map((line, lineIndex) => (
                  <span key={lineIndex}>
                    {line}
                    {lineIndex === 0 && <br />}
                  </span>
                ))}
              </h3>

              <p>{area.description}</p>

              <span className="impact-card-index">
                TRACE-TEX / {area.number}
              </span>
            </div>
          </article>
        ))}
      </div>

      {/* CLOSING STATEMENT */}

      <div className="impact-closing">
        <div className="impact-closing-inner impact-reveal">
          <span className="eyebrow">THE BIGGER PICTURE</span>

          <h3>
            Making every
            <br />
            <span>material count.</span>
          </h3>

          <p>
            A more connected approach to textile waste management,
            where every material can be better understood, every
            batch can be followed, and every recovery decision
            can be more informed.
          </p>

          <div className="impact-closing-mark">
            <span>TRACE</span>
            <span className="impact-mark-symbol">✳</span>
            <span>TEX</span>
          </div>
        </div>
      </div>

    </section>
  );
}

export default Impact;
