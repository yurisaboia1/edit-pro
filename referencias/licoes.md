# Lições do edit-pro (vídeo VST, 27/11/2026)

## Estilo "editpro" (UI ao vivo) — correções do usuário na v1 do VST (27/11/2026)
- A pessoa NÃO aparece o tempo todo: no editpro ela é um "vídeo de exemplo" dentro das interfaces. Mostre o rosto só em momentos de opinião/virada (~30% do tempo) e esconda nas listas, prints e demonstrações. Esconder o rosto também disfarça os cortes de respiro.
- Gancho tem que ter impacto: preto → objeto 3D girando → palavra gigante desfocada → corte para fundo claro com onda de choque e o objeto ESTILHAÇANDO (cacos preto/laranja), frase empilhada com a palavra-chave enorme e cursor selecionando uma palavra.
- Legenda: Montserrat 800/900. Palavras comuns pequenas (≈60 px); palavra-chave GIGANTE (até 150 px) numa segunda linha, com degradê e enfeite próprio (risco de luz, sublinhado ondulado, riscado, caixa branca, verde para "pronto/ao vivo"). Linha sem destaque mostra as próximas palavras apagadas.
- Interfaces vivas: barra fixa "● AO VIVO 00:00:00" + capítulo, contadores mudando, cursor com faísca no clique, bordas que ficam verdes ao concluir, brilho varrendo ao entrar, faíscas e névoa no fundo, cantoneiras de seleção. Tudo mais rápido (entradas de 5–7 quadros, molas).
- Objeto 3D de revelação: gerar no ChatGPT (fundo transparente) pelo Chrome do usuário e baixar; o projeto `G:\CLAUDE LÚCIO\edit-pro\_historico_vst-editpro_remotion` é a referência de código (src/ui.tsx, legenda.tsx, gancho.tsx, cenas.tsx).
- Medir texto com canvas subestima a Montserrat ~10%: use fator 1,1 (`largura()` em ui.tsx) para não cortar a palavra.

## Lições da v4 do VST (HyperFrames, 27/11)
- Embutir a Montserrat com @font-face (woff2 em assets/fonts); sem isso o navegador do render usa outra fonte, a largura medida erra e o texto sai torto/descentralizado. Texto em SVG: sempre text-anchor="middle" com x = largura/2.
- Legendas: largura útil ~700 px de 1080, palavra-chave no máx. ~112 px; linhas pequenas centralizadas com gap (não margem à direita).
- Openverse: o CDN do Freesound bloqueia download direto; usar faixas do Wikimedia/Jamendo (CC BY, precisa crédito na legenda do post). Evitar faixas "feat." (têm vocal).
- earshot (pip install "earshot @ git+https://github.com/Leonxlnx/earshot"): `earshot make "<pedido>" -o x.wav --n 3`. Sons < 0,4 s dão -70 LUFS no ebur128: normalizar pelo RMS da parte ativa.

## Correções do usuário nas versões seguintes (v2 → v5, aprovado em 27/11)
- **v2:** começo parado demais e parecido demais com a referência. Usar **vermelho** (cor do canal) em vez de laranja. No gancho, o instrumento citado QUEBRA ("sem nenhum instrumento físico" → guitarra estilhaça); partículas somem em < 1 s. Algo novo na tela a cada 1–2 s. No fim, o print/vídeo vira objeto 3D (notebook com a tampa abrindo).
- **v3:** acelerar o vídeo final 1,2x (conteúdo longo; `setpts=PTS/1.2`, `atempo=1.2` depois do render 1x).
- **v4:** legendas menores e centralizadas (eram grandes e comiam as bordas); palavra que entra torta = fonte não carregada. Corrigir nomes que a transcrição erra (ex.: "destacados" → STACCATO).
- **v5:** trilha "cyberpunk"/rap não combinou; synthwave confiante ("1984", "Retrowave") sim. Música **bem baixa**: ~20 dB abaixo da voz (alvo -28 LUFS nas pausas, ~-34 sob a fala, ducking 50%). Profundidade 3D: card do apresentador entra girando no eixo Y e balança; ícones voando em camadas (z<0 atrás do card, menores e escurecidos; z>0 na frente). Linhas que ligam uma coisa a outra (curva que se desenha, ponto nas pontas, pulsos de luz) quando o roteiro liga dois elementos.
- **Final:** os CTAs entram só em texto; no CTA de seguir, usar o print do perfil dele (sem "Seguido por", sem barra de status, sem destaques pessoais) com o botão "Seguir" desenhado por cima e clicado.

