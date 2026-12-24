# Peão Passado

Treinador de xadrez pessoal: análise lance a lance das suas partidas, teoria e armadilhas do seu repertório, e treino feito a partir dos seus próprios erros. Versões para Windows (.exe) e Android (.apk), compiladas automaticamente pelo GitHub a cada mudança.

## Instalar

Abra a aba **Releases** deste repositório e pegue a versão mais recente.

**Windows**
- `Peao-Passado-Setup-…exe`: instala no computador e cria atalho.
- `Peao-Passado-Portatil-…exe`: abre direto, sem instalar.
- O app não tem assinatura digital paga, então o Windows pode mostrar "O Windows protegeu o computador". Clique em **Mais informações → Executar assim mesmo**.

**Android**
- Baixe `Peao-Passado-….apk` no celular e toque para abrir.
- Na primeira vez, o Android pede para permitir a instalação de apps desta fonte (o navegador ou o gerenciador de arquivos). Permita e volte para instalar.

## Atualizações automáticas

- **O app** (telas, análises, treino, teoria) se atualiza sozinho nos dois aparelhos. Ao abrir, ele procura uma versão nova, baixa em segundo plano (cerca de 230 KB) e avisa "Nova versão do app pronta". Se você não tocar em "Atualizar agora", ela entra na próxima vez que abrir o app. Se uma atualização falhar ao abrir, o app volta sozinho para a versão anterior.
- **O aplicativo instalado** muda raramente. No Windows, o instalador (Setup) baixa a versão nova sozinho e instala quando você fecha o app. A versão portátil e o Android mostram um aviso com o botão "Baixar", porque o Android não deixa um app instalado fora da Play Store se reinstalar sem a sua confirmação.
- Em **Ajustes → Versão** aparecem a versão em uso e o botão "Procurar atualização".

Como funciona: cada envio ao ramo `main` gera o pacote do app no ramo `updates`. Uma versão nova do instalador e do APK só é criada quando o campo `version` do `package.json` muda.

## Sincronização

- Cada aparelho busca as partidas direto no Chess.com (ou no Lichess), sem limite de tamanho.
- Com o app aberto, ele confere partidas novas a cada 2 minutos e sempre que você volta para ele, e analisa as novas com o Stockfish.
- Análises e progresso do treino ficam salvos em cada aparelho. Para levar tudo de um aparelho para o outro, use **Ajustes → Sincronizar entre aparelhos** (veja a versão 1.4 abaixo). Vão junto o progresso da Academia e da Biblioteca e os cursos que você criou (Lichess, PGN, PDF, repertório).
- O app já vem com as 2.080 partidas de justdoctor11, 325 análises e o relatório de teoria e armadilhas de 10/11/2026.

## Ficha de treino, foco da semana, coleções próprias e revisão

- **Ficha de treino**: marque os temas (mate em 2, cravada, xeque descoberto e mais 58). Daí em diante o treino só traz esses temas, com séries por dia, até você mudar a ficha. São 9.647 exercícios no app, e "Buscar mais no Lichess" traz outros.
- **Foco da semana**: o app escolhe o erro que mais custa nas suas partidas, propõe o treino e mede só as partidas novas.
- **Coleções próprias**: por tema, coladas (link de exercício do Lichess, FEN ou PGN) ou montadas com o botão "Guardar".
- **Revisão da partida**: resultado com precisão, contagem por tipo de lance e nota por fase, depois lance a lance com "Tentar de novo". Vale também para as partidas contra o computador, que ficam fora das estatísticas.
- **Início mais simples**: um botão de treino; o resto fica em "Todos os treinos".

## Treinos (versão 1.2)

