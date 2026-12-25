import React, { Component, ErrorInfo, ReactNode } from 'react';

interface Props {
    children: ReactNode;
}

interface State {
    hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false
    };

    public static getDerivedStateFromError(_: Error): State {
        return { hasError: true };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        console.error('Uncaught error:', error, errorInfo);
    }

    public render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen bg-[#f5f8fc] flex items-center justify-center px-4">
                    <div className="max-w-md text-center bg-white border border-[#d6e8f5] rounded-2xl p-8">
                        <h1 className="text-2xl font-semibold text-[#00274d] mb-3">
                            This page could not be loaded
                        </h1>
                        <p className="text-sm text-[#2e5a7a] mb-6">
                            Refresh the page and try again. If the problem continues, return to the marketplace.
                        </p>
                        <button
                            onClick={() => window.location.assign('/')}
                            className="px-5 py-2.5 bg-[#00274d] text-white rounded-full text-sm font-medium"
                        >
                            Back to home
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}
