// The Travel Assistant answers in light markdown: **bold** and "* " or "- " bullet lines.
// This shows those as bold text and a real list instead of raw stars. Plain React elements,
// never HTML, so nothing the model writes can inject markup.
function Inline({ text }) {
  return text.split(/(\*\*[^*]+\*\*)/g).map((part, i) =>
    part.startsWith('**') && part.endsWith('**') && part.length > 4 ? (
      <strong key={i}>{part.slice(2, -2)}</strong>
    ) : (
      part
    )
  );
}

const BULLET = /^\s*[*-]\s+(.*)$/;

export default function FormattedText({ text }) {
  const blocks = [];
  for (const line of text.split('\n')) {
    const bullet = line.match(BULLET);
    const last = blocks.at(-1);
    if (bullet) {
      if (last?.type === 'list') last.items.push(bullet[1]);
      else blocks.push({ type: 'list', items: [bullet[1]] });
    } else if (line.trim()) {
      blocks.push({ type: 'p', text: line.trim() });
    }
  }
  return (
    <div className="space-y-1">
      {blocks.map((block, i) =>
        block.type === 'list' ? (
          <ul key={i} className="list-inside list-disc space-y-0.5">
            {block.items.map((item, j) => (
              <li key={j}><Inline text={item} /></li>
            ))}
          </ul>
        ) : (
          <p key={i}><Inline text={block.text} /></p>
        )
      )}
    </div>
  );
}
