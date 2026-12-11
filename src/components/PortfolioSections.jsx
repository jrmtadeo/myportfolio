import React, { useRef, useState } from "react";
import CasmecPortal from "./CasmecPortal.jsx";
import PosDemo from "./PosDemo.jsx";
import { careerInterests, portfolioProfile, projects, skillGroups } from "../portfolioData.js";

const publicAssetUrl = (path) => `${import.meta.env.BASE_URL}${path}`;

function SectionHeading({ number, eyebrow, title, description }) {
  return (
    <div className="section-heading">
      <div className="section-heading-meta">
        <span className="section-number">{number}</span>
        <span className="section-eyebrow">{eyebrow}</span>
      </div>
      <div className="section-heading-copy">
        <h2>{title}</h2>
        {description && <p>{description}</p>}
      </div>
    </div>
  );
}

function SkillIcon({ name }) {
  const shapes = {
    code: (
      <>
        <path d="m8 7-5 5 5 5M16 7l5 5-5 5M14 4l-4 16" />
      </>
    ),
    database: (
      <>
        <ellipse cx="12" cy="5" rx="8" ry="3" />
        <path d="M4 5v14c0 1.7 3.6 3 8 3s8-1.3 8-3V5M4 12c0 1.7 3.6 3 8 3s8-1.3 8-3" />
      </>
    ),
    analytics: (
      <>
        <path d="M4 19V5M4 19h17M8 16v-4m5 4V8m5 8v-7" />
        <path d="m7 9 4-3 4 2 4-4" />
      </>
    ),
    systems: (
      <>
        <rect x="8" y="8" width="8" height="8" rx="1.5" />
        <path d="M10 2v4m4-4v4M10 18v4m4-4v4M2 10h4m-4 4h4m12-4h4m-4 4h4" />
        <path d="M11 11h2v2h-2z" />
      </>
    ),
    tools: (
      <>
        <path d="m14 7 3-3a5 5 0 0 1-6 6L5 16a2.1 2.1 0 0 0 3 3l6-6a5 5 0 0 1 6-6l-3 3-3-3Z" />
        <path d="m5 5 4 4" />
      </>
    ),
  };

  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none">
      <g stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="1.5">
        {shapes[name]}
      </g>
    </svg>
  );
}

export function AboutSection() {
  return (
    <section className="portfolio-section about-section" id="about">
      <SectionHeading
        number="01"
        eyebrow="A LITTLE ABOUT ME"
        title={<>Curious by nature.<br /><span>Systems-minded by study.</span></>}
        description="A little context on what I’m learning, where I’m learning it, and how I approach technology."
      />

      <div className="about-layout">
        <div className="about-copy">
          <p>
            Hello! I&apos;m Jane Rose Marana Tadeo, a fourth-year Bachelor of Science in
            Information Systems student at Kolehiyo ng Lungsod ng Dasmariñas.
          </p>
          <p>
            I am an enthusiastic and adaptable aspiring IT professional who enjoys
            exploring technologies, learning new tools, and developing solutions that
            combine technology, creativity, and practical problem-solving.
          </p>
          <p>
            Throughout my academic journey, I have explored different areas of
            technology, including application development, database management, web
            development, business intelligence, data analytics, and system design.
          </p>
          <p>
            I enjoy discovering how different technologies work together to create
            meaningful and functional solutions. I am always open to learning,
            experimenting, and challenging myself with new ideas.
          </p>
        </div>

        <aside className="education-card" aria-labelledby="education-title">
          <div className="education-card-top">
            <span className="education-mark" aria-hidden="true">JR</span>
            <span className="education-label">ACADEMIC BACKGROUND</span>
          </div>
          <p className="education-status"><span /> CURRENTLY STUDYING</p>
          <h3 id="education-title">{portfolioProfile.degree}</h3>
          <p className="education-school">{portfolioProfile.university}</p>
          <div className="education-details">
            <span>{portfolioProfile.section}</span>
            <span>Fourth year</span>
          </div>
          <div className="education-location">
            <span aria-hidden="true">⌖</span>
            {portfolioProfile.location}
          </div>
        </aside>
      </div>
    </section>
  );
}

