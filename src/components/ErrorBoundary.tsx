import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import type { Language } from '../types';

interface ErrorBoundaryProps {
  language: Language;
  onGoHome: () => void;
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false };

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(_error: Error, _info: ErrorInfo) {
    // Error is contained by the fallback UI without exposing internals or external telemetry.
  }

  handleReset = () => {
    this.setState({ hasError: false });
    this.props.onGoHome();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }
    const hi = this.props.language === 'hi';
    return (
      <div
        role="alert"
        className="mx-auto my-16 max-w-lg rounded-xl border border-amber-300 bg-amber-50/80 p-8 text-center dark:border-amber-800 dark:bg-amber-950/30"
      >
        <AlertTriangle className="mx-auto h-8 w-8 text-amber-700 dark:text-amber-400" aria-hidden="true" />
        <h2 className="mt-4 text-xl font-bold text-slate-900 dark:text-slate-50">
          {hi ? 'यह अनुभाग लोड नहीं हो सका' : 'This section could not load'}
        </h2>
        <p className="mt-2 text-sm text-slate-700 dark:text-slate-300">
          {hi
            ? 'आपकी सहेजी गई प्रगति सुरक्षित है। कृपया मुख्य पृष्ठ पर लौटें या पृष्ठ को फिर से लोड करें।'
            : 'Your locally saved progress is safe. Return to the homepage or reload the page to continue.'}
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={this.handleReset}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-md bg-sky-600 px-5 py-2 text-sm font-semibold text-white hover:bg-sky-700 dark:bg-cyan-400 dark:text-slate-950"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            {hi ? 'मुख्य पृष्ठ पर लौटें' : 'Return Home'}
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="min-h-[42px] rounded-md border border-slate-300 bg-white px-5 py-2 text-sm font-semibold text-slate-800 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-100 dark:hover:bg-slate-800"
          >
            {hi ? 'पुनः लोड करें' : 'Reload Page'}
          </button>
        </div>
      </div>
    );
  }
}
