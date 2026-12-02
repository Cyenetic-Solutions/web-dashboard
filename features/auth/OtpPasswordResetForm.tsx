"use client";
import { useState, type FormEvent } from 'react';
import Button from '@/components/ui/Button';
import { Input } from '@/components/ui/Field';
import { otpCode, passwordRules } from '@/services/auth';
import type { PasswordOtpChallenge } from '@/services/governance';
import PasswordRules from './PasswordRules';

/** Email-OTP verified password reset form for signed-in users and Super Admins. */
export default function OtpPasswordResetForm({
  emailForRules,
  description,
  onSendOtp,
  onSubmit,
  onDone,
}: {
  emailForRules: string;
  description: string;
  onSendOtp: () => Promise<PasswordOtpChallenge>;
  onSubmit: (challengeId: string, code: string, newPassword: string) => Promise<void>;
  onDone?: () => void;
}) {
  const [challenge, setChallenge] = useState<PasswordOtpChallenge | null>(null);
  const [code, setCode] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [sending, setSending] = useState(false);
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState<{ ok: boolean; text: string } | null>(null);

  async function sendOtp() {
    setSending(true); setStatus(null);
    try {
      const next = await onSendOtp();
      setChallenge(next);
      setCode('');
      setStatus({ ok: true, text: `6-digit OTP sent to ${next.maskedEmail}.` });
    } catch (err) {
      setStatus({ ok: false, text: err instanceof Error ? err.message : 'Could not send OTP' });
    } finally {
      setSending(false);
    }
  }

  async function submit(e: FormEvent) {
    e.preventDefault();
    if (!challenge) { setStatus({ ok: false, text: 'Send an OTP code first.' }); return; }
    const parsedCode = otpCode.safeParse(code.trim());
    if (!parsedCode.success) { setStatus({ ok: false, text: parsedCode.error.issues[0]?.message ?? 'Enter the 6-digit OTP' }); return; }
    if (!passwordRules(newPassword, emailForRules).every((r) => r.ok)) {
      setStatus({ ok: false, text: 'The new password does not meet every requirement.' });
      return;
    }
    setSaving(true); setStatus(null);
    try {
      await onSubmit(challenge.challengeId, parsedCode.data, newPassword);
      setChallenge(null);
      setCode('');
      setNewPassword('');
      setStatus({ ok: true, text: 'Password updated and sessions revoked.' });
      onDone?.();
    } catch (err) {
      setStatus({ ok: false, text: err instanceof Error ? err.message : 'Password reset failed' });
    } finally {
      setSaving(false);
    }
  }

  return <form onSubmit={submit} className="space-y-3 border border-line-soft bg-surface-2 p-4">
    <div className="flex flex-wrap items-center justify-between gap-2">
      <p className="text-xs text-muted">{description}</p>
      <Button type="button" size="sm" variant="secondary" loading={sending} onClick={() => void sendOtp()}>
        {challenge ? 'Resend OTP' : 'Send OTP'}
      </Button>
    </div>
    {challenge && <>
      <Input label="6-digit OTP" inputMode="numeric" autoComplete="one-time-code" maxLength={6} required value={code} onChange={(e) => setCode(e.target.value)} />
      <Input label="New password" type="password" autoComplete="new-password" required value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
      <PasswordRules password={newPassword} email={emailForRules} />
      <Button type="submit" size="sm" loading={saving}>Set password</Button>
    </>}
    {status && <p role="status" className={`text-xs ${status.ok ? 'text-success' : 'text-danger'}`}>{status.text}</p>}
  </form>;
}
