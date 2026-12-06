---
name: edit-pro
description: Edição "Edit Pro" para vídeos verticais 9x16 de tutorial/explicação em que o usuário (Lúcio) fala para a câmera, montada em HyperFrames. Mundo preto e vermelho neon com chão de grade, gancho de impacto (palavras batendo, instrumento que estilhaça), o apresentador aparece pouco (~30%) num card que gira em 3D, o resto são interfaces vivas (DAW, piano roll, sampler, bibliotecas, editor MIDI) trocando a cada 1–2 s, ícones voando em profundidade, linhas de luz ligando uma coisa a outra, legenda Montserrat com palavra-chave gigante em degradê, câmera com "soco" nas palavras-chave, efeitos sonoros e trilha synthwave baixa. Todo vídeo sai em DOIS formatos: REELS (CTA de seguir no meio + "comenta PRODUÇÃO" no fim) e ANÚNCIO ("clique em saiba mais"). Também escreve o roteiro antes da gravação, quando o usuário pedir. Use quando o usuário pedir "edit pro", "estilo editpro", "igual ao vídeo do VST", mandar uma gravação dele para editar nesse estilo, ou quiser a versão Reels e anúncio de um vídeo. Para tela dividida com a cabeça recortada use apresentador-split; para pixel art use lucio-3d-short; para decupar um vídeo use rea-video.
---

# Edit Pro: interfaces vivas + apresentador em 3D

Resultado: dois mp4 1080×1920 (Reels e Anúncio), cada um em versão alta e `_celular`, acelerados 1,2x, voz a -14 LUFS. Feito em **HyperFrames** (HTML + GSAP, renderizado em vídeo). A referência de estilo é `editpro01.mp4` (vídeo de referência de estilo, já removido do disco; o estilo está descrito nesta skill e em `referencias/`), mas o resultado NÃO copia a referência: a cor é o vermelho do canal e o gancho é próprio.

**Estado:** primeiro vídeo aprovado em 27/11/2026 ("tá perfeito"): o VST, em `G:\CLAUDE LÚCIO\edit-pro\projeto_vst-hyperframes` (renders `VST_REELS*.mp4` e `VST_ANUNCIO*.mp4`). O `modelo/` desta skill é uma cópia desse projeto sem as mídias pesadas.

## Leia antes de começar
- `referencias/licoes.md`: o que o usuário corrigiu em cada versão. **Sempre.**
- `modelo/assets/kit.js` (peças: `TextoG`, `Painel`, `Tag`, `Chip`, `Cursor`, `Cantos`, `Brilhos`, ícones, câmera com socos) e `modelo/assets/cenas.js` (gancho, legenda, cenas, `Orbita3D`, `Liga`, CTAs). Reaproveite; troque só o conteúdo.
- Skill `hyperframes` para o contrato de render e os comandos (`check`, `snapshot`, `render`).

## Formatos: todo vídeo sai em DOIS (decisão do usuário, 27/11/2026; CTAs variáveis, 02/12/2026)
Não pergunte se vai ter anúncio: **sempre** entregue os dois, do mesmo projeto (`node tools/build.mjs reels|anuncio`). O que muda por vídeo é a **variante de CTA** (ver `pixel-art-short\tecnicas\roteiro.md`, seção "CTAs"): o REELS pode ser **com comentário** (PRODUÇÃO ou LN) ou **só seguir** (sem CTA final; o fecho fecha sozinho), e o ANÚNCIO leva só o CTA final. Pergunte só a variante, uma vez, na etapa 0 (ou ao receber a gravação). **Todos os CTAs são áudios prontos em `G:\CLAUDE LÚCIO\CTA'S`** (`CTA SEGUIR`, `CTA PRODUÇÃO`, `CTA ANÚNCIO`; o `CTA LN` ainda vai ser colocado). A palavra vem do tema: **automação → LN; produção musical em geral → PRODUÇÃO**; não se pergunta. O CTA de seguir é fixo e entra sempre no Reels.

| | **REELS** | **ANÚNCIO** |
|---|---|---|
| CTA de seguir | sim, depois da primeira explicação completa (bloco 3, ~20 s no roteiro; no VST, depois de "...programa de produção ou gravação", ~11 s do vídeo final) | não |
| CTA final | "comenta PRODUÇÃO" (tema produção musical) ou "comente LN" (tema automação), **ou nenhum** na variante só seguir | só no fim: `CTA ANÚNCIO` ("clique em saiba mais", aula gratuita) |
| Arquivos | `<NOME>_REELS.mp4` + `_REELS_celular.mp4` | `<NOME>_ANUNCIO.mp4` + `_ANUNCIO_celular.mp4` |

