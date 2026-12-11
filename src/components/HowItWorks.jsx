
import { useEffect } from "react";
import React from 'react';
import "../styles/how-it-works.css";

const steps = [
  {
    number: "01",
    title: "Collection",
    subtitle: "Where the journey begins",
    description:
      "Textile waste is gathered from garment units and collection points. Each batch enters the system with its own source and collection details.",
    image: "/images/process/collection.jpg",
    alt: "Collected textile waste and fabric bundles",
    tag: "THE BEGINNING",
  },
  {
    number: "02",
    title: "Image Acquisition",
    subtitle: "Every fabric has a visual story",
    description:
      "A textile sample is photographed or uploaded. The system checks the image so it can be used for material identification.",
    image: "/images/process/acquisition.jpg",
    alt: "A textile sample being photographed",
    tag: "IMAGE CAPTURE",
  },
  {
    number: "03",
    title: "AI Classification",
    subtitle: "Understanding what it is made of",
    description:
      "A CNN-based classification model analyses the fabric image and predicts its material category, such as cotton, polyester, nylon or wool.",
    image: "/images/process/classification.jpg",
    alt: "Close-up inspection of textile fibres",
    tag: "AI IDENTIFICATION",
  },
  {
    number: "04",
    title: "Material Verification",
    subtitle: "Confidence before decisions",
    description:
      "The prediction is evaluated for uncertainty. Low-confidence or unknown materials are flagged for further verification instead of being treated as confirmed.",
    image: "/images/process/verification.jpg",
    alt: "Textile material being examined",
    tag: "QUALITY CHECK",
  },
  {
    number: "05",
    title: "Batch Registration",
    subtitle: "Giving every batch an identity",
    description:
      "A digital record is created with a unique batch ID, material details, weight, source and collection information.",
    image: "/images/process/registration.jpg",
    alt: "Organised textile batches in storage",
    tag: "DIGITAL IDENTITY",
  },
  {
    number: "06",
    title: "Intelligent Decision",
    subtitle: "Choosing the next right step",
    description:
      "The decision engine considers the predicted material and its verification status to determine whether the batch can proceed or needs further checking.",
    image: "/images/process/decision.jpg",
    alt: "Textile waste being sorted for processing",
    tag: "DECISION ENGINE",
  },
  {
    number: "07",
    title: "Recovery Recommendation",
    subtitle: "Finding a suitable recovery path",
    description:
      "Material information is matched against recycler requirements to recommend compatible recycling and recovery pathways.",
    image: "/images/process/recovery.jpg",
    alt: "Textile fibres being processed for recycling",
    tag: "CIRCULAR RECOVERY",
  },
  {
    number: "08",
    title: "Tracking & Reports",
    subtitle: "A journey that can be followed",
    description:
      "QR codes connect physical batches to their digital records. Processing history and reports support traceability from collection to recovery.",
    image: "/images/process/tracking.jpg",
    alt: "Recycled textile yarn organised for production",
    tag: "TRACEABILITY",
  },
];

function HowItWorks() {
  useEffect(() => {
    const scenes = document.querySelectorAll(".workflow-scene");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("scene-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.18,
      }
    );

    scenes.forEach((scene) => observer.observe(scene));

    return () => observer.disconnect();
  }, []);

  return (
    <section className="how-section" id="platform">
      <div className="workflow-intro">
        <div className="workflow-intro-top">
          <span className="eyebrow">04 / THE PROCESS</span>
          <span className="workflow-intro-note">
            A smarter journey for textile waste
          </span>
        </div>

        <h2>
          From discarded fabric
          <br />
          <span>to informed recovery.</span>
        </h2>

        <p>
          A connected process that brings together image intelligence,
          material verification and digital traceability to give textile
          waste a more meaningful next step.
        </p>

        <div className="workflow-scroll-note">
          <span className="scroll-line"></span>
          <span>SCROLL TO EXPLORE THE PROCESS</span>
        </div>
      </div>

      <div className="workflow-list">
        {steps.map((step, index) => (
          <article
            className="workflow-scene"
            key={step.number}
          >
            <div className="workflow-image-wrap">
              <div className="workflow-image-reveal">
                <img
                  src={step.image}
                  alt={step.alt}
                  loading="lazy"
                />
                <span className="workflow-image-number">
                  {step.number}
                </span>
                <span className="workflow-image-tag">
                  {step.tag}
                </span>
              </div>
            </div>

            <div className="workflow-copy">
              <div className="workflow-step-meta">
                <span className="workflow-step-number">
                  {step.number}
                </span>
                <span className="workflow-step-line"></span>
                <span className="workflow-step-label">
                  STEP {step.number}
                </span>
              </div>

              <span className="workflow-subtitle">
                {step.subtitle}
              </span>

              <h3>{step.title}</h3>

              <p>{step.description}</p>

              {index !== steps.length - 1 && (
                <div className="workflow-next">
                  <span>THEN COMES THE NEXT STEP</span>
                  <span className="workflow-next-arrow">↘</span>
                </div>
              )}
            </div>
          </article>
        ))}
      </div>

      <div className="workflow-ending">
        <span className="eyebrow">ONE CONNECTED SYSTEM</span>
        <h3>
          Less uncertainty.
          <br />
          <span>More meaningful recovery.</span>
        </h3>
        <p>
          Every stage contributes to a more informed and traceable textile
          recovery process.
        </p>
      </div>
    </section>
  );
}

export default HowItWorks;
