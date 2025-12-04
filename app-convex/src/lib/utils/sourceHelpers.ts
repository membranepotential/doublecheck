export interface SourceStyling {
  bgColor: string;
  icon: string;
}

export function getSourceStyling(corroboration: string): SourceStyling {
  switch (corroboration) {
    case 'confirms':
      return { bgColor: 'bg-confirmed', icon: '/assets/check-green.svg' };
    case 'refutes':
      return { bgColor: 'bg-refuted', icon: '/assets/cross-red.svg' };
    case 'uncertain':
      return { bgColor: 'bg-uncertain', icon: '?' };
    default:
      return { bgColor: 'bg-gray-500', icon: '?' };
  }
}

export function getDomain(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}