- **Converter a vitória**: as partidas em que você chegou a 85% ou mais de chance de vencer e não venceu. Você joga de novo a partir dali contra o motor.
- **Defenda a posição**: partidas perdidas a partir do momento em que você ficou um pouco pior (entre −1,2 e −4). O objetivo é igualar, empatar ou aguentar 25 lances.
- **Raio-X da peça**: 60 segundos para marcar as peças soltas de cada posição.
- **Puna o erro**: a posição logo depois de um erro seu, jogando do lado do adversário.
- **Curso de finais**: posições essenciais, conferidas com o Stockfish (16 desde a versão 1.4). Com internet, o adversário usa a tabela de finais do Lichess.
- **Seus finais**: os finais das suas partidas em que você errou.
- **Treino de relógio**: partida contra o motor com relógio de verdade e metas de ritmo. No fim, o app confere seus lances.
- **Adivinhe o lance**: revisão ativa dos momentos decisivos de uma partida, com pontuação.
- **Dossiê do adversário**: resumo das partidas públicas recentes do adversário.
- **Plano semanal**: montado com as suas fraquezas, com lembrete diário (Android).
- **Cartão da partida**: imagem para salvar ou compartilhar.
- **Perfil em radar**: seis áreas comparadas com adversários do seu nível.

## Novidades da versão 1.3 (chega pela atualização automática)

- **Análise com prova**: toda afirmação de ganho de material traz a linha do motor e o saldo de material quando as trocas terminam.
- **Zona decidida**: o trecho em que a partida já estava decidida fica marcado e sai da precisão.
- **Momentos críticos**: o motor compara os 2 melhores lances e marca as posições em que só um lance segurava. Isso gera o modo de exercícios "Lance único".
- **Estatísticas**: recordes, aberturas por linha (com tendência e linhas acompanhadas), trocas e tipos de final, e raio-X do relógio.
- **Adversário humano (Maia3, CSSLab/Universidade de Toronto)**: o modelo (cerca de 58 MB com o ONNX Runtime Web) é baixado na primeira vez, do repositório oficial e do jsDelivr, e conferido por SHA-256 antes de rodar.
- **Novos treinos**: Ache o erro, Padrões de mate, quebra-cabeças às cegas.
- **Conforto**: fila de revisão, confirmação de lance com toque duplo, árvore de aberturas do adversário no dossiê.
- **Visual**: vidro, gradientes e transições entre telas. Nos Ajustes, "Simples" desliga os efeitos em aparelhos mais fracos.

## Rótulos confiáveis, Treino de hoje e revisão pós-partida

- **Rótulos conferidos:** depois da análise rápida, os lances marcados (capivarada, erro, chance perdida, brilhante, ótimo) são reanalisados com ~4x mais tempo. As partidas já analisadas são conferidas em segundo plano (as 15 mais recentes) e ao abrir na Análise.
- **Rótulos humanos (Maia):** com o Maia baixado, uma "chance perdida" que menos de 10% dos jogadores do seu nível achariam vira "chance difícil" e deixa de contar como erro; lances ótimos e brilhantes que quase ninguém acharia ganham o selo "lance raro".
- **Treino de hoje:** uma sessão misturada de ~15 min (revisões vencidas, exercícios dos seus erros, repertório, capivaradas e uma punição), no Painel e na aba Treino.
- **Revisão pós-partida:** 3 posições da última partida (seu lance mais caro, o momento crítico e a sua melhor ideia ou a punição do erro do adversário).
- **Aberturas:** no Repertório, uma página por abertura frequente com ideias, planos, tendência de resultado e os seus erros nos 15 primeiros lances, com treino só desses erros.
- **Teste de fumaça no Windows:** a compilação abre o .exe e confere xadrez, motor, fontes e abas antes de publicar.

## Academia (nova aba)

- **Qual é a capivarada?**: dois lances da mesma posição das suas partidas, um deles foi o erro que aconteceu. Ache qual e veja por que perde.
- **Memória**: a posição aparece por 5 a 20 segundos, some, e vêm três perguntas (onde estava uma peça, quantos peões, o que havia numa casa).
- **Calcular ou jogar rápido?**: a partir dos momentos críticos, decida se a posição pede cálculo; o app mostra quanto tempo você gastou ali e compara seu tempo médio em lances críticos e tranquilos.
- **Biblioteca de táticas**: 3.452 puzzles do banco aberto do Lichess (CC0) por tema, com rating de puzzles próprio e o tema "Para você" tirado dos seus erros.
- **Aulas**: 12 aulas escritas para o app, ordenadas pelos seus pontos fracos, cada uma com um exemplo das suas partidas e um treino para praticar.
- **Você e o seu nível**: em quantas partidas você foi melhor que o adversário em precisão, capivaradas, abertura, finais e relógio.
- **Relatório para o treinador**: resumo em texto para copiar, salvar ou compartilhar, com posições-chave e link de análise.
- **Análise em fila** e **contas combinadas** (Chess.com + Lichess nas estatísticas e treinos; os gráficos de rating seguem só a conta principal).

