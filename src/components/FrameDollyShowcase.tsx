"use client";

import { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Check,
  Sparkles,
  ZoomIn,
} from "lucide-react";
import { FRAME_SHOWCASE, type FrameShowcaseItem } from "@/config/swf-data";

interface FrameDollyShowcaseProps {
  frames?: FrameShowcaseItem[];
  selectedFrameId: string | null;
  onSelectFrame: (frame: FrameShowcaseItem) => void;
}

const IDENT = "translate3d(0px, 0px, 0) scale(1)";
const EASE_IN = "cubic-bezier(0.55, 0, 0.22, 1)";
const EASE_OUT = "cubic-bezier(0.5, 0, 0.3, 1)";

// Bold Puffle-style focus-rack motion blur keyframes
const DIM_IN: Keyframe[] = [
  { filter: "brightness(1) blur(0px)", opacity: 1 },
  { filter: "brightness(0.62) blur(10px)", opacity: 0.65, offset: 0.4 },
  { filter: "brightness(0.24) blur(3.2px)", opacity: 0.34 },
];

const DIM_OUT: Keyframe[] = [
  { filter: "brightness(0.24) blur(3.2px)", opacity: 0.34 },
  { filter: "brightness(0.68) blur(8px)", opacity: 0.74, offset: 0.5 },
  { filter: "brightness(1) blur(0px)", opacity: 1 },
];

const DIM_PAN: Keyframe[] = [
  { filter: "brightness(0.24) blur(3.2px)", opacity: 0.34 },
  { filter: "brightness(0.52) blur(11px)", opacity: 0.56, offset: 0.4 },
  { filter: "brightness(0.24) blur(3.2px)", opacity: 0.34 },
];

const FOCUS_PAN_IN: Keyframe[] = [
  { filter: "brightness(0.24) blur(3.2px)", opacity: 0.34 },
  { filter: "brightness(0.82) blur(5.5px)", opacity: 0.86, offset: 0.35 },
  { filter: "brightness(1) blur(0px)", opacity: 1 },
];

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function dur(ms: number): number {
  return prefersReducedMotion() ? 0 : ms;
}

