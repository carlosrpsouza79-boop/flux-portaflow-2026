# Requirements Document

## Introduction

Este documento define os requisitos para a funcionalidade de Preview do Site, que permite aos usuários visualizar uma prévia do dashboard em diferentes estados e configurações antes de compartilhar ou apresentar os dados. A funcionalidade oferece uma visualização isolada e otimizada das páginas do dashboard, facilitando demonstrações e validações visuais.

## Glossary

- **Preview_System**: O sistema responsável por gerar e exibir visualizações isoladas das páginas do dashboard
- **Dashboard_Page**: Qualquer uma das páginas principais do aplicativo (DashboardReal, DashboardProject, UploadPage, SettingsPage)
- **Preview_Mode**: Estado de visualização onde a interface é otimizada para apresentação, removendo elementos de edição
- **Preview_URL**: URL única gerada para acessar uma visualização específica do dashboard
- **User**: Usuário do sistema que deseja visualizar ou compartilhar o dashboard
- **Navigation_Controls**: Controles de navegação entre diferentes páginas no modo preview
- **Filter_State**: Estado atual dos filtros aplicados aos dados do dashboard

## Requirements

### Requirement 1: Acesso ao Modo Preview

**User Story:** Como usuário, eu quero acessar um modo de preview do dashboard, para que eu possa visualizar como os dados serão apresentados antes de compartilhar

#### Acceptance Criteria

1. THE Preview_System SHALL provide a button or menu option to enter Preview_Mode from any Dashboard_Page
2. WHEN the user activates preview mode, THE Preview_System SHALL open the preview in a new browser tab or window
3. THE Preview_System SHALL preserve the current Filter_State when entering Preview_Mode
4. THE Preview_System SHALL generate a unique Preview_URL for each preview session

### Requirement 2: Visualização de Páginas no Preview

**User Story:** Como usuário, eu quero navegar entre diferentes páginas no modo preview, para que eu possa visualizar todo o conteúdo do dashboard

#### Acceptance Criteria

1. WHILE in Preview_Mode, THE Preview_System SHALL display all Dashboard_Page content without modification controls
2. THE Preview_System SHALL provide Navigation_Controls to switch between DashboardReal and DashboardProject pages
3. WHEN the user navigates to a different page, THE Preview_System SHALL maintain the Preview_Mode state
4. THE Preview_System SHALL render all charts, KPIs, and tables with the same visual fidelity as the main application

### Requirement 3: Interface Otimizada para Apresentação

**User Story:** Como usuário, eu quero uma interface limpa no modo preview, para que eu possa focar nos dados durante apresentações

#### Acceptance Criteria

1. WHILE in Preview_Mode, THE Preview_System SHALL hide or minimize editing controls (upload buttons, settings links)
2. WHILE in Preview_Mode, THE Preview_System SHALL display a simplified navigation bar
3. THE Preview_System SHALL maintain all data visualization components (charts, tables, KPIs)
4. THE Preview_System SHALL preserve the current theme and styling of the application
5. WHILE in Preview_Mode, THE Preview_System SHALL display a visual indicator that the user is in preview mode

### Requirement 4: Controle de Filtros no Preview

**User Story:** Como usuário, eu quero poder ajustar filtros no modo preview, para que eu possa demonstrar diferentes cenários de dados

#### Acceptance Criteria

1. WHILE in Preview_Mode, THE Preview_System SHALL display the GlobalFilters component
2. WHEN the user changes filter values, THE Preview_System SHALL update the displayed data accordingly
3. THE Preview_System SHALL maintain filter selections when navigating between pages in Preview_Mode
4. THE Preview_System SHALL apply the same filtering logic as the main application

### Requirement 5: Saída do Modo Preview

**User Story:** Como usuário, eu quero sair do modo preview facilmente, para que eu possa retornar à edição normal do dashboard

#### Acceptance Criteria

1. WHILE in Preview_Mode, THE Preview_System SHALL provide a clearly visible exit button
2. WHEN the user clicks the exit button, THE Preview_System SHALL close the preview window or tab
3. IF the preview was opened in the same tab, THEN THE Preview_System SHALL navigate back to the original Dashboard_Page
4. THE Preview_System SHALL not persist Preview_Mode state after the user exits

### Requirement 6: Responsividade do Preview

**User Story:** Como usuário, eu quero que o preview funcione em diferentes tamanhos de tela, para que eu possa apresentar em diversos dispositivos

#### Acceptance Criteria

1. THE Preview_System SHALL render responsively on desktop screens (1024px and above)
2. THE Preview_System SHALL render responsively on tablet screens (768px to 1023px)
3. THE Preview_System SHALL render responsively on mobile screens (below 768px)
4. WHILE in Preview_Mode, THE Preview_System SHALL maintain the same responsive behavior as the main application

### Requirement 7: Compartilhamento de Preview

**User Story:** Como usuário, eu quero compartilhar o link do preview, para que outras pessoas possam visualizar o dashboard sem acesso de edição

#### Acceptance Criteria

1. WHILE in Preview_Mode, THE Preview_System SHALL provide a button to copy the Preview_URL to clipboard
2. WHEN the copy button is clicked, THE Preview_System SHALL copy the current Preview_URL
3. WHEN the copy button is clicked, THE Preview_System SHALL display a confirmation message
4. THE Preview_System SHALL generate Preview_URLs that include current filter parameters as query strings

### Requirement 8: Preservação de Dados no Preview

**User Story:** Como usuário, eu quero que o preview mostre os mesmos dados do dashboard principal, para que a visualização seja precisa

#### Acceptance Criteria

1. THE Preview_System SHALL load data from the same data-store as the main application
2. THE Preview_System SHALL display the same calculated KPIs as the main Dashboard_Page
3. THE Preview_System SHALL render charts with the same data transformations as the main application
4. WHEN data is not available, THE Preview_System SHALL display the WelcomeScreen component

