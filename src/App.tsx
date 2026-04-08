import { useEffect } from 'react'
import { useSqlEngine } from './hooks/useSqlEngine'
import { useSqlStore } from './store/sqlStore'
import { AppShell } from './components/layout/AppShell'

export default function App() {
  const { db, refreshTables } = useSqlEngine()
  const { isLoading } = useSqlStore()

  useEffect(() => {
    if (db) refreshTables()
  }, [db, refreshTables])

  if (isLoading) {
    return (
      <div className="h-full flex items-center justify-center bg-bg-primary">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-2 border-accent border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-text-secondary">Initializing SQL Engine...</p>
        </div>
      </div>
    )
  }

  return <AppShell />
}
