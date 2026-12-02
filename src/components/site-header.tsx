"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from "motion/react";
import { ArrowRight, Menu, Moon, Sun, X } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState, useSyncExternalStore } from "react";
import { navLinks } from "@/lib/nav";
import { EASE_OUT, stagger } from "@/lib/motion";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";
import { ButtonLink } from "./ui/button";

const subscribe = () => () => {};
function useMounted() {
  return useSyncExternalStore(subscribe, () => true, () => false);
}

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const mounted = useMounted();
  const dark = mounted && resolvedTheme === "dark";
  return (
    <button
      type="button"
      onClick={() => setTheme(dark ? "light" : "dark")}
      className="grid size-10 place-items-center rounded-full border border-line bg-card transition-[transform,border-color] duration-150 ease-out-strong hover:border-gold-400 active:scale-[0.97]"
      aria-label={dark ? "Switch to light theme" : "Switch to dark theme"}
    >
      {mounted ? dark ? <Sun className="size-4" /> : <Moon className="size-4" /> : <span className="size-4" />}
    </button>
  );
}

export function SiteHeader() {
  const pathname = usePathname();
  const { scrollY } = useScroll();
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useMotionValueEvent(scrollY, "change", (y) => setScrolled(y > 24));

  // Close the mobile menu on navigation.
  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const isActive = (href: string) => (href === "/" ? pathname === "/" : pathname.startsWith(href));

  return (
    <header className="no-print fixed inset-x-0 top-0 z-50">
      <div className={cn("container-page transition-[padding] duration-200 ease-out-strong", scrolled ? "pt-3" : "pt-5")}>
        <nav
          className={cn(
            "flex items-center justify-between gap-4 rounded-full border px-3 py-2 pl-4 transition-[background-color,border-color,box-shadow] duration-200 ease-out-strong",
            scrolled || open ? "border-line bg-card shadow-lg shadow-navy-950/5" : "border-transparent bg-transparent",
          )}
          aria-label="Main"
        >
          <Link href="/" aria-label="NextStep home">
            <Logo />
          </Link>

          <ul className="hidden items-center gap-1 xl:flex">
            {navLinks.slice(1).map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  className={cn(
                    "relative rounded-full px-3.5 py-2 text-sm font-medium whitespace-nowrap transition-colors",
                    isActive(l.href) ? "bg-subtle text-fg ring-1 ring-line" : "text-muted hover:text-fg",
                  )}
                  aria-current={isActive(l.href) ? "page" : undefined}
                >
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>

          <div className="flex items-center gap-2">
            <ThemeToggle />
            <ButtonLink href="/contact" variant="gold" size="sm" className="hidden sm:inline-flex">
              Book a consultation
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-0.5" />
            </ButtonLink>
            <button
              type="button"
              className="grid size-10 place-items-center rounded-full border border-line bg-card transition-transform duration-150 ease-out-strong active:scale-[0.97] xl:hidden"
              onClick={() => setOpen((o) => !o)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              aria-label={open ? "Close menu" : "Open menu"}
            >
              {open ? <X className="size-5" /> : <Menu className="size-5" />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {open && (
            <motion.div
              id="mobile-menu"
              // Grows from the menu button (top right); exit is faster than enter.
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1, transition: { duration: 0.2, ease: EASE_OUT } }}
              exit={{ opacity: 0, scale: 0.96, transition: { duration: 0.15, ease: EASE_OUT } }}
              className="mt-3 max-h-[calc(100dvh-6rem)] origin-top-right overflow-y-auto overscroll-contain rounded-3xl border border-line bg-card p-3 shadow-xl shadow-navy-950/10 xl:hidden"
            >
              <ul className="flex flex-col">
                {navLinks.map((l, i) => (
                  <motion.li
                    key={l.href}
                    initial={{ opacity: 0, y: 4 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.2, ease: EASE_OUT, delay: stagger(i, 4) }}
                  >
                    <Link
                      href={l.href}
                      className={cn(
                        "flex items-center justify-between rounded-2xl px-4 py-3.5 text-base font-medium",
                        isActive(l.href) ? "bg-subtle text-fg" : "text-muted",
                      )}
                    >
                      {l.label}
                      <ArrowRight className="size-4 opacity-40" />
                    </Link>
                  </motion.li>
                ))}
              </ul>
              <ButtonLink href="/contact" variant="gold" className="mt-2 w-full">
                Book a consultation
              </ButtonLink>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </header>
  );
}
