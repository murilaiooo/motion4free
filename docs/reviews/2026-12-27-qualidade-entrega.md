# Qualidade do vídeo entregue | 26 e 27/12/2026

## Resultado da candidata 0.48.0

O código f056462 entrou na main pelo PR 198 e foi publicado em 27/12/2026 no commit 7910f4d, que não altera código. Os testes locais usaram uma cópia isolada do repositório no Windows e outra em Linux. O aceite descrito em Limites do aceite ainda não foi feito.

### O que chegou ao arquivo

Repetimos a gravação brasileira de 11,82 s no Chromium com Whisper Base. A transcrição trouxe “O bicho principal da ciência”. Corrigimos “bicho” para “objetivo” na busca, fechamos o projeto e conferimos o texto ao reabrir. Os dois primeiros blocos no SRT e nos quadros do MP4 passaram a mostrar “O objetivo principal” e “da ciência é entender”. O segundo começa em 1,520 s. Outras omissões da transcrição continuaram na amostra. A busca exige um termo inteiro dentro de uma legenda e diferencia acentos.

O MP4 a9e9d6c usa H.264, 1080 × 1920, vídeo de 9,867 s e áudio AAC de 9,920 s. A diferença de duração entre as faixas não mede sincronização labial. Sem rosto na imagem, a detecção exibiu M4F-112 e preservou a escolha “Mostrar inteiro”. Separadamente, na ed6dd14, o detector real centralizou um rosto em imagem estática deslocada. Esse teste não mede acompanhamento em movimento.

### Testes de regressão

No Brave para Windows, a9e9d6c passou em 158 de 163 cenários. Os cinco opcionais abrangem três testes com modelos, a geração de imagens para documentação e o teste no site público. A bateria inclui edição em lote, desfazer, refazer e conferência do SRT baixado. FFmpeg decodificou 20 MP4 sem erro. FFprobe encontrou H.264 nos 20, AAC em 18 e dois sem áudio. Foram 16 verticais 1080 × 1920, dois horizontais 1920 × 1080, um 1080 × 1350 e um quadrado 1080 × 1080. A maior diferença entre durações de áudio e vídeo foi 25,334 ms.

No f056462, o TypeScript, os 2.058 testes unitários em 120 arquivos, o build de produção, a auditoria de licenças e a inspeção dos arquivos passaram. No Brave, repetimos 22 cenários de preferências, transcrição, edição, tradução e preparação do rascunho, todos aprovados. Dois opcionais ficaram fora desse recorte. Não se somam esses 22 à bateria anterior.

