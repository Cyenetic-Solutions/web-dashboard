import { AreaChart, BarList, ChartCard } from '@/components/ui/Charts';
import { label } from '@/components/format';
import type { DashboardCharts as Charts } from '@/services/dashboard';

/** Pipeline funnel and resource downloads trend. */
export default function DashboardCharts({ charts }: { charts: Charts }) {
  return <div className="grid gap-3 lg:grid-cols-2">
    <ChartCard title="Inquiry pipeline"><BarList label="Inquiries per status" data={charts.pipeline.map((p) => ({ label: label(p.status), value: p.count }))} /></ChartCard>
    <ChartCard title="Resource downloads · 30 days"><AreaChart label="Resource downloads per day" data={charts.downloadsPerDay.map((d) => ({ label: d.date.slice(5), value: d.count }))} /></ChartCard>
  </div>;
}
