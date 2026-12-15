// Preserve one span per word, including nonbreaking spaces and stagger indices.
export function bootWords(value) {
  const parts = String(value).split(" ");
  return parts.map((word, index) => (
    <span key={index} className="boot-word" style={{ "--word-index": index }}>
      {word}{index < parts.length - 1 ? "\u00a0" : ""}
    </span>
  ));
}
