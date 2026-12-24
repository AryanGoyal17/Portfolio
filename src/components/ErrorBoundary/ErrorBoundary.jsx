import { Component } from 'react';

/**
 * Renders nothing in place of children that throw, such as a lazy component whose file could
 * not be downloaded, so the rest of the page carries on.
 *
 * @param {object} props
 * @param {() => void} [props.onError] Called once, so the parent can keep or show a fallback.
 */
class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch() {
    this.props.onError?.();
  }

  render() {
    return this.state.failed ? null : this.props.children;
  }
}

export default ErrorBoundary;
