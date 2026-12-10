import React, { useState } from "react";
import ReactorScene from "./components/ReactorScene.jsx";
import {
  AboutSection,
  ContactSection,
  InterestsSection,
  PortfolioStrip,
  ProjectsSection,
  SkillsSection,
} from "./components/PortfolioSections.jsx";
import { portfolioProfile } from "./portfolioData.js";

const navigation = [
  { label: "Home", href: "#home" },
  { label: "About", href: "#about" },
  { label: "Skills", href: "#skills" },
  { label: "Projects", href: "#projects" },
  { label: "Interests", href: "#interests" },
  { label: "Contact", href: "#contact" },
];

function App() {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <main className="page-shell">
      <div className="ambient ambient-left" aria-hidden="true" />
      <div className="ambient ambient-right" aria-hidden="true" />

      <header className="site-header">
        <a className="brand" href="#home" aria-label={`${portfolioProfile.name} home`} onClick={() => setMenuOpen(false)}>
          <span className="brand-mark" aria-hidden="true">
            <span />
          </span>
          <span className="brand-name">JANE ROSE</span>
          <span className="brand-divider" />
          <span className="brand-caption">IS PORTFOLIO</span>
        </a>

        <nav className={`main-nav${menuOpen ? " is-open" : ""}`} id="main-navigation" aria-label="Main navigation">
          {navigation.map((item) => (
            <a href={item.href} key={item.href} onClick={() => setMenuOpen(false)}>{item.label}</a>
          ))}
        </nav>

        <a className="header-link" href="#contact" onClick={() => setMenuOpen(false)}>
          Let&apos;s connect <span aria-hidden="true">↗</span>
        </a>
        <button
          className={`menu-toggle${menuOpen ? " is-open" : ""}`}
          type="button"
          aria-label={menuOpen ? "Close navigation" : "Open navigation"}
          aria-expanded={menuOpen}
          aria-controls="main-navigation"
          onClick={() => setMenuOpen((open) => !open)}
        >
          <span />
          <span />
        </button>
      </header>

      <section className="hero" id="home">
        <div className="hero-copy">
          <p className="eyebrow"><span /> INFORMATION SYSTEMS / BSIS 4-1</p>
          <h1>
            JANE ROSE
            <br />
            <span>MARANA TADEO</span>
          </h1>
          <p className="hero-role">Information Systems Student <span>|</span> Aspiring IT Professional</p>
          <p className="hero-description">
            {portfolioProfile.introduction}
          </p>
          <div className="hero-actions">
            <a className="button button-primary" href="#projects">
              Explore My Projects <span aria-hidden="true">↗</span>
            </a>
            <a className="button button-quiet" href="#about">
              About Me <span className="play-icon" aria-hidden="true">↘</span>
            </a>
          </div>
          <div className="hero-footnote">
            <span className="footnote-line" />
            <span>LEARNING / BUILDING / EXPLORING</span>
          </div>
        </div>

        <div className="reactor-stage">
          <div className="stage-grid" aria-hidden="true" />
          <div className="stage-orbit stage-orbit-one" aria-hidden="true" />
          <div className="stage-orbit stage-orbit-two" aria-hidden="true" />
          <ReactorScene />
          <div className="drag-hint" aria-hidden="true">DRAG TO ROTATE <span>↗</span></div>
          <div className="reactor-label reactor-label-top" aria-hidden="true">
            <span className="label-dot" />
            <span>JANE / PORTFOLIO</span>
          </div>
          <div className="reactor-label reactor-label-bottom" aria-hidden="true">
            <span>BUILDING WITH CURIOSITY</span>
            <span className="label-value">BSIS 4-1 <i /></span>
          </div>
          <div className="stage-coordinate" aria-hidden="true">DASMARIÑAS / CAVITE</div>
        </div>
      </section>

      <PortfolioStrip />
      <AboutSection />
      <SkillsSection />
      <ProjectsSection />
      <InterestsSection />
      <ContactSection />

      <footer className="site-footer">
        <a href="#home">JANE ROSE MARANA TADEO</a>
        <span>INFORMATION SYSTEMS / ASPIRING IT PROFESSIONAL</span>
        <a href="#home" className="back-to-top">BACK TO TOP <span aria-hidden="true">↑</span></a>
      </footer>
    </main>
  );
}

export default App;