export function SkillsSection() {
  const [activeGroup, setActiveGroup] = useState(skillGroups[0].id);
  const selectedGroup = skillGroups.find((group) => group.id === activeGroup);

  return (
    <section className="portfolio-section skills-section" id="skills">
      <SectionHeading
        number="02"
        eyebrow="TOOLS I’M LEARNING WITH"
        title={<>A toolkit that keeps<br /><span>growing with me.</span></>}
        description="Explore the areas I’ve studied and the technologies I’ve worked with. No proficiency percentages—just the skills themselves."
      />

      <div className="skills-explorer">
        <div className="skill-category-grid" role="tablist" aria-label="Technical skill categories">
          {skillGroups.map((group) => (
            <button
              className={`skill-category${activeGroup === group.id ? " is-active" : ""}`}
              id={`skill-tab-${group.id}`}
              key={group.id}
              type="button"
              role="tab"
              aria-selected={activeGroup === group.id}
              aria-controls="skill-panel"
              onClick={() => setActiveGroup(group.id)}
            >
              <span className="skill-icon"><SkillIcon name={group.icon} /></span>
              <span className="skill-category-name">{group.label}</span>
              <span className="skill-category-count">{String(group.skills.length).padStart(2, "0")} ITEMS</span>
              <span className="skill-category-arrow" aria-hidden="true">↗</span>
            </button>
          ))}
        </div>

        <div
          className="skill-panel"
          id="skill-panel"
          role="tabpanel"
          aria-labelledby={`skill-tab-${selectedGroup.id}`}
        >
          <div className="skill-panel-heading">
            <span className="skill-panel-glyph"><SkillIcon name={selectedGroup.icon} /></span>
            <div>
              <span className="panel-overline">SKILL CATEGORY / {String(skillGroups.indexOf(selectedGroup) + 1).padStart(2, "0")}</span>
              <h3>{selectedGroup.label}</h3>
            </div>
          </div>
          <div className="skill-chip-list">
            {selectedGroup.skills.map((skill) => (
              <span className="skill-chip" key={skill}>{skill}</span>
            ))}
          </div>
          <p className="skill-panel-note">
            <span className="status-pulse" />
            A growing part of my Information Systems toolkit
          </p>
        </div>
      </div>
    </section>
  );
}

function ProjectCard({ project, onOpen }) {
  const previewFeatures = project.features?.slice(0, project.featured ? 4 : 3) ?? [];

  return (
    <article className={`project-card${project.featured ? " project-card-featured" : ""}${project.upcoming ? " project-card-upcoming" : ""}`}>
      <button
        className="project-card-button"
        type="button"
        onClick={() => onOpen(project)}
        aria-label={`View details for ${project.title}`}
      >
        <span className="project-card-top">
          <span className="project-number">PROJECT / {project.number}</span>
          {project.featured ? (
            <span className="featured-badge"><span /> FEATURED</span>
          ) : project.status ? (
            <span className={`project-status${project.upcoming ? " status-coming" : ""}`}>{project.status}</span>
          ) : (
            <span className="project-kicker">{project.kicker}</span>
          )}
        </span>
        <span className="project-card-content">
          {project.featured && <span className="project-kicker">MATERNITY MONITORING / CHO III</span>}
          <span className="project-title">{project.title}</span>
          {project.description && <span className="project-description">{project.description}</span>}
          {previewFeatures.length > 0 && (
            <span className="project-feature-preview">
              {previewFeatures.map((feature) => <span key={feature}>{feature}</span>)}
            </span>
          )}
          {project.technologies.length > 0 && (
            <span className="project-tags">
              {project.technologies.slice(0, project.featured ? 5 : 4).map((technology) => (
                <span className="project-tag" key={technology}>{technology}</span>
              ))}
              {project.technologies.length > (project.featured ? 5 : 4) && (
                <span className="project-tag project-tag-more">+{project.technologies.length - (project.featured ? 5 : 4)}</span>
              )}
            </span>
          )}
        </span>
        <span className="project-card-bottom">
          <span>{project.upcoming ? "VIEW STATUS" : "EXPLORE PROJECT"}</span>
          <span className="project-arrow" aria-hidden="true">↗</span>
        </span>
      </button>
    </article>
  );
}

