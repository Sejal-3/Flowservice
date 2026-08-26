import { LoginForm } from '@/modules/auth/components/login-form';

export const metadata = {
  title: 'Technician Login — FlowService FSM',
};

export default function TechnicianLoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-zinc-50 dark:bg-zinc-950">
      <LoginForm role="TECHNICIAN" />
    </div>
  );
}