export default function FrameDollyShowcase({
  frames = FRAME_SHOWCASE,
  selectedFrameId,
  onSelectFrame,
}: FrameDollyShowcaseProps) {
  const safeFrames = frames.length > 0 ? frames : FRAME_SHOWCASE;
  const isScrollableShelf = safeFrames.length > 5;

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);
  const [panelVisible, setPanelVisible] = useState(false);
  const [justPickedId, setJustPickedId] = useState<string | null>(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const stageRef = useRef<HTMLDivElement>(null);
  const camRef = useRef<HTMLDivElement>(null);
  const shelfRef = useRef<HTMLDivElement>(null);
  const nicheRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const camAnimRef = useRef<Animation | null>(null);
  const camTransformRef = useRef<string>(IDENT);
  const timersRef = useRef<number[]>([]);
  const activeIndexRef = useRef<number | null>(null);
  const dragStateRef = useRef({
    down: false,
    startX: 0,
    startScroll: 0,
    moved: false,
  });

  useEffect(() => {
    activeIndexRef.current = activeIndex;
  }, [activeIndex]);

  const updateScrollIndicators = useCallback(() => {
    const shelf = shelfRef.current;
    if (!shelf || !isScrollableShelf) {
      setCanScrollLeft(false);
      setCanScrollRight(false);
      return;
    }
    setCanScrollLeft(shelf.scrollLeft > 8);
    setCanScrollRight(
      shelf.scrollLeft + shelf.clientWidth < shelf.scrollWidth - 8
    );
  }, [isScrollableShelf]);

  useEffect(() => {
    updateScrollIndicators();
    window.addEventListener("resize", updateScrollIndicators);
    return () => window.removeEventListener("resize", updateScrollIndicators);
  }, [updateScrollIndicators, safeFrames.length]);

  const scrollShelfBy = useCallback((deltaX: number) => {
    const shelf = shelfRef.current;
    if (!shelf) return;
    shelf.scrollBy({ left: deltaX, behavior: "smooth" });
  }, []);

  const ensureNicheInShelfView = useCallback((idx: number) => {
    const shelf = shelfRef.current;
    const niche = nicheRefs.current[idx];
    if (!shelf || !niche || shelf.scrollWidth <= shelf.clientWidth + 4) return;

    const cardEl = niche.parentElement;
    if (!cardEl) return;
    const itemLeft = cardEl.offsetLeft;
    const itemRight = itemLeft + cardEl.offsetWidth;
    const viewLeft = shelf.scrollLeft + 16;
    const viewRight = shelf.scrollLeft + shelf.clientWidth - 16;

    if (itemLeft < viewLeft || itemRight > viewRight) {
      const targetLeft = Math.max(
        0,
        Math.min(
          shelf.scrollWidth - shelf.clientWidth,
          itemLeft - (shelf.clientWidth - cardEl.offsetWidth) / 2
        )
      );
      shelf.scrollLeft = targetLeft;
    }
  }, []);

  const clearTimers = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  const schedule = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  useEffect(() => {
    return () => {
      clearTimers();
      camAnimRef.current?.cancel();
    };
  }, [clearTimers]);

  const computeDolly = useCallback((idx: number): string => {
    const stage = stageRef.current;
    const cam = camRef.current;
    const niche = nicheRefs.current[idx];
    if (!stage || !cam || !niche) return IDENT;

    const stageRect = stage.getBoundingClientRect();
    const isMobile = stageRect.width < 768;

    // Measure untransformed niche geometry relative to camera container (accounting for horizontal shelf scroll)
    let el: HTMLElement | null = niche;
    let ox = 0;
    let oy = 0;
    while (el && el !== cam) {
      ox += el.offsetLeft;
      oy += el.offsetTop;
      const parent = el.offsetParent as HTMLElement | null;
      if (parent && parent !== cam) {
        ox -= parent.scrollLeft;
        oy -= parent.scrollTop;
      }
      el = parent;
    }

    const nw = niche.offsetWidth;
    const nh = niche.offsetHeight;
    const cx = ox + nw / 2;
    const cy = oy + nh / 2;

    const W = stageRect.width;
    const H = stageRect.height;

    // Deeper, bolder Puffle dolly scale so zoom-in feels truly cinematic
    const scale = isMobile
      ? Math.min((W * 0.62) / nw, (H * 0.47) / nh)
      : Math.min((W * 0.33) / nw, (H * 0.84) / nh);

    const targetX = isMobile ? W * 0.5 : W * 0.65;
    const targetY = isMobile ? H * 0.28 : H * 0.5;

    const tx = targetX - cx * scale;
    const ty = targetY - cy * scale;
    return `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`;
  }, []);

  const animateCamera = useCallback(
    (toTransform: string, ms: number, easing: string) => {
      const cam = camRef.current;
      if (!cam) return;

      const fromTransform = camTransformRef.current;
      camAnimRef.current?.cancel();

      const d = dur(ms);
      if (d === 0) {
        cam.style.transform = toTransform;
        camTransformRef.current = toTransform;
        return;
      }

      camAnimRef.current = cam.animate(
        [{ transform: fromTransform }, { transform: toTransform }],
        { duration: d, easing, fill: "forwards" }
      );
      camTransformRef.current = toTransform;
    },
    []
  );

  const animateNiches = useCallback(
    (mode: "in" | "pan" | "out", focusIdx: number) => {
      const d = dur(mode === "out" ? 1200 : 1350);
      nicheRefs.current.forEach((btn, k) => {
        if (!btn) return;
        btn.getAnimations().forEach((a) => a.cancel());

        if (d === 0) {
          if (mode === "out" || k === focusIdx) {
            btn.style.filter = "";
            btn.style.opacity = "";
          } else {
            btn.style.filter = "brightness(0.24) blur(3.2px)";
            btn.style.opacity = "0.34";
          }
          return;
        }

        if (mode === "in") {
          if (k === focusIdx) {
            btn.animate([{ filter: "brightness(1) blur(0px)", opacity: 1 }], {
              duration: d,
              fill: "forwards",
            });
          } else {
            btn.animate(DIM_IN, {
              duration: d,
              easing: "ease-in-out",
              fill: "forwards",
            });
          }
        } else if (mode === "pan") {
          if (k === focusIdx) {
            btn.animate(FOCUS_PAN_IN, {
              duration: d,
              easing: "ease-in-out",
              fill: "forwards",
            });
          } else {
            btn.animate(DIM_PAN, {
              duration: d,
              easing: "ease-in-out",
              fill: "forwards",
            });
          }
        } else {
          if (k === focusIdx) {
            btn.animate([{ filter: "brightness(1) blur(0px)", opacity: 1 }], {
              duration: d,
              fill: "forwards",
            });
          } else {
            const anim = btn.animate(DIM_OUT, {
              duration: d,
              easing: "ease-in-out",
              fill: "forwards",
            });
            anim.finished
              .then(() => {
                if (activeIndexRef.current === null) {
                  anim.cancel();
                  btn.style.filter = "";
                  btn.style.opacity = "";
                }
              })
              .catch(() => {});
          }
        }
      });
    },
    []
  );

  const openNiche = useCallback(
    (idx: number) => {
      clearTimers();
      setHoveredIndex(null);
      ensureNicheInShelfView(idx);
      updateScrollIndicators();
      setActiveIndex(idx);
      setPanelVisible(false);

      const targetTransform = computeDolly(idx);
      animateNiches("in", idx);
      animateCamera(targetTransform, 1350, EASE_IN);

      schedule(() => setPanelVisible(true), dur(660));
    },
    [
      animateCamera,
      animateNiches,
      clearTimers,
      computeDolly,
      ensureNicheInShelfView,
      schedule,
      updateScrollIndicators,
    ]
  );

  const closeNiche = useCallback(() => {
    const prevIdx = activeIndexRef.current;
    if (prevIdx === null) return;

    clearTimers();
    setPanelVisible(false);

    schedule(() => {
      animateNiches("out", prevIdx);
      animateCamera(IDENT, 1200, EASE_OUT);

      schedule(() => {
        camAnimRef.current?.cancel();
        if (camRef.current) camRef.current.style.transform = "";
        camTransformRef.current = IDENT;
        nicheRefs.current.forEach((btn) => {
          if (!btn) return;
          btn.getAnimations().forEach((a) => a.cancel());
          btn.style.filter = "";
          btn.style.opacity = "";
        });
        setActiveIndex(null);
      }, dur(1200));
    }, dur(160));
  }, [animateCamera, animateNiches, clearTimers, schedule]);

  const stepNiche = useCallback(
    (dir: number) => {
      const curIdx = activeIndexRef.current;
      if (curIdx === null || safeFrames.length === 0) return;

      clearTimers();
      const next = (curIdx + dir + safeFrames.length) % safeFrames.length;
      setPanelVisible(false);

      schedule(() => {
        ensureNicheInShelfView(next);
        updateScrollIndicators();
        setActiveIndex(next);
        const targetTransform = computeDolly(next);
        animateNiches("pan", next);
        animateCamera(targetTransform, 1250, EASE_IN);

        schedule(() => setPanelVisible(true), dur(600));
      }, dur(160));
    },
    [
      animateCamera,
      animateNiches,
      clearTimers,
      computeDolly,
      ensureNicheInShelfView,
      safeFrames.length,
      schedule,
      updateScrollIndicators,
    ]
  );

  // Recalculate camera smoothly on viewport resize while zoomed
  useEffect(() => {
    const onResize = () => {
      const curIdx = activeIndexRef.current;
      if (curIdx !== null) {
        const nextT = computeDolly(curIdx);
        camAnimRef.current?.cancel();
        if (camRef.current) {
          camRef.current.style.transform = nextT;
        }
        camTransformRef.current = nextT;
      }
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, [computeDolly]);

  // Keyboard navigation (Esc, ArrowLeft, ArrowRight) matching Puffle reference
  useEffect(() => {
    if (activeIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeNiche();
      if (e.key === "ArrowRight") stepNiche(1);
      if (e.key === "ArrowLeft") stepNiche(-1);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeIndex, closeNiche, stepNiche]);

  const activeItem =
    activeIndex !== null ? safeFrames[activeIndex] ?? null : null;
  const hoveredItem =
    hoveredIndex !== null ? safeFrames[hoveredIndex] ?? null : null;
  const isZoomed = activeIndex !== null;

  function handleShelfMouseDown(e: React.MouseEvent<HTMLDivElement>) {
    if (!isScrollableShelf || isZoomed || e.button !== 0) return;
    const shelf = shelfRef.current;
    if (!shelf) return;
    dragStateRef.current = {
      down: true,
      startX: e.clientX,
      startScroll: shelf.scrollLeft,
      moved: false,
    };
  }

  function handleShelfMouseMove(e: React.MouseEvent<HTMLDivElement>) {
    if (!dragStateRef.current.down) return;
    const shelf = shelfRef.current;
    if (!shelf) return;
    const dx = e.clientX - dragStateRef.current.startX;
    if (Math.abs(dx) > 6) {
      dragStateRef.current.moved = true;
      setIsDragging(true);
    }
    if (dragStateRef.current.moved) {
      e.preventDefault();
      shelf.scrollLeft = dragStateRef.current.startScroll - dx;
    }
  }

  function handleShelfMouseUp() {
    if (!dragStateRef.current.down) return;
    dragStateRef.current.down = false;
    setIsDragging(false);
    window.setTimeout(() => {
      dragStateRef.current.moved = false;
    }, 60);
  }

  function launchFlyToBooking(item: FrameShowcaseItem) {
    const curIdx = activeIndexRef.current;
    const sourceEl = curIdx !== null ? nicheRefs.current[curIdx] : null;

    // Pick whichever Booking pill is currently rendered (desktop vs mobile)
    const desktopPill = document.getElementById("swf-booking-pill");
    const mobilePill = document.getElementById("swf-booking-pill-mobile");
    const desktopRect = desktopPill?.getBoundingClientRect();
    const isDesktopVisible = Boolean(
      desktopRect && desktopRect.width > 0 && desktopRect.height > 0
    );

    const targetPill = isDesktopVisible ? desktopPill : mobilePill;
    const targetCountId = isDesktopVisible
      ? "swf-booking-count"
      : "swf-booking-count-mobile";
    const targetCountEl = document.getElementById(targetCountId) ?? targetPill;

    const flightDur = dur(1050);
    if (!sourceEl || !targetPill || !targetCountEl || flightDur === 0) {
      onSelectFrame(item);
      setJustPickedId(item.id);
      window.setTimeout(() => setJustPickedId(null), 1800);
      return;
    }

    const sr = sourceEl.getBoundingClientRect();
    const tr = targetCountEl.getBoundingClientRect();
    const side = Math.min(sr.width, sr.height) * 0.86;
    const sx0 = sr.left + (sr.width - side) / 2;
    const sy0 = sr.top + (sr.height - side) / 2;
    const ex = tr.left + tr.width / 2 - side / 2;
    const ey = tr.top + tr.height / 2 - side / 2;

    const fly = document.createElement("div");
    fly.setAttribute("aria-hidden", "true");
    Object.assign(fly.style, {
      position: "fixed",
      left: "0px",
      top: "0px",
      width: `${side}px`,
      height: `${side}px`,
      zIndex: "80",
      pointerEvents: "none",
      willChange: "transform",
    });

    const ball = document.createElement("div");
    Object.assign(ball.style, {
      width: "100%",
      height: "100%",
      borderRadius: "16%",
      backgroundImage: `url(${item.image})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
      boxShadow:
        "0 0 0 2px rgba(255, 255, 255, 0.92), 0 0 42px rgba(255, 255, 255, 0.65), 0 18px 46px rgba(0, 0, 0, 0.8)",
      willChange: "transform, border-radius, opacity",
    });

    fly.appendChild(ball);
    document.body.appendChild(fly);

    // Puffle dual-axis parabolic arc: smooth X glide + dramatic Y lift then dive into Booking pill
    fly.animate(
      [
        { transform: `translateX(${sx0}px)` },
        { transform: `translateX(${ex}px)` },
      ],
      {
        duration: flightDur * 0.8,
        easing: "cubic-bezier(0.38, 0, 0.28, 1)",
        fill: "forwards",
      }
    );

    const rMid = (side * 0.28) / 2;
    const pillCy = tr.top + tr.height / 2;
    const peak = Math.max(pillCy - 32, 8 + rMid) - side / 2;

    ball.animate(
      [
        {
          transform: `translateY(${sy0}px) scale(1)`,
          borderRadius: "16%",
          opacity: 1,
          offset: 0,
        },
        {
          transform: `translateY(${(sy0 + peak) / 2}px) scale(0.58)`,
          borderRadius: "50%",
          opacity: 1,
          offset: 0.38,
        },
        {
          transform: `translateY(${peak}px) scale(0.28)`,
          borderRadius: "50%",
          opacity: 1,
          offset: 0.72,
        },
        {
          transform: `translateY(${ey}px) scale(0.11)`,
          borderRadius: "50%",
          opacity: 0.9,
          offset: 1,
        },
      ],
      {
        duration: flightDur,
        easing: "linear",
        fill: "forwards",
      }
    );

    setJustPickedId(item.id);
    window.setTimeout(() => {
      fly.remove();
      onSelectFrame(item);

      // Luminous landing shockwave pulse around Booking pill
      const pr = targetPill.getBoundingClientRect();
      const ring = document.createElement("div");
      ring.setAttribute("aria-hidden", "true");
      Object.assign(ring.style, {
        position: "fixed",
        left: `${pr.left}px`,
        top: `${pr.top}px`,
        width: `${pr.width}px`,
        height: `${pr.height}px`,
        borderRadius: "9999px",
        border: "2px solid rgba(255,255,255,0.95)",
        boxShadow: "0 0 28px rgba(255,255,255,0.75)",
        zIndex: "79",
        pointerEvents: "none",
      });
      document.body.appendChild(ring);
      const ringAnim = ring.animate(
        [
          { transform: "scale(1)", opacity: 0.95 },
          { transform: "scale(1.42)", opacity: 0 },
        ],
        { duration: dur(520), easing: "cubic-bezier(0.2, 0.8, 0.2, 1)" }
      );
      ringAnim.finished.then(() => ring.remove()).catch(() => ring.remove());

      // Bold Puffle pill squish & count badge pop on landing
      window.requestAnimationFrame(() => {
        targetPill.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(0.88)" },
            { transform: "scale(1.12)" },
            { transform: "scale(0.97)" },
            { transform: "scale(1)" },
          ],
          { duration: dur(480), easing: "ease-out" }
        );

        const freshBadge = document.getElementById(targetCountId);
        freshBadge?.animate(
          [
            { transform: "scale(1)" },
            { transform: "scale(1.65)" },
            { transform: "scale(0.9)" },
            { transform: "scale(1)" },
          ],
          { duration: dur(520), easing: "ease-out" }
        );
      });
    }, flightDur);

    window.setTimeout(() => setJustPickedId(null), flightDur + 1400);
  }

  return (
    <section
      id="frame"
      className="relative py-12 sm:py-20"
      aria-labelledby="frame-showcase-heading"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div>
          <p className="text-[11px] font-medium uppercase tracking-[0.26em] text-zinc-400">
            Galeri Layout Frame · Koleksi SWF
          </p>
          <h2
            id="frame-showcase-heading"
            className="mt-2 font-serif text-3xl font-normal tracking-tight text-white sm:text-4xl lg:text-[42px]"
          >
            Pilih <span className="italic text-zinc-300">kanvas frame</span>{" "}
            acaramu.
          </h2>
        </div>

        {/* Interactive Camera Dolly Stage (Borderless Floating Darkroom Gallery + Puffle choreography) */}
        <div
          ref={stageRef}
          className="relative mt-6 h-[610px] w-full overflow-hidden rounded-2xl border border-white/[0.06] bg-[#08080A] shadow-[0_36px_120px_rgba(0,0,0,0.92)] sm:mt-7 sm:h-[600px] sm:rounded-3xl md:h-[min(585px,calc(100svh-115px))] md:min-h-[520px]"
        >
          {/* Ambient Darkroom Architectural Wall + Floor Fade */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0"
          >
            <div className="absolute -top-24 left-1/2 h-96 w-[920px] -translate-x-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.18)_0%,rgba(200,200,215,0.06)_45%,transparent_74%)] blur-3xl" />
            <div
              className={`absolute inset-0 bg-[#040406] transition-opacity duration-900 ${
                isZoomed ? "opacity-80" : "opacity-0"
              }`}
            />
            <div
              className="absolute inset-x-0 top-[62%] bottom-0"
              style={{
                background:
                  "linear-gradient(180deg, rgba(8,8,10,0) 0%, rgba(8,8,10,0.62) 48%, rgba(4,4,6,0.98) 100%)",
              }}
            />
          </div>

          {/* Moving Camera Container (driven by Puffle WAAPI dolly) */}
          <div
            ref={camRef}
            style={{ transformOrigin: "0 0" }}
            className={`relative flex h-full w-full items-start justify-center pb-36 will-change-transform ${
              isScrollableShelf
                ? "px-0 pt-4 sm:pt-7 md:pt-8"
                : "px-3 pt-5 sm:px-8 sm:pt-9 md:pt-10"
            }`}
          >
            {/* Shelf Grid: classic 5-across centered when <= 5; smooth single horizontal swipe/drag rail when > 5 */}
            <div
              ref={shelfRef}
              onScroll={updateScrollIndicators}
              onMouseDown={handleShelfMouseDown}
              onMouseMove={handleShelfMouseMove}
              onMouseUp={handleShelfMouseUp}
              onMouseLeave={handleShelfMouseUp}
              className={
                isScrollableShelf
                  ? `relative flex w-full flex-nowrap items-start gap-4 overflow-x-auto px-5 pb-6 pt-3 select-none [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:gap-5 sm:px-10 ${
                      isDragging ? "cursor-grabbing" : "cursor-grab"
                    }`
                  : "relative flex w-full max-w-5xl flex-wrap items-start justify-center gap-x-2.5 gap-y-3 sm:gap-x-3 sm:gap-y-4 md:grid md:grid-cols-5 md:gap-4 lg:gap-5"
              }
            >
              {safeFrames.map((item, idx) => {
                const isActive = activeIndex === idx;
                const isOtherZoomed = isZoomed && !isActive;
                const isHovered = !isZoomed && hoveredIndex === idx;
                const isOtherHovered =
                  !isZoomed && hoveredIndex !== null && hoveredIndex !== idx;
                const isSelectedForBooking = selectedFrameId === item.id;

                // On mobile <=5: Puffle 2-over-3 rhythm; when >5: uniform swipeable cards in one continuous row
                const slotWidthClass = isScrollableShelf
                  ? "w-[152px] shrink-0 sm:w-[172px] md:w-[186px] lg:w-[196px]"
                  : `${idx < 2 ? "w-[37%] sm:w-[30%]" : "w-[27%] sm:w-[24%]"} md:w-full`;

                return (
                  <div
                    key={item.id}
                    className={`relative flex flex-col items-center ${slotWidthClass}`}
                  >
                    {/* Backlit silver halo behind recessed alcove on hover / zoom */}
                    <div
                      aria-hidden="true"
                      className={`pointer-events-none absolute -inset-4 rounded-2xl bg-[radial-gradient(circle_at_center,rgba(255,255,255,0.34)_0%,rgba(220,220,235,0.12)_48%,transparent_72%)] blur-2xl transition-opacity duration-500 ${
                        isActive || isHovered ? "opacity-100" : "opacity-0"
                      }`}
                    />

                    {/* Borderless Floating Darkroom Showcase Slot (downlight + spotlight + dolly intact, zero white box) */}
                    <button
                      ref={(el) => {
                        nicheRefs.current[idx] = el;
                      }}
                      type="button"
                      onClick={() => {
                        if (dragStateRef.current.moved) return;
                        openNiche(idx);
                      }}
                      onMouseEnter={() => setHoveredIndex(idx)}
                      onMouseLeave={() =>
                        setHoveredIndex((prev) => (prev === idx ? null : prev))
                      }
                      onFocus={() => setHoveredIndex(idx)}
                      onBlur={() =>
                        setHoveredIndex((prev) => (prev === idx ? null : prev))
                      }
                      aria-label={`Lihat detail frame ${item.first} ${item.second}`}
                      className={`group relative aspect-[2/3] w-full overflow-visible bg-transparent pt-3 text-left transition-all duration-500 ease-out will-change-[transform,filter,opacity] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/50 sm:pt-3.5 ${
                        isOtherZoomed ? "pointer-events-none" : ""
                      } ${
                        isHovered
                          ? "-translate-y-2.5 scale-[1.05]"
                          : isOtherHovered
                          ? "opacity-65 brightness-[0.62]"
                          : ""
                      }`}
                    >
                      {/* Overhead Downlight Lamp Bar + Soft Spotlight Cone */}
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 z-10 flex flex-col items-center"
                      >
                        <div
                          className={`h-[3px] w-[52%] rounded-full bg-white transition-all duration-500 ${
                            isHovered || isActive
                              ? "opacity-100 shadow-[0_0_18px_5px_rgba(255,255,255,0.9)]"
                              : "opacity-75 shadow-[0_0_12px_2px_rgba(255,255,255,0.45)]"
                          }`}
                        />
                        <div
                          className={`h-24 w-[96%] bg-[radial-gradient(ellipse_at_top,rgba(255,255,255,0.36)_0%,rgba(244,244,248,0.1)_48%,transparent_80%)] transition-opacity duration-500 ${
                            isHovered || isActive ? "opacity-100" : "opacity-60"
                          }`}
                        />
                      </div>

                      {/* Inner Clean Template Card (borderless, soft darkroom drop shadow & glow) */}
                      <div
                        className={`relative h-full w-full overflow-hidden rounded-[6px] bg-zinc-950 transition-shadow duration-500 ${
                          isHovered
                            ? "shadow-[0_0_46px_rgba(255,255,255,0.28),0_26px_65px_rgba(0,0,0,0.92)]"
                            : isActive
                            ? "shadow-[0_0_54px_rgba(255,255,255,0.32),0_28px_72px_rgba(0,0,0,0.95)]"
                            : "shadow-[0_18px_42px_rgba(0,0,0,0.85)]"
                        }`}
                      >
                        <Image
                          src={item.image}
                          alt={`Template Frame ${item.first} ${item.second} Snap With Friends`}
                          fill
                          quality={95}
                          sizes="(max-width: 768px) 75vw, 560px"
                          className={`object-cover transition duration-500 ${
                            isHovered || isActive
                              ? "scale-[1.03] brightness-105"
                              : "brightness-[0.94] group-hover:brightness-105"
                          }`}
                        />

                        {/* Luminous Puffle-style inner rim-light overlay on hover / active */}
                        <div
                          aria-hidden="true"
                          className={`pointer-events-none absolute inset-0 transition-opacity duration-400 ${
                            isHovered || isActive ? "opacity-100" : "opacity-0"
                          }`}
                          style={{
                            boxShadow:
                              "inset 0 0 32px 2px rgba(255,255,255,0.42)",
                            background:
                              "radial-gradient(66% 48% at 50% 54%, rgba(255,255,255,0.16), transparent 72%)",
                          }}
                        />

                        {/* Subtle hover Zoom hint chip (desktop) */}
                        {!isZoomed && (
                          <span
                            className={`pointer-events-none absolute bottom-2 left-1/2 hidden -translate-x-1/2 items-center gap-1 whitespace-nowrap rounded-full border border-white/30 bg-[#070709]/85 px-2.5 py-1 text-[10px] font-medium uppercase tracking-[0.14em] text-white backdrop-blur-md transition-all duration-300 md:inline-flex ${
                              isHovered
                                ? "translate-y-0 opacity-100"
                                : "translate-y-2 opacity-0"
                            }`}
                          >
                            <ZoomIn className="h-3 w-3" />
                            Zoom
                          </span>
                        )}

                        {/* Selected badge */}
                        {isSelectedForBooking && !isZoomed && (
                          <span className="absolute right-1.5 top-1.5 z-10 flex h-5 w-5 items-center justify-center rounded-full bg-white text-[#070709] shadow-lg">
                            <Check className="h-3 w-3 stroke-[2.5]" />
                          </span>
                        )}
                      </div>
                    </button>

                    {/* Floating Puffle-style Label underneath active/hovered alcove */}
                    <div
                      className={`pointer-events-none mt-1.5 text-center transition-all duration-300 sm:mt-2.5 ${
                        isZoomed
                          ? "translate-y-1 opacity-0"
                          : isHovered
                          ? "translate-y-0 opacity-100"
                          : isOtherHovered
                          ? "opacity-25"
                          : "opacity-85 md:opacity-45"
                      }`}
                    >
                      <p className="font-serif text-xs leading-tight text-white sm:text-[17px]">
                        {item.first}{" "}
                        <span className="italic text-zinc-300">
                          {item.second}
                        </span>
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Side Edge Fades + Subtle Scroll Arrows when > 5 frames (hidden when zoomed) */}
          {isScrollableShelf && !isZoomed && (
            <>
              {canScrollLeft && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 left-0 z-10 w-14 bg-gradient-to-r from-[#08080A] via-[#08080A]/75 to-transparent sm:w-20"
                  />
                  <button
                    type="button"
                    onClick={() => scrollShelfBy(-400)}
                    aria-label="Geser frame ke kiri"
                    className="absolute left-3 top-[38%] z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0B0B10]/85 text-white shadow-xl backdrop-blur-md transition hover:border-white/50 hover:bg-white hover:text-[#070709] cursor-pointer sm:left-4"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                </>
              )}
              {canScrollRight && (
                <>
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-y-0 right-0 z-10 w-14 bg-gradient-to-l from-[#08080A] via-[#08080A]/75 to-transparent sm:w-20"
                  />
                  <button
                    type="button"
                    onClick={() => scrollShelfBy(400)}
                    aria-label="Geser frame ke kanan"
                    className="absolute right-3 top-[38%] z-20 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full border border-white/20 bg-[#0B0B10]/85 text-white shadow-xl backdrop-blur-md transition hover:border-white/50 hover:bg-white hover:text-[#070709] cursor-pointer sm:right-4"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </>
              )}
            </>
          )}

          {/* Grand Puffle-style Bottom Editorial Display Plaque (fades out cleanly on zoom) */}
          <div
            className={`pointer-events-none absolute inset-x-0 bottom-6 z-10 flex flex-col items-center px-4 text-center transition-all duration-500 sm:bottom-11 sm:px-5 md:bottom-12 ${
              isZoomed
                ? "translate-y-3 opacity-0"
                : "translate-y-0 opacity-100"
            }`}
          >
            {/* Subtle backlit silver ambient glow behind typography */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 top-1/2 -z-10 h-28 w-[280px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,255,255,0.09)_0%,rgba(212,212,216,0.03)_48%,transparent_72%)] blur-2xl sm:w-[460px]"
            />

            {/* Minimalist silver hairline divider */}
            <div
              aria-hidden="true"
              className="mb-3 h-px w-28 bg-gradient-to-r from-transparent via-white/25 to-transparent sm:mb-4 sm:w-44"
            />

            <p className="font-serif text-[28px] leading-none font-normal tracking-tight text-white sm:text-4xl lg:text-[46px]">
              The <span className="italic text-zinc-200">signature</span> strips
            </p>

            {/* Interactive micro-caption: updates smoothly on frame hover */}
            <p className="mt-2 min-h-[18px] text-[10px] font-medium uppercase tracking-[0.14em] text-zinc-400 transition-colors duration-300 sm:mt-2.5 sm:text-[11px] sm:tracking-[0.22em]">
              {hoveredItem ? (
                <span className="text-zinc-200">
                  {hoveredItem.number} · {hoveredItem.first} {hoveredItem.second}{" "}
                  · {hoveredItem.category} · {hoveredItem.poses}
                </span>
              ) : (
                <>
                  <span className="sm:hidden">
                    {safeFrames.length} Layout · {isScrollableShelf ? "Geser & Tap Frame" : "Custom Tema · Tap Frame"}
                  </span>
                  <span className="hidden sm:inline">
                    {safeFrames.length} Layout Pilihan · {isScrollableShelf ? "Geser Rak & Klik Frame untuk Detail" : "Custom Tema Acara · Klik Frame untuk Detail"}
                  </span>
                </>
              )}
            </p>

            {/* Minimalist gallery index indicators (clickable to zoom) */}
            <div
              className={`mt-3.5 flex max-w-md flex-wrap items-center justify-center gap-1.5 ${
                isZoomed ? "pointer-events-none" : "pointer-events-auto"
              }`}
              aria-label="Pilih cepat koleksi frame"
            >
              {safeFrames.map((item, idx) => {
                const isBarHovered = hoveredIndex === idx;
                const isBarSelected = selectedFrameId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => openNiche(idx)}
                    onMouseEnter={() => setHoveredIndex(idx)}
                    onMouseLeave={() =>
                      setHoveredIndex((prev) => (prev === idx ? null : prev))
                    }
                    onFocus={() => setHoveredIndex(idx)}
                    onBlur={() =>
                      setHoveredIndex((prev) => (prev === idx ? null : prev))
                    }
                    aria-label={`Buka frame ${item.number}: ${item.first} ${item.second}`}
                    className="group py-2 px-0.5 focus-visible:outline-none"
                  >
                    <span
                      className={`block h-[2px] rounded-full transition-all duration-300 ${
                        isBarHovered
                          ? "w-8 bg-white shadow-[0_0_10px_rgba(255,255,255,0.75)]"
                          : isBarSelected
                          ? "w-6 bg-white/75"
                          : "w-4 bg-white/25 group-hover:w-6 group-hover:bg-white/60"
                      }`}
                    />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Cinematic Gradient Scrim when zoomed (left side on desktop only) */}
          <div
            aria-hidden="true"
            onClick={closeNiche}
            className={`absolute inset-0 z-20 hidden transition-opacity duration-1000 md:block ${
              isZoomed
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0"
            }`}
            style={{
              background:
                "linear-gradient(90deg, rgba(7,7,9,0.97) 0%, rgba(7,7,9,0.9) 34%, rgba(7,7,9,0.3) 54%, rgba(7,7,9,0) 70%)",
            }}
          />
          {/* Mobile bottom scrim */}
          <div
            aria-hidden="true"
            onClick={closeNiche}
            className={`absolute inset-0 z-20 transition-opacity duration-1000 md:hidden ${
              isZoomed
                ? "pointer-events-auto opacity-100"
                : "pointer-events-none opacity-0"
            }`}
            style={{
              background:
                "linear-gradient(180deg, rgba(7,7,9,0.08) 0%, rgba(7,7,9,0.12) 44%, rgba(7,7,9,0.94) 58%, rgba(7,7,9,0.98) 100%)",
            }}
          />

          {/* Editorial Detail Panel (Puffle-style 4-group staggered slide-in) */}
          {activeItem && (
            <div
              role="region"
              aria-live="polite"
              className={`absolute inset-x-4 bottom-4 z-30 md:inset-x-auto md:bottom-auto md:left-10 md:top-1/2 md:w-[340px] md:-translate-y-1/2 lg:left-12 lg:w-[370px] ${
                panelVisible ? "pointer-events-auto" : "pointer-events-none"
              }`}
            >
              {/* Group 1: Eyebrow */}
              <div
                className={`transition-all duration-400 ${
                  panelVisible
                    ? "translate-y-0 opacity-100"
                    : "translate-y-3 opacity-0"
                }`}
              >
                <p className="text-[10px] font-medium uppercase tracking-[0.24em] text-zinc-400">
                  {activeItem.number} · {activeItem.category}
                </p>
              </div>

              {/* Group 2: Title + Desc */}
              <div
                style={{ transitionDelay: panelVisible ? "110ms" : "0ms" }}
                className={`mt-2.5 transition-all duration-400 ${
                  panelVisible
                    ? "translate-y-0 opacity-100"
                    : "translate-y-3 opacity-0"
                }`}
              >
                <h3 className="font-serif text-2xl leading-none font-normal tracking-tight text-white sm:text-4xl md:text-5xl">
                  {activeItem.first}{" "}
                  <span className="italic text-zinc-300">
                    {activeItem.second}
                  </span>
                </h3>
                <p className="mt-2 text-xs leading-relaxed text-zinc-300 sm:mt-3 sm:text-[13px]">
                  {activeItem.description}
                </p>
              </div>

              {/* Group 3: Spec Rows (hidden on tiny screens just like Puffle phone mode) */}
              <div
                style={{ transitionDelay: panelVisible ? "220ms" : "0ms" }}
                className={`mt-5 hidden border-t border-white/12 transition-all duration-400 md:block ${
                  panelVisible
                    ? "translate-y-0 opacity-100"
                    : "translate-y-3 opacity-0"
                }`}
              >
                {[
                  ["Layout", activeItem.poses],
                  ["Kertas", activeItem.paper],
                  ["Digital", activeItem.softcopy],
                  ["Custom", activeItem.customizable],
                ].map(([label, val]) => (
                  <div
                    key={label}
                    className="flex items-center gap-4 border-b border-white/10 py-2.5 text-xs"
                  >
                    <span className="w-16 shrink-0 text-[10px] uppercase tracking-[0.18em] text-zinc-500">
                      {label}
                    </span>
                    <span className="text-zinc-200">{val}</span>
                  </div>
                ))}
              </div>

              {/* Group 4: Actions + Footer Navigation */}
              <div
                style={{ transitionDelay: panelVisible ? "330ms" : "0ms" }}
                className={`mt-4 transition-all duration-400 md:mt-6 ${
                  panelVisible
                    ? "translate-y-0 opacity-100"
                    : "translate-y-3 opacity-0"
                }`}
              >
                <div className="flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => launchFlyToBooking(activeItem)}
                    className="silver-halo inline-flex items-center gap-2 rounded-full bg-[#F4F4F5] px-5 py-2.5 text-xs font-semibold uppercase tracking-[0.16em] text-[#070709] transition hover:bg-white"
                  >
                    {justPickedId === activeItem.id ||
                    selectedFrameId === activeItem.id ? (
                      <>
                        <Check className="h-3.5 w-3.5" />
                        Dipilih untuk Booking
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3.5 w-3.5" />
                        Pilih Frame Ini
                      </>
                    )}
                  </button>
                  {selectedFrameId === activeItem.id && (
                    <a
                      href="#pricelist"
                      onClick={closeNiche}
                      className="border-b border-white/40 pb-0.5 text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-200 transition hover:border-white hover:text-white"
                    >
                      Ke Pricelist →
                    </a>
                  )}
                </div>

                {/* Back & Prev/Next Row */}
                <div className="mt-5 flex items-center justify-between border-t border-white/10 pt-4 text-[10px] uppercase tracking-[0.2em] text-zinc-300 md:mt-7">
                  <button
                    type="button"
                    onClick={closeNiche}
                    className="inline-flex items-center gap-2 transition hover:text-white"
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                    Kembali ke Rak
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => stepNiche(-1)}
                      aria-label="Frame sebelumnya"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 transition hover:border-white/45 hover:text-white"
                    >
                      <ChevronLeft className="h-3.5 w-3.5" />
                    </button>
                    <span className="min-w-[44px] text-center font-mono text-zinc-400">
                      {String((activeIndex ?? 0) + 1).padStart(2, "0")} /{" "}
                      {String(safeFrames.length).padStart(2, "0")}
                    </span>
                    <button
                      type="button"
                      onClick={() => stepNiche(1)}
                      aria-label="Frame berikutnya"
                      className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 transition hover:border-white/45 hover:text-white"
                    >
                      <ChevronRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