Na primeira execução em Linux, as duas traduções falharam com M4F-319. O servidor de testes tinha os arquivos locais, mas o carregador ONNX da tradução consultava diretamente o CDN. O f056462 aplica à tradução o mesmo caminho que a transcrição usa para carregar o runtime. Repetimos os três testes opcionais com modelos reais em Chromium, com arquivos servidos no mesmo endereço do app em 127.0.0.1. Passaram Whisper Base com fala sintética em inglês e tempos por palavra (#171), M2M100 de russo para português com correção e reabertura (#172) e OPUS-MT de inglês para português (#175). A entrada das traduções usa frases de teste. No Windows, a prévia de produção com Wrangler local respondeu HTTP 200 para o app, a configuração do Whisper, a configuração do tokenizer OPUS e o carregador ONNX. Conferimos a abertura das preferências no Brave sem erro de página.

O teste de desempenho de duas horas de fala excedeu 15 s durante um build concorrente. A busca agora reaproveita a distância mínima e a comparação de cada par de frases. Uma execução após essa mudança marcou 10,861 s. É um teste de regressão, sem comparação controlada de hardware ou carga.

O aceite de conversa contínua e as limitações ao fim deste documento continuam válidos. Sem chaves pagas, sem GitHub Actions e sem publicação. Os resultados abaixo são históricos.

## Resultado da candidata 0.47.3

Commit de código 02f99f5 no PR 198. O build de produção, a auditoria de licenças, a verificação dos arquivos e 2.049 testes unitários passaram. No Brave para Windows, a bateria completa de 162 cenários terminou com 157 aprovações, nenhuma falha e cinco testes opcionais ignorados. Três deles (Whisper, OPUS e M2M100) passaram em rodadas específicas anteriores. Os outros dois geram imagens para documentação e verificam uma publicação no domínio público.

FFprobe e FFmpeg verificaram 20 MP4 dessa rodada no Windows. Todos decodificaram sem erro, 16 em 1080 × 1920, dois em 1920 × 1080, um em 1080 × 1350 e um em 1080 × 1080. Os 20 usam H.264. Dois não têm áudio, conforme esperado, e os outros 18 usam AAC. A diferença máxima entre as durações das faixas foi de 25,334 ms. O teste de equalização também passou depois de salvar e reabrir o projeto.

Repetimos o vídeo de 123 segundos no build de produção da 0.47.3. As quatro sugestões tinham títulos diferentes e exibiam “Conferir contexto”. Nenhuma estava pré-selecionada. O app ainda sugere trechos que atravessam assuntos distintos. A melhoria foi sinalizar o risco e evitar que esses trechos entrassem automaticamente no lote.

## Amostras com voz humana

Rodamos o build de produção no Chromium 158 (Linux), com modelos ONNX no processador. Usamos arquivos locais dos modelos e do runtime para isolar o processamento da disponibilidade dos servidores. Não usamos chaves de clientes. O acesso direto do navegador aos servidores externos falhou neste ambiente.

| Gravação | Modelo | Palavras de referência | Trocas | Omissões | Inserções | WER |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| Inglês, 11 s | Whisper Base | 22 | 0 | 0 | 0 | 0% |
| Português brasileiro, 11,82 s | Whisper Base | 23 | 3 | 2 | 0 | 21,7% |
| Mesmo áudio brasileiro | Whisper Small | 23 | 2 | 1 | 0 | 13,0% |
| Mesmo áudio brasileiro | Parakeet v3 | 23 | 1 | 1 | 0 | 8,7% |

O Base trocou “objetivo” por “bicho” e o erro chegou ao MP4. O Small acertou essa palavra, mas manteve erros na segunda frase. O Parakeet teve o menor erro nessa amostra, com uma omissão e uma troca. A taxa de erro por palavra (WER) divide trocas, omissões e inserções pelo número de palavras de referência. Duas gravações curtas não bastam para escolher um modelo universal. A duração do processamento nesta máquina sofre interferência da suíte concorrente.

Para reproduzir, use a gravação [jfk.wav do whisper.cpp](https://github.com/ggml-org/whisper.cpp/blob/master/samples/jfk.wav) e a amostra 10021311324523185658.wav do [FLEURS, Google, pt_br, dev](https://huggingface.co/datasets/google/fleurs/tree/main/data/pt_br) com a referência da terceira coluna de dev.tsv. Combine cada áudio com um fundo de teste em WebM VP8 e Opus. Escolha o idioma da fala, abra /?avaliar, selecione o vídeo e o modelo, cole a referência e execute a medição. Não versionamos as gravações.

## Inspeção dos arquivos

Exportamos também pelo fluxo de edição rápida com o Base. O arquivo inglês passou de 11 s para 8,80 s e o brasileiro de 11,82 s para 9,87 s. Os dois tinham vídeo H.264 de 1080 × 1920 a 30 fps e áudio AAC. O áudio terminou 53 ms depois do vídeo. A diferença entre durações não mede sincronismo labial.

A correlação cruzada dos intervalos de fala detectados no original encontrou os 22 trechos ingleses e os 21 brasileiros em ordem no áudio exportado. A menor correlação normalizada arredondada foi 0,90. Isso verifica continuidade nos trechos reconhecidos, sem garantir que todas as sílabas foram preservadas. Os picos de áudio decodificado ficaram em −2,2 e −7,2 dBFS, respectivamente. Os fundos de teste não permitem avaliar enquadramento de rostos.

A inspeção de quadros por segundo revelou uma chamada automática em português sobre fala inglesa. A correção usa a língua inferida da fala mantida no corte, preserva chamadas manuais e omite a chamada automática quando não há texto correspondente em português ou inglês.

## Tradução

Os testes usaram frases curtas e modelos reais. O OPUS-MT traduziu as duas frases em inglês como esperado. O M2M100 produziu “Boa manhã.” para a saudação russa. O teste troca a saudação por “Bom dia.” e confere o arquivo SRT, os tempos, a persistência e a faixa original. O teste funcional passa mesmo com essa tradução literal. É necessário revisar o texto antes da publicação.

O carregador consultava a existência do tokenizer na versão main antes de baixar os pesos fixados. O worker agora usa a mesma revisão inclusive nessa consulta. Os testes verificam os endereços dos metadados e dos pesos.

## Regressão

Na primeira bateria, a versão 0.47.0 tinha 162 cenários. O Playwright registrou oito falhas. Três comparações de imagens excederam o tempo, duas abas do navegador caíram sob carga, dois modelos não carregaram pela rede e um teste procurou a frase antiga do resumo de transcrição. Os oito cenários passaram em execuções complementares. Mantivemos a tolerância das imagens, aumentamos o tempo de espera para 15 segundos no teste isolado e não atualizamos as referências visuais. A geração opcional de imagens de documentação e a verificação da versão no domínio público ficaram de fora. O teste opcional de tradução OPUS foi executado separadamente.

Na 0.47.1, 2.047 testes unitários passaram. O build de produção, a auditoria de licenças e a verificação dos arquivos passaram. O teste com os dois tradutores confirmou que as consultas usam as revisões esperadas, inclusive as de metadados. A troca entre transcrição local e externa, o retorno ao processamento local sem chave e os atalhos de teclado passaram. A inspeção do MP4 inglês aos 7,5 segundos confirmou “Save it for later” no lugar da chamada em português.

FFmpeg decodificou sem erro os arquivos verificados nos formatos 1080 × 1920, 1080 × 1350, 1080 × 1080 e 1920 × 1080. O vídeo sem áudio continuou sem trilha de áudio. A diferença entre as durações de vídeo e áudio nas exportações verificadas ficou abaixo de 54 ms.

Para repetir os testes com modelos reais, defina M4F_REAL_ASR, M4F_REAL_M2M e M4F_REAL_TRANSLATION como 1, configure CHROMIUM_PATH e rode npm run e2e -- issue171-real-asr.spec.ts issue172-real-m2m.spec.ts issue175-translation.spec.ts --workers=1. São necessários FFmpeg com flite e acesso aos pesos. No Linux, um servidor local entregou os arquivos do modelo com os mesmos caminhos de revisão. Nenhum texto de resposta foi simulado nesses três testes.

## Brave no Windows

O teste rodou em perfil temporário do Brave 159.1.101.68 no Windows, em cópia isolada do repositório, sem alterar o perfil pessoal. Na 0.47.1, duas baterias somaram 157 aprovações, uma falha e três testes opcionais ignorados. O Whisper real transcreveu corretamente a frase sintética em inglês tanto com detecção automática como com o idioma fixado. Os testes de tradução com pesos reais foram realizados no Linux.

A galeria falhou ao gerar duas vezes o mesmo quadro do estilo Foco. Em uma reprodução, 1.026 valores de canal diferiram em até dois níveis de 255. Na 0.47.2, o fundo e as imagens de referência passaram a usar willReadFrequently. Mantivemos o teste de igualdade exata dos PNGs. O exportador e a prévia animada não usam esse ajuste. No Brave, 25 testes de estilos, edição e destaques passaram, um gerador opcional de imagens não foi executado e a comparação exata passou novamente em três de três repetições.

## Seleção de clipes

Montamos um teste adverso de 123,27 segundos concatenando 11 gravações em português do conjunto FLEURS (os 11 primeiros nomes de arquivo em ordem alfabética do recorte de dev usado no teste). Os assuntos mudam abruptamente, sem narrativa contínua. O Whisper Base identificou 213 palavras. Esse teste mede como o app lida com mudanças de assunto, sem medir se um clipe vai prender a atenção do público.

Na 0.47.1, o app propôs quatro cortes, dois com o mesmo título. Um corte combinava método científico, esqui e esporte. A explicação de que o trecho terminava com uma ideia fechada vinha da pontuação no fim da frase. Na 0.47.2, os três títulos eram distintos, duas sugestões pediam revisão e uma ainda estava marcada para exportação. Na 0.47.3, acrescentamos a comparação entre frases vizinhas. O sinal usa palavras de conteúdo e pode errar tanto com sinônimos quanto com repetições. Ele recomenda revisão sem apagar o trecho nem impedir a escolha manual.

A sequência dos arquivos WAV de dev, sem a extensão, foi 10021311324523185658, 10114312680249610589, 10165966771567591302, 10181533133173393073, 10214311447059175309, 10221738448089878097, 10264842099136155935, 10275176137959631739, 10281411371095075004, 10288689224088672788, 1028956226170549330. O vídeo de teste usa VP8 a 15 fps com fundo sólido, áudio Opus, idioma da fala em português e Whisper Base. Abrimos a opção de clipes longos, importamos o arquivo e conferimos os títulos, a seleção padrão e o aviso de revisão. Nenhum provedor externo de IA participou da classificação.

## Limites do aceite

Antes de publicar, ainda é preciso conferir uma gravação contínua de conversa com rostos em movimento, ruído de fundo e variação de volume. Verifique se a boca permanece sincronizada, se o reenquadramento mantém quem fala em cena e se cada clipe preserva o sentido da fala, incluindo condições e negações. Não houve teste com chaves pagas. A 0.48.0 foi publicada antes desse aceite.
