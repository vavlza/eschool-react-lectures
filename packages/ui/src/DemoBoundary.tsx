import React, { Component } from 'react';
import type { ErrorInfo, ReactNode } from 'react';

// fallback — либо готовый элемент, либо функция: она получает reset и может перезапустить демку
type DemoBoundaryProps = {
  fallback?: ReactNode | ((reset: () => void) => ReactNode);
  children?: ReactNode;
};

type DemoBoundaryState = {
  error: Error | null;
};

export default class DemoBoundary extends Component<DemoBoundaryProps, DemoBoundaryState> {
  state: DemoBoundaryState = { error: null };

  reset = () => {
    this.setState({ error: null });
  };

  static getDerivedStateFromError(error: Error): Partial<DemoBoundaryState> {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.warn({
      error,
      info,
      // captureOwnerStack есть только в development-сборке React: в production его нет.
      // Обращение через объект React не ломает ни сборку, ни componentDidCatch
      ownerStack: React.captureOwnerStack?.(),
    });
  }

  render() {
    const { error } = this.state;
    if (!error) {
      return this.props.children;
    }
    const { fallback } = this.props;
    if (fallback) {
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
