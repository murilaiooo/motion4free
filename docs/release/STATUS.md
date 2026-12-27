# Estado do Motion4Free

**27/12/2026 · Candidata 0.49.0 · Sem publicação**

Corrige o relatório de teste da 0.48.0 feito no site público (dois vídeos de teste, conversa de 79 s e vídeo longo de 11 min). Na nuvem (Linux, Chromium 1243): TypeScript, 2.070 testes unitários e build de produção com auditoria de licenças passaram; 115 cenários de navegador passaram, um opcional ficou de fora, e `studio.spec.ts` › “vídeo longo abre no editor” falhou igual na main sem as mudanças (o ambiente bloqueia cdn.jsdelivr.net). O novo `e2e/v049-test-report.spec.ts` reproduz o M4F-405: falha sem a correção e passa com ela.

Não verificado aqui: modelos reais (huggingface.co bloqueado), o detector de rostos com pessoas reais, o tamanho do arquivo menor e a qualidade das sugestões com fala humana. Sem detecção automática de legenda já gravada no vídeo e sem dicionário de correção para a transcrição Rápida nesta versão.

**27/12/2026 · 0.48.0 publicada · Código f056462 · Main 7910f4d**

O responsável mesclou o PR #198 em 27/12/2026 (merge 19acbff) e a main foi publicada no Cloudflare Workers com o commit 7910f4d, que não altera código. O site respondeu HTTP 200 e o rodapé mostra `Motion4Free v0.48.0 · 7910f4d`. Uma primeira execução do smoke de produção falhou porque `EXPECTED_PUBLIC_COMMIT` recebeu 19acbff; o valor correto é o commit da main publicada (7910f4d). Na nuvem, o Linux repetiu TypeScript, 2.058 testes unitários, build de produção, auditoria de licenças e inspeção dos arquivos, todos aprovados.

