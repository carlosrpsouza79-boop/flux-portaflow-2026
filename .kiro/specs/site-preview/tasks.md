# Plano de Implementação: Site Preview

## Visão Geral

Implementar um sistema de preview que permite visualizar o dashboard em modo apresentação, com interface simplificada e capacidade de compartilhamento via URL. A solução reutiliza componentes existentes do dashboard (DashboardReal, DashboardProject) em um novo layout sem sidebar, preservando filtros através de query parameters na URL.

## Tarefas

- [x] 1. Criar utilitários de manipulação de URL e filtros
  - Implementar funções para converter FilterState em query parameters
  - Implementar funções para parsear query parameters em FilterState
  - Implementar função para construir URLs de preview com filtros
  - Implementar função para copiar texto para clipboard com fallback
  - _Requisitos: 1.3, 1.4, 7.2, 7.4_

- [x] 1.1 Escrever testes de propriedade para utilitários de URL
  - **Property 1: Filter State Round-Trip via URL**
  - **Property 5: URL Uniqueness for Different Filter States**
  - **Valida: Requisitos 1.3, 1.4, 7.4_

- [x] 2. Criar componente PreviewTopbar
  - Implementar barra superior com badge de modo preview
  - Adicionar botões de navegação entre Real/Projeto
  - Adicionar botão para copiar URL com feedback visual
  - Adicionar botão para sair do preview
  - Aplicar estilos responsivos usando Tailwind CSS
  - _Requisitos: 2.2, 3.1, 3.2, 3.5, 5.1, 7.1_

- [x] 2.1 Escrever testes unitários para PreviewTopbar
  - Testar renderização de todos os botões
  - Testar handlers de eventos (copiar, sair, navegar)
  - Testar indicador visual de modo preview
  - _Requisitos: 3.5, 5.1, 7.1_

- [x] 3. Criar componente PreviewLayout
  - Implementar layout simplificado sem Sidebar
  - Renderizar PreviewTopbar no topo
  - Renderizar children (conteúdo do dashboard) abaixo
  - Aplicar estilos consistentes com o tema da aplicação
  - _Requisitos: 3.1, 3.2, 3.4_

- [x] 3.1 Escrever testes unitários para PreviewLayout
  - Verificar que Sidebar não é renderizada
  - Verificar que PreviewTopbar está presente
  - Verificar que children são renderizados corretamente
  - _Requisitos: 3.1, 3.2_

- [x] 4. Criar componente DashboardPreview
  - Implementar wrapper que lê filtros da URL
  - Sincronizar filtros da URL com estado local
  - Renderizar DashboardReal ou DashboardProject baseado no environment
  - Atualizar URL quando filtros mudarem
  - Implementar tratamento de erros para query parameters inválidos
  - _Requisitos: 1.3, 2.1, 2.3, 4.1, 4.2, 4.3_

- [x] 4.1 Escrever testes de propriedade para DashboardPreview
  - **Property 2: Navigation Preserves Preview State**
  - **Property 6: Clipboard Copy Captures Current State**
  - **Property 7: Filter Changes Update Data**
  - **Valida: Requisitos 2.3, 4.2, 4.3, 7.2_

- [x] 5. Checkpoint - Verificar componentes base
  - Garantir que todos os testes passam, perguntar ao usuário se há dúvidas.

- [x] 6. Adicionar rotas de preview no App.tsx
  - Adicionar rota `/preview/real` para DashboardReal em modo preview
  - Adicionar rota `/preview/projeto` para DashboardProject em modo preview
  - Configurar rotas para usar PreviewLayout
  - _Requisitos: 1.2, 2.3_

- [x] 6.1 Escrever testes unitários para rotas de preview
  - Verificar que rotas renderizam componentes corretos
  - Verificar que PreviewLayout é usado nas rotas de preview
  - _Requisitos: 1.2_

- [x] 7. Adicionar botão de entrada no modo preview nas páginas principais
  - Adicionar botão/menu option em DashboardReal para entrar em preview
  - Adicionar botão/menu option em DashboardProject para entrar em preview
  - Implementar navegação que preserva filtros atuais
  - Abrir preview em nova aba/janela
  - _Requisitos: 1.1, 1.3_

- [x] 7.1 Escrever testes unitários para botão de preview
  - Verificar que botão está presente nas páginas principais
  - Verificar que click abre nova aba com URL correta
  - Verificar que filtros atuais são preservados na URL
  - _Requisitos: 1.1, 1.3_

