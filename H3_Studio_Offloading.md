# H3 Studio | Integração de offloading para o MiniMax H3

**Documento de investigação técnica · revisão 1.0 · 01/01/2027**  
Destinatário — agente responsável pela nova versão do H3 Studio  
Ambiente prioritário — Linux Mint, NVIDIA GeForce RTX 3060 de 12 GB, 64 GB de RAM

## 1. Decisão que a investigação deve produzir

Determinar se o Studio consegue gerar e reabrir uma cena audiovisual localmente, com os recursos da máquina acima, preservando referências, duração, áudio e capacidade de cancelar. Medir quanto tempo e memória isso custa. Entregar uma recomendação por modalidade e resolução, inclusive quando o resultado for inviável.

**Primeiro experimento recomendado.** Reproduzir uma cena curta em 864 × 480 com um único processo de inferência. Se o motor atual já oferece transferência por camadas, testá-lo primeiro. Caso contrário, usar a receita A do SGLang [2] em ambiente isolado como referência. Só conectar a interface após verificar o arquivo resultante e a recuperação de falhas.

**Estado da evidência.** Não houve inspeção do código da nova versão, execução na RTX 3060 ou confirmação da versão instalada. Os nomes de interfaces e perfis abaixo são propostas. Os recursos documentados nos motores não comprovam suporte no Studio. A placa, a RAM e o sistema foram informados pelo usuário. Há relato anterior de SageAttention funcionando em outro ambiente. CPU, armazenamento, barramento, driver, bibliotecas e memória efetivamente livres permanecem desconhecidos.

## 2. Evidência técnica e limites de interpretação

| Fonte | Evidência útil | Consequência para o projeto |
|---|---|---|
| MiniMax [1] | Saída de 4 a 15 s, 24 fps, áudio estéreo a 32 kHz e lado menor padrão de 768 px | Tratar 480p como ensaio específico do motor. Validar mídias antes de adicioná-las à linha do tempo. |
| SGLang [2] | Receita A com orçamento de 12 GB de VRAM e 32 GB de RAM, variante fl2va, offload por camada do DiT, codificador e VAE | Ponto de partida reproduzível. Verificar suporte da versão instalada e margem real da GPU de desktop. |
| Diffusers [3,4] | Pipeline modular, quantização INT8 e transferência por grupos com streams | Permite controle fino em Python. O exemplo que mantém os VAEs na GPU precisa de teste próprio em 12 GB. |
| WanGP [5] | Divisão de entradas, modo Extreme e ajuste automático dos blocos do VAE | Avaliar como motor alternativo quando o pico ocorre nas ativações ou na decodificação. |
| ComfyUI [2,6] | SGLang publica comparação com ComfyUI sob limites controlados | Considerar se o Studio já usa grafos. Arquivar o grafo e todas as versões dos nós. |

### O que não extrapolar dos resultados

No estudo do SGLang, a comparação limitada a 12 GB com orçamento de 64 GB de RAM informa aproximadamente 180 s por solicitação aquecida em 480p. A capacidade do host foi simulada e a memória do alocador foi limitada. Esse tempo **não é uma previsão para a RTX 3060**. Um limite do alocador pode excluir contexto CUDA, bibliotecas externas e compositor gráfico. O mesmo documento descreve diferentes cenários de teste. Não combinar os tempos de tabelas distintas numa estimativa única. [2]

O WanGP relata 15 s em 1080p com 8 GB usando divisão de entradas e 5,9 GB no modo Extreme, com penalidade anunciada de 10% a 30% neste último. Esses valores dependem da implementação. Para reproduzi-los, identificar revisão, pesos, RAM, parâmetros e método de medição. Não usá-los como requisitos mínimos ou promessa de desempenho. [5]

O H3 gera áudio e vídeo no mesmo ciclo de remoção de ruído. A integração deve conservar as duas saídas, a taxa de amostragem e a base de tempo. O fluxo com quadros inicial e final e o fluxo com referências multimodais têm semânticas diferentes. Uma imagem de referência não deve virar automaticamente o primeiro quadro. [3]

