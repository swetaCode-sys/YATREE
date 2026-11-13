import React from 'react';

/**
 * Custom Heritage Markdown Renderer
 * Converts Markdown syntax (**bold**, *italic*, ### headings, - lists, --- rules)
 * into rich, structured React elements with gold heritage styling.
 * NEVER displays raw asterisks, hash signs, or dashes.
 */
export default function MarkdownRenderer({ content, style = {} }) {
  if (!content || typeof content !== 'string') return null;

  // Split content into blocks by double linebreaks or section dividers
  const lines = content.split(/\r?\n/);
  const elements = [];
  let currentList = [];
  let blockKey = 0;

  const flushList = () => {
    if (currentList.length > 0) {
      elements.push(
        <ul key={`ul-${blockKey++}`} style={{ margin: '8px 0', paddingLeft: '18px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {currentList.map((itemText, i) => (
            <li key={i} style={{ fontSize: '0.84rem', color: '#E2DAD0', lineHeight: '1.45' }}>
              {parseInlineFormatting(itemText)}
            </li>
          ))}
        </ul>
      );
      currentList = [];
    }
  };

  lines.forEach((line) => {
    const trimmed = line.trim();

    // Horizontal Rule: --- or ***
    if (/^---+$|^\*\*\*+$|^___+$/.test(trimmed)) {
      flushList();
      elements.push(
        <hr
          key={`hr-${blockKey++}`}
          style={{
            border: 'none',
            borderTop: '1px solid rgba(212, 175, 55, 0.25)',
            margin: '12px 0'
          }}
        />
      );
      return;
    }

    // Headings: ### Heading, ## Heading, # Heading
    const headingMatch = trimmed.match(/^(#{1,6})\s+(.+)$/);
    if (headingMatch) {
      flushList();
      const level = headingMatch[1].length;
      const titleText = headingMatch[2];
      elements.push(
        <h4
          key={`h-${blockKey++}`}
          style={{
            margin: '12px 0 6px 0',
            fontSize: level === 1 ? '1.05rem' : level === 2 ? '0.95rem' : '0.88rem',
            color: 'var(--color-gold-bright)',
            fontFamily: 'var(--font-serif)',
            fontWeight: 700,
            letterSpacing: '0.5px'
          }}
        >
          {parseInlineFormatting(titleText)}
        </h4>
      );
      return;
    }

    // Bullet Lists: - item or * item
    const listMatch = trimmed.match(/^[-*•]\s+(.+)$/);
    if (listMatch) {
      currentList.push(listMatch[1]);
      return;
    }

    // Normal Paragraph
    if (trimmed.length > 0) {
      flushList();
      elements.push(
        <p
          key={`p-${blockKey++}`}
          style={{
            margin: '0 0 8px 0',
            fontSize: '0.84rem',
            color: '#E2DAD0',
            lineHeight: '1.48'
          }}
        >
          {parseInlineFormatting(trimmed)}
        </p>
      );
    }
  });

  flushList();

  return <div style={{ display: 'flex', flexDirection: 'column', ...style }}>{elements}</div>;
}

/**
 * Parses inline formatting: **bold**, *italic*, `code`
 */
function parseInlineFormatting(text) {
  if (!text) return '';

  // Regex to match **bold**, *italic*, and `code`
  const regex = /(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)/g;
  const parts = text.split(regex);

  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={index} style={{ color: 'var(--color-gold-bright)', fontWeight: 700 }}>
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('*') && part.endsWith('*') && part.length > 2) {
      return (
        <em key={index} style={{ color: '#F3E8DC', fontStyle: 'italic' }}>
          {part.slice(1, -1)}
        </em>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code
          key={index}
          style={{
            background: 'rgba(212, 175, 55, 0.15)',
            color: 'var(--color-gold-bright)',
            padding: '2px 6px',
            borderRadius: '4px',
            fontSize: '0.8rem',
            fontFamily: 'monospace'
          }}
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return part;
  });
}