function ProjectDialog({ project, dialogRef, onClose, onOpenCasmec, onOpenPos }) {
  return (
    <dialog
      className="project-dialog"
      ref={dialogRef}
      aria-labelledby="project-dialog-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === dialogRef.current) dialogRef.current.close();
      }}
    >
      {project && (
        <div className="project-dialog-content">
          <div className="dialog-topline">
            <span>PROJECT / {project.number}</span>
            <button className="dialog-close" type="button" onClick={() => dialogRef.current.close()} aria-label="Close project details">
              ×
            </button>
          </div>
          <h2 id="project-dialog-title">{project.title}</h2>
          {project.status && <p className={`dialog-status${project.upcoming ? " status-coming" : ""}`}>{project.status}</p>}
          {project.description && <p className="dialog-description">{project.description}</p>}
          {project.datasetNote && <p className="dataset-note">{project.datasetNote}</p>}
          {project.technologies.length > 0 && (
            <div className="dialog-block">
              <h3>TECHNOLOGIES</h3>
              <div className="project-tags">
                {project.technologies.map((technology) => <span className="project-tag" key={technology}>{technology}</span>)}
              </div>
            </div>
          )}
          {project.features?.length > 0 && (
            <div className="dialog-block">
              <h3>FEATURES</h3>
              <ul className="dialog-feature-list">
                {project.features.map((feature) => <li key={feature}>{feature}</li>)}
              </ul>
            </div>
          )}
          {project.liveCasmec && (
            <div className="dialog-block">
              <h3>LIVE PREVIEW</h3>
              <p className="dialog-description">
                Open the MySQL-backed portal and switch between Admin / Front Desk, Doctor, and Patient views.
              </p>
              <button className="dialog-casmec-button" type="button" onClick={onOpenCasmec}>
                Open live CASMEC <span aria-hidden="true">↗</span>
              </button>
              <a className="dialog-casmec-repository" href={project.repositoryUrl} target="_blank" rel="noreferrer">
                View CASMEC repository <span aria-hidden="true">↗</span>
              </a>
              <a className="dialog-casmec-repository" href={project.downloadUrl} download>
                Download CASMEC + database ZIP <span aria-hidden="true">↓</span>
              </a>
            </div>
          )}
          {project.livePos && (
            <div className="dialog-block">
              <h3>INTERACTIVE DEMO</h3>
              <p className="dialog-description">
                Explore a portfolio-safe recreation of the POS interface using simulated products, users, discounts, and transactions.
              </p>
              <button className="dialog-casmec-button" type="button" onClick={onOpenPos}>
                Open POS demo <span aria-hidden="true">↗</span>
              </button>
              <a className="dialog-casmec-repository" href={project.repositoryUrl} target="_blank" rel="noreferrer">
                View POS repository <span aria-hidden="true">↗</span>
              </a>
              <p className="dataset-note">{project.demoNote}</p>
            </div>
          )}
          {project.liveDasmom && (
            <div className="dialog-block">
              <h3>PUBLIC DEMO</h3>
              <p className="dialog-description">{project.demoNote}</p>
              <p className="privacy-note">{project.privacyNote}</p>
              <a
                className="dialog-casmec-button"
                href={project.liveDemoUrl}
                target="_blank"
                rel="noreferrer"
              >
                Open DASMOM demo <span aria-hidden="true">↗</span>
              </a>
              <a className="dialog-casmec-repository" href={project.repositoryUrl} target="_blank" rel="noreferrer">
                View demo repository <span aria-hidden="true">↗</span>
              </a>
            </div>
          )}
          {project.livePowerBi && (
            <div className="dialog-block">
              <h3>DASHBOARD PREVIEW</h3>
              <figure className="powerbi-preview">
                <img
                  src={publicAssetUrl(project.previewImage)}
                  alt="Supply chain analytics dashboard showing sales, orders, delivery, logistics, and supplier metrics"
                />
                <figcaption>Static preview from the Power BI report.</figcaption>
              </figure>
            </div>
          )}
          {project.livePowerBi && (
            <div className="dialog-block">
              <h3>REPORT PAGES</h3>
              <ul className="dialog-feature-list">
                {project.reportPages.map((page) => <li key={page}>{page}</li>)}
              </ul>
              <h3 className="powerbi-dax-heading">DAX &amp; SEMANTIC MODEL</h3>
              <p className="dialog-description">
                The DAX measures and data model are embedded in the Power BI file.
                Download it and open it in Power BI Desktop to inspect the formulas
                and interact with the report; this website preview is a screenshot.
              </p>
              <a
                className="dialog-casmec-button"
                href={publicAssetUrl(project.downloadUrl)}
                download={project.downloadName}
              >
                Download Power BI file <span aria-hidden="true">↓</span>
              </a>
            </div>
          )}
          <div className="dialog-footer">
            <span>JANE ROSE MARANA TADEO / PORTFOLIO</span>
            <button className="dialog-done" type="button" onClick={() => dialogRef.current.close()}>
              Close details <span aria-hidden="true">×</span>
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

export function ProjectsSection() {
  const [selectedProject, setSelectedProject] = useState(null);
  const dialogRef = useRef(null);
  const casmecDialogRef = useRef(null);
  const posDialogRef = useRef(null);

  const openProject = (project) => {
    setSelectedProject(project);
    if (!dialogRef.current.open) dialogRef.current.showModal();
  };

  const openCasmec = () => {
    dialogRef.current.close();
    casmecDialogRef.current.showModal();
  };

  const openPos = () => {
    dialogRef.current.close();
    posDialogRef.current.showModal();
  };

  return (
    <section className="portfolio-section projects-section" id="projects">
      <SectionHeading
        number="03"
        eyebrow="SELECTED WORK"
        title={<>Projects shaped by<br /><span>curiosity and practice.</span></>}
        description="A mix of academic work and systems I’ve developed while exploring Information Systems."
      />

      <div className="projects-intro-line">
        <span><span className="status-pulse" /> FIVE PROJECTS / ONE LEARNING JOURNEY</span>
        <span>SELECT A CARD TO VIEW DETAILS <i aria-hidden="true">↘</i></span>
      </div>

      <div className="project-grid">
        {projects.map((project) => (
          <ProjectCard key={project.number} project={project} onOpen={openProject} />
        ))}
      </div>

      <ProjectDialog
        project={selectedProject}
        dialogRef={dialogRef}
        onClose={() => setSelectedProject(null)}
        onOpenCasmec={openCasmec}
        onOpenPos={openPos}
      />
      <CasmecPortal dialogRef={casmecDialogRef} onClose={() => {}} />
      <PosDemo dialogRef={posDialogRef} onClose={() => {}} />
    </section>
  );
}

export function InterestsSection() {
  return (
    <section className="portfolio-section interests-section" id="interests">
      <SectionHeading
        number="04"
        eyebrow="DIRECTIONS I’M EXPLORING"
        title={<>Interests for the<br /><span>road ahead.</span></>}
        description="Career interests—not claims of professional experience. These are areas I’m curious to keep learning about."
      />

      <div className="interest-grid">
        {careerInterests.map((interest, index) => (
          <article className="interest-card" key={interest}>
            <span className="interest-index">{String(index + 1).padStart(2, "0")}</span>
            <span className="interest-name">{interest}</span>
            <span className="interest-mark" aria-hidden="true">↗</span>
          </article>
        ))}
      </div>
    </section>
  );
}

export function ContactSection() {
  const contactItems = [
    {
      label: "EMAIL",
      value: "jrmtadeo@kld.edu.ph",
      href: "mailto:jrmtadeo@kld.edu.ph",
    },
    {
      label: "GITHUB",
      value: "github.com/jrmtadeo",
      href: "https://github.com/jrmtadeo",
    },
  ];

  return (
    <section className="contact-section" id="contact">
      <div className="contact-orbit contact-orbit-one" aria-hidden="true" />
      <div className="contact-orbit contact-orbit-two" aria-hidden="true" />
      <div className="contact-content">
        <div className="section-heading-meta">
          <span className="section-number">05</span>
          <span className="section-eyebrow">OPEN TO CONNECTION</span>
        </div>
        <h2>Let&apos;s connect<span>.</span></h2>
        <p>
          Have an opportunity, a project idea, or a shared interest in technology?
          I&apos;d be glad to connect.
        </p>
        <div className="contact-placeholders">
          {contactItems.map((item) => (
            <a className="contact-placeholder" href={item.href} key={item.label}>
              <span className="contact-label">{item.label}</span>
              <span className="contact-value">{item.value}</span>
              <span className="placeholder-mark" aria-hidden="true">↗</span>
            </a>
          ))}
        </div>
        <p className="contact-note">EMAIL / GITHUB</p>
      </div>
    </section>
  );
}

export function PortfolioStrip() {
  const facts = [
    { value: "FOURTH YEAR", label: "ACADEMIC LEVEL" },
    { value: portfolioProfile.section, label: "SECTION" },
    { value: "KLD", label: portfolioProfile.university },
    { value: "CAVITE, PH", label: portfolioProfile.location },
  ];

  return (
    <section className="portfolio-strip" aria-label="Academic profile summary">
      <div className="strip-intro"><span className="status-pulse" /> ACADEMIC PROFILE</div>
      {facts.map((fact) => (
        <div className="strip-fact" key={fact.label}>
          <strong>{fact.value}</strong>
          <span>{fact.label}</span>
        </div>
      ))}
    </section>
  );
}
