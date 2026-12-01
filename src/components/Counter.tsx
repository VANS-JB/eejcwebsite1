const numberFormatter = new Intl.NumberFormat("fr-FR");

type CounterProps = {
  value: number;
  suffix?: string;
  duration?: number;
};

/** Affiche les statistiques formatées immédiatement sans bloquer le thread principal. */
export function Counter({ value, suffix = "" }: CounterProps) {
  return (
    <span>
      {numberFormatter.format(value)}
      {suffix}
    </span>
  );
}