## Widget novo e atualizar sem perder dados

- **Widget**: fundo em degradê roxo, a chama acesa com os seus dias de ofensiva e a frase do dia de um enxadrista (Tartakower, Lasker, Tal, Capablanca, Fischer, Kasparov, Carlsen e outros; a mesma do Painel). Troca de frase sozinho à meia-noite, sem abrir o app. Linhas, exercícios e perguntas da Biblioteca contam para a meta diária e para a ofensiva.
- **APK com assinatura fixa**: até a versão 1.4.2 cada APK saía com uma chave diferente, e o Android só aceitava instalar depois de desinstalar o anterior (o que apagava os dados do aparelho). A partir da 1.4.4 todos os APKs saem com a mesma chave, guardada no segredo `ANDROID_KEYSTORE` do repositório, e instalam por cima mantendo tudo. A passagem da 1.4.2 para a 1.4.4 ainda pede desinstalar uma vez: sincronize antes (veja abaixo).
- **Antes de desinstalar ou trocar de aparelho**: em **Ajustes → Sincronizar entre aparelhos**, confira que o último horário de sincronização é de agora. Depois de instalar, cole o mesmo token e espere a primeira sincronização trazer tudo de volta.

## Cursos de abertura, revisão FSRS, ginásio de finais e Stockfish 19

- **62 cursos de abertura** (Biblioteca → Aberturas): ideia, planos, linhas principais, o que você vai enfrentar, armadilhas, erros reais e todas as variantes com nome. Os textos estão em `data/aberturas/*.txt` e são próprios. As porcentagens vêm do banco aberto do Lichess (CC0), entre 1200 e 2400. `node scripts/cursos-gerar.cjs <pasta>` monta `data/aberturas.json`.
- **Aulas interativas nos 62 cursos**: desafios do treinador, ideias criativas e partidas-modelo. Os textos são próprios (`data/aulas/` e `data/aulas-abertura.cjs`); as partidas vêm do banco de mestres do Lichess e as avaliações, do Stockfish 19.
- **Enciclopédia**: 3.865 linhas com nome, com busca por nome, código ou lances.
- **Revisão FSRS**: erros, repertório e cursos usam o mesmo agendador (`src/revisoes.js`). O progresso antigo é aproveitado na primeira revisão de cada item. Em **Ajustes → Revisões** dá para escolher mais leve ou mais firme.
- **Ginásio de finais** (Descobrir → Finais): posições geradas por `scripts/finais-gerar.cjs` e conferidas uma a uma na tabela de finais do Lichess.
- **Stockfish 19** (lite, um núcleo): 200 partidas a 220 ms por lance contra o motor anterior, 47 vitórias, 127 empates e 26 derrotas. Vale para quem instala a versão nova do aplicativo.

## Biblioteca (nova aba)

Livros e cursos interativos no estilo do Chessable, com revisão espaçada. No celular a aba aparece como "Livros" na barra de baixo.

- **Livros que vêm no app**: os 4 volumes do Xadrez Vitorioso, o Meu Raio-X e o Xadrez Lógico (as 33 partidas comentadas, com desafios nos lances-chave).
- **Aprender e revisar**: cada linha é aprendida jogando os lances, com os comentários do autor. Depois ela volta para revisão em 4 horas e, daí em diante, quando você está perto de esquecer (FSRS): o intervalo é próprio de cada item e cresce com os acertos. Exercícios, perguntas e "toque nas casas" entram na mesma revisão.
- **Meta do dia e sequência**: meta de lances por dia (15, 30 ou 60), dias seguidos, treino extra e resumo no fim de cada sessão.
- **Estudo do Lichess**: cole o link de um estudo público ou não listado (busca automática no app de computador) ou o PGN dele. Capítulos, variantes, comentários, setas e casas coloridas viram lições.
- **PGN ou repertório**: cada variante do PGN vira uma linha para treinar, do lado escolhido.
- **Montar no tabuleiro**: jogue os lances do seu repertório e salve cada linha, com setas verdes para o que já está guardado.
- **Das suas partidas**: as linhas que você mais repete nas aberturas, com o seu aproveitamento em cada uma.
- **Livro em PDF** (só dentro do app Claude): o Claude lê o livro em partes, com as imagens das páginas para entender os diagramas, e monta capítulos, partidas, variantes, exercícios e perguntas de revisão. Dá para estudar durante a conversão, pausar e continuar. Lances ilegais são cortados; confira as posições lidas de diagramas.
- Os cursos e o progresso são salvos no aparelho e na sua conta Claude.

