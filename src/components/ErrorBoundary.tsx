import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  isChunkError: boolean;
}

export default class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  declare props: { children: React.ReactNode };
  state: ErrorBoundaryState = { hasError: false, isChunkError: false };

  constructor(props: { children: React.ReactNode }) {
    super(props);
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    const message = error?.message || '';
    const isChunkError =
      message.includes('Failed to fetch dynamically imported module') ||
      message.includes('Loading chunk') ||
      message.includes('Importing a module script failed');
    return { hasError: true, isChunkError };
  }

  componentDidCatch(error: Error) {
    console.error('Application boundary caught error:', error);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center bg-canvas text-ink">
          <h1 className="font-serif text-3xl mb-3">
            {this.state.isChunkError ? 'Page update available' : 'Something went wrong'}
          </h1>
          <p className="text-ink-muted mb-8 max-w-md text-sm font-light">
            {this.state.isChunkError
              ? 'A newer version of this page was loaded. Please refresh to continue.'
              : 'An unexpected error occurred while loading this page.'}
          </p>
          <button
            type="button"
            onClick={this.handleReload}
            className="bg-ink text-canvas px-8 py-3 rounded-full text-sm font-medium hover:bg-zinc-800 transition-colors"
          >
            Reload Page
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
