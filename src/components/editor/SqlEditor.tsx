import { useEffect, useRef } from 'react'
import { EditorView, keymap } from '@codemirror/view'
import { EditorState } from '@codemirror/state'
import { sql, SQLite } from '@codemirror/lang-sql'
import { oneDark } from '@codemirror/theme-one-dark'
import { defaultKeymap, history, historyKeymap } from '@codemirror/commands'
import { autocompletion } from '@codemirror/autocomplete'
import { useSqlStore } from '../../store/sqlStore'

export function SqlEditor() {
  const containerRef = useRef<HTMLDivElement>(null)
  const viewRef = useRef<EditorView | null>(null)
  const internalUpdate = useRef(false)
  const { query, setQuery, tables } = useSqlStore()

  useEffect(() => {
    if (!containerRef.current) return

    const tableCompletions: Record<string, string[]> = {}
    for (const t of tables) {
      tableCompletions[t.name] = t.columns.map((c) => c.name)
    }

    const state = EditorState.create({
      doc: query,
      extensions: [
        sql({ dialect: SQLite, schema: tableCompletions }),
        oneDark,
        history(),
        autocompletion(),
        keymap.of([...defaultKeymap, ...historyKeymap]),
        EditorView.updateListener.of((update) => {
          if (update.docChanged) {
            internalUpdate.current = true
            setQuery(update.state.doc.toString())
          }
        }),
        EditorView.theme({
          '&': { height: '100%', fontSize: '14px' },
          '.cm-content': { fontFamily: "'JetBrains Mono', 'Fira Code', monospace", padding: '8px 0' },
          '.cm-gutters': { backgroundColor: '#1e293b', borderRight: '1px solid #334155' },
          '.cm-activeLineGutter': { backgroundColor: '#334155' },
          '.cm-activeLine': { backgroundColor: 'rgba(59, 130, 246, 0.1)' },
        }),
        EditorView.lineWrapping,
      ],
    })

    const view = new EditorView({
      state,
      parent: containerRef.current,
    })
    viewRef.current = view

    return () => {
      view.destroy()
      viewRef.current = null
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tables])

  // Sync external query changes (from SampleQueryPicker) into CodeMirror
  useEffect(() => {
    if (internalUpdate.current) {
      internalUpdate.current = false
      return
    }
    const view = viewRef.current
    if (!view) return
    const currentDoc = view.state.doc.toString()
    if (currentDoc !== query) {
      view.dispatch({
        changes: { from: 0, to: currentDoc.length, insert: query },
      })
    }
  }, [query])

  return <div ref={containerRef} className="h-full" />
}