## 3. Auditoria inicial do Studio

1. Registrar repositório, revisão, alterações locais, licença e instruções do projeto. Trabalhar em ramificação separada e usar uma cópia dos projetos de teste.
2. Seguir uma cena desde a leitura do projeto até a exportação. Identificar onde se resolvem caminhos de mídia, duração, sementes, quadro inicial/final, referências, voz e destino.
3. Identificar se o Studio chama serviço remoto, servidor local, processo filho, grafo ou biblioteca no mesmo processo. Se a geração for remota, flags locais de CUDA não alteram o servidor. Criar um provedor local opcional.
4. Localizar carregamento de pesos, conversões de precisão, transferências globais para GPU, caches, compilação, decodificação, montagem audiovisual e descarregamento. Documentar arquivo, símbolo e linha por etapa.
5. Verificar se a prévia, a transcrição ou o sintetizador de voz também ocupam VRAM. Medir o estado ocioso com a interface aberta e durante uma prévia.
6. Mapear como a tarefa é cancelada, como o progresso chega à interface e o que acontece com o arquivo parcial após encerramento inesperado.
7. Entregar um diagrama do fluxo real e uma tabela de lacunas antes de propor mudanças estruturais.

Comandos de leitura sugeridos, executados no ambiente do próprio Studio. Omitir ferramentas indisponíveis e registrar a ausência. Remover segredos e caminhos pessoais dos relatórios.

~~~bash
git rev-parse HEAD
git status --short
rg -n -i 'minimax|sglang|diffusers|comfyui|wangp|offload|device_map|\.cuda\(|torch.compile|ffmpeg' --glob '!*.lock'
cat /etc/os-release
lscpu
free -h
swapon --show
lsblk -o NAME,TYPE,SIZE,ROTA,TRAN,MOUNTPOINTS
df -h .
nvidia-smi --query-gpu=name,driver_version,memory.total,memory.free,pcie.link.gen.max,pcie.link.width.max --format=csv
python -m pip show torch diffusers transformers accelerate torchao sglang sageattention
python -c 'import torch; print(torch.__version__, torch.version.cuda, torch.cuda.is_available())'
ffmpeg -version | head -1
ffprobe -version | head -1
~~~

Rodar também df no diretório real do cache de pesos e no destino dos renders. Uma partição pode ter espaço suficiente enquanto a outra está cheia. Registrar a ligação PCIe negociada durante carga, pois em repouso ela pode reduzir a velocidade.

## 4. Como localizar o gargalo

Na configuração descrita no estudo de consumo do SGLang, DiT e codificador representam aproximadamente 61,73 e 46,18 GB, respectivamente [2]. O conjunto supera 64 GB antes de incluir outros componentes. O tamanho exato varia com formato, variante e precisão. Inventariar os arquivos efetivamente abertos, evitando contar links ou shards compartilhados duas vezes.

**Orçamento de GPU por fase** = pesos residentes + ativações vivas + buffers de transferência + áreas de trabalho + contexto e demais consumidores. Medir o maior valor simultâneo. Somar os picos isolados de etapas sequenciais superestima a necessidade.

**Orçamento de RAM** deve separar memória anônima, páginas de arquivos mapeados, buffers fixados para DMA e memória recuperável. RSS de vários processos pode contabilizar páginas compartilhadas mais de uma vez. Registrar PSS quando disponível e acompanhar MemAvailable. Não confundir cache de arquivos com swap.

