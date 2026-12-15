import { Component } from 'react';
import Icon from './Icon.jsx';

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { failed: false };
    this.reset = this.reset.bind(this);
  }

  static getDerivedStateFromError() {
    return { failed: true };
  }

  reset() {
    this.setState({ failed: false });
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="err-screen" role="alert">
        <div className="err-card">
          <Icon name="AlertTriangle" size={32} />
          <h1>Something went wrong</h1>
          <p>Your progress is saved on this device. Try again, or reload the app.</p>
          <div className="row">
            <button type="button" className="btn btn-primary" onClick={this.reset}>Try again</button>
            <button type="button" className="btn btn-ghost" onClick={() => window.location.reload()}>Reload</button>
          </div>
        </div>
      </div>
    );
  }
}
