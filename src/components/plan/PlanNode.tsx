import { Handle, Position, type NodeProps } from '@xyflow/react'
import { ScanType } from '../../types/plan'

interface PlanNodeData {
  label: string
  color: string
  icon: string
  tableName: string | null
  indexName: string | null
  scanType: ScanType | null
  detail: string
  description: string
  [key: string]: unknown
}

export function PlanNodeComponent({ data }: NodeProps) {
  const d = data as unknown as PlanNodeData

  return (
    <div
      className="rounded-lg border-2 bg-bg-secondary shadow-lg min-w-[200px]"
      style={{ borderColor: d.color }}
    >
      <Handle type="target" position={Position.Top} className="!bg-border" />

      {/* Header */}
      <div
        className="px-3 py-1.5 rounded-t-md text-white text-xs font-bold flex items-center gap-1.5"
        style={{ backgroundColor: d.color }}
      >
        <span>{d.icon}</span>
        <span>{d.label}</span>
        {d.scanType && (
          <span className="ml-auto bg-white/20 px-1.5 py-0.5 rounded text-[10px]">
            {d.scanType}
          </span>
        )}
      </div>

      {/* Body */}
      <div className="px-3 py-2">
        {d.tableName && (
          <div className="flex items-center gap-1 text-xs mb-1">
            <span className="text-text-muted">Table:</span>
            <span className="text-text-primary font-medium">{d.tableName}</span>
          </div>
        )}
        {d.indexName && (
          <div className="flex items-center gap-1 text-xs">
            <span className="text-text-muted">Index:</span>
            <span className="text-index-scan font-medium">{d.indexName}</span>
          </div>
        )}
        {!d.tableName && !d.indexName && (
          <p className="text-xs text-text-muted truncate" title={d.detail}>
            {d.detail}
          </p>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-border" />
    </div>
  )
}
