'use client';
import React from 'react';

interface SimpleMarkdownProps {
  children: string;
  className?: string;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function parseInline(text: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  // Patterns: **bold**, *italic*, `code`, [link](url)
  const regex = /(\*\*(.+?)\*\*|\*(.+?)\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(escapeHtml(text.slice(lastIndex, match.index)));
    }
    if (match[2]) {
      parts.push(<strong key={key++}>{match[2]}</strong>);
    } else if (match[3]) {
      parts.push(<em key={key++}>{match[3]}</em>);
    } else if (match[4]) {
      parts.push(
        <code
          key={key++}
          className="px-1 py-0.5 rounded text-xs font-mono"
          style={{ background: 'rgba(110,231,183,0.15)', color: 'var(--primary)' }}
        >
          {match[4]}
        </code>
      );
    } else if (match[5] && match[6]) {
      parts.push(
        <a
          key={key++}
          href={match[6]}
          target="_blank"
          rel="noopener noreferrer"
          className="underline"
          style={{ color: 'var(--primary)' }}
        >
          {match[5]}
        </a>
      );
    }
    lastIndex = regex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push(escapeHtml(text.slice(lastIndex)));
  }

  return parts;
}

export default function SimpleMarkdown({ children, className }: SimpleMarkdownProps) {
  if (!children) return null;

  const lines = children.split('\n');
  const elements: React.ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Blank line
    if (line.trim() === '') {
      i++;
      continue;
    }

    // Heading
    const headingMatch = line.match(/^(#{1,3})\s+(.+)/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2];
      const Tag = (`h${level}`) as keyof JSX.IntrinsicElements;
      const sizeClass = level === 1 ? 'text-lg font-bold mt-3 mb-1' : level === 2 ? 'text-base font-bold mt-2 mb-1' : 'text-sm font-semibold mt-2 mb-0.5';
      elements.push(
        <Tag key={key++} className={sizeClass}>
          {parseInline(text)}
        </Tag>
      );
      i++;
      continue;
    }

    // Unordered list
    if (/^[-*+]\s/.test(line)) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && /^[-*+]\s/.test(lines[i])) {
        items.push(
          <li key={key++} className="ml-4 list-disc">
            {parseInline(lines[i].replace(/^[-*+]\s/, ''))}
          </li>
        );
        i++;
      }
      elements.push(<ul key={key++} className="my-1 space-y-0.5">{items}</ul>);
      continue;
    }

    // Ordered list
    if (/^\d+\.\s/.test(line)) {
      const items: React.ReactNode[] = [];
      while (i < lines.length && /^\d+\.\s/.test(lines[i])) {
        items.push(
          <li key={key++} className="ml-4 list-decimal">
            {parseInline(lines[i].replace(/^\d+\.\s/, ''))}
          </li>
        );
        i++;
      }
      elements.push(<ol key={key++} className="my-1 space-y-0.5">{items}</ol>);
      continue;
    }

    // Code block
    if (line.startsWith('```')) {
      const codeLines: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i]);
        i++;
      }
      i++; // skip closing ```
      elements.push(
        <pre
          key={key++}
          className="my-2 p-3 rounded-lg text-xs font-mono overflow-x-auto"
          style={{ background: 'rgba(0,0,0,0.3)', color: 'var(--foreground)' }}
        >
          {codeLines.join('\n')}
        </pre>
      );
      continue;
    }

    // Horizontal rule
    if (/^---+$/.test(line.trim())) {
      elements.push(<hr key={key++} className="my-2 border-t" style={{ borderColor: 'var(--border)' }} />);
      i++;
      continue;
    }

    // Paragraph
    elements.push(
      <p key={key++} className="my-1 leading-relaxed">
        {parseInline(line)}
      </p>
    );
    i++;
  }

  return <div className={className}>{elements}</div>;
}
