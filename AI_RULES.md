# AI Rules & Tech Stack

## Tech Stack
- **Framework**: React 18 with Vite (TypeScript)
- **Styling**: Tailwind CSS for all UI styling
- **Components**: Shadcn/UI (Radix UI primitives)
- **Icons**: Lucide React
- **Charts**: Recharts for data visualization
- **Routing**: React Router 6
- **Storage**: IndexedDB (via `idb-keyval`) for large-scale persistent data
- **Parsing**: XLSX for spreadsheet processing

## Library Usage Rules
- **UI Components**: Always prioritize Shadcn/UI components. Do not create custom components for things like Buttons, Inputs, or Selects unless extending Shadcn functionality.
- **Styling**: Use Tailwind utility classes exclusively. Avoid inline styles or CSS modules unless absolutely necessary for complex dynamic calculations.
- **Icons**: Use Lucide React for all iconography. Keep icon sizes consistent (usually `h-4 w-4` or `h-5 w-5`).
- **Data Visualization**: Use Recharts for all dashboards. Ensure charts are responsive and follow the app's dark theme.
- **Storage**: All persistent data must go through `src/lib/data-store.ts`. Use the asynchronous IndexedDB methods to avoid storage quota issues.
- **State Management**: Use React hooks (`useState`, `useEffect`, `useMemo`) for local and shared state. For complex global state, consider a Context Provider.
- **Code Structure**: Keep components small (under 100 lines). Extract logic into hooks or utility files in `src/lib/`.