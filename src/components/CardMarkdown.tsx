import { Children, isValidElement, useEffect, useId, useRef, useState } from 'react'
import type { Components } from 'react-markdown'
import ReactMarkdown from 'react-markdown'
import remarkBreaks from 'remark-breaks'
import remarkGfm from 'remark-gfm'
import { cn } from '../lib/utils'

let mermaidLoad: Promise<typeof import('mermaid')> | null = null

function loadMermaid() {
  mermaidLoad ??= import('mermaid')
  return mermaidLoad
}

function useDocumentDark(): boolean {
  const [dark, setDark] = useState(() =>
    typeof document !== 'undefined'
      ? document.documentElement.classList.contains('dark')
      : false,
  )
  useEffect(() => {
    const el = document.documentElement
    const obs = new MutationObserver(() => {
      setDark(el.classList.contains('dark'))
    })
    obs.observe(el, { attributes: true, attributeFilter: ['class'] })
    return () => obs.disconnect()
  }, [])
  return dark
}

function MermaidBlock({ code }: { code: string }) {
  const containerRef = useRef<HTMLDivElement>(null)
  const reactId = useId().replace(/:/g, '')
  const dark = useDocumentDark()

  useEffect(() => {
    const el = containerRef.current
    if (!el) return
    let cancelled = false
    el.replaceChildren()
    el.removeAttribute('data-processed')

    void (async () => {
      const mod = await loadMermaid()
      const mermaid = mod.default
      mermaid.initialize({
        startOnLoad: false,
        theme: dark ? 'dark' : 'default',
        securityLevel: 'strict',
        fontFamily: 'system-ui, Segoe UI, Roboto, sans-serif',
      })
      const id = `smartdeck-mmd-${reactId}-${Math.random().toString(36).slice(2, 9)}`
      try {
        const { svg, bindFunctions } = await mermaid.render(id, code.trim(), el)
        if (cancelled || !containerRef.current) return
        containerRef.current.innerHTML = svg
        bindFunctions?.(containerRef.current)
      } catch (e) {
        if (cancelled || !containerRef.current) return
        const msg = e instanceof Error ? e.message : String(e)
        containerRef.current.textContent = `图表无法渲染：${msg}`
      }
    })()

    return () => {
      cancelled = true
    }
  }, [code, dark, reactId])

  return (
    <div
      ref={containerRef}
      className="my-4 flex w-full min-w-0 justify-center overflow-x-auto rounded-lg border border-[color:var(--theme-border)] bg-[color:color-mix(in_srgb,var(--theme-surface-muted)_75%,transparent)] px-2 py-3 [&_svg]:max-h-[min(24rem,55vh)] [&_svg]:max-w-full"
    />
  )
}