Continua pendente o aceite humano descrito em [Limites do aceite](../reviews/2026-12-27-qualidade-entrega.md#limites-do-aceite): uma conversa contínua com rostos em movimento, ruído e variação de volume. A publicação aconteceu antes desse teste; defeitos encontrados nele entram como correção em versão nova.

## Smoke de produção

Execute `PRODUCTION_SMOKE=1 EXPECTED_PUBLIC_COMMIT=<commit da main publicada> npm run e2e -- qa-production.spec.ts`. Use `git rev-parse origin/main`, inclusive quando o último commit for só de publicação.

## Candidatas de 27/12/2026

**27/12/2026 · Candidata 0.48.0 · Código f056462**

O [relatório de qualidade](../reviews/2026-12-27-qualidade-entrega.md) registra 2.058 testes unitários, 158 cenários no Brave antes do ajuste de rede, 22 repetidos após o ajuste, três testes de modelos reais no Chromium e a inspeção dos MP4. A revisão de legendas inclui busca, correção em lote e um atalho no rascunho. Antes do merge, conferir fala contínua, sincronização labial e rostos em movimento. A publicação depende de aprovação explícita.

**27/12/2026 · Candidata 0.47.3 · Código 02f99f5 · Sem publicação**

O [relatório de qualidade](../reviews/2026-12-27-qualidade-entrega.md) reúne os testes com voz humana, traduções, clipes longos e 20 MP4 do Brave. Passaram 2.049 testes unitários e 157 de navegador. A bateria do Windows ignorou cinco cenários opcionais. O aceite ainda depende de material com rostos e conversa contínua.

## Versões anteriores

**26/12/2026 · Candidata 0.47.0 · Inclui 0.46.0 · Sem publicação**

O Assistente de edição controla os pedidos de texto e a escolha de clipes. Fala e legendas controla a transcrição. As autorizações continuam independentes.

- TypeScript, 2.045 testes unitários, build de produção, auditoria de licenças e verificação de arquivos passaram no Linux.
- Chromium 158 passou em 36 cenários antes dos últimos ajustes de texto. Depois, 13 cenários passaram no build de produção, incluindo o novo teste em inglês. A verificação incluiu troca de chave, escolha por tarefa, revogação de permissão, erros de API, legendas e exportação de MP4. Provedores simulados, sem chaves reais. Verificamos as seis seções em 375 e 1.280 pixels de largura.
- Para reproduzir a bateria com a nova verificação em inglês, execute npm run fixture e npm run e2e -- preferences.spec.ts configuracoes.spec.ts ai-routing-simple.spec.ts issue126-model-picker.spec.ts issue163-openrouter.spec.ts issue73-consent.spec.ts issue170-perf.spec.ts byok-identity.spec.ts v034.spec.ts v031-final.spec.ts legenda-precisa.spec.ts pedido-ia.spec.ts.
- Para o aceite no Brave, abra um projeto, mude o idioma da fala e confirme que o assistente não mudou. Com uma chave própria, teste um modelo, aplique só a clipes, confira o destino em Privacidade e revogue o acesso. Confirme que o app não faz outro envio. Testes com serviços reais podem consumir cota.
- O aceite com vídeos reais descrito abaixo continua pendente. Esta revisão não altera os algoritmos de transcrição ou de seleção dos cortes.

## Histórico

**26/12/2026 · Candidata 0.46.0 · Base 7349c40 · Sem publicação**

O editor mantém a sessão aberta quando a gravação falha. A biblioteca permite procurar por nome ou arquivo. O retorno ao criador de clipes independe da aba de ajuda selecionada na página inicial.

- TypeScript, build de produção, auditoria de licenças, verificação dos arquivos e 2.045 testes unitários passaram no Linux.
- No Chromium 158, o teste de armazenamento recusou a escrita de project.json, cancelou a saída, restabeleceu a escrita e verificou a legenda após reabrir o projeto. O teste longo usou vídeo sintético de 122 s e transcrição simulada.
- FFprobe identificou H.264 a 1080 × 1920 e AAC nos dois MP4 de teste. O primeiro tem 3,10 s de vídeo e 3,136 s de áudio. Após restaurar um corte, os tempos são 4,433 s e 4,48 s. Os dois arquivos foram decodificados com FFmpeg sem erros.
- Para repetir, execute npm ci, npm test, npm run build, npm run fixture e npm run e2e -- studio.spec.ts visual.spec.ts editor.spec.ts project-recovery.spec.ts projects-navigation.spec.ts issue4-project-backup.spec.ts primeiro-mp4.spec.ts v034.spec.ts. Use CHROMIUM_PATH para indicar o navegador local.
- Aceite pendente no Brave para Windows com fala real. Edite uma legenda, volte a Meus projetos, pesquise o arquivo, reabra e baixe o MP4. Confira o som e as legendas no início e no final. Em um vídeo longo, abra um trecho no editor e volte à lista de sugestões. Confirme o sentido dos cortes antes da publicação. A suíte com transcrição simulada não avalia a qualidade da fala nem o sincronismo percebido.

**03/11/2026 — #172, candidata v0.45.4.** Nova tradução local registra a revisão de origem e distingue correções manuais. O teste russo → português usa pesos reais e duas frases sintéticas. Teste no Brave: traduza, corrija uma legenda, baixe o SRT, reabra o projeto e alterne para a faixa original.

**03/11/2026 — #171, candidata v0.45.3.** O parser remoto preserva tempos curtos e recusa fala sem tempos válidos (M4F-311). No Brave/Windows, o Whisper base/WASM transcreveu as dez palavras de uma frase sintética em inglês, com tempos positivos em auto e inglês explícito. Faltam amostras humanas multilíngues e avaliação de deriva temporal.

**03/11/2026 — #175, candidata v0.45.2.** Brave/Windows com OPUS-MT q8/WASM traduziu duas legendas sintéticas em inglês para português. SRT e retorno à faixa original conferidos. A revisão dos pesos é fixa. A aceitação no vídeo particular do responsável está pendente.

**Atualização 01/11/2026 — integração v0.37.1 autorizada pelo responsável:** as PRs #162/#164 serão integradas juntas, preservando a v0.36/GPU. **1845 testes unitários, 136 E2E Brave (2 skips opcionais), TypeScript/build e MP4 H.264/AAC passaram.** A falha de portabilidade de notices mencionada abaixo foi corrigida preservando copyright. [Evidência, autorização, limites e roteiro](INTEGRATION-PR162-164.md). Os registros de 24/10 abaixo são históricos; esta autorização de manutenção não equivale à certificação de beta ou qualidade humana de IA.

**Patch #163 — 01/11/2026, v0.37.1 em preparação:** correção de raciocínio sem resposta no OpenRouter, com recuperação limitada, consentimento/orçamento por envio e M4F-1018 terminal. **23 regressões e 6 E2E no Brave passaram**, TypeScript/build passaram. Suíte geral: 1830 aprovados e 1 falha herdada de portabilidade de notices de licença. Sem publicação; Nemotron real e gate humano pendentes. [Evidência e roteiro](ISSUE163-OPENROUTER-THINKING.md).

**Novidade #126 (incremento):** fluxo guiado de IA por finalidade, microteste de texto no cartão com autorização individual, preço conservador do catálogo e uso de rota por tarefa no staging. A #126 permanece aberta para capacidades/custos aferidos e qualidade real. [Evidência e limitações](ISSUE126-GUIDED-AI.md).

**Decisão: BLOQUEADO para publicação pública.** A branch prepara gates, corrige o teste Windows e valida dois MP4s sintéticos curtos no Brave, mas **não certifica** os demais subsistemas, a qualidade editorial, o licenciamento, toda a exportação e o desempenho em vídeos reais.

**#117 (dois incrementos parciais):** eventos manuais por `wordId` com três escolhas de movimento (destaque, sublinhado animado e pulso), no mesmo motor para prévia e MP4; segue cortes/cópias/reorder e mantém projeto/undo, quiet/locked e proteção contra palavras corrigidas sem reancoragem. **1.736 testes unitários e 4 E2E no Brave passaram**, com MP4 de pulso sintético no Worker; veja [prova](ISSUE117-WORD-ANCHORED-MOTION.md). Ainda não equivale a avaliação humana com vídeos reais.

**#102 / #133:** o staging recebeu sinais lexicais de revisão contextual (negação, condição, comparação e referência) portados com testes do histórico #116, sem alterar timestamps/nota de clipes. A [avaliação humana continua pendente](ISSUE102-CONTEXT-REVIEW.md). Inventário adicional de #116 identificou 116 caminhos de mudanças, 18 idênticos, 50 evoluídos e 48 ausentes no staging; faltam módulos experimentais/qualidade a analisar em pequenas PRs, não fazer merge bruto.

**Reconciliação #132:** os 48 caminhos modificados pelo snapshot antigo continuam no staging: 18 com hash igual, 30 com revisões mais novas, 0 ausentes. O backup histórico não precisa de merge bruto; [relatório arquivo a arquivo](ISSUE132-SNAPSHOT-RECONCILIATION.md). A integração #133 permanece independente.

**Atualização de armazenamento (#4):** o staging agora inclui POC de cache estático offline com reabertura de projeto no Brave e export/import de backup portátil `.m4f` com validação SHA-256 por blocos. [Evidência e limitações](ISSUE4-OFFLINE-STORAGE.md). Isso não prova comportamento offline com IA/modelos remotos nem elimina validação no Cloudflare real.

**Atualização da triagem no mesmo dia:** as 23 PRs que estavam abertas foram classificadas e encerradas ou mescladas na branch de integração, sem tocar na `main`. Veja [consolidação das PRs](PR-CONSOLIDATION-20261024.md) para o estado mais recente. As contagens citadas abaixo descrevem o levantamento inicial da revisão.

## Origem, preservação e integração

- GitHub `main` no início: `941b791ecf7e4803c5c69d55ab8469e516b8b184` (código v0.30.0); branch da revisão: `release/readiness-20261024`, criada da main em worktree isolada `I:\codex\motion4free\.local\variantes\release-readiness-20261024`.
- A pasta de trabalho principal `I:\codex\motion4free` estava na branch `sync/local-product-work-20261022`, commit `0a138b5`, com `.agents/`, `.claude/` e `skills-lock.json` não rastreados. **Não modificar, limpar, resetar ou sobrescrever essa pasta.**
- Outras seis worktrees já existiam. A PR [#122](https://github.com/murilaiooo/motion4free/pull/122) preservou 48 arquivos históricos, reconciliados na [#132](ISSUE132-SNAPSHOT-RECONCILIATION.md) sem perder código nem fazer merge bruto.
- A PR [#116](https://github.com/murilaiooo/motion4free/pull/116) agrega mudanças de vários subsistemas que originalmente **não foram testadas**. A PR [#119](https://github.com/murilaiooo/motion4free/pull/119) contém pesquisa e POC Hypit, sem promoção direta ao runtime.
- Snapshot inicial GitHub: **21 PRs abertos, 22 issues abertas**. Nenhuma issue foi encerrada nem PR externo mesclado nesta revisão.

## Correções comprovadas nesta branch

1. **Falha reproduzida no Windows:** `npm run fixture` chamava Bash/WSL e falhava em `MountDisk/ERROR_PATH_NOT_FOUND` porque uma configuração WSL fora deste projeto apontava para um disco inexistente. Mudança mínima: `scripts/make-fixture.mjs` invoca FFmpeg diretamente em Node, preservando as cinco fixtures geradas. `scripts/make-fixture.sh` removido por obsolescência comprovada. Geração após a correção passou no Windows.
2. **E2E em Brave:** teste `e2e/configuracoes.spec.ts` falhava 1/2 antes por ausência da fixture e passou **2/2** após a correção, incluindo a preservação do projeto ao abrir configurações.
3. **Novo gate de build Cloudflare:** `scripts/check-dist.mjs` verifica a presença do índice, tamanho máximo por arquivo (25 MiB), presença acidental de extensões sensíveis/diagnósticas e links simbólicos. Integração após `prune-dist`. Três testes unitários específicos aprovados. Essa barreira é defesa parcial, **não** scanner completo de segredos.
4. **QA E2E atualizado para a interface real:** `e2e/qa-regression.spec.ts` abre a aba **Mídia** para conferir os clipes e expande os avisos recolhidos na prévia. Antes, os testes falhavam após 90 s por tentar ler componentes ocultos, apesar de projetos salvos e linha do tempo visível. Correção do roteiro, não do editor.
5. **Documentação corrigida:** fontes de verdade em README/PRODUCT/SECURITY/AGENTS e índice, mapa de módulos, este STATUS e roteiro de publicação/rollback. A versão do pacote mantém 0.30.0 porque não houve publicação.

## Evidência obtida, limites claros

| Gate | Estado comprovado |
| --- | --- |
| Instalar deps | `npm ci --ignore-scripts --no-audit --no-fund`: passou no Windows, Node 24.19.0 |
| TypeScript baseline | `npm run typecheck`: passou |
| Testes baseline main | `npm test`: **87 arquivos / 1.689 testes aprovados** |
| Build baseline main | `npm run build`: passou |
| Geração de fixture antes | `npm run fixture`: falhou por WSL externo |
| Geração de fixture depois | `npm run fixture`: passou, cinco vídeos sintéticos |
| Brave E2E antes/depois | `e2e/configuracoes.spec.ts`: 1 passou/1 falhou antes, 2 passaram após |
| Novos testes da build | `npx vitest run tests/check-dist.test.ts`: 3 passaram |
| Suíte completa após mudanças | `npm test`: **88 arquivos / 1.692 testes aprovados** |
| Brave consentimento por API | `e2e/issue73-consent.spec.ts` junto às configurações: **3/3 E2E passaram** usando chave sintética e resposta simulada, sem credenciais reais |
| Build com gate novo | `npm run typecheck` e `npm run build`: passaram; `node scripts/check-dist.mjs` passou |
| MP4 real sem áudio | `npx playwright test e2e/qa-regression.spec.ts -g fict` com Brave: **1/1 passou**, MP4 exportado pelo editor, FFprobe confirmou 1080 × 1920 e ausência de faixa de áudio artificial |
| MP4 real após recuperação | `npx playwright test e2e/qa-regression.spec.ts -g removido` com Brave: **1/1 passou**, preservou apenas o clipe azul após reabrir, MP4 com áudio, duração esperada e quadro azul confirmado por FFmpeg |
| Entrada corrompida entre válidas | `npx playwright test e2e/qa-regression.spec.ts -g corrompido`: **1/1 passou** depois de abrir o painel de mídia e de avisos; sem exportação nesse cenário |
| Limite desses smokes | Apenas mídias sintéticas de 1–3 s; não provam sincronismo labial, estresse em vídeos longos nem exportação de todas as proporções |
| E2E completo e integração externa real | **não executados** |
| Auditoria de dependências de produção | `npm audit --omit=dev --audit-level=high`: **0 vulnerabilidades reportadas** pelo npm; não inclui devDependencies nem substitui revisão da cadeia de suprimentos |
| Análise integral de licenças/modelos/arte | **não concluída** |
| Verificação deployment Cloudflare atual | **não executada**, e nenhuma publicação foi iniciada |

O teste de ASR e qualidade contextual com gravações humanas e créditos de provedor reais não é demonstrado pelos testes automatizados. Logs locais `_gate-*.log` e `_brave-*.log` são ignorados e não devem ser anexados com informação sensível.

## Bloqueios priorizados

1. **P0 — conformidade e copyright:** issue [#2](https://github.com/murilaiooo/motion4free/issues/2) (auditoria/attribution de modelos, bibliotecas e arquivos distribuídos). Respeitar pausa registrada antes de alterar escopo.
2. **P0 — confiabilidade de mídia:** issues [#3](https://github.com/murilaiooo/motion4free/issues/3) e [#4](https://github.com/murilaiooo/motion4free/issues/4): dois smokes MP4 sintéticos passaram; ainda faltam combinações de codecs/resoluções, recuperação sob falha, sincronismo e limites de hardware/OPFS com gravações reais.
3. **P0 — seleção narrativa/contexto:** issue [#102](https://github.com/murilaiooo/motion4free/issues/102): testes reais e benchmark de trechos com gancho, desenvolvimento e conclusão; não confundir algoritmo implementado com qualidade comprovada.
4. **P1 — configuração de IA simples e fiel:** issues [#126](https://github.com/murilaiooo/motion4free/issues/126) e [#127](https://github.com/murilaiooo/motion4free/issues/127): modelos por tarefa, preço validado, teste visível e transcrição por API apenas se capacidade confirmada/explicitamente autorizada; nunca trocar Whisper silenciosamente.
5. **P1 — integração experimental:** PRs #116/#119 e relacionados exigem reconciliação com mudanças já integradas e testes locais específicos. Evitar merge de pilhas heterogêneas.
6. **P1 — UX/compatibilidade:** E2E completo, cancelamento e recovery, acessibilidade, navegadores/hardware, métricas de vídeo e validação de dispositivo permanecem pendentes.

A issue #5 (OpenReel) exige decisão baseada em evidência; **não** substituir a timeline atual por premissa arquitetural.

## Continuação sem redescoberta

1. Ler [AGENTS](../../AGENTS.md), [módulos](../architecture/MODULES.md), [runbook](RUNBOOK.md), [skills](SKILLS.md), `docs/decisions/` e o contexto de PRs #116/#122.
2. Inspecionar `git status` de todas as worktrees antes de novos merges. Continuar no branch isolado ou criar uma worktree nova da main. Não restaurar arquivos do snapshot #122 sem verificar se já existem na main.
3. Repetir checks e ampliar os E2E Brave que ainda faltam. Dois MP4s curtos já passaram; verificar formatos adicionais, codecs, integridade do áudio, sincronismo de fala e desempenho com mídia autorizada maior, registrando SHA, aparelho e logs redigidos.
4. Rever material de licença e atribuições. Depois tratar as issues P0 e P1 sem duplicação e abrir PRs pequenos. Não executar deploy até cumprir [runbook](RUNBOOK.md) e gate humano.
