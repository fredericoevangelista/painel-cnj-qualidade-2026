# Design System: Prêmio CNJ de Qualidade 2026 (TJRR)

Este documento descreve as decisões de design, padrões visuais, tipografia, paleta de cores, componentes e diretrizes de experiência do usuário (UX) adotadas no desenvolvimento do **Painel de Acompanhamento do Prêmio CNJ de Qualidade 2026**.

---

## 1. Princípios Visuais

O design do painel é baseado no conceito de **Clareza de Dados e Confiança**. Por se tratar de uma plataforma de tomada de decisão estratégica para a administração pública, o design evita enfeites desnecessários, focando em layouts limpos, contraste refinado e organização visual intuitiva.

- **Arquitetura de Informação Clara:** Hierarquia de cabeçalhos e seções bem delineadas que conduzem o olhar do usuário pelas métricas principais antes de se aprofundar em dados tabulares.
- **Micro-interações Responsivas:** Feedback tátil e visual imediato em ações de clique, mudança de abas e sliders de simulação.
- **Acessibilidade:** Alto contraste para legibilidade, fontes de escala adequada e identificação visual por cores (verde para metas atingidas, azul para progresso, cinza para não iniciado).

---

## 2. Paleta de Cores (Color Palette)

Adotamos um esquema de cores limpo e sóbrio com base em tons de cinza ardósia (Slate), azul corporativo (Indigo) e acentos de verde esmeralda (Emerald) para transmitir solidez e transparência institucional.

### 2.1 Cores Base e Neutras
- **Fundo da Aplicação:** `bg-slate-50` (`#F8FAFC`) — Uma tela de fundo off-white extremamente suave, confortável para leitura prolongada.
- **Cartões e Painéis:** `bg-white` (`#FFFFFF`) — Superfícies brancas puras que se elevam sutilmente sobre o fundo cinza, usando bordas finas ao invés de sombras carregadas.
- **Textos Principais:** `text-slate-900` (`#0F172A`) — Contraste altíssimo para títulos e textos importantes.
- **Textos Secundários:** `text-slate-500` (`#64748B`) — Utilizado para legendas, rótulos de dados e textos explicativos secundários.

### 2.2 Cores de Marca e Destaques
- **Destaque Primário (Tribunal TJRR):** `indigo-600` (`#4F46E5`) e `indigo-700` (`#4338CA`) — Cores institucionais utilizadas em botões principais, abas selecionadas e no destaque especial do TJRR no ranking nacional.
- **Sincronização e Sucesso:** `emerald-600` (`#059669`) e `emerald-500` (`#10B981`) — Representa status concluído nos eixos de ação e indica que a sincronização da planilha externa do Google Drive foi realizada com sucesso.
- **Aviso e Atenção:** `amber-500` (`#F59E0B`) — Utilizado para estados em andamento e alertas sobre simulações ativas.

---

## 3. Tipografia (Typography)

A tipografia foi estruturada usando fontes geométricas modernas importadas diretamente da Google Fonts:

- **Fonte Sans-Serif Principal:** **Inter** (`font-sans`) — Utilizada em todo o corpo de texto, tabelas, dados secundários e layouts flexíveis pela sua alta legibilidade e excelente renderização em telas de baixa ou alta resolução.
- **Fonte de Exibição (Display):** **Space Grotesk** ou **Outfit** — Utilizada em títulos de cabeçalhos e números grandes de estatísticas para dar uma identidade moderna e tecnológica à plataforma.
- **Fonte Monoespaçada:** **JetBrains Mono** (`font-mono`) — Utilizada exclusivamente para códigos de requisitos (ex: `G1`, `P3`, `T10`), métricas matemáticas e indicadores de status técnicos.

```css
/* Escala de Tipos Aplicada */
h1 { font-family: 'Space Grotesk', sans-serif; font-weight: 700; tracking: tight; }
body { font-family: 'Inter', sans-serif; font-weight: 400; }
.code-tag { font-family: 'JetBrains Mono', monospace; font-weight: 600; }
```

---

## 4. Componentes e Controles Visuais

### 4.1 Cabeçalhos e Indicadores de Estado
Os cartões de topo da página e do cabeçalho foram projetados com "bordas secas" (`border border-slate-200`) e cantos perfeitamente definidos para expressar precisão matemática e rigor técnico.
- **Tag de Sincronização:** Um pequeno badge no cabeçalho com indicador de pulso luminoso verde (`animate-pulse`) informa se a planilha do Google Drive está fornecendo dados dinâmicos reativos de forma transparente.

### 4.2 Abas de Navegação (Tabs)
As abas de navegação possuem transições animadas por baixo do texto, sinalizando ao usuário a seção ativa do painel de controle. O contraste entre abas inativas (`text-slate-500 hover:text-slate-800`) e a aba ativa (`text-indigo-600 font-bold border-b-2 border-indigo-600`) mantém a legibilidade sempre em primeiro plano.

### 4.3 Barras de Progresso e Indicadores Lineares
Todas as porcentagens e alcances de metas do CNJ são representados por barras de progresso horizontais customizadas:
- **Pista da Barra:** `bg-slate-100` para neutralidade.
- **Preenchimento:** `bg-indigo-600` ou `bg-emerald-500` com animações suaves de redimensionamento de largura (`transition-all duration-500 ease-out`).

### 4.4 Tabelas de Dados
As tabelas foram configuradas de modo desktop-first, mas com empilhamento flexível para mobile:
- **Espaçamento:** Padding equilibrado de forma que as linhas respirem sem desperdiçar espaço vertical em monitores widescreen.
- **Zebra Stripe:** Fundo alternado sutil (`even:bg-slate-50/50`) para que o olho do usuário siga as linhas com facilidade.

---

## 5. Diretrizes de Animação (Motion Design)

A aplicação utiliza a biblioteca `motion/react` para injetar movimento proposital, ajudando a guiar a atenção e a sinalizar mudanças de estado:

- **Efeito de Fade-In e Slide-Up:** Utilizado na renderização de novos componentes de aba para suavizar as transições de tela.
- **Animações de Entrada:** Cards de estatísticas e o ranking de tribunais entram na tela com pequenos atrasos (stagger effects) para enriquecer a percepção de polimento e fluidez da interface.
- **Giro de Carregamento (Loading Spin):** Aplicado ao botão de atualização para dar feedback em tempo real sobre a requisição HTTP em andamento.
