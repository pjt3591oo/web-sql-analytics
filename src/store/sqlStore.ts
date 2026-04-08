import { create } from 'zustand'
import type { Database } from 'sql.js'
import type { QueryResult, TableInfo } from '../types/sql'
import type { PlanNode } from '../types/plan'

interface SqlState {
  db: Database | null
  isLoading: boolean
  query: string
  results: QueryResult | null
  error: string | null
  plan: PlanNode | null
  tables: TableInfo[]
  sampleDataLoaded: boolean
  comparisonRevision: number

  setDb: (db: Database) => void
  setQuery: (query: string) => void
  setResults: (results: QueryResult | null) => void
  setError: (error: string | null) => void
  setPlan: (plan: PlanNode | null) => void
  setTables: (tables: TableInfo[]) => void
  setLoading: (loading: boolean) => void
  setSampleDataLoaded: (loaded: boolean) => void
  bumpComparisonRevision: () => void
}

export const useSqlStore = create<SqlState>((set) => ({
  db: null,
  isLoading: true,
  query: '',
  results: null,
  error: null,
  plan: null,
  tables: [],
  sampleDataLoaded: false,
  comparisonRevision: 0,

  setDb: (db) => set({ db }),
  setQuery: (query) => set({ query }),
  setResults: (results) => set({ results, error: null }),
  setError: (error) => set(error ? { error, results: null } : { error }),
  setPlan: (plan) => set({ plan }),
  setTables: (tables) => set({ tables }),
  setLoading: (isLoading) => set({ isLoading }),
  setSampleDataLoaded: (sampleDataLoaded) => set({ sampleDataLoaded }),
  bumpComparisonRevision: () => set((s) => ({ comparisonRevision: s.comparisonRevision + 1 })),
}))
