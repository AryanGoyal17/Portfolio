import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { Menu, Search, X } from 'lucide-react';
import Button from '@/components/Button/Button.jsx';
import Container from '@/components/Container/Container.jsx';
import DetectionFrame from '@/components/DetectionFrame/DetectionFrame.jsx';
import Kbd from '@/components/Kbd/Kbd.jsx';
import ThemeToggle from '@/components/ThemeToggle/ThemeToggle.jsx';
import { site } from '@/data/site.js';
import { links, navLinks } from '@/data/links.js';
import { useActiveSection } from '@/hooks/useActiveSection.js';
import { useFocusTrap } from '@/hooks/useFocusTrap.js';
import { usePalette } from '@/hooks/usePalette.js';
import { useReducedMotion } from '@/hooks/useReducedMotion.js';
import { gsap, useGSAP } from '@/lib/gsap.js';
import { DUR, EASE } from '@/lib/motion.js';
import { shortcutLabel } from '@/lib/platform.js';

const sectionIds = navLinks.map((link) => link.href.slice(1));

/** Tailwind's lg breakpoint (64rem = 1024px): the mobile menu exists only below it. */
const LG_QUERY = '(width >= 64rem)';
/** Vertical slide of the mobile sheet on open/close, in px (spec: 8px). */
const SHEET_SLIDE = 8;

/**
 * One centre nav link. The active one is framed by small corner brackets that snap in when
 * it becomes active. Inactive labels carry the frame's padding too, so nothing shifts.
 */
function NavLink({ label, href, active }) {
  const linkRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useGSAP(
    () => {
      if (!active || reducedMotion) return;
      gsap.fromTo(
        '.detect-frame__brackets',
        { opacity: 0, scale: 1.15 },
        {
          opacity: 1,
          scale: 1,
          duration: DUR.fast,
          ease: EASE.snap,
          clearProps: 'opacity,transform',
        },
      );
    },
    { scope: linkRef, dependencies: [active] },
  );

  return (
    <a
      ref={linkRef}
      href={href}
      aria-current={active ? 'true' : undefined}
      className={`text-body inline-flex min-h-(--tap-min) items-center rounded-sm no-underline transition-colors duration-(--dur-fast) ease-(--ease-standard) ${
        active ? 'text-text' : 'text-text-secondary hover:text-text'
      }`}
    >
      {active ? (
        <DetectionFrame bracketSize={8}>{label}</DetectionFrame>
      ) : (
        <span className="px-1.5 py-0.5">{label}</span>
      )}
    </a>
  );
}

/**
 * 2px page-scroll progress bar hung just below the header's 1px bottom border. The fill's
 * scaleX is tied straight to scroll position by a ScrollTrigger with scrub: true (no lag, no
 * easing), so it is plain state and stays the same under reduced motion. Transform only, so
 * scrolling never triggers layout.
 */
function ScrollProgress() {
  const trackRef = useRef(null);

  useGSAP(
    () => {
      gsap.fromTo(
        '.scroll-progress__fill',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: { start: 0, end: 'max', scrub: true },
        },
      );
    },
    { scope: trackRef },
  );

  return (
    <div
      ref={trackRef}
      aria-hidden="true"
      className="bg-surface pointer-events-none absolute inset-x-0 top-full mt-px h-0.5"
    >
      <div className="scroll-progress__fill bg-accent h-full origin-left will-change-transform" />
    </div>
  );
}

/**
 * Full-screen menu sheet below lg, under the header. Always mounted so the menu button's
 * aria-controls has a target; hidden with visibility while closed, so it is out of the tab
 * order and the accessibility tree. Opens/closes with a fade + 8px slide (instant under
 * reduced motion). Rendered outside <header>: the header's backdrop-filter would otherwise
 * become the containing block for position: fixed.
 *
 * Disclosure pattern, not role="dialog" + aria-modal: the button that closes the sheet lives
 * in the header, outside it, and aria-modal would hide that button from screen readers. The
 * page behind is made inert instead (see useMobileMenu).
 */
