import React from "react";
import Icon from "./Icons.jsx";

export default function Footer({
  config,
  onOpenPrivacy,
  onOpenCookieSettings,
}) {
  const mapUrl =
    "https://www.google.com/maps/place/Gomzi+Life+Sciences+LLP/@21.1886081,72.743592,630m/data=!3m1!1e3!4m6!3m5!1s0x3be04d6049b09c4b:0x2b5491773a2ee8f3!8m2!3d21.1886305!4d72.7441119!16s%2Fg%2F11y5ngt6y7?entry=ttu";

  return (
    <footer className="footer">
      <div className="footer-content">
        <div className="footer-col footer-col-brand">
          <a href="#" className="footer-brand" aria-label="Gomzi Lifesciences Home">
            <img
              src="/images/gomzi-logo.webp"
              alt="Gomzi Lifesciences Logo"
              className="footer-logo-img"
              width="172"
              height="63"
              loading="lazy"
            />
          </a>
          <p className="footer-brand-desc">
            See it. Taste it. Leave with your brand plan. Nutraceutical R&amp;D,
            whey protein formulation, and private-label manufacturing under one roof.
          </p>
          <div className="footer-meta-pill">
            <span className="footer-meta-dot" />
            <span>Surat, Gujarat, India</span>
          </div>
        </div>

        <div className="footer-col">
          <h4 className="footer-col-title">Navigation</h4>
          <ul className="footer-links">
            <li>
              <a href="#experience" className="footer-link">
                The Experience
              </a>
            </li>
            <li>
              <a href="#tour" className="footer-link">
                Virtual Factory Tour
              </a>
            </li>
            <li>
              <a href="#prepare" className="footer-link">
                Prepare for Your Visit
              </a>
            </li>
            <li>
              <a href="#batches" className="footer-link">
                Next Visit Batches
              </a>
            </li>
            <li>
              <a href="#apply" className="footer-link">
                Apply for a Visit
              </a>
            </li>
            <li>
              <a href="#faq" className="footer-link">
                FAQs
              </a>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="footer-col-title">Factory &amp; Contact</h4>
          <ul className="footer-links">
            <li>
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-contact-link"
              >
                <Icon name="pin" size={16} className="footer-icon" />
                <span>{config.address}</span>
              </a>
            </li>
            <li>
              <a
                href={`mailto:${config.email}`}
                className="footer-contact-link"
              >
                <Icon name="mail" size={16} className="footer-icon" />
                <span>{config.email}</span>
              </a>
            </li>
            {config.phone && (
              <li>
                <a href={`tel:${config.phone}`} className="footer-contact-link">
                  <Icon name="chat" size={16} className="footer-icon" />
                  <span>{config.phone}</span>
                </a>
              </li>
            )}
            <li>
              <a
                href="https://gomzilifesciences.in"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-contact-link"
              >
                <Icon name="factory" size={16} className="footer-icon" />
                <span>GOMZILIFESCIENCES.IN</span>
              </a>
            </li>
          </ul>
        </div>

        <div className="footer-col">
          <h4 className="footer-col-title">Connect &amp; Legal</h4>
          <ul className="footer-links">
            {config.instagramUrl && (
              <li>
                <a
                  href={config.instagramUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="footer-group-link"
                >
                  <span>Instagram</span>
                </a>
              </li>
            )}
            <li>
              <button
                type="button"
                className="footer-link footer-link-btn"
                onClick={onOpenPrivacy}
              >
                Privacy Policy &amp; Terms
              </button>
            </li>
            <li>
              <a
                href={mapUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="footer-group-link"
              >
                <span>Open Factory Map →</span>
              </a>
            </li>
            <li>
              <a
                href="/sitemap.xml"
                target="_blank"
                rel="noopener noreferrer"
                className="footer-group-link"
              >
                <span>Sitemap</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-inner">
          <p>&copy; {new Date().getFullYear()} Gomzi Lifesciences. All rights reserved.</p>
          <div className="footer-bottom-tags">
            {onOpenCookieSettings && (
              <>
                <button
                  type="button"
                  className="footer-cookie-btn"
                  onClick={onOpenCookieSettings}
                >
                  Cookie Settings
                </button>
                <span className="footer-dot-sep">•</span>
              </>
            )}
            <span>Whey Protein Manufacturing</span>
            <span className="footer-dot-sep">•</span>
            <span>Private Label R&amp;D</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
