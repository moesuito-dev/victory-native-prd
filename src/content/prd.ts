/**
 * PRD do Porto (o port nativo nascido do victory-native) — TODO o texto e os números da página
 * moram aqui.
 *
 * Como atualizar depois de cada PR mergeado que muda resultado, estado de etapa ou plano:
 *  1. Mude `meta.updatedAt` (AAAA-MM-DD) e `meta.updateNote`, citando o PR, e ponha uma entrada
 *     datada no topo de `overview.status.changes.items`.
 *  2. Atualize o `status` dos itens em `overview.stages` (etapas 0–4) e em `advanced.tracks`
 *     (tarefas M, E, V e N). Portão que fechou: mude a linha em `advanced.gates`.
 *  3. Números novos: ponha o valor, a evidência (`medido`, `estimado`, `nao-validado` ou `meta`)
 *     e a fonte (documento e log). Número sem fonte nos documentos não entra. Estimativa aparece
 *     como estimativa; resultado não validado não entra como resultado.
 *
 * Formatação dentro dos textos: **negrito** e `código`. Nada mais.
 *
 * Regras do que NÃO entra aqui: nada que ajude a obter o jogo (links, nomes de release, pastas),
 * nenhum dado pessoal (emails, usuários, caminhos de máquina), nenhum trecho de código descompilado
 * nem string do executável (nomes de shaders, classes e passes viram apelidos descritivos, como
 * "o builder de BVH do jogo"), nada sob NDA (só o que o PLANO.md já parafraseia), e poucos RVAs.
 */

export type Status =
  | 'concluido'
  | 'andamento'
  | 'validacao'
  | 'planejado'
  | 'pausado'
  | 'descartado'

export type Evidence = 'medido' | 'estimado' | 'nao-validado' | 'meta'

export interface Stat {
  label: string
  value: string
  unit?: string
  detail: string
  evidence: Evidence
  source?: string
}

export interface DataTable {
  id: string
  title: string
  intro?: string
  evidence: Evidence
  columns: string[]
  /** 'r' alinha números à direita */
  align?: ('l' | 'r')[]
  rows: string[][]
  notes?: string[]
  source: string
}

/** Uma etapa no tempo (0 Bancada … 4 Fidelidade e alcance), na aba Visão geral. */
export interface Stage {
  id: string
  name: string
  title: string
  status: Status
  summary: string
  /** linha curta para leigos */
  plain: string
}

/** Uma tarefa do catálogo (M, E, V ou N). */
export interface Task {
  code: string
  title: string
  status: Status
  text: string
  evidence?: Evidence
  /** de que a tarefa depende */
  deps?: string
  /** portão que a tarefa fecha, ou de que depende */
  gate?: string
  /** está na lista "começa já" do plano (seção 12.1) */
  now?: boolean
  /** ID antigo da v1 do plano (P…) */
  v1?: string
}

/** Uma trilha de trabalho: Bancada (M), Estudos (E), Provas no VIctory (V) ou Núcleo (N). */
export interface Track {
  track: string
  title: string
  /** quando roda e como, como no plano */
  mode: string
  items: Task[]
}

// ---------------------------------------------------------------------------------------------

