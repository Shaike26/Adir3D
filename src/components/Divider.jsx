/** A drafting rule under every chapter title: a dimension line with ticks. */
export default function Divider() {
  return (
    <div className="divider">
      <svg viewBox="0 0 80 22" aria-hidden="true">
        <path d="M2 11 H78 M2 5 V17 M78 5 V17 M40 8 V14" />
      </svg>
    </div>
  );
}
