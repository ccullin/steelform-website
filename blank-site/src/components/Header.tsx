'use client';

import Link from 'next/link';
import Image from 'next/image';
import { useEffect, useId, useRef, useState } from 'react';
import { ChevronDown, Menu } from 'lucide-react';
import { usePathname } from "next/navigation";
import type { GlobalSettingsType } from '@/lib/sanity/types/globalSettingsType';
import type { ParentSolutionNavLink, SolutionNavLink } from '@/lib/solution-paths';

interface HeaderProps {
  globalSettings: GlobalSettingsType;
  solutionLinks: ParentSolutionNavLink[];
}

type NavigationItem = SolutionNavLink & {
  children?: SolutionNavLink[];
  includeChildren?: boolean;
};
type NavViewport = 'desktop' | 'mobile';

const desktopLinkAccent = 'text-white hover:text-steelform-accent';

export default function Header({
  globalSettings,
  solutionLinks,
}: HeaderProps) {
  const pathname = usePathname();
  const navigationId = useId();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [menuPathname, setMenuPathname] = useState(pathname);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  // The header stays mounted across routes, including browser back/forward.
  if (menuPathname !== pathname) {
    setMenuPathname(pathname);
    setIsMenuOpen(false);
    setOpenDropdown(null);
  }

  useEffect(() => {
    if (!openDropdown) return;

    const dropdown = dropdownRef.current;
    const trigger = triggerRef.current;
    const desktop = window.matchMedia('(min-width: 64rem)'); // Tailwind lg

    function handleOutsideClick(event: MouseEvent) {
      if (event.target instanceof Node && !dropdown?.contains(event.target)) {
        setOpenDropdown((current) => current === openDropdown ? null : current);
      }
    }

    function handleEscape(event: KeyboardEvent) {
      if (event.key !== 'Escape' || event.defaultPrevented) return;
      if (dropdown?.contains(document.activeElement)) {
        event.preventDefault();
        trigger?.focus();
      }
      setOpenDropdown(null);
    }

    function handleBreakpointChange() {
      setOpenDropdown(null);
      setIsMenuOpen(false);
    }

    document.addEventListener('click', handleOutsideClick, true);
    document.addEventListener('keydown', handleEscape);
    desktop.addEventListener('change', handleBreakpointChange);
    return () => {
      document.removeEventListener('click', handleOutsideClick, true);
      document.removeEventListener('keydown', handleEscape);
      desktop.removeEventListener('change', handleBreakpointChange);
    };
  }, [openDropdown]);

  function closeNavigation() {
    setIsMenuOpen(false);
    setOpenDropdown(null);
  }

  const navigation: NavigationItem[] = [
    { label: 'Home', href: '/' },
    ...solutionLinks.map((item) => ({ ...item, includeChildren: true })),
    { label: 'Projects', href: '/projects' },
    { label: 'Articles', href: '/articles' },
    { label: 'Why Us', href: '/why-steelform' },
    { label: 'Contact', href: '/contact-us' },
  ];

  const linkedin = globalSettings?.socialLinks?.find(
  (link) => link.platform === 'linkedin'
  );
  const facebook = globalSettings?.socialLinks?.find(
  (link) => link.platform === 'facebook'
  );
  const instagram = globalSettings?.socialLinks?.find(
  (link) => link.platform === 'instagram'
  );

  function renderNavigationItem(item: NavigationItem, viewport: NavViewport, index: number) {
    const isMobile = viewport === 'mobile';
    const panelId = `${navigationId}-${viewport}-${index}`;
    const isExpanded = openDropdown === panelId;
    const isCurrentPage = pathname === item.href;
    const isActive = isCurrentPage || (item.includeChildren && pathname.startsWith(`${item.href}/`));
    const children = item.children ?? [];
    const linkStyle = isMobile
      ? `min-w-0 flex-1 py-3 ${isActive ? 'text-steelform-light font-semibold' : 'text-white hover:text-steelform-accent'}`
      : `whitespace-nowrap text-left uppercase ${desktopLinkAccent} focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-steelform-accent ${isActive ? 'underline' : ''}`;

    return (
      <div
        key={item.href}
        ref={isExpanded ? dropdownRef : null}
        className={isMobile ? 'border-b border-slate-600' : 'relative flex shrink-0 items-center'}
      >
        <div className={`flex items-center ${isMobile ? 'gap-1' : 'gap-0.5'}`}>
          <Link
            href={item.href}
            aria-current={isCurrentPage ? 'page' : undefined}
            className={linkStyle}
            onClick={closeNavigation}
          >
            {item.label}
          </Link>
          {children.length > 0 && (
            <button
              ref={isExpanded ? triggerRef : null}
              type="button"
              aria-label={`${item.label} child solutions`}
              aria-expanded={isExpanded}
              aria-controls={panelId}
              onClick={() => setOpenDropdown((current) => current === panelId ? null : panelId)}
              className={`inline-flex shrink-0 cursor-pointer items-center justify-center rounded text-white hover:text-steelform-accent focus-visible:outline-2 focus-visible:outline-steelform-accent ${
                isMobile ? 'size-11' : 'size-8'
              }`}
            >
              <ChevronDown
                aria-hidden="true"
                size={isMobile ? 18 : 16}
                className={`${isExpanded ? 'rotate-180' : ''} motion-safe:transition-transform`}
              />
            </button>
          )}
        </div>
        {children.length > 0 && (
          <ul
            id={panelId}
            hidden={!isExpanded}
            className={isMobile
              ? 'pb-2 pl-4'
              : 'absolute top-full left-1/2 z-20 mt-1 w-56 -translate-x-1/2 rounded-md border border-white/20 bg-steelform-primary p-1 shadow-lg'}
          >
            {children.map(({ href, label }) => (
              <li key={href}>
                <Link
                  href={href}
                  aria-current={pathname === href ? 'page' : undefined}
                  className={`block rounded-sm px-3 py-3 text-sm hover:bg-white/10 focus-visible:outline-2 focus-visible:outline-steelform-accent ${
                    isMobile
                      ? (pathname === href ? 'text-steelform-accent' : 'text-white hover:text-steelform-accent')
                      : `${desktopLinkAccent} ${pathname === href ? 'underline' : ''}`
                  }`}
                  onClick={closeNavigation}
                >
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    );
  }

  return (
    <header className="w-full">
      {/* Top Brand Header */}
      <div className="bg-white border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 lg:px-8">
          
          {/* Desktop Header */}
          <div className="hidden lg:grid items-center py-6"
            style={{ gridTemplateColumns: 'auto 1fr auto', }}>

            {/* Column 1 - Logo */}
           <div className="flex justify-start items-center">
            <Link href="/" className="block">
              <Image
                src="/branding/steelform-logo-light-v1.svg"
                alt="Steelform Engineering"
                width={420}
                height={120}  
                priority
              />
            </Link>
          </div>

            {/* Column 2 - CTA */}
            <div className="flex justify-center">
              <Link
                href="/contact-us"
                className="
                  bg-[#F27224]
                  text-white
                  px-8
                  py-4
                  rounded-lg
                  font-semibold
                  hover:bg-orange-600
                  transition-colors
                  shadow-sm
                "
              >
                Get a Free Quote
              </Link>
            </div>

            {/* Column 3 - Contact + Socials */}
            <div className="flex flex-col items-end">

              <div className="flex items-baseline gap-2">
                <span className="text-[#C9952A] font-semibold uppercase tracking-wide">
                  Call:
                </span>

                <span className="text-2xl font-bold text-slate-800 whitespace-nowrap">
                  {globalSettings?.phoneNumber}
                </span>
              </div>

              <div className="flex items-center gap-3 mt-3">

                <a
                  href={linkedin?.url ?? '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="LinkedIn"
                >
                  <Image
                    src="/icons/linkedin.png"
                    alt="LinkedIn"
                    width={32}
                    height={32}
                  />
                </a>

                <a
                  href={facebook?.url ?? '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Facebook"
                >
                  <Image
                    src="/icons/facebook.png"
                    alt="Facebook"
                    width={32}
                    height={32}
                  />
                </a>

                <a
                  href={instagram?.url ?? '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Instagram"
                >
                  <Image
                    src="/icons/instagram.png"
                    alt="Instagram"
                    width={32}
                    height={32}
                  />
                </a>

              </div>
            </div>
          </div>

          {/* Mobile Header */}
          <div className="flex lg:hidden items-center justify-between py-4">

            <Link href="/" onClick={closeNavigation}>
              <Image
                src="/branding/steelform-logo-light.svg"
                alt="Steelform Engineering"
                width={240}
                height={70}
                priority
              />
            </Link>

            <button
              type="button"
              className="text-[#22333D]"
              onClick={() => {
                setOpenDropdown(null);
                setIsMenuOpen((open) => !open);
              }}
              aria-expanded={isMenuOpen}
              aria-label={isMenuOpen ? 'Close navigation' : 'Open navigation'}
            >
              <Menu size={32} />
            </button>

          </div>
        </div>
      </div>

      {/* Navigation */}
      <div className="bg-steelform-primary border-b border-white/20">
        <div className="mx-auto max-w-7xl px-4 lg:px-8">

          <nav
            aria-label="Primary navigation"
            className="hidden min-h-16 flex-nowrap items-stretch gap-x-5 py-3 justify-center text-base leading-5 font-medium [font-family:var(--font-desktop-nav)] lg:flex xl:gap-x-10 xl:text-[17px]"
          >
            {navigation.map((item, index) => renderNavigationItem(item, 'desktop', index))}
          </nav>

          {/* Mobile Menu */}
          {isMenuOpen && (
            <nav aria-label="Primary navigation" className="flex flex-col py-4 lg:hidden">
              {navigation.map((item, index) => renderNavigationItem(item, 'mobile', index))}

              <Link
                href="/contact-us"
                className="mt-4 bg-[#F27224] text-white text-center py-3 rounded-lg"
                onClick={closeNavigation}
              >
                Request a Quote
              </Link>
            </nav>
          )}

        </div>
      </div>
    </header>
  );
}
