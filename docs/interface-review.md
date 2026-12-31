# Avaliação da interface

Data: 31/12/2026
Escopo: Studio e Editor, com foco em fluxo, layout, acessibilidade estrutural, consistência visual, robustez de estado/rede e manutenção. A avaliação combina leitura estática do código com verificações em navegador feitas em sessões anteriores e uma cópia isolada nesta rodada.

## Síntese

A interface tem um fluxo principal compreensível: Projects → Director → Gallery. O wizard de projeto mantém geometria estável entre etapas; o Director usa colunas com topo alinhado; Player e Queue compartilham uma área por abas e os controles de música ficam abaixo. Os estados de abertura, erro, vazio e carregamento foram padronizados em várias áreas.

A rodada de limpeza encontrou e corrigiu bugs de inicialização, referências a controles inexistentes, persistência redundante, tratamento de respostas inválidas e código sem consumidor comprovado. Mesmo assim, “zero código morto” não pode ser provado por uma busca lexical: eventos delegados, referências por string, reflexão e integrações externas exigem validação de fluxo. A evidência atual é forte para as declarações removidas e limitada para caminhos pouco usados.

O maior custo de manutenção restante é a concentração de responsabilidades em `app.js` (11.725 linhas após esta rodada). A cascata também ainda contém muitas declarações `!important`. Ambos pedem redução incremental com verificação renderizada, sem refatorações mecânicas amplas.

## Avaliação por área

### Fluxo e estado

**Pontos sólidos**

- A navegação superior acompanha a área ativa e segue ordem de documento e ordem visual.
- O botão Open mostra carregamento e bloqueia acionamento repetido. Também há um bloqueio global durante a abertura: outros projetos não podem trocar o contexto e a exclusão fica indisponível até o resultado. A região de status anuncia o carregamento. O carregamento do projeto e de Music Video só troca a área depois da inicialização; erros são capturados e permitem nova tentativa.
- A criação valida a importação e apresenta falha sem afirmar sucesso falso. Se a criação terminou mas o pacote não foi importado, o estado parcial continua visível e recuperável.
- A produção com duração variável em Continuum valida 4–15 s no cliente antes do envio. Durações fora dessa faixa recebem orientação para ajustar a cena ou trocar para Multishot.
- A alternância Player/Queue atualiza a aba selecionada, o foco por teclado e o painel visível.
- A hidratação do Cinema não regrava o projeto sem mudanças semânticas. O backfill da Galeria deixa de gravar índices já equivalentes.
- Saves do Cinema e do Music Video atualizam agora apenas suas chaves de `data` do projeto Hub. O endpoint aplica `data_patch`/`data_remove` sob o lock do projeto, reduzindo o risco de dois módulos com filas independentes sobrescreverem campos um do outro a partir de snapshots antigos.
- A persistência do workspace musical mantém associação explícita entre registro e projeto Hub, com restauração após recarga validada em cópia isolada.
- Confirmações, erros e carregamento usam componentes próprios em lugar de diálogos nativos bloqueantes. O estado ocupado e o foco são tratados em fluxos centrais.

**Riscos e recomendações**

1. Validar com API ativa os caminhos de erro e repetição: importar pacote inválido, salvar/trocar/excluir workspace musical, carregar filme inválido, falha de save ao mudar de projeto e resposta atrasada durante troca de contexto. O Hub agora serializa as aberturas, anuncia o carregamento e impede excluir projetos enquanto uma troca está em andamento; falta validar a operação com backend ativo.
2. Escrever estados parciais de forma mais explícita no Hub: projeto criado, importação pendente/falhou, retry disponível. Evitar depender só de toast temporário.
3. Definir o ciclo de vida ao excluir um projeto musical vinculado. Hoje o registro musical continua disponível, o que preserva dados, mas pode surpreender quem espera remoção conjunta.
4. Manter o 404 do rascunho musical como estado vazio opcional; falha de rede deve permanecer erro recuperável, nunca ser convertida em rascunho vazio.

### Layout e responsividade

**Pontos sólidos**

- O wizard mantém 560×528 px em desktop e 352×528 px em viewport de 390 px; as três etapas compartilham a mesma área, com rolagem interna.
- Director preserva colunas alinhadas em desktop. Player/Queue e ACE-Step dividem a altura útil em partes iguais nas larguras verificadas.
- Em 390×844, a cópia isolada não apresentou overflow horizontal. A troca Queue ↔ Video player ocultou o painel inativo e atualizou `aria-selected`.
- Abaixo de 680 px, formulários de assets reorganizam campos e controles para toque. Indicadores de hardware deixam de competir com a barra inferior estreita.

**Riscos e recomendações**

1. No mobile, Director continua sendo uma sequência vertical longa. Avaliar navegação compacta entre Ativos, Cenas e Mídia, preservando uma ordem previsível para teclado e leitores de tela.
2. Verificar com teclado virtual aberto, rotação e viewport baixo. A área útil muda em relação ao teste apenas de largura.
3. Confirmar zoom nativo real de 200%, não apenas viewport CSS estreito; medir recorte, rolagem interna e foco nos diálogos.
4. Medir alvos de toque em dispositivo físico. Altura CSS de 44 px é uma boa base, mas não prova espaçamento ou operação confortável no aparelho.

