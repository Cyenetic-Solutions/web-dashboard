import StaffGate from '@/components/StaffGate';
import PgpKeyFeature from '@/features/governance/PgpKeyFeature';

/** Super Admin PGP keypair generation and public key management. */
export default function Page() {
  return (
    <StaffGate permission="users:manage">
      <PgpKeyFeature />
    </StaffGate>
  );
}
