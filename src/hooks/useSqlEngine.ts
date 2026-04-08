import { useEffect, useCallback, useRef } from 'react'
import initSqlJs from 'sql.js'
import { useSqlStore } from '../store/sqlStore'
import type { QueryResult, TableInfo, ColumnInfo, IndexInfo } from '../types/sql'
import { SAMPLE_SCHEMA, SAMPLE_DATA } from '../lib/sampleData'

let dbInitPromise: Promise<void> | null = null

function initDb(
  setDb: (db: any) => void,
  setLoading: (l: boolean) => void,
  setError: (e: string | null) => void,
  setSampleDataLoaded: (l: boolean) => void,
) {
  if (dbInitPromise) return dbInitPromise
  dbInitPromise = initSqlJs({
    locateFile: () => 'https://sql.js.org/dist/sql-wasm.wasm',
  })
    .then((SQL: any) => {
      const database = new SQL.Database()
      try {
        database.exec(SAMPLE_SCHEMA)
        database.exec(SAMPLE_DATA)
        setSampleDataLoaded(true)
      } catch (e) {
        console.error('Failed to load sample data:', e)
      }
      setDb(database)
      setLoading(false)
    })
    .catch((err: any) => {
      console.error('Failed to initialize sql.js:', err)
      dbInitPromise = null
      setError('Failed to initialize SQL engine')
      setLoading(false)
    })
  return dbInitPromise
}

export function useSqlEngine() {
  const { db, setDb, setLoading, setResults, setError, setPlan, setTables, setSampleDataLoaded } =
    useSqlStore()

  useEffect(() => {
    if (!db) {
      initDb(setDb, setLoading, setError, setSampleDataLoaded)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const executeQuery = useCallback(
    (sql: string): QueryResult | null => {
      const currentDb = useSqlStore.getState().db
      if (!currentDb) return null
      const start = performance.now()
      try {
        const results = currentDb.exec(sql)
        const elapsed = performance.now() - start
        if (results.length === 0) {
          const result: QueryResult = {
            columns: [],
            values: [],
            rowCount: 0,
            executionTimeMs: elapsed,
          }
          setResults(result)
          return result
        }
        const last = results[results.length - 1]
        const result: QueryResult = {
          columns: last.columns,
          values: last.values,
          rowCount: last.values.length,
          executionTimeMs: elapsed,
        }
        setResults(result)
        return result
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        setError(msg)
        return null
      }
    },
    [setResults, setError],
  )

  const explainQuery = useCallback(
    (sql: string) => {
      const currentDb = useSqlStore.getState().db
      if (!currentDb) return null
      try {
        const results = currentDb.exec(`EXPLAIN QUERY PLAN ${sql}`)
        if (results.length === 0) return null
        return results[0].values.map((row: any[]) => ({
          id: row[0] as number,
          parent: row[1] as number,
          notused: row[2] as number,
          detail: row[3] as string,
        }))
      } catch (e) {
        const msg = e instanceof Error ? e.message : String(e)
        setError(msg)
        return null
      }
    },
    [setError],
  )

  const refreshTables = useCallback(() => {
    const currentDb = useSqlStore.getState().db
    if (!currentDb) return
    try {
      const tablesResult = currentDb.exec(
        "SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
      )
      if (tablesResult.length === 0) {
        setTables([])
        return
      }
      const tables: TableInfo[] = tablesResult[0].values.map((row: any[]) => {
        const name = row[0] as string
        const colsResult = currentDb.exec(`PRAGMA table_info('${name}')`)
        const columns: ColumnInfo[] =
          colsResult.length > 0
            ? colsResult[0].values.map((c: any[]) => ({
                cid: c[0] as number,
                name: c[1] as string,
                type: (c[2] as string) || 'TEXT',
                notnull: c[3] === 1,
                dflt_value: c[4] as string | null,
                pk: c[5] === 1,
              }))
            : []

        const idxResult = currentDb.exec(`PRAGMA index_list('${name}')`)
        const indexes: IndexInfo[] =
          idxResult.length > 0
            ? idxResult[0].values.map((idx: any[]) => {
                const idxName = idx[1] as string
                const idxInfoResult = currentDb.exec(
                  `PRAGMA index_info('${idxName}')`,
                )
                const idxColumns =
                  idxInfoResult.length > 0
                    ? idxInfoResult[0].values.map((ic: any[]) => ic[2] as string)
                    : []
                return {
                  name: idxName,
                  unique: idx[2] === 1,
                  columns: idxColumns,
                }
              })
            : []

        const countResult = currentDb.exec(`SELECT COUNT(*) FROM "${name}"`)
        const rowCount =
          countResult.length > 0
            ? (countResult[0].values[0][0] as number)
            : 0

        return { name, columns, indexes, rowCount }
      })
      setTables(tables)
    } catch (e) {
      console.error('Failed to refresh tables:', e)
    }
  }, [setTables])

  return { db, executeQuery, explainQuery, refreshTables, setPlan }
}