### Consistência visual e acessibilidade

**Pontos sólidos**

- Estados de feedback usam tokens semânticos comuns; o valor computado foi conferido nos temas Orange e Graphite para ACE-Step.
- Há 42 módulos JS e 11 folhas CSS. As folhas atuais passam pelo parser sem erros; não foram encontradas declarações repetidas da mesma propriedade no mesmo seletor/contexto.
- Os 17 pares de seletor/propriedade que se sobrepunham entre `app.css` e `app-overrides.css` foram convertidos em tokens de componente com fallback, sem sobreposição direta restante.
- Revisões recentes adicionaram nomes acessíveis, relações ARIA e navegação por teclado a abas, controles dinâmicos e diálogos. Os botões estáticos e templates inspecionados declaram o tipo adequado.
- O modo `prefers-reduced-motion` reduz animações sem apagar o estado de carregamento.

**Riscos e recomendações**

1. Há 460 ocorrências de `!important` em `app.css`, 122 em `app-overrides.css` e 4 em `music-video.css`. Remover por componente e por estado; comparar estilos computados nos temas e breakpoints após cada lote.
2. Nomes e relações ARIA foram verificados estruturalmente, mas falta percurso com leitor de tela. Conferir ordem de foco, anúncio de erro/sucesso e retorno de foco em dialogs, tabs e drawers.
3. Confirmar contraste também sobre superfícies translúcidas, hover, disabled e estados ativos, não só texto contra o fundo base.
4. A interface é fixa em inglês. A busca atual cobre referências literais e alguns módulos dinâmicos, não toda string produzida por dados externos ou conteúdo importado.

Removi `!important` do fundo hover de `.btn-danger:hover`: é a única declaração desse seletor e sua especificidade supera a regra genérica de hover dos botões. Também retirei as prioridades de borda e sombra do foco dos campos de `.cinema-card`; o seletor com `#view-cinema` tem mais especificidade que os focos globais e o seletor do diálogo de cena. Por fim, as prioridades nos raios do dialog compartilhado e de seus campos foram removidas após verificar no navegador os cinco estilos: Modern 16/12 px, Old school 3/3 px, Studio 8/6 px, Soft 24/18 px e Editorial 4/4 px (dialog/campo). O tema global controla esses valores. O cache de `app-overrides.css` foi incrementado e o parser continua sem erros.

Na checagem atual, quatro abas de assets do Cinema ainda tinham o texto turco “Bu film” em HTML apesar da chave inglesa existente no catálogo. Também havia uma mensagem de conflito de revisão em turco dentro do módulo Music Video. Corrigi as quatro abas para usar `data-i18n="cinema.tabList"` com fallback inglês e movi o conflito para a tabela local de strings do módulo. Isso fecha esses casos encontrados, não uma varredura completa de todo texto fornecido por APIs ou projetos importados.

Uma busca dirigida mais ampla encontrou fallbacks em turco em labels e ajuda de Cinema, configurações de LLM/LoRA/notificação e resumos de jobs. Atualizei os fallbacks estáticos para inglês e removi do `job-presentation.js` o parâmetro `language` e os ramos turcos; o app fixa `UI_LANG` em inglês. A busca por esses termos nos HTML do Studio/Editor e nos módulos de resumo/workspace não encontrou ocorrências restantes. Permanecem termos internacionais como nomes de idiomas, provedores e reconhecimento de texto de conteúdo. Uma varredura semântica de todas as mensagens de API e de dados importados continua fora desta passada.

### Organização e código morto

- O inventário atual contém 42 arquivos JavaScript e 11 arquivos CSS. Todos os JS passaram em `node --check`; a análise temporária de ESLint não encontrou variáveis sem uso nem violações nas regras de controle selecionadas.
- A busca de assets não encontrou JS/CSS locais órfãos. Os módulos Music Video e timeline são carregados sob demanda; sua ausência de referência HTML literal é intencional.
- Foram retirados aliases de objeto duplicados, bindings sem controle correspondente, renderizadores sem destino, chaves de tradução sem consumidor e funções sem chamada confirmada. Não se removeu código apenas porque uma área estava escondida: projetos musicais existentes ainda dependem do workspace legado.
- `app.js` continua grande (11.725 linhas). Nesta rodada, o perfil de hardware/onboarding foi movido para `hardware-setup.js` com dependências explícitas; as extrações também criaram fronteiras para UI do Hub, diálogos, status de sistema, abas, formatos e componentes de música. A próxima etapa deve mover outros domínios com estado próprio, contrato de inicialização explícito e erro localizado. O tamanho por si só não demonstra código morto.
- O catálogo de idioma ainda merece uma reconciliação final de chaves: contagens antigas no diário de trabalho divergiam entre etapas. Não uso essas contagens aqui como evidência atual.

## Prioridades

