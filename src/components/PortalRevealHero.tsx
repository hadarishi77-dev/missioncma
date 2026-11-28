import { ArrowDown, ArrowRight, Compass } from 'lucide-react';
import { motion, useReducedMotion, useScroll, useSpring, useTransform } from 'motion/react';
import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';

interface PortalRevealHeroProps {
  onJumpToLevels: () => void;
}

export function PortalRevealHero({ onJumpToLevels }: PortalRevealHeroProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();
  const [heroInteractive, setHeroInteractive] = useState<boolean>(!!prefersReducedMotion);
  const [heroImgFailed, setHeroImgFailed] = useState(false);

  const { scrollYProgress } = useScroll({
    target: stageRef,
    offset: ['start start', 'end end'],
  });

  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 130,
    damping: 25,
    restDelta: 0.001,
  });

  // Left & Right 3D Portal Doors swing outward & part cleanly
  const leftDoorRotateY = useTransform(smoothProgress, [0, 0.58], [0, -102]);
  const leftDoorX = useTransform(smoothProgress, [0, 0.62], ['0%', '-28%']);
  const rightDoorRotateY = useTransform(smoothProgress, [0, 0.58], [0, 102]);
  const rightDoorX = useTransform(smoothProgress, [0, 0.62], ['0%', '28%']);
  const gateOpacity = useTransform(smoothProgress, [0.46, 0.72], [1, 0]);

  // Center floating logo seal unlocks & lifts as doors open
  const sealScale = useTransform(smoothProgress, [0, 0.35], [1, 0.84]);
  const sealOpacity = useTransform(smoothProgress, [0.12, 0.44], [1, 0]);
  const sealY = useTransform(smoothProgress, [0, 0.44], [0, -40]);

  // Hero portal rises forward from depth behind the parting doors
  const heroOpacity = useTransform(smoothProgress, [0.22, 0.64], [0, 1]);
  const heroScale = useTransform(smoothProgress, [0.22, 0.68], [0.92, 1]);
  const heroY = useTransform(smoothProgress, [0.22, 0.68], [36, 0]);

  useEffect(() => {
    if (prefersReducedMotion) {
      setHeroInteractive(true);
      return;
    }
    const unsubscribe = scrollYProgress.on('change', (val) => {
      setHeroInteractive(val > 0.42);
    });
    return () => unsubscribe();
  }, [scrollYProgress, prefersReducedMotion]);

  function openPortalProgrammatically() {
    if (!stageRef.current) return;
    const targetTop = stageRef.current.offsetTop + stageRef.current.offsetHeight - window.innerHeight;
    window.scrollTo({ top: Math.max(0, targetTop), behavior: 'smooth' });
  }

  if (prefersReducedMotion) {
    return (
      <section className="border-b border-[#DCE4F2] bg-[#F5F8FD] py-16 dark:border-[#16274A] dark:bg-[#050C1C] lg:py-24">
        <HeroContent
          heroImgFailed={heroImgFailed}
          onHeroImgError={() => setHeroImgFailed(true)}
          onJumpToLevels={onJumpToLevels}
          animateEntrance={false}
        />
      </section>
    );
  }

  return (
    <div ref={stageRef} className="relative h-[200vh] w-full bg-[#F5F8FD] dark:bg-[#050C1C]">
      <div className="sticky top-16 flex h-[calc(100vh-4rem)] w-full items-center justify-center overflow-hidden">
        {/* Layer 1: Revealed Hero Portal */}
        <motion.div
          style={{
            opacity: heroOpacity,
            scale: heroScale,
            y: heroY,
          }}
          className={`relative z-10 w-full py-6 ${
            heroInteractive ? 'pointer-events-auto' : 'pointer-events-none'
          }`}
        >
          <HeroContent
            heroImgFailed={heroImgFailed}
            onHeroImgError={() => setHeroImgFailed(true)}
            onJumpToLevels={onJumpToLevels}
            animateEntrance={heroInteractive}
          />
        </motion.div>

        {/* Layer 2: 3D Architectural Double-Door Study Vault & Kinetic Logo Medallion */}
        <motion.div
          style={{ opacity: gateOpacity }}
          className={`book-perspective absolute inset-0 z-20 flex items-center justify-center ${
            heroInteractive ? 'pointer-events-none' : 'pointer-events-auto'
          }`}
        >
          {/* Twin 3D Hinged Portal Doors */}
          <div className="book-preserve-3d relative flex h-full w-full">
            {/* Left Portal Wing */}
            <motion.div
              style={{
                rotateY: leftDoorRotateY,
                x: leftDoorX,
              }}
              className="relative h-full w-1/2 origin-left overflow-hidden border-r border-[#F5C438]/40 bg-gradient-to-br from-[#07142B] via-[#0A1F47] to-[#061024] shadow-[inset_-24px_0_60px_rgba(0,0,0,0.45)]"
            >
              {/* Subtle Royal Cobalt architectural grid lines */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-6 rounded-l-xl border border-[#2563EB]/25"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-12 right-6 w-px bg-gradient-to-b from-transparent via-[#F5C438]/55 to-transparent"
              />
              <div className="hidden h-full flex-col justify-between p-10 text-left sm:flex">
                <p className="font-mono-tabular text-[11px] tracking-[0.2em] text-[#93C5FD]/75 uppercase">
                  01 · Foundation &amp; Inter
                </p>
                <p className="max-w-xs font-serif-display text-lg text-slate-300/80">
                  Cost Accounting, Corporate Law &amp; Statutory Taxation Compendium.
                </p>
              </div>
            </motion.div>

            {/* Right Portal Wing */}
            <motion.div
              style={{
                rotateY: rightDoorRotateY,
                x: rightDoorX,
              }}
              className="relative h-full w-1/2 origin-right overflow-hidden border-l border-[#F5C438]/40 bg-gradient-to-bl from-[#07142B] via-[#0A1F47] to-[#061024] shadow-[inset_24px_0_60px_rgba(0,0,0,0.45)]"
            >
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-6 rounded-r-xl border border-[#2563EB]/25"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-y-12 left-6 w-px bg-gradient-to-b from-transparent via-[#F5C438]/55 to-transparent"
              />
              <div className="hidden h-full flex-col items-end justify-between p-10 text-right sm:flex">
                <p className="font-mono-tabular text-[11px] tracking-[0.2em] text-[#F5C438]/80 uppercase">
                  02 · Final &amp; Mock Drills
                </p>
                <p className="max-w-xs font-serif-display text-lg text-slate-300/80">
                  Strategic Financial Management, Ind AS &amp; Live ICMAI Updates.
                </p>
              </div>
            </motion.div>
          </div>

          {/* Center Kinetic Seal with Mission CMA Logo & Orbiting Rings */}
          <motion.div
            style={{
              scale: sealScale,
              opacity: sealOpacity,
              y: sealY,
            }}
            className="absolute z-30 flex flex-col items-center px-4 text-center"
          >
            <div className="relative flex items-center justify-center">
              {/* Outer slow-rotating brushed gold compass ring */}
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 36, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute h-56 w-56 rounded-full border border-dashed border-[#F5C438]/45 sm:h-64 sm:w-64"
              />
              {/* Counter-rotating cobalt architectural halo */}
              <motion.div
                animate={{ rotate: -360 }}
                transition={{ duration: 24, repeat: Infinity, ease: 'linear' }}
                className="pointer-events-none absolute h-48 w-48 rounded-full border border-[#2563EB]/50 sm:h-52 sm:w-52"
              />

              {/* Central Logo Medallion */}
              <button
                type="button"
                onClick={openPortalProgrammatically}
                aria-label="Open Mission CMA study portal"
                className="group relative flex h-40 w-40 items-center justify-center overflow-hidden rounded-3xl border-2 border-[#F5C438]/75 bg-[#07142B] p-3 shadow-[0_24px_64px_-12px_rgba(13,71,199,0.55)] transition-transform duration-300 hover:scale-105 sm:h-44 sm:w-44"
              >
                <img
                  src="/logo.png"
                  alt="Mission CMA powered by Cma_hustlee Logo"
                  className="h-full w-full rounded-2xl object-contain"
                />
              </button>
            </div>

            <p className="mt-8 font-serif-display text-xl font-semibold tracking-tight text-white sm:text-2xl">
              Mission CMA Study Portal
            </p>
            <p className="mt-1.5 text-xs font-medium tracking-wide text-[#F5C438]">
              Foundation · Intermediate · Final
            </p>

            <button
              type="button"
              onClick={openPortalProgrammatically}
              className="mt-6 inline-flex items-center gap-2 rounded-lg bg-[#0D47C7] px-5 py-2.5 text-xs font-semibold text-white shadow-lg transition-colors hover:bg-[#1D5CE6]"
            >
              <span>Scroll or Click to Enter</span>
              <ArrowDown className="h-3.5 w-3.5" />
            </button>
          </motion.div>
        </motion.div>
      </div>
    </div>
  );
}

interface HeroContentProps {
  heroImgFailed: boolean;
  onHeroImgError: () => void;
  onJumpToLevels: () => void;
  animateEntrance: boolean;
}

function HeroContent({
  heroImgFailed,
  onHeroImgError,
  onJumpToLevels,
  animateEntrance,
}: HeroContentProps) {
  return (
    <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
      <div className="grid items-stretch gap-10 lg:grid-cols-12 lg:gap-12">
        <div className="flex flex-col justify-center lg:col-span-7">
          <div className="flex items-center gap-2 text-xs font-semibold tracking-wide text-[#0D47C7] dark:text-[#F5C438]">
            <Compass className="h-4 w-4 shrink-0" />
            <span>Foundation · Intermediate · Final</span>
          </div>

          <motion.h1
            initial={false}
            animate={animateEntrance ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="mt-3 text-balance font-serif-display text-[clamp(2rem,3.6vw,3.35rem)] font-bold leading-[1.12] tracking-tight text-[#07142B] dark:text-[#F8FAFC]"
          >
            Mission CMA: your journey to becoming a Cost and Management Accountant.
          </motion.h1>

          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 dark:text-slate-300">
            Access structured chapter notes, Revision Test Papers, Model Test Papers, past exam
            solutions, timed mock tests, and live official ICMAI updates—built for serious CMA
            aspirants.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/library"
              className="inline-flex items-center gap-2 rounded-lg bg-[#0D47C7] px-6 py-3 text-sm font-semibold whitespace-nowrap text-white shadow-sm transition-colors hover:bg-[#1D5CE6] dark:bg-[#F5C438] dark:text-[#050C1C] dark:hover:bg-[#FDE047]"
            >
              <span>Browse Study Library</span>
              <ArrowRight className="h-4 w-4" />
            </Link>

            <button
              type="button"
              onClick={onJumpToLevels}
              className="inline-flex items-center gap-2 rounded-lg border border-[#CBD5E1] bg-white px-5 py-3 text-sm font-medium whitespace-nowrap text-[#07142B] transition-colors hover:border-[#0D47C7] hover:text-[#0D47C7] dark:border-[#1E335C] dark:bg-[#0A1733] dark:text-slate-100 dark:hover:border-[#F5C438] dark:hover:text-[#F5C438]"
            >
              Explore CMA Levels
            </button>
          </div>
        </div>

        <div className="lg:col-span-5">
          <div className="relative h-full min-h-[290px] overflow-hidden rounded-xl border border-[#DCE4F2] bg-[#07142B] shadow-md dark:border-[#1D3566]">
            {!heroImgFailed ? (
              <img
                src="/images/hero-cma-study.webp"
                alt="Quiet executive accounting study desk at dusk with a deep navy blotter, warm brass lamp, open financial ledger, and fountain pen."
                onError={onHeroImgError}
                className="h-full w-full object-cover"
              />
            ) : (
              <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#0A1F47] to-[#050C1C] p-8 text-center">
                <img src="/logo.png" alt="Mission CMA Logo" className="h-24 w-24 rounded-xl object-contain" />
                <p className="mt-4 font-serif-display text-xl text-white">Mission CMA Archive</p>
              </div>
            )}
            <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#050C1C]/95 via-[#050C1C]/55 to-transparent p-5">
              <p className="text-xs font-semibold text-[#F5C438]">
                2022 Syllabus Aligned · Powered by Cma_hustlee
              </p>
              <p className="mt-1 text-xs text-slate-200">
                20 papers across Foundation, Intermediate &amp; Final
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