| Sintoma medido | Hipótese | Ensaio isolado |
|---|---|---|
| Falha ao abrir pesos | Cópias completas ou conversão temporária | Carregar por shards, mapear arquivos se suportado e medir o pico de inicialização |
| Falha na codificação | Codificador excede a GPU ou referências são grandes | Transferir por camada e repetir primeiro sem referências |
| Falha no primeiro passo | Ativações, atenção ou prefetch excessivo | Desativar prefetch, reduzir grupos e testar divisão de entradas |
| Falha apenas ao decodificar | VAE e quadros completos coexistem com o DiT | Remover pesos inativos e habilitar decodificação por blocos |
| GPU ociosa com leituras intensas | Pesos relidos do SSD em cada passo | Comparar bytes lidos por passo e testar pesos menores |
| RAM livre cai e o sistema trava | Excesso de memória fixada ou paginação | Diminuir buffers e interromper antes de esgotar o host |
| Memória cresce entre cenas | Referências retidas ou cache sem limite | Repetir a mesma cena, limpar referências e comparar com processo novo |

O tempo mínimo de transferência por passo depende dos bytes movidos divididos pela largura de banda efetiva. Por exemplo, 8 GiB a 8 GiB/s representam 1 s de transferência por passagem antes de considerar sobreposição. É um exemplo aritmético, não uma medição da placa. Contar avaliações reais da rede, pois uma etapa do amostrador pode envolver mais de uma passagem.

## 5. Técnicas e ordem de aplicação

1. **Descarregamento por componente.** Manter na GPU apenas o módulo da fase atual. Funciona quando esse módulo e suas ativações cabem juntos. Se o DiT sozinho exceder a memória, avançar para camadas.
2. **Transferência por camada ou grupo.** Manter poucos blocos residentes e trazer o restante sob demanda. Grupos menores economizam VRAM, mas multiplicam transferências e sincronizações. Começar com política conservadora do motor.
3. **Prefetch.** Comparar desativado e um grupo antecipado. Exige espaço para o grupo atual e o próximo. Limitar memória fixada no host. Interromper a otimização se crescer a paginação ou se não houver ganho repetível.
4. **Divisão de entradas e atenção.** Reduzir o pico dos tensores intermediários. Validar compatibilidade do kernel com arquitetura da GPU, tipo e forma. Usar o caminho padrão como controle antes de testar SageAttention. Não empilhar otimizações de atenção sem medição.
5. **VAE por blocos.** Testar tamanho e sobreposição suportados pelo decodificador. Procurar emendas espaciais, cintilação temporal, repetição de quadros e artefatos no áudio.
6. **Quantização.** Comparar INT8 do codificador e do DiT separadamente, quando o motor permitir. Medir também o pico durante a conversão. Não presumir suporte a GGUF, INT4 ou FP8 em todas as variantes. Um arquivo menor pode exigir desquantização ou kernels incompatíveis.
7. **Arquivos mapeados e SSD.** Usar apenas mecanismos documentados pelo motor. A paginação de arquivos mapeados, o offload explícito para disco e a swap do sistema são mecanismos distintos. Não aumentar swap automaticamente. Leituras recorrentes podem tornar uma configuração funcional impraticável.

Usar um único responsável pela movimentação de cada módulo. Evitar misturar ganchos de offload, distribuição estática de dispositivos e chamadas globais de transferência para GPU. Ao trocar de estratégia, começar com processo limpo para impedir que ganchos residuais alterem o resultado.

## 6. Caminhos de implementação

### A. SGLang como serviço local de referência

Validar as opções em `sglang serve --help` e fixar a revisão correspondente a [2]. Confirmar procedência, licença e espaço para pesos antes de iniciar. Verificar escuta apenas na interface local. O comando abaixo reproduz a configuração de memória publicada com endereço de loopback explícito.

~~~bash
PYTORCH_CUDA_ALLOC_CONF=expandable_segments:True \
sglang serve --host 127.0.0.1 \
  --model-path MiniMaxAI/MiniMax-H3 --model-variant fl2va \
  --performance-mode memory \
  --layerwise-offload-components dit,text_encoder,vae \
  --layerwise-resident-layers video_vae=36
~~~

