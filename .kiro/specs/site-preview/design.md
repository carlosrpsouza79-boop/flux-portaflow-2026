# Design Document: Site Preview

## Overview

O sistema de Preview permite aos usuários visualizar o dashboard em um modo otimizado para apresentação, sem controles de edição, mantendo toda a funcionalidade de visualização de dados e filtros. O preview pode ser acessado através de uma URL única que preserva o estado dos filtros, facilitando compartilhamento e demonstrações.

A solução será implementada como uma nova rota no React Router que renderiza as mesmas páginas do dashboard (DashboardReal e DashboardProject) em um layout simplificado, sem a sidebar de navegação completa e com controles mínimos de edição.

## Architecture

### Routing Strategy

O sistema utilizará o React Router DOM existente para adicionar novas rotas de preview:

- `/preview/real` - Preview do DashboardReal
- `/preview/projeto` - Preview do DashboardProject

As rotas de preview aceitarão query parameters para preservar o estado dos filtros:
- `estado` - Filtro de estado
- `cnl` - Filtro de CNL
- `operadora` - Filtro de operadora
- `periodoInicio` - Data de início do período
- `periodoFim` - Data de fim do período

### Layout Architecture

```
┌─────────────────────────────────────────┐
│         PreviewLayout                    │
│  ┌───────────────────────────────────┐  │
│  │   PreviewTopbar                   │  │
│  │   - Indicador de Preview Mode     │  │
│  │   - Navegação Real/Projeto        │  │
│  │   - Botão Copiar URL              │  │
│  │   - Botão Sair                    │  │
│  └───────────────────────────────────┘  │
│  ┌───────────────────────────────────┐  │
│  │   Dashboard Content               │  │
│  │   - GlobalFilters                 │  │
│  │   - KPIs, Charts, Tables          │  │
│  └───────────────────────────────────┘  │
└─────────────────────────────────────────┘
```

A arquitetura reutiliza os componentes existentes de dashboard, mas substitui o `AppLayout` por um novo `PreviewLayout` que não inclui a `Sidebar` completa.

### State Management

O estado será gerenciado através de:

1. **URL State**: Filtros serão persistidos como query parameters na URL
2. **Local Storage**: Dados do dashboard continuam sendo carregados do `data-store.ts`
3. **React State**: Estado local dos componentes para interações de UI

### Component Reuse

Os seguintes componentes serão reutilizados sem modificação:
- `GlobalFilters` - Controles de filtro
- `KPICard` - Cards de KPI
- `CostByCNLChart`, `LinesByMonthChart`, `CostComparisonChart` - Gráficos
- `SummaryTables` - Tabelas de resumo
- `WelcomeScreen` - Tela de boas-vindas quando não há dados

## Components and Interfaces

### PreviewLayout Component

```typescript
interface PreviewLayoutProps {
  children: React.ReactNode;
}

// Componente que renderiza o layout simplificado para preview
// Não inclui a Sidebar, apenas o PreviewTopbar e o conteúdo
```

### PreviewTopbar Component

```typescript
interface PreviewTopbarProps {
  environment: 'real' | 'project';
  onExit: () => void;
  onCopyUrl: () => void;
}

// Componente que renderiza a barra superior do preview com:
// - Badge indicando modo preview
// - Botão para alternar entre Real/Projeto
// - Botão para copiar URL
// - Botão para sair do preview
```

### DashboardPreview Component

```typescript
interface DashboardPreviewProps {
  environment: 'real' | 'project';
}

// Componente wrapper que:
// - Lê filtros da URL (query parameters)
// - Renderiza DashboardReal ou DashboardProject
// - Gerencia sincronização entre filtros e URL
```

### URL Utilities

```typescript
interface PreviewFilters {
  estado?: string;
  cnl?: string;
  operadora?: string;
  periodoInicio?: string;
  periodoFim?: string;
}

// Funções utilitárias para manipulação de URL
function parseFiltersFromUrl(searchParams: URLSearchParams): FilterState;
function buildPreviewUrl(environment: 'real' | 'project', filters: FilterState): string;
function copyToClipboard(text: string): Promise<void>;
```

## Data Models

### FilterState (Existing)

```typescript
interface FilterState {
  estado: string;
  cnl: string;
  operadora: string;
  periodoInicio: string;
  periodoFim: string;
}
```

Este tipo já existe em `src/lib/types.ts` e será reutilizado sem modificações.

### PreviewContext (New)

```typescript
interface PreviewContext {
  isPreviewMode: boolean;
  environment: 'real' | 'project';
  filters: FilterState;
  updateFilters: (filters: FilterState) => void;
}
```

Um contexto React opcional que pode ser usado para compartilhar o estado de preview entre componentes, evitando prop drilling.

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*


### Property Reflection

Após análise do prework, identifiquei as seguintes redundâncias:

1. **Propriedades 1.3, 1.4, 2.3, 4.3, 7.4** - Todas tratam de preservação de filtros na URL. Podem ser consolidadas em uma única propriedade sobre "round-trip de filtros via URL".

2. **Propriedades 2.1 e 3.1** - Ambas testam a ausência de controles de edição no preview mode. Devem ser combinadas.

3. **Propriedades 2.4, 4.4, 8.2, 8.3** - Todas tratam de consistência de dados/renderização entre modo normal e preview. Podem ser consolidadas em propriedades mais abrangentes sobre "equivalência de dados" e "equivalência de cálculos".

4. **Propriedades sobre UI presence** (1.1, 2.2, 3.2, 3.3, 3.5, 4.1, 5.1, 7.1, 8.1, 8.4) - São exemplos específicos que não precisam ser propriedades universais. Serão testados como unit tests.

Após eliminação de redundâncias, as propriedades únicas são:

- **Filter Round-Trip**: Filtros devem ser preservados ao entrar/navegar no preview mode
- **Navigation Preserves Preview State**: Navegar entre páginas mantém o modo preview
- **Data Consistency**: Mesmos dados e filtros produzem mesmos resultados em ambos os modos
- **URL Uniqueness**: Diferentes estados de filtro produzem URLs diferentes
- **Clipboard Copy**: Copiar URL deve capturar o estado atual dos filtros
- **Exit Cleanup**: Sair do preview não persiste o estado de preview

### Property 1: Filter State Round-Trip via URL

*For any* valid FilterState, when entering preview mode with those filters, the generated URL should encode all filter values, and parsing that URL should reconstruct the equivalent FilterState.

**Validates: Requirements 1.3, 1.4, 7.4**

### Property 2: Navigation Preserves Preview State

*For any* preview session with a given FilterState, navigating between DashboardReal and DashboardProject pages should maintain both the preview mode and the filter values.

**Validates: Requirements 2.3, 4.3**

### Property 3: Data Calculation Consistency

*For any* dataset and FilterState, the calculated KPIs (total lines, costs, savings) should be identical whether computed in normal mode or preview mode.

**Validates: Requirements 8.2, 4.4**

### Property 4: Chart Data Transformation Consistency

*For any* dataset and FilterState, the data transformations for charts (monthly data, CNL costs) should produce identical results in both normal and preview modes.

**Validates: Requirements 8.3, 2.4, 4.4**

### Property 5: URL Uniqueness for Different Filter States

*For any* two distinct FilterState objects, the generated preview URLs should be different, ensuring each filter combination has a unique shareable link.

**Validates: Requirements 1.4**

### Property 6: Clipboard Copy Captures Current State

*For any* FilterState active in preview mode, clicking the copy URL button should copy a URL that, when visited, reconstructs that exact FilterState.

**Validates: Requirements 7.2**

### Property 7: Filter Changes Update Data

*For any* initial FilterState and any modification to that state, changing filters in preview mode should result in different displayed data (KPIs, charts) reflecting the new filter criteria.

**Validates: Requirements 4.2**

### Property 8: Exit Does Not Persist Preview State

*For any* preview session, after exiting preview mode and re-entering the application through normal navigation, the application should start in normal mode (not preview mode).

**Validates: Requirements 5.4**

## Error Handling

### URL Parsing Errors

Quando a URL contém query parameters inválidos ou malformados:
- O sistema deve usar valores padrão (filtros vazios) para parâmetros inválidos
- O sistema deve registrar um aviso no console para debugging
- O sistema não deve quebrar ou mostrar tela de erro

### Missing Data

Quando não há dados carregados no data-store:
- O sistema deve renderizar o `WelcomeScreen` component
- O sistema deve permitir navegação entre páginas mesmo sem dados
- Os filtros devem permanecer funcionais (mesmo que não afetem nada)

### Clipboard API Unavailable

Quando a Clipboard API não está disponível (navegadores antigos, contexto inseguro):
- O sistema deve fazer fallback para um método alternativo (criar input temporário)
- O sistema deve mostrar mensagem de erro amigável se o fallback também falhar
- O botão de copiar deve permanecer visível mas pode mostrar estado desabilitado

### Navigation Errors

Quando ocorrem erros durante navegação entre páginas:
- O sistema deve capturar erros de navegação e mostrar mensagem apropriada
- O sistema deve permitir que o usuário tente novamente
- O botão de sair deve sempre funcionar como fallback

## Testing Strategy

### Unit Testing

Os unit tests devem focar em:

1. **Component Rendering**: Verificar que componentes específicos são renderizados corretamente
   - PreviewLayout renderiza sem Sidebar
   - PreviewTopbar renderiza todos os botões esperados
   - Indicador de preview mode está visível
   - WelcomeScreen aparece quando não há dados

2. **URL Utilities**: Testar funções de manipulação de URL
   - `parseFiltersFromUrl` com URLs válidas e inválidas
   - `buildPreviewUrl` com diferentes combinações de filtros
   - Edge cases: filtros vazios, valores especiais, caracteres especiais

