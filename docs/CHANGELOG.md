## 0.50.0 | Rastro: traço pelas ruas, um dia só e números

- Só o Rastro (`/rastro/`) mudou. O traço segue as ruas: o encaixe é calculado no aparelho, com a malha viária dos blocos do OpenFreeMap, sem serviço de rotas. Trecho sem rua por perto, voo, trem e barco continuam como estavam.
- O trajeto atual fica forte, o antigo fino, e ruas repetidas escurecem. O enquadramento deixa o trajeto fora dos textos, e nenhum nome do mapa entra embaixo deles nem sai cortado na borda.
- Novo modo de um dia: calendário, lista de trajetos com horário, cor própria e liga/desliga.
- Opções em seis abas, sempre à vista no celular. Nova aba Números. O resumo final tem dados à escolha.
- Tela de espera com contagem regressiva, porcentagem e o quadro em gravação. Tutorial revisto pela ajuda oficial do Google.
- `/rastro/assets/*` ganhou cache no navegador. Quem abre por http vai para https, exigência do gerador de vídeo.

## 0.49.3 | Rastro: fim do vídeo mais limpo

- No Rastro, o nome da última cidade sai antes de o resumo final entrar, sem textos sobrepostos.

## 0.49.2 | Rastro: câmera por cenas, mapa mais nítido e inglês

- Só o Rastro (`/rastro/`) mudou. A câmera fica parada em cada lugar, chega mais perto nas cidades e só se move entre cenas. O traço ganhou contorno e passa por baixo dos nomes do mapa. Cidade e país aparecem em destaque. A prévia usa a resolução do vídeo final. O site ganhou versão em inglês (`?lang=en`).

## 0.49.1 | Rastro publicado em /rastro/

- Novo site estático em `/rastro/`, pedido pelo responsável: transforma a exportação da Linha do tempo do Google Maps em um vídeo do trajeto. Funciona inteiro no navegador, não compartilha código com o editor e não muda nada nele. `public/rastro/` guarda o build pronto; `public/_headers` dá a ele uma política de segurança própria, que só libera os mapas do OpenFreeMap.

## 0.49.0 | Correções do teste da 0.48

- Exportar voltou a funcionar quando o fim do último pedaço era arredondado para depois do fim do vídeo (M4F-405 nos dois testes). O app apara diferenças de até 50 ms e o texto do erro deixou de prometer um botão de reconectar que não existe.
- Depois de corrigir uma palavra à mão, o app mostra “Corrigir todas” quando o mesmo erro aparece em outras legendas, preservando a maiúscula no início da frase.
- Voltar ao início durante as perguntas mantém a preparação do vídeo. O início mostra o progresso com “Continuar” e “Descartar”. Mudar a legenda nas configurações no meio da preparação oferece recomeçar com a nova escolha.
- O início avisa o tamanho do download do modelo de legenda antes da primeira vez e oferece a Rápida com um clique.
- No primeiro rascunho em formato bem mais estreito que o vídeo, o app procura os rostos sozinho. Quando duas pessoas não cabem juntas, mostra o quadro inteiro com fundo desfocado (M4F-115).
- O título automático de abertura sai do que é falado nos primeiros segundos. A chamada final só aparece quando pedida. Números pequenos no meio da frase deixam de virar número gigante.
- Clipes com a mesma abertura e o mesmo assunto contam como repetidos. O título usa a frase de abertura quando ela é um bom gancho, e o motivo cita essa abertura.
- Depois de exportar, o painel mostra o tamanho do arquivo e oferece gerar um arquivo menor.
- Textos que apareciam em português no modo inglês: rodapé, avisos da edição, contagem de projetos e diagnósticos.

## 0.48.0 | Revisão de legendas antes da exportação

- A tradução tenta carregar o motor e o modelo pelo próprio site antes de recorrer aos servidores externos.
- Confira o texto direto do rascunho. Busque palavras ou frases inteiras, veja a substituição e corrija uma ou várias legendas. Desfazer reverte o lote. A revisão inclui todas as marcações no tempo da edição.
- A quebra mantém termos como “da ciência” juntos quando há espaço. A legenda termina no salto de imagem ou na troca de arquivo. Correções de falas inteiras sobrevivem à mudança de estilo, inclusive em cópias com textos diferentes.
- O editor identifica os modelos de transcrição usados. A análise sem rosto preserva o enquadramento anterior.
- Os cartões de clipe mostram o motivo da revisão. A busca reaproveita comparações de frases e distâncias entre candidatos.

## 0.47.3 | Mudança de assunto no meio de um clipe

- A busca por clipes sinaliza duas quebras consecutivas de vocabulário entre frases, mesmo que a primeira e a última falem do mesmo tema. A sugestão continua disponível para revisão e seleção manual.

## 0.47.2 | Revisão de clipes e quadros da galeria

- A busca local procura títulos distintos na fala original e usa o horário quando não encontra outra frase segura.
- Sugestões com três ou mais frases e baixa sobreposição de vocabulário entre as metades ficam para revisão. O fim de uma frase deixa de ser apresentado como garantia de que a ideia está completa.
- A galeria usa um modo de leitura consistente ao gerar imagens de referência.

## 0.47.1 | Idioma do vídeo e tradução local

- A chamada automática no fim do vídeo acompanha a fala em português ou inglês. Se não for possível escolher um idioma compatível, a edição omite a chamada automática. Chamadas personalizadas continuam com o texto da pessoa.
- A descoberta de arquivos do tradutor usa a mesma revisão dos pesos do modelo.
- O resumo de transcrição local deixa de repetir o título.

## 0.47.0 | Configuração de edição e legendas

- O Assistente de edição separa os comandos simples, a IA no computador e o uso de uma chave externa. As exceções por tarefa aparecem junto da escolha principal.
- Consultar outro serviço preserva o modelo padrão. O teste do modelo selecionado aparece antes do catálogo. Uma única autorização de texto cobre testes e pedidos, com confirmação individual antes de enviar.
- Fala e legendas reúne idioma, precisão e serviço. Quem transcreve por API pode abrir a chave na própria tela, sem ativar o assistente nem autorizar o envio de áudio.
- Privacidade considera o modelo de cada tarefa, inclusive as escolhas do projeto atual. O criador de clipes mostra a IA escolhida para comparar momentos.

## 0.46.0 — Biblioteca e recuperação da edição

- A tela inicial dá acesso direto a Meus projetos. A busca aceita o nome do projeto ou do arquivo original, com ou sem acentos.
- O editor oferece uma nova tentativa quando o navegador recusa a gravação. Fechar o projeto ou trocar de vídeo com alterações não salvas exige uma escolha. Fechar a aba com alterações pendentes solicita o aviso nativo do navegador.
- A lista de clipes permanece acessível ao voltar do editor, mesmo para quem entrou direto pelo seletor de vídeo longo.
- A prévia permite comparar cinco modelos e pausar a animação. Ela para fora da tela e começa parada se o sistema pede movimento reduzido.

## 0.45.4 — Origem das legendas traduzidas (#172)

- Projetos novos ou antigos que gerarem uma tradução local passam a guardar o nome e a revisão exata do modelo. O M2M100 usa pesos fixos; a primeira tradução multilíngue após atualizar precisa de conexão para baixá-los. Faixas anteriores continuam legíveis e editáveis.

## 0.45.3 — Tempos de palavras na transcrição por API (#171)

- Preserva intervalos curtos e coloca palavras em ordem pelo tempo real. Descarta tempos fora do áudio. Quando há fala mas nenhum intervalo válido, usa o erro de tempos ausentes já existente e respeita a preferência de reserva local.

## 0.45.2 — Tradução local EN → PT (#175)

- O tradutor OPUS-MT usa a revisão fixa do modelo na primeira transferência e nas seguintes. Teste opcional no Brave cobre inferência real, SRT e retorno às legendas originais.

## 0.31.0 — UNTESTED / AWAITING QA

- #29: structural storyboard and allowlisted current-edit graph; bounded repetition review with explicit undoable action.

## 0.30.2 — UNTESTED / AWAITING QA

- #8: preserve full short opening sentences, guard isolated emphasis in qualified claims, and expose transient source context in draft review.

## 0.30.1 — UNTESTED / AWAITING QA

- #7: fichas semânticas e proveniência das onze cenas originais; limites compartilhados para propostas automáticas.

# Histórico de versões

## Em preparação — 24/10/2026 (não publicado)

- Geração de fixtures E2E portada de Bash/WSL para Node.js + FFmpeg, permitindo testes no Windows sem WSL.
- O build de produção verifica arquivos gerados para Cloudflare, incluindo limites de 25 MiB, logs e potenciais arquivos de credenciais.
- Roteiro E2E ajustado ao layout real (lista na aba Mídia, avisos recolhidos) para evitar esperas falsas de 90 s. Dois smokes de MP4 realmente exportados passaram no Brave com FFprobe/FFmpeg: vídeo sem áudio e clipe azul com áudio após reabrir projeto. Não certifica exportações longas nem qualidade editorial.
- Mapa de módulos, estado de release e roteiro de publicação/rollback atualizados. Licenças e fluxo geral de IA ainda não aprovados.

A versão aparece no rodapé da primeira tela e na barra de baixo do editor (`Motion4Free vX.Y.Z · commit`). Cada mudança publicada sobe a versão em `package.json`.

## v0.45.1 — 02/11/2026

- **Transcrição não trava mais num trecho** (relato do responsável: criador de clipes parado no trecho 14 de 140, "sem novidade há 1 min 44 s", Whisper large-v3-turbo na placa de vídeo).
  - Cada trecho de fala tem um tempo máximo (na placa de vídeo, 6× a duração do trecho e no mínimo 150 s; no processador, 20× e no mínimo 360 s). Se passar, o app encerra o processo e continua do trecho travado: primeiro com o mesmo modelo, depois com o próximo da escada. Os trechos prontos são guardados um a um, então nada do que já foi ouvido se perde. Se o mesmo trecho travar de novo e não houver outro modelo, aparece o novo **M4F-321**.
  - O Whisper agora tem um teto de texto por trecho, conforme a duração e a escrita do idioma. Um trecho de música ou ruído que entra em laço ("you you you…") para bem antes, em vez de rodar até o limite do modelo duas vezes.
- Inglês: "Passou 8 min 08 s" aparecia em português na tela de progresso; agora sai "8 min 08 s elapsed".

## v0.45.0 — 02/11/2026

- As 10 línguas mais faladas (pedido do responsável; ADR-0044): inglês, chinês (mandarim), hindi, espanhol, francês, árabe, bengali, português, russo e urdu.
  - **Fala:** dá para escolher qualquer uma em Configurações → Transcrição. O Parakeet só é usado nas línguas europeias; nas outras, o app usa o Whisper.
  - **Legenda:** chinês, hindi, bengali, árabe e urdu ganharam fontes próprias (Noto Sans), baixadas só quando o vídeo tem essas letras. O árabe e o urdu vão da direita para a esquerda, com a palavra falada destacada nesse sentido. O chinês junta os caracteres sem espaço, quebra a linha entre caracteres e conta o tamanho como aparece na tela. O SRT sai sem os espaços internos.
  - **Tradução:** em Legendas, "A legenda está em" (detectado sozinho, dá para corrigir) e "Traduzir para" qualquer uma das outras 9. Inglês → português continua no modelo afinado de antes; os outros pares usam o M2M100 (Meta, licença MIT, 100 línguas), baixado na primeira vez com o progresso em MB. Cada trecho é conferido (escrita e língua certas, nada de código interno) antes de trocar a legenda.
  - **M4F-320** agora quer dizer que o idioma escolhido não bate com a legenda.
  - Projetos antigos com tradução inglês → português abrem normalmente.
- A qualidade real em cada língua ainda não foi medida com vídeos de verdade; a tradução segue como beta.

## v0.44.0 — 02/11/2026

