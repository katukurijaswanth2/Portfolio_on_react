import { useEffect, useRef, useState } from "react";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faXmark, faArrowRight } from "@fortawesome/free-solid-svg-icons";
import "./Hero.css";
import heroImg from "./assets/large-hero.webp";
import SocialLinks from "./components/features/contact/SocialLinks";
import { MobileHero } from "./components/features/hero/MobileHero";
import WaterRipple from "./WaterRipple";
import { Link } from "react-router-dom";
const NAV_LINKS = [
  { label: "About", href: "/about" },
  { label: "Education", href: "#growth_section" },
  { label: "Skills", href: "#skills-section" },
  { label: "Services", href: "#service" },
  { label: "Blog", href: "#myBlogu" },
];

export const Hero = () => {
  const [open, setOpen] = useState(false);
  const navRef = useRef(null);

  // close on outside click / Esc
  useEffect(() => {
    if (!open) return;
    const onDown = (e) => {
      if (navRef.current && !navRef.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <MobileHero />
      <div className="hero">
        <WaterRipple image={heroImg} />

        <div className="hero_photo_overlay" />

        <div className="hero_brand">
          <nav className="jk-nav" ref={navRef} aria-label="Main">
            <div className="jk-nav_bar">
              {/* LEFT: menu toggle */}
              <button
                type="button"
                className="jk-nav_menu_btn"
                aria-expanded={open}
                aria-controls="jk-nav-menu"
                onClick={() => setOpen((v) => !v)}
              >
                <span className="jk-nav_menu_label">{open ? "" : ""}</span>
                <FontAwesomeIcon
                  icon={open ? faXmark : faBars}
                  className="jk-nav_menu_icon"
                />
              </button>

              {/* CENTER: logo */}
              <a href="#" className="jk-nav_logo" onClick={close}>
                JASH
              </a>

              {/* RIGHT: contact */}
              <a href="#contact_section" className="jk-nav_cta" onClick={close}>
                <span className="jk-nav_cta_text">CONTACT</span>
                <span className="jk-nav_cta_box" aria-hidden="true">
                  <FontAwesomeIcon icon={faArrowRight} />
                </span>
              </a>
            </div>

            {/* DROPDOWN PANEL */}
            <div
              id="jk-nav-menu"
              className={`jk-nav_panel ${open ? "is-open" : ""}`}
            >
              <ul>
                {NAV_LINKS.map((l) => (
                  <li key={l.href}>
                   {l.href.startsWith("/") ? (
  <Link to={l.href} onClick={close}>
    <span>{l.label}</span>
    <FontAwesomeIcon icon={faArrowRight} />
  </Link>
) : (
  <a href={l.href} onClick={close}>
    <span>{l.label}</span>
    <FontAwesomeIcon icon={faArrowRight} />
  </a>
)}
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        </div>

        <div className="hero_bottom_row">
          <div className="hero_name_wrap">
            <h1 className="hero_name">
              Jaswanth
              <br />
              Katukuri<sup>®</sup>
            </h1>
          </div>

          {/* Social links sit horizontally beside the name */}
          <SocialLinks horizontal />
        </div>
      </div>
    </>
  );
};