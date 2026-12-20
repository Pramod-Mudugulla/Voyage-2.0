
import React, { ErrorInfo, ReactNode } from 'react';
import Button from './ui/Button';

interface Props {
  children?: ReactNode;
}

interface State {
  hasError: boolean;
}

class ErrorBoundary extends React.Component<Props, State> {
  constructor(props: Props) {
    super(props);
  }

  public state: State = {
    hasError: false
  };

  public static getDerivedStateFromError(_: Error): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, errorInfo: ErrorInfo): void {
    console.error("Uncaught error:", error, errorInfo);
  }

  public render(): ReactNode {
    if (this.state.hasError) {
      return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-light-bg dark:bg-dark-bg text-center p-4">
            <div className="max-w-md">
                <h1 className="text-4xl font-extrabold text-light-text-primary dark:text-dark-text-primary">Oops! Something went wrong.</h1>
                <p className="mt-4 text-lg text-light-text-secondary dark:text-dark-text-secondary">
                    We've encountered an unexpected error. Please try refreshing the page. If the problem persists, please contact support.
                </p>
                <Button onClick={() => window.location.reload()} className="mt-8" size="lg">
                    Refresh Page
                </Button>
            </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
