import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { toast } from 'sonner';
import { Mail } from 'lucide-react';
import api, { getApiErrorMessage } from '../../services/api';
import { forgotPasswordSchema } from '../../validations/schemas';
import SeoHead from '../../components/common/SeoHead';

export default function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(forgotPasswordSchema) });

  const onSubmit = async (data) => {
    try {
      await api.post('/auth/forgot-password', data);
      setSent(true);
      toast.success('Password reset instructions sent if an account exists.');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <section className="mx-auto flex min-h-[70vh] max-w-md items-center px-4 py-12">
      <SeoHead title="Forgot Password" canonicalPath="/forgot-password" />
      <div className="card-gold w-full p-7 sm:p-8">
        <p className="eyebrow">Account Recovery</p>
        <h1 className="mt-2 text-3xl font-semibold">Forgot Password</h1>

        {sent ? (
          <div className="mt-5 space-y-4 text-sm text-muted-foreground">
            <p>If an account matches that email address, we have sent a secure password reset link (valid for 15 minutes).</p>
            <Link to="/login" className="btn-gold w-full">Return to Login</Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
            <div>
              <label className="mb-1 block text-xs text-muted-foreground">Registered Email</label>
              <input type="email" className="input-gold" placeholder="you@example.com" {...register('email')} />
              {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>}
            </div>
            <button type="submit" disabled={isSubmitting} className="btn-gold w-full">
              <Mail className="h-4 w-4" /> {isSubmitting ? 'Sending Link...' : 'Send Reset Link'}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
