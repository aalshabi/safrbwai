export type PublishedCorrection = Readonly<{
  date: string;
  page: string;
  error: string;
  change: string;
}>;

// Add an entry only after the exact correction has been reviewed and published.
export const PUBLISHED_CORRECTIONS: readonly PublishedCorrection[] = [];
