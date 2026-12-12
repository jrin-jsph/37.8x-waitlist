import logoLight from '../assets/37-8x-logo.png';
import ActionPill from '../components/ActionPill';
import EquationBanner from '../components/EquationBanner';
import FocusTextLines from '../components/FocusTextLines';
import ScrollRuler from '../components/ScrollRuler';
import WaitlistForm from '../components/WaitlistForm';
import { SITE_COPY } from '../content';

export default function HomePage() {
  return (
    <div className="page">
      <a href="#main-content" className="skip-link">
        Skip to content
      </a>

      <header className="top-chrome">
        <nav className="top-nav" aria-label="Primary">
          <div className="top-nav__inner">
            <a href="#hero" className="top-nav__brand" aria-label={`${SITE_COPY.brand.name} home`}>
              <img
                src={logoLight}
                alt={SITE_COPY.brand.name}
                className="top-nav__logo"
                width="741"
                height="243"
              />
            </a>
          </div>
        </nav>
      </header>

      <ScrollRuler />

      <main id="main-content">
        <section id="hero" className="section hero" aria-labelledby="hero-heading">
          <div className="container">
            <div className="hero__center">
              <h1 id="hero-heading" className="hero__title">
                <span className="hero__title-line">{SITE_COPY.hero.headlineLead}</span>
                <span className="orange-highlight orange-highlight--sweep orange-highlight--live hero__title-accent">
                  {SITE_COPY.hero.headlineAccent}
                </span>
              </h1>
              <div className="hero__actions">
                <ActionPill label={SITE_COPY.hero.ctaLabel} href="#waitlist" />
              </div>
            </div>
          </div>
        </section>

        <FocusTextLines />

        <EquationBanner />

        <section
          id="waitlist"
          className="section waitlist-section"
          aria-labelledby="waitlist-heading"
        >
          <div className="waitlist-diamonds" aria-hidden="true" />
          <div className="container">
            <div className="waitlist-center">
              <h2 id="waitlist-heading" className="waitlist-center__title">
                {SITE_COPY.waitlist.heading}
              </h2>
              <WaitlistForm />
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="footer-accent-runner" aria-hidden="true" />
        <div className="container">
          <div className="footer-top">
            <div className="footer-brand">
              <img
                src={logoLight}
                alt={SITE_COPY.brand.name}
                className="footer-logo-img"
                width="741"
                height="243"
              />
              <p className="footer-tagline">
                {SITE_COPY.footer.taglineLead}
                <span className="orange-highlight orange-highlight--sweep orange-highlight--live">
                  {SITE_COPY.footer.taglineHighlight}
                </span>
                {SITE_COPY.footer.taglineTail}
              </p>
            </div>

            <div className="footer-founder">
              <span className="footer-founder__label">
                {SITE_COPY.footer.founderLabel}
              </span>
              <a
                href={SITE_COPY.footer.founderLinkedIn}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-founder__link"
                aria-label={`${SITE_COPY.footer.founderName} on LinkedIn`}
              >
                <span className="footer-founder__name-wrap">
                  <span className="footer-founder__name">
                    {SITE_COPY.footer.founderName}
                  </span>
                </span>
                <span className="footer-founder__icon-badge" aria-hidden="true">
                  <svg
                    className="footer-founder__icon"
                    viewBox="0 0 24 24"
                    width="15"
                    height="15"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <rect x="2" y="2" width="20" height="20" rx="5" />
                    <path d="M8 11v5" />
                    <path d="M8 8v.01" />
                    <path d="M12 16v-5" />
                    <path d="M16 16v-3a2 2 0 0 0-4 0" />
                  </svg>
                </span>
              </a>
            </div>
          </div>

          <div className="footer-bottom">
            <p className="footer-copy">{SITE_COPY.footer.copyright}</p>
            <p className="footer-disclaimer">{SITE_COPY.footer.disclaimer}</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