## Rota 2200: blitz e rapid

Um caminho para cada ritmo, lido só das partidas daquele ritmo (com menos de 8 analisadas, usa todas e avisa).

- **Diagnóstico**: o tipo de lance que mais escapa, ação ou calma comparada com os adversários, relógio e vitórias perdidas. Só aparece diferença que a amostra sustenta.
- **Plano de cada abertura**: o que a posição pede, o que não combina, a ruptura e quantas vezes você a joga (`src/planos.js`).
- **Reconhecimento**: a mesma série de 20 posições, em dias diferentes, até acertar 18 em até 6 segundos cada.
- **Cálculo**: a linha inteira sem mover as peças.
- **Ação ou calma?**: posições das suas partidas em que o tipo de lance decidiu.
- **Prova** a cada 4 semanas: 20 posições sem dica, com estimativa e margem. É um rating de exercícios, não de partidas.

## Repertório adotado e cursos completos

- **Colocar no repertório**: em cada curso de abertura. As linhas entram no treino de repetição espaçada e as posições da abertura substituída saem (`src/adota.js`). Sincroniza entre aparelhos.
- **Cursos completos**: Índia do Rei, Najdorf, Escocesa (com o Gambito Escocês e o Göring) e Blumenfeld, divididos pelo sistema do adversário (`data/completos/`). Todas as linhas foram conferidas no Stockfish 19.

## Várias contas e seta de voltar (versão 1.6)

- **Barra do celular:** Repertório e Exercícios ganharam botão próprio na barra de baixo, com os mesmos ícones do computador. São sete botões do mesmo tamanho.
- **Várias contas:** Ajustes → Conta reúne uma conta principal e quantas outras quiser, do Chess.com e do Lichess, em qualquer mistura. O app lê só as partidas públicas pelo nome de usuário e nunca pede senha.
- As partidas das contas ligadas entram juntas em treinos, erros, aberturas, hábitos e estatísticas. O rating segue a conta principal, porque cada site calcula o seu de um jeito. Cada conta pode ser desligada, removida ou promovida a principal.
- A primeira leitura traz o histórico inteiro, continua de onde parou se a internet cair, e depois busca só as partidas novas. A lista de contas acompanha a sincronização entre aparelhos.
- A lista de partidas filtra por conta e mostra de qual conta é cada uma. Números ganhou o quadro "Suas contas".
- **Relógio das partidas:** o tempo de cada lance passou a ser lido nas partidas sincronizadas. As antigas são completadas aos poucos, uma vez por conta.
- **Seta de voltar do Android:** fecha o que está aberto por cima, depois volta à página anterior na mesma altura da rolagem. No Início, dois toques saem do app. Precisa do APK 1.6.0, instalado por cima do atual, porque a seta é tratada na parte nativa.

## Jogar online, visual novo e mais insígnias

- **Jogar online**: partidas de verdade pela API pública de tabuleiro do Lichess, com a conta da pessoa. Procurar adversário (a partir de 5+5, regra do Lichess), desafiar um amigo em qualquer ritmo, jogar com o robô do Lichess, receber desafios, pré-lances, escolha da peça na promoção, empate, pedir para voltar o lance, desistir, pedir a vitória quando o adversário some, religar sozinho e revanche. A chave fica só no aparelho, fora da sincronização. O motor do app para durante a partida.
- O Chess.com não oferece jogo por outros aplicativos, então essa opção abre a página do site.
- **Visual e movimento** refeitos pelas medidas do WhitePawn 2.17: botões com altura, folhas que se puxam para baixo, quadrados de ação, cartões e barra.
- **Insígnias** de cursos, fundamentos e padrões (`src/insignias.js`). As de padrões mostram a posição real do mate.
- **Desempenho**: a troca de tela não força mais o navegador a redesenhar a tela antiga.

