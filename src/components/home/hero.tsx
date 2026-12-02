"use client";

import { motion, useSpring } from "motion/react";
import { ArrowRight, CircleCheck } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { subjects } from "@/lib/data";
import { EASE_IN_OUT, EASE_OUT } from "@/lib/motion";
import { LogoMark } from "../logo";
import { ButtonLink } from "../ui/button";
import { Eyebrow } from "../ui/section";

const orbit = subjects.slice(0, 12);

export function Hero() {
  const rx = useSpring(0, { stiffness: 120, damping: 18 });
  const ry = useSpring(0, { stiffness: 120, damping: 18 });

  // Orbit label behaves like a tooltip: the first one fades in, neighbours swap instantly.
  const [label, setLabel] = useState<{ name: string | null; instant: boolean }>({ name: null, instant: false });
  const leaveTimer = useRef<number | undefined>(undefined);
  const enter = (name: string) => {
    const warm = leaveTimer.current !== undefined || label.name !== null;
    window.clearTimeout(leaveTimer.current);
    leaveTimer.current = undefined;
    setLabel({ name, instant: warm });
  };
  const leave = () => {
    leaveTimer.current = window.setTimeout(() => {
      leaveTimer.current = undefined;
      setLabel({ name: null, instant: false });
    }, 150);
  };
  useEffect(() => () => window.clearTimeout(leaveTimer.current), []);

  return (
    <section className="relative overflow-hidden pt-32 pb-20 sm:pt-40 lg:pb-28">
      <div className="container-page relative grid items-center gap-16 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="flex flex-col gap-7">
          <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, ease: EASE_OUT }}>
            <Eyebrow>25 subject specialists under one roof</Eyebrow>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05, duration: 0.6, ease: EASE_OUT }}
            className="font-display text-5xl leading-[1.02] font-semibold text-balance text-navy-950 sm:text-6xl lg:text-7xl dark:text-white"
          >
            Your future,{" "}
            <span className="relative inline-block">
              <em className="relative z-10 font-normal text-gold-600 dark:text-gold-300">our guidance.</em>
              <svg viewBox="0 0 300 20" className="absolute -bottom-2 left-0 w-full text-gold-400" aria-hidden>
                <motion.path
                  d="M2 14 C 80 2, 200 2, 298 12"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="4"
                  strokeLinecap="round"
                  initial={{ pathLength: 0 }}
                  animate={{ pathLength: 1 }}
                  transition={{ delay: 0.35, duration: 0.6, ease: EASE_IN_OUT }}
                />
              </svg>
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.12, duration: 0.6, ease: EASE_OUT }}
            className="max-w-xl text-lg leading-relaxed text-muted sm:text-xl"
          >
            Nextstep Education Consultancy helps schools, education offices and partners across Ethiopia raise the quality
            of teaching and learning through curriculum, assessment, teacher development and research.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.18, duration: 0.6, ease: EASE_OUT }}
            className="flex flex-wrap gap-3"
          >
            <ButtonLink href="/contact" size="lg">
              Request a consultation
              <ArrowRight className="size-4 transition-transform group-hover:translate-x-1" />
            </ButtonLink>
            <ButtonLink href="/consultants" variant="outline" size="lg">
              Explore our experts
            </ButtonLink>
          </motion.div>

          <motion.ul
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 0.4 }}
            className="flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted"
          >
            {["Aligned to Ethiopian standards", "Competency-based", "Evidence-driven"].map((t) => (
              <li key={t} className="flex items-center gap-2">
                <CircleCheck className="size-4 text-gold-600" /> {t}
              </li>
            ))}
          </motion.ul>
        </div>

        {/* Interactive orbit */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.7, delay: 0.1, ease: EASE_OUT }}
          className="relative mx-auto aspect-square w-full max-w-[30rem] [perspective:1200px]"
          onPointerMove={(e) => {
            // Tilt only follows a real mouse: on touch it would jerk on every tap and scroll.
            if (e.pointerType !== "mouse") return;
            const r = e.currentTarget.getBoundingClientRect();
            ry.set(((e.clientX - r.left) / r.width - 0.5) * 16);
            rx.set(-((e.clientY - r.top) / r.height - 0.5) * 16);
          }}
          onPointerLeave={() => {
            rx.set(0);
            ry.set(0);
          }}
        >
          <motion.div style={{ rotateX: rx, rotateY: ry }} className="absolute inset-0 [transform-style:preserve-3d]">
            <div className="absolute inset-[6%] rounded-full border border-dashed border-gold-400/60" />
            <div className="absolute inset-[22%] rounded-full border border-line bg-card" />

            <div className="group/orbit absolute inset-0 animate-orbit hover:[animation-play-state:paused]">
              {orbit.map((sub, i) => {
                const angle = (i / orbit.length) * Math.PI * 2;
                const x = 50 + Math.cos(angle) * 44;
                const y = 50 + Math.sin(angle) * 44;
                const Icon = sub.icon;
                return (
                  <div key={sub.slug} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${x}%`, top: `${y}%` }}>
                    <div className="animate-orbit-reverse group-hover/orbit:[animation-play-state:paused]">
                      <button
                        type="button"
                        onMouseEnter={() => enter(sub.name)}
                        onMouseLeave={leave}
                        onFocus={() => enter(sub.name)}
                        onBlur={leave}
                        aria-label={sub.name}
                        className="grid size-12 place-items-center rounded-2xl border border-line bg-card shadow-sm transition-[transform,border-color] duration-150 ease-out-strong hover:scale-110 hover:border-gold-400 active:scale-[0.97] sm:size-14"
                      >
                        <Icon className="size-5 text-navy-700 dark:text-gold-300" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="absolute inset-[30%] grid place-items-center rounded-full bg-navy-900 shadow-xl [transform:translateZ(40px)]">
              <div className="flex flex-col items-center gap-2 text-center">
                <LogoMark className="size-16 sm:size-20" />
                <motion.span
                  key={label.name ?? "default"}
                  initial={label.instant ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.15, ease: EASE_OUT }}
                  className="max-w-[9rem] px-2 text-xs font-semibold text-gold-200 sm:text-sm"
                >
                  {label.name ?? "Hover a subject"}
                </motion.span>
              </div>
            </div>

            <div className="absolute top-[8%] -right-2 animate-float rounded-xl border border-line bg-card p-3 shadow-md [transform:translateZ(60px)] sm:-right-6">
              <p className="font-display text-2xl font-semibold">25</p>
              <p className="text-xs text-muted">Subject areas</p>
            </div>
            <div className="absolute bottom-[10%] -left-2 animate-float rounded-xl border border-line bg-card p-3 shadow-md [animation-delay:-3s] [transform:translateZ(60px)] sm:-left-6">
              <p className="font-display text-2xl font-semibold">9</p>
              <p className="text-xs text-muted">Service lines</p>
            </div>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
