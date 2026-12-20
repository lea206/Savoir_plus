import { BookOpen, PlayCircle, Smartphone } from 'lucide-react';
import React, { useEffect, useRef, useState } from 'react';
import { useLanguage } from '../../context/LanguageContext.tsx';

export function VitrineMethodBento() {
  const { lang, t } = useLanguage();
  const stageRef = useRef<HTMLDivElement | null>(null);
  const targetRef = useRef<number>(1);
  const currentRef = useRef<number>(1);
  const dragRef = useRef<{
    active: boolean;
    pointerId: number | null;
    startX: number;
    startProgress: number;
    moved: boolean;
  }>({
    active: false,
    pointerId: null,
    startX: 0,
    startProgress: 1,
    moved: false,
  });

  const [progress, setProgress] = useState<number>(1);

  const slides = [
    {
      id: 'taxonomy',
      tag: t.vitrine.method1Tag,
      title: t.vitrine.method1Title,
      desc: t.vitrine.method1Desc,
      foot: t.vitrine.method1Foot,
      icon: BookOpen,
      visual: (
        <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-50 dark:bg-[#000000] p-4 space-y-2">
          <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
            <span className="font-mono-num font-semibold text-accent">01</span>
            <span>Francophone / Anglophone</span>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-white dark:bg-[#111111] px-3 py-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 border border-neutral-200/70 dark:border-neutral-800">
            <span>{lang === 'en' ? 'Cycle 1 · Form 1' : 'Premier cycle · 6e'}</span>
            <span className="font-mono-num text-accent">→</span>
          </div>
          <div className="flex items-center justify-between rounded-xl bg-white dark:bg-[#111111] px-3 py-2 text-xs font-medium text-neutral-700 dark:text-neutral-300 border border-neutral-200/70 dark:border-neutral-800">
            <span>{lang === 'en' ? 'Mathematics · Chapter 1' : 'Mathématiques · Chapitre 1'}</span>
            <span className="font-mono-num text-accent">→</span>
          </div>
        </div>
      ),
    },
    {
      id: 'resume',
      tag: t.vitrine.method2Tag,
      title: t.vitrine.method2Title,
      desc: t.vitrine.method2Desc,
      foot: '10s · 90%',
      icon: PlayCircle,
      visual: (
        <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-50 dark:bg-[#000000] p-4 flex items-center justify-between gap-4">
          <div className="space-y-2 flex-1">
            <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
              <span className="font-mono-num font-semibold text-accent">02</span>
              <span className="font-mono-num">90%</span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-neutral-200 dark:bg-neutral-800">
              <div className="h-full w-[90%] rounded-full bg-accent" />
            </div>
            <p className="text-xs text-neutral-600 dark:text-neutral-400">08:42 / 09:40</p>
          </div>
          <img
            src="/assets/optimized/thumb_2.webp"
            alt={t.vitrine.method2Title}
            loading="lazy"
            decoding="async"
            referrerPolicy="no-referrer"
            className="h-16 w-16 sm:h-20 sm:w-20 object-contain rounded-xl shrink-0"
          />
        </div>
      ),
    },
    {
      id: 'mobile',
      tag: t.vitrine.method3Tag,
      title: t.vitrine.method3Title,
      desc: t.vitrine.method3Desc,
      foot: t.vitrine.method3Foot,
      icon: Smartphone,
      visual: (
        <div className="rounded-2xl border border-neutral-200/80 dark:border-neutral-800 bg-neutral-50 dark:bg-[#000000] p-4 space-y-2.5">
          <div className="flex items-center justify-between text-xs text-neutral-500 dark:text-neutral-400">
            <span className="font-mono-num font-semibold text-accent">03</span>
            <span>360px+</span>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-white dark:bg-[#111111] px-3 py-2.5 border border-neutral-200/70 dark:border-neutral-800">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent/10 text-accent">
              <Smartphone className="h-4 w-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-neutral-900 dark:text-white truncate">
                {t.vitrine.method3Title}
              </p>
              <p className="text-[11px] text-neutral-500 dark:text-neutral-400 truncate">
                {t.vitrine.method3Foot}
              </p>
            </div>
          </div>
        </div>
      ),
    },
  ];

  const maxIndex = slides.length - 1;

  // Smooth spring/lerp animation loop following mouse or finger movement in real time,
  // paused automatically when scrolled off-screen to save battery on mobile devices.
  useEffect(() => {
    const el = stageRef.current;
    if (!el) return;

    let rafId = 0;
    let isVisible = true;
    const stopLoop = () => {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = () => {
      if (!isVisible) {
        rafId = 0;
        return;
      }
      const diff = targetRef.current - currentRef.current;
      if (Math.abs(diff) > 0.001) {
        currentRef.current += diff * 0.16;
        setProgress(currentRef.current);
      } else if (currentRef.current !== targetRef.current) {
        currentRef.current = targetRef.current;
        setProgress(currentRef.current);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    const startLoop = () => {
      if (!rafId && isVisible) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const observer =
      typeof IntersectionObserver !== 'undefined'
        ? new IntersectionObserver(
            (entries) => {
              isVisible = Boolean(entries[0]?.isIntersecting);
              if (isVisible) startLoop();
              else stopLoop();
            },
            { threshold: 0.05 }
          )
        : null;

    if (observer) observer.observe(el);
    startLoop();

    return () => {
      stopLoop();
      observer?.disconnect();
    };
  }, []);

  const clampProgress = (val: number) => Math.max(0, Math.min(maxIndex, val));

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    dragRef.current = {
      active: e.pointerType !== 'mouse',
      pointerId: e.pointerId,
      startX: e.clientX,
      startProgress: targetRef.current,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const stage = stageRef.current;
    if (!stage) return;

    // On touch/pen drag: track finger 1:1 continuously
    if (dragRef.current.active && e.pointerId === dragRef.current.pointerId) {
      const dx = e.clientX - dragRef.current.startX;
      if (Math.abs(dx) > 6) dragRef.current.moved = true;
      const sensitivity = Math.max(180, stage.clientWidth * 0.42);
      targetRef.current = Math.max(
        -0.2,
        Math.min(maxIndex + 0.2, dragRef.current.startProgress - dx / sensitivity)
      );
      return;
    }

    // On mouse hover: smoothly follow horizontal mouse position across the stage
    if (e.pointerType === 'mouse') {
      const rect = stage.getBoundingClientRect();
      if (rect.width <= 0) return;
      const ratio = (e.clientX - rect.left) / rect.width;
      // Map inner 72% of width [0.14..0.86] cleanly to [0..maxIndex]
      const mapped = ((ratio - 0.14) / 0.72) * maxIndex;
      targetRef.current = clampProgress(mapped);
    }
  };

  const handlePointerUpOrCancel = () => {
    if (dragRef.current.active) {
      targetRef.current = clampProgress(Math.round(targetRef.current));
    }
    dragRef.current.active = false;
    dragRef.current.pointerId = null;
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (Math.abs(e.deltaX) <= Math.abs(e.deltaY) || Math.abs(e.deltaX) < 4) return;
    targetRef.current = clampProgress(targetRef.current + e.deltaX * 0.004);
  };

  return (
    <section id="methode" className="mx-auto max-w-6xl px-4 sm:px-8 py-12">
      <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-neutral-950 dark:text-white mb-6 sm:mb-8">
        {t.vitrine.methodTitle}
      </h2>

      {/* Pointer-driven 3D Coverflow Stage */}
      <div
        ref={stageRef}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUpOrCancel}
        onPointerCancel={handlePointerUpOrCancel}
        onWheel={handleWheel}
        style={{ perspective: '1200px' }}
        className="relative w-full overflow-hidden rounded-3xl border border-neutral-200 dark:border-neutral-800 bg-gradient-to-b from-neutral-50 to-white dark:from-[#080808] dark:to-[#111111] py-8 sm:py-10 select-none touch-pan-y cursor-grab active:cursor-grabbing"
      >
        <div
          style={{ transformStyle: 'preserve-3d' }}
          className="relative mx-auto h-[415px] sm:h-[375px] w-full"
        >
          {slides.map((slide, idx) => {
            const offset = idx - progress;
            const abs = Math.abs(offset);
            const sign = offset < 0 ? -1 : 1;

            const shiftPct =
              abs <= 1 ? offset * 56 : sign * (56 + (abs - 1) * 34);
            const shiftZ = -abs * 135;
            const scale = Math.max(0.68, 1 - abs * 0.16);
            const rotateY = Math.max(-42, Math.min(42, -offset * 28));
            const opacity = Math.max(0.32, 1 - abs * 0.34);
            const blur = abs < 0.08 ? 0 : Math.min(2.4, abs * 1.1);
            const zIndex = Math.round(40 - abs * 10);
            const isFocused = abs < 0.35;

            const Icon = slide.icon;

            return (
              <div
                key={slide.id}
                onClick={() => {
                  if (!dragRef.current.moved) {
                    targetRef.current = idx;
                  }
                }}
                style={{
                  left: '50%',
                  top: '50%',
                  transform: `translate3d(calc(-50% + ${shiftPct}%), -50%, ${shiftZ}px) scale(${scale}) rotateY(${rotateY}deg)`,
                  opacity,
                  filter: `blur(${blur.toFixed(2)}px)`,
                  zIndex,
                }}
                className={`absolute w-[82%] sm:w-[66%] md:w-[54%] max-w-[520px] rounded-3xl border p-6 sm:p-8 flex flex-col justify-between gap-5 transition-shadow duration-200 ${
                  isFocused
                    ? 'border-accent/40 bg-white dark:bg-[#111111] shadow-2xl shadow-accent/10'
                    : 'border-neutral-200 dark:border-neutral-800 bg-white/95 dark:bg-[#0F0F0F]/95 cursor-pointer'
                }`}
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="font-mono-num text-xs font-semibold text-accent">{slide.tag}</p>
                    <Icon className="h-4 w-4 text-accent shrink-0" />
                  </div>
                  <h3 className="font-display text-lg sm:text-xl font-bold text-neutral-950 dark:text-white">
                    {slide.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
                    {slide.desc}
                  </p>
                </div>

                {slide.visual}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