O valor 36 pertence à receita de 480p. Não fixá-lo como padrão global. Se o perfil de desktop falhar na decodificação, experimentar 24, registrar a diferença e verificar o pico. Para aumentar a resolução, [2] recomenda primeiro zerar a residência de camadas do DiT e depois reduzir a do VAE se necessário. Manter a compilação Torch desativada nesse ensaio. Confirmar prontidão pelo mecanismo da versão instalada e enviar o exemplo oficial correspondente à variante. Inicializar o servidor sozinho não valida uma geração.

### B. Diffusers em processo isolado

Se o Studio já usa Python e Diffusers, verificar se a versão fornece ModularPipeline para H3 e os componentes exigidos por [3]. Escolher o workflow antes de carregar os pesos. Começar pelo exemplo específico do modelo e adaptar uma variável por vez.

- Comparar transferência automática de componentes com transferência por grupos em execuções separadas.
- O exemplo de [3] usa `enable_group_offload` no transformer e `apply_group_offloading` no modelo do codificador. Verificar suporte a streams e ao formato INT8 da versão de TorchAO.
- Medir separadamente os VAEs de vídeo e áudio. Se um não couber, investigar suporte real a divisão ou offload desse VAE. Não aplicar indiscriminadamente funções de VAEs de imagem.
- Preservar as saídas `videos`, `audio` e `sampling_rate`. Conferir formato dos canais e faixa de amplitude antes de codificar o arquivo final.

### C. WanGP e ComfyUI como alternativas

Para WanGP, inspecionar na revisão escolhida os controles Smart Inputs Chunker, Extreme e VAE Tiling [5]. Registrar valores efetivamente selecionados pelo modo automático. Confirmar a existência de uma interface programática estável para iniciar, acompanhar e cancelar tarefas. Se houver apenas interface gráfica adequada ao teste, manter a comparação manual e registrar a lacuna de integração.

Para ComfyUI, versionar o grafo exportado, identificadores de nós, arquivos de pesos e extensões. Fazer um teste sem nós opcionais antes de adicionar dependências. Não usar a reserva solicitada de VRAM como prova do pico observado. [2,6]

**Critério de escolha.** Dar preferência ao motor que preserve as modalidades do Studio, conclua as cenas repetidamente, permita cancelamento e minimize tempo total dentro do orçamento. Se o motor atual atender a esses critérios, limitar mudanças ao adaptador e à configuração. Não manter dois servidores com pesos carregados simultaneamente na mesma GPU durante a comparação.

## 7. Contrato proposto entre Studio e motor

Manter a edição independente do ciclo de vida da GPU. A interface envia a tarefa para uma fila persistente. Um trabalhador local por GPU resolve o perfil, chama o adaptador, valida a mídia e publica o resultado. A interface pode reiniciar sem perder a identidade da tarefa. Reutilizar os mecanismos existentes quando cumprirem essas funções.

| Operação lógica | Responsabilidade |
|---|---|
| capabilities | Declarar revisão, variantes, modalidades, limites de dimensões e quadros, precisões, políticas de memória e cancelamento |
| preflight | Validar mídias, pesos, disco, RAM, GPU e combinação de opções. Retornar plano efetivo e motivos de incompatibilidade |
| submit | Aceitar identificador idempotente, revisão da cena e parâmetros congelados |
| events | Emitir sequência crescente, etapa, progresso conhecido e consumo. Permitir progresso indeterminado durante carga |
| cancel | Solicitar interrupção e distinguir pedido de confirmação de término |
| collect | Entregar manifesto, mídia validada, métricas e avisos |
| unload | Liberar recursos próprios sem encerrar processos de terceiros |

Exemplo de intenção interna em JSON. Não corresponde ao protocolo público de qualquer motor. A duração é editorial. O adaptador deve resolver a grade temporal aceita pelo motor antes de executar.

~~~json
{
  "schema_version": 1,
  "job_id": "ensaio-001",
  "scene_id": "cena-01",
  "scene_revision": 3,
  "backend": "sglang",
  "model": "MiniMaxAI/MiniMax-H3",
  "variant": "fl2va",
  "prompt": "Uma esfera azul rola pela mesa e toca um sino, que soa no contato.",
  "references": [],
  "target": {
    "width": 864, "height": 480, "duration_ms": 5000,
    "fps": 24, "audio_required": true
  },
  "seed": 42,
  "memory": {
    "profile": "conservative",
    "max_parallel_jobs": 1,
    "allow_precision_change": false,
    "allow_geometry_change": false
  }
}
~~~

