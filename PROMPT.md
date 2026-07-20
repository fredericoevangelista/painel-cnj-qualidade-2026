# Projeto: Painel de Acompanhamento - Prêmio CNJ de Qualidade 2026 (TJRR)

Este documento detalha as especificações funcionais, técnicas, de integração e regras de negócio que compõem o sistema **Painel de Acompanhamento do Prêmio CNJ de Qualidade 2026**, com foco analítico no **Tribunal de Justiça de Roraima (TJRR)**.

---

## 1. Visão Geral do Sistema

O objetivo principal desta aplicação é monitorar o desempenho dos Tribunais de Justiça estaduais no **Prêmio CNJ de Qualidade 2026** de forma dinâmica, transparente e estratégica. A ferramenta serve como um centro de inteligência para o **TJRR** planejar suas ações, simular metas e monitorar em tempo real sua posição competitiva frente aos demais tribunais do país.

O painel consolida requisitos técnicos divididos em quatro grandes eixos de avaliação definidos pelo Conselho Nacional de Justiça (CNJ):
1. **Governança**
2. **Produtividade**
3. **Transparência**
4. **Tecnologia**

---

## 2. Arquitetura do Sistema

O projeto é estruturado como uma aplicação Full-Stack unificada executada sob uma infraestrutura de contêiner segura:

### 2.1 Backend (Node.js + Express + TypeScript)
- **Servidor de Proxy (`server.ts`):** Criado para contornar restrições de CORS e políticas de segurança de navegadores (iframes). Ele atua como um intermediário seguro entre a aplicação cliente e as APIs do Google Drive/Sheets.
- **Endpoint `/api/drive-data`:**
  - Realiza requisições HTTPS para exportar a planilha do Google Sheets fornecida pelo usuário no formato CSV (`https://docs.google.com/spreadsheets/d/1oKVW_vmA7nKJN6OsY3MQsovk5M4tckpo/export?format=csv`).
  - Implementa suporte a redirecionamentos automáticos HTTP (códigos `301`, `302`, `307`, `308`).
  - Adiciona cabeçalhos HTTP estritos para desabilitar cache no navegador (`Cache-Control: no-cache, no-store, must-revalidate`, `Pragma: no-cache` e `Expires: 0`). Isso força a entrega imediata de dados atualizados sempre que houver modificações na planilha original.

### 2.2 Frontend (React 18 + Vite + TypeScript)
- **Framework:** React com componentes funcionais e hooks nativos para gerenciamento de estado reativo.
- **Compilação:** Vite configurado para empacotar os arquivos estáticos na pasta `/dist`.
- **Estilização:** Tailwind CSS para design responsivo e fluido de alta performance.
- **Animações:** Biblioteca `motion/react` para transições suaves de tela, feedbacks visuais e animações de entrada.
- **Ícones:** Pacote `lucide-react` para toda a representação gráfica de ações e status.

---

## 3. Funcionalidades Detalhadas

### 3.1 Sincronização Dinâmica com Google Sheets
A aplicação se conecta diretamente à planilha ativa do usuário. Qualquer alteração de dados feita na planilha é refletida na plataforma através de dois mecanismos sincronizados:
1. **Atualização em Tempo Real (Polling Activo):** O frontend executa uma chamada em segundo plano para o endpoint `/api/drive-data` a cada 10 segundos, atualizando os dados de pontuação e ranking de forma transparente, sem necessidade de atualizar a página inteira.
2. **Botão de Sincronização Manual:** Localizado no cabeçalho, permite que o usuário force manualmente uma nova busca dos dados da planilha de forma instantânea, fornecendo feedback visual com animação giratória no ícone de carregamento e mensagens de estado ("Sincronizando...", "Drive Sincronizado").
3. **Mecanismo de Fallback Estático:** Caso o servidor proxy ou as chamadas à rede falhem, a aplicação recupera os dados de backup armazenados em `src/data/driveDataFallback.ts` para garantir que o painel continue utilizável sob qualquer circunstância.