- [x] 8. Implementar lógica de saída do preview
  - Implementar handler para botão de sair
  - Fechar aba/janela se preview foi aberto em nova aba
  - Navegar de volta se preview foi aberto na mesma aba
  - Garantir que estado de preview não persiste após saída
  - _Requisitos: 5.1, 5.2, 5.3, 5.4_

- [x] 8.1 Escrever teste de propriedade para saída do preview
  - **Property 8: Exit Does Not Persist Preview State**
  - **Valida: Requisitos 5.4_

- [x] 9. Implementar funcionalidade de copiar URL
  - Implementar handler para botão de copiar URL
  - Capturar estado atual dos filtros
  - Construir URL completa com query parameters
  - Copiar para clipboard usando Clipboard API
  - Mostrar toast de confirmação
  - Implementar fallback para navegadores sem Clipboard API
  - _Requisitos: 7.1, 7.2, 7.3, 7.4_

- [x] 9.1 Escrever testes unitários para copiar URL
  - Testar que URL inclui todos os filtros atuais
  - Testar que toast de confirmação é exibido
  - Testar fallback quando Clipboard API não disponível
  - _Requisitos: 7.2, 7.3_

- [x] 10. Garantir consistência de dados entre modos
  - Verificar que data-store é compartilhado entre modo normal e preview
  - Verificar que cálculos de KPI são idênticos em ambos os modos
  - Verificar que transformações de dados para gráficos são consistentes
  - Implementar renderização de WelcomeScreen quando não há dados
  - _Requisitos: 8.1, 8.2, 8.3, 8.4_

- [x] 10.1 Escrever testes de propriedade para consistência de dados
  - **Property 3: Data Calculation Consistency**
  - **Property 4: Chart Data Transformation Consistency**
  - **Valida: Requisitos 8.2, 8.3, 4.4_

- [x] 11. Checkpoint - Verificar funcionalidade completa
  - Garantir que todos os testes passam, perguntar ao usuário se há dúvidas.

- [x] 12. Implementar responsividade do preview
  - Verificar que PreviewLayout é responsivo em desktop (1024px+)
  - Verificar que PreviewLayout é responsivo em tablet (768px-1023px)
  - Verificar que PreviewLayout é responsivo em mobile (<768px)
  - Ajustar PreviewTopbar para diferentes tamanhos de tela
  - _Requisitos: 6.1, 6.2, 6.3, 6.4_

- [x] 12.1 Escrever testes unitários para responsividade
  - Testar renderização em viewport desktop
  - Testar renderização em viewport tablet
  - Testar renderização em viewport mobile
  - _Requisitos: 6.1, 6.2, 6.3_

- [x] 13. Implementar tratamento de erros
  - Adicionar tratamento para query parameters inválidos
  - Adicionar fallback para valores padrão quando URL malformada
  - Adicionar mensagem de erro amigável quando clipboard falha
  - Adicionar tratamento de erros de navegação
  - Registrar avisos no console para debugging
  - _Requisitos: Todos (tratamento de erros)_

- [x] 13.1 Escrever testes unitários para tratamento de erros
  - Testar comportamento com query params inválidos
  - Testar comportamento quando data-store está vazio
  - Testar fallback quando Clipboard API indisponível
  - Testar recuperação de erros de navegação
  - _Requisitos: 8.1, 8.4_

- [x] 14. Checkpoint final - Integração completa
  - Garantir que todos os testes passam, perguntar ao usuário se há dúvidas.

- [x] 15. Escrever testes de integração E2E com Playwright
  - Testar fluxo completo: entrar em preview, aplicar filtros, navegar, copiar URL, sair
  - Testar compartilhamento de URL: abrir URL em nova sessão e verificar filtros
  - Testar comportamento responsivo em diferentes viewports
  - _Requisitos: Todos (validação E2E)_

## Notas

- Tarefas marcadas com `*` são opcionais e podem ser puladas para MVP mais rápido
- Cada tarefa referencia requisitos específicos para rastreabilidade
- Checkpoints garantem validação incremental
- Testes de propriedade validam propriedades universais de corretude
- Testes unitários validam exemplos específicos e casos extremos
- A implementação reutiliza componentes existentes (GlobalFilters, KPICard, Charts, Tables)
- O sistema usa React Router DOM para rotas e query parameters para estado
- A linguagem de implementação é TypeScript com React
