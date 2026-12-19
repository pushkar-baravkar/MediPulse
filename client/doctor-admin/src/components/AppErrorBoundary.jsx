import { Component } from 'react';

class AppErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error('Application render error:', error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <main role="alert" className="grid min-h-screen place-items-center bg-slate-950 px-6 text-center text-white">
          <div className="max-w-md space-y-4">
            <h1 className="text-2xl font-bold">Something went wrong</h1>
            <p className="text-slate-300">The page could not be displayed. Reload to try again.</p>
            <button type="button" onClick={() => window.location.reload()} className="rounded-lg bg-teal-400 px-5 py-3 font-semibold text-slate-950">
              Reload page
            </button>
          </div>
        </main>
      );
    }

    return this.props.children;
  }
}

export default AppErrorBoundary;
