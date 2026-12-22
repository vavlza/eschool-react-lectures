import React, { Component } from 'react';

export default class DemoBoundary extends Component {
  state = { error: null };

  reset = () => {
    this.setState({ error: null });
  };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.warn({
      error, 
      info, 
      ownerStack: React.captureOwnerStack()
    })
  }

  render() {
    const { error } = this.state;
    if (!error) {
      return this.props.children;
    }
    if (this.props.fallback) {
      const fallback = this.props.fallback;
      return typeof fallback === 'function' ? fallback(this.reset) : fallback;
    }
    return (
      <div className="rounded-xl border border-red-300 bg-red-50 p-6">
        <p className="font-semibold text-red-700">демо упала с ошибкой</p>
        <pre className="mt-3 max-h-72 overflow-auto rounded-lg bg-white p-3 text-xs leading-5 text-red-800">
          {error.stack || error.message}
        </pre>
        <button type="button" className="btn mt-4" onClick={() => this.setState({ error: null })}>
          Перезапустить демку
        </button>
      </div>
    );
  }
}
