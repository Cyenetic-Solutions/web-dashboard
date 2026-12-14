"use client";
import { useState, type FormEvent } from 'react';
import Button from '@/components/ui/Button';
import Drawer from '@/components/ui/Drawer';
import { Input, Textarea } from '@/components/ui/Field';
import { useAuth } from '@/providers/AuthProvider';
import { createInquiry, type Inquiry } from '@/services/crm';

/** Drawer form for manually creating a new CRM inquiry. */
export default function NewInquiryDrawer({
  open,
  onClose,
  onCreated,
}: {
  open: boolean;
  onClose: () => void;
  onCreated: (item: Inquiry) => void;
}) {
  const { call } = useAuth();
  const [form, setForm] = useState({ fullName: '', workEmail: '', company: '', scopeDetails: '' });
  const [error, setError] = useState('');
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setPending(true);
    setError('');
    try {
      onCreated(await call((t) => createInquiry(form, t)));
      setForm({ fullName: '', workEmail: '', company: '', scopeDetails: '' });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not create inquiry');
    } finally {
      setPending(false);
    }
  }

  return (
    <Drawer open={open} onClose={onClose} title="New inquiry">
      <form onSubmit={submit} className="space-y-4">
        <Input label="Full name" required value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
        <Input label="Work email" type="email" required value={form.workEmail} onChange={(e) => setForm({ ...form, workEmail: e.target.value })} />
        <Input label="Company" value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} />
        <Textarea label="Scope details" rows={5} value={form.scopeDetails} onChange={(e) => setForm({ ...form, scopeDetails: e.target.value })} />
        <p role="alert" className="text-sm text-danger">{error}</p>
        <Button type="submit" loading={pending} className="w-full">Create inquiry</Button>
      </form>
    </Drawer>
  );
}
