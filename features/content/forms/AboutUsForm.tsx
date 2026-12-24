import { Input } from '@/components/ui/Field';
import PdfAttachmentField from './PdfAttachmentField';
import type { FormProps } from './types';

const sampleProfilePdfs = [
  {
    name: 'Sample Company Profile PDF',
    url: 'https://pdfobject.com/pdf/sample.pdf',
    category: 'Company Profile',
  },
];

/** About Us settings form for managing the downloadable Company Profile PDF on /about. */
export default function AboutUsForm({ value, onChange, errors }: FormProps<'about-us'>) {
  return (
    <div className="space-y-6">
      <Input
        label="Profile Title"
        required
        maxLength={160}
        value={value.title}
        onChange={(e) => onChange({ ...value, title: e.target.value })}
        error={errors.title}
        className="text-lg"
      />

      <PdfAttachmentField
        emptyHint="Upload the actual Company Profile PDF or paste a public HTTPS PDF URL. Visitors on /about can download it directly without filling out a form."
        value={value.company_profile_url ?? ''}
        onChange={(company_profile_url) => onChange({ ...value, company_profile_url })}
        error={errors.company_profile_url}
        quickSamples={sampleProfilePdfs}
        onSelectSample={(preset) => onChange({ ...value, company_profile_url: preset.url })}
      />
    </div>
  );
}
