import { useState, useRef, useEffect } from 'react'
import { SAMPLE_QUERIES } from '../../lib/sampleData'
import { useSqlStore } from '../../store/sqlStore'

export function SampleQueryPicker() {
  const [open, setOpen] = useState(false)
  const { setQuery } = useSqlStore()
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) {
        setOpen(false)
      }
    }
    document.addEventListener('mousedown', handler)
    return () => document.removeEventListener('mousedown', handler)
  }, [])

  const categoryColors: Record<string, string> = {
    'index-scan': 'bg-success/20 text-success',
    'full-scan': 'bg-error/20 text-error',
    join: 'bg-join/20 text-join',
    aggregate: 'bg-warning/20 text-warning',
    comparison: 'bg-accent/20 text-accent',
  }

  return (
    <div className="relative" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 px-3 py-1 text-sm text-text-secondary hover:text-text-primary transition-colors"
      >
        <svg width="14" height="14" viewBox="0 0 14 14" fill="none" stroke="currentColor" strokeWidth="1.5">
          <path d="M2 3h10M2 7h10M2 11h10" />
        </svg>
        Examples
      </button>

      {open && (
        <div className="absolute right-0 top-full mt-1 w-80 bg-bg-secondary border border-border rounded-lg shadow-xl z-50 overflow-hidden">
          <div className="p-2 border-b border-border">
            <p className="text-xs text-text-muted font-medium">Sample Queries</p>
          </div>
          <div className="max-h-80 overflow-y-auto">
            {SAMPLE_QUERIES.map((q, i) => (
              <button
                key={i}
                onClick={() => {
                  setQuery(q.sql)
                  setOpen(false)
                }}
                className="w-full text-left px-3 py-2 hover:bg-bg-tertiary transition-colors border-b border-border/50 last:border-0"
              >
                <div className="flex items-center gap-2 mb-0.5">
                  <span className="text-sm font-medium text-text-primary">
                    {q.label}
                  </span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${categoryColors[q.category] || ''}`}
                  >
                    {q.category}
                  </span>
                </div>
                <p className="text-xs text-text-muted">{q.description}</p>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