- Desempenho medido (#170, #173): o app anota, neste navegador, quanto tempo cada transcrição e cada resposta da IA local levaram de verdade. Para cada uma guarda o modelo, a placa de vídeo ou o processador, o tempo para carregar, o tempo para ouvir a fala (e quantas vezes mais rápido que o tempo real) e as fichas por segundo da IA. Falhas e trocas de modelo também entram, com o código M4F. Veja em Configurações → Transcrição → "Desempenho medido neste computador", com botões para copiar o relatório e apagar as medições. Nada é enviado, e o relatório não leva nome de arquivo, legenda, pedido nem chave.

## v0.43.0 — 02/11/2026

- Idioma da fala (#171): além de automático, português e inglês, agora dá para escolher espanhol e russo em Configurações → Transcrição. O reconhecimento usa o mesmo modelo Whisper; a qualidade em espanhol e russo ainda não foi medida com vídeos reais.
- Legendas em russo: os modelos de legenda ganharam as letras cirílicas. Quando a fonte do modelo não tem essas letras, o app usa uma parecida que tem (Inter, Cormorant Garamond, IBM Plex Mono ou Caveat). Os arquivos cirílicos só são baixados quando a legenda tem texto em russo, e saem iguais na prévia, na capa e no vídeo exportado.
- Tradução de legendas (#172): o tradutor local só sabe inglês → português. Se a legenda não parece inglês, o app avisa (M4F-320) antes de baixar o modelo e não troca nada. A tradução também rejeita resultado em outro alfabeto.

## v0.42.1 — 02/11/2026

- IA dos clipes (#176): cena sem fala não vai mais para a nota da IA. A IA só lê texto e inventava nota para o que não via, e essa nota pesava metade do ranking. A cena sem fala fica com a nota do app. A nota da IA ganhou uma escala clara (0, 3, 5, 8, 10) e aceita fala em qualquer idioma.
- Pedido para um trecho: a IA recebia exemplos do vídeo inteiro, com campos que o trecho não pode mudar (modelo, cortes, gancho). Agora recebe exemplos próprios de trecho.
- O pedido por texto aceita português ou inglês, e o resumo volta na língua do pedido.
- Código antigo de ranking de clipes, que nada usava, foi removido. Inventário dos prompts: `docs/development/PROMPT_INVENTORY.md`.

## v0.42.0 — 02/11/2026

- **Idioma da fala** (Configurações › Transcrição): detectar automaticamente (padrão), português ou inglês. Vídeo falado em inglês agora sai com legenda em inglês, sem forçar português (#171, parte 1).
- **Legenda em português para vídeo em inglês (beta)**, feita no próprio computador: Legendas › Idioma da legenda › Traduzir inglês → português. O texto original continua guardado e dá para voltar a ele a qualquer momento; prévia, MP4 e SRT seguem a faixa escolhida.
- Correção da tradução (#175): a legenda saía com ">>pt_BR<<" na tela e em francês ou espanhol, porque a biblioteca de IA deixou de passar o código do idioma ao tradutor. Agora o código chega certo, e cada trecho traduzido é conferido antes de entrar: se algum sair em outro idioma, com código interno ou estranho, nada é trocado e aparece o aviso M4F-318 (ADR-0043). Falha ao baixar o tradutor: M4F-319.
- Correções achadas pelos testes que estavam falhando desde a v0.38: título do modelo Gigante ficava escuro sobre fundo escuro (ilegível); aspas grandes do modelo Foco saíam para fora da tela no formato quadrado; a última palavra da frase ficava sozinha numa legenda ("Três dicas | rápidas."); legenda do Luxo pequena demais para celular; Gigante, Foco e Adesivo tinham títulos iguais aos de outros modelos.
- Testes: os 2.015 testes de unidade e os testes de navegador voltam a passar.

## v0.41.0 — 02/11/2026 — aguardando OK do responsável

- Modelos de legenda em nível profissional (ADR-0042): palavra-chave maior e, em alguns modelos, numa linha só dela; brilho neon de verdade; letras em relevo; palavras inclinadas como adesivo; linhas mais juntas nas maiúsculas.
- Três modelos novos: **Gigante** (palavra-chave gigante em verde-limão, padrão para quem começa), **Foco** (uma palavra por vez, enorme) e **Adesivo** (letras de adesivo em relevo, tortas e quicando).
- Correção principal: as perguntas iniciais aplicavam Inter + amarelo + "fade" em todo modelo, e todos ficavam iguais. Agora fonte, cor, movimento e transição vêm "do modelo", a não ser que você escolha outra coisa.
- Emojis automáticos pelo contexto: sem palavras de duplo sentido ("cara", "real", "precisa", "agora"...), sem contar palavra negada ("não é caro"), a palavra mais específica vence e, sem palavra que combine, o emoji vem do assunto do vídeo ou não aparece (nada de emoji aleatório).
- Miniaturas e galeria mostram a legenda no momento da palavra-chave e cortam a frase como o vídeo de verdade.
- Não testado (o responsável testa).

## v0.40.1 — 02/11/2026 — publicada com OK do responsável

- Em inglês, as miniaturas dos modelos (legenda, título, número, lista, nome e chamada final de exemplo) agora mostram texto em inglês e redesenham ao trocar EN/PT. O vídeo da pessoa não muda.
- Não testado (o responsável testa).

## v0.40.0 — 02/11/2026 — publicada com OK do responsável

- App em inglês e português. Na primeira visita segue o idioma do navegador (português → PT, outro → EN); o botão EN | PT fica ao lado de Configurações em todas as telas e em Configurações › Editor e aparência, e a escolha fica guardada neste navegador.
- ~2.300 textos traduzidos: home, Meus projetos, armazenamento, perguntas iniciais, mesa de edição, linha do tempo, criador de clipes, configurações, IA e chaves, transcrição, progresso e todas as mensagens de erro (códigos M4F iguais nos dois idiomas).
- A tradução não toca conteúdo da pessoa: fala transcrita, legenda, nomes de projeto e arquivos ficam como estão. O vídeo exportado não muda; a transcrição continua só em português.
- Dicionário por área em `src/i18n/en/`; texto novo sem tradução aparece em português. `scripts/i18n-missing.mjs` ajuda a achar o que falta. ADR-0041.
- Datas e números da interface seguem o idioma escolhido. Testes E2E fixam o navegador em pt-BR.
- Não testado nesta entrega (o responsável testa).
## v0.39.0 — 02/11/2026 — em preparação, clipes mais certeiros (ADR-0040)

- Júri da IA: depois de achar os trechos, a IA escolhida dá nota de 0 a 10 em gancho, história, se funciona sozinho e valor para quem assiste. A nota final mistura metade app, metade IA, e o cartão mostra as notas. Falha vira M4F-1117 e a ordem do app continua.
- "IA dos clipes" escolhida direto na tela de clipes: a mesma IA do app, só as regras do app, IA no navegador ou outro modelo do serviço já configurado.
- Séries, filmes e vídeos editados: começo e fim do clipe vão para a troca de plano mais próxima (até 1,5 s), nunca por cima de fala.
- Cenas sem fala com som forte (música, ação, aplauso) também viram sugestão, com nota modesta e aviso para conferir a imagem.
- Sem IA: voz subindo nos 3 primeiros segundos conta como gancho, desvios ("deixa eu ver o chat", "onde eu estava") perdem nota e clipes que dizem a mesma coisa não aparecem duas vezes.
- Testes: só unidade dos módulos novos e typecheck; teste no navegador fica com o responsável.

## v0.38.0 — 02/11/2026 — em preparação, não testada com o modelo real

- Legenda no modo Precisa sem placa dedicada passa a usar o **Parakeet TDT 0.6B v3** da NVIDIA no processador (~670 MB na primeira vez): erra bem menos em português que o Whisper small (≈ 4,8% contra 7,7% no FLEURS), não repete frases em laço e dá o tempo de cada palavra direto do modelo. Placa dedicada continua no Whisper turbo; modo Rápida continua no Whisper base ([ADR-0039](decisions/0039-parakeet-v3-na-transcricao.md)).
- Se o Parakeet não carregar, a escada desce para o Whisper small como antes (aviso M4F-307).
- Armazenamento mostra o Parakeet v3; o espelho do site libera só os três arquivos dele.
- Nova biblioteca `parakeet.js` 1.4.4 (MIT), no mesmo runtime ONNX do Transformers.js; avisos de licença atualizados.
- **Cardápio "IA da legenda"** (Configurações › Transcrição): Automático (padrão) ou cinco modelos (Whisper turbo, Parakeet v3 na placa, Parakeet v3 no processador, Whisper small, Whisper base), cada um com acerto em português, velocidade, download e onde roda. A área de envio mostra a IA escolhida.
- **Conferência dupla** (opcional): uma segunda IA de outra família ouve a fala de novo e as palavras em que as duas discordam ficam marcadas para revisar em Legendas (M4F-315; M4F-314 quando não roda).

## v0.37.1 — 01/11/2026 — em preparação, issue #163

- OpenRouter pede resposta direta (`reasoning.effort: none`) e permite uma recuperação com raciocínio limitado quando obrigatório ou quando o modelo esgota a saída pensando.
- Raciocínio sem objeto JSON completo não é resposta válida. Se persistir, M4F-1018 preserva os candidatos locais e interrompe outras janelas para poupar cota.
- Cada tentativa passa pelo consentimento, cancelamento e orçamento; a reserva considera o `max_tokens` real, incluindo a folga de raciocínio. Não troca modelo ou serviço.
- Regressões cobrem transporte simulado até validação dos IDs dos clipes; confirmação com Nemotron no serviço real segue pendente, sem uso de chave ou créditos nos testes automatizados.
- Integração das PRs #162/#164 preserva a detecção de GPU e os degraus de transcrição da v0.36 que tinham sido mesclados fora da main.
- Auditoria de licenças portátil entre Windows/Linux: notices de pacotes ausentes são conservados somente com mesma versão/SPDX/origem; arquivos de licença presentes continuam conferidos integralmente ([ADR-0038](decisions/0038-notices-entre-plataformas.md)).
- Roteiros E2E atualizados para abrir avisos recolhidos, escolher explicitamente os estados que exercitam e comparar as referências visuais já versionadas também no Windows.

## v0.37.0 — 02/11/2026 — corte de clipes profissional

Pedido do responsável: foco total no corte automático de clipes, com pesquisa de repositórios que ajudem a deixá-lo profissional e assertivo. Decisão em [ADR-0037](decisions/0037-corte-de-clipes-profissional.md); pesquisa resumida em [docs/research/2026-11-02-corte-de-clipes.md](research/2026-11-02-corte-de-clipes.md).

- **Nota profissional dos clipes:** cada sugestão recebe nota de 0 a 100 por 8 critérios (gancho nos primeiros segundos, emoção/opinião, conclusão, energia da voz, ritmo, termina a ideia, funciona sozinho, assunto único). A nota aparece no cartão; "Revisar trecho" mostra as barras e os motivos. Antes a nota era quase igual para todos.
- **Começo sem enrolação:** "hum", "bom," e "então," no início saem do corte.
- **Títulos melhores:** a frase falada mais forte do clipe, sem cortar palavras que mudam o sentido.
- **Seguir o rosto:** ao gerar o MP4 ou abrir no editor, se o formato muda (deitado → vertical), o recorte acompanha o rosto. Novo aviso M4F-1115 (sem rosto) e M4F-1116 (detector não carregou); o clipe sai mesmo assim.
- **IA grátis sem M4F-1112:** a resposta da IA é lida de forma tolerante (raciocínio antes, cercas, campos diferentes, vírgula sobrando, resposta cortada). O pedido ficou menor e o OpenRouter ganhou folga para modelos que pensam (ex.: Nemotron). O detalhe do aviso mostra o começo da resposta quando ainda falhar.

## v0.36.0 — 02/11/2026 — transcrição detecta a placa de vídeo sozinha

Pedido do responsável: antes de usar o modelo de transcrição, o app tem que ver se o computador tem placa de vídeo e usá-la; sem placa dedicada, usar a integrada do processador; só o processador em último caso. Decisão em [ADR-0036](decisions/0036-placa-de-video-na-transcricao.md).

- **Detecção automática:** o app lê o que o navegador conta da placa (WebGPU e, se o Brave esconder o nome, o WebGL) e classifica em dedicada, integrada, não identificada ou nenhuma. A pessoa não escolhe nada.
- **Placa antes do processador:** novos degraus "Whisper small na placa de vídeo" (com fp16, e uma versão sem fp16). Modo Precisa: turbo na placa dedicada → small na placa (dedicada ou integrada) → base na placa → small no processador → base no processador. Antes, uma placa sem fp16 ou integrada pulava direto para o processador, que é bem mais lento.
- **Mostra o que usou:** o nome do modelo na tela diz onde rodou ("Whisper small (placa de vídeo integrada: Intel UHD Graphics 620)"). Configurações › Transcrição mostra a placa detectada e, em notebook com duas placas que acabou na integrada, explica como pôr o navegador em "Alto desempenho" no Windows.
- **Aviso novo M4F-313:** quando o navegador não libera a placa de vídeo, a legenda sai igual, mas o app avisa que usou só o processador (por isso demorou).

## v0.35.0 — 02/11/2026 — polimento pesado para a versão final

Pedido do responsável: polir todos os cantos do app usando o Impeccable (crítica + polish). Crítica feita na tela renderizada (1440×900 e 390×844, tema escuro e claro) e com o detector do Impeccable; relatório em `docs/reviews/2026-11-02-v035-polimento.md`.

- **Editor, nada cortado:** os painéis Textos e Pedir passavam da largura do painel (cartões e caixa de texto cortados na direita); agora tudo cabe. Os filtros de Estilo (Energético, Vendas…) ficavam escondidos numa faixa que rolava para o lado; agora os 7 principais aparecem e um botão visível "Mais filtros (+11)" mostra o resto.
- **Celular:** o botão "Meus projetos" ficava em cima de Desfazer na barra do topo; agora cada um tem o seu espaço. As ferramentas da linha do tempo (dividir, copiar, recortar, apagar…) quebram em linhas em vez de sumirem para a direita. Configurações mostra as 6 seções numa grade, sem rolar para o lado.
- **Números em português:** durações e régua da linha do tempo usam vírgula (3,1 s). A régua mostrava 0:00.3 para 0,25 s; agora mostra 0:00,25.
- **Campo de busca da Mídia** tinha a aparência padrão do navegador (cinza claro); agora segue o tema. Cursor de texto amarelo em todos os campos.
- **Início:** o título "cara de estúdio" ficava invisível por meio segundo antes do marca-texto passar; agora fica legível desde o primeiro instante. Os dois cartões (Editar / Clipes) têm a mesma altura; a linha de transcrição e "Onde conseguir o arquivo" viraram uma faixa própria embaixo deles. Saiu a etiqueta piscante acima do título (repetia "grátis, sem cadastro").
- **Meus projetos:** ações com nome visível (Renomear, Duplicar, Backup, Apagar) em vez de só ícones; projetos em grade; lista vazia explica o que vai aparecer ali.
- **Clipes de vídeo longo:** título sem a extensão do arquivo (.mp4/.webm), sem as etiquetas "01 /" e "02 /", e textos sem jargão ("Voltar à sugestão automática, sem IA" em vez de "método heurístico").
- **Configurações › IA:** as etiquetas (Grátis, Local…) viraram etiquetas pequenas, não barras; "Precisa de WebGPU" virou "precisa de um navegador com acesso à placa de vídeo (Chrome ou Edge atualizados)".
- **Textos mais claros:** "Seu primeiro rascunho está pronto." no lugar do rótulo em maiúsculas; a legenda diz "escrita neste computador, sem enviar o áudio" antes do nome do modelo.
- **Testes (nuvem, Chromium):** tsc ok; Vitest 1789/1789; build + auditoria de licenças ok; Playwright 118 passaram, 14 falharam na rodada completa: 12 são as mesmas que já falham na v0.34.0; `pedido-ia:30` passou ao repetir sozinho (lento com 4 em paralelo); `visual:88` quebrou pela mudança dos filtros e foi corrigido (passa).
- **Detalhes:** separador solto ao lado do tempo "Editado" sumiu; "Salvo neste navegador" alinhado com o nome do projeto; animação com quique trocada por saída suave; faixa colorida na lateral de aviso trocada por borda fina.

## v0.34.0 — 01/11/2026 — todas as issues abertas fechadas

Pedido do responsável: verificar todas as issues abertas, fechar as já resolvidas e resolver as outras.

- **Limites avisados antes (#154):** a tela inicial diz "até 30 vídeos, 3 min cada, 10 min somados · fala em português". Ao escolher, o app lê só a duração de cada arquivo e, se algum não cabe, mostra quais e por quê (M4F-104/106/107) antes de transcrever ou baixar o modelo: "Continuar só com os que cabem", "Cortar em clipes" (um vídeo longo) ou "Escolher outros vídeos". Vale também para "Adicionar clipes" no editor, sem mexer no projeto aberto. Os limites saem de um lugar só (`src/core/import-limits.ts`); 10:00 exatos passam.
- **Privacidade verdadeira (#153):** Configurações › Privacidade mostra "O que sai agora" separado em vídeo, áudio e texto, cada um com o destino real: fica aqui, escolhido mas parado (falta chave ou autorização) ou sai com sua autorização. A tela inicial, o Armazenamento e o pedido de IA deixaram de dizer "o áudio nunca sai" quando a transcrição por API está autorizada. O vídeo (imagem) continua nunca sendo enviado.
- **Idioma avisado antes (#6):** a legenda automática entende português; isso aparece na tela inicial, nas perguntas frequentes e em Configurações, antes de escolher o vídeo.
- **Escolhas do início por teclado e leitor de tela (#152):** os cartões das perguntas viraram grupo de escolha única: uma parada de Tab por grupo, setas/Home/End mudam a escolha, o leitor de tela diz "marcada". A ordem "vídeos primeiro" já tinha chegado na v0.32.
- **Primeira tela 41% mais leve (#156):** editor, clipes e o preparo de vídeo carregam só quando usados. A primeira tela baixa 303 KiB (gzip) em vez de 517 KiB; os 6 avisos de import dinâmico sem efeito sumiram. Detalhes: `docs/reviews/2026-11-01-v034-desempenho.md`.
- **Vídeos de teste gerados sozinhos (#155):** o Playwright cria `e2e/fixtures/*.webm` com o FFmpeg antes de rodar; sem FFmpeg, a mensagem começa com `[SETUP]` e diz que é o ambiente, não o app.
- **v0.33.0 incluída:** a identidade visual da v0.33 tinha sido mesclada na branch da v0.32, não na `main`; esta versão a traz.
- **Testes humanos pendentes:** o que sobrava das issues antigas (vídeos reais, Brave/Windows, chaves reais, avaliação cega) está numa lista só: `docs/release/QA-HUMANO-PENDENTE.md`.

## v0.33.0 — 31/10/2026 — identidade visual: "estúdio de bolso"

Pedido do responsável: home e cartões com identidade, personalidade e aconchego, nada genérico (ADR-0035).

- **Primeira tela refeita:** fundo de papel quente (marrom bem escuro com grão leve, ou creme no tema claro) em vez de cinza frio. Título "Grave do seu jeito. O resto sai com cara de estúdio.", com a última parte marcada pelo **marca-texto amarelo**, o mesmo gesto da legenda palavra por palavra. Celular de verdade tocando um modelo ao vivo, com **anotações à mão** apontando o que o app fez.
- **Cartões dos dois caminhos:** lombada colorida (amarelo para Editar, coral para Clipes), exemplo animado próprio de cada um ("vários clipes viram um vídeo" e "vídeo longo vira clipes"), levantam ao passar o mouse.
- **Seções com voz própria:** passos com números grandes em serifa, "Tudo o que o editor faz" dividido em *Ele faz sozinho / Você ajusta / Fica com você*, modelos dentro de celulares, faixa amarela "Seu vídeo não sai daqui.", perguntas que abrem e fecham, chamada final "Seu próximo vídeo começa agora."
- **Cartões do app inteiro numa só família** (`src/app/cards.css`): perguntas iniciais, modelos, projetos, clipes, biblioteca de mídia e cartões de adicionar. Superfície que sobe do fundo, sombra macia, levanta no mouse; escolhido = borda amarela com brilho (some o fundo amarelado opaco).
- **Prévias de estilo com o seu vídeo:** depois de escolher os vídeos, os cartões de estilo (perguntas iniciais e editor) mostram a legenda animada em cima do **seu próprio vídeo tocando**, não mais sobre o boneco desenhado (`src/app/thumb-backdrop.ts`). Na primeira tela, sem vídeo escolhido, ainda aparece o fundo de exemplo.
- Paleta quente vale para início, perguntas iniciais, preparo, galeria e Clipes. O editor continua neutro para não tingir o julgamento de cor do vídeo.
- Fontes novas na interface só da primeira tela: Instrument Serif (itálico) e Caveat, já presentes no app para os vídeos (OFL 1.1, em licencas-fontes.txt).

## v0.32.0 — 30/10/2026 — fluxos do usuário e polimento geral

Pedido do responsável: repensar a ordem dos fluxos e onde fica cada opção, pensando como o usuário (ADR-0034).

- **Primeira tela:** pergunta "O que você quer criar hoje?" com dois cartões grandes, cada um com exemplo animado e o próprio botão: **Editar meus vídeos** e **Cortar um vídeo longo em clipes**. "Meus projetos" logo abaixo. "Como funciona" segue o caminho escolhido (antes o modo Clipes mostrava os passos do editor). A linha técnica de transcrição saiu do caminho de edição.
- **Vídeos primeiro, perguntas enquanto prepara:** escolher os vídeos já começa a transcrição; as perguntas aparecem ao mesmo tempo, com uma faixa de progresso no topo. A espera virou tempo útil. São 5 etapas em vez de 6: Destino, Visual, Legendas, Cortes (cortes + duração) e Pronto. Formatos extras só em "Outro destino".
- **Quem volta só confirma:** depois da primeira vez, as perguntas abrem em "Usar as mesmas escolhas da última vez?", com "Alterar" em cada item.
- **Editor mais limpo:** 7 abas na ordem de uso (Estilo, Legendas, Textos, Mídia, Música, Pedir, Versões); todas cabem em tela de notebook. Cores entrou em Estilo; emojis e formas entraram em Textos.
- **Barra de cima:** sem "Apagar" vermelho ao lado do nome (agora no cartão do projeto, em Meus projetos, com confirmação) e sem "Trocar vídeo" (virou "Começar outro vídeo" na aba Mídia).
- **Atalhos:** o rodapé mostra os 4 principais e um botão "Todos os atalhos" com a lista completa (antes a lista passava da largura da tela).

## v0.31.0 — 30/10/2026 — versão final: issues abertas

Rodada que trabalhou todas as issues abertas. Traz para a versão publicada o trabalho que estava pronto, mas parado, na branch de consolidação, e acrescenta o que faltava para quem não é técnico.

- **Clipes com IA (#146, #102):** o aviso M4F-1111 genérico virou motivos claros: M4F-1112 (a IA respondeu fora do formato, mesmo depois de uma segunda tentativa), M4F-1113 (sugeriu trechos que não batem com a fala), M4F-1114 (leu só parte do vídeo). Erro de conta (sem crédito, chave recusada, limite) para na hora, sem gastar as outras partes. Botão **Autorizar envio de texto** na própria linha da IA, explicando o que vai e o que nunca vai. Dá para autorizar de uma vez todas as partes da mesma análise (antes eram até 32 confirmações). **Tentar a análise de novo** sem transcrever outra vez. A tela diz se a lista atual veio da IA (quantas partes leu, quantos momentos trouxe) ou só das regras locais; avisos antigos de configuração somem quando a configuração muda.
- **Configuração de IA guiada (#126):** escolha por finalidade, teste do modelo no próprio cartão e "Usar nesta tarefa" (vindo da consolidação), mais botões diretos "Abrir a chave" / "Escolher modelo" quando algo falta.
- **Transcrição por API (#127):** Configurações › Transcrição tem "Quem transcreve": neste computador (padrão, o áudio não sai daqui) ou por API com a sua chave (Groq, com plano gratuito, ou OpenAI). Só entram serviços que devolvem o tempo de cada palavra. Autorização própria para **áudio**, separada da de texto. Se a API não estiver pronta ou falhar, o app transcreve no computador e avisa (M4F-308/310), ou para sem enviar nada se você desligar a reserva (M4F-309). Resposta sem tempo por palavra é recusada (M4F-311); arquivo grande demais é M4F-312. A tela de envio mostra qual transcritor será usado. Uma transcrição guardada de clipes só é reaproveitada se veio do mesmo tipo de transcritor.
- **Seguir o rosto (#54):** Enquadramento › Seguir o rosto analisa quadros neste computador (detector MediaPipe BlazeFace, Apache-2.0, baixado na primeira vez) e acompanha o rosto ao mudar de deitado para em pé. Se o rosto some por um instante, o quadro fica parado em vez de pular para o centro. Códigos M4F-111 a M4F-114.
- **Variações para comparar (#118):** Versões e variações › **Criar 3 variações para comparar**: energética, elegante e direta, algumas abrindo com outra frase da sua fala. Cortes e correções continuam. Cada variação vira uma versão com Comparar e Restaurar.
- **Trocas parciais por texto (#11):** "troque só o gancho", "outro gancho", "tira o gancho" e "outro estilo" mudam só aquela parte; o resto do pedido fica igual e Ctrl+Z desfaz.
- **Destaques automáticos nas palavras (#117):** Legendas › Destaques nas palavras › **Sugerir destaques automáticos** escolhe até 8 palavras fortes da fala, espaçadas, e nunca a parte negada de uma frase ("não a intensidade").
- **Portado da integração antiga (#133):** catálogo semântico das cenas (#7), motor editorial que não destaca números/palavras em frases negadas ou condicionais (#8), storyboard estrutural (#29), contratos de dataset e avaliação cega local (#10/#30), cabeçalhos de segurança (#12), descarte de respostas de IA antigas quando o plano muda (#11), precedência do pedido escrito sobre escolhas guiadas (#27), adaptadores Canvas/Three de pesquisa (#28) e as três composições da mesma fonte (#26, pasta `research/`, fora do app). Modelo de legenda: se o espelho do site devolver página em vez do modelo, tenta o Hugging Face direto (M4F-302). Créditos de legendagem inventados pelo Whisper ("Legendas pela comunidade Amara.org") continuam sempre saindo.
- **Da consolidação (#4, #9, #3):** app abre sem internet depois da primeira visita (cache offline `sw.js`), cópia de segurança dos projetos, limites e cache de IA por tarefa.
- Códigos duplicados corrigidos: pedido cancelado passou para M4F-529; rostos usam M4F-111..114.
- Testes desta versão: ver o PR.

## v0.30.3 — 24/10/2026 — #147 (redesign da revisão de clipes)

- Reconstrução da área de resultados: cartões compactos com miniaturas, títulos editáveis, horários, origem da sugestão e ações horizontais de prévia, revisão, edição e exportação.
- Inspetor de transcrição e ajuste de limites por frase; vídeo original como referência; configuração recolhível e seleção em lote, com layout para celular e zoom.
- Estado vazio esclarecido, sem prometer botões inexistentes; geração de miniaturas dispensada quando não há candidatos.
- QA local no Brave: 1.717 testes Vitest, TypeScript, 23 cenários de layout, teclado, fluxo completo com transcrição **sintética explicitamente identificada**, retorno do editor preservando título/seleção, exportação MP4 individual e lote de dois arquivos validados com FFprobe (H.264, AAC, 1080×1920).
- A transcrição real por Whisper foi executada com sucesso em uma amostra, mas também houve falha M4F-302 em tentativa independente. Essa instabilidade **não está corrigida por este redesign**; não confundir o transcritor de teste com validação de IA/ASR real. Evidências e limitações: `docs/reviews/2026-10-24-issue147-review-design-qa.md`.

## v0.30.2 — 24/10/2026 — #2 (licenças e proveniência)

- Auditoria local, reproduzível e **sem GitHub Actions**, do grafo de 99 pacotes npm de produção (20 famílias de fontes) e dos 67 arquivos publicados, com hashes e licenças por arquivo.
- Novo aviso público `/licencas-bibliotecas.txt` com versões, origens, SPDX e textos de licença disponíveis. Avisos OFL das fontes/Noto e ISC/MIT Lucide/Feather continuam separados.
- `npm run build` bloqueia assets de distribuição sem registro de licença (incluindo imagens, áudio, vídeo, fontes e WASM novos), e exige notice atualizado após mudanças de pacotes; `npm run licenses:check` e `licenses:update` permitem manter o inventário. Testes positivos/negativos garantem que um MP3/fonte desconhecida/emoji alterado seja rejeitado.
- E2E passa pelo **mesmo prune WASM + auditoria da produção**; antes o build de testes deixava um WASM ONNX de 25,6 MiB que não entrava no deploy real. Teste Brave verifica HTTP 200 dos três avisos.
- Ver [relatório arquivo a arquivo](reviews/2026-10-24-runtime-license-audit.md). A auditoria não autoriza redistribuição de pesos de modelos externos ou mídia privada; não é certificação de qualidade narrativa.

## v0.30.1 — 24/10/2026 — #117 (movimento sincronizado com a fala)

- A aba **Legendas → Destaques nas palavras** permite selecionar uma palavra de transcrição confirmada e escolher entre Destaque, Sublinhado animado e Pulso suave. Os efeitos são desenhados pelo mesmo compositor Canvas da prévia e do MP4.
- Âncoras persistem no projeto e histórico de desfazer/refazer. Cortes, trims, duplicações e reordenação de clipes recalculam os eventos por `wordId`, sem aplicar a animação na palavra errada após uma correção manual da legenda; a ausência de transcrição impede criar âncoras falsas.
- As propriedades de motion são opcionais no plano v6, preservando projetos anteriores e sem dependências externas adicionais. Portabilidade Windows: mídia sintética para testes agora usa diretamente FFmpeg pelo Node, sem Bash/WSL.
- **Verificação de promoção:** typecheck/build, suíte Vitest integral e E2E Brave no branch de promoção, incluindo MP4 sintético com vídeo/áudio e efeitos visuais. Contagem e limites de QA registrados na PR correspondente. Não é validação humana de qualidade visual em vídeos longos.
- Esta versão não porta alterações experimentais da branch `integration/pr-consolidation-20261024` nem resolve as issues pendentes de licenças/qualidade para lançamento geral.

## v0.30.0 — 22/10/2026 — #102 (QA pendente, não publicar automaticamente)

**Descoberta contextual de clipes por transcrição completa:** propostas locais por frases e IDs de palavras da gravação, sugestões opcionais de IA com limites de custo e contexto, curadoria com preservação de escolhas, títulos e arquivos gerados; contexto e mapa dos cortes originais disponíveis no editor.

- Integração limpa baseada diretamente na main depois da #73. Sem código, assets, servidor ou runtime AGPL do SupoClip. IA remota apenas com chave/consentimento existentes.
- A revisão de 21/10 preserva itens editados em reanálises, limita análise remota a até 32 janelas distribuídas e evita padding não pertencente à gravação original. Adicionadas verificações automatizadas específicas para duração, origem, janelas e IDs inválidos.
- **Ainda não é release testada.** O GitHub Actions encerrou os jobs antes de executar steps; faltam testes executados no Brave, export MP4 com áudio, QA da linha do tempo e benchmark cego de gravações reais autorizadas. Nenhuma estimativa afirma chance de viralização.

## v0.29.1 — 22/10/2026 — QA independente da issue #73

**Configurações/IA com chave própria: consentimento real, cofre e cancelamento validados.** Corrigida a sincronização de credenciais e preferências entre abas, preservado o cancelamento de pedidos quando a autorização muda e adicionada política CSP aos arquivos estáticos distribuídos pela Cloudflare Worker. Documentados M4F-1218/1219/1220 exatamente como exibidos pelo app.

- Tests: suíte Vitest completa, TypeScript, build de produção e smoke E2E no Brave aprovados na worktree isolada; testes extras para criptografia concorrente, revogação e conteúdo exato da solicitação. Nenhuma mídia longa exportada nem credencial real usada.
- CORS antes da autenticação verificado no Brave com credenciais sintéticas inválidas nos cinco provedores (modelos e geração). Isso não comprova acesso, preços ou saldo de contas reais; a interface continua distinguindo listagem de inferência validada.
- Cloudflare Worker local confirmou a CSP e demais headers; Brave abriu a versão Worker sem violação observada. Arquivo WASM de teste maior que 25 MiB é removido pela build de produção, não pela build de E2E.
- Relatório detalhado: `docs/reviews/2026-10-22-issue73-release-verification.md`. As features de outras issues presentes na integração experimental #116 não foram incorporadas nesta atualização.

## v0.29.0 — 21/10/2026 — IMPLEMENTED — NOT TESTED

**#9 / complemento #73 — Roteamento explícito por tarefa/projeto e limites locais de IA.** Configurações avançadas permitem herdar a escolha global ou fixar regras, IA local ou modelo remoto já escolhido para pedido geral, revisão de trecho e ranking de clipes. O projeto aberto pode ter escolhas próprias. Trocar/revogar credencial remove escolhas vinculadas à conta anterior.

- Reserva de pedidos e estimativa conservadora de texto antes de cada chamada, após consentimento. Limites por projeto e por sessão, teto de saída e timeout ajustáveis; conexão e reparos também contam. Não é fatura nem garantia de gasto no provedor. Contadores persistem sem conteúdo; armazenamento bloqueado usa só memória da aba.
- Cache SHA-256 por versão/contexto/modelo/credencial, até 20 respostas por 10 minutos só na memória; pedidos idênticos simultâneos compartilham resultado. Trocar chave ou limpar dados invalida o cache; não salva transcrição nem resposta em localStorage.
- `429` respeita `Retry-After`; três falhas transitórias abrem circuito temporário. O app não repete nem troca provedor/modelo sozinho. Cota/falha mantém edição por regras.
- M4F-1219/1220, documentação e roteiro de QA. Nenhum teste, build, typecheck, lint ou execução da aplicação foi realizado.

## v0.27.6 — 21/10/2026 — IMPLEMENTED — NOT TESTED

**#73 — Autorização para o conteúdo real e revogação imediata.** Cada envio externo, inclusive teste de conexão e reparo de JSON, mostra o corpo completo antes da autorização. O diálogo só guarda o texto enquanto o pedido aguarda a decisão; cancelar mantém o caminho de regras. Trocar/remover chave, trancar cofre ou revogar consentimento cancela operações em andamento e invalida a seleção anterior, inclusive fora do painel IA.

- Respostas de conexão atrasadas não podem confirmar outro modelo/credencial. O timeout e cancelamento cobrem também a leitura do corpo HTTP.
- Erros remotos não ecoam corpos, URLs ou cabeçalhos potencialmente privados; M4F-1218 identifica cancelamento.
- Paginação incompleta falha explicitamente sem apresentar um catálogo truncado como completo.
- Escritas e desbloqueios de cofre são descartados depois de lock/delete ou alteração em outra aba, preservando a revisão mais recente.
- Nada foi executado para verificar estas mudanças. Testes existentes preservados; QA independente obrigatória.

## v0.27.5 — 21/10/2026

**Conexão de provedores sem catálogo de outra conta nem sucesso de fachada (#73, entrega parcial).** Conectar/substituir/remover uma chave invalida o catálogo daquela conta e a escolha antiga de modelo, sem guardar identificador derivado da chave em armazenamento. Uma resposta atrasada de outra chave é descartada; requisições pendentes são canceladas ao trocar de provedor. Os catálogos ficam por até 30 minutos na memória desta aba, separados por revisão opaca da credencial.

- Um HTTP 200 só valida a execução se o modelo realmente devolver texto. Resposta vazia mostra M4F-1217 e a interface distingue “modelo selecionado” de “resposta confirmada”.
- Modelos removidos da listagem desmarcam a preferência anterior, com aviso M4F-1209. Caso o serviço não marque nenhum modelo como recomendado, o seletor mostra todos em vez de uma lista vazia.
- “Preço zero informado” só inclui modelos cuja API devolve preço zero; cotas variáveis agora avisam sobre possível cobrança e exigem confirmação explícita.
- Novo E2E no Brave com duas contas sintéticas, lista alterada, teste de inferência vazio, troca de chave, cache, revogação e verificação de que nenhuma chave aparece em localStorage. Testes unitários da revisão de credenciais e do teste de modelo.

**Ainda pendente na #73:** modelos por tarefa, orçamento/uso e limite local, roteamento avançado da #9, auditoria CSP/CORS com credenciais reais e consentimento preciso para cada pedido.

## v0.27.4 — 21/10/2026

**Download de modelos Whisper sem HTTP 403 por URL temporária (#80, complemento do PR #90).** A correção do cache de borda do PR #90 era necessária, mas o arquivo grande do Whisper ainda respondia HTTP 403 no site público após o deploy. Verificação: endpoint do modelo (1.274.403.767 bytes) retornava "Auth failed: credentials expired"; Hugging Face direto e CDN Xet respondiam 200, e o CDN permitia CORS.

- O Worker solicita ao Hugging Face um novo redirecionamento assinado para os pesos ONNX turbo, devolve um HTTP 302 sem cache e deixa o navegador buscar os bytes diretamente do CDN oficial. A origem é validada e só aceita HTTPS do Hugging Face.
- GET/HEAD e Range não exigem baixar o modelo inteiro pelo Worker. Configuração, modelos menores e bibliotecas estáticas continuam na rota normal.
- Testes do Worker para redirecionamento fresco, origem permitida, cache, Range, HEAD e erros sem exposição de endereços sensíveis.
- Teste real pós-publicação apenas por HEAD e pequeno Range, sem baixar o modelo completo.

## v0.27.3 — 21/10/2026

**Cores de referência no Creative Setup (#84).** Corrigida a ordem de aplicação das cores na composição e nos trechos com estilo próprio. A imagem escolhida depois do briefing agora determina as cores de destaque e a palavra realçada da legenda quando sua cor acompanha a marca; cores de legenda diferentes escolhidas manualmente são preservadas. Ao remover a imagem, retornam as cores do modelo e do pedido, inclusive a cor de marca explícita. A interface explica a prioridade. As regras de contraste da paleta continuam as mesmas.

- Testes unitários: paleta real versus briefing com cor definida, todos os presets, contraste mínimo, trechos com look próprio, remoção e desfazer/refazer.
- Regressão visual dirigida no Brave com imagem BMP pequena; sem exportação.

## v0.27.2 — 21/10/2026

**Versões e histórico da composição (#83).** Verificado no Brave: restaurar uma versão anterior remove o título acrescentado depois, desfazer/refazer recuperam o estado anterior e reabrir o projeto mantém o estado restaurado. A correção amplia o painel "O que mudou" para reconhecer elementos manuais, camadas e ajustes de composição (antes podia mostrar "Nada mudou" mesmo com título novo). As versões guardadas agora têm cópia independente do plano, protegida contra futuras mutações acidentais.

- Regressão E2E curta no Brave: guardar A, adicionar título B, comparar, restaurar A, desfazer/refazer e recarregar, sem exportação.
- Testes unitários de comparação, isolamento de snapshots e persistência.

## v0.27.1 — 21/10/2026
**Corrigida a tela preta ao navegar em Configurações (#78).** O efeito de rolagem da seção não devolve mais o resultado de `scrollTo` ao React como se fosse função de limpeza. Ao trocar abas, o diálogo e o editor permanecem montados. Teste E2E de regressão monitora exceções JavaScript e percorre as seis seções, incluindo fechar e reabrir a janela; validação feita em cópia isolada, sem alterar o trabalho local em andamento.

## v0.27.0 — 21/10/2026
**Configurações e IA com a sua própria chave.** Pedido do responsável: um painel de Configurações e uma mesa de edição só com ferramentas de edição, tudo explicado para quem não é técnico (issue #73, [ADR-0028](decisions/0028-configuracoes-e-ia-com-chave-propria.md)). Implementado; não testado nesta sessão.

- Novo botão **Configurações** no topo de todas as telas. Abre por cima da tela atual e, ao fechar, tudo continua como estava (projeto, linha do tempo, clipes).
- Seis seções: **IA e provedores**, **Transcrição**, **Armazenamento**, **Editor e aparência**, **Privacidade e segurança** e **Sobre e diagnóstico**, cada uma explicando o que cada opção faz, com exemplos animados.
- A mesa de edição ficou só com edição: saíram o botão de tema, o botão Armazenamento, "Restaurar layout" e as opções técnicas de IA. A aba IA mostra "IA: (em uso) · Alterar"; a área de envio mostra "Precisão da legenda: (escolhida) · Alterar".
- **IA com a sua chave:** OpenRouter, Groq, Google Gemini, OpenAI (API) e Claude (API). Passo a passo para criar a chave, link oficial, aviso de custo (assinatura ChatGPT ou Claude Pro não inclui API), lista de modelos buscada do próprio serviço com filtro "sugeridos / sem cobrança / todos", confirmação para modelo pago, autorização de envio por serviço com exemplo do texto enviado e "Testar resposta do modelo".
- O navegador fala direto com o serviço escolhido; o Motion4Free não tem servidor e não recebe chave nem texto. Só o texto do pedido e trechos da fala vão para o serviço; vídeo e áudio nunca.
- A chave fica só na memória da aba. Opcional: "Lembrar neste navegador" guarda a chave cifrada com uma senha sua (cofre). A chave antiga do Gemini, que ficava sem proteção, só muda de lugar com o seu clique e a cópia antiga é apagada.
- A escolha de IA agora fica lembrada e vale para o editor, o pedido de trecho e o criador de clipes.
- Privacidade: desenho do que sai do computador, lista de chaves abertas e guardadas, trancar e apagar o cofre, tirar autorizações e baixar as configurações sem chaves.
- Sobre: versão, recursos do navegador (placa de vídeo, codificador de vídeo, armazenamento, criptografia) e "Copiar diagnóstico" sem dados pessoais.
- "Apagar tudo" agora também apaga a precisão da legenda, que ficava para trás.
- Rodapé do editor diz para qual serviço vão os pedidos quando a IA com chave está ligada.
- Códigos novos: M4F-1201 a M4F-1216 (IA com chave e cofre).

## v0.26.0 — 21/10/2026
**Música de fundo, legenda .srt, escolher vários, animação por pontos e máscara.** Melhorias da comparação com o OpenCut, todas numa versão, a pedido do responsável ([ADR-0026](decisions/0026-musica-e-legenda-srt.md), [ADR-0027](decisions/0027-varios-pontos-mascara.md)). Implementado; não testado nesta sessão.

- Nova aba **Áudio** no editor: escolha uma música do aparelho (MP3, M4A, WAV ou OGG, até 60 MB). Ela toca por baixo da fala na prévia e no MP4, entra e sai suave e não se repete.
- Volume da música e "abaixar a música quando alguém fala" (ligado por padrão). Trocar e tirar a música também entram no desfazer e nas versões.
- A música fica guardada no projeto: ao reabrir, ela volta junto. Se o arquivo sumir, aparece o aviso M4F-205.
- Vídeo sem som com música agora sai com áudio.
- Aba **Legendas** ganha "Baixar legenda (.srt)": as legendas do vídeo editado, já corrigidas e nos tempos dos cortes, para o YouTube ou outro editor.
- **Escolher vários** na linha do tempo: Ctrl ou Shift + clique, ou o botão **Vários**, escolhe vários pedaços e elementos; Delete apaga todos de uma vez (uma entrada no desfazer) e o resto do vídeo encosta. Copiar com vários pedaços copia todos, na ordem.
- Trecho marcado na faixa Trechos também pode ser apagado com Delete: só aquela parte sai e o resto encosta.
- **Animação por pontos** (keyframes) em textos, títulos, emojis e formas: marque um ponto, vá para outro instante e arraste o elemento no vídeo; ele anda, cresce, gira e muda de opacidade sozinho entre os pontos. Cada ponto tem opacidade e curva (suave ou reta), e os pontos aparecem como losangos na linha do tempo.
- **Máscara do vídeo** (aba Mídia): o vídeo aparece só dentro de um círculo, retângulo, coração, estrela ou losango, com tamanho, posição, cantos, borda e cor de fundo. Legendas e textos ficam por cima.
- Códigos novos: M4F-203, M4F-204, M4F-205, M4F-206 (música), M4F-523 (sem legenda para baixar), M4F-524 (limite de pontos), M4F-525 (apagar todos os pedaços) e M4F-526 (vários itens com elemento ao copiar ou duplicar).

## v0.25.1 — 21/10/2026
**Configuração com exemplos animados.** Pedido do responsável: as prévias do passo "Visual" estavam minúsculas e iguais, e "Palavra em destaque" e "Discreta" pareciam a mesma coisa. Implementado; não testado nesta sessão.

- Cada escolha agora tem um exemplo que se mexe em loop, como um GIF leve (sem arquivo pesado): telinha no formato de cada destino, gravação de exemplo mostrando as pausas que somem em cada modo de edição, barra com a parte que entra em cada duração, legenda falada palavra por palavra, movimento, transições e título de abertura.
- Visual: prévias grandes ao lado do nome, sobre um fundo que parece vídeo, todas animadas (com "menos movimento" ligado no sistema, só a escolhida e a do mouse animam).
- Legendas: "Palavra em destaque" mostra as palavras entrando uma a uma e a falada pulando; "Discreta" mostra a frase inteira parada, só trocando a cor. Textos dos cartões reescritos.
- Rodapé: "Usar estas escolhas" virou "Pular e escolher vídeos" e "Continuar" virou "Próximo: (nome da etapa)".

## v0.25.0 — 21/10/2026
**Publica o trabalho local da v0.24 (configuração por escolhas, mesa ajustável, biblioteca, guias, checagem antes de exportar), revisado, e melhora a linha do tempo.** As v0.24.0 e v0.24.1 foram feitas e testadas só no computador do responsável e não chegaram a ser publicadas; esta versão as inclui. Implementado; não testado nesta sessão.

- Mesa: recolher ferramentas, recolher propriedades e restaurar layout viram botões sempre visíveis no topo (antes ficavam num menu fechado).
- Primeira tela: a área para soltar vídeos fica sempre à vista, com as últimas escolhas salvas (antes escondida embaixo de um texto clicável). Na configuração, os outros formatos aparecem direto e as observações do rascunho ficam abertas.
- Linha do tempo: altura das faixas de vídeo e áudio em P, M ou G (fica guardada), botão "ver tudo", atalhos + − 0 para zoom e rolagem automática até o item escolhido na prévia.
- Esc tira qualquer seleção (pedaço, elemento, corte ou trecho).
- Códigos de erro próprios: edição recusada pela checagem vira M4F-522 e plano inválido na exportação vira M4F-406 (antes os dois apareciam como M4F-1016).
- O histórico guarda o próprio plano depois de validá-lo (antes guardava uma cópia que podia perder campos).
- Biblioteca de mídia gera uma miniatura por vez, para 30 clipes não esgotarem a memória.
- IA no navegador no Brave (issue #72): o app deixa de bloquear o download do modelo pelo número de espaço que o navegador informa (no Brave ele aparece como 2 GB, menor que o real, por privacidade). Tenta baixar e só mostra M4F-1014 se o navegador recusar guardar de verdade; esse erro, antes confundido com falta de placa de vídeo (M4F-1013), agora é reconhecido. A lista de modelos mostra o espaço informado, quais já estão baixados e quais podem não caber. No Criador de Clipes, o aviso mostra a causa real (ex.: M4F-1014) em vez do genérico M4F-1106. Duplicar projeto também não se bloqueia mais pelo número.

## v0.24.1 — 21/10/2026
**Configuração por escolhas, sem formulário obrigatório.** Revisão local após feedback do responsável; publicação pendente.

- Uma decisão por tela: destino, edição, duração, visual e legendas, seguida de revisão com atalhos para alterar cada escolha.
- Cartões grandes, textos destacados e explicações concretas: o que corta, o que preserva e como afeta o vídeo. Sem linguagem metafórica na configuração, no upload e na abertura do rascunho.
- Modos Sem cortes, Natural, Direto e Dinâmico configuram a política de pausas, ritmo e movimento reais. Nenhum campo escrito, select ou slider é obrigatório.
- Fonte, cor, abertura, CTA, movimento e pedidos escritos ficam em seções opcionais. Exemplos dos visuais usam o renderizador existente sobre fundo neutro, sem personagem ilustrado.
- Preferências anteriores são mantidas. Navegar ou clicar novamente no destino não apaga formato personalizado; ajustes fora dos modos prontos continuam identificados como personalizados.
- Revisão dentro do editor não pergunta novamente por cortes ou duração: preserva a montagem e o histórico existentes.
- Decisões e roteiro em `docs/quality/setup-ux-2026-10-21.md` e `docs/quality/acceptance-v0.24.md`.

## v0.24.0 — 21/10/2026
**Direção criativa antes da mídia e primeiro rascunho revisável.** Implementação local; validação editorial com vídeos reais e publicação ainda pendentes.

- Jornada principal Começar → intenção → identidade → ritmo → pedido → vídeos → edição → prévia, com Exportar e Personalizar igualmente acessíveis.
- Briefing versionado e validado controla formato, modelo, tom, ritmo, política de pausas, legenda, tipografia, cor, movimento, transição e CTA. Duração desejada termina em frase completa quando há um limite adequado. Sem fala confiável, preserva a sequência e explica as limitações.
- Preferências locais recuperáveis; briefing guardado no projeto sem remover dados antigos. Revisão de direção preserva cortes, legendas corrigidas, elementos manuais, cenas editadas/apagadas e travas; entra no desfazer. Pedidos por texto mantêm o contexto de produção.
- Mesa com três divisórias redimensionáveis, teclado, Escape, reset, recolhimento, persistência validada e propriedades em drawer em telas médias. O canvas/player mantém sua identidade durante resize.
- Biblioteca com miniaturas locais, metadados, grade/lista, busca e ordenação independente da montagem. Importação e reordenação continuam usando o pipeline existente.
- Guias sugeridas Reels/TikTok/Shorts e margens personalizadas: só na interface, persistidas; não alteram os pixels do canvas nem o MP4.
- Transações de edição validadas antes do histórico; preflight compartilhado recusa fontes ausentes/trechos inválidos antes de exportar. Novos códigos M4F-405, 618, 619, 1016 e 1017 documentados.
- Build de testes compatível com Windows. Nenhuma nova dependência; referências OpenCut usadas conceitualmente, sem copiar código/assets.
- Evidências e pendências em `docs/quality/transformation-progress.md`; roteiro para o responsável em `docs/quality/acceptance-v0.24.md`. ASR sintético nos E2E não comprova qualidade do Whisper real.

## v0.23.1 — 21/10/2026
**Correção da publicação da v0.23.0.** A build da Cloudflare parou por um nome repetido no criador de clipes (TS2451); renomeado. Mesmo conteúdo da v0.23.0. Não testado.

## v0.23.0 — 21/10/2026
**Progresso detalhado em todas as esperas.** Implementado; não testado.

- Toda etapa demorada mostra a porcentagem, quanto tempo já passou e quanto falta, com o nome do que está fazendo em palavras simples.
- Downloads (modelo de legenda, inclusive o de ~1,4 GB do modo Precisa, e a IA no navegador) mostram velocidade (MB/s) e "baixado de total". Se o modelo já estava guardado, aparece "carregando, já guardado neste aparelho".
- Transcrição: trecho atual, minutos de fala já ouvidos e tempo restante (primeiro uma previsão, depois a medida real).
- Etapas sem total conhecido (abrir vídeo, procurar silêncios, preparar o modelo na placa de vídeo) mostram barra andando e o tempo passado; depois de 45 s sem notícia, um aviso de que está demorando.
- Tela de processamento: a porcentagem não volta mais para trás; mostra "Etapa X de 4".
- Exportar: porcentagem, tempo restante e "Fechando o arquivo MP4" no fim. Fechar e abrir o painel não zera o relógio.
- Criador de clipes: progresso por clipe e do lote inteiro, com tempo restante do lote.
- Cópia do vídeo para o navegador, adicionar clipes, pedidos à IA e Armazenamento ganharam o mesmo painel.
- Decisões em `docs/decisions/0024-progresso-detalhado.md`.

## v0.22.1 — 21/10/2026
**Sem campo de link no modo Clipes.** Implementado; não testado.

- O campo "Cole o link" saiu: como o app não baixa de links, ele só confundia. No lugar ficam, sempre à vista, as três formas de conseguir o arquivo (YouTube Studio, pedir ao dono, gravação da live).

## v0.22.0 — 21/10/2026
**Novo modo: Clipes de vídeo longo.** Implementado; não testado. (Publicação reenviada porque a Cloudflare não pegou o primeiro envio.)

- A primeira tela agora tem dois modos: **Editar meus vídeos** (como antes) e **Clipes de vídeo longo**.
- Solte um vídeo de 2 minutos a 2 horas (podcast, aula, live, entrevista). O app transcreve, mede a energia da voz e mostra os melhores momentos, cada um com título, horário, nota e motivos.
- Escolha tamanho (15–30 s, 30–60 s, 60–90 s), quantidade, formato e modelo. Veja cada trecho na prévia e ajuste começo e fim de 3 em 3 segundos, sempre encaixando numa palavra.
- **Baixar pronto** recorta, edita (cortes de silêncio, legenda, título e animações do modelo) e baixa o MP4. **Gerar e baixar os escolhidos** faz vários seguidos. **Abrir no editor** vira um projeto normal, sem transcrever de novo.
- IA opcional reordena os momentos e dá títulos; se falhar, ficam as regras (M4F-1106).
- Link do YouTube: o app explica como conseguir o arquivo (M4F-1105). Não baixa de links.
- A análise do último vídeo longo fica guardada: escolher o mesmo arquivo de novo pula a espera. Aparece em Armazenamento.
- Novos códigos M4F-1101 a M4F-1109. Decisões em `docs/decisions/0023-criador-de-clipes.md`.

## v0.21.1 — 21/10/2026
**Revisão da primeira tela.** Implementado; não testado.

- As faixas da linha do tempo de exemplo passavam da borda da janela; agora ficam dentro, com a agulha no lugar.
- Fundo liso, sem manchas coloridas; janela do editor reta (sem inclinação); botão de escolher vídeos sem brilho exagerado e com cursor de clique.
- Título legível no tema claro.

## v0.21.0 — 21/10/2026
**Primeira tela nova, do zero.** Implementado; não testado. (Publicação reenviada.)

- Abertura com título forte, botão grande "Escolher vídeos" (ou arrastar) e uma prévia de como o editor se parece: modelo animado ao vivo, trilho de abas e linha do tempo com faixas.
- Seções numeradas explicam tudo o que o app faz: como funciona (3 passos), os 8 recursos principais, modelos desenhados ao vivo, privacidade, perguntas frequentes e chamada final.
- Seus projetos salvos aparecem logo abaixo da abertura.

## v0.20.0 — 21/10/2026
**Nada escondido: ações do projeto à vista no topo.** Implementado; não testado. (Publicação reenviada porque a Cloudflare não pegou o primeiro envio.)

- O menu que abria ao clicar no nome do projeto saiu. Agora a barra do topo mostra direto: o nome com um lápis (clique para renomear), **Meus projetos**, **Armazenamento** e **Apagar**, ao lado de Trocar vídeo, Desfazer/Refazer e Exportar.
- Na aba IA, as seções Gancho e "Mudar só um pedaço" já vêm abertas.
- O lápis de corrigir legenda no texto falado aparece sempre (antes só ao passar o mouse).
- Continua recolhida só a "IA opcional (avançado)", marcada como avançada.

## v0.19.1 — 21/10/2026
**Prévia no formato escolhido.** Implementado; não testado.

- Trocar o formato de saída (4:5, 1:1, 16:9) não mudava a forma da prévia: a moldura ficava sempre 9:16 e o vídeo e as letras apareciam esticados. A moldura agora segue a proporção do formato. O vídeo exportado já saía no tamanho certo; era só a prévia.

## v0.19.0 — 21/10/2026
**Menu da esquerda reorganizado, no padrão de CapCut e Canva.** Implementado; os testes automáticos e manuais desta versão ainda não foram executados.

- **Ícones do trilho:** Modelos, Texto, Elementos, Legendas, Mídia, IA, Cores e Versões. Cada aba faz uma coisa só.
- **Texto (novo):** Título, Texto, Chamada e Pergunta prontos; um clique coloca na agulha e já deixa escolhido para arrastar. Antes não havia como adicionar texto pela tela.
- **Elementos (novo):** formas (seta, círculo, retângulo) e emojis em grade, um clique para adicionar.
- **Legendas:** posição (em cima, no meio, embaixo), tamanho, cores de texto, destaque e contorno para todas as legendas, e o texto falado logo abaixo.
- **Mídia:** clipes, formato (vertical/horizontal) e enquadramento juntos, fora do painel da direita.
- **IA:** pedido em texto; gancho e "mudar só um pedaço" em seções recolhíveis na mesma aba (eram as abas Pedido, Gancho e Trechos). Ver [ADR-0022](decisions/0022-menu-lateral.md).

## v0.18.0 — 21/10/2026
**Camadas, onda de áudio real e mover itens na prévia de forma fluida.** Implementado; os testes automáticos e manuais desta versão ainda não foram executados.

- **Mover na prévia (corrigido):** a legenda, o emoji e o título não se moviam. O código pegava a posição inicial com `require`, que não existe no navegador, e emojis e títulos gerados recebiam a posição no formato errado. Agora: clique escolhe, arrastar move, os cantos mudam o tamanho, Shift trava o eixo e o ímã encosta no centro e na área segura. Arrastar uma legenda leva todas as legendas juntas (para tirar do rosto de uma vez). Durante o arraste só a prévia muda; ao soltar, vira uma entrada do desfazer (antes, cada movimento do mouse criava uma).
- **Camadas:** cada texto, emoji ou forma adicionado fica numa camada (faixa) da linha do tempo; a de cima é desenhada por cima. Arraste o item para outra faixa (sempre há uma vazia por cima) ou use "Para cima / Para baixo" no painel. As animações geradas, o vídeo e o áudio têm faixas próprias. Ver [ADR-0021](decisions/0021-camadas-e-edicao-direta.md).
- **Onda de áudio real:** lida das amostras do áudio e desenhada só na parte visível, na resolução da tela. Fica nítida em qualquer zoom, que agora vai até 64×.
- **Arraste mais leve:** a linha do tempo redesenha no máximo uma vez por quadro; as pontas para aparar ficaram com área de pegada maior (para fora do bloco) e uma alça visível; a borda amarela da seleção ficou mais fina.

## v0.17.0 — 21/10/2026
**Linha do tempo de editor de verdade: dividir, apagar, mover, aparar, copiar, recortar, colar e duplicar.** Implementado; os testes automáticos e manuais desta versão ainda não foram executados.

- **Vista Edição (nova, padrão):** a linha do tempo mostra o vídeo final em blocos, um por pedaço, com a forma de onda. Clique seleciona (e leva a agulha até ali); arrastar muda a ordem; puxar as pontas apara ou devolve imagem; a tesoura entre dois pedaços abre o corte para restaurar. A vista **Original** (a gravação inteira com os cortes) continua a um clique.
- **Copiar, recortar, colar e duplicar** pedaços do vídeo (a fala, as legendas e as animações vão junto) e elementos (títulos, números, textos, emojis, formas). Colar entra na agulha. Os pedaços podem ficar numa ordem diferente da gravação e o mesmo trecho pode aparecer duas vezes. Ver [ADR-0020](decisions/0020-linha-do-tempo-edicao.md).
- **Elementos e legendas no tempo:** arrastar na faixa muda quando aparecem; as pontas mudam a duração; o ímã encosta nas emendas e na agulha. O painel do elemento ganhou "Aparece em / Some em", Copiar e Ir até ele.
- **Painel do pedaço:** tempos no vídeo final e na gravação, início/fim por número, zoom só naquele pedaço, dividir na agulha, mover para antes/depois, copiar, duplicar e apagar.
- **Atalhos:** S divide; Delete apaga; Ctrl+C, Ctrl+X, Ctrl+V e Ctrl+D copiam, recortam, colam e duplicam; Esc solta a seleção. Tudo volta com Ctrl+Z.
- **Erros novos:** M4F-518 (ajuste de corte pelos campos com ordem própria), M4F-519 (legenda não copia sozinha), M4F-520 (colar sem ter copiado), M4F-521 (nada selecionado).
- **Correções:** o painel do elemento usava `require` (não existe no navegador) para preencher o texto ao editar e engolia erros de Duplicar/Apagar sem mostrar o código; agora mostra o erro com código. O roteiro da transcrição segue a ordem do vídeo final quando ela muda.

## v0.16.0 — 21/10/2026
**Projetos que não se perdem, volume igual entre clipes, enquadramento na tela e polimento do editor.** Implementado; os testes automáticos e manuais desta versão ainda não foram executados.

- **Recuperação de projetos (achado do QA do PR #55):** a cópia do vídeo era gravada antes das edições, então fechar a aba durante a cópia deixava uma pasta sem dados, mostrada como "Projeto que não abre". Agora as edições (project.json e meta.json) são gravadas primeiro. A lista separa projeto sem a cópia do vídeo (abre e pede o original, M4F-604), resumo perdido (refeito a partir dos dados), **importação interrompida** (cartão próprio e aviso novo M4F-617) e dados realmente danificados (M4F-602, com o motivo). No OPFS, uma gravação que falha não deixa arquivo vazio, e erro de leitura não é mais confundido com "arquivo não existe". O teste do #55 esperava com `waitForFunction` e função async, que passa na hora; o teste novo (`e2e/project-recovery.spec.ts`) usa `expect.poll`.
- **Volume igual entre clipes (#53):** prévia, MP4, adicionar clipes e reabrir usam o mesmo ganho por clipe (mediana da fala, ±9 dB, pico 0,97), sempre calculado do áudio original. Um áudio mais longo que o clipe não vaza mais para o clipe seguinte.
- **Enquadramento na tela:** Preencher a tela ou Mostrar inteiro (com o vídeo desfocado atrás), aproximar, mover e centralizar, para o vídeo todo ou só um clipe. Antes o motor tinha isso, mas não havia controle. "Seguir o rosto" (#54) continua **não implementado**: sem detector de rosto, o recorte fica no centro, e a tela não promete o contrário.
- **Exportação mais rápida:** os quadros são lidos em sequência (`canvasesAtTimestamps`), não com uma busca por quadro.
- **Motion:** o título de abertura pula cumprimentos ("Oi gente, tudo bem?") em vez de mostrar "Oi" gigante.
- **Editor:** avisos com botão para dispensar; "Copiar detalhes" com plano B quando o navegador não deixa copiar; Tab preso dentro das janelas; setas andam um quadro (Shift, 1 s), Home/End; desfazer pelo teclado bloqueado enquanto o app trabalha; trava contra adicionar clipes duas vezes ao mesmo tempo (do PR #55); lista de clipes com as cores do tema (usava variáveis inexistentes) e botão Adicionar acessível pelo teclado.
- **Qualidade (#30):** kit de avaliação cega em [qualidade/avaliacao-cega.md](qualidade/avaliacao-cega.md). Nada nesta versão prova qualidade de motion designer profissional.

## v0.15.1 — 20/10/2026
**QA ampliado, recuperação de arquivos inválidos e smoke do deploy real.**

- Vídeos válidos importam mesmo com arquivos corrompidos no lote, incluindo o primeiro; aviso M4F-108; identificação e cópia corretas após reabrir.
- 100 cenários determinísticos de identidade/tempo/cortes/esquema; testes de limites, arquivos inválidos e persistência.
- Chromium + FFmpeg/FFprobe valida MP4 real em 9:16, 4:5, 1:1, 16:9, vídeo mudo, remoção/reabertura e undo/redo.
- Três presets produzem quadros visivelmente distintos para a mesma gravação; isso não prova excelência artística.
- QA de produção usa o domínio público e verifica o commit realmente implantado. A qualidade do ASR em aparelhos reais, os limites de performance e a avaliação humana continuam pendentes.
- Ver [QA da v0.15.1](QA-v0.15.1.md).

## v0.15.0 — 20/10/2026
**Integração do editor multi-clipe, preservando os projetos e as edições existentes.**

- Adição, reordenação, remoção e recuperação de clipes com IDs estáveis; arquivos do histórico de desfazer/refazer e versões permanecem recuperáveis ao reabrir.
- Transcrição, silêncio, áudio, waveform, legendas e cenas acompanham a nova ordem, sem reaproveitar timestamps de outros arquivos.
- Edição manual continua ancorada à fonte; operações que atravessariam clipes incompatíveis são recusadas com erro, sem perda silenciosa.
- Gravação local OPFS de todos os arquivos, indicador de salvamento fiel, recuperação dos originais por identificação e controle de até 30 clipes / 10 minutos totais.
- Player e MP4 com fontes múltiplas, quatro perfis (9:16, 4:5, 1:1, 16:9), transição de áudio curta (40 ms) e decodificação com proporção nativa.
- Teste E2E com dois vídeos diferentes, validando MP4 via FFprobe, cores da sequência e frequências do áudio via FFmpeg. Testes de regressão de reordenação, remoção, inclusão e histórico.
- O corpus de interpretação alcançou 349/363 (96,1%); holdout separado 12/16 (75%). **Esses números não medem qualidade artística.** Avaliação humana de motion design, modelos de IA em hardware real e publicação Cloudflare precisam de verificação própria.

## v0.14.0 — 20/10/2026
**Frentes 1→4 consolidadas (merge das branches `feat/*` para `main`): projetos, nichos, editor e multi-vídeos/formatos — com correções de regressão e base para finalização.**

- **Projetos e armazenamento (v0.11.0, ADR-0016):** `EditPlan` v6 com `clips/format` e migração v5→v6 (`fill→smart`, `clips: []` condicional, `earlyReturn` via `editPlanSchema.safeParse`); formatos 9:16/1:1/4:5/16:9 (`src/core/formats.ts`); loudness/normalização e correção de `SpliceJoins` (faixas encostadas não mesclam quando há joins); UI de “Meus projetos”/armazenamento pendente para próximo PR.
- **Nichos e inteligência (v0.12.0, ADR-0017):** corpus 300+ pedidos por nicho (`tests/corpus/pedidos-nichos.ts`, ≥12 por `NICHE_IDS`) + `corpus.test.ts`; `Brief v2` com `niche`; `interpret` com `findNiche` sem quebrar `goal/emphasis` legados; threshold temporário 0.4 (46% com regras main, alvo 90% com léxico de nichos completo).
- **Editor completo (v0.13.0, ADR-0018):** `EditPlan` v6 com `edits`, ops manuais (`split/trim/deleteWords`) e M4F-510–517/1014; render puro `layout/frame/captions/emoji/kit` com hit-testing e bounds testados; assembly/retakes; UI de arrasto na prévia adiada.
- **Múltiplos vídeos e formatos (v0.14.0, ADR-0019):** motor multi-clip (`engine/clips`, `assembly`), `sources` e `framing` com `SourceFrame/framingFor`; timeline montada já usada por cortes/legendas/gancho em testes; player/export multi-clip pendentes.
- **Correções:** `tests/schema.test.ts` unificado (framing `smart`), `tests/brief-ops.test.ts` tolerante a `niche:null`, `tests/helpers/recording-ctx.ts` ajustado, `src/media/*` mantido single-clip para `tsc --noEmit` verde, `npm test` 51×1362 verde, `npm run build` ok.

## v0.10.0 — 20/10/2026

**Visual novo, com cara de editor profissional** — a tela inteira foi refeita e agora usa todo o espaço do computador.
- **Primeira tela nova**: a promessa do app, uma área grande para **arrastar o vídeo** (ou clicar e escolher), o aviso de que o vídeo nunca sai do aparelho e exemplos dos modelos desenhados na hora.
- **Tela de "editando seu vídeo"** com os passos (abrir, cortar silêncios, transcrever, montar legendas e estilo), qual está acontecendo agora e a porcentagem.
- **Editor em tela cheia**, como nos editores de vídeo conhecidos: no alto, o nome do projeto, se está salvo, desfazer/refazer e o botão amarelo **Exportar**; à esquerda, as ferramentas em abas (**Modelos, Pedido, Legendas, Gancho, Trechos, Versões, Cores**); no meio, a **prévia grande**; à direita, os **Detalhes** do que você selecionou e **O que mudou** (com Antes/Depois); embaixo, a **linha do tempo** larga, com régua para clicar ou arrastar e **zoom**.
- **Legendas como um texto corrido**: em vez de centenas de linhas, o que você falou aparece como um parágrafo. Clique numa palavra para ir até ela e corrigir ali mesmo; a palavra falada acende enquanto o vídeo toca; o que foi cortado aparece riscado. Vídeos longos ficam em páginas.
- **Galeria de modelos**: cada modelo mostra um quadro de verdade (e se mexe quando você passa o mouse), com etiquetas e filtro (Energético, Vendas, Podcast, Tutorial, Elegante…); os **15 modelos** da v0.9 estão todos lá; o escolhido fica marcado.
- **Área segura do Reels**: um botão mostra na prévia onde os botões do Instagram cobrem a tela.
- **Atalhos**: Espaço toca/pausa, J e L voltam/avançam 1 segundo, Ctrl+Z desfaz, Ctrl+Shift+Z refaz. Clicar na prévia também toca.
- **Tema claro** opcional (botão do sol, no alto); o escuro continua o padrão.
- **Celular e tablet**: prévia em cima, ferramentas numa barra embaixo, sem rolar para o lado.
- A **Precisão da legenda** (Rápida/Precisa, da v0.8) fica logo abaixo da área de soltar o vídeo, em dois cartões; **"Legenda feita com …"** aparece no alto da aba Legendas.
- Tudo o que existia continua lá (pedido por texto, IA opcional, gancho, trechos e travas, versões, cores de uma imagem, cortes, exportar, avisos com código e "Copiar detalhes"). Projetos salvos antes abrem normalmente.
- Roteiro de teste refeito para o novo visual: [roteiro-de-teste.md](roteiro-de-teste.md).

## v0.9.0 — 20/10/2026
Muito mais estilos: agora são **15 modelos** prontos, cada um com letra, cores, animações e jeito de legenda próprios.
- **11 modelos novos**: **Impacto** (vendas: cada palavra num bloco, a falada em vermelho), **Minimal** (tudo em minúsculas, discreto), **Podcast** (selo de podcast no canto, legenda em pílulas, nome de quem fala em destaque), **Tutorial** (passos numerados em círculos, palavra falada sublinhada), **Cinema** (faixas pretas, cor quente, letra clássica), **Jornal** (selo "ao vivo", faixa de manchetes correndo embaixo, tarja com o nome), **Retrô 90** (letra de computador antigo, linhas de TV, "REC" com o tempo), **Turbo** (games: títulos que caem quicando, palavra em degradê), **Datilografia** (a legenda vai sendo digitada numa tira de papel, com cursor), **Marca-texto** (escrito à mão, palavra falada riscada de amarelo) e **Luxo** (preto e dourado, título numa moldura fina).
- **Pedir pelo nome**: escreva "estilo podcast", "template tutorial", "quero algo cinematográfico", "estilo de jornal", "retrô anos 90", "estilo gamer", "escrito à mão" ou "luxuoso" no pedido e o modelo é escolhido. Com a IA ligada, ela também conhece todos os modelos.
- **Tudo o que você já pedia continua valendo em qualquer modelo**: cores da legenda, tamanho, posição, emojis, pedidos por trecho, travas e versões.
- Novas letras para pedir na legenda: "letra pixelada", "letra manuscrita", "letra de máquina de escrever", "de jornal"… e o destaque "com marca-texto".
- Todas as letras novas são gratuitas e livres (licença OFL), vêm junto com o app e só são baixadas quando o modelo é usado. Ver [licencas.md](licencas.md).
- Projetos salvos nas versões anteriores abrem iguais.
- Imagens dos modelos para comparar: pasta `motion4free/templates-v0.9` (uma imagem por modelo: abertura e legenda). Decisão técnica: [ADR-0014](decisions/0014-registro-de-modelos.md).

## v0.8.0 — 20/10/2026
Legenda muito mais certa, principalmente em vídeos longos e gravados no celular.
- **Modelo de legenda maior**: no modo **Precisa** (o padrão), o app usa o *Whisper large-v3-turbo*, um modelo bem maior que o anterior, na placa de vídeo do computador. Ele baixa **cerca de 1,4 GB na primeira vez** (depois fica guardado no navegador). Sem placa de vídeo compatível, usa o *Whisper small* no processador (cerca de 250 MB; demora alguns minutos num vídeo de 2–3 min).
- **Escolha "Precisão da legenda"** embaixo da caixa do vídeo: **Precisa** (recomendada) ou **Rápida** (o modelo pequeno de antes, para computadores fracos ou pressa). Cada opção mostra o tamanho do download. A escolha fica lembrada.
- **Nunca fica sem legenda por causa do modelo**: se o modelo grande não funcionar no seu computador (falta de memória, navegador antigo, internet caiu no meio do download), o app passa sozinho para o próximo e avisa com o código **M4F-307**, dizendo qual modelo fez a legenda. Embaixo do resumo aparece "Legenda feita com …".
- **Menos palavras perdidas ou repetidas** nos pontos em que o app divide o áudio em pedaços: cada pedaço agora ouve um pouco do vizinho, e a palavra da emenda entra uma vez só.
- **Sem frases inventadas**: o app tira frases que o modelo inventa no silêncio (como "Legendas pela comunidade Amara.org") e repetições em laço ("e aí e aí e aí e aí…"); trechos só de silêncio nem vão para o modelo. A fala é sempre tratada como português.
- **Legenda mais junto da voz**: a última palavra antes de uma pausa não fica mais "pendurada" na tela durante a pausa, e a primeira depois da pausa não aparece antes da hora.
- **Medir o acerto**: a página `?avaliar` (para teste) transcreve um vídeo seu, compara com o texto que você colar e mostra a porcentagem de acerto, os erros mais comuns e quanto tempo levou. Ver [ai/avaliar-legenda.md](ai/avaliar-legenda.md).
- Ainda não medido num vídeo real: o ambiente de desenvolvimento não baixa os modelos. O teste do responsável é que vai dizer quanto melhorou.
- Projetos salvos nas versões anteriores abrem normalmente (com a legenda que já tinham).
- Novo código: M4F-307. Decisão técnica: [ADR-0013](decisions/0013-legenda-precisa.md).

## v0.7.0 — 20/10/2026
Testamos o app inteiro do começo ao fim e caprichamos no movimento para ficar com cara de editor profissional.
- **Legenda mais viva**: as palavras entram uma depois da outra com um "pulinho"; a caixa amarela do Pop **desliza** de palavra em palavra junto com a fala; a palavra falada cresce e empurra as vizinhas (as letras não se encavalam mais); palavras importantes ganham um destaque extra; a legenda sai suavemente quando há uma pausa. O contorno das letras ficou mais limpo, com uma sombra suave.
- **Legenda fora dos botões do Instagram**: na parte de baixo da tela, a legenda não passa mais por baixo dos botões de curtir/comentar. E uma legenda nunca termina com uma palavra sozinha.
- **Câmera que respira**: em trechos longos sem corte, o vídeo aproxima devagar (para a imagem não ficar parada); no Pop, o zoom de destaque chega com um "soco" e um tremor curto. "Sem zoom" e "sem animação aqui" desligam isso.
- **Nada em cima de nada**: o título de abertura não repete a mesma frase da legenda; se você pedir legenda em cima, o título desce; os emojis ficam logo acima da legenda e não caem mais em cima do título.
- **Títulos mais bonitos**: no Pop, o gancho alterna amarelo e branco; no Editorial, o título aparece subindo de trás de uma linha invisível, com uma faixa escura suave atrás para ler em qualquer fundo; a barra de progresso ganhou uma ponta brilhante.
- **Estilo novo: Neon** — legenda branca e limpa, poucas palavras por vez, a palavra falada acende em verde neon. Peça "estilo neon" ou toque no cartão.
- **Problemas encontrados no teste e corrigidos**: o exemplo "legenda grande em cima, amarela com contorno preto" deixava o contorno amarelo (agora a legenda fica amarela e o contorno preto); "música de fundo" mostrava também "fundo" em "Ainda não sei fazer"; trocar de estilo dizia "Cores do estilo de volta" mesmo sem imagem e listava a mesma animação como tirada e posta; o nome do estilo vazava do cartão (principalmente no celular); o resumo dizia "1 trechos · 1 legendas".
- **Avisos que antes não tinham código** (ou nem apareciam): vídeo sem som (**M4F-202**), vídeo sem fala (**M4F-306**) e navegador que não gera H.264 (**M4F-403**). Ver [erros.md](erros.md).
- Projetos salvos nas versões anteriores abrem normalmente.
- Roteiro de teste atualizado: [roteiro-de-teste.md](roteiro-de-teste.md).

## v0.6.0 — 20/10/2026
O pedido por texto agora muda muito mais coisas, e a IA passa a ler o pedido inteiro.
- **O seu pedido funciona**: *gancho diferenciado e criativo, legenda verde e amarela, emojis a cada 3 segundos* agora deixa a legenda verde com a palavra falada em amarelo, coloca emojis a cada uns 3 segundos e escolhe para abrir o vídeo uma frase sua diferente da mais óbvia. **Funciona sem IA.**
- **Muito mais coisas que dá para pedir**: qualquer cor da legenda (por nome, como "rosa choque" ou "azul mais escuro", ou por código como #FF00AA), cor do contorno e do fundo, legenda maior ou menor, em cima, no meio ou embaixo, em maiúsculas ou minúsculas, outra fonte, legenda pulando, deslizando ou aparecendo palavra por palavra, quantas palavras por linha; cortes mais rápidos (sem pausas) ou mais calmos; tipo de transição; quanto movimento; ligar barra de progresso, zoom e destaques; gancho em forma de pergunta, de impacto ou criativo.
- **Emojis**: a cada N segundos ou nas palavras importantes, escolhidos pelo que você está falando (💰 dinheiro, 💪 academia, 😴 dormir…), em cima, embaixo, dos lados ou longe da legenda, maiores ou menores, pulando, girando ou flutuando. Saem iguais na prévia e no vídeo final. "Sem emojis" continua valendo mais.
- **"Apliquei" e "Ainda não sei fazer"**: no lugar de "Palavras que não usei", o site mostra o que mudou e, separado, o que você pediu e o app ainda não sabe fazer (por exemplo música de fundo, filtro preto e branco, efeitos 3D).
- **IA mais esperta (opcional)**: a IA no navegador agora tem três tamanhos — **Padrão** (recomendado, baixa ~0,9 GB na primeira vez), **Leve** (para computadores mais fracos) e **Forte** (precisa de placa de vídeo boa). Ela lê o pedido inteiro, mostra uma frase-resumo e diz o que ainda não dá para fazer; se responder errado, o site pede para ela corrigir uma vez e, se continuar errado, usa as regras. Suas proibições continuam valendo mais que a IA. A chave do Google Gemini continua como opção.
- **Pedidos num trecho** usam o mesmo entendimento: "legenda vermelha aqui", "emojis grandes aqui" mudam só aquele pedaço; pedaço travado continua protegido.
- Projetos salvos nas versões anteriores abrem normalmente.
- Novos códigos: M4F-805 (emojis não carregaram), M4F-1012 (IA respondeu errado duas vezes), M4F-1013 (falta memória de vídeo para o modelo de IA). Ver [erros.md](erros.md).
- Roteiro de teste atualizado, com o pedido exato: [roteiro-de-teste.md](roteiro-de-teste.md).

## v0.5.0 — 20/10/2026
Fase 5: ajuste por trecho.
- **Mudar só um pedaço do vídeo**: na linha do tempo há uma faixa nova, "Trechos". Arraste nela para selecionar um pedaço (ou use o botão "selecione a partir de agora" e corrija início e fim). Abre um painel onde você escreve o que quer só ali: "mais calmo aqui", "sem animação aqui", "troca essa animação", "destaque isso" (palavra-chave e zoom com a sua própria fala), "sem zoom aqui", "destaque os números aqui"… **O resto do vídeo não muda**: cortes, legendas e animações fora do pedaço ficam exatamente iguais, e a legenda continua junto com a voz.
- **Travar um pedaço**: "trava esse pedaço" (ou o botão "Travar este trecho") congela aquele pedaço do jeito que está. Depois disso você pode trocar o estilo, fazer outro pedido geral, usar cores de uma imagem ou mexer em cortes em outros lugares, e o pedaço travado continua igual. Mudanças dentro dele são recusadas com o aviso M4F-504; para mudar, toque em "Destravar".
- Os pedaços ajustados aparecem na faixa "Trechos" (azul = ajustado, roxo = travado); clique num deles para ver o que foi pedido, pedir mais coisas ou "Voltar ao normal".
- **O que mudou**: um quadro lista cada mudança (animação que entrou ou saiu e em que segundo, legenda corrigida, estilo, cores, cortes, trechos). Clique numa linha para levar a prévia até ali e use **Antes / Depois** para ver como era no mesmo instante.
- **Versões**: dê um nome e guarde como o vídeo está ("versão calma", "versão pop"). Dá para restaurar (e desfazer a restauração), comparar com a atual ou apagar. As versões ficam salvas com o projeto neste navegador (até 20).
- **Cores de uma imagem sua (opcional)**: escolha uma foto ou logo e as cores de destaque do vídeo passam a ser as dela, sempre com contraste suficiente para a legenda continuar legível. A imagem é lida só no seu aparelho e não é guardada nem enviada; só as cores ficam no projeto. "Voltar às cores do estilo" desfaz.
- Ainda não: mover a frase do gancho para o começo do vídeo (o gancho continua aparecendo como título de abertura).
- Projetos salvos nas versões anteriores abrem normalmente.
- Novos códigos: M4F-504 a 506 (trechos), M4F-605 (limite de versões), M4F-803 e 804 (imagem de referência), M4F-1010 e 1011 (pedido do trecho). Ver [erros.md](erros.md).
- Roteiro de teste de tudo o que existe até agora: [roteiro-de-teste.md](roteiro-de-teste.md).

## v0.4.1 — 20/10/2026
- IA no navegador: corrigido o erro M4F-1006 ("GrammarMatcherInitError") que aparecia logo depois de baixar o modelo. A resposta da IA continua sendo conferida e, se vier errada, o app usa as regras.

## v0.4.0 — 20/10/2026
Fase 4: pedido por texto.
- **"O que você quer?"**: logo abaixo da prévia há uma caixa para escrever o pedido com suas palavras, por exemplo "gancho forte, estilo calmo, sem emojis, destaque os números". Há exemplos prontos para tocar e usar. Ao apertar **Aplicar**, o vídeo muda: estilo, quantidade de movimento, ritmo das animações e o que aparece ou não na tela.
- **O site mostra o que entendeu**: uma lista "Entendi" (estilo, tom, movimento, ritmo, objetivo, público, destaques), o que ficou proibido ("Sem: zoom, números grandes…"), como resolveu pedidos que se contradizem e as palavras que não usou.
- **Proibição sempre vale mais**: "bem animado mas sem efeitos" deixa as animações no ritmo animado, mas sem zoom, sem transições e sem movimento exagerado. Pedir "sem números", "sem zoom", "sem título", "sem barra de progresso", "sem chamada final", "sem texto na tela" etc. tira essas animações, mesmo se você trocar de estilo ou mexer nos cortes depois.
- **Gancho**: o site sugere frases da sua própria fala (nunca inventa) para abrir o vídeo, dando preferência a perguntas, números e palavras fortes. A frase escolhida aparece como título no começo. Escrever "gancho forte" escolhe a melhor sozinho; dá para trocar ou tirar.
- Tudo entra no **Desfazer/Refazer** e fica salvo com o projeto.
- **Funciona sem IA e sem internet** (depois que o site carregou): o pedido é entendido por regras em português.
- **IA opcional (avançado, ainda não testada de verdade)**: dá para ligar uma IA que roda no próprio navegador (precisa de placa de vídeo compatível; baixa cerca de 300 MB na primeira vez, pelo próprio endereço do Motion4Free) ou usar a sua chave gratuita do Google Gemini (só o texto do pedido e um trecho da fala são enviados; o vídeo nunca sai do aparelho; a chave fica só no seu navegador). A IA só completa o que as regras não entenderam e nunca tira uma proibição sua; se falhar, o site usa as regras e avisa.
- Projetos salvos nas versões anteriores abrem normalmente, sem pedido.
- Novos códigos: M4F-1001 a M4F-1009 (pedido e IA). Ver [erros.md](erros.md).

## v0.3.0 — 20/10/2026
Fase 3: estilos e animações.
- **3 estilos bem diferentes para o mesmo vídeo**, escolhidos com um clique logo abaixo da prévia:
  - **Pop**: energético. Letras grandes em maiúsculas, a palavra que está sendo falada aparece numa caixa amarela, flash nos cortes, muitas animações.
  - **Editorial**: elegante, como revista. Letra serifada nos títulos, legenda que "acende" palavra por palavra, movimento lento e poucas animações.
  - **Documental**: sóbrio. Painéis escuros à esquerda, letra técnica, quase sem movimento.
  Trocar de estilo muda letras, cores, animações e ritmo, e dá para desfazer. O vídeo final sai no estilo escolhido, e o estilo fica salvo com o projeto.
- **Legendas maiores e mais fortes**, com destaque na palavra falada e nas palavras-chave (ex.: "segredo", "nunca", "erro").
- **Animações que acompanham a fala**, escolhidas automaticamente pelo que é dito: número grande quando você fala um número ("noventa por cento" vira **90%**), lista quando enumera ("primeiro…, segundo…"), pergunta em destaque, seu nome na tela quando você se apresenta ("meu nome é…"), zoom em frases fortes, transição nos cortes, barra de progresso e chamada final ("Siga para mais"). Cada estilo tem um limite de animações por trecho para não poluir, e a mesma animação não se repete em seguida.
- A lista "Animações neste estilo" mostra o que foi colocado no vídeo.
- **Galeria de estilos**: o link "Ver os 3 estilos lado a lado" mostra as mesmas animações em cada estilo. Imagens de exemplo: [Pop](assets/fase3/pop.png), [Editorial](assets/fase3/editorial.png), [Documental](assets/fase3/documental.png).
- Fontes gratuitas de licença livre, guardadas no próprio site ([licenças](licencas.md)).
- Projetos salvos na versão anterior abrem normalmente (no estilo Pop); para ver as animações novas neles, escolha um estilo.
- Novos códigos: M4F-801 (fontes não carregaram) e M4F-802 (estilo inexistente). Ver [erros.md](erros.md).

## v0.2.0 — 20/10/2026
Fase 2: editor básico.
- **Assistir antes de gerar:** o vídeo editado toca na própria página, com som, legendas e título, desenhado pela mesma função que gera o arquivo final (a prévia usa meia resolução para ficar leve). Substitui a antiga "prévia de 10 s".
- **Linha do tempo:** mostra o vídeo inteiro, com os trechos mantidos (verde), os cortados (listras vermelhas), o desenho do som e as legendas. Clicar num trecho leva o vídeo até ali.
- **Corrigir legendas:** clique no texto da legenda, corrija e aperte Enter.
- **Desfazer cortes:** clique num trecho cortado para restaurá-lo ou para mudar onde o corte começa e termina (botões de ±0,1 s ou digitando o tempo).
- **Desfazer e refazer** qualquer alteração (botões ou Ctrl+Z / Ctrl+Shift+Z).
- **O projeto fica salvo neste navegador:** pode fechar a aba e voltar depois; as edições e o histórico continuam lá. Se o navegador tiver apagado a cópia do vídeo, o app pede para escolher o mesmo arquivo de novo. O vídeo original nunca é alterado e nada é enviado para a internet.
- **Gerar o vídeo não trava mais a página:** a geração roda em segundo plano.
- Novos códigos de aviso/erro: M4F-501 a 503 (edição), M4F-601 a 604 (projeto salvo) e M4F-701 (player). Ver [erros.md](erros.md).

## v0.1.4 — 20/10/2026
- Legendas não partem mais uma palavra em duas (no teste, "cada janela" aparecia como "cadeja" + "anela"). A transcrição agora é feita em trechos de até 28 s cortados nas pausas da fala, em vez de janelas fixas de 30 s que podiam cair no meio de uma palavra; pedaços de palavra que ainda vierem soltos são colados na palavra anterior.

## v0.1.3 — 20/10/2026
- O modelo de transcrição e o runtime agora são baixados pelo próprio endereço do Motion4Free (espelho na Cloudflare, [ADR-0006](decisions/0006-espelho-do-modelo.md)). Quem não alcança o Hugging Face ou o jsdelivr (firewall, antivírus, rede) passa a ter legendas. Se o espelho falhar, o app tenta os servidores originais.
- Novo código M4F-305 para resposta de erro do servidor do modelo; o detalhe do M4F-301 lista cada tentativa.

## v0.1.2 — 20/10/2026
- Detector de silêncio com limiar adaptativo ao ruído de fundo da gravação (antes era fixo em −40 dBFS e não achava pausas em vídeos com música ou ruído). No vídeo de teste de 146 s, os cortes passaram de 0,8 s para 1,8 s; o vídeo já vinha editado, com pausas curtas.

## v0.1.1 — 20/10/2026
- Cada problema mostra um código próprio (`M4F-xxx`), o que aconteceu e um botão "Copiar detalhes" com a versão e o navegador. Catálogo em [erros.md](erros.md).
- Se a transcrição falhar (por exemplo, sem acesso ao servidor do modelo), o vídeo continua sendo cortado e exportado, sem legendas e sem título, com um aviso.
- Falhas de rede informam qual servidor falhou (modelo no Hugging Face ou runtime no jsdelivr).
- Versão do app exibida no rodapé.

## v0.1.0 — 20/10/2026
- Fase 1: escolher vídeo, cortar silêncios, legendas automáticas, título animado, prévia de 10 s e exportação MP4 no navegador.
