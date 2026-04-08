interface Props {
  columns: string[]
  values: (string | number | null | Uint8Array)[][]
}

export function ResultsTable({ columns, values }: Props) {
  if (columns.length === 0) {
    return (
      <div className="p-4 text-sm text-text-muted">
        Query executed successfully (no results returned)
      </div>
    )
  }

  return (
    <table className="w-full text-sm border-collapse">
      <thead>
        <tr className="bg-bg-tertiary sticky top-0 z-10">
          <th className="px-3 py-1.5 text-left text-xs font-medium text-text-muted border-b border-border w-12">
            #
          </th>
          {columns.map((col, i) => (
            <th
              key={i}
              className="px-3 py-1.5 text-left text-xs font-medium text-text-secondary border-b border-border"
            >
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {values.map((row, rowIdx) => (
          <tr
            key={rowIdx}
            className="hover:bg-bg-tertiary/50 transition-colors"
          >
            <td className="px-3 py-1 text-text-muted border-b border-border/30 font-mono text-xs">
              {rowIdx + 1}
            </td>
            {row.map((val, colIdx) => (
              <td
                key={colIdx}
                className="px-3 py-1 border-b border-border/30 font-mono text-text-primary"
              >
                {val === null ? (
                  <span className="text-text-muted italic">NULL</span>
                ) : val instanceof Uint8Array ? (
                  <span className="text-text-muted">[BLOB]</span>
                ) : (
                  String(val)
                )}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}
