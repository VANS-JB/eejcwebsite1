import { cn } from "@/utils/cn";

type LogoProps = {
  variant?: "dark" | "light";
  className?: string;
  /** taille du carré logo en px */
  mark?: number;
};

/** Emblème + nom de l'église. */
export function Logo({ variant = "dark", className, mark = 44 }: LogoProps) {
  const light = variant === "light";
  return (
    <span className={cn("flex items-center gap-2.5 sm:gap-3", className)}>
      <img
        src="/logo-88.jpg"
        alt="Logo de l'église"
        width={mark}
        height={mark}
        decoding="async"
        className="h-10 w-10 shrink-0 rounded-lg object-cover sm:h-11 sm:w-11"
      />
      <span className="flex flex-col leading-none">
        <span
          className={cn(
            "font-display text-base font-extrabold tracking-tight sm:text-[1.15rem]",
            light ? "text-white" : "text-ink"
          )}
        >
          EEJ-C
        </span>
        <span
          className={cn(
            "mt-1 text-[0.55rem] font-semibold tracking-[0.08em] sm:text-[0.6rem] sm:tracking-[0.22em]",
            light ? "text-brand-100" : "text-brand-500"
          )}
        >
          Église des Envoyés de Jésus-Christ
        </span>
      </span>
    </span>
  );
}