const mdComponents: Components = {
  h1: ({ children }) => (
    <h1 className="mb-3 mt-1 text-xl font-semibold text-[color:var(--theme-text)] md:text-2xl">
      {children}
    </h1>
  ),
  h2: ({ children }) => (
    <h2 className="mb-2 mt-4 text-lg font-semibold text-[color:var(--theme-text)] first:mt-0 md:text-xl">
      {children}
    </h2>
  ),
  h3: ({ children }) => (
    <h3 className="mb-2 mt-3 text-base font-semibold text-[color:var(--theme-text)] first:mt-0 md:text-lg">
      {children}
    </h3>
  ),
  p: ({ children }) => (
    <p className="mb-3 last:mb-0 text-pretty text-[color:var(--theme-text)]">{children}</p>
  ),
  ul: ({ children }) => (
    <ul className="my-2 list-disc space-y-1 pl-5 text-[color:var(--theme-text)]">{children}</ul>
  ),
  ol: ({ children }) => (
    <ol className="my-2 list-decimal space-y-1 pl-5 text-[color:var(--theme-text)]">{children}</ol>
  ),
  li: ({ children }) => <li className="text-pretty">{children}</li>,
  blockquote: ({ children }) => (
    <blockquote className="my-3 border-l-4 border-[color:color-mix(in_srgb,var(--theme-primary)_55%,var(--theme-border))] pl-3 text-[color:var(--theme-text-secondary)]">
      {children}
    </blockquote>
  ),
  hr: () => (
    <hr className="my-4 border-0 border-t border-[color:var(--theme-border)]" />
  ),
  a: ({ href, children }) => (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="font-medium text-[color:var(--theme-primary)] underline decoration-[color:color-mix(in_srgb,var(--theme-primary)_45%,transparent)] underline-offset-2 hover:decoration-[color:var(--theme-primary)]"
    >
      {children}
    </a>
  ),
  strong: ({ children }) => (
    <strong className="font-semibold text-[color:var(--theme-text)]">{children}</strong>
  ),
  em: ({ children }) => <em className="italic">{children}</em>,
  table: ({ children }) => (
    <div className="my-3 w-full min-w-0 overflow-x-auto rounded-lg border border-[color:var(--theme-border)]">
      <table className="w-full min-w-[16rem] border-collapse text-left text-sm">{children}</table>
    </div>
  ),
  thead: ({ children }) => (
    <thead className="bg-[color:color-mix(in_srgb,var(--theme-accent)_14%,var(--theme-surface-muted))]">
      {children}
    </thead>
  ),
  th: ({ children }) => (
    <th className="border-b border-[color:var(--theme-border)] px-2 py-1.5 font-semibold text-[color:var(--theme-text)]">
      {children}
    </th>
  ),
  td: ({ children }) => (
    <td className="border-b border-[color:color-mix(in_srgb,var(--theme-border)_70%,transparent)] px-2 py-1.5 text-[color:var(--theme-text-secondary)]">
      {children}
    </td>
  ),
  tr: ({ children }) => <tr>{children}</tr>,
  img: ({ src, alt }) => (
    <img
      src={src}
      alt={alt ?? ''}
      className="my-3 h-auto max-w-full rounded-md border border-[color:var(--theme-border)]"
      loading="lazy"
    />
  ),
  pre: ({ children }) => {
    const first = Children.toArray(children)[0]
    if (isValidElement(first) && first.type === MermaidBlock) {
      return <>{children}</>
    }
    return (
      <pre className="my-3 overflow-x-auto rounded-lg border border-[color:var(--theme-border)] bg-[color:color-mix(in_srgb,var(--theme-surface-muted)_88%,var(--theme-canvas))] p-3 text-sm leading-relaxed">
        {children}
      </pre>
    )
  },
  code({ className, children, ...props }) {
    const raw = String(children)
    /** 围栏块在 hast 中带 `language-*` 或内容含换行；行内 code 无 language 且换行已被压成空格 */
    const isBlock = /language-/.test(className ?? '') || /\n/.test(raw)
    if (!isBlock) {
      return (
        <code
          className="rounded bg-[color:color-mix(in_srgb,var(--theme-accent)_22%,var(--theme-surface-muted))] px-1 py-0.5 font-mono text-[0.9em] text-[color:var(--theme-text)]"
          {...props}
        >
          {children}
        </code>
      )
    }
    const lang = /language-([\w-]+)/.exec(className ?? '')?.[1]
    const text = raw.replace(/\n$/, '')
    if (lang === 'mermaid') {
      return <MermaidBlock code={text} />
    }
    return (
      <code
        className={cn(
          'block w-fit min-w-0 max-w-full whitespace-pre font-mono text-[0.9em] text-[color:var(--theme-text)]',
          className,
        )}
        {...props}
      >
        {children}
      </code>
    )
  },
}

const remarkPlugins = [remarkGfm, remarkBreaks]

export function CardMarkdown({
  children,
  className,
}: {
  children: string
  className?: string
}) {
  return (
    <div
      className={cn(
        'pr-1 text-left text-lg leading-relaxed text-[color:var(--theme-text)] md:text-xl',
        className,
      )}
    >
      <ReactMarkdown remarkPlugins={remarkPlugins} components={mdComponents}>
        {children}
      </ReactMarkdown>
    </div>
  )
}