**Manifesto de saída.** Guardar revisão e hash dos pesos, revisão do adaptador, parâmetros solicitados e resolvidos, seed, passos, precisão por módulo, perfil efetivo, tentativas, caminho relativo, hash do arquivo, quadros gerados e entregues, PTS inicial/final, duração das trilhas e métricas. Não guardar credenciais. Se a cena mudar durante o render, associar o arquivo à revisão original e oferecer a comparação.

**Duração.** A 24 fps, 5 s editoriais correspondem a 120 quadros de exibição. O ensaio com 124 quadros do SGLang tem outra contagem. Não deduzir a duração final apenas do parâmetro de entrada. Conferir quadros reais e timestamps. Se a grade do motor exigir arredondamento, registrar a diferença e aplicar apenas uma política editorial explícita para vídeo e áudio em conjunto. Nunca substituir as durações importadas por um valor único.

**Persistência.** Gravar o render em diretório temporário exclusivo. Após verificar as trilhas, mover o arquivo dentro do mesmo sistema de arquivos por renomeação atômica e confirmar o manifesto. Na retomada, reconciliar tarefas incompletas e resultados já publicados. Evitar duplicação em reenvios. Não sobrescrever a mídia original.

## 8. Política de memória e recuperação

Proposta inicial para a máquina-alvo, a calibrar. Usar lote 1, uma cena ativa e prévia pesada suspensa durante inferência. Medir memória livre após abrir o Studio. Reservar inicialmente 1,5 GiB de VRAM para outros consumidores se ainda não estiverem contabilizados e acompanhar a folga real. Não subtrair duas vezes a memória já ocupada. A meta de 10 a 10,5 GiB do processo pode impedir a receita de 12 GiB. Tratar isso como resultado do teste.

No host, começar com alerta quando MemAvailable cair abaixo de 8 GiB por 10 s. Se continuar caindo junto com paginação intensa, suspender novas admissões e pedir cancelamento seguro. São limiares experimentais, não requisitos do modelo. Ajustá-los com dados de carga normal. Não prometer que limites do alocador controlam toda a GPU.

| Evento | Resposta automática proposta |
|---|---|
| OOM CUDA durante carga ou DiT | Salvar diagnóstico, reiniciar apenas o trabalhador próprio e tentar uma vez com menor residência ou prefetch |
| OOM no VAE | Tentar uma vez com blocos menores ou menos camadas residentes se houver suporte |
| Falta de RAM ou disco | Interromper a fila e informar o recurso em falta. Não repetir a mesma carga |
| Kernel incompatível | Restaurar implementação padrão compatível e registrar a alteração |
| Referência ausente, variante inválida ou áudio obrigatório ausente | Marcar erro explícito e preservar todos os arquivos de origem |
| Cancelamento | Impedir nova tentativa, finalizar de forma cooperativa e, após prazo configurado, terminar somente processo dedicado pertencente ao Studio |

Limitar a uma repetição automática total por tarefa. Não alterar resolução, duração, seed, referências, precisão ou modalidade sem autorização na política do projeto. Nunca migrar para nuvem por falha local. Ao recuperar, verificar se uma cena curta volta a funcionar. A limpeza de cache não libera tensores que ainda possuem referências vivas.

## 9. Protocolo de benchmark

### 9.1 Preparação

Fixar revisões, hashes, prompts, referências autorizadas, amostrador, passos, seed, resolução, duração, áudio e lote. Guardar também diferenças inevitáveis entre motores. Não atribuir ganho ao offload se o teste também mudou quantização ou quantidade de avaliações. Separar download, primeira inicialização, primeiro render e render com motor já carregado. Um processo recém-aberto ainda pode encontrar cache de arquivos aquecido.

