interface Props {
  current: number;
  total: number;
}

export default function Stepper({ current, total }: Props) {
  return (
    <div className="steps-hint">
      {Array.from({ length: total }).map((_, i) => (
        <span key={i} className={`dot ${i <= current ? 'active' : ''}`} />
      ))}
    </div>
  );
}
