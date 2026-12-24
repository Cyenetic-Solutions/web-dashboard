import type { ContentInput } from '@/services/content.schema';
import CaseStudyForm from './forms/CaseStudyForm';
import CareerForm from './forms/CareerForm';
import PartnershipForm from './forms/PartnershipForm';
import PostForm from './forms/PostForm';
import ReportForm from './forms/ReportForm';
import ServiceForm from './forms/ServiceForm';
import TeamForm from './forms/TeamForm';
import TestimonialForm from './forms/TestimonialForm';
import IndustryForm from './forms/IndustryForm';
import CveForm from './forms/CveForm';
import ComplianceForm from './forms/ComplianceForm';
import StrategicForm from './forms/StrategicForm';
import AboutUsForm from './forms/AboutUsForm';
import PartnershipPageForm from './forms/PartnershipPageForm';
import SiteCopyForm from './forms/SiteCopyForm';

/** Selects the product form for a content kind while keeping the discriminated union intact. */
export default function KindForm({ input, onChange, errors }: { input: ContentInput; onChange: (input: ContentInput) => void; errors: Record<string, string> }) {
  switch (input.kind) {
    case 'posts':
    case 'cyber-news':
    case 'handbooks':
    case 'whitepapers':
    case 'webinars':
    case 'methodology':
      return (
        <PostForm
          value={input.data}
          errors={errors}
          showSchedule={input.kind === 'webinars'}
          showPdf={input.kind === 'handbooks' || input.kind === 'whitepapers' || input.kind === 'methodology'}
          showDescription={input.kind !== 'handbooks'}
          showSeo={input.kind !== 'handbooks'}
          showCategory={input.kind !== 'handbooks'}
          onChange={(data) => onChange({ ...input, data })}
        />
      );
    case 'case-studies': return <CaseStudyForm value={input.data} errors={errors} onChange={(data) => onChange({ ...input, data })} />;
    case 'reports': return <ReportForm value={input.data} errors={errors} onChange={(data) => onChange({ ...input, data })} />;
    case 'team': return <TeamForm value={input.data} errors={errors} onChange={(data) => onChange({ ...input, data })} />;
    case 'services': return <ServiceForm value={input.data} errors={errors} onChange={(data) => onChange({ ...input, data: { ...data, slug: input.slug } })} />;
    case 'partnerships': return <PartnershipForm value={input.data} errors={errors} onChange={(data) => onChange({ ...input, data })} />;
    case 'careers': return <CareerForm value={input.data} errors={errors} onChange={(data) => onChange({ ...input, data })} />;
    case 'testimonials': return <TestimonialForm value={input.data} errors={errors} onChange={(data) => onChange({ ...input, data })} />;
    case 'industries': return <IndustryForm value={input.data} errors={errors} onChange={(data) => onChange({ ...input, data })} />;
    case 'cves': return <CveForm value={input.data} errors={errors} onChange={(data) => onChange({ ...input, data })} />;
    case 'compliance': return <ComplianceForm value={input.data} errors={errors} onChange={(data) => onChange({ ...input, data })} />;
    case 'strategic-readiness': return <StrategicForm value={input.data} errors={errors} onChange={(data) => onChange({ ...input, data })} />;
    case 'about-us': return <AboutUsForm value={input.data} errors={errors} onChange={(data) => onChange({ ...input, data })} />;
    case 'partnership-pages': return <PartnershipPageForm value={input.data} errors={errors} onChange={(data) => onChange({ ...input, data })} />;
    case 'site-copy': return <SiteCopyForm value={input.data} errors={errors} onChange={(data) => onChange({ ...input, data })} />;
  }
}
