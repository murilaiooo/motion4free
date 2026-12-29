# Instruções para agentes — Motion4Free

## Fonte de verdade
**Estado corrente: comece por `docs/release/STATUS.md` (a entrada mais recente fica no topo) e `docs/release/RUNBOOK.md`.** Depois leia `docs/superpowers/specs/2026-10-20-motion4free-v1-design.md` (spec v1 aprovada) e os ADRs, em especial `docs/decisions/0005-stack-v1.md`. Documentos de 18–19/10 são contexto e pesquisa; onde conflitarem com a spec v1, vale a spec v1.

## Quem decide
O responsável pelo produto (murilo) não é técnico e delegou as decisões técnicas ao agente (20/10/2026). O agente decide, registra em ADR quando relevante e segue. Não pedir ao responsável escolhas técnicas. Cada entrega termina com um roteiro de teste simples (sem terminal, sem instalação) e o feedback do teste orienta a próxima iteração.

## Regras essenciais
- Um repositório e uma pasta de projeto; não abrir ou modificar projetos não relacionados.
- **Sem custo obrigatório:** nenhuma API paga, serviços de GPU/servidor pagos, compras ou gastos não autorizados.
- **Sem instalação obrigatória:** browser-first, com alternativas transparentes para hardware limitado.
- **Sem expor segredos:** não incluir chaves em client, histórico git, logs, docs ou screenshots.
- **Sem upload silencioso:** mídia e derivados ficam no dispositivo por padrão.
- **Sem alteração destrutiva:** preservar mídia original, decisões anteriores e histórico de edição.
- **Sem dependência de resposta livre de LLM:** instruções estruturadas, validação e limites explícitos.
- **Sem prometer “viral”/profissional sem evidência:** benchmarks com vídeos reais antes de afirmação pública.
- Preferir produção determinística, cache, IA local e fallback. Não contornar limites de provedores usando múltiplas contas/chaves.
- Cada recurso copiado requer verificação de licença, provenance e notices.
- Não modificar configuração sensível de repo/segredos/visibilidade sem autorização expressa.

## Vibe Coding Toolkit integrado
- Toolkit upstream disponível como **submódulo Git versionado** em `tooling/vibe-coding-toolkit` (inicializar com `git submodule update --init --recursive`). Leia [docs/setup.md](docs/setup.md) para matriz de cobertura e limites.
- `CLAUDE.md` apenas importa `AGENTS.md`; não duplicar nem sobrescrever estas regras com o template genérico do upstream.
- Kit é fonte de **prompts, referências, qualidade e harness**; não é dependência do editor nem licença para instalar apps globais, migrar para Next.js/Drizzle ou ativar serviços pagos.
- Avaliar capabilities por necessidade. A stack está fixada no ADR-0005; trocar uma peça exige novo ADR. Qualidade real de vídeo exige benchmarks e revisão humana, além de checks técnicos.

## Como cada versão é entregue
As fases da v1 (`docs/superpowers/plans/2026-10-20-plano-mestre.md`) já terminaram; o plano é histórico. Hoje cada versão segue: implementação com TDD → **testes no ambiente onde o agente roda (PC do responsável ou contêiner na nuvem): TypeScript/Vitest/build, Brave ou Chromium/Playwright, MP4+FFprobe quando houver mídia**, registrando qual ambiente e o que não pôde rodar → PR contra `main` com evidências → roteiro de teste para o responsável → merge só com o OK dele para aquela versão. GitHub Actions foram desabilitados por decisão explícita do responsável (sem cota); não ativar nem disparar workflows.

Na nuvem, `huggingface.co` e `cdn.jsdelivr.net` costumam estar bloqueados: testes com modelos reais e `studio.spec.ts` › "vídeo longo abre no editor" falham por isso, não por defeito. Diga isso no relatório em vez de esconder a falha.

## Publicação
- Merge na `main` publica o site sozinho (Cloudflare Workers, `wrangler.jsonc`). Não envie commits direto para a `main`: use branch e PR.
- **Todo commit que muda código na `main` sobe a versão**, mesmo correção pequena: `package.json`, entrada em `docs/CHANGELOG.md` e em `docs/release/STATUS.md`. Sem isso o rodapé mostra a versão antiga com um commit novo e o teste do responsável fica ambíguo.
- Depois da publicação, o smoke usa `EXPECTED_PUBLIC_COMMIT=$(git rev-parse origin/main)` (ver STATUS).
Documentar decisões arquiteturais em ADR, atualizar docs com testes e exemplos reproduzíveis.

