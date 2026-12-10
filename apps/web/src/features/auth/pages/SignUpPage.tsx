import { useState } from 'react';
import { useForm, useWatch } from 'react-hook-form';
import { Link, useNavigate } from 'react-router';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowRight, Eye, EyeOff } from 'lucide-react';

import { toast } from '@design/feedback';
import { Button, IconButton, TextField } from '@design/primitives';
import { getBackend, toUserMessage } from '@shared/api';

import { authApi } from '../api/auth.api';
import { AuthCard, Divider } from '../components/AuthCard';
import { PasswordStrength } from '../components/PasswordStrength';
import { SocialButtons } from '../components/SocialButtons';
import { signUpSchema, type SignUpValues } from '../model/auth.schema';

export default function SignUpPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const [success, setSuccess] = useState(false);
  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting, dirtyFields },
  } = useForm<SignUpValues>({ resolver: zodResolver(signUpSchema), mode: 'onTouched' });

  const password = useWatch({ control, name: 'password' });

  const onSubmit = handleSubmit(async (values) => {
    try {
      const { needsConfirmation } = await authApi.signUp(values);
      setSuccess(true);
      if (needsConfirmation) {
        toast.success('Check your inbox to confirm your email.');
        return;
      }
      setTimeout(() => navigate('/onboarding'), 450);
    } catch (error) {
      toast.error(toUserMessage(error));
    }
  });

  return (
    <AuthCard
      title="Create your account"
      subtitle="Your plan adapts to your goals, your body and your progress."
      footer={
        <>
          Already have an account?{' '}
          <Link to="/sign-in" className="font-medium text-accent hover:underline">
            Sign in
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
          label="First name"
          autoComplete="given-name"
          error={errors.displayName?.message}
          valid={dirtyFields.displayName && !errors.displayName}
          {...register('displayName')}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          inputMode="email"
          error={errors.email?.message}
          valid={dirtyFields.email && !errors.email}
          {...register('email')}
        />
        <div>
          <TextField
            label="Password"
            type={showPassword ? 'text' : 'password'}
            autoComplete="new-password"
            error={errors.password?.message}
            trailing={
              <IconButton
                size="sm"
                label={showPassword ? 'Hide password' : 'Show password'}
                icon={showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
                onClick={() => setShowPassword((s) => !s)}
              />
            }
            {...register('password')}
          />
          <PasswordStrength password={password ?? ''} />
        </div>
        <Button
          type="submit"
          size="lg"
          fullWidth
          loading={isSubmitting}
          success={success}
          rightIcon={<ArrowRight className="size-4" />}
          magnetic
        >
          Create account
        </Button>
        <p className="text-center text-xs text-muted">
          By continuing you agree to our{' '}
          <Link to="/legal/terms" className="underline">
            Terms
          </Link>{' '}
          and{' '}
          <Link to="/legal/privacy" className="underline">
            Privacy Policy
          </Link>
          . Hayde is not medical advice.
        </p>
      </form>
    </AuthCard>
  );
}