Áudios dos CTAs (voz dele, gravada no celular). **A fonte oficial agora é `G:\CLAUDE LÚCIO\CTA'S`** (`CTA SEGUIR.mp4`, `CTA PRODUÇÃO.MP3`, `CTA ANÚNCIO.mp4`; `CTA LN` pendente); copie de lá para o projeto. Cópias antigas em `referencias/ctas/` (e `modelo/cta/`):
- `cta_seguir.mp4` (5,8 s): "Se chegou até aqui e tá curtindo o conteúdo, não esquece de me seguir dessa moral."
- `cta_producao_reels.mp3` (10 s): "Se você quer aprender isso e muito mais do absoluto zero, comenta PRODUÇÃO e olha o teu direct, que até em 7 dias você vai estar fazendo o seu primeiro som."
- `cta_anuncio_saiba_mais.mp4` (15 s): "...eu preparei uma aula totalmente gratuita... Clique em saiba mais e eu te vejo do outro lado."

Os CTAs entram **só em texto** (ele não aparece): blocos de texto cinético trocando a cada 1,5–2,5 s com interface desenhada. Seguir: print do perfil dele (`assets/img/insta_perfil.png`, sem "Seguido por", sem barra de status, sem destaques) num card 3D, botão azul "Seguir" desenhado por cima do "Seguindo" e clicado pelo cursor. Produção: caixa de comentário digitando PRODUÇÃO, notificação de direct, calendário de 7 dias, "PRIMEIRO SOM". Anúncio: contador 0→100%, ingresso "AULA GRATUITA", instrumentos com X, botão SAIBA MAIS. Se ele mandar um CTA novo, transcreva (`hyperframes transcribe --engine parakeet`) e monte no mesmo padrão.

## Autonomia e aprovações
Ele quer que você execute. Pare só para: (0) o roteiro, quando ele pedir para escrevê-lo (etapa 0), (1) o plano de cenas (tabela fala → cena → o que aparece), (2) a prévia em vídeo. Correção pedida depois da prévia já autoriza a nova prévia. Use a fala dele palavra por palavra.

## Fluxo
0. **Roteiro (antes da gravação; decisão do usuário, 02/12/2026).** Em geral ele pede o roteiro primeiro, grava a voz ou o vídeo seguindo o texto e só depois manda o material para eu editar. Se ele já chegar com a gravação, pule para a etapa 1.
   - **Pergunta de abertura:** "Você já tem a ideia do roteiro (rascunho com o porquê de cada ponto) ou quer me dar só o tema para eu pesquisar?". Com rascunho, ele é a matéria-prima; eu só confiro, encaixo e enxugo.
   - **Siga `G:\CLAUDE LÚCIO\.claude\skills\pixel-art-short\tecnicas\roteiro.md`** (o mesmo das skills `pixel-art-short`, `apresentador-split` e `lucio-3d-short`): perguntas iniciais (contexto histórico: padrão não; variante de CTA; falando ou só voz), ideias, pesquisa com fontes, estrutura de 8 blocos, tabela de blocos, Texto para o locutor (texto normal, sem barras nem marcas de ritmo, que é do locutor; linha em branco entre blocos, MAIÚSCULAS e ♪).
   - **Tamanho:** cerca de 70 s no vídeo final. Como o render é acelerado 1,2x, a fala crua pode ter até ~84 s (~250 palavras). O fecho deixa o gancho para o CTA.
   - **CTAs:** os áudios fixos (ver "Formatos") **não entram no roteiro**; marque o lugar com ♪ e a duração e deixe uma frase de transição. Se ele quiser falar o CTA no roteiro, ele entra no texto.
   - **Aqui, a coluna "o que a tela mostra" vira interface:** qual interface (DAW, piano roll, sampler, biblioteca, editor MIDI), **quem aparece** (Lúcio no card ou só interface; meta ~30% / ~70%) e a palavra-chave gigante da legenda. Já saia pensando no que o gancho estilhaça ou bate na tela.
   - **Só voz:** os ~30% do card viram interface ou texto cinético, e eu aviso antes de montar.
   - Depois que ele mandar a gravação, a fala real manda: transcreva, alinhe e, se ele mudou algo, o plano de cenas segue o que foi dito, não o roteiro.
