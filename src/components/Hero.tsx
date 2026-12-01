import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, ArrowRight, Pause, Play } from "lucide-react";
import { slides, heroStats } from "@/data/site";
import { Counter } from "@/components/Counter";
import { btnPrimary, btnOutlineLight } from "@/components/ui";
import { cn } from "@/utils/cn";

export function Hero() {
  const [i, setI] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [loadedSlides, setLoadedSlides] = useState(() => new Set([0]));

  const showSlide = useCallback((index: number) => {
    setLoadedSlides((current) => {
      if (current.has(index)) return current;
      return new Set(current).add(index);
    });
    setI(index);
  }, []);
  const next = useCallback(() => {
    setI((current) => {
      const target = (current + 1) % slides.length;
      setLoadedSlides((loaded) => new Set(loaded).add(target));
      return target;
    });
  }, []);
  const prev = () => showSlide((i - 1 + slides.length) % slides.length);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReducedMotion(media.matches);
    update();
    media.addEventListener("change", update);
    return () => media.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    if (paused || reducedMotion) return;
    const t = setInterval(next, 6000);
    return () => clearInterval(t);
  }, [paused, reducedMotion, next]);

  const currentSlide = slides[i];

  return (
    <section
      id="accueil"
      className="relative flex min-h-[540px] w-full flex-col justify-between overflow-hidden bg-brand-800 lg:h-[88vh] lg:min-h-[620px]"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      onFocusCapture={() => setPaused(true)}
      aria-label="Présentation de l'église"
    >
      {/* Slides (seule la diapo active / chargée est rendue dans le DOM initial) */}
      {slides.map((s, idx) =>
        loadedSlides.has(idx) ? (
          <div
            key={idx}
            className={cn(
              "absolute inset-0 transition-opacity duration-700 ease-in-out",
              idx === i ? "opacity-100" : "pointer-events-none opacity-0"
            )}
            aria-hidden={idx !== i}
          >
            <img
              src={s.image}
              srcSet={s.imageSrcSet}
              sizes="100vw"
              alt=""
              fetchPriority={idx === 0 ? "high" : "low"}
              decoding={idx === 0 ? "sync" : "async"}
              className="h-full w-full object-cover"
            />
          </div>
        ) : null
      )}

      {/* Voile sombre solide */}
      <div className="absolute inset-0 bg-black/55" />

      {/* Contenu */}
      <div className="relative z-10 flex flex-1 flex-col justify-between">
        <div className="container-x flex flex-1 items-center sm:px-14 lg:px-16">
          <div className="max-w-2xl py-10 sm:py-16">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3.5 py-1.5 text-[0.7rem] font-semibold uppercase tracking-[0.18em] text-gold-400 ring-1 ring-white/20 sm:px-4 sm:text-xs sm:tracking-[0.2em]">
              {currentSlide.kicker}
            </span>
            <h1 className="mt-4 text-balance font-display text-3xl font-extrabold leading-[1.08] text-white sm:mt-5 sm:text-5xl md:text-6xl">
              {currentSlide.title}
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-white/90 sm:mt-5 sm:text-lg">
              {currentSlide.text}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-8 sm:gap-4">
              <a href="#apropos" className={cn(btnPrimary, "w-full sm:w-auto")}>
                Découvrir l'église <ArrowRight className="h-4 w-4" />
              </a>
              <a href="#direct" className={cn(btnOutlineLight, "w-full sm:w-auto")}>
                <span className="relative flex h-2.5 w-2.5">
                  <span className="absolute inline-flex h-full w-full rounded-full bg-accent-500 live-dot" />
                  <span className="relative inline-flex h-2.5 w-2.5 rounded-full bg-accent-500" />
                </span>
                Regarder en direct
              </a>
            </div>
          </div>
        </div>

        {/* Contrôles compacts mobile + points/pause */}
        <div className="container-x mb-4 flex items-center justify-between sm:hidden">
          <div className="flex items-center gap-2">
            <button
              onClick={prev}
              aria-label="Diapositive précédente"
              className="rounded-full bg-black/45 p-2 text-white ring-1 ring-white/25 transition hover:bg-black/65"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={next}
              aria-label="Diapositive suivante"
              className="rounded-full bg-black/45 p-2 text-white ring-1 ring-white/25 transition hover:bg-black/65"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            {slides.map((_, idx) => (
              <button
                key={idx}
                onClick={() => showSlide(idx)}
                aria-label={`Aller à la diapositive ${idx + 1}`}
                className={cn(
                  "h-2 rounded-full transition-all duration-300",
                  idx === i ? "w-6 bg-white" : "w-2 bg-white/45"
                )}
              />
            ))}
          </div>
          <button
            type="button"
            onClick={() => setPaused((value) => !value)}
            aria-label={paused ? "Reprendre le carrousel" : "Mettre le carrousel en pause"}
            className="rounded-full bg-black/45 p-2 text-white ring-1 ring-white/25 transition hover:bg-black/65"
          >
            {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </button>
        </div>

        {/* Bandeau statistiques */}
        <div className="border-t border-white/15 bg-black/45">
          <div className="container-x grid grid-cols-2 sm:grid-cols-4 sm:divide-x sm:divide-white/10">
            {heroStats.map((st, idx) => (
              <div
                key={idx}
                className={cn(
                  "px-3 py-4 text-center sm:px-4 sm:py-5",
                  idx % 2 === 1 && "border-l border-white/10 sm:border-l-0",
                  idx >= 2 && "border-t border-white/10 sm:border-t-0"
                )}
              >
                <div className="font-display text-2xl font-extrabold text-white sm:text-4xl">
                  <Counter value={st.value} suffix={st.suffix} />
                </div>
                <div className="mt-1 text-[0.65rem] font-medium uppercase tracking-wider text-white/75 sm:text-[0.7rem]">
                  {st.label}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Flèches latérales (tablette & bureau uniquement — pas de superposition sur mobile) */}
      <button
        onClick={prev}
        aria-label="Diapositive précédente"
        className="absolute left-4 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-black/40 p-2.5 text-white ring-1 ring-white/25 transition hover:bg-black/60 sm:block lg:left-5"
      >
        <ChevronLeft className="h-5 w-5" />
      </button>
      <button
        onClick={next}
        aria-label="Diapositive suivante"
        className="absolute right-4 top-1/2 z-20 hidden -translate-y-1/2 rounded-full bg-black/40 p-2.5 text-white ring-1 ring-white/25 transition hover:bg-black/60 sm:block lg:right-5"
      >
        <ChevronRight className="h-5 w-5" />
      </button>

      {/* Points (tablette & bureau) */}
      <div className="absolute bottom-28 left-1/2 z-20 hidden -translate-x-1/2 gap-2 sm:flex">
        {slides.map((_, idx) => (
          <button
            key={idx}
            onClick={() => showSlide(idx)}
            aria-label={`Aller à la diapositive ${idx + 1}`}
            className={cn(
              "h-2 rounded-full transition-all duration-300",
              idx === i ? "w-8 bg-white" : "w-2 bg-white/40 hover:bg-white/70"
            )}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={() => setPaused((value) => !value)}
        aria-label={paused ? "Reprendre le carrousel" : "Mettre le carrousel en pause"}
        className="absolute bottom-28 right-5 z-20 hidden rounded-full bg-black/40 p-2.5 text-white ring-1 ring-white/25 transition hover:bg-black/60 sm:block"
      >
        {paused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
      </button>
    </section>
  );
}
