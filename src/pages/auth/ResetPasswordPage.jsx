import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { KeyRound } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api';
import { resetPasswordSchema } from '../../validations/schemas';
import SeoHead from '../../components/common/SeoHead';

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get('token') || '';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(resetPasswordSchema) });

  const onSubmit = async (data) => {
    try {
      await api.post('/auth/reset-password', { token, ...data });
      toast.success('Password reset successfully! Please log in.');
      navigate('/login');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <SeoHead title="Reset Password" canonicalPath="/reset-password" />
      <div className="card-gold w-full p-7 sm:p-8">
        <p className="eyebrow">Security</p>
        <h1 className="mt-2 text-3xl font-semibold">Set New Password</h1>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">New Password</label>
            <input type="password" className="input-gold" {...register('password')} />
            {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>}
          </div>
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Confirm Password</label>
            <input type="password" className="input-gold" {...register('confirmPassword')} />
            {errors.confirmPassword && <p className="mt-1 text-xs text-destructive">{errors.confirmPassword.message}</p>}
          </div>
          <button type="submit" disabled={isSubmitting || !token} className="btn-gold w-full">
            <KeyRound className="h-4 w-4" /> {isSubmitting ? 'Updating...' : 'Reset Password'}
          </button>
        </form>
      </div>
    </section>
  );
}
