import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ChevronDown, Menu, X, HandHeart } from 'lucide-react';
import Brand from '../ui/Logo.jsx';
import Icon from '../ui/Icon.jsx';
import { mainNav } from '../../content/navigation.js';
import { useDonate } from '../../context/DonateContext.jsx';

function Dropdown({ item, pathname }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  const btnRef = useRef(null);
  const hoverOpenedAt = useRef(0);
  const focusFirst = useRef(false);
  const isActive = item.children.some((c) => pathname === c.to || pathname.startsWith(`${c.to}/`));

  useEffect(() => {
    if (!open) return undefined;
    const onDoc = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  useEffect(() => setOpen(false), [pathname]);

  // Keyboard open (ArrowDown): move focus into the menu once it has rendered.
  useEffect(() => {
    if (open && focusFirst.current) {
      focusFirst.current = false;
      ref.current?.querySelector('.dropdown a')?.focus();
    }
  }, [open]);

  const onMenuKey = (e) => {
    const links = [...ref.current.querySelectorAll('.dropdown a')];
    const idx = links.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); links[(idx + 1) % links.length]?.focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); links[(idx - 1 + links.length) % links.length]?.focus(); }
  };

  return (
    <li
      ref={ref}
      className={`nav-item ${open ? 'nav-item--open' : ''}`}
      onPointerEnter={(e) => {
        if (e.pointerType !== 'mouse') return;
        hoverOpenedAt.current = Date.now();
        setOpen(true);
      }}
      onPointerLeave={(e) => e.pointerType === 'mouse' && setOpen(false)}
      onBlur={(e) => !ref.current?.contains(e.relatedTarget) && setOpen(false)}
    >
      <button
        ref={btnRef}
        type="button"
        className={`nav-link ${isActive ? 'active' : ''}`}
        aria-expanded={open}
        aria-controls="services-menu"
        // A click right after hover-open should not immediately close the menu.
        onClick={() => setOpen((o) => (Date.now() - hoverOpenedAt.current < 600 ? true : !o))}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            if (open) ref.current?.querySelector('.dropdown a')?.focus();
            else {
              focusFirst.current = true;
              setOpen(true);
            }
          }
        }}
      >
        {item.label} <ChevronDown aria-hidden="true" />
      </button>
      <ul id="services-menu" className="dropdown" onKeyDown={onMenuKey}>
        {item.children.map((c) => (
          <li key={c.to}>
            <NavLink to={c.to} end tabIndex={open ? 0 : -1}>
              <span className="icon-badge icon-badge--sm"><Icon name={c.icon} /></span>
              <span>
                <strong>{c.label}</strong>
                <small>{c.desc}</small>
              </span>
            </NavLink>
          </li>
        ))}
      </ul>
    </li>
  );
}

export default function Header() {
  const { pathname } = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { openDonate } = useDonate();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => setMobileOpen(false), [pathname]);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? 'hidden' : '';
    if (!mobileOpen) return undefined;
    const onKey = (e) => e.key === 'Escape' && setMobileOpen(false);
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [mobileOpen]);

  return (
    <header className={`site-header ${scrolled ? 'is-scrolled' : ''} ${mobileOpen ? 'menu-open' : ''}`}>
      <div className="container site-header__inner">
        <Link to="/" className="brand" aria-label="Shuleen Welfare Foundation – Home">
          <Brand />
        </Link>

        <nav className="main-nav" aria-label="Main">
          <ul>
            {mainNav.map((item) =>
              item.children ? (
                <Dropdown key={item.label} item={item} pathname={pathname} />
              ) : (
                <li key={item.to}>
                  <NavLink to={item.to} end={item.end} className="nav-link">{item.label}</NavLink>
                </li>
              )
            )}
          </ul>
        </nav>

        <button type="button" className="btn btn--gold header-cta" aria-haspopup="dialog" onClick={openDonate}>
          <HandHeart aria-hidden="true" /> Support Our Mission
        </button>

        <button
          type="button"
          className="menu-toggle"
          aria-expanded={mobileOpen}
          aria-controls="mobile-nav"
          aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
          onClick={() => setMobileOpen((o) => !o)}
        >
          {mobileOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
      </div>

      {mobileOpen && (
        <nav id="mobile-nav" className="mobile-nav" aria-label="Mobile" onClick={(e) => e.target.closest('a') && setMobileOpen(false)}>
          <ul>
            {mainNav.map((item) =>
              item.children ? (
                <li key={item.label}>
                  <button type="button" className="mobile-nav__group-btn" aria-expanded={servicesOpen} aria-controls="mobile-services" onClick={() => setServicesOpen((o) => !o)}>
                    {item.label} <ChevronDown aria-hidden="true" />
                  </button>
                  {servicesOpen && (
                    <ul id="mobile-services" className="mobile-nav__sub">
                      {item.children.map((c) => (
                        <li key={c.to}><NavLink to={c.to} end>{c.label}</NavLink></li>
                      ))}
                    </ul>
                  )}
                </li>
              ) : (
                <li key={item.to}><NavLink to={item.to} end={item.end}>{item.label}</NavLink></li>
              )
            )}
          </ul>
          <button
            type="button"
            className="btn btn--gold"
            aria-haspopup="dialog"
            onClick={() => {
              setMobileOpen(false);
              openDonate();
            }}
          >
            <HandHeart aria-hidden="true" /> Support Our Mission
          </button>
        </nav>
      )}
    </header>
  );
}
