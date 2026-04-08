import { useCallback, useMemo } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  type Node,
  type Edge,
  Position,
  BackgroundVariant,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import dagre from 'dagre'
import { useSqlStore } from '../../store/sqlStore'
import type { PlanNode } from '../../types/plan'
import { OPERATOR_CONFIG } from '../../constants/operators'
import { PlanNodeComponent } from './PlanNode'

const nodeTypes = { planNode: PlanNodeComponent }

const NODE_WIDTH = 220
const NODE_HEIGHT = 80

function layoutTree(root: PlanNode): { nodes: Node[]; edges: Edge[] } {
  const g = new dagre.graphlib.Graph()
  g.setDefaultEdgeLabel(() => ({}))
  g.setGraph({ rankdir: 'TB', ranksep: 60, nodesep: 40 })

  const nodes: Node[] = []
  const edges: Edge[] = []

  function traverse(node: PlanNode) {
    const config = OPERATOR_CONFIG[node.operator]
    g.setNode(String(node.id), { width: NODE_WIDTH, height: NODE_HEIGHT })
    nodes.push({
      id: String(node.id),
      type: 'planNode',
      position: { x: 0, y: 0 },
      data: {
        operator: node.operator,
        label: config.label,
        color: config.color,
        icon: config.icon,
        tableName: node.tableName,
        indexName: node.indexName,
        scanType: node.scanType,
        detail: node.detail,
        description: config.description,
      },
    })

    for (const child of node.children) {
      edges.push({
        id: `e${node.id}-${child.id}`,
        source: String(node.id),
        target: String(child.id),
        style: { stroke: '#475569', strokeWidth: 2 },
        animated: true,
      })
      traverse(child)
    }
  }

  traverse(root)

  // Apply dagre layout
  for (const n of nodes) {
    g.setNode(n.id, { width: NODE_WIDTH, height: NODE_HEIGHT })
  }
  for (const e of edges) {
    g.setEdge(e.source, e.target)
  }
  dagre.layout(g)

  for (const n of nodes) {
    const pos = g.node(n.id)
    n.position = {
      x: pos.x - NODE_WIDTH / 2,
      y: pos.y - NODE_HEIGHT / 2,
    }
    n.sourcePosition = Position.Bottom
    n.targetPosition = Position.Top
  }

  return { nodes, edges }
}

export function PlanTreeView() {
  const { plan } = useSqlStore()

  const { nodes, edges } = useMemo(() => {
    if (!plan) return { nodes: [], edges: [] }
    return layoutTree(plan)
  }, [plan])

  if (!plan) {
    return (
      <div className="h-full flex items-center justify-center text-text-muted">
        <div className="text-center">
          <p className="text-4xl mb-2">&#x1F5FA;</p>
          <p className="text-sm">Click "Explain" to see the execution plan</p>
        </div>
      </div>
    )
  }

  return (
    <div className="h-full" style={{ minHeight: 300 }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        nodeTypes={nodeTypes}
        fitView
        fitViewOptions={{ padding: 0.3 }}
        proOptions={{ hideAttribution: true }}
        minZoom={0.3}
        maxZoom={2}
      >
        <Background variant={BackgroundVariant.Dots} gap={20} size={1} color="#334155" />
        <Controls
          showInteractive={false}
          style={{ backgroundColor: '#1e293b', borderColor: '#475569' }}
        />
      </ReactFlow>
    </div>
  )
}