| Prioridade | Ação | Motivo | Critério de conclusão |
|---|---|---|---|
| P1 | Validar operações assíncronas de criação, importação, save, troca e exclusão com falha e resposta atrasada. | Persistência e contexto são os riscos mais altos. | Cada fluxo mantém contexto, mostra estado acionável e não sobrescreve registro/projeto errado. |
| P1 | Revisar leitores de tela e foco em abas, wizard, dialogs e drawers. | ARIA estrutural não prova experiência operável. | Percurso teclado e leitor de tela sem foco perdido, controles sem nome ou mensagens silenciosas. |
| P1 | Reduzir `!important` por componente. | Cascata alta torna overrides imprevisíveis. | Regras removidas sem alteração de estilo computado em temas e breakpoints cobertos. |
| P2 | Melhorar navegação do Director em telas estreitas. | A rolagem vertical longa aumenta o custo de troca de tarefa. | Navegação curta sem criar rolagem aninhada confusa nem quebrar a ordem de foco. |
| P2 | Validar teclado virtual, rotação, zoom real e toque físico. | Viewport CSS não reproduz todos os estados móveis. | Wizard, Director, Gallery e dialogs continuam visíveis e operáveis nesses estados. |
| P2 | Extrair mais um domínio coeso de `app.js`. | Controlador central continua caro de revisar. | Estado e eventos com dono único, carregamento explícito e fluxo renderizado conferido. |
| P3 | Finalizar inventário de strings e contrastes compostos. | A interface é English US e parte do conteúdo vem de runtime. | Todas as strings de UI têm origem conhecida e os estados interativos atendem contraste aplicável. |

## Evidência e limites

- Nesta rodada usei uma cópia isolada do app, sem os dados de usuário. Em 390×844 percorri as três etapas do wizard sem submeter o formulário e cancelei antes de criar projeto. Medi o diálogo em 352×528 px.
- Retestei o wizard no navegador com os assets atuais servidos estaticamente: em 1366×900 o diálogo mediu 560×528 px; Next moveu foco para `wiz-quality` e `wiz-import-file`; Cancel fechou e devolveu foco a `btn-hub-new-project`. Em 390×844 mediu 352×528 px, sem overflow horizontal. As APIs estáticas responderam 404; não submeti nem gravei projeto.
- No mesmo navegador estático, a tablist de mídia respondeu a ArrowRight a partir de Queue: foco foi para Video player, a seleção ARIA trocou e o painel de fila ficou oculto. Em Settings, quatro ArrowRight a partir de Appearance chegaram a Director; a aba foi selecionada e `settings-director` ficou visível. Presets e Notifications estavam com `display:none` e foram corretamente ignoradas na navegação por setas.
- A atualização por campo no Hub passou por `node --check` nos dois consumidores, `py_compile` no backend e `git diff --check`. Não simulei saves concorrentes no backend nesta rodada; o comportamento atômico está respaldado pelo lock já usado em `save_project`, mas requer confirmação de runtime para fechar esse risco.
- No Director vazio dessa cópia, a viewport permaneceu com 390 px de largura; Queue e Video player alternaram `aria-selected` e visibilidade dos painéis corretamente.
- O backend de fila e ACE-Step estava indisponível na cópia: o painel mostrou estado offline/erro de rede. Isso não valida geração, fila persistida ou recuperação de falha do serviço.
- Verificações estáticas atuais: `git diff --check` sem erros, JS sintaticamente válido, CSS parseável, inventário de assets sem órfãos conhecidos, 781 IDs únicos no `index.html`, 21 no `editor.html`, e relações ARIA verificadas com alvos presentes. Revalidei após as últimas mudanças: sem IDs duplicados, zero alvos ARIA ausentes e 265 chaves únicas dos atributos i18n do Studio todas definidas no catálogo.
- Não executei testes automatizados. A serialização de abertura do Hub passou por inspeção estática e `node --check`. Nesta rodada, consultei apenas configurações e durações pela API ativa; não criei, excluí, produzi nem salvei projetos.
- Os avisos de ciclo de vida FastAPI foram substituídos por `lifespan`. `server.py` passou por `py_compile` e os decoradores `@app.on_event` foram removidos. O servidor que já estava ativo não foi reiniciado; a ausência do warning ainda precisa ser confirmada no próximo startup.
- Leitor de tela, toque físico, zoom nativo, teclado virtual e concorrência de backend ainda não foram verificados. O novo preflight de duração ainda precisa de uma verificação renderizada; `app.js` passou em `node --check`. A auditoria cobre a interface e os fluxos estáticos observados, não prova ausência absoluta de código morto.

## Recomendações de padrão

1. Um título e uma área de ações primárias por workspace; ações equivalentes não devem competir em barras distintas.
2. Campos, botões, cards e feedback devem usar os tokens compartilhados, com estados definidos de foco, ocupado, vazio, erro, desabilitado e sucesso.
3. Cada interação assíncrona precisa de dono de estado, bloqueio contra envio duplicado, validação do payload e resultado recuperável.
4. Cada tablist deve manter seleção, foco, orientação, painel e roving tabindex sincronizados.
5. Em telas estreitas, usar ordem de conteúdo previsível e evitar que rolagens internas escondam a posição ou a continuação do formulário.
