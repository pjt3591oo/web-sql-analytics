import { PlanOperator } from '../types/plan'

export const OPERATOR_CONFIG: Record<
  PlanOperator,
  { label: string; color: string; icon: string; description: string }
> = {
  [PlanOperator.SeqScan]: {
    label: 'Seq Scan',
    color: '#ef4444',
    icon: '|||',
    description: 'Sequential scan - reads every row in the table',
  },
  [PlanOperator.IndexScan]: {
    label: 'Index Scan',
    color: '#22c55e',
    icon: '',
    description: 'Index scan - uses B-tree index to find rows',
  },
  [PlanOperator.CoveringIndexScan]: {
    label: 'Covering Index',
    color: '#3b82f6',
    icon: '',
    description: 'Covering index scan - all data from index, no table access',
  },
  [PlanOperator.NestedLoopJoin]: {
    label: 'Nested Loop',
    color: '#a855f7',
    icon: '',
    description: 'Nested loop join - for each outer row, scan inner table',
  },
  [PlanOperator.TempBTreeSort]: {
    label: 'Sort (B-Tree)',
    color: '#f59e0b',
    icon: '',
    description: 'Temporary B-tree for ORDER BY sorting',
  },
  [PlanOperator.TempBTreeGroupBy]: {
    label: 'Group By',
    color: '#f59e0b',
    icon: '',
    description: 'Temporary B-tree for GROUP BY aggregation',
  },
  [PlanOperator.TempBTreeDistinct]: {
    label: 'Distinct',
    color: '#f59e0b',
    icon: '',
    description: 'Temporary B-tree for DISTINCT deduplication',
  },
  [PlanOperator.Materialize]: {
    label: 'Materialize',
    color: '#06b6d4',
    icon: '',
    description: 'Materializes subquery results into temp table',
  },
  [PlanOperator.Compound]: {
    label: 'Compound',
    color: '#64748b',
    icon: '',
    description: 'UNION / INTERSECT / EXCEPT compound query',
  },
  [PlanOperator.ScalarSubquery]: {
    label: 'Subquery',
    color: '#06b6d4',
    icon: '()',
    description: 'Scalar subquery - returns single value',
  },
  [PlanOperator.CorrelatedSubquery]: {
    label: 'Correlated',
    color: '#ec4899',
    icon: '',
    description: 'Correlated subquery - re-evaluated per outer row',
  },
}
