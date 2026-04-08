import { clsx } from 'clsx'
import { useUiStore, type TabType } from '../../store/uiStore'
import { useSqlStore } from '../../store/sqlStore'

const tabs: { id: TabType; label: string; icon: string }[] = [
  { id: 'results', label: 'Results', icon: '' },
  { id: 'plan', label: 'Execution Plan', icon: '' },
  { id: 'btree', label: 'B-Tree', icon: '' },
  { id: 'comparison', label: 'Compare', icon: '' },
]

export function TabBar() {
  const { activeTab, setActiveTab } = useUiStore()
  const { results, plan } = useSqlStore()

  return (
    <div className="flex items-center border-b border-border bg-bg-secondary px-2 shrink-0">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id)}
          className={clsx(
            'px-4 py-2 text-sm font-medium border-b-2 transition-colors',
            activeTab === tab.id
              ? 'border-accent text-accent'
              : 'border-transparent text-text-secondary hover:text-text-primary',
          )}
        >
          <span className="mr-1.5">{tab.icon}</span>
          {tab.label}
          {tab.id === 'results' && results && (
            <span className="ml-1.5 text-xs text-text-muted">
              ({results.rowCount})
            </span>
          )}
          {tab.id === 'plan' && plan && (
            <span className="ml-1.5 w-2 h-2 bg-success rounded-full inline-block" />
          )}
        </button>
      ))}
    </div>
  )
}
