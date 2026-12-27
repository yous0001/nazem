import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { cn } from '../../lib/cn';

interface MarkdownContentProps {
  content: string;
  className?: string;
}

export function MarkdownContent({ content, className }: MarkdownContentProps) {
  return (
    <div
      className={cn(
        'text-xs leading-relaxed text-[var(--text-secondary)] break-words',
        '[&_h1]:mb-1.5 [&_h1]:text-sm [&_h1]:font-bold [&_h1]:text-[var(--text)]',
        '[&_h2]:mb-1 [&_h2]:text-[13px] [&_h2]:font-semibold [&_h2]:text-[var(--text)]',
        '[&_h3]:mb-1 [&_h3]:text-xs [&_h3]:font-semibold [&_h3]:text-[var(--text)]',
        '[&_p]:mb-1.5 [&_p:last-child]:mb-0',
        '[&_ul]:mb-1.5 [&_ul]:list-disc [&_ul]:ps-4 [&_ol]:mb-1.5 [&_ol]:list-decimal [&_ol]:ps-4',
        '[&_li]:mb-0.5',
        '[&_blockquote]:my-1.5 [&_blockquote]:border-s-2 [&_blockquote]:border-[var(--accent)] [&_blockquote]:ps-2.5 [&_blockquote]:italic [&_blockquote]:text-[var(--muted)]',
        '[&_code]:rounded [&_code]:bg-[var(--surface-subtle)] [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-[11px] [&_code]:text-[var(--text)]',
        '[&_pre]:my-1.5 [&_pre]:overflow-x-auto [&_pre]:rounded-lg [&_pre]:border [&_pre]:border-[var(--border)] [&_pre]:bg-[var(--bg)] [&_pre]:p-2.5 [&_pre_code]:bg-transparent [&_pre_code]:p-0',
        '[&_hr]:my-2 [&_hr]:border-[var(--border)]',
        '[&_table]:my-1.5 [&_table]:w-full [&_table]:border-collapse [&_th]:border [&_th]:border-[var(--border)] [&_th]:bg-[var(--surface-subtle)] [&_th]:px-2 [&_th]:py-1 [&_th]:text-start [&_td]:border [&_td]:border-[var(--border)] [&_td]:px-2 [&_td]:py-1',
        '[&_input[type="checkbox"]]:me-1.5 [&_input[type="checkbox"]]:accent-[var(--accent)]',
        className,
      )}
    >
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          a: ({ children, href }) => (
            <a
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[var(--accent)] underline underline-offset-2 hover:opacity-80"
            >
              {children}
            </a>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