| ID | Entrada e objetivo | Condição para avançar |
|---|---|---|
| B0 | Studio ocioso por 60 s e motor atual com cena mínima | Registrar referência ou fase exata da falha |
| B1 | Receita A, 864 × 480, 124 quadros se admitidos pela revisão, áudio do sino | Arquivo decodificável, duas trilhas, sem travamento |
| B2 | Repetir B1 modificando apenas residência ou prefetch | Comparar pico, duração e leitura de disco |
| B3 | Repetir a melhor configuração com INT8 quando suportado | Comparar qualidade e pico durante carregamento |
| B4 | Imagem própria de personagem, movimento de cabeça e fala curta | Conferir identidade, enquadramento, fala e sincronia |
| B5 | Projeto com cenas de 4, 7 e 10 s, mídias e referências distintas | Exportar, reabrir e conferir durações e vínculos |
| B6 | Subir primeiro a duração em 480p, depois a resolução com duração curta | Usar somente geometria aceita. Avaliar 720p ou 768p antes de 1080p |
| B7 | Cancelar em carga, amostragem e decodificação. Simular disco cheio e OOM com adaptador falso | Nenhum arquivo parcial publicado e próxima tarefa funcional |
| B8 | Dez cenas em sequência no perfil candidato | Sem crescimento persistente de memória, troca de referências ou falhas |

Fazer uma triagem por configuração. Para finalistas, executar uma inicialização fria de processo e três repetições aquecidas. Publicar as três medições, mediana e faixa. Evitar percentis altos com amostra tão pequena. Se uma execução exceder a janela de teste acordada, registrar o tempo decorrido e a etapa. Não estimar conclusão sem dados.

### 9.2 Coleta mínima

Executar durante o teste em terminais separados, num diretório exclusivo por execução. Encerrar os monitores após o render. Se disponível, usar também iostat ou pidstat para distinguir leituras do trabalhador de outras atividades.

~~~bash
nvidia-smi --query-gpu=timestamp,memory.used,memory.free,utilization.gpu,power.draw,temperature.gpu --format=csv -lms 500 > gpu.csv
~~~

~~~bash
vmstat -w -t 1 > host.log
~~~

~~~bash
ffprobe -v error -count_frames -show_entries stream=index,codec_type,codec_name,width,height,avg_frame_rate,nb_read_frames,sample_rate,channels,start_time,duration:format=duration -of json saida.mp4
ffmpeg -v error -xerror -i saida.mp4 -map 0:v:0 -map 0:a:0 -f null -
~~~

Amostras de 500 ms podem perder picos breves. Quando o processo for instrumentável, medir também máximos de memória alocada e reservada pelo PyTorch por fase. Sincronizar apenas nas fronteiras do ensaio instrumentado e registrar esse custo. Para serviços externos, observar o PID do servidor e seus filhos. Separar consumo global da GPU do consumo do processo. Ignorar a primeira linha de médias desde o boot do vmstat.

Cabeçalho sugerido para medições por execução, com valores ausentes explicitamente marcados como NA.

~~~csv
run_id,scene_id,backend,revision,profile,seed,width,height,frames,fps,load_s,encode_s,denoise_s,decode_s,mux_s,total_s,video_s,rtf,gpu_peak_mib,ram_min_available_mib,process_pss_peak_mib,disk_read_mib,swap_in_mib,swap_out_mib,av_delta_ms,status,error_phase
~~~

**RTF** = tempo de processamento dividido pela duração entregue. Um RTF de 60 equivale a um minuto de processamento por segundo de mídia. Publicar separadamente tempo na fila. Para dimensionar um curta, somar o tempo estimado de cada tipo de cena e contabilizar novas tentativas, sem extrapolar linearmente de 480p para 1080p.

### 9.3 Aceitação proposta