## Novidades da versão 1.5

Chegam pela atualização automática, sem reinstalar.

- **Corrida**: 3 minutos e 3 vidas com os seus próprios erros, do mais fácil ao mais difícil. A cada 5 acertos seguidos você ganha 10 segundos. O relógio pausa quando você sai da aba.
- **Lances candidatos**: em posições difíceis das suas partidas, você lista de 2 a 3 lances no tabuleiro, escolhe um e o motor revela as melhores linhas. Treina o hábito de comparar opções antes de jogar.
- **Você primeiro**: antes de abrir o motor, você percorre a partida, marca onde acha que errou e escreve o que aprendeu. O app compara com o motor e dá uma nota à sua autocrítica.
- **Guia de treino**: lê os erros das suas últimas 40 partidas analisadas (fundamentos, táticas, mates, aberturas, furos no repertório, estratégia, finais e relógio), mostra o que mais custou pontos e monta os passos: refazer os seus erros, treinar o tema e ler a aula.
- **Nome dos golpes**: o guia diz se o que mais custa é peça pendurada, garfo, cravada, desvio e outros temas. O acerto das regras contra os exercícios do app sai com `node scripts/confere-temas.mjs`.
- **Erros do seu nível**: com o Maia baixado (58 MB, opcional), os erros que jogadores do seu rating costumam evitar vêm primeiro no treino.
- **Análise em paralelo**: no computador, até três motores dividem as posições de cada partida. No celular segue um só.
- **Ofensiva**: 1 exercício ou 1 revisão no dia já conta.
- **Abertura rápida** (aplicativo 1.4.6): artes e sons ficam em arquivos separados e só carregam quando aparecem.
- **Painel reorganizado**: só o que fazer agora, em cerca de 3 telas: saudação, o plano de hoje (meta de exercícios num anel e as tarefas do dia), Desafios da semana, a última partida, as 3 prioridades de treino, o rating compacto e o prestígio. As estatísticas foram para a aba Números, agrupadas por tema.
- **Desafios da semana**: 3 missões por semana (uma de partidas, uma de treino e uma de hábito), sorteadas a cada segunda-feira. Cada uma vale 60 XP, e completar as três dá mais 60.
- **Conquistas** (aba própria): 65 insígnias, sendo 52 com até cinco níveis (bronze, prata, ouro, platina e diamante) e 13 raridades, como En passant, Mate do pastor, Rei guerreiro e Xeque perpétuo. Cada nível dá XP, e o XP sobe o prestígio pela escada das peças: Peão, Cavalo, Bispo, Torre, Dama e Rei. Depois do Rei, cada 3.000 XP vale uma promoção. Visual em vidro translúcido com desfoque, comemoração a cada insígnia e promoção, e sincronização entre aparelhos.

## Novidades da versão 1.4

Chegam pela atualização automática, menos o widget, que precisa do aplicativo 1.3.0 (novo instalador e novo APK).

- **Repertório com repetição espaçada**: o app monta o repertório com as suas 500 partidas mais recentes. Entram as posições dos 10 primeiros lances em que você esteve pelo menos 3 vezes, com o lance que você costuma jogar. Acertou, a posição volta quando você está perto de esquecer (FSRS); errou, volta na mesma rodada. São 8 posições novas por dia. Quando a análise mostra que o seu lance habitual perde pontos, o treino pede o lance do motor e explica por quê.
- **Finais**: 7 lições novas (rei na 6ª, oposição para defender, ruptura de peões, bispos de cores opostas, defesa Vančura, mate com dois bispos, mate com bispo e cavalo). Com a tabela do Lichess, cada lance seu é conferido: perfeito, mais lento ou erro. O app guarda a sua melhor marca.
- **Onde você perde pontos** (aba Números): fase a fase, a sua precisão e a chance de vitória entregue por partida, contra os seus adversários nas mesmas partidas. A diferença é convertida em pontos de rating, com margem de 95%, e dá para separar adversários mais fracos, parecidos e mais fortes.
- **Deslizar entre as abas** no celular (pode desligar nos Ajustes).
- **Sincronizar entre aparelhos**: treinos, repertório, análises e partidas vão para um Gist secreto da sua conta do GitHub. Crie um token *fine-grained* só com a permissão **Gists: Read and write** e cole o mesmo token no PC e no celular. O token fica só no aparelho.
- **Lembrete do dia** (Android): diz a sua ofensiva e quantas posições do repertório há para treinar. Não toca no dia em que você já treinou.
- **Widget** (Android, aplicativo 1.3.0): sequência de dias, meta de hoje, revisões do repertório e a última partida. Para pôr na tela inicial, toque e segure na tela inicial → Widgets → Peão Passado.

