/**
 * Utilitaire pour calculer les periodes et la periode precedente.
 */
export interface Period {
  from: Date;
  to: Date;
  label: string;
}

export interface PeriodComparison {
  current: Period;
  previous: Period;
}

export function buildPeriod(
  from?: string,
  to?: string,
): { current: Period; previous: Period } {
  const now = new Date();

  let fromDate: Date;
  let toDate: Date;

  if (from && to) {
    fromDate = new Date(from);
    toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999);
  } else if (from) {
    fromDate = new Date(from);
    toDate = new Date();
  } else if (to) {
    toDate = new Date(to);
    toDate.setHours(23, 59, 59, 999);
    fromDate = new Date(toDate);
    fromDate.setDate(fromDate.getDate() - 30);
  } else {
    // Par defaut : 30 derniers jours
    toDate = new Date();
    toDate.setHours(23, 59, 59, 999);
    fromDate = new Date(toDate);
    fromDate.setDate(fromDate.getDate() - 30);
    fromDate.setHours(0, 0, 0, 0);
  }

  // Calculer la periode precedente (meme duree)
  const duration = toDate.getTime() - fromDate.getTime();
  const previousTo = new Date(fromDate.getTime() - 1);
  const previousFrom = new Date(previousTo.getTime() - duration);

  return {
    current: {
      from: fromDate,
      to: toDate,
      label: formatPeriodLabel(fromDate, toDate),
    },
    previous: {
      from: previousFrom,
      to: previousTo,
      label: formatPeriodLabel(previousFrom, previousTo),
    },
  };
}

function formatPeriodLabel(from: Date, to: Date): string {
  return `${formatDate(from)} - ${formatDate(to)}`;
}

function formatDate(d: Date): string {
  return d.toLocaleDateString('fr-FR', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  });
}

/**
 * Genere un tableau de dates entre from et to (inclus).
 */
export function eachDay(from: Date, to: Date): Date[] {
  const days: Date[] = [];
  const current = new Date(from);
  current.setHours(0, 0, 0, 0);

  while (current <= to) {
    days.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }

  return days;
}

/**
 * Calcule le pourcentage de variation entre 2 valeurs.
 */
export function variation(current: number, previous: number): number {
  if (previous === 0) {
    return current > 0 ? 100 : 0;
  }
  return Math.round(((current - previous) / previous) * 1000) / 10;
}