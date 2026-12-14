import KpiCard from '@/components/ui/KpiCard';
import type { DashboardSummary } from '@/services/dashboard';

/** Two per row on mobile, four on wide screens; hidden metrics (null) are omitted. */
export default function DashboardKpis({ summary }: { summary: DashboardSummary }) {
  const tiles = [
    { label: 'Open inquiries', value: summary.openInquiries },
    { label: 'Downloads 30d', value: summary.downloads30d, delta: summary.downloadsDeltaPct },
    { label: 'Published blogs', value: summary.publishedPosts },
    { label: 'Subscribers', value: summary.confirmedSubscribers },
  ].filter((t): t is { label: string; value: number; delta?: number | null } => t.value !== null);
  return <section aria-label="Key metrics" className="grid grid-cols-2 gap-3 xl:grid-cols-4">
    {tiles.map((t) => <KpiCard key={t.label} label={t.label} value={t.value} delta={t.delta} />)}
  </section>;
}
