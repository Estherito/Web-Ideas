/** Splits a headline into words that reveal with section scroll (--p). */
export default function Words({
  text,
  from = 0.12,
  to = 0.5,
  accent = [],
}: {
  text: string;
  from?: number;
  to?: number;
  /** indexes of words to highlight */
  accent?: number[];
}) {
  const words = text.split(" ");
  return (
    <>
      <span className="sr-only">{text}</span>
      <span aria-hidden>
        {words.map((w, i) => (
          <span
            key={i}
            className={`word ${accent.includes(i) ? "text-lime" : ""}`}
            style={{ ["--i" as string]: (from + ((to - from) * i) / Math.max(1, words.length - 1)).toFixed(3) }}
          >
            {w}
            {i < words.length - 1 ? " " : ""}
          </span>
        ))}
      </span>
    </>
  );
}
