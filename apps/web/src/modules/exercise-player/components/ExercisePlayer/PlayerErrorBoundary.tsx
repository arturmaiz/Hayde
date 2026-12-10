import { Component, type ReactNode } from 'react';

interface Props {
  fallback: ReactNode;
  children: ReactNode;
}

/** If the 3D scene fails (lost GPU context, driver bug), show the static fallback instead. */
export class PlayerErrorBoundary extends Component<Props, { failed: boolean }> {
  override state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  override componentDidCatch(error: unknown) {
    console.warn('3D player failed, showing static demo', error);
  }

  override render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}
