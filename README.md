# Dynamic Workpaper Platform

A production-ready, **metadata-driven** workpaper system where UI is generated automatically from Excel Workpaper JSON.

> **No BRC.tsx. No GST.tsx. No hardcoded business logic.**  
> Future workpapers render automatically by adding a new JSON file.

---

## Architecture

```
Backend Workpaper JSON
        ↓
GET /api/workpapers/:id
        ↓
JSON Parser          → engine/jsonParser.ts
        ↓
Schema Compiler      → engine/schemaCompiler.ts
        ↓
Schema Cache         → Map<id, CompiledSchema>
        ↓
Template Engine      → engine/templateEngine.ts (registry)
        ↓
Dynamic Render Engine
  ├── Schema Validator
  ├── Tree Traverser
  ├── Node Dispatcher
  ├── Recursive Handler
  └── Error Boundary
        ↓
Node Renderer        → components/NodeRenderer.tsx
        ↓
UI Generator         → Ant Design components
        ↓
State Collector      → Zustand store
        ↓
Diff Engine          → computeDiff()
        ↓
Save API             → POST /api/workpaper/save
```

---

## Project Structure

```
workpaper-platform/
├── backend/
│   ├── server.js                   # Express API
│   ├── package.json
│   └── workpapers/
│       ├── BRC.json                # Bank Reconciliation
│       ├── GST.json                # GST Return
│       └── ABN.json                # ABN Withholding
│
└── frontend/
    ├── package.json
    ├── tsconfig.json
    └── src/
        ├── engine/
        │   ├── jsonParser.ts       # Raw JSON → ParsedNode tree
        │   ├── schemaCompiler.ts   # Validate + compile + cache
        │   └── templateEngine.ts  # Type → Component registry
        ├── components/
        │   ├── DynamicRenderer.tsx # Pipeline orchestrator
        │   ├── NodeRenderer.tsx    # Recursive dispatcher
        │   ├── renderers/
        │   │   ├── EditableTable.tsx
        │   │   ├── FloatRenderer.tsx
        │   │   ├── StringRenderer.tsx
        │   │   ├── BalanceCard.tsx
        │   │   └── ManualJournalAccordion.tsx
        │   └── ui/
        │       └── SectionBlock.tsx
        ├── services/
        │   └── workpaperApi.ts     # API calls (never import JSON directly)
        ├── store/
        │   └── stateCollector.ts   # Zustand state + diff engine
        ├── types/
        │   └── index.ts
        ├── pages/
        │   └── WorkpaperPage.tsx
        └── App.tsx
```

---

## Getting Started

### 1. Backend

```bash
cd backend
npm install
npm start
# API running on http://localhost:4000
```

### 2. Frontend

```bash
cd frontend
npm install
npm start
# App running on http://localhost:3000
```

### 3. Environment (optional)

Create `frontend/.env`:
```
REACT_APP_API_URL=http://localhost:4000
```

---

## Adding a New Workpaper

1. Create `backend/workpapers/NEW.json` with your Excel workpaper export
2. The API exposes it automatically
3. The Dynamic Renderer handles it — **zero new code required**

### JSON Schema

```json
{
  "_id": "NEW",
  "label": "My New Workpaper",
  "type": "object",
  "metadata": { "period": "2024-Q4", "entity": "My Entity" },
  "data": [
    {
      "_id": "NEW.0",
      "type": "table",
      "label": "My Table",
      "columns": [
        { "key": "description", "title": "Description", "dataType": "string" },
        { "key": "amount", "title": "Amount", "dataType": "float", "align": "right" }
      ],
      "value": []
    }
  ]
}
```

### Supported Node Types

| type | Renderer | Description |
|------|----------|-------------|
| `table` | EditableTable | Ant Design editable table with totals row |
| `float` | FloatRenderer | Currency input with cellmap badge |
| `string` | StringRenderer | Text input with cellmap badge |
| `object` | (container) | Recursive section container |
| `balanceCard` | BalanceCard | 3-column Ant Design Statistic cards |
| `manualJournal` | ManualJournalAccordion | Collapsible debit/credit journal |

---

## API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| GET | `/api/workpapers` | List all available workpapers |
| GET | `/api/workpapers/:id` | Fetch workpaper JSON by ID |
| POST | `/api/workpaper/save` | Save changed nodes (diff only) |

### Save Payload
```json
{
  "workpaperId": "BRC",
  "changes": [
    { "id": "BRC.0.D.0.D.0", "value": 130000 }
  ]
}
```

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend Framework | React 18 + TypeScript |
| UI Components | Ant Design 5 |
| State Management | Zustand |
| HTTP Client | Axios |
| Backend | Node.js + Express |
| Data | JSON files (swap for DB in production) |