function MobileMenu({ id, open, activeId, onLinkClick, sheetRef }) {
  const { nav } = site;
  const reducedMotion = useReducedMotion();
  const firstRun = useRef(true);

  useGSAP(
    () => {
      const sheet = sheetRef.current;
      const instant = reducedMotion || firstRun.current;
      firstRun.current = false;

      if (open) {
        // Visible at once (not via autoAlpha), so focus can move into the sheet right away.
        gsap.set(sheet, { visibility: 'visible', pointerEvents: 'auto' });
        if (instant) {
          gsap.set(sheet, { opacity: 1, y: 0 });
          return;
        }
        gsap.fromTo(
          sheet,
          { opacity: 0, y: -SHEET_SLIDE },
          { opacity: 1, y: 0, duration: DUR.base, ease: EASE.standard, overwrite: true },
        );
        return;
      }

      gsap.set(sheet, { pointerEvents: 'none' });
      if (instant) {
        gsap.set(sheet, { opacity: 0, y: -SHEET_SLIDE, visibility: 'hidden' });
        return;
      }
      gsap.to(sheet, {
        opacity: 0,
        y: -SHEET_SLIDE,
        duration: DUR.base,
        ease: EASE.standard,
        overwrite: true,
        onComplete: () => gsap.set(sheet, { visibility: 'hidden' }),
      });
    },
    { dependencies: [open] },
  );

  return (
    <div
      ref={sheetRef}
      id={id}
      className="bg-bg invisible fixed inset-x-0 top-(--nav-height) bottom-0 z-30 overflow-y-auto overscroll-contain lg:hidden"
    >
      <Container className="pt-4 pb-8">
        <nav aria-label={nav.mainNavLabel}>
          <ul className="divide-border divide-y">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  aria-current={link.href.slice(1) === activeId ? 'true' : undefined}
                  onClick={(event) => onLinkClick(event, link.href)}
                  className="text-heading-2 text-text hover:text-accent flex h-14 items-center rounded-sm no-underline transition-colors duration-(--dur-fast) ease-(--ease-standard)"
                >
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-8 flex items-center gap-3">
          <Button variant="outline" size="sm" href={links.resume} external>
            {nav.resumeLabel}
          </Button>
          <ThemeToggle />
        </div>
      </Container>
    </div>
  );
}

/**
 * Open state and behaviour of the mobile menu: focus trap + Esc, body scroll lock, closing
 * on link click (then scrolling to the section), when the window grows to lg and when the
 * command palette opens.
 */
function useMobileMenu({ buttonRef, sheetRef, paletteOpen }) {
  const [open, setOpen] = useState(false);
  const pendingHref = useRef(null);

  // Left open under the palette, the menu's focus trap would take the palette's Tab and Esc.
  if (open && paletteOpen) setOpen(false);

  const close = useCallback(() => setOpen(false), []);
  const toggle = useCallback(() => setOpen((value) => !value), []);

  useFocusTrap(sheetRef, {
    active: open,
    onEscape: close,
    returnFocusRef: buttonRef,
    // The menu button (now an X) stays reachable by Tab so it can close the sheet.
    includeRefs: [buttonRef],
  });

  // Body scroll lock while open. The scrollbar's width is padded back so nothing shifts.
  useEffect(() => {
    if (!open) return undefined;
    const { body, documentElement } = document;
    const previous = { overflow: body.style.overflow, paddingRight: body.style.paddingRight };
    const scrollbar = window.innerWidth - documentElement.clientWidth;
    body.style.overflow = 'hidden';
    if (scrollbar > 0) body.style.paddingRight = `${scrollbar}px`;
    return () => {
      body.style.overflow = previous.overflow;
      body.style.paddingRight = previous.paddingRight;
    };
  }, [open]);

  // While open, everything beside the sheet except the header (which holds the menu button)
  // is inert: out of the tab order and hidden from screen readers, as aria-modal would do.
  useEffect(() => {
    const sheet = sheetRef.current;
    const button = buttonRef.current;
    if (!open || !sheet?.parentElement) return undefined;
    const background = [...sheet.parentElement.children].filter(
      (element) => element !== sheet && !element.contains(button) && !element.inert,
    );
    background.forEach((element) => {
      element.inert = true;
    });
    return () => {
      background.forEach((element) => {
        element.inert = false;
      });
    };
  }, [open, sheetRef, buttonRef]);

  // After a link closes the menu: scroll to its section once the lock is released. This
  // effect runs after the lock's cleanup and after focus has gone back to the menu button.
  // scrollIntoView follows the CSS scroll-behavior (smooth, or instant under reduced motion).
  useEffect(() => {
    if (open || !pendingHref.current) return;
    const href = pendingHref.current;
    pendingHref.current = null;
    window.history.pushState(null, '', href);
    document.getElementById(href.slice(1))?.scrollIntoView();
  }, [open]);

  // Close when the window grows to lg (the sheet and button are hidden there).
  useEffect(() => {
    const media = window.matchMedia(LG_QUERY);
    function handleChange(event) {
      if (event.matches) setOpen(false);
    }
    media.addEventListener('change', handleChange);
    return () => media.removeEventListener('change', handleChange);
  }, []);

  const handleLinkClick = useCallback((event, href) => {
    event.preventDefault();
    pendingHref.current = href;
    setOpen(false);
  }, []);

  return { open, toggle, handleLinkClick };
}

