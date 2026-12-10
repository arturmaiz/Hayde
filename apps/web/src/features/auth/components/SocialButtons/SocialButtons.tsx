import { toast } from '@design/feedback';
import { Button } from '@design/primitives';
import { toUserMessage } from '@shared/api';

import { authApi } from '../../api/auth.api';

export function SocialButtons() {
  const go = async (provider: 'google' | 'apple') => {
    try {
      await authApi.oauth(provider);
    } catch (error) {
      toast.error(toUserMessage(error));
    }
  };
  return (
    <div className="grid grid-cols-2 gap-3">
      <Button variant="outline" onClick={() => void go('google')} leftIcon={<GoogleIcon />}>
        Google
      </Button>
      <Button variant="outline" onClick={() => void go('apple')} leftIcon={<AppleIcon />}>
        Apple
      </Button>
    </div>
  );
}

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" aria-hidden>
      <path
        fill="#EA4335"
        d="M12 10.2v3.9h5.5c-.2 1.3-1.6 3.9-5.5 3.9-3.3 0-6-2.7-6-6.1s2.7-6.1 6-6.1c1.9 0 3.1.8 3.8 1.5l2.6-2.5C16.8 3.3 14.6 2.3 12 2.3 6.7 2.3 2.4 6.6 2.4 11.9S6.7 21.5 12 21.5c6.9 0 9.2-4.9 9.2-7.4 0-.5 0-.9-.1-1.3H12z"
      />
    </svg>
  );
}

function AppleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="size-4" fill="currentColor" aria-hidden>
      <path d="M16.4 12.6c0-2.6 2.1-3.8 2.2-3.9-1.2-1.8-3.1-2-3.7-2-1.6-.2-3.1.9-3.9.9-.8 0-2-.9-3.4-.9-1.7 0-3.3 1-4.2 2.6-1.8 3.1-.5 7.7 1.3 10.2.9 1.2 1.9 2.6 3.2 2.5 1.3-.1 1.8-.8 3.3-.8s2 .8 3.4.8c1.4 0 2.3-1.3 3.1-2.5 1-1.4 1.4-2.8 1.4-2.9-.1 0-2.7-1-2.7-4zM13.9 5c.7-.8 1.2-2 1-3.1-1 0-2.2.7-2.9 1.5-.6.7-1.2 1.9-1 3 1.1.1 2.2-.6 2.9-1.4z" />
    </svg>
  );
}