## Desempenho (atualização 10)

O trabalho pesado de xadrez (reproduzir cada partida, contar lances legais, conferir sacrifícios e as linhas do motor para o treino, o repertório e os tipos de mate) roda num processador em segundo plano (Web Worker), fora da tela, e o resultado fica guardado no aparelho. Na tela só se montam os dados prontos, em pedaços curtos.

Medido num celular intermediário simulado (CPU 4× mais lenta), navegando pelas abas por 1 minuto:

| | antes | primeira abertura depois da atualização | aberturas seguintes |
|---|---|---|---|
| maior travada | 12,5 s | 0,19 s | 0,11 s |
| tempo total travado | 43,6 s | 0,9 s | 0,17 s |

Os resultados (classificação dos lances, treino, repertório, mates) foram conferidos partida a partida contra o cálculo antigo: idênticos nas 325 partidas analisadas.

## Compilar localmente (opcional)

- Windows: `npm ci` e `npm run dist:win` (o resultado fica em `release/`).
- Android: `npm ci`, `npm run android:prepare` e depois `cd android && ./gradlew assembleDebug` (precisa do Android Studio/SDK e Java 17).
- Testar no computador sem instalar: `npm start`.

## Componentes de terceiros

- Stockfish 19 (GPLv3), motor de xadrez, via pacote `stockfish` 19.0.2 (WebAssembly, github.com/nmrugg/stockfish.js). Licença em `vendor/engine/LICENCA-GPL3.txt`.
- ts-fsrs 6.0.1 (MIT) e srs-kit 1.0.1 (BSD-3-Clause), da Open Spaced Repetition. Licenças em `vendor/lib/LICENCAS-fsrs.txt`.
- chess.js (BSD-2-Clause).
- Peças cburnett de Colin M.L. Burnett (GPLv2 ou posterior), via chessground.
- Peças Merida de Armando Hernandez Marroquin (GPLv2 ou posterior), Chessnut de Alexis Luengas (Apache 2.0), Fantasy e Spatial de Maurizio Monge (MIT), Staunty, Maestro e Cardinal de sadsnake1, California de Jerry S. e Caliente de avi (CC BY-NC-SA 4.0, uso sem fins comerciais, com crédito), todas copiadas do repositório lichess-org/lila (`vendor/pieces/`).
- Peças, tabuleiros e sons do Chess.com (`vendor/chesscom/`): propriedade do Chess.com, usados com autorização, sem fins comerciais e sem vínculo oficial. Não são de licença livre; veja `vendor/chesscom/LEIA-ME.txt`.
- Visual, peças, tabuleiros, personagens, retratos, Loja do Otto, sons dos pacotes, ícones, capas e coleções de exercícios do WhitePawn (`vendor/whitepawn/`): propriedade do WhitePawn, usados com autorização, para fins pessoais e educacionais, sem comercialização e sem vínculo oficial. Não são de licença livre nem podem ser redistribuídos; veja `vendor/whitepawn/LEIA-ME.txt`. As coleções foram montadas por mono424.
- Peças Moderno (`scripts/pieces-moderno.mjs`) e Lance: desenhos originais deste app.
- Tabela de finais: API pública do Lichess (tablebase.lichess.ovh), consultada durante o uso.
- Maia3 (modelo e lista de lances) do repositório CSSLab/maia-platform-frontend (GPLv3), baixado sob demanda. O projeto Maia2 é MIT.
- ONNX Runtime Web 1.23.2 (MIT), baixado sob demanda do jsDelivr.
- Fontes Geist e Geist Mono (SIL Open Font License 1.1).
- Nomes de aberturas: base `lichess-org/chess-openings` (CC0).
- Puzzles da Biblioteca de táticas e da Ficha de treino: banco de puzzles do Lichess (database.lichess.org, CC0).
