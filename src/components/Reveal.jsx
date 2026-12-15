import useReveal from '../hooks/useReveal.js';
import PageSkeleton from './Skeleton.jsx';

export default function Reveal({ variant = 'list', children }) {
  const ready = useReveal(120);
  return ready ? children : <PageSkeleton variant={variant} />;
}