- Três gerações consecutivas válidas no perfil básico e conclusão do ensaio B8 antes de habilitar o perfil por padrão.
- Conferir início e fim das trilhas pelo tempo de apresentação. Meta inicial de diferença de até um quadro, aproximadamente 41,7 ms a 24 fps, descontado o atraso conhecido do codec. Se faltarem durações no contêiner, inspecionar timestamps dos pacotes.
- Além dos tempos de trilha, revisar visualmente o contato da esfera com o sino e o instante do som. Para fala, revisar movimentos labiais. Trilhas de igual extensão podem conter eventos dessincronizados.
- Comparar lado a lado quadros iniciais, centrais e finais e assistir ao clipe integral. Registrar emendas, cintilação, identidade, ruído, cortes de fala e distorção. A mesma seed não assegura pixels idênticos entre motores.
- Confirmar que os projetos anteriores abrem sem migração destrutiva. Verificar imagens, vozes, caminhos relativos, durações variáveis e ordem dos planos após salvar e reabrir.
- Considerar o perfil experimental enquanto não houver medição no hardware-alvo e definição do tempo aceitável por cena. Classificar separadamente capacidade de execução e produtividade.

## 10. Entrega ao responsável pelo Studio

| Etapa | Entregável verificável |
|---|---|
| 1. Diagnóstico | Mapa do código, inventário, variantes disponíveis, lacunas e medição B0 |
| 2. Prova isolada | Comando reproduzível, dependências fixadas, manifesto, amostra e métricas B1–B3 |
| 3. Integração opcional | Adaptador, fila, cancelamento, telemetria e testes sem GPU com motor simulado |
| 4. Validação | Resultados B4–B8, falhas reproduzíveis, limites por resolução e avaliação audiovisual |
| 5. Decisão | Adotar, manter experimental ou adiar por perfil, com justificativa e instruções de reversão |

**Reversão.** Desabilitar o provedor experimental, encerrar o trabalhador dedicado, restaurar o provedor anterior e reabrir uma cópia do projeto original. Manter renders e referências. Separar dependências do Studio das do motor para dispensar alterações globais de Python, driver ou CUDA. Verificar licenças de código, pesos e redistribuição antes de empacotar. Downloads grandes devem ser explícitos e o uso local deve funcionar sem envio de mídia a terceiros.

**Perguntas que o relatório final deve responder.** Qual fase limita o render? Qual combinação mantém o desktop utilizável? Quanto custa cada segundo entregue? Quantos dados precisam ser relidos por cena? O ganho permanece com referências e áudio? Que recurso do motor exige alteração no Studio? O que foi medido, o que veio da documentação e o que continua sem confirmação?

## 11. Fontes primárias para reprodução

Consulta em 01/01/2027. Os links apontam para documentação evolutiva. Registrar o commit ou a revisão efetivamente usados antes de comparar resultados.

1. [MiniMaxAI — ficha do MiniMax-H3](https://huggingface.co/MiniMaxAI/MiniMax-H3) — especificações, modalidades, pesos e condições de uso.
2. [SGLang — guia de execução do MiniMax H3](https://github.com/sgl-project/sglang/blob/main/docs/cookbook/diffusion/MiniMax/MiniMax-H3.mdx) — localizar “Recipe A”, “12 GB” e “layerwise”. Conferir cenários e limites de medição.
3. [Diffusers — pipeline específico do MiniMax H3](https://github.com/huggingface/diffusers/blob/main/docs/source/en/api/pipelines/minimax_h3.md) — exemplos de workflows, referências, quantização e offload.
4. [Diffusers — redução do uso de memória](https://huggingface.co/docs/diffusers/optimization/memory) — diferenças entre estratégias, streams e restrições de compatibilidade.
5. [WanGP — repositório dos desenvolvedores](https://github.com/deepbeepmeep/WanGP) — localizar “Extreme Chunker”, “Smart Inputs Chunker” e “VAE Tiling”.
6. [ComfyUI — repositório do projeto](https://github.com/Comfy-Org/ComfyUI) — conferir suporte da revisão selecionada e requisitos dos grafos.