/**
 * Sticky site header: logo, main navigation (lg and up), search, résumé and theme toggle.
 * Below lg the centre links move into a full-screen menu sheet.
 * Spec: docs/design-spec.md section 1.
 */
function Navbar() {
  const { nav } = site;
  const activeId = useActiveSection(sectionIds);
  const menuButtonRef = useRef(null);
  const sheetRef = useRef(null);
  const palette = usePalette();
  const menu = useMobileMenu({
    buttonRef: menuButtonRef,
    sheetRef,
    paletteOpen: palette.isOpen,
  });
  const sheetId = useId();
  const MenuIcon = menu.open ? X : Menu;

  function handleSearchClick(event) {
    // The palette gives focus back to what had it. Safari does not focus a clicked button.
    event.currentTarget.focus({ preventScroll: true });
    palette.open();
  }

  return (
    <>
      <header className="border-border bg-bg/85 sticky top-0 z-40 h-(--nav-height) border-b backdrop-blur-md">
        <Container className="flex h-full items-center justify-between gap-6">
          <a
            href="#top"
            aria-label={nav.homeLabel}
            className="text-text flex min-h-(--tap-min) shrink-0 items-center gap-3 rounded-md no-underline"
          >
            <DetectionFrame
              variant="block"
              data-intro-target=""
              className="text-mono-label text-accent flex size-9.5 items-center justify-center"
            >
              {site.shortName}
            </DetectionFrame>
            <span className="font-display text-[17px] font-bold">{site.name}</span>
          </a>

          <nav aria-label={nav.mainNavLabel} className="hidden lg:block">
            {/* 10px gap + 6px label padding each side keeps the 22px spacing between words. */}
            <ul className="flex items-center gap-2.5">
              {navLinks.map((link) => (
                <li key={link.href}>
                  <NavLink
                    label={link.label}
                    href={link.href}
                    active={link.href.slice(1) === activeId}
                  />
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex shrink-0 items-center gap-2 lg:gap-2.5">
            <Button
              variant="secondary"
              size="sm"
              data-detect="search"
              onClick={handleSearchClick}
              onPointerEnter={palette.preload}
              onFocus={palette.preload}
              aria-label={nav.searchAriaLabel}
              aria-keyshortcuts="Control+K Meta+K"
              className="text-mono-label max-lg:h-11 max-lg:min-w-11 max-lg:px-2 lg:px-3"
            >
              {/* Below lg only the shortcut, or an icon where it is no use (touch screens) or
                  "Ctrl K" has no room (below sm). */}
              <Search
                size={18}
                strokeWidth={1.75}
                aria-hidden="true"
                className="sm:pointer-fine:hidden lg:hidden"
              />
              <span className="hidden lg:inline">{nav.searchLabel}</span>
              <Kbd
                accent
                className="max-lg:text-mono-label max-lg:border-0 max-lg:px-0 max-sm:hidden max-lg:not-pointer-fine:hidden"
              >
                {shortcutLabel}
              </Kbd>
            </Button>
            <Button
              variant="outline"
              size="sm"
              href={links.resume}
              external
              className="max-sm:hidden"
            >
              {nav.resumeLabel}
            </Button>
            <ThemeToggle />
            <Button
              ref={menuButtonRef}
              variant="secondary"
              size="sm"
              onClick={menu.toggle}
              aria-label={nav.menuLabel}
              aria-expanded={menu.open}
              aria-controls={sheetId}
              className="max-lg:h-11 max-lg:w-11 max-lg:px-0 lg:hidden"
            >
              <MenuIcon size={18} strokeWidth={1.75} aria-hidden="true" />
            </Button>
          </div>
        </Container>
        <ScrollProgress />
      </header>
      <MobileMenu
        id={sheetId}
        open={menu.open}
        activeId={activeId}
        onLinkClick={menu.handleLinkClick}
        sheetRef={sheetRef}
      />
    </>
  );
}

export default Navbar;
