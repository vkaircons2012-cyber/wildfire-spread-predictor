import React from 'react';

class MapErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null, errorInfo: null };
  }

  static getDerivedStateFromError(error) {
    // Update state so the next render will show the fallback UI.
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    // You can also log the error to an error reporting service
    console.error("Map rendering error:", error, errorInfo);
    this.setState({ errorInfo });
  }

  render() {
    if (this.state.hasError) {
      // You can render any custom fallback UI
      return (
        <div className="w-full h-full flex flex-col items-center justify-center bg-gray-900 text-red-500 p-8 rounded-xl border border-red-500 overflow-auto">
          <h2 className="text-xl font-bold mb-4">Unable to load map</h2>
          <p className="mb-4">An error occurred while rendering the Google Map component.</p>
          <details className="whitespace-pre-wrap text-xs text-left bg-black p-4 rounded w-full max-w-2xl overflow-auto">
            <summary className="cursor-pointer font-bold mb-2">View Error Stack Trace</summary>
            {this.state.error && this.state.error.toString()}
            <br />
            {this.state.errorInfo && this.state.errorInfo.componentStack}
          </details>
        </div>
      );
    }

    return this.props.children;
  }
}

export default MapErrorBoundary;
