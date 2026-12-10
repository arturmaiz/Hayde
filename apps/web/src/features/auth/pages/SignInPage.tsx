import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate } from 'react-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Mail } from 'lucide-react';

import { toast } from '@design/feedback';
import { Button, TextField } from '@design/primitives';
import { getBackend, toUserMessage } from '@shared/api';

import { authApi } from '../api/auth.api';
import { AuthCard, Divider } from '../components/AuthCard';
import { SocialButtons } from '../components/SocialButtons';
import { signInSchema, type SignInValues } from '../model/auth.schema';

export default function SignInPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/today';
  const [success, setSuccess] = useState(false);
  const {
    register,
    handleSubmit,
    getValues,
    formState: { errors, isSubmitting },
  } = useForm<SignInValues>({ resolver: zodResolver(signInSchema), mode: 'onTouched' });

  const onSubmit = handleSubmit(async (values) => {
    try {
      await authApi.signIn(values);
      setSuccess(true);
      setTimeout(() => navigate(from, { replace: true }), 350);
    } catch (error) {
      toast.error(toUserMessage(error));
    }
  });

  const sendMagicLink = async () => {
    const email = getValues('email');
    if (!email) {
      toast.message('Enter your email first');
      return;
    }
    try {
      await authApi.magicLink(email);
      toast.success('Magic link sent — check your inbox.');
    } catch (error) {
      toast.error(toUserMessage(error));
    }
  };

  return (
    <AuthCard
      title="Welcome back"
      subtitle="Pick up right where you left off."
      footer={
        <>
          New to Hayde?{' '}
          <Link to="/sign-up" className="font-medium text-accent hover:underline">
            Create an account
          </Link>
        </>
      }
    >
      {getBackend().kind === 'supabase' && (
        <>
          <SocialButtons />
          <Divider label="or with email" />
        </>
      )}
      <form onSubmit={onSubmit} noValidate className="space-y-4">
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          error={errors.email?.message}
          {...register('email')}
        />
        <TextField
          label="Password"
          type="password"
          autoComplete="current-password"
          error={errors.password?.message}
          {...register('password')}
        />
        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={isSubmitting}
          success={success}
          rightIcon={<ArrowRight className="size-4" />}
        >
          Sign in
        </Button>
        {getBackend().kind === 'supabase' && (
          <Button
            variant="ghost"
            fullWidth
            leftIcon={<Mail className="size-4" />}
            onClick={() => void sendMagicLink()}
          >
            Email me a magic link instead
          </Button>
        )}
      </form>
    </AuthCard>
  );
}