1. **Gravação → roteiro.json.** Transcreva com tempo por palavra e alinhe (mesmo processo da skill `apresentador-split`, passos 1–2: whisper/parakeet + alinhamento forçado + corte de respiros). Saída: `roteiro.json` com `palavras`, `legenda` (grupos de 1–3 palavras com `ws`), `cortes` (`out0`, `src0`, `src1`) e `planos` (cena, `ini`, `fim`, `ev` = palavra-chave → tempo), mais `voz_cortada.wav`. Exemplo completo: `modelo/exemplo_roteiro.json` (gerado por `tools/planos_exemplo.mjs`). Corrija nomes que a transcrição erra (ex.: "destacados" → staccato).
2. **Plano de cenas.** Cerca de 30% do tempo com ele no card (opinião, virada, "a verdade"), 70% interfaces. Gancho próprio de impacto nos primeiros ~5 s. Algo novo a cada 1–2 s. Mostre a tabela e espere o ok.
3. **Projeto.** Copie `modelo/` para a pasta do vídeo, ponha `assets/rosto.mp4` (gravação), prints em `assets/img/`, ajuste o caminho do roteiro e da voz em `tools/build.mjs` e `tools/mix.mjs`, e escreva as cenas novas em `assets/cenas.js` (registre em `window.CENAS`). Cenas com ele entram em `COM_LUCIO` no `build.mjs`.
4. **Visual (regras que ele aprovou):**
   - Paleta: preto `#060203`, vermelho `#FF1E2D`/`#C80F1E`, toque laranja `#FF5A2A`, verde `#2EE07A` para "pronto/ok". Fonte Montserrat embutida (`assets/fonts`, @font-face).
   - Texto em degradê sempre em SVG (`TextoG`, `text-anchor="middle"`), nunca `background-clip`.
   - Legenda: palavras comuns ~46–50 px, palavra-chave até ~112 px em largura útil de ~700 px, centralizada, com enfeite (flare, onda, risco, caixa, glitch).
   - Profundidade: `Lucio()` já gira o card em 3D; `Orbita3D` põe ícones em camadas (z<0 atrás do card, afastados para fora); `Liga` liga dois elementos com curva de luz e pulsos.
   - **Área segura do Instagram (regra fixa, 03/12/2026):** textos, legendas e elementos essenciais só em **x 60–960, y 300–1500** (topo 300, base 420, esquerda 60, direita 120 livres); os 285 px de cima e de baixo só com fundo/cenário. Detalhes, motivo e a conferência com guias em `G:/CLAUDE LÚCIO/.claude/skills/pixel-art-short/tecnicas/area_segura.md`. A área útil é só limite: tudo fica **centralizado no meio do vídeo (x 540)**. Se o conteúdo das cenas passar disso, encolha só o conteúdo com `transform-origin: 540px 790px; transform: scale(0.875)` (Gospel Studio: `tools/build.mjs`, `SAFE_ORIG`/`SAFE_ESC`); fundos de tela cheia (fundo do gancho, clarão) ficam fora do encaixe. HUD "AO VIVO" com topo em y = 300; legenda com `cap_y` ≈ 1350.
5. **Som.** Efeitos com `earshot make` (pasta `sfx/`), trilhas do Openverse **sem vocal** e CC BY (Wikimedia/Jamendo; o CDN do Freesound bloqueia). Escolha ouvindo com `earshot describe` (instale `earshot[listen]`): gênero/clima "confident/futuristic synthwave" combinou. Trilha ~20 dB abaixo da voz com ducking. `node tools/mix.mjs` (lê o formato do roteiro gerado). Créditos das músicas num `CREDITOS_MUSICA.txt` para a legenda do post.
6. **Conferir.** `npx hyperframes check` (0 erros) e `snapshot --at ...` nos momentos de cada cena; olhe centralização, bordas, textos cortados, sobreposição de elementos, e **passe as guias da área segura** (`area_segura.md`) por cima dos quadros.
7. **Render final.** `bash tools/render_final.sh`: para cada formato faz build, mix, render 1x, acelera 1,2x (alta, crf 18) e gera `_celular` (crf 25, maxrate 8M, faststart). Leva ~10 min por formato em segundo plano.
8. **Entrega.** Os quatro arquivos, o que mudou e o que você não verificou (você mede o áudio, não ouve).

### Limpeza ao aprovar (obrigatória, pedido do usuário em 03/12/2026)
Assim que o usuário aprovar, sem perguntar de novo, apague tudo o que não é a entrega final nem vai servir em vídeo futuro: prévias, versões antigas, `_celular`, pedaços de render, quadros e folhas temporárias, áudios intermediários, `node_modules/` e cópias de CTAs. Na pasta de saída ficam **só os finais aprovados** (ex.: a versão Reels e a de anúncio). Mantenha o que é pequeno e reaproveitável (código, imagens recortadas, a gravação original, `NOTAS.md`). Diga quanto espaço liberou e registre no `NOTAS.md`.

