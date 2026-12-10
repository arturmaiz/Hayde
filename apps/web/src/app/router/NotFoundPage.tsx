import { Link } from 'react-router';

import { EmptyState } from '@design/feedback';
import { Button } from '@design/primitives';

export default function NotFoundPage() {
  return (
    <div className="grid min-h-dvh place-items-center px-6">
      <EmptyState
        illustration="search"
        title="This page took a rest day"
        description="We couldn’t find what you were looking for."
        action={
          <Link to="/">
            <Button>Back home</Button>
          </Link>
        }
      />
    </div>
  );
}