export const prd = {
  meta: {
    project: 'Porto',
    docTitle: 'PRD — Porto, o port nativo',
    updatedAt: '2026-12-04',
    updateNote:
      'E12c medida em nível A: 1,313,177 aberturas bem-sucedidas da proteção de escrita em 3,442 blocos (PR #299 do Porto; PR #134 do victory-native).',
    license: 'GPL-3.0 (como o VIctory)',
  },

  links: {
    discord: 'https://discord.gg/moesuito',
    discordLabel: 'Entrar no Discord',
  },

  legalNotice:
    'O projeto **não distribui o jogo** nem nenhum arquivo dele, nem executável modificado, e não tem ligação com o desenvolvedor ou a editora. Para rodar, cada pessoa precisa da **sua própria cópia**. Os repositórios são privados: quem quer contribuir entra pelo Discord.',

  evidenceLegend: [
    { kind: 'medido' as Evidence, text: 'saiu de um run medido no jogo, com log' },
    { kind: 'estimado' as Evidence, text: 'conta feita a partir de contadores medidos; ainda não implementado' },
    { kind: 'nao-validado' as Evidence, text: 'medido, mas falta validação (pares, guarda ou folha de capturas)' },
    { kind: 'meta' as Evidence, text: 'objetivo; não é promessa nem tem data' },
  ],

  // =============================================================================================
  // ABA 1 — VISÃO GERAL
  // =============================================================================================
  overview: {
    hero: {
      eyebrow: 'Documento de produto · atualizado a cada PR que muda o plano',
      title: 'Um jogo de console rodando nativo no PC, sem fingir que o PC é um console.',
      lead:
        'O **Porto** é o port nativo da build de Xbox Series de um jogo de mundo aberto, a partir dos arquivos que cada pessoa já tem. Ele troca a emulação do victory-native (fork do VIctory, GPL-3.0, em Rust e D3D12) por um **backend nativo**: o motor do jogo passa a falar direto com o PC. **Antes de construir, a gente estuda e prova cada ideia dentro do victory-native.**',
    },

    oneLiner:
      'O código do jogo já roda direto na CPU do PC. O que pesa é a camada que finge, desenho a desenho, que o PC tem a memória única do console. O Porto engancha as funções do próprio motor e faz o trabalho do jeito do PC.',

    problem: {
      title: 'Por que um jogo de console pesa tanto no PC',
      paragraphs: [
        'No console, o processador e a placa de vídeo usam **a mesma memória**. É como duas pessoas trabalhando na mesma mesa: o que uma escreve, a outra já vê.',
        'No PC são **duas mesas em salas diferentes**: a RAM, do processador, e a VRAM, da placa de vídeo, ligadas por um corredor. O jogo foi escrito achando que existe uma mesa só.',
        'Para ele funcionar, a camada de emulação vira um carregador: **vigia** o que muda numa mesa, **leva cópias** pelo corredor nos dois sentidos e, a cada desenho, **confere** se cada referência ainda vale.',
        'Esse trabalho de carregador é o peso. O código do próprio jogo é só **~30–35 % da CPU** do processo, e o custo cresce em linha reta com o número de desenhos da cena.',
      ],
      console: {
        label: 'Console',
        caption: 'uma memória para CPU e GPU',
      },
      pc: {
        label: 'PC (hoje, emulando)',
        caption: 'RAM e VRAM separadas; a camada copia entre elas',
      },
      facts: [
        { value: '~65–75 MB', text: 'copiados para a placa a cada frame (no console: zero)', evidence: 'medido' as Evidence },
        { value: '~27 ms', text: 'por frame de trabalho em cópias, para a placa e de volta (linha de base, antes da F2.1)', evidence: 'medido' as Evidence },
        { value: '~8–12 fps', text: 'no centro da cidade (10–12 mil desenhos), por relato e escala linear, sem harness; ~15–16 fps na cena de referência (medido)', evidence: 'estimado' as Evidence },
      ],
    },

    truths: {
      title: 'As três verdades do console',
      intro:
        'No console, três coisas são verdade ao mesmo tempo. Na emulação, cada um dos ~15 encaixes de cada desenho paga por cada uma delas. O custo ao lado é a soma por frame nos 4 workers da tradução.',
      items: [
        {
          n: '1',
          title: 'A ficha da textura é o próprio dado do hardware',
          text: 'O jogo escreve os bytes que dizem à placa onde está cada textura e como lê-la, e pronto: não há driver no meio. No PC essa ficha (o descritor) é um objeto do driver, que precisa ser criado.',
          cost: '36,6 ms',
          costLabel: 'montando fichas a cada desenho',
        },
        {
          n: '2',
          title: 'O endereço da CPU é o endereço da GPU',
          text: 'Processador e placa enxergam a mesma memória no mesmo endereço. No PC a placa tem memória própria, então a camada precisa conferir se a cópia dela está em dia.',
          cost: '22,5 ms',
          costLabel: 'conferindo se a cópia na placa está em dia',
        },
        {
          n: '3',
          title: 'Não há nada para manter vivo',
          text: 'A memória simplesmente existe, e o próprio jogo espera a placa terminar antes de soltar algo. No PC um recurso pode morrer no meio do caminho, então a camada segura cada um enquanto a lista roda.',
          cost: '30,5 ms',
          costLabel: 'segurando recursos vivos, com trava',
        },
      ],
      conclusion:
        'Os três somam 89,6 ms, só **35 % do tempo dos workers**; o resto ainda não foi decomposto. Mais um fato decisivo: os 32 bytes que o jogo copia para as tabelas **não são descritores de hardware**, e sim registros da nossa camada. Por isso copiar bytes do console para a placa do PC nunca foi uma opção. **O caminho é o motor criar recursos e descritores de PC de verdade**, uma vez, e não a cada desenho.',
      source: 'PLANO.md §1.3 e §2 (sonda F3.0)',
    },

    oneCopy: {
      title: 'Memória: uma cópia só',
      paragraphs: [
        'Hoje cada byte existe **duas ou três vezes**. O jogo exige ponteiros de CPU nos endereços que pediu, então recebe páginas da RAM. A placa não usa essas páginas na velocidade dela; a camada mantém cópias (uma na memória do sistema que a placa enxerga, outra na VRAM) e copia de volta o que a placa escreve.',
        'No Porto, **cada pedaço de memória mora num lugar só**, escolhido por quem usa: o que só a placa usa vai para a VRAM, sem página na RAM; o que o jogo só escreve e a placa lê fica num lugar que os dois enxergam, sem cópia; o que o processador lê fica na RAM, usado no lugar.',
        'Essa é a frente que **já dá ganho medido hoje**, e pode ser entregue no próprio victory-native, antes do núcleo. Cada pool só perde as páginas de RAM com uma rede de segurança e um caminho de volta.',
      ],
      rows: [
        { value: '~26,5–27 GB', label: 'RAM privada do processo hoje (jogo + cópias nossas); numa cena pesada, a curva longa chega a 33,6 GB aos 25 min', evidence: 'medido' as Evidence },
        { value: '~5,9 GB', label: 'dela são texturas que também estão na VRAM', evidence: 'medido' as Evidence },
        { value: '~9 GB', label: 'dela são cópias que a placa lê pelo barramento', evidence: 'medido' as Evidence },
        { value: '~8–8,6 GB', label: 'o que o console (Series S) dá ao jogo, pela documentação', evidence: undefined as Evidence | undefined },
        { value: '~10–13 GB', label: 'alvo de RAM privada no Porto; depende de os ~9 GB de cópias caírem junto, a medir passo a passo', evidence: 'estimado' as Evidence },
      ],
      source: 'PLANO.md §1.1 e §7',
    },

    goals: {
      title: 'A meta',
      intro:
        'Nenhuma tem data: cada passo só conta depois de medido. E antes de construir, medimos quanto tempo o próprio jogo gasta sozinho: se numa cena ele passar de 33 ms, a meta daquela cena é revista com o dado na mão.',
      items: [
        {
          horizon: 'O objetivo',
          value: 'Nativo',
          text: 'o jogo rodar **nativo no PC**: sem emular a memória unificada do console e sem tradução a cada desenho.',
        },
        {
          horizon: 'Hardware',
          value: 'Qualquer GPU',
          text: 'AMD, NVIDIA ou Intel, com CPU AVX2 e placa Shader Model 6.6. Recurso exclusivo de um fabricante só como acelerador opcional. PCs menores (16 GB de RAM com placa de 8 GB, e placas de 6 GB) provados em máquinas de verdade.',
        },
        {
          horizon: 'Ritmo',
          value: '30 fps travados',
          text: 'reais, a 33,3 ms por frame. O jogo é feito para 30 e a física depende disso. "Travado" se mede: a parte dos frames entre 32 e 35 ms, não só a média.',
        },
        {
          horizon: 'Por cima, opcional',
          value: 'FG · upscalers',
          text: 'frame generation (FSR 4, DLSS), upscalers, Reflex e Anti-Lag 2 são extras. **Nunca a muleta para chegar aos 30**, e nem entram nos testes antes dos 30 reais.',
        },
      ],
    },

    fidelity: {
      eyebrow: 'No fim',
      title: 'A imagem do console, com ray tracing por hardware',
      paragraphs: [
        'O jogo calcula raios de luz para saber o que está na **sombra**, como a **luz rebate** de uma superfície para outra e o que aparece nos **reflexos**. Na emulação de hoje isso fica desligado por padrão: a luz vaza, a luz indireta vira uma aproximação e os reflexos mostram o céu. Ligado e emulado, a imagem fica coerente, mas o jogo cai para **4,4–4,8 fps** na placa de referência (medido).',
        'A meta é a fidelidade gráfica do console: sombras, luz indireta e reflexos calculados nos **núcleos de ray tracing da placa** (os RT cores, em AMD RDNA2 ou mais nova, NVIDIA RTX e Intel Arc). **A meta de fps com ray tracing ainda não está escrita:** ela sai das medições nas duas máquinas de teste. O modo sem ray tracing, com a luz indireta aproximada, fica como modo de desempenho mínimo.',
      ],
      evidence: 'meta' as Evidence,
    },

    status: {
      title: 'Em que pé estamos',
      intro:
        'Números da cena de referência (o personagem andando em círculos na rua, a partir de um save fixo) na máquina de referência, ainda pela emulação do victory-native. Cada cartão diz se o número é medido ou estimado.',
      changes: {
        title: 'Novidades',
        items: [
          '**04/12/2026 — A sonda E12c mediu a distribuição de faltas na reserva só da CPU** (PR #134 do victory-native; PR #299 do Porto). Na rua, em Machine A, o par de 300 s usou `stream-ndi` em janela, build `a351345`; controle `log898` a 16.4 fps e probe `log899` a 16.3 fps. O probe registrou 1,313,177 aberturas bem-sucedidas da proteção de escrita em 3,442 blocos relativos distintos de 64 KiB; 58 relatórios completos de cinco segundos cobriram ~299 s e os 32 blocos mais ativos concentraram 11.90%. A diferença de fps fica abaixo de 5% e dentro do ruído: não é ganho de desempenho nem resultado do portão G6, que permanece aberto. O contador mede aberturas da proteção de escrita, não conteúdo ou função dos blocos, não conta todas as escritas nem páginas vivas e pode incluir escritas de `safecopy`. Os relatórios dependem de `host::late()`; `VICTORY_GPU_TIMING` e `VICTORY_RELAY=0` sem `VICTORY_LATE_WAIT` não foram validados. A faixa observada fixa de 16 GiB não cobre reservas relocadas. Fontes: `victory-native/docs/native/OPTIMIZATION-LOG.md` (`log898`/`log899`) e `porto/docs/STATUS.md` (E12c).',
          '**03/12/2026 — A tarefa M16 do Porto (barreiras acrescentadas pela tradução) terminou sem correção; os degraus na sombra do sol ficam como defeito conhecido** (PR #362 do Porto; PRs #142 e #160 do victory-native). Em placas cuja onda tem 32 lanes (NVIDIA), a tradução acrescenta barreiras de grupo que nem todas as ondas do grupo alcançam, o que é indefinido no D3D12. Agora existe um verificador que as conta: 550 em 29 programas, e 0 nas placas AMD de onda 64. A máquina E (RTX 4060 Ti) mostrou os degraus em 3 de 3 runs, e a máquina C (RTX 5060) não mostra. A ligação dos degraus com essas barreiras ainda é uma hipótese (C); a outra pista, um programa de classificação com grupos que não enchem ondas de 32, segue aberta. Nenhuma das quatro correções candidatas serviu: a que fazia as duas metades de cada onda se esperarem deixou o jogo lento demais e, com um limite maior de espera, derrubou a placa; as outras perderiam o sol ou não alcançariam as barreiras. O que se aprendeu fica para o segundo fabricante (V13, portão G9).',
          '**01/12/2026 — Contexto do motor: o grupo de entrada de vértices foi lido** (E2c; PRs #192 e #193 do Porto): o index buffer, os vertex buffers e a topologia têm cada um o seu dirty bit, e o estado dos buffers mora numa janela de **544 bytes** do contexto, mais três campos de cada buffer ligado. O flush desse grupo só lê o contexto, a não ser por um byte (a sombra da topologia), então o oráculo (V4) pode comparar esse grupo lendo **~550 bytes por flush**, em vez do contexto inteiro (~288 KiB). Duas regras do jogo que o lado do PC precisa imitar: as views de vertex buffer são compactadas a partir do slot 0, e um conjunto vazio nunca chega à lista. Em 02/12, essas regras entraram na spec do gravador de comandos (N6; PR #236 do Porto). Leitura estática do código, sem rodar o jogo; quatro perguntas ficam em aberto para uma sonda de contadores, se o V4 precisar.',
          '**01/12/2026 — O heap do próprio jogo foi medido** (E19c; PR #87 do victory-native e PR #177 do Porto): fora dos pools do console, o jogo ocupa só **~93 MB** de RAM, quase tudo num alocador de console. Ele não usa o heap do Windows, e o CRT fica em 0,1 MB. O heap esparso só da CPU, que é um pool do console, ocupa 92–108 MB dos 220 MB que o jogo reserva. Medido em duas cenas, numa máquina de colaborador (máquina E), como parte do total de RAM que a E12e mede.',
          '**30/11/2026 — Plano v2: estudos e provas no VIctory antes do núcleo; portões G1–G9** (PR #5 do Porto). O trabalho agora anda em quatro trilhas: estudos, provas de conceito dentro do victory-native, o núcleo do Porto e a bancada de medição. O núcleo só começa quando portões objetivos fecharem, medidos com log. Duas decisões novas: **medir o piso do jogo antes de construir** e **provar no VIctory antes do Porto**.',
          '**30/11/2026 — F3.2 encerrada, sem ganho** (PR #9 do victory-native): correta, com imagem limpa, mas o A/B 3×3 ficou abaixo de 2 % de diferença. Foi para `exp/`, e a F3.3, com o mesmo perfil, não será feita. Era o último corte na tradução por draw.',
          '**30/11/2026 — O crash na carga piorou:** 3 de 6 cargas do controle caíram no A/B da F3.2. Medir a taxa (M5) virou a tarefa urgente da bancada.',
          '**30/11/2026 — Ray tracing medido:** com o builder emulado ligado, a placa de referência faz 4,4–4,8 fps (108–114 ms de GPU), com imagem coerente. A meta de fps com ray tracing só será escrita depois de medir nas duas máquinas de teste.',
          '**29/11/2026 — Nasceu o Porto:** repositório novo e privado. O victory-native fica como referência e, nesta primeira etapa, como bancada de provas.',
          '**29/11/2026 — Ray tracing por hardware entrou no plano:** a fidelidade gráfica do console virou meta, com sombras, luz indireta e reflexos nos RT cores da placa.',
          '**29/11/2026 — F2.1 mergeada** (PR #8 do victory-native): os buffers que só os shaders escrevem ficam na placa. Cópia de volta de 5 para 0,6 MB por frame, **+1 a +1,5 fps**.',
        ],
      },
      stats: [
        {
          label: 'fps hoje na cena de referência',
          value: '~15–16',
          unit: 'fps',
          detail: '61–66 ms por frame, na `main` do victory-native com o corte da cauda (D3). Andando reto: ~19–20 fps.',
          evidence: 'medido',
          source: 'PLANO.md §1.1',
        },
        {
          label: 'Frames acima de 100 ms',
          value: '~0,2–1',
          unit: '%',
          detail: 'com o corte da cauda (D3), contra 2–33 % antes. O estado ruim sumiu em ~2.100 s de cena.',
          evidence: 'medido',
          source: 'PLANO.md §1.1 e §1.2',
        },
        {
          label: 'Crash na carga',
          value: '4 de ~22',
          unit: 'runs',
          detail: 'no A/B da F2.1; **3 de 6** cargas do controle no A/B da F3.2 (30/11). Medir a taxa (M5) é a tarefa urgente da bancada; o portão pede no máximo 1 em 20.',
          evidence: 'medido',
          source: 'PLANO.md §1.1 e §4.3',
        },
        {
          label: 'RAM privada do processo',
          value: '~26,5–27',
          unit: 'GB',
          detail: 'working set ~21 GB. O alvo do Porto é ~10–13 GB; é estimativa, não medição.',
          evidence: 'medido',
          source: 'PLANO.md §1.1 e §7',
        },
      ] as Stat[],
      done: {
        title: 'Já resolvido',
        items: [
          '**Travadas longas contidas (D2/D3):** as chamadas de memória ao Windows ficavam ~20× mais lentas; cortar as chamadas eliminou o estado ruim e tirou ~4 GB de RAM.',
          '**Rastro em volta dos objetos** (um frame antigo congelado na imagem): causa achada e corrigida.',
          '**F2.1, pool de buffers só da placa:** validada e mergeada (PR #8 do victory-native).',
          '**Engenharia reversa:** camada de dispositivo, recursos, descritores, memória (13 pools) e streaming mapeados.',
        ],
      },
      doing: {
        title: 'Pronto para começar (a execução ainda não começou)',
        items: [
          '**Etapa 0, a bancada:** CI rodando de verdade, harness que qualquer pessoa roda sem editar, a taxa do crash de carga e um quadro de tarefas com dono e arquivos reservados.',
          '**Urgente: a taxa do crash de carga (M5).** Em 30/11, 3 de 6 cargas do controle caíram. Sem uma bancada estável (no máximo 1 crash em 20 cargas), nenhuma prova é promovida.',
          '**Começam já:** os estudos de engenharia reversa (primeiro, a tabela de símbolos compartilhada) e a primeira prova no VIctory, o **motor de ganchos** (V1).',
        ],
      },
      paused: {
        title: 'Esperando a vez',
        items: [
          '**O núcleo do Porto:** só começa com os portões G1–G5 e G8 verdes. O G5 é a imagem: o que o nosso código desenha tem que sair idêntico ao original. O custo é medido a cada passo e não segura o começo. Até lá, quem é do núcleo escreve os desenhos, trabalha nas provas e já pode escrever partes do motor que ainda não rodam no jogo.',
          '**Pele que escurece** depois de alguns minutos: causa provável achada, correção escrita, ainda não compilada nem testada.',
          '**Crash intermitente na carga:** duas hipóteses vivas, um overlay de terceiros na nossa fila ou a ordem entre filas. Teste: 20 cargas com os overlays de sempre e 20 sem.',
        ],
      },
      learned: {
        title: 'Testado e encerrado',
        items: [
          '**Cortes na tradução por draw** (views únicas, tabela de índices, cache de descritores e outros): corretos, sem ganho. Uma sonda mostrou teto de ~2–3 % para o que sobrava.',
          '**F3.2, o último corte** (os slots adiados pelos draws): correta, imagem limpa, sem ganho (diferenças abaixo de 2 % no A/B 3×3). A F3.3 tem o mesmo perfil e não será feita.',
          '**Cache em disco das texturas decodificadas:** correto, sem ganho mensurável. A decodificação já custa pouco.',
        ],
      },
    },

    stages: {
      title: 'As etapas do Porto',
      intro:
        'Cinco etapas. As duas primeiras começam já e correm juntas. Entre as provas e o núcleo há **portões**: testes com critério escrito antes, medidos no jogo com log. Sem os portões verdes, o núcleo não começa. Nenhuma etapa tem data prometida.',
      items: [
        { id: 'e0', name: 'Etapa 0', title: 'Bancada', status: 'planejado', summary: 'CI rodando, harness portátil, taxa do crash de carga (urgente), quadro de tarefas. É a primeira a começar, quando a execução for liberada.', plain: 'Arrumar a oficina para muita gente.' },
        { id: 'e1', name: 'Etapa 1', title: 'Estudos', status: 'planejado', summary: 'Engenharia reversa e sondas que só contam (E1–E17), cada uma com pergunta, prazo e critério de parada. Começa já, junto com a Etapa 0.', plain: 'Entender o motor antes de mexer.' },
        { id: 'e2', name: 'Etapa 2', title: 'Provas no VIctory', status: 'planejado', summary: 'Cada ideia do núcleo testada dentro do victory-native, atrás de uma chave desligada: ganchos, piso do jogo, oráculo, um passe nativo; memória e ritmo em paralelo. A V1 começa já.', plain: 'Provar que funciona antes de construir.' },
        { id: 'e3', name: 'Etapa 3', title: 'Núcleo', status: 'planejado', summary: 'Quando a imagem sair idêntica e os portões G1–G5 e G8 ficarem verdes: o Porto nasce de uma versão do victory-native e troca a emulação pelo backend nativo, degrau por degrau, medindo fps e custo a cada um.', plain: 'O motor falando direto com a placa.' },
        { id: 'e4', name: 'Etapa 4', title: 'Fidelidade e alcance', status: 'planejado', summary: 'Ray tracing nativo (depois dos portões de RT), recursos de PC no backend nativo, perfis para 16/8 e 6 GB, a ferramenta para o usuário e o Vulkan.', plain: 'A imagem do console, em mais máquinas.' },
      ] as Stage[],
    },

    method: {
      title: 'Como o trabalho anda: quatro trilhas',
      intro: 'Uma regra atravessa tudo: diferença menor que 5 % é ruído, e "deve melhorar" sem medição não vale.',
      steps: [
        {
          title: 'Estudar',
          text: 'Uma pergunta fechada sobre o motor, com prazo (padrão: 1 semana) e critério de parada. Entrega um documento ou uma sonda que só conta, sem mudar o jogo. Cada resposta leva nível de evidência A, B ou C.',
        },
        {
          title: 'Provar no VIctory',
          text: 'Uma ideia do núcleo testada dentro do victory-native, atrás de uma chave desligada: o jogo abre? quebra? quanto custa? Cada prova diz **o que prova e o que não prova**.',
        },
        {
          title: 'Construir o núcleo',
          text: 'O backend nativo de verdade, no repositório do Porto, **depois dos portões**: o último é a imagem idêntica. As partes do motor que ainda não rodam no jogo já podem ser escritas. A emulação antiga fica de reserva ao lado, e o jogo roda o tempo todo.',
        },
        {
          title: 'Medir (a bancada)',
          text: 'Sempre a mesma cena, contra um controle da `main` na mesma máquina: A/B intercalado com 3 runs de 300 s ou mais por braço, folha de capturas olhada por uma pessoa e veredito escrito.',
        },
      ],
    },

    team: {
      title: 'Quem faz',
      text:
        'Um mantenedor e colaboradores voluntários da comunidade de uma live (o plano foi escrito para 40+ pessoas com hardware diferente), com agentes de IA ajudando no código, nas sondas e na análise. Merge só pelo mantenedor; agente de IA não aprova o próprio PR.',
    },

    community: {
      title: 'Como ajudar',
      intro:
        'Os repositórios são privados. O caminho para contribuir é o Discord: lá a gente combina quem pega cada tarefa e reserva os arquivos, para duas pessoas não mexerem no mesmo lugar. Para rodar a build de hoje: a sua própria cópia do jogo e 32 GB de RAM ou mais. Com 16 GB, dá para ajudar em engenharia reversa, nas sondas de memória e em revisão.',
      ways: [
        { title: 'Estudos e engenharia reversa', text: 'Responder perguntas sobre o motor com a sua cópia do jogo, sempre com nível de evidência e sem colar código dele.' },
        { title: 'Provas e núcleo', text: 'Rust de baixo nível e D3D12: ganchos, oráculo, memória, descritores e passes nativos, primeiro como provas no VIctory.' },
        { title: 'Medição e compatibilidade', text: 'Rodar o benchmark e as sondas na sua máquina. Quanto mais variado o hardware (CPUs, placas AMD, NVIDIA e Intel, pouca RAM), melhor.' },
        { title: 'Recursos de PC', text: 'FSR 4, DLSS, frame generation, Reflex e Anti-Lag 2, como opcionais, depois do ritmo de 30 fps.' },
      ],
    },

    glossary: {
      title: 'Glossário rápido',
      items: [
        { term: 'fps / frametime', text: 'quadros por segundo / quanto tempo leva cada quadro. 30 fps = 33,3 ms.' },
        { term: 'Nativo', text: 'o motor do jogo fala direto com o PC, sem uma camada fingindo ser o console a cada desenho.' },
        { term: 'Gancho', text: 'trocar, na memória e na hora da carga, uma função do motor por uma nossa. O arquivo do jogo nunca é alterado.' },
        { term: 'Reserva', text: 'a emulação antiga, mantida ao lado enquanto cada parte não fica nativa. Assim o jogo roda o tempo todo.' },
        { term: 'Prova de conceito', text: 'uma ideia testada dentro do victory-native, atrás de uma chave desligada, antes de virar código do Porto.' },
        { term: 'Portão', text: 'um teste com critério escrito antes, medido no jogo com log. Só depois que ele fecha a etapa seguinte começa.' },
        { term: 'Piso do jogo', text: 'quanto tempo o próprio jogo gasta por frame quando a nossa parte não faz nada. Se passar de 33 ms, nenhum backend chega a 30 fps naquela cena.' },
        { term: 'Oráculo', text: 'um teste que compara, desenho a desenho, o estado que nós lemos do motor com o que a emulação recebe. Zero diferenças prova que lemos certo.' },
        { term: 'Descritor', text: 'uma "ficha" que diz à placa onde está um recurso e como lê-lo.' },
        { term: 'Cauda', text: 'os quadros muito lentos (acima de 100 ms) que viram travadas, mesmo com a média boa.' },
        { term: 'A/B', text: 'runs alternados com e sem a mudança, na mesma cena, para separar ganho de ruído.' },
        { term: 'Frame generation', text: 'quadros inventados entre os reais. Deixa a imagem mais fluida, mas não conta como desempenho aqui.' },
        { term: 'Ray tracing', text: 'calcular raios de luz para sombras, luz que rebate e reflexos. Por hardware: nos núcleos da placa feitos para isso (RT cores).' },
        { term: 'Bancada', text: 'o que deixa muita gente medir do mesmo jeito: CI, harness, cenas de medição e o quadro de tarefas.' },
      ],
    },
  },

  // =============================================================================================
  // ABA 2 — AVANÇADO
  // =============================================================================================
  advanced: {
    intro:
      'Para quem quer desenvolver ou acompanhar a fundo. A fonte é o `PLANO.md` do Porto (v2, PR #5); as medições e a engenharia reversa vêm do victory-native (`docs/native/`). Números da máquina de referência, na cena de referência, salvo indicação.',

    approach: {
      title: 'Abordagem',
      intro:
        'Um processo só, código do jogo nativo na CPU, e as funções do próprio motor como fronteira. Decisões tomadas; só se reabrem com dado novo.',
      items: [
        {
          title: 'Um processo, nada alterado no disco',
          text: 'O nosso executável lê o do jogo e o carrega na própria memória, fazendo o papel do carregador do Windows. As "DLLs do console" (memória, arquivos, DirectStorage, threads, gráficos) são funções nossas, chamadas no mesmo processo.',
        },
        {
          title: 'Patch em memória primeiro',
          text: 'Na carga, trocamos funções do motor por funções nossas. **Enganchamos onde a lógica é consumida** (flush, draw, dispatch), não onde é produzida: ~500 funções marcam estado sujo direto no contexto. O que fica fora do flush tem gancho próprio ou fica em passagem direta.',
        },
        {
          title: 'Executável modificado só se precisar',
          text: 'Só se um defeito ou custo **medido** exigir mudar código em muitos lugares, e um gancho não resolver (ex.: um grupo de estado que o oráculo não prevê e custa > 2 ms por frame). Mesmo assim, gerado **na máquina de cada usuário**, com a análise legal antes.',
        },
        {
          title: 'Nada do jogo distribuído, nunca',
          text: 'Nem executável, nem executável modificado, nem assets, nem código descompilado. Se um dia distribuirmos algo, será uma ferramenta que cada usuário roda na própria cópia.',
        },
        {
          title: 'Amarrado à build, com conferência',
          text: 'O executável é identificado por hash na carga, e cada gancho confere o **hash da sua janela original**; os bytes do jogo não vão para o repositório. Build diferente, ganchos desligados e o jogo pela reserva.',
        },
        {
          title: 'D3D12 agora, Vulkan depois',
          text: 'O backend nasce em D3D12 padrão. Piso de hardware: CPU com AVX2 e GPU com Shader Model 6.6; ReBAR e DXR 1.1 são aceleradores, cada um com caminho de reserva.',
        },
        {
          title: 'Medir antes de construir (decisão 10)',
          text: 'Nenhuma tarefa do núcleo de comandos começa antes de dois números medidos no VIctory: o **piso do jogo** (o frame com as chamadas de lista engolidas, na rua e numa cena densa) e o tempo gasto dentro das funções de flush do motor. Se o piso passar de 33,3 ms numa cena, a meta daquela cena é revista antes (portão G4).',
        },
        {
          title: 'Provar no VIctory antes do Porto (decisão 11)',
          text: 'Toda ideia do núcleo é primeiro uma **prova de conceito** no victory-native: atrás de uma chave desligada, em arquivo novo, ligada por uma linha no arquivo grande. O código do Porto nasce de um SHA do victory-native **depois** dos portões G1–G5 e G8. Até lá, o Porto guarda o plano, os desenhos e as conclusões.',
        },
      ],
    },

    architecture: {
      title: 'Arquitetura (o alvo do núcleo)',
      intro:
        'Quatro camadas e uma reserva. **Memória, descritores e comandos não são independentes:** o núcleo segue a ordem memória → recursos → descritores → comandos, e cada passo mede fps antes do seguinte.',
      layers: [
        {
          name: 'Base',
          crate: 'reaproveitada do VIctory',
          text: 'carregador (`victory-loader`, `victory-pe`), serviços do sistema (`victory-hle`: arquivos, threads, DirectStorage, memória, rede bloqueada), tradutor de shaders e cache (`victory-shader`, `victory-pipeline`), formatos (`victory-formats`), identidades da build (`victory-game`). Cópia com atribuição e SHA, GPL-3.0.',
        },
        {
          name: 'Ganchos',
          crate: 'nasce como prova (V1) · promovida na N2',
          text: 'tabela declarativa (endereço, hash da janela, convenção de chamada, a nossa versão, chave); realocador de prólogo; trampolins numa área reservada cedo; telemetria por thread, desligada por padrão.',
        },
        {
          name: 'Modelo do motor',
          crate: 'nasce do oráculo (V4)',
          text: 'as estruturas do motor em Rust, só os campos usados (objeto de recurso, contexto por thread, registro de descritor, pedaço do anel), com offsets por build.',
        },
        {
          name: 'Backend nativo',
          crate: 'novo · o "motor novo"',
          text: 'memória por intenção; recursos e descritores de PC; gravador de comandos; barreiras de verdade; filas e fences; apresentação a 30 fps; upscalers e frame generation; ray tracing por hardware (DXR). **É aqui que o peso some.**',
        },
        {
          name: 'Reserva',
          crate: 'mantida até sair',
          text: 'a emulação do VIctory (`victory-gpu`), para tudo que ainda não for nativo. Sem ela, o jogo ficaria sem imagem por semanas.',
        },
      ],
    },

    diagnosis: {
      title: 'Diagnóstico',
      intro:
        'Onde o tempo e a memória estão hoje, pela emulação. O ponto central: **o custo cresce em linha reta com os desenhos** e o frame é ditado pelos 4 workers da tradução; o próximo limite é a thread de submissão, que ainda não foi decomposta.',
      stats: [
        {
          label: 'CPU do código do jogo',
          value: '~30–35',
          unit: '%',
          detail: 'do processo. O resto é a nossa camada.',
          evidence: 'medido',
          source: 'PLANO.md §1.1',
        },
        {
          label: 'Workers da tradução',
          value: '~63',
          unit: 'ms cada',
          detail: '4 workers, 84–87 % do frame; ~240–260 thread-ms por frame.',
          evidence: 'medido',
          source: 'PLANO.md §1.1',
        },
        {
          label: 'Custo por desenho',
          value: '~40–45',
          unit: 'µs de CPU',
          detail: '~10 µs de relógio divididos nos 4 workers. 6 mil desenhos ≈ 60 ms.',
          evidence: 'medido',
          source: 'PLANO.md §1.1',
        },
        {
          label: 'Thread de submissão',
          value: '~43',
          unit: 'ms/frame',
          detail: 'o próximo limite, depois dos workers. Ainda não decomposta (estudo E10).',
          evidence: 'medido',
          source: 'PLANO.md §1.1',
        },
        {
          label: 'GPU ocupada',
          value: '~43',
          unit: '%',
          detail: 'não é o gargalo: a placa espera a CPU.',
          evidence: 'medido',
          source: 'PLANO.md §1.1',
        },
        {
          label: 'Memória de vídeo',
          value: '~10 + ~13',
          unit: 'GB',
          detail: '~10 GB na placa e ~13 GB de memória do sistema que a placa lê.',
          evidence: 'medido',
          source: 'PLANO.md §1.1',
        },
        {
          label: 'Cópias por frame',
          value: '~65–75',
          unit: 'MB',
          detail: 'para a placa, mais ~0,6 MB de volta (com a F2.1).',
          evidence: 'medido',
          source: 'PLANO.md §1.1',
        },
        {
          label: 'Crash na carga',
          value: '4 de ~22',
          unit: 'runs',
          detail: 'no A/B da F2.1; 3 de 6 cargas do controle no A/B da F3.2 (30/11). O watchdog do jogo mata o processo com o laço de frames preso (~30 s sem frame).',
          evidence: 'medido',
          source: 'PLANO.md §1.1 e §1.2',
        },
        {
          label: 'Ray tracing emulado ligado',
          value: '4,4–4,8',
          unit: 'fps',
          detail: '108–114 ms de GPU, imagem coerente, sem referência de correção (`log46`).',
          evidence: 'medido',
          source: 'PLANO.md §1.1',
        },
      ] as Stat[],
      profile: {
        title: 'Para onde vai o tempo de cada desenho',
        intro:
          'Sonda F3.0, por frame, somando os 4 workers. Cada passo existe por causa de uma das três verdades do console que o PC não tem.',
        evidence: 'medido' as Evidence,
        source: 'PLANO.md §1.3',
        bars: [
          { label: 'montar os slots de descritor (o descritor do PC é objeto do driver)', value: 36.6, display: '36,6 ms' },
          { label: 'segurar o recurso vivo enquanto a lista roda (no PC ele pode morrer)', value: 30.5, display: '30,5 ms' },
          { label: 'conferir se a cópia na placa está em dia (buffers, texturas e estado)', value: 22.5, display: '22,5 ms' },
        ],
        conclusion:
          'Total medido: **89,6 ms, só 35 % do tempo dos workers.** Os outros 65 % são "contabilidade da tradução" **sem decomposição**. Dos 36,6 ms de descritores, 26,8 ms são registros que mudaram.',
      },
      baseline: {
        id: 'linha-base',
        title: 'Linha de base da memória (victory-native, cena da rua)',
        intro: 'O "antes" medido de tudo o que a memória por intenção promete mudar. 300 s por run (log198: 12 min). Antes da F2.1.',
        evidence: 'medido',
        columns: ['Run', 'Build', 'fps', 'MB/f p/ placa', 'MB/f de volta', 'ms cópias', 'ms volta', 'mapeam./f', 'µs/cham.', 'RAM privada GB', 'RAM em uso GB'],
        align: ['l', 'l', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r', 'r'],
        rows: [
          ['log188', 'D3', '15,9', '76,4', '5,1', '15,4', '10,9', '64', '6,47', '26,8', '20,9'],
          ['log190', 'D3', '15,9', '75,5', '4,8', '15,6', '11,1', '73', '6,47', '26,4', '20,5'],
          ['log194', 'D3', '14,9', '78,7', '5,5', '16,7', '11,4', '78', '6,67', '26,5', '20,6'],
          ['log198', 'D3 (12 min)', '16,4', '72,2', '4,3', '15,4', '11,6', '51', '6,33', '26,7', '20,8'],
          ['log191', 'D2', '15,1', '78,3', '5,1', '16,2', '10,9', '66', '6,65', '26,6', '21,3'],
          ['log189', 'controle', '14,5', '99,4', '5,6', '20,6', '10,9', '66', '6,55', '30,9', '26,6'],
        ],
        notes: ['O D2/D3 já tirou ~4 GB de RAM e ~20 MB/frame de cópia em relação ao controle.'],
        source: 'maratona-nativo.md (victory-native), seção N1',
      } as DataTable,
    },

    re: {
      title: 'O que a engenharia reversa já entregou',
      intro:
        'Feita no victory-native (`docs/native/re/`). O nível de cada achado é o da origem e não sobe ao ser citado. Material sob NDA, saídas do Ghidra e o banco do executável ficam na pasta `private/` de cada um; no repositório entram só conclusões em paráfrase, com nomes nossos.',
      rows: [
        ['Camada de dispositivo', 'Um contexto por thread; ~35 funções gráficas e ~10 de compute gravam comandos (flush do estado, flush das tabelas, draw, dispatch, ExecuteIndirect, barreiras, submissão). (B; as de compute, C)'],
        ['Fora do flush', 'Um callback do motor dentro do draw; transições marcadas em 3.044 sítios e despejadas por 17 chamadores; clears, cópias, queries, VRS, syncs de pipeline; 5 listas pré-gravadas. (A/B)'],
        ['Caminho inline de comandos', 'Hoje desligado por dois truques da nossa camada. **Um backend nativo precisa manter os dois.** (A)'],
        ['Recursos', 'Onde o motor cria buffers, views de buffer por endereço e texturas sob demanda. Não existe um "CreateTexture" no sentido do PC, e **o gancho de criação de textura ainda não tem endereço.** (B)'],
        ['Recursos no mesmo endereço', 'Views em formatos diferentes do mesmo alvo: é a família de bugs do rastro e da pele. (A)'],
        ['Descritores', 'O motor faz cada registro **uma vez** e copia registros prontos para as tabelas de cada draw; os pontos de cópia já são interceptados hoje. A tabela por draw vive num anel que é o próprio heap do shader. (A/B)'],
        ['Memória', '13 pools, com quem lê e quem escreve cada um, medido por guarda de página **numa cena, por amostra**. O anel por frame tem 216 pedaços de 128 KiB. (A, cena única)'],
        ['Streaming', 'O DirectStorage escreve num page pool (~4 GB); o jogo mapeia nos tiles da textura, e isso é 92 % dos remapeamentos. (A)'],
        ['Filas', '4+1 filas criadas no início; 4 delas nunca usadas. (B)'],
        ['Contrato do console', 'Em paráfrase: o remapeamento de páginas do console tem equivalente direto no `UpdateTileMappings` do PC; e regras do PC que o desenho tem de respeitar (seção Memória). (A, documento)'],
        ['Ainda pendente de sonda', 'Onde termina o contexto do motor, um flag de páginas de 2 MB e a ligação entre a camada de interface e os draws.'],
      ],
      source: 'PLANO.md §3; victory-native re/R7–R12',
    },

    workflow: {
      eyebrow: 'Plano v2',
      title: 'Como o trabalho anda: estudos → provas no VIctory → núcleo',
      intro:
        'A v1 começava pelo núcleo do Porto. A v2 começa por **estudos** e **provas de conceito dentro do VIctory**, e só libera o núcleo quando portões objetivos fecharem.',
      tracks: {
        id: 'trilhas-regras',
        title: 'As quatro trilhas',
        evidence: 'meta',
        columns: ['Trilha', 'O que é', 'Onde roda', 'Muda o jogo?', 'Prefixo'],
        rows: [
          ['Estudo', 'pergunta fechada → documento ou sonda só de contadores', 'ER: `private/` + `docs/re/`; sondas: victory-native, atrás de `*_PROBE=1`', 'não', '`E`'],
          ['Prova de conceito', 'uma ideia do núcleo testada no VIctory: o jogo abre? quebra? quanto custa? o que prova?', 'victory-native, atrás de chave desligada, em arquivo novo', 'só com a chave', '`V`'],
          ['Núcleo', 'o backend nativo de verdade', 'o repositório do Porto, **só depois dos portões**', '—', '`N`'],
          ['Bancada e medição', 'o que faz as outras três funcionarem com muita gente: CI, harness, taxa de crash, quadro de tarefas', 'os dois repositórios', 'não', '`M`'],
        ],
        notes: [
          '**Estudo** começa com uma ficha de cinco campos: pergunta, método, entregável, critério de parada e prazo (padrão: 1 semana). Sem ficha, não começa.',
          '**Prova** diz no PR o que prova e o que não prova (no VIctory, um passe "nativo" ainda usa listas, heaps e fences da emulação: prova o leitor do contexto e os ganchos, não o backend). Mede a **sua métrica própria** (µs por draw, MB por frame, RAM), não só fps: com os workers saturados, um corte fora deles não vira fps. Prova encerrada sai da `main` para `exp/`.',
          '**Núcleo** só começa com G1–G5 e G8 verdes (o G5 é a imagem idêntica; o custo é medido à parte). Até lá, quem é do núcleo escreve desenhos (`docs/desenho/`), trabalha nas provas e já pode escrever partes do motor que ainda não rodam no jogo.',
        ],
        source: 'PLANO.md §4.1',
      } as DataTable,
      stages: {
        id: 'etapas',
        title: 'As etapas no tempo',
        evidence: 'meta',
        columns: ['Etapa', 'O que acontece', 'Começa', 'Termina quando'],
        rows: [
          ['0 — Bancada', 'CI rodando de verdade; decisão sobre o `fmt`; lista de testes instáveis; harness sem caminhos fixos; taxa do crash de carga; quadro de tarefas com dono e arquivos reservados; veredito da F3.2 (feito: sem ganho)', '**já**', 'G8 medido e M1–M6 fechadas'],
          ['1 — Estudos', 'toda a engenharia reversa e as sondas (E1–E17)', '**já**, junto com a Etapa 0', 'cada estudo, pelo próprio critério de parada'],
          ['2 — Provas no VIctory', 'motor de ganchos → ganchos de passagem → piso do jogo e oráculo → um passe nativo; memória e pacing em paralelo', 'V1 **já**; o resto conforme as dependências', 'G1–G5 + G8 verdes'],
          ['3 — Núcleo', 'o Porto nasce de um SHA do victory-native; backend nativo passo a passo', 'depois dos portões', '30 fps reais e estáveis em todas as cenas, pelo backend nativo'],
          ['4 — Fidelidade e alcance', 'ray tracing nativo, recursos de PC no backend nativo, perfis 16/8 e 6 GB, ferramenta para o usuário, Vulkan', 'conforme os portões R1–R3', '—'],
        ],
        source: 'PLANO.md §4.2',
      } as DataTable,
    },

    gates: {
      title: 'Portões do "mínimo viável provado"',
      intro:
        'Todos medidos no VIctory, com log. Os limiares de imagem são **escritos antes** do run. **O núcleo começa com G1–G5 e G8 verdes;** no G5, só a imagem decide. G6, G7 e G9 podem fechar em paralelo com o começo do núcleo (N0–N2).',
      table: {
        id: 'portoes-g',
        title: 'G1–G9',
        evidence: 'meta',
        columns: ['#', 'Portão', 'Critério', 'Se falhar'],
        rows: [
          ['G1', 'Cobertura dos ganchos', 'sonda de chamadores: 0 chamadas de lista, device ou fila vindas de função não mapeada, em **5 cenas × 300 s** (rua, interior, dirigindo, cutscene, menus/mapa)', 'mapear os chamadores novos (volta para E1/E2); o gancho daquele caminho fica em passagem direta'],
          ['G2', 'Modelo do contexto', '**oráculo diferencial** (V4): 0 divergências, draw a draw, em 3×300 s por cena; campos não identificados listados', 'o grupo de estado que diverge chama a função original; o resto segue'],
          ['G3', 'Ganchos estáveis', 'todos os ganchos de passagem instalados: 12 cargas + 3×300 s; crash não maior que o do controle; fps a ±5 %; custo dos ganchos medido', 'revisar o realocador e os trampolins (V1)'],
          ['G4', 'Piso do jogo', 'frame com as chamadas de lista engolidas: **≤ 25 ms na rua e ≤ 33 ms na cena densa**', '**a meta de 30 fps é revista com o mantenedor** antes de qualquer código do núcleo (por cena; ou a CPU do próprio jogo vira a frente principal)'],
          ['G5', 'Um passe ponta a ponta', 'um passe de compute (V5) e um gráfico (V6) gravados por nós, **idênticos ao original**; o custo é medido à parte e não segura o corte', 'parar em memória + descritores no VIctory e reavaliar o núcleo de comandos'],
          ['G6', 'Memória', 'V7a–V7d: RAM privada antes e depois; 0 toques da CPU nas páginas retiradas em 5 cenas e num ciclo salvar/carregar/morrer/trocar de personagem; soak de 20 min sem device removido', 'o pool volta ao caminho antigo com aviso, como na F2.1'],
          ['G7', 'Descritores', 'F3.2 fechada sem ganho (30/11); desenho do espelho por registro de origem, com versão por frame em voo e samplers desduplicados (~32 mil slots → 2.048), conferido contra o oráculo (V4)', 'o núcleo desenha os descritores do zero (N5)'],
          ['G8', 'Estabilidade da bancada', 'crash de carga **≤ 1 em 20 cargas** no controle', 'nenhuma prova de comportamento é promovida; a causa do crash vira a frente principal'],
          ['G9', 'Segundo fabricante', 'G3 e G5 (a imagem) repetidos na máquina B (NVIDIA)', 'o problema do fabricante entra como tarefa antes da N4'],
        ],
        source: 'PLANO.md §4.3',
      } as DataTable,
      rt: {
        id: 'portoes-r',
        title: 'Portões de ray tracing: R1–R3',
        intro: 'Antes deles, só rodam estudos e provas de RT: E13, E14 e V11. O ray tracing nativo (N10) espera os três.',
        evidence: 'meta',
        columns: ['#', 'Portão', 'Critério'],
        rows: [
          ['R1', 'Estáticas sem builder parcial', 'formato empacotado decodificado (testado contra as estruturas reidratadas), **ou** etapas de reidratação isoladas sem corromper a memória do jogo em 3×300 s'],
          ['R2', 'Estruturas aceitas', '100 % das BLAS e instâncias aceitas pelo driver, antes de qualquer número de fps'],
          ['R3', 'Meta escrita', 'E14 medida nas duas máquinas → meta de fps com RT por máquina, escrita no plano'],
        ],
        source: 'PLANO.md §10.5',
      } as DataTable,
    },

    memoryDesign: {
      eyebrow: 'V7 no VIctory · N9 no núcleo',
      title: 'Memória por intenção: uma cópia só',
      intro:
        'O destino de cada pool, por classe de máquina. O que a CPU do jogo lê fica na RAM, usado no lugar; o que só a GPU usa vai para a VRAM, sem páginas de RAM. **É a única frente com ganho medido hoje, e pode ser entregue no próprio VIctory (V7).**',
      table: {
        id: 'pools',
        title: 'Destino de cada pool',
        evidence: 'estimado',
        columns: ['Pool', 'Tamanho', 'Quem lê (medido numa cena)', '16 GB RAM + 8 GB VRAM', '≥ 32 GB RAM + ≥ 12 GB VRAM'],
        rows: [
          ['Heap de 32 bits', 'descritores e anel, 185 MB', 'CPU e GPU', 'RAM, usado no lugar', 'idem'],
          ['Onion', '~2,5 GB', 'CPU muito, GPU', 'RAM', 'idem'],
          ['Pools só da CPU', '~0,4 GB + ~0,1 GB do heap esparso (medido, E19c)', 'CPU', 'RAM, sem guarda', 'idem'],
          ['Garlic', '1,28 GB', 'CPU escreve, GPU lê', 'aberta no lugar (trava as páginas na RAM enquanto o heap existir)', '`GPU_UPLOAD` via ReBAR, **medindo o líquido na thread de submissão** (uma tentativa antiga custou +5–6 ms nela)'],
          ['ST', '1,79 GB reservados, ~313 MB vivos', 'só a GPU', 'VRAM, sem páginas de RAM', 'idem'],
          ['Page pool + alias', 'até ~4 GB', 'só a GPU', 'VRAM com orçamento de tiles', 'VRAM inteira'],
          ['Render targets e o nosso', '—', 'GPU', 'VRAM', 'idem'],
        ],
        notes: [
          '**Alvo (estimativa C):** RAM privada de ~26,5 para **~10–13 GB**. Depende de os ~9 GB de cópias que a placa lê caírem junto. O heap e o CRT do jogo já foram medidos: **~93 MB** fora dos pools do console (E19c, medido, máquina E). **Ainda não se mediu** o nosso irredutível (E12e), e a F2.1 não baixou RAM nenhuma.',
        ],
        source: 'PLANO.md §7.2',
      } as DataTable,
      rules: {
        title: 'Regras que a engenharia reversa e as medições impõem',
        items: [
          '**Rede de segurança antes de tirar páginas:** nenhum pool perde as páginas de RAM sem (1) uma rede como a da F2.1 (toque materializa, guarda de página, aviso), (2) 0 toques em 5 cenas × 300 s e num ciclo salvar/carregar/morrer/trocar de personagem, e (3) um caminho de volta definido. No page pool, é reler do disco pelo DirectStorage.',
          '**O anel e o heap de 32 bits não vão para a memória da placa:** a CPU do jogo lê ali.',
          '**Não abrir no lugar o que vai receber tiles:** isso remove o device.',
          '**No PC, heap visível ao shader não pode ser origem de cópia de descritores:** os convertidos ficam num heap só da CPU e são copiados para o heap do shader.',
          '**O remapeamento de páginas do jogo vira `UpdateTileMappings` na fila do jogo.** Antes, conferir o flag de 2 MB (E12).',
          '**A garlic só é lida pela CPU depois de uma fence.**',
          '**Tile nulo lê preto:** o orçamento de tiles precisa de uma métrica automática de "textura preta", não só o olho na folha.',
          '**Soak de 20–30 min** em toda mudança de memória: runs de 300 s não veem a curva longa.',
        ],
      },
    },

    nativeDesign: {
      eyebrow: 'Desenho-alvo do núcleo (N3–N8)',
      title: 'Recursos, descritores e comandos nativos',
      items: [
        { title: 'Recursos', text: 'O motor cria um buffer ou uma textura → o backend cria o recurso D3D12 no heap do pool certo e guarda a referência junto ao objeto do motor. O fim do "segurar vivo" a cada draw só vem com duas condições conferidas no código (E11): a fence que o jogo vê completa depois do host, e o que nós despejamos passa por uma fila de destruição por fence.' },
        { title: 'Descritores', text: 'O descritor do host é feito **uma vez**, num heap só da CPU, e copiado para o heap visível. Como a tabela por draw vive num anel que é o próprio heap do shader, **o espelho precisa de versão por frame em voo**, ou de atraso até a submissão. Samplers desduplicados.' },
        { title: 'Comandos', text: 'As funções do motor gravam numa lista nossa, incluindo o que fica fora do flush (clears, cópias, queries, VRS, as 5 listas pré-gravadas e o callback de dentro do draw). Os dois truques do caminho inline continuam. Os argumentos de `ExecuteIndirect` podem carregar handles escritos pela GPU (E7).' },
        { title: 'Barreiras e filas', text: 'O rastreador do jogo usa estados do console; a tradução é B, e barreira errada dá corrupção intermitente ou device removido. A camada de debug do D3D12 roda só no caminho nativo. Cada fila do jogo é mapeada com a ordem dele; o mapeamento de tiles entra na fila.' },
        { title: 'Modo híbrido', text: 'A troca de dono é **por lista inteira, ou por contexto**, nunca no meio de uma lista; na troca, todo o estado é marcado sujo. A reserva segue dona do estado de recurso e das fences até a N7. O mapa "endereço do jogo → recurso do host" continua; o que sai é a conferência por draw. Um gravador na fronteira dos ganchos (N3b) permite A/B sem o jogo.' },
        { title: 'Shaders traduzidos', text: 'Hoje o shader traduzido indexa o heap na ordem do jogo e recebe root views pelo endereço do jogo; os programas de ray tracing leem memória do jogo por endereço cru, num diretório que cobre só endereços abaixo de 128 GiB. Mudar o modelo de bindings é mudança de tradutor: versão nova e warm em todas as máquinas.' },
        { title: 'Apresentação a 30 fps', text: 'Pacing nosso a 33,3 ms, depois de corrigir a cascata do relógio do pacer atual. "Travado" se mede: % de frames entre 32 e 35 ms, desvio do intervalo, frames perdidos por minuto. Faltam: alt-tab, troca de resolução, perda de device, suspender e retomar a fila, HDR e VRR.' },
        { title: 'Recursos de PC', text: 'FSR 4 (já no VIctory), DLSS (Streamline), XeSS. Frame generation, Reflex e Anti-Lag 2 **só depois do pacing (V9) e com a taxa do crash de carga conhecida (M5)**. SDKs proprietários são carregados em runtime, se o usuário os tiver; nunca no repositório.' },
      ],
      source: 'PLANO.md §6, §8 e §9',
    },

    rtDesign: {
      eyebrow: 'Etapa 4 · portões R1–R3',
      title: 'Ray tracing por hardware (DXR)',
      intro:
        'A fidelidade gráfica do console é meta, e ela exige ray tracing por hardware. O que já se sabe, o que a v2 corrigiu e o desenho, que só roda depois dos portões R1–R3.',
      today: {
        title: 'O que se sabe',
        items: [
          '**O jogo não usa API de ray tracing:** a travessia é compute do próprio jogo; só o teste de um nó é instrução de hardware no console. As estruturas estão no formato de nó do hardware do console.',
          '**Estáticas** vêm empacotadas e são reidratadas pelos programas do **builder de BVH do jogo**; **dinâmicas** são construídas e refeitas por frame pelos mesmos 52 programas.',
          '**O builder é tudo-ou-nada:** rodando em parte, gravou bounds inválidos e derrubou o jogo.',
          '**64 shaders de trace** (20 opacos de um mesmo modelo, 36 com alpha test, 8 complexos), mais **5 programas que hoje nem traduzem**. O **resolve de reflexos** tem ~1.000 variantes fora da auditoria.',
          '**Medido na RX 9060 XT (`log46`):** builder emulado ligado, **4,4–4,8 fps, 108–114 ms de GPU**, imagem coerente. Em outros forks, o emulado acerta só 8 de 65 estruturas dinâmicas. Não há imagem de referência do console.',
          '**Já feito na trilha DXR do VIctory:** detecção de DXR, extrator e BLAS/TLAS, emissor de `RayQuery` (64 de 64 raios iguais) e auditoria dos shaders de trace. No driver da AMD, BLAS e TLAS pedem submissões separadas com fence (duas submissões e uma espera por frame), e ler resultado sem acerto derruba o driver. NVIDIA e Intel não foram testadas.',
          '**O único fork que ligou o TLAS do host ao jogo** teve 3.598 de 4.007 BLAS recusadas.',
        ],
        source: 'PLANO.md §1.1 e §10.1',
      },
      why:
        '**No Porto, a fronteira é o motor:** enganchamos onde o jogo entrega geometria e instâncias ao builder e onde ele pede tamanhos, e construímos as estruturas nós mesmos, com DXR. Mas a CPU do builder pesa (+10 ms de preparo numa RTX 5080) sobre uma CPU que já é o gargalo.',
      fixes: {
        title: 'O que a v2 corrigiu no desenho da v1',
        items: [
          '**"Deixar a reidratação rodar e substituir o resto" é o builder parcial,** que já derrubou o jogo. Agora é preciso decodificar o formato empacotado **ou** provar que as etapas de reidratação rodam isoladas sem corromper a memória do jogo (R1).',
          '**Não existe "grupo complexo emulado":** se as estruturas são nossas, todo shader de trace precisa do `RayQuery` ou lê memória vazia. Os 8 complexos e os 5 que não traduzem entram no escopo, ou o RT por hardware fica desligado onde eles atuam.',
          '**Estáticas e dinâmicas não são duas frentes paralelas:** o tudo-ou-nada do builder as amarra numa frente só.',
          '**"Igual ao builder emulado" deixou de ser a referência:** o emulado erra muito. A referência passa a ser a coerência física, com casos de teste escritos antes.',
        ],
      },
      design: [
        { title: 'Estruturas estáticas', text: 'BLAS a partir das estruturas reidratadas, ou do formato decodificado (R1), construída uma vez e guardada em cache.' },
        { title: 'Estruturas dinâmicas', text: 'BLAS pelas entradas do builder, com refit.' },
        { title: 'Tamanhos e TLAS', text: 'Respostas de tamanho dadas por nós, na hora; TLAS por frame, com o mapa de ids batendo em todas as variantes do resolve de reflexos.' },
        { title: 'Shaders de trace', text: '`RayQuery` na ordem: os 20 opacos → os 36 com alpha test → os 8 complexos e os 5 que não traduzem. Muda a chave do cache de shaders: warm obrigatório.' },
        { title: 'Memória', text: 'BLAS, TLAS e scratch em VRAM, com orçamento por classe de máquina.' },
        { title: 'Sem ray tracing', text: 'A luz indireta aproximada do VIctory, como modo de desempenho mínimo (V14).' },
      ],
      goals: [
        '**Fidelidade:** a referência é a **coerência física**: sombra onde há oclusor, sem vazamento de luz, reflexo com geometria. Os casos de teste são escritos antes, e o portão R2 pede 100 % das estruturas aceitas pelo driver antes de qualquer número de fps.',
        '**Desempenho:** a meta de fps com RT **ainda não existe**. Ela é escrita por máquina depois da E14 (refazer a medição do `log46` na `main` atual, nas máquinas A e B, nas 5 cenas): é o portão R3.',
      ],
      source: 'PLANO.md §0 (decisão 8) e §10',
    },

    tracks: [
      {
        track: 'Trilha M',
        title: 'Bancada e medição',
        mode: 'Etapa 0 · começa já',
        items: [
          { code: 'M1', title: 'CI que roda de verdade', status: 'planejado', now: true, text: 'Descobrir por que o workflow do victory-native tem 0 execuções e consertar, com `cargo test`, `xtask policy` e `xtask switches` no CI. Pronto quando todo PR mostra os portões rodados.', deps: 'nada' },
          { code: 'M2', title: 'Decisão do `fmt`', status: 'planejado', now: true, text: 'A base acusa 4.380 trechos fora do padrão: formatar tudo num PR único, numa janela sem PRs abertos, ou proibir formatação automática. Decisão do mantenedor.', deps: 'nada' },
          { code: 'M3', title: 'Lista de testes instáveis', status: 'planejado', now: true, text: 'A lista, mais um rótulo de "conhecido" no CI.', deps: 'paralela com M1' },
          { code: 'M4', title: 'Harness portátil', status: 'planejado', now: true, text: 'Sem caminhos fixos; avisa se o nome do executável mudou (cache frio do driver) e se há build ou Ghidra rodando. Pronto quando um colaborador roda o controle na própria máquina sem editar nada.' },
          { code: 'M5', title: 'Taxa do crash de carga (urgente)', status: 'planejado', now: true, v1: 'P6.1', text: '**Urgente:** em 30/11, 3 de 6 cargas do controle caíram. 20 cargas curtas no controle com os overlays de sempre e 20 sem os overlays suspeitos. Também testa as duas hipóteses do crash. Se a taxa for alta sem overlays, a ordem entre filas vira o estudo principal (E5).', gate: '→ G8' },
          { code: 'M6', title: 'Quadro de tarefas', status: 'planejado', now: true, text: 'Cada tarefa deste catálogo com dono, branch e **arquivos reservados**. Para 40 pessoas, "combinar no Discord" não escala.' },
          { code: 'M7', title: 'Veredito da F3.2', status: 'concluido', evidence: 'medido', text: '**Feito (30/11):** sem ganho no A/B 3×3 (diferenças abaixo de 2 %); foi para `exp/` (PR #9 do victory-native). Fecha a decisão de parar de otimizar a tradução por draw.', gate: '→ G7 (parte)' },
          { code: 'M8', title: 'Protocolo multi-máquina', status: 'planejado', now: true, text: 'O formato do par controle/teste que um colaborador envia (logs, driver, overlays, orçamento de VRAM) e quem consolida. Um run só vale com o orçamento de VRAM a ±5 % do controle: num mesmo A/B ele variou de 7,7 a 13,7 GB.' },
          { code: 'M9', title: 'Cenas de medição além da rua', status: 'planejado', text: 'Interior, dirigindo rápido, cutscene, menus/mapa, ciclo salvar/carregar, cena densa: um save por cena e o protocolo. O save fica fora do repositório.', deps: 'M4' },
        ],
      },
      {
        track: 'Trilha E',
        title: 'Estudos',
        mode: 'Etapa 1 · começam já, paralelos entre si salvo indicação',
        items: [
          { code: 'E17', title: 'Símbolos compartilhados', status: 'planejado', now: true, text: 'Uma tabela RVA → nome nosso, com nível e **reserva de faixa** por pessoa. O Ghidra é um por máquina, e sem essa tabela os nomes divergem. **Vem antes dos outros documentos de ER, ou junto.**', deps: 'nada' },
          { code: 'E1', title: 'Sonda de chamadores', status: 'planejado', now: true, v1: 'P1.7', text: '100 % das chamadas de lista, device e fila vêm das funções mapeadas? Quanto custa cada uma? **É o primeiro estudo:** diz quais funções importam para a E2. O primeiro lote roda só na rua.', deps: 'M9 (as cenas)', gate: '→ G1' },
          { code: 'E2', title: 'Contexto do motor, por grupo de estado', status: 'andamento', now: true, v1: 'P1.1', text: 'E2a, E2b, …, um grupo por pessoa (pipeline, root, VB/IB, render targets, viewport, tabelas…): quais campos o flush de cada grupo lê, e com que significado. Se falhar, o grupo fica em passagem direta. **E2a–E2e prontas (01/12);** falta a E2f (viewport e scissor). Na E2c (VB/IB e topologia), o oráculo compara o grupo lendo ~550 bytes por flush.', deps: 'o primeiro lote da E1', gate: '→ V4' },
          { code: 'E3', title: 'Objeto de recurso e recursos no mesmo endereço', status: 'planejado', now: true, v1: 'P1.2', text: 'Layout, ciclo de vida, quem libera, onde nasce a textura do ponto de vista do motor, e quais recursos dividem endereço com formatos diferentes. Pronto quando a lista de casos serve à N4.' },
          { code: 'E4', title: 'Barreiras em grupo', status: 'planejado', now: true, v1: 'P1.3', text: 'O formato dos grupos e a tradução para barreiras do D3D12, com os 17 chamadores de despejo.' },
          { code: 'E5', title: 'Filas, fences, submissão e watchdog', status: 'planejado', now: true, v1: 'P1.4', text: 'As 4+1 filas, o anel de 2 frames e a ordem entre filas (uma hipótese do crash). O que mantém o watchdog feliz, e como desligá-lo para depurar.' },
          { code: 'E6', title: 'Laço de frame e apresentação', status: 'planejado', now: true, v1: 'P1.5', text: 'Onde travar em 30: o degrau de 50 ms do pacer atual, e os caminhos de alt-tab, troca de resolução, perda de device e suspender/retomar.' },
          { code: 'E7', title: '`ExecuteIndirect` e bundles', status: 'planejado', now: true, v1: 'P1.8', text: 'O jogo monta comandos à mão? Os argumentos carregam handle de descritor ou de pipeline escrito pela GPU?' },
          { code: 'E8', title: 'Tiling e layout', status: 'planejado', now: true, v1: 'P1.9', text: 'Teste unitário do bloco de 64 KiB do console contra o tile de 64 KiB do D3D12.' },
          { code: 'E9', title: 'Ligação da interface com os draws', status: 'planejado', now: true, text: 'Como a camada de interface chega aos draws. Baixa prioridade: o piloto passou a ser um passe de compute (V5).' },
          { code: 'E10', title: 'Decompor a thread de submissão', status: 'planejado', now: true, text: 'O que ocupa os ~43 ms por frame? É o limite seguinte. Sonda de contadores.' },
          { code: 'E11', title: 'Condições do "segurar vivo"', status: 'planejado', now: true, text: 'A fence que o jogo vê completa depois do host? Onde ficaria a fila de destruição?', gate: '→ N4' },
          { code: 'E12', title: 'Sondas de memória', status: 'andamento', now: true, v1: 'P3.0', text: 'Conjunto vivo do page pool (decide a classe de 8 GB), flag de 2 MB do mapeamento, faltas na reserva só da CPU, ponteiro do `Map` com ReBAR (abaixo de 128 GiB?), livro de RAM numa máquina com 16 GB. E12c mediu a distribuição em nível A; E12f, a instrumentação complementar, segue em andamento.', gate: '→ V7' },
          { code: 'E13', title: 'Engenharia reversa do ray tracing', status: 'planejado', now: true, v1: 'P8.0', text: 'A interface do builder e quem o chama; o ciclo de vida das estáticas e o formato empacotado (a reidratação é isolável?); o que a travessia devolve e o que o resolve espera; quanto da imagem depende de cada passe.', gate: '→ R1' },
          { code: 'E14', title: 'Medir o ray tracing emulado', status: 'planejado', now: true, v1: 'P8.1', text: 'Refazer o `log46` na `main` atual, nas máquinas A e B, nas 5 cenas.', gate: '→ R3 (a meta de fps com RT)' },
          { code: 'E15', title: 'Teste de RAM do mantenedor', status: 'planejado', now: true, text: '4 configurações, 3×300 s cada: 4 módulos a 2.933; o Windows limitado a 32 GB; 2 módulos a 2.933; 2 módulos a 3.800. As duas primeiras já; as outras depois dos cortes de RAM.', deps: 'C e D: G6' },
          { code: 'E16', title: 'Samplers e versões por frame dos descritores', status: 'planejado', now: true, text: 'Quantos samplers distintos existem de fato? Como funciona o versionamento da parte transitória da tabela? Entrada para V8 e N5.' },
        ],
      },
      {
        track: 'Trilha V',
        title: 'Provas de conceito no VIctory',
        mode: 'Etapa 2 · no victory-native, atrás de chave desligada, em arquivo novo',
        items: [
          { code: 'V1', title: 'Motor de ganchos mínimo', status: 'planejado', now: true, v1: 'P2.1', text: 'Tabela declarativa, realocador de prólogo (relativo a `rip`), área de trampolins reservada cedo, conferência por hash da janela, telemetria por thread desligada por padrão, testes. Pronto quando um gancho num ponto inócuo abre o jogo 12 vezes sem crash acima do controle.', deps: 'nada' },
          { code: 'V2', title: 'Ganchos de passagem direta', status: 'planejado', text: 'Flush do estado e das tabelas, draws, dispatch, `ExecuteIndirect`, barreiras, submissão: só contam, medem e chamam a original. Entrega o tempo dentro dos flushes (decisão 10).', deps: 'V1 e o primeiro lote da E1', gate: '→ G3' },
          { code: 'V3', title: 'Piso do jogo', status: 'planejado', text: 'Modo de medição que engole as chamadas de lista na entrada dos ganchos. A imagem quebrada é esperada; o watchdog precisa continuar vendo frames. Máquina A, depois a B.', deps: 'V2, E5', gate: '→ G4' },
          { code: 'V4', title: 'Oráculo diferencial do contexto', status: 'planejado', text: 'Na entrada do gancho, lê o contexto e prevê o estado; depois compara, draw a draw, com o que a emulação recebe. Incremental: um grupo por vez.', deps: 'V2 + os grupos prontos da E2', gate: '→ G2' },
          { code: 'V5', title: 'Um passe de compute gravado por nós', status: 'planejado', text: 'Um passe isolado, gravado numa lista nossa a partir do estado lido pelo oráculo, com a imagem comparada à reserva. **Substitui o piloto de interface da v1,** que não provaria o contexto, os descritores nem o flush.', deps: 'V4 (grupos de compute), E3', gate: '→ G5 (parte 1)' },
          { code: 'V6', title: 'Um passe gráfico gravado por nós', status: 'planejado', text: 'Com o custo de CPU por draw extrapolado para a cena.', deps: 'V5 e os grupos gráficos da V4', gate: '→ G5 (parte 2)' },
          { code: 'F2.1', title: 'Pool ST só na placa', status: 'concluido', evidence: 'medido', text: 'Cópia de volta 5 → 0,6 MB/frame, fps +1 a +1,5. Validada e mergeada (PR #8 do victory-native). A V7a continua daqui.' },
          { code: 'V7', title: 'Memória, em série por arquivo', status: 'planejado', v1: 'P3.1–P3.4', text: '**V7a:** ST sem páginas de RAM. **V7b:** garlic por classe de máquina, medindo o líquido na thread de submissão. **V7c:** heap de tiles nosso + `UpdateTileMappings` na fila. **V7d:** heap esparso de 64 KiB como memória privada. **É a única frente com ganho medido hoje.**', deps: 'a sonda de cada parte na E12', gate: '→ G6' },
          { code: 'V8', title: 'Descritores', status: 'planejado', text: 'Espelho por registro de origem, com versão por frame em voo, e samplers desduplicados, desenhados para o núcleo. A F3.2 deu sem ganho no VIctory porque o custo dos workers não está na criação das views.', deps: 'M7, E16', gate: '→ G7' },
          { code: 'V9', title: 'Pacing a 30 fps', status: 'planejado', now: true, v1: 'P5.1', text: 'Corrigir a cascata do relógio; conferir o degrau de 50 ms; medir o "travado".', deps: 'E6' },
          { code: 'V10', title: 'Pele que escurece', status: 'planejado', now: true, v1: 'P6.2', text: 'Compilar e testar a correção já escrita (hoje em `wip/`); A/B do mecanismo.' },
          { code: 'V11', title: 'Trazer a trilha DXR para o victory-native', status: 'planejado', v1: 'P8.2', text: 'Atrás de chave: detecção, extrator, BLAS/TLAS, emissor de `RayQuery`, auditoria. Mexe num arquivo grande, em série com a V7.', deps: 'em paralelo com E13 e E14' },
          { code: 'V12', title: 'Recursos de PC na apresentação do VIctory', status: 'planejado', v1: 'P5.2–P5.5', text: 'DLSS + FG, Reflex, Anti-Lag 2 (o FSR 4 + FG já existe). AMD para FSR e Anti-Lag; NVIDIA (máquina B) para DLSS e Reflex.', deps: 'V9 e M5' },
          { code: 'V13', title: 'Segundo fabricante', status: 'planejado', text: 'G3 e G5 repetidos na máquina B.', deps: 'G3, G5', gate: '→ G9' },
          { code: 'V14', title: 'Modo sem RT', status: 'planejado', now: true, v1: 'P8.6', text: 'O perfil de desempenho mínimo com a luz indireta aproximada, documentado.' },
        ],
      },
      {
        track: 'Trilha N',
        title: 'Núcleo do Porto',
        mode: 'Etapa 3 · depois de G1–G5 + G8 (no G5, a imagem idêntica); de N4 em diante, cada degrau mede a rua e a varanda',
        items: [
          { code: 'N0', title: 'Corte', status: 'planejado', text: 'O Porto nasce de um SHA do victory-native (base + reserva + o que as provas promoveram), com atribuição. Daí em diante, o victory-native só recebe correções. Pronto quando o fps fica a ±5 % do victory-native em 3×300 s, com a mesma folha.', gate: 'G1–G5 + G8' },
          { code: 'N1', title: 'Medição no Porto', status: 'planejado', v1: 'P0.3', text: 'Harness, scripts, livro de RAM, controle por máquina.', deps: 'N0' },
          { code: 'N2', title: 'Ganchos e modelo do motor definitivos', status: 'planejado', v1: 'P2.1/P2.2', text: 'Promover a V1 e o modelo do oráculo (V4).', deps: 'N0' },
          { code: 'N3', title: 'Modo híbrido, e o gravador na fronteira (N3b)', status: 'planejado', v1: 'P2.3', text: 'Troca de dono por lista inteira ou por contexto. A N3b grava e reproduz na fronteira dos ganchos, para A/B sem o jogo.', deps: 'N2' },
          { code: 'N4', title: 'Recursos nativos', status: 'planejado', v1: 'P4.2', text: 'Criação ganchada, recurso no heap do pool certo, recursos no mesmo endereço unificados, destruição por fence. Termina com fps medido.', deps: 'N3, E3, E11', gate: 'G6' },
          { code: 'N5', title: 'Descritores nativos', status: 'planejado', v1: 'P4.3', text: 'Termina com fps medido.', deps: 'N4, E16', gate: 'G7' },
          { code: 'N6', title: 'Gravador de comandos', status: 'planejado', v1: 'P4.4', text: 'Flush, tabelas, draw, dispatch, `ExecuteIndirect`, cópias, clears, queries, listas pré-gravadas, callback do draw. Termina com fps medido.', deps: 'N5', gate: 'G2' },
          { code: 'N7', title: 'Barreiras e filas de verdade', status: 'planejado', v1: 'P4.5', text: 'Com a camada de debug do D3D12 no caminho nativo.', deps: 'N6, E4, E5' },
          { code: 'N8', title: 'Migração por lista ou contexto', status: 'planejado', v1: 'P4.6', text: 'Cada um sai da reserva quando a folha bate. Um contexto por pessoa ou dupla.', deps: 'N6, N7' },
          { code: 'N9', title: 'Memória final', status: 'planejado', v1: 'P3.3–P3.6', text: 'DirectStorage → anel de upload → tile; destilar por página; orçamento de tiles para 8 e 6 GB, com métrica de textura preta; remover as cópias internas; perfis 16/8 e 6 GB, provados em máquinas de verdade.', deps: 'N4', gate: 'G6' },
          { code: 'N10', title: 'Ray tracing nativo', status: 'planejado', v1: 'P8.3–P8.5', text: 'O desenho da seção de ray tracing. Uma frente só: o builder tudo-ou-nada amarra estáticas e dinâmicas.', deps: 'N2, V11', gate: 'R1–R3' },
          { code: 'N11', title: 'Recursos de PC no backend nativo', status: 'planejado', text: '', deps: 'N8' },
          { code: 'N12', title: 'Ferramenta para o usuário', status: 'planejado', v1: 'P7.1', text: 'Confere a cópia do jogo do usuário e aplica tudo em memória (ou gera, na máquina dele, um executável modificado, se precisar). Nada do jogo é distribuído.', deps: 'a análise legal e o núcleo jogável' },
          { code: 'N13', title: 'Vulkan', status: 'planejado', text: 'Depois.' },
        ],
      },
    ] as Track[],

    parallel: {
      title: 'O que começa já, o caminho crítico e o que espera',
      startNow: {
        id: 'comeca-ja',
        title: 'Começa já, sem esperar nada',
        evidence: 'meta',
        columns: ['Frente', 'Tarefas'],
        rows: [
          ['Bancada', 'M1, M2 (decisão), M3, M4, **M5 (urgente: 3 de 6 cargas caíram em 30/11)**, M6, M8'],
          ['Engenharia reversa', '**E17 primeiro**, depois E2–E9, E11, E13 e E16, em paralelo (a E2 só depois do primeiro lote da E1)'],
          ['Sondas', 'E1 (lote da rua), E10, E12, E14'],
          ['Medição', 'E15 (as duas primeiras configurações)'],
          ['Provas', '**V1**, V9 (depois da E6), V10, V14'],
        ],
        source: 'PLANO.md §12.1',
      } as DataTable,
      criticalIntro:
        'A cadeia que serializa. Cada linha é uma corrente; o núcleo só começa quando todas chegam aos portões.',
      chains: [
        { label: 'Ler o motor', steps: ['E17 + M9', 'E1 (lote 1)', 'E2 (por grupo)', 'V4 (oráculo)', 'V5 (compute)', 'V6 (gráfico)'] },
        { label: 'Ganchos', steps: ['V1', 'V2 (passagem)', 'V4 (oráculo)'] },
        { label: 'Piso do jogo', steps: ['V2 (passagem)', 'V3 (piso)', 'G4'] },
        { label: 'Bancada', steps: ['M5', 'G8'] },
        { label: 'Núcleo', steps: ['G1–G5 + G8', 'N0', 'N2', 'N3', 'N4', 'N5', 'N6', 'N7', 'N8'] },
      ],
      criticalNotes: [
        '**Quem fecha cada portão:** E1 fecha o G1; V4, o G2; V2, o G3; V3, o G4; V5 e V6, o G5; M5, o G8.',
        '**Por que serializa:** a V2 precisa do motor de ganchos; o oráculo precisa dos ganchos e do significado dos campos; um passe gravado por nós precisa do oráculo; o núcleo precisa dos portões; de N4 a N8 é uma escada, e cada degrau usa o anterior.',
        '**Medição intermediária obrigatória:** N4, N5 e N6 terminam com fps medido. A v1 não tinha nenhuma medição até o fim da migração.',
      ],
      rtIntro: 'Ray tracing: só estudos e provas antes dos portões R1–R3.',
      rt: ['E13 + E14 + V11', 'R1 · R2 · R3', 'N10 (+ N2)'],
      serial: {
        id: 'serializa',
        title: 'O que não pode rodar em paralelo, mesmo parecendo',
        evidence: 'meta',
        columns: ['Recurso disputado', 'O que serializa', 'Regra'],
        rows: [
          ['Os cinco arquivos grandes da emulação (5–14 mil linhas cada)', 'V7a → V7b → V7c → V7d; a V11 também toca um deles', '**um escritor por arquivo grande de cada vez**, reservado no quadro (M6)'],
          ['O laço de frame', 'V9 e V12', 'V12 só depois da V9'],
          ['Tradutor de shaders', 'qualquer mudança de binding; os shaders de RT', 'janelas anunciadas; warm em todas as máquinas'],
          ['O builder de BVH do jogo (tudo-ou-nada)', 'estáticas e dinâmicas do RT', 'uma frente só (N10)'],
          ['A máquina de medição de cada pessoa', 'runs de A/B, builds, Ghidra', 'fila do harness; nada de build ou Ghidra durante um run'],
          ['Ghidra (um por máquina)', 'sessões de ER na mesma máquina', 'nomes na tabela de símbolos (E17)'],
          ['O mantenedor (merge)', 'PRs de classe C', 'classes de PR (seção Como contribuir)'],
        ],
        source: 'PLANO.md §12.3',
      } as DataTable,
      waits: {
        id: 'espera',
        title: 'O que espera, e o quê',
        evidence: 'meta',
        columns: ['Espera', 'O quê'],
        rows: [
          ['G1–G5 + G8', 'todo o núcleo (N0 em diante)'],
          ['G6', 'N4 e N9'],
          ['G7', 'N5'],
          ['R1–R3', 'N10 (ray tracing nativo)'],
          ['V9 + M5', 'V12 (frame generation, DLSS, Reflex, Anti-Lag)'],
          ['núcleo jogável + análise legal', 'N12 (ferramenta para o usuário)'],
        ],
        source: 'PLANO.md §12.4',
      } as DataTable,
      fronts: {
        id: 'frentes',
        title: 'Frentes da equipe (40+ pessoas)',
        evidence: 'meta',
        columns: ['Frente', 'Pessoas', 'Tarefas', 'Perfil', 'Hardware'],
        rows: [
          ['Bancada', '2–3', 'M1–M9', 'Rust, infra, scripts', 'qualquer'],
          ['Engenharia reversa', '8–12', 'E2–E9, E11, E13, E16, E17 (E2 dividida por grupo)', 'ER, Ghidra', 'com o jogo; material sob NDA só num grupo nomeado'],
          ['Sondas e medição', '6–10', 'E1, E10, E12, E14, E15, M5, M9, compatibilidade', 'qualquer', '**o mais variado possível**: CPUs (inclusive X3D), GPUs, 16/32/64 GB de RAM; cada um com o próprio controle'],
          ['Ganchos e oráculo', '3–5', 'V1–V4', 'Rust de baixo nível', 'qualquer, com o jogo'],
          ['Passes nativos', '3–4', 'V5, V6, V13 e os desenhos de N4–N8', 'D3D12', 'AMD e NVIDIA'],
          ['Memória', '2–3', 'V7 (em série), E12', 'Rust, D3D12', '16 GB de RAM; 8/6 GB de VRAM'],
          ['Descritores e frame', '2–3', 'V8, V9', 'Rust, D3D12', 'qualquer'],
          ['Ray tracing', '3–5', 'E13, E14, V11, V14', 'ER, DXR, shaders', 'GPUs com RT'],
          ['Recursos de PC', '2–3', 'V12 (depois da V9)', 'SDKs', 'AMD, NVIDIA'],
        ],
        notes: [
          '**Antes dos portões, quem é do núcleo** trabalha nas provas e escreve os desenhos de N3, N4, N5 e N6 no papel, revisados contra o que o oráculo mostrar.',
          '**Para entrar:** a própria cópia do jogo, **32 GB de RAM ou mais** para rodar a build de hoje (~26,5 GB privados) e cache de shaders quente. Com 16 GB, dá para contribuir em ER, nas sondas de memória da classe de 16 GB e em revisão, até a memória baixar.',
        ],
        source: 'PLANO.md §12.5',
      } as DataTable,
    },

    results: {
      title: 'Resultados medidos',
      intro: 'Com ganho ou sem, todo A/B fica registrado. Os sem ganho são os que mais ensinam: foram eles que mudaram o rumo.',
      tables: [
        {
          id: 'f32',
          title: 'F3.2 — os slots adiados pelos draws: encerrada, sem ganho',
          intro: 'Checagem antes do A/B (`log231`) e veredito do A/B 3×3 (M7, PR #9 do victory-native).',
          evidence: 'medido',
          columns: ['Métrica', 'Resultado'],
          align: ['l', 'r'],
          rows: [
            ['Slots adiados por frame', '3.758'],
            ['Tempo', '2,53 ms'],
            ['Slots reescritos', '~0,05 %'],
            ['Imagem', 'limpa'],
            ['A/B 3×3', 'diferenças abaixo de 2 %: **sem ganho**'],
          ],
          notes: ['Correta, sem ganho: foi para `exp/`. A F3.3 (os outros dois custos por draw) tem o mesmo perfil e não será feita.'],
          source: 'PLANO.md §1.2',
        },
        {
          id: 'st',
          title: 'F2.1 — pool ST só na placa: validada e mergeada',
          intro: '`VICTORY_ST_GPU_ONLY=1` contra a `main` do victory-native. Mergeada (PR #8 do victory-native), com rede de segurança.',
          evidence: 'medido',
          columns: ['Métrica', 'Resultado'],
          align: ['l', 'r'],
          rows: [
            ['Cópia de volta', '5 → 0,6 MB/frame'],
            ['Tempo da cópia de volta', '~11 → ~7 ms'],
            ['fps', '+1 a +1,5'],
            ['Tradução', '−4 a −7 %'],
            ['RAM', 'igual'],
          ],
          notes: ['A RAM não mudou. Tirar as páginas de RAM desse pool é a V7a.'],
          source: 'PLANO.md §1.2',
        },
        {
          id: 'cauda',
          title: 'Cauda de frametime: D2 e D3',
          intro: 'D2 corta ~70 % das chamadas ao sistema; D3 corta mais da metade do que sobrava.',
          evidence: 'medido',
          columns: ['Build', 'Runs', 'fps do run', 'Frames > 100 ms', 'Runs no estado ruim'],
          align: ['l', 'l', 'r', 'r', 'r'],
          rows: [
            ['Controle', 'log160, 166, 168, 170, 172, 189', '11,0 – 14,5', '2,3 – 30,1 %', '6 de 6'],
            ['D2 (`SOFT_VIEWS`)', 'log167, 169, 171, 191', '14,9 – 15,9', '0,2 – 4,2 %', '1 de 4'],
            ['D3 (D2 + leituras de arquivo direto nas páginas)', 'log188, 190, 194', '15,9 / 15,9 / 14,9', '0,2 / 0,3 / 1,2 %', '0 de 3'],
          ],
          notes: ['Veredito: **ganho em estabilidade**, não em fps médio. O estado ruim não voltou em ~2.100 s de cena; −4 GB de RAM. Está na `main` do victory-native.'],
          source: 'RELATORIO-2026-11-29.md §2.1, CAUDA-ESTUDO.md, PLANO.md §1.2',
        },
        {
          id: 'm8',
          title: 'Cortes na tradução por draw: encerrados sem ganho',
          intro: 'Exemplo: M8.1, CBV por deslocamento (`VICTORY_CBV_OFFSET=1`). Montou 40–50 % menos tabelas, e o custo por chamada não mudou.',
          evidence: 'medido',
          columns: ['Run', 'Config', 'fps', 'ms', 'µs/cham.', 'thread-ms', 'draws', 'cache'],
          align: ['l', 'l', 'r', 'r', 'r', 'r', 'r', 'l'],
          rows: [
            ['log153', 'desligado', '13,0', '77,1', '6,19', '237,3', '5.135', 'ok'],
            ['log154', 'ligado', '12,8', '77,9', '6,33', '230,9', '4.824', 'frio: não vale'],
            ['log155', 'desligado', '11,5', '87,1', '6,00', '229,6', '5.147', 'ok'],
            ['log156', 'ligado', '10,8', '92,2', '6,03', '217,1', '4.836', 'ok'],
          ],
          notes: [
            'Por draw −1 %, por chamada 0: **ruído**.',
            'Também corretos e sem ganho: **M8.2** (views únicas e tabela de índices), **2.2b** (a sonda `log212` mostrou teto de ~2–3 %), `LIST_REFS` e `ROOT_WINDOW_MB`. Por isso o plano parou de otimizar a emulação; a F3.2 (tabela acima) fechou essa linha.',
          ],
          source: 'OPTIMIZATION-LOG.md, PLANO.md §0 e §1.2',
        },
        {
          id: 'bcpack',
          title: 'Cache de BCPack decodificado: sem ganho',
          intro: 'Cena de streaming (andando reto), 300 s, cache vazio, cheio e desligado.',
          evidence: 'medido',
          columns: ['Métrica', 'Resultado'],
          align: ['l', 'r'],
          rows: [
            ['Acertos do cache', '99,5 %'],
            ['Divergências na conferência byte a byte', '0 (20.178 acertos, log220)'],
            ['Núcleo de CPU poupado', '~0,1'],
            ['fps com cache', '19,4 / 19,4'],
            ['fps sem cache', '20,3 / 17,9 (ruído)'],
          ],
          notes: ['A decodificação já custa só ~0,1–0,2 núcleo. Encerrado.'],
          source: 'maratona-nativo.md, PLANO.md §1.2',
        },
      ] as DataTable[],
    },

    protocol: {
      title: 'Protocolo de medição',
      items: [
        '**Cena de referência** com o pacote do benchmark (harness, scripts, protocolo, launcher de exemplo), perfil Series S + FSR do PC, sem pacer, sem frame generation. **Sempre contra um controle da `main` na mesma máquina**: números de máquinas diferentes não se comparam.',
        '**A/B intercalado:** ≥ 3 runs de 300 s por braço; diferença menor que 5 % é ruído; cache quente (o harness avisa cache frio e nome de executável novo).',
        '**O run só vale se:** o orçamento de VRAM local estiver a ±5 % do controle; não houver build, Ghidra ou outro jogo rodando; e os overlays forem os mesmos nos dois braços (na máquina de referência, o software da transmissão ao vivo fica sempre ligado).',
        '**Folha de capturas** a cada 10–15 s, olhada por uma pessoa, com o limiar de diferença escrito antes quando houver referência. **Soak** de 20–30 min por marco: defeitos raros e a curva longa de RAM não aparecem em 300 s.',
        '**O que reportar:** fps e "travado" (% de frames de 32–35 ms, desvio do intervalo); ft50/ft95/ft99 e frames > 100 ms; tradução e thread de submissão; RAM privada e working set, VRAM local e não local, MB copiados por frame; taxa de crash de carga; e a folha.',
        '**Run de sonda não é run de desempenho:** a sonda muda o tempo do jogo.',
        '**Teste de RAM (E15):** 4 configurações, 3×300 s cada: controle; o Windows limitado a 32 GB; 2 módulos em vez de 4; e memória mais rápida. As duas primeiras cedo; as outras depois dos cortes de RAM (G6).',
      ],
      machines: {
        title: 'Máquinas de teste',
        items: [
          { name: 'Máquina A', spec: 'Ryzen 7 5700X + RX 9060 XT 16 GB, 64 GB', role: 'desenvolvimento principal e máquina de referência dos números desta página (RDNA 4 primeiro).' },
          { name: 'Máquina B', spec: 'notebook i7-11800H + RTX 3060 6 GB, 32 GB', role: 'o caminho NVIDIA (DLSS, Reflex, DXR), o perfil de 6 GB de VRAM e uma CPU Intel. A build fica pronta nela para cada portão.' },
        ],
        note: 'Números de uma máquina não se comparam com os de outra: cada A/B tem o seu controle na mesma máquina.',
      },
      source: 'PLANO.md §13, PROTOCOLO-BASELINE-RUA.md',
      download: {
        title: 'Pacote do benchmark de referência',
        text: 'Para medir na sua máquina do mesmo jeito que a gente: o harness (`auto-run.ps1`, `folha.ps1`), os scripts de análise (`resumo_rua.py`, `cpu_bons.py`, `linha_nativo.py`), o protocolo completo e um launcher de exemplo. O save de referência não vem mais neste pacote. Os saves de medição ficam no canal privado de desenvolvedores do Discord do projeto (discord.gg/moesuito): peça acesso a um mantenedor. Eles não são publicados nem colocados em repositório (porto ADR 0022). Não inclui o jogo nem nenhum arquivo dele: você precisa da sua própria cópia, e ajusta os caminhos no topo do `auto-run.ps1` e no launcher. Compare sempre com um run de controle da `main` na mesma máquina.',
        file: 'downloads/baseline-rua-benchmark.zip',
        label: 'Baixar o pacote do benchmark (.zip, ~0,02 MB)',
      },
    },

    conventions: {
      title: 'Convenções',
      items: [
        { term: 'RVA', text: 'endereços como `+0x…` relativos à base `0x140000000` da build 1.0.2.1. Outra versão do jogo muda tudo; por isso cada gancho confere o hash da sua janela.' },
        { term: 'Evidência A', text: 'medido em runtime, ou lido no código ou documento com constantes que batem.' },
        { term: 'Evidência B', text: 'forte por estrutura (vtable, padrão de chamada).' },
        { term: 'Evidência C', text: 'estimativa.' },
        { term: 'Chaves', text: 'toda mudança de comportamento fica atrás de uma chave desligada por padrão, com a reserva intacta ao lado. Chave nova leva o prefixo da tarefa (`VICTORY_V5_…`), entra no quadro e tem prazo de validade.' },
        { term: 'Sondas `*_PROBE`', text: 'só contadores; não mudam o comportamento do jogo. Run de sonda não conta como run de desempenho.' },
        { term: 'Ficha de estudo', text: 'pergunta, método, entregável, critério de parada e prazo (padrão: 1 semana). Estudo sem ficha não começa.' },
        { term: 'Apelidos', text: 'nomes de shaders, classes e passes tirados do executável viram apelidos nossos (ex.: "o builder de BVH do jogo", "o resolve de reflexos"). A tabela apelido → nome original fica em `private/`.' },
        { term: '`private/`', text: 'material sob NDA, saídas do Ghidra, o banco do executável, dumps e logs com dados do jogo. Nada dali vai para commit, PR, issue, Discord ou este PRD.' },
        { term: 'Desenhos', text: 'documentos em `docs/desenho/` com o desenho de cada degrau do núcleo, escritos antes dos portões e revisados contra o que o oráculo mostrar.' },
      ],
    },

    contributing: {
      title: 'Como contribuir',
      intro:
        'O repositório do Porto é privado e, até os portões, guarda o plano, os desenhos e as conclusões; o código das provas vai para o victory-native. O primeiro passo é o Discord: lá você escolhe uma tarefa do plano e reserva os arquivos.',
      rules: [
        '**A `main` é sagrada:** tudo por PR; nunca push direto nem `push --force`. Se a main quebrar, reverter o PR culpado.',
        '**Uma mudança por PR**, até ~400 linhas de código. Ligar uma chave por padrão é outro PR, de classe C.',
        '**Prova de conceito em arquivo novo,** com uma linha de chamada no arquivo grande. Formatação automática no arquivo grande, só se a decisão do `fmt` (M2) permitir.',
        '**Merge só pelo mantenedor** (diretamente ou pelo agente orquestrador dele), nas três classes. Colaboradores e outros agentes abrem PR e não fazem merge.',
        '**Nada do jogo em nenhum commit** (`cargo xtask policy`), e nada de `private/`.',
        '**PR mergeado que muda resultado, etapa ou plano atualiza este PRD**, citando o PR.',
      ],
      branches: [
        ['`e/`', 'estudo (ex.: `e/E1`)'],
        ['`v/`', 'prova de conceito no VIctory'],
        ['`n/`', 'núcleo do Porto'],
        ['`m/`', 'bancada e medição'],
        ['`fix/`', 'correção de defeito'],
        ['`docs/`', 'só documentação'],
        ['`wip/`', 'trabalho pausado ou não testado'],
        ['`exp/`', 'experimento ou prova encerrada, guardada como referência'],
      ],
      mergeChecklist: [
        'Portões do CI verdes, incluindo `cargo xtask policy`.',
        'O modelo de PR preenchido inteiro (PR com modelo vazio volta).',
        'A classe do PR (A, B ou C) declarada, com o que a classe pede (tabela abaixo).',
        'Prova de conceito: o que prova e o que não prova, e a métrica própria medida.',
        'Veredito escrito: ganho (> 5 %), neutro mas útil, ou sem ganho (vira `exp/`).',
        'Merge feito pelo mantenedor.',
      ],
      prClasses: {
        id: 'classes-pr',
        title: 'Classes de PR',
        evidence: 'meta',
        columns: ['Classe', 'O que é', 'O que precisa para o merge'],
        rows: [
          ['A', 'documento, engenharia reversa, desenho, sonda só de contadores', 'portões do CI verdes; revisão de quem responde pela frente; sem A/B; "n/a" nos campos de jogo, com justificativa'],
          ['B', 'código atrás de chave desligada (prova de conceito, infraestrutura)', 'portões + 1 run com a chave ligada e folha; o que prova e o que não prova'],
          ['C', 'ligar uma chave por padrão, ou mudar o comportamento sem chave', 'A/B completo (≥ 3×3, VRAM a ±5 %), folha, soak quando for memória, veredito escrito'],
        ],
        notes: ['O teste de chaves documentadas ignora `docs/`: chave proposta num documento não pode quebrar a `main`.'],
        source: 'PLANO.md §14.1',
      } as DataTable,
    },

    risks: {
      title: 'Riscos, sem enfeite',
      items: [
        { title: 'O piso do jogo', text: 'O próprio jogo pode passar de 33 ms em cenas densas. Nesse caso, a CPU do jogo vira a frente, e não o backend (portão G4).' },
        { title: 'A prova não se transferir', text: 'No VIctory, o device ainda é a emulação. Cada prova escreve o que prova e o que não prova, e o G5 exige uma lista gravada por nós.' },
        { title: 'Ganho mascarado', text: 'Com os workers saturados, uma prova correta pode sair "sem ganho" em fps. Por isso cada uma mede a sua métrica própria.' },
        { title: 'Conflito de arquivos', text: 'Cinco arquivos de 5–14 mil linhas concentram tudo. Prova em arquivo novo, um escritor por arquivo grande de cada vez, e a decisão do `fmt` antes de abrir a bancada.' },
        { title: 'Ganchos presos à build 1.0.2.1', text: 'Outra versão do jogo muda os endereços. Realocação de prólogo tem casos raros, e os trampolins disputam a vizinhança da imagem.' },
        { title: 'O contexto do motor é grande e sem nomes', text: 'Grupos de estado que o oráculo não prevê ficam em passagem direta.' },
        { title: 'Barreiras, filas e watchdog', text: 'A tradução dos estados do console é B: um erro dá imagem corrompida intermitente ou device removido. O watchdog mata o processo após ~30 s sem frame, o que impede depurar com breakpoint (E5).' },
        { title: 'Barreiras de grupo em placas de onda 32', text: 'Na NVIDIA, cada onda de 64 lanes do console roda como duas de 32, e a tradução acrescenta barreiras de grupo que nem todas as ondas alcançam, o que é indefinido no D3D12. Os degraus na sombra do sol (issue #253 do Porto) podem vir disso (C); a outra pista, um programa de classificação com grupos que não enchem ondas de 32, segue aberta. A tarefa M16 terminou sem correção; um verificador conta essas barreiras. Fica para o segundo fabricante (V13, portão G9).' },
        { title: 'Memória e placas de 8 e 6 GB', text: '"Só a GPU lê" foi provado numa cena; tile nulo lê preto; o orçamento do driver não se reproduz com limites artificiais.' },
        { title: 'Ray tracing', text: 'Builder tudo-ou-nada; formato empacotado desconhecido; BLAS recusadas pelo driver; o mapa de ids nas ~1.000 variantes do resolve de reflexos; duas submissões por frame; comportamento diferente por driver e por fabricante.' },
        { title: 'Calendário', text: '1–2 meses é a meta do mantenedor. Os documentos de engenharia reversa estimam **"meses"** para o núcleo de comandos e para o RT (estimativa C). Os portões existem para decidir com dado, não para cumprir data.' },
      ],
      dont: {
        title: 'Não fazer (aprendido com medição)',
        items: [
          'Otimizar a tradução por draw.',
          'Destravar o intervalo de frame do jogo (`FRAME_INTERVAL_MS=0`): quebra a cadência, provado.',
          'Pôr o anel ou o heap de 32 bits na memória da placa; abrir no lugar o que recebe tiles.',
          '**Rodar o builder de BVH do jogo em parte.**',
          'Tirar páginas de RAM de um pool sem a rede de segurança.',
          'Comparar runs com orçamento de VRAM diferente do controle; ler fps com outro jogo, build ou Ghidra rodando.',
          'Renomear o executável de diagnóstico no meio de um A/B (cache frio).',
          'Generalizar números de uma máquina para outra.',
          'Testar frame generation antes dos 30 fps reais.',
          'Copiar material sob NDA para o repositório; usar nomes tirados do executável fora de `private/`.',
        ],
      },
    },
  },
}

export type Prd = typeof prd