## Erros e versão (pedido do responsável, 20/10/2026)
- Todo problema que o usuário pode ver tem um código próprio `M4F-xxx` em `src/core/errors.ts`, documentado em `docs/erros.md`. Nunca mostrar mensagem genérica; erro novo ganha código novo.
- Toda mudança publicada sobe a versão em `package.json` e ganha entrada em `docs/CHANGELOG.md`. A versão e o commit aparecem no rodapé do app.
- O app tem inglês e português (ADR-0041). Escreva o texto em português no componente, como sempre, e acrescente a tradução em `src/i18n/en/<área>.ts`; sem tradução o texto só aparece em português. Não localize elementos pelo texto ou `aria-label` (mudam com o idioma): use `data-*`.

## Critérios para mudanças futuras
Uma mudança em motor de corte exige casos de fala, sync e áudio. Motion exige teste de frames/seek e licenças. IA exige validação semântica, custo e regressão. Export exige arquivo real e inspeção, não apenas sucesso da UI.

## Estrutura
App na raiz: `src/` (código), `tests/` (unidade, Vitest), `e2e/` (ponta a ponta, Playwright), `scripts/`. Camadas puras (`src/core`, `engine`, `analysis`, `editorial`, `render`) não usam APIs de navegador e sempre têm teste; `src/media`, `asr` e `app` tocam o navegador e são cobertas pelo teste de ponta a ponta. Comandos: `npm test`, `npm run typecheck`, `npm run build`, `npm run fixture && npm run e2e` (na nuvem, aponte `CHROMIUM_PATH` para o Chromium instalado, por exemplo `/opt/pw-browsers/chromium-*/chrome-linux64/chrome`).

## Manual de instruções dos repositórios upstream
Antes de escolher, integrar ou portar código de terceiros, consultar `docs/research/upstream-implementation/INDEX.md` e `05-integration-matrix.md`. Cada upstream tem instruções específicas, limites do navegador, licenças e provas de integração. Não tratar repositório público como licença universal, não copiar código/asset sem permissão correspondente e não afirmar testes que não rodaram.



## Impeccable — revisão de UX/UI
- Skills do [Impeccable](https://github.com/pbakaus/impeccable) instaladas no projeto para Codex (`.agents/skills/impeccable`) e GitHub Copilot (`.github/skills/impeccable`). O Claude Code não tem cópia em `.claude/skills`: leia `.agents/skills/impeccable/SKILL.md` diretamente. Consulte `docs/reviews/2026-10-30-impeccable-first-pass.md` para a primeira análise e prioridades.
- Ao alterar onboarding, editor, criador de clipes, configurações ou landing, use o playbook específico (`critique`, `onboard`, `distill`, `audit`, `harden`, `polish`) conforme o escopo. Compare código e interface realmente renderizada; não trate um alerta automático como prova isolada de defeito.
- Preserve a identidade visual escura/amarela de `docs/design-system.md` e as regras da spec aprovada. Não substituir identidade, fluxos de privacidade, consentimento ou controles de edição sem justificativa e testes de usabilidade.
- O Impeccable é ferramenta de desenvolvimento, não dependência do navegador. Binários locais do detector não entram no Git; o launcher os resolve conforme a plataforma. Hooks locais exigem autorização do ambiente. Não ativar GitHub Actions.

## Agent skills
As skills de engenharia em `.claude/skills` e `.agents/skills` (code-review, implement, triage, to-tickets etc.) perguntam pela configuração abaixo; não é preciso rodar `/setup-matt-pocock-skills`.
- **Issue tracker:** GitHub Issues de `murilaiooo/motion4free`. Issues, commits e PRs em inglês; conversa com o responsável em português.
- **Labels de triagem:** use só as que já existem (`bug`, `enhancement`, `research`, `epic`, `question`, `priority:p1`–`p3`, `wontfix`, `duplicate`). Não crie labels novas.
- **Docs de domínio:** ADRs em `docs/decisions/NNNN-titulo.md`; não há `GLOSSARY.md`. Códigos de erro em `docs/erros.md`.
