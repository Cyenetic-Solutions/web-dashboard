import { redirect } from 'next/navigation';

/** Password resets are handled after sign-in via email OTP. */
export default function ForgotPasswordPage() { redirect('/login'); }
