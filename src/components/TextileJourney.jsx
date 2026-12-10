
import React, { useEffect, useState } from 'react';
import '../styles/journey.css';

const stages = [
  {
    number: '01',
    label: 'THE BEGINNING',
    title: 'Every discarded fabric has a story.',
    description:
      'A garment reaches the end of its first life. Instead of becoming another forgotten piece of waste, it enters a journey towards a more meaningful future.',
     image: '/images/journey/discarded.jpg',
    tag: 'POST-CONSUMER TEXTILES',
  },
  {
    number: '02',
    label: 'COLLECTION',
    title: 'The first step is giving it a place.',
    description:
      'Textile waste is collected and brought into a traceable system. What was once scattered and overlooked becomes part of a connected process.',
      image: '/images/journey/collection.jpg',
    tag: 'RESPONSIBLE COLLECTION',
  },
  {
    number: '03',
    label: 'IDENTIFICATION',
    title: 'Understanding what each fibre holds.',
    description:
      'Materials are identified and their characteristics are understood. Knowing what a textile is made of helps determine what can happen next.',
      image: '/images/journey/identification.jpg',
    tag: 'MATERIAL IDENTIFICATION',
  },
  {
    number: '04',
    label: 'SORTING',
    title: 'Different fibres. Different possibilities.',
    description:
      'Textiles are sorted according to their material and condition, helping direct each piece towards its most suitable recovery pathway.',
      image: '/images/journey/sorting.jpg',
    tag: 'INTELLIGENT SORTING',
  },
  {
    number: '05',
    label: 'A NEW BEGINNING',
    title: 'Waste becomes possibility.',
    description:
      'Through reuse, recycling and responsible recovery, discarded textiles can find new purpose. The journey does not end here.',
     image: '/images/journey/reborn.jpg',
    tag: 'CIRCULAR FUTURE',
  },
];

function TextileJourney() {
  const [activeStage, setActiveStage] = useState(0);

  useEffect(() => {
    const sections = document.querySelectorAll('.journey-chapter');

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.dataset.index);
            setActiveStage(index);
          }
        });
      },
      {
        threshold: 0.55,
      }
    );

    sections.forEach((section) => observer.observe(section));

    return () => observer.disconnect();
  }, []);

  const currentStage = stages[activeStage];

  return (
    <section className="journey-section" id="journey">
      <div className="journey-intro">
        <p className="eyebrow">THE FABRIC JOURNEY / 01—05</p>
        <h2>
          From what we
          <br />
          <em>discard</em> to what
          <br />
          we discover.
        </h2>
        <p>
          A closer look at the journey of textile waste —
          and the possibilities hidden within every fibre.
        </p>
      </div>

      <div className="journey-layout">
        <div className="journey-stories">
          {stages.map((stage, index) => (
            <article
              className={`journey-chapter ${
                activeStage === index ? 'chapter-active' : ''
              }`}
              data-index={index}
              key={stage.number}
            >
              <span className="chapter-number">{stage.number} / 05</span>
              <p className="eyebrow">{stage.label}</p>
              <h3>{stage.title}</h3>
              <p className="chapter-description">
                {stage.description}
              </p>
            </article>
          ))}
        </div>

        <div className="journey-visual">
          <div className="visual-topline">
            <span>TRACE-TEX / PROCESS</span>
            <span>{currentStage.number} — 05</span>
          </div>

        <div className="journey-image-frame">
  <img
    key={currentStage.image}
    src={currentStage.image}
    alt={currentStage.tag}
    className="journey-image"
  />

  <div className="image-overlay"></div>

  <span className="image-caption">
    {currentStage.tag}
  </span>
</div>

          <div className="visual-bottomline">
            <span>{currentStage.tag}</span>
            <span>THE NEXT LIFE PROJECT</span>
          </div>

          <div className="journey-progress">
            <div className="progress-track">
              <div
                className="progress-fill"
                style={{
                  height: `${((activeStage + 1) / stages.length) * 100}%`,
                }}
              ></div>
            </div>
            <span>0{activeStage + 1}</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default TextileJourney;
