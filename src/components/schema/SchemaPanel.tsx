import { useState } from 'react'
import { useSqlStore } from '../../store/sqlStore'
import { clsx } from 'clsx'

export function SchemaPanel() {
  const { tables } = useSqlStore()
  const [expanded, setExpanded] = useState<Record<string, boolean>>({})

  const toggle = (name: string) => {
    setExpanded((prev) => ({ ...prev, [name]: !prev[name] }))
  }

  return (
    <div className="p-3">
      <h2 className="text-xs font-semibold text-text-muted uppercase tracking-wider mb-3">
        Schema
      </h2>
      {tables.length === 0 ? (
        <p className="text-xs text-text-muted">No tables loaded</p>
      ) : (
        <div className="space-y-1">
          {tables.map((table) => (
            <div key={table.name}>
              <button
                onClick={() => toggle(table.name)}
                className="w-full flex items-center gap-2 px-2 py-1.5 rounded hover:bg-bg-tertiary transition-colors text-left"
              >
                <svg
                  width="12"
                  height="12"
                  viewBox="0 0 12 12"
                  fill="currentColor"
                  className={clsx(
                    'text-text-muted transition-transform',
                    expanded[table.name] && 'rotate-90',
                  )}
                >
                  <path d="M4 2l4 4-4 4V2z" />
                </svg>
                <span className="text-sm font-medium text-text-primary">
                  {table.name}
                </span>
                <span className="text-[10px] text-text-muted ml-auto">
                  {table.rowCount} rows
                </span>
              </button>

              {expanded[table.name] && (
                <div className="ml-5 mt-0.5 mb-1.5 space-y-0.5">
                  {table.columns.map((col) => (
                    <div
                      key={col.cid}
                      className="flex items-center gap-2 px-2 py-0.5 text-xs"
                    >
                      {col.pk ? (
                        <span className="text-warning" title="Primary Key">
                          PK
                        </span>
                      ) : (
                        <span className="text-text-muted/50">--</span>
                      )}
                      <span className="text-text-primary">{col.name}</span>
                      <span className="text-text-muted ml-auto">
                        {col.type}
                      </span>
                    </div>
                  ))}
                  {table.indexes.length > 0 && (
                    <div className="mt-1 pt-1 border-t border-border/30">
                      <p className="text-[10px] text-text-muted font-medium mb-0.5 px-2">
                        INDEXES
                      </p>
                      {table.indexes.map((idx) => (
                        <div
                          key={idx.name}
                          className="flex items-center gap-1 px-2 py-0.5 text-xs"
                        >
                          <span className="text-index-scan">IDX</span>
                          <span className="text-text-secondary truncate">
                            {idx.name}
                          </span>
                          <span className="text-text-muted text-[10px] ml-auto">
                            ({idx.columns.join(', ')})
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
