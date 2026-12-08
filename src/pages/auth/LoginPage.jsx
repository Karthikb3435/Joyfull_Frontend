import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { LogIn } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../services/api';
import { loginSchema } from '../../validations/schemas';
import SeoHead from '../../components/common/SeoHead';

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from?.pathname || '/dashboard';

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (data) => {
    try {
      await login(data);
      toast.success('Welcome back!');
      navigate(from, { replace: true });
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <section className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <SeoHead title="Customer Login" canonicalPath="/login" />
      <div className="card-gold w-full p-7 sm:p-8">
        <p className="eyebrow">Customer Portal</p>
        <h1 className="mt-2 text-3xl font-semibold">Sign In</h1>
        <p className="mt-1 text-xs text-muted-foreground">Access your bookings, payment history, and vouchers.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Email Address</label>
            <input type="email" className="input-gold" placeholder="you@example.com" {...register('email')} />
            {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div>
            <div className="mb-1 flex items-center justify-between">
              <label className="text-xs text-muted-foreground">Password</label>
              <Link to="/forgot-password" className="text-xs text-primary hover:underline">
                Forgot Password?
              </Link>
            </div>
            <input type="password" className="input-gold" placeholder="••••••••" {...register('password')} />
            {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-gold w-full">
            <LogIn className="h-4 w-4" /> {isSubmitting ? 'Signing In...' : 'Sign In'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          New to JOYFULL HITECH TRAVELS?{' '}
          <Link to="/register" className="font-medium text-primary hover:underline">
            Create an Account
          </Link>
        </p>
      </div>
    </section>
  );
}