## Vídeo VS da igreja (só anúncio, 03/12/2026)
- Formato pode ser **só anúncio** quando o usuário disser; se ele mesmo gravar o CTA ("Clique em saiba mais..."), o CTA é a fala dele, não o áudio pronto.
- **Fim:** cortar logo depois da última palavra (≈0,3 s); ele se levanta depois de falar, e isso não pode aparecer.
- **Trilha pelo tema:** vídeo para igreja pede clima de louvor, não synthwave. "Felicity" (Scott Buckley, CC BY 4.0, Wikimedia), a partir de 2:00, funcionou como instrumental de louvor (pads, cordas). No Openverse, "gospel" puro só traz gravação ao vivo com coro ou Freesound (bloqueado).
- **Área segura nova (regra de todas as skills):** x 60–960, y 300–1500; ver `pixel-art-short/tecnicas/area_segura.md`. Resolvido com um contêiner em volta de cada cena, HUD no topo em y 300 e legenda com `cap_y` 1350. **Correção do usuário (Gospel Studio v4):** o encaixe `translate(43.3px,128.1px) scale(0.864)` deixou o vídeo torto: centrava em x 510 (centro da área útil) e encolhia também o fundo preto do gancho, que virou um retângulo sobreposto. Regra: centralize no meio do VÍDEO (`transform-origin: 540px 790px; scale(0.875)`), encolha só o conteúdo e deixe fundos e clarões em tela cheia. A área útil é limite, não centro.
- Caminho com "Ú" quebra o whisper-cli: rode de dentro da pasta do whisper com caminho relativo do modelo e o áudio no scratchpad.
- Projeto: `G:\CLAUDE LÚCIO\edit-pro\projeto_vs-igreja-hyperframes` (`tools/roteiro.mjs` gera roteiro.json, cortes e voz cortada a partir do alinhamento).

## Gospel Studio (anúncio, 03/12/2026)
- **Pausa entre frases não se corta até colar:** "próxima página, // pague uma única vez" ficou com 0,1 s de pausa (0,08 s com o 1,2x) e soou como travada que "comeu a palavra". Depois de vírgula ou ponto que fecha uma ideia, deixe pelo menos ~0,25 s (antes do 1,2x).
- **Efeito sonoro não pode cair no começo de uma palavra:** o whoosh de troca de cena coincidia com o início da fala. Troque a cena dentro da pausa, ou tire o whoosh daquela cena, e mantenha os pops sob a voz bem baixos (-14 dB).
- **Corte de respiro comeu "R$ 127" (o fim de "reais"):** ele falou "cento e vinte e sete reais" e o alinhador pôs "R$" antes do número; o fim de "reais" parecia pausa e foi cortado. Número, preço e sigla saem errados do alinhamento. **Antes de toda prévia, meça a energia da gravação original em cada trecho removido** (pico acima de ~-35 dB = tem fala ali) e nos 40 ms logo depois do fim de cada trecho mantido (acima de ~-40 dB = o corte encosta na cauda da palavra). Corrija só os que acusarem.
- **Troca de cena presa à legenda, não a segundos:** ao mexer num corte, os tempos depois dele andam. Defina o início de cada cena pelo grupo da legenda que a abre (meio da pausa antes dele), como em `projeto_gospelstudio-hyperframes/tools/planos.mjs`.
