"use client";

import { Component, type ErrorInfo, type ReactNode } from "react";
import { CardError } from "@/components/ui/SurfaceCard";
import { th } from "@/lib/i18n/th";

export class CardBoundary extends Component<
  { children: ReactNode },
  { failed: boolean }
> {
  state = { failed: false };

  static getDerivedStateFromError(): { failed: boolean } {
    return { failed: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo): void {
    void _error;
    void _info;
    // Rendering falls back locally; server-side logging remains outside the client boundary.
  }

  render() {
    if (this.state.failed) {
      return <CardError message={th.errors.generic} onRetryHref="/" />;
    }
    return this.props.children;
  }
}
