import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'sonner';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { getApiErrorMessage } from '../../services/api';
import { registerSchema } from '../../validations/schemas';
import SeoHead from '../../components/common/SeoHead';

export default function RegisterPage() {
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registerSchema) });

  const onSubmit = async (data) => {
    try {
      await registerAccount(data);
      toast.success('Account created! Welcome to JOYFULL HITECH TRAVELS.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(getApiErrorMessage(err));
    }
  };

  return (
    <section className="mx-auto flex min-h-[75vh] max-w-md items-center px-4 py-12">
      <SeoHead title="Create Account" canonicalPath="/register" />
      <div className="card-gold w-full p-7 sm:p-8">
        <p className="eyebrow">Join Us</p>
        <h1 className="mt-2 text-3xl font-semibold">Create Account</h1>
        <p className="mt-1 text-xs text-muted-foreground">Book holiday packages and track your travel itineraries online.</p>

        <form onSubmit={handleSubmit(onSubmit)} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Full Name</label>
            <input className="input-gold" placeholder="Aarav Sharma" {...register('fullName')} />
            {errors.fullName && <p className="mt-1 text-xs text-destructive">{errors.fullName.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Email Address</label>
            <input type="email" className="input-gold" placeholder="you@example.com" {...register('email')} />
            {errors.email && <p className="mt-1 text-xs text-destructive">{errors.email.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Mobile Number</label>
            <input className="input-gold" placeholder="+91 98765 43210" {...register('phone')} />
            {errors.phone && <p className="mt-1 text-xs text-destructive">{errors.phone.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Password</label>
            <input type="password" className="input-gold" placeholder="Min 8 chars, 1 uppercase & 1 number" {...register('password')} />
            {errors.password && <p className="mt-1 text-xs text-destructive">{errors.password.message}</p>}
          </div>

          <div>
            <label className="mb-1 block text-xs text-muted-foreground">Confirm Password</label>
            <input type="password" className="input-gold" placeholder="Re-enter password" {...register('confirmPassword')} />
            {errors.confirmPassword && <p className="mt-1 text-xs text-destructive">{errors.confirmPassword.message}</p>}
          </div>

          <button type="submit" disabled={isSubmitting} className="btn-gold w-full">
            <UserPlus className="h-4 w-4" /> {isSubmitting ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="mt-6 text-center text-xs text-muted-foreground">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-primary hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </section>
  );
}