3. **Event Handlers**: Verificar que handlers são chamados corretamente
   - Click no botão de copiar chama clipboard API
   - Click no botão de sair executa navegação/close
   - Click no botão de alternar ambiente navega para página correta

4. **Responsive Rendering**: Testar que componentes renderizam em diferentes viewports
   - Desktop (1024px+)
   - Tablet (768px-1023px)
   - Mobile (<768px)

5. **Error Conditions**: Testar comportamento com dados inválidos
   - URL com query params malformados
   - Clipboard API indisponível
   - Data-store vazio

### Property-Based Testing

Os property tests devem usar **fast-check** (biblioteca de PBT para TypeScript/JavaScript) e executar mínimo 100 iterações por teste.

Cada teste deve incluir um comentário referenciando a propriedade do design:

```typescript
// Feature: site-preview, Property 1: Filter State Round-Trip via URL
```

1. **Property 1 - Filter Round-Trip**: 
   - Gerar FilterState aleatórios
   - Construir URL com buildPreviewUrl
   - Parse URL com parseFiltersFromUrl
   - Verificar que FilterState resultante é equivalente ao original

2. **Property 2 - Navigation Preserves State**:
   - Gerar FilterState aleatório
   - Simular navegação entre páginas
   - Verificar que filtros permanecem iguais após navegação

3. **Property 3 - Data Calculation Consistency**:
   - Gerar datasets aleatórios e FilterStates aleatórios
   - Calcular KPIs usando funções de calculations.ts
   - Verificar que resultados são idênticos independente do "modo"
   - (Nota: como as funções são puras, este teste valida que não há dependência de contexto)

4. **Property 4 - Chart Data Consistency**:
   - Gerar datasets aleatórios e FilterStates aleatórios
   - Calcular dados de gráficos (calcMonthlyData, calcCNLCosts)
   - Verificar que resultados são idênticos independente do "modo"

5. **Property 5 - URL Uniqueness**:
   - Gerar pares de FilterStates diferentes
   - Construir URLs para cada um
   - Verificar que URLs são diferentes

6. **Property 6 - Clipboard Captures State**:
   - Gerar FilterState aleatório
   - Simular construção de URL para clipboard
   - Parse URL resultante
   - Verificar que FilterState é preservado

7. **Property 7 - Filter Changes Update Data**:
   - Gerar dataset aleatório e dois FilterStates diferentes
   - Calcular KPIs para cada FilterState
   - Verificar que KPIs são diferentes (assumindo que filtros realmente filtram dados)

8. **Property 8 - Exit Cleanup**:
   - Simular entrada e saída do preview mode
   - Verificar que nenhum estado de preview persiste em localStorage ou URL

### Integration Testing

Testes de integração com Playwright devem cobrir:

1. **End-to-End Preview Flow**:
   - Carregar dashboard com dados
   - Aplicar filtros
   - Entrar em preview mode
   - Verificar que nova aba/janela abre
   - Verificar que filtros estão preservados
   - Navegar entre páginas
   - Copiar URL
   - Sair do preview

2. **URL Sharing**:
   - Gerar URL de preview com filtros
   - Abrir URL em nova sessão/navegador
   - Verificar que filtros são aplicados corretamente

3. **Responsive Behavior**:
   - Testar preview em diferentes tamanhos de viewport
   - Verificar que layout se adapta corretamente

### Test Configuration

```typescript
// vitest.config.ts - adicionar configuração para fast-check
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // ... configuração existente
    globals: true,
    environment: 'jsdom',
  },
});
```

```typescript
// Exemplo de property test com fast-check
import fc from 'fast-check';
import { describe, it, expect } from 'vitest';
import { buildPreviewUrl, parseFiltersFromUrl } from './preview-utils';

describe('Preview URL Properties', () => {
  // Feature: site-preview, Property 1: Filter State Round-Trip via URL
  it('should preserve filter state through URL round-trip', () => {
    fc.assert(
      fc.property(
        fc.record({
          estado: fc.option(fc.string(), { nil: '' }),
          cnl: fc.option(fc.string(), { nil: '' }),
          operadora: fc.option(fc.string(), { nil: '' }),
          periodoInicio: fc.option(fc.string(), { nil: '' }),
          periodoFim: fc.option(fc.string(), { nil: '' }),
        }),
        (filters) => {
          const url = buildPreviewUrl('real', filters);
          const parsed = parseFiltersFromUrl(new URL(url).searchParams);
          expect(parsed).toEqual(filters);
        }
      ),
      { numRuns: 100 }
    );
  });
});
```

### Coverage Goals

- Unit tests: 80%+ code coverage
- Property tests: 100% das propriedades de corretude implementadas
- Integration tests: Cobertura dos fluxos principais de usuário
