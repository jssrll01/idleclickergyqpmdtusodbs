export function Skeleton({ w = '100%', h = 16, r = 8, className = '', style }) {
  return <span className={'sk ' + className} style={{ width: w, height: h, borderRadius: r, ...style }} aria-hidden="true" />;
}

export function SkeletonCard({ h = 84 }) {
  return <Skeleton h={h} r={16} />;
}

export default function PageSkeleton({ variant = 'list', count = 5 }) {
  const cards = Array.from({ length: count }, (_, i) => <SkeletonCard key={i} />);
  return (
    <div className="sk-stack" role="status" aria-busy="true" aria-label="Loading">
      <Skeleton w="45%" h={30} r={8} />
      {variant === 'stats' ? (
        <>
          <div className="sk-grid">{[0, 1, 2, 3].map((i) => <SkeletonCard key={i} h={76} />)}</div>
          <SkeletonCard h={170} />
          {cards.slice(0, 2)}
        </>
      ) : variant === 'hero' ? (
        <>
          <SkeletonCard h={220} />
          {cards.slice(0, 3)}
        </>
      ) : (
        cards
      )}
    </div>
  );
}
