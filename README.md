# SQL Playground

브라우저에서 동작하는 SQL 실행 환경 + DB 인터널 시각화 도구.
WebAssembly(sql.js)로 SQLite를 브라우저에서 직접 실행하고, 실행 계획 트리, B-Tree 인덱스 구조, 인덱스 스캔 vs 풀 스캔 비교를 시각적으로 보여줍니다.

![Stack](https://img.shields.io/badge/React_18-TypeScript-blue)
![Stack](https://img.shields.io/badge/SQLite-WebAssembly-orange)
![Stack](https://img.shields.io/badge/Vite-Tailwind_CSS-purple)

## 주요 기능

### SQL 에디터 + 쿼리 실행
- CodeMirror 6 기반 에디터 (구문 하이라이팅, 자동완성)
- sql.js (SQLite WASM) 브라우저 내 실행 — 서버 불필요
- 결과 테이블 + 실행 시간 표시
- 8개 샘플 쿼리 (index-scan, full-scan, join, aggregate, comparison)

### 실행 계획 트리 (Execution Plan)
- `EXPLAIN QUERY PLAN` 파싱 → React Flow 트리 다이어그램
- 연산자별 색상 구분:
  - **Seq Scan** (빨강) — 전체 테이블 스캔
  - **Index Scan** (초록) — B-Tree 인덱스 활용
  - **Nested Loop Join** (보라) — 중첩 루프 조인
  - **Sort / Group By** (노랑) — 임시 B-Tree 정렬

### B-Tree 인덱스 시각화
- 실제 테이블 데이터로 B-Tree 구조 시뮬레이션 (order-4)
- **Index Scan**: 루트 → 내부 노드 → 리프 → 행 접근 경로 애니메이션
- **Sequential Scan**: 모든 행 순차 탐색 애니메이션
- 재생/일시정지/스텝/속도 조절 컨트롤

### 인덱스 vs 풀 스캔 비교 (Compare)
- 같은 쿼리를 인덱스 유/무로 실행 계획 비교
- 좌우 나란히 스캔 경로 표시
- 스텝 수 차이 분석 (예: "77% Fewer Steps")

## 시작하기

```bash
# 의존성 설치
bun install

# 개발 서버 실행
bun run dev

# 빌드
bun run build
```

## 사용법

1. 앱 실행 후 **Examples** 드롭다운에서 샘플 쿼리 선택 (또는 직접 작성)
2. **Run** 클릭 → Results, Execution Plan, B-Tree, Compare 모두 갱신
3. **Execution Plan** 탭 → 쿼리 실행 계획 트리 확인
4. **B-Tree** 탭 → 인덱스 선택 → 검색값 입력 → Search → Play로 애니메이션 재생
5. **Compare** 탭 → 인덱스 스캔 vs 풀 스캔 성능 차이 확인

## 샘플 데이터

| 테이블 | 행 수 | 인덱스 |
|--------|-------|--------|
| employees | 25 | `idx_employees_department`, `idx_employees_salary` |
| orders | 40 | `idx_orders_employee_id`, `idx_orders_product_id`, `idx_orders_date` |
| products | 15 | `idx_products_category` |

사용자가 `CREATE TABLE`, `CREATE INDEX`로 직접 테이블을 생성할 수도 있습니다.

## 기술 스택

- **React 18 + TypeScript** — UI 프레임워크
- **Vite** — 빌드 도구
- **sql.js** — SQLite → WebAssembly (브라우저 내 SQL 실행)
- **CodeMirror 6** — SQL 에디터 (구문 하이라이팅, 자동완성)
- **React Flow** (`@xyflow/react`) — 실행 계획 트리 시각화
- **dagre** — 트리 자동 레이아웃
- **Framer Motion** — B-Tree 스캔 경로 애니메이션
- **Zustand** — 상태 관리
- **Tailwind CSS** — 스타일링

## 프로젝트 구조

```
src/
  store/        — Zustand 스토어 (sqlStore, uiStore)
  hooks/        — useSqlEngine (sql.js 초기화 + 쿼리 실행)
  lib/          — planParser (EXPLAIN 파싱), btreeSimulator (B-Tree 시뮬레이션)
  types/        — TypeScript 타입 정의
  constants/    — 연산자 설정 (색상, 라벨)
  components/
    editor/     — SQL 에디터, 툴바, 샘플 쿼리 선택
    results/    — 결과 테이블
    plan/       — 실행 계획 React Flow 트리
    btree/      — B-Tree 인덱스 시각화
    animation/  — 애니메이션 컨트롤
    comparison/ — 인덱스 vs 풀 스캔 비교
    schema/     — 스키마 패널 (테이블/컬럼/인덱스)
    layout/     — 앱 셸, 탭바
```
