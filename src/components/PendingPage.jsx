import Icon from './Icon.jsx';

export default function PendingPage() {
  return (
    <div className="card empty">
      <Icon name="Hammer" size={28} />
      <h2>Arrives in Phase 2</h2>
      <p>This page is delivered in the next phase of the build.</p>
    </div>
  );
}