### 3.2 Painel de Ranking Nacional (Ecrã Principal)
- Apresenta uma tabela interativa ordenando os 27 Tribunais de Justiça estaduais com base em sua pontuação total acumulada.
- **Filtros por Porte:** Permite segmentar os tribunais por porte (Pequeno, Médio, Grande), facilitando a análise competitiva direta com tribunais de complexidade similar.
- **Busca Rápida:** Campo de busca textual por nome do tribunal no cabeçalho.
- **Destaque Visual:** O tribunal selecionado (padrão TJRR) recebe um estilo visual contrastante para fácil localização no ranking geral.

### 3.3 Plano de Ação Interativo (Plano de Trabalho)
- Exibe todos os requisitos do CNJ detalhadamente.
- Permite que o usuário atribua responsáveis diretos para cada item.
- Permite monitorar o status de execução (Concluído, Em Andamento, Não Iniciado) e a pontuação atual alcançada frente ao limite de pontos de cada indicador.
- Salva o progresso e as alterações do plano de ação diretamente no `localStorage` do navegador para persistência duradoura.

### 3.4 Simulador de Pontuação Estratégica
- Módulo avançado que permite simular em tempo real as notas de cada requisito.
- O usuário pode arrastar controles deslizantes (sliders) para projetar aumentos na pontuação do TJRR.
- O simulador calcula instantaneamente o impacto dessa nova pontuação projetada na classificação geral do ranking, indicando quantas posições o tribunal ganharia e qual seria sua nova nota total consolidada.

### 3.5 Visões Especializadas por Eixo Temático
Telas dedicadas para acompanhar o cumprimento dos requisitos em cada categoria avaliativa do prêmio:
- **Governança:** Foco em priorização do primeiro grau, sustentabilidade, saúde e comissões.
- **Produtividade:** Acompanhamento de metas nacionais, julgados, processos antigos e conciliação.
- **Transparência:** Cumprimento da Lei de Acesso à Informação e portais de dados.
- **Tecnologia:** Análise de índices como iGovTic, maturidade tecnológica, segurança e sistemas de processo eletrônico unificado.

---

## 4. Estrutura de Arquivos do Projeto

- `/server.ts` - Entrypoint do backend em Express que serve as APIs de proxy e entrega o frontend.
- `/package.json` - Declaração de dependências do Node.js e scripts de automação.
- `/src/App.tsx` - Componente principal que centraliza o estado geral da aplicação (requisitos, ranking, estados de sincronização, abas).
- `/src/types.ts` - Definições de tipos estritos de TypeScript para tribunais, requisitos, eixos e filtros.
- `/src/utils/driveParser.ts` - Analisador sintático (parser) de arquivos CSV focando em delimitação flexível (`,` ou `;`) e extração de pontuações de múltiplos tribunais.
- `/src/data/driveDataFallback.ts` - Dataset estático gerado para contingência do sistema.
- `/src/data/requirementsData.ts` - Banco de dados básico com o descritivo técnico de todos os requisitos de avaliação.
- `/src/data/tribunals.ts` - Definição inicial e estimadores estatísticos dos 27 tribunais estaduais brasileiros.
- `/src/components/Header.tsx` - Cabeçalho responsivo com seletor de tribunais, filtros de porte, caixa de busca e controles do status da planilha.
- `/src/components/PlanoDeAcaoTJRR.tsx` - Componente para o planejamento tático do tribunal.
- `/src/components/SimuladorPontuacao.tsx` - Módulo de projeção estatística e simulação.

---

## 5. Regras de Negócio Importantes

1. **Escalonamento Estatístico:** A pontuação máxima avaliada nos eixos e na planilha consolida o teto de 2400 pontos. Os tribunais têm suas pontuações escalonadas proporcionalmente para refletir o cenário real do Prêmio CNJ de Qualidade 2026.
2. **Critério de Maturidade em TI:** Tribunais que atingem notas superiores a 2100 pontos totais no sistema de simulação ou importação são classificados automaticamente na faixa de "Excelência" no iGovTic.
3. **Preservação de Dados de Simulação:** O sistema distingue pontuações oficiais (vindas do Google Drive) de pontuações simuladas locais, permitindo restaurar os valores originais a qualquer momento com um clique em "Resetar".
