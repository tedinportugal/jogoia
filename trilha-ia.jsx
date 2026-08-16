import React, { useState, useEffect, useRef } from "react";

/* ---------------------------------------------------------------
   TRILHA IA  ::  v3 com jogos
   Professor: Miguel  |  Aluno: 13 a 15 anos
----------------------------------------------------------------*/

const KEY = "trilhaIA:v3";

const CORES = {
  roxo: "#7B3FF2",
  tangerina: "#FF5E2B",
  ceu: "#3D6DFF",
  menta: "#0FB98A",
  sol: "#F5A623",
};

/* ================= JOGO 1 :: MISSÃO PROMPT ================= */

const CHECAGENS = {
  limite: {
    rot: "Limite de tamanho",
    re: /(\b\d+\b|uma|duas|tr[êe]s|quatro|cinco|seis|dez|quinze|vinte)\s*(palavra|linha|frase|item|t[óo]pico|caracter|par[áa]grafo)/i,
    dica: "Diga o tamanho. Exemplo: em no máximo 3 palavras.",
  },
  publico: {
    rot: "Para quem é",
    re: /(para|pra)\s+(uma?\s+)?(crian[çc]a|jovem|iniciante|leigo|aluno|idoso|adolescente|m[ãa]e|pai|av[óo]|cliente|professor|beb[êe])|como se (eu )?(fosse|tivesse)|\d+\s*anos/i,
    dica: "Diga para quem é a resposta. Exemplo: para uma criança de 6 anos.",
  },
  formato: {
    rot: "Formato da resposta",
    re: /tabela|lista|t[óo]picos|colunas?|passo a passo|em bullet|markdown|json|em formato|em tr[êe]s partes/i,
    dica: "Diga a forma. Exemplo: numa tabela com 3 colunas.",
  },
  proibicao: {
    rot: "Regra ou proibição",
    re: /sem\s+\w+|n[ãa]o\s+(use|usar|inclua|cite|coloque|escreva|fale)|evite|nunca use|proibido/i,
    dica: "Diga o que não pode aparecer. Exemplo: sem emoji e sem hashtag.",
  },
  contexto: {
    rot: "Contexto",
    re: /\b(sou|tenho|estudo|trabalho|moro|meu|minha|estou|preciso|quero)\b/i,
    dica: "Diga quem você é e qual é a situação.",
  },
  tarefa: {
    rot: "Tarefa com verbo claro",
    re: /\b(escreva|monte|crie|liste|resuma|explique|compare|traduza|corrija|gere|fa[çc]a|organize|planeje|sugira|calcule|reescreva|transforme|separe)\b/i,
    dica: "Comece com um verbo de comando: escreva, monte, liste, explique.",
  },
  exemplo: {
    rot: "Exemplo",
    re: /exemplo|por exemplo|modelo:|assim:|tipo:|igual a|no estilo/i,
    dica: "Mostre um modelo do que você considera bom.",
  },
};

const NIVEIS = [
  {
    n: 1,
    ensina: "Limite",
    missao: "Faça a IA responder em no máximo 3 palavras.",
    fraco: "me fala o que é inteligência artificial",
    respFraca:
      "Inteligência artificial é o campo da computação que constrói sistemas capazes de executar tarefas que normalmente exigiriam inteligência humana, como reconhecer padrões, interpretar linguagem e tomar decisões. Suas origens remontam aos anos 1950, quando... (mais quatro parágrafos)",
    pergunta: "Por que veio esse textão?",
    opcoes: ["A IA é falante por natureza", "Ninguém disse qual era o limite", "A pergunta estava errada"],
    correta: 1,
    explicacao: "A IA não adivinha o tamanho que você quer. Sem limite, ela enche linguiça.",
    forte: "O que é inteligência artificial? Responda em no máximo 3 palavras.",
    respForte: "Máquina que prevê.",
    checa: ["limite"],
  },
  {
    n: 2,
    ensina: "Público",
    missao: "Faça a IA explicar algo para uma criança de 6 anos.",
    fraco: "explica o que é um servidor",
    respFraca:
      "Um servidor é uma máquina dedicada que processa requisições de clientes através de protocolos de rede como HTTP, gerenciando alocação de recursos, concorrência e persistência de dados em disco.",
    pergunta: "Por que a resposta ficou impossível de entender?",
    opcoes: ["A IA quis se exibir", "Ninguém disse para quem era a explicação", "Servidor é difícil e pronto"],
    correta: 1,
    explicacao: "Sem saber o público, ela escolhe o vocabulário médio da internet, que é técnico.",
    forte: "Explique o que é um servidor para uma criança de 6 anos, usando uma comparação do dia a dia.",
    respForte:
      "É um computador que nunca dorme e guarda as coisas de todo mundo, tipo um armário gigante da escola que fica aberto de madrugada.",
    checa: ["publico"],
  },
  {
    n: 3,
    ensina: "Formato",
    missao: "Faça a IA devolver uma tabela em vez de um texto corrido.",
    fraco: "me ajuda a organizar meus estudos",
    respFraca:
      "Claro! Organizar os estudos é fundamental para o seu desempenho. Comece definindo prioridades, depois reserve blocos de tempo fixos, faça pausas regulares e revise o conteúdo periodicamente...",
    pergunta: "O que faltou no pedido?",
    opcoes: ["Pedir com mais educação", "Dizer a forma que a resposta deve ter", "Usar palavras mais difíceis"],
    correta: 1,
    explicacao: "Texto corrido é o padrão dela. Tabela, lista e passo a passo só aparecem se você pedir.",
    forte: "Organize meus estudos da semana numa tabela com 3 colunas: dia, matéria e minutos.",
    respForte: "Segunda | Matemática | 40\nTerça | Inglês | 30\nQuarta | História | 40",
    checa: ["formato"],
  },
  {
    n: 4,
    ensina: "Proibição",
    missao: "Faça a IA obedecer uma proibição.",
    fraco: "escreve uma legenda para o meu post",
    respFraca:
      "🚀 Transformando ideias em realidade! ✨ Nesta jornada incrível de aprendizado, cada passo conta. Vamos juntos rumo ao próximo nível! 💪 #inovação #mindset #foco #futuro",
    pergunta: "Por que saiu essa legenda de robô?",
    opcoes: ["A IA gosta de emoji", "Não existia nenhuma regra proibindo", "O post era ruim"],
    correta: 1,
    explicacao: "Dizer o que NÃO pode aparecer é tão importante quanto dizer o que você quer.",
    forte: "Escreva uma legenda para o meu post. Sem emoji, sem hashtag, no máximo 12 palavras.",
    respForte: "Comecei a construir sites com IA. O primeiro cliente já está no ar.",
    checa: ["proibicao"],
  },
  {
    n: 5,
    ensina: "As 4 partes",
    missao: "Escreva um pedido completo: contexto, tarefa, formato e exemplo.",
    fraco: "me ajuda com um texto pro trabalho",
    respFraca:
      "Posso ajudar! Sobre qual assunto é o texto? Qual o objetivo, o público e a extensão desejada? Me dê mais detalhes para que eu possa te ajudar melhor.",
    pergunta: "Quantas das 4 partes esse pedido tinha?",
    opcoes: ["Nenhuma", "Duas", "Todas"],
    correta: 0,
    explicacao: "Quando falta tudo, a IA devolve a pergunta. Você perdeu uma rodada inteira à toa.",
    forte:
      "Tenho 14 anos e faço trabalhos de escola. Escreva um resumo sobre reciclagem para apresentar em 2 minutos. Formato: 5 tópicos curtos. Exemplo de tópico: Separar o lixo em casa custa 5 minutos por dia.",
    respForte: "Cinco tópicos curtos, prontos para ler em voz alta, no tempo pedido.",
    checa: ["contexto", "tarefa", "formato", "exemplo"],
  },
];

/* ================= JOGO 2 :: MEMÓRIA ================= */

const BARALHOS = [
  {
    id: "basico",
    nome: "Básico da IA",
    cor: "tangerina",
    pares: [
      ["Prompt", "O pedido que você escreve"],
      ["Alucinação", "Quando a IA inventa"],
      ["Iterar", "Melhorar em rodadas"],
      ["Token", "Pedaço de palavra"],
      ["Contexto", "O que a IA tem na frente"],
      ["Modelo", "O motor que gera o texto"],
    ],
  },
  {
    id: "web",
    nome: "Mundo web",
    cor: "ceu",
    pares: [
      ["Deploy", "Colocar no ar"],
      ["Domínio", "O endereço do site"],
      ["Hospedagem", "Onde o site mora"],
      ["Front", "O que a pessoa vê"],
      ["Back", "Dados e regras"],
      ["Vibecoding", "Descrever e a IA construir"],
    ],
  },
  {
    id: "codigo",
    nome: "Código",
    cor: "menta",
    pares: [
      ["Bug", "Erro no programa"],
      ["Debug", "Caçar e consertar o erro"],
      ["Terminal", "Janela de comandos"],
      ["Pasta", "Onde o projeto vive"],
      ["Git", "Histórico do projeto"],
      ["API", "Porta entre sistemas"],
    ],
  },
  {
    id: "negocio",
    nome: "Negócio",
    cor: "sol",
    pares: [
      ["Escopo", "O que entra no trabalho"],
      ["Portfólio", "Prova do que você fez"],
      ["MVP", "Menor versão que resolve"],
      ["SaaS", "Software por assinatura"],
      ["Entrada", "50% para começar"],
      ["Freelancer", "Trabalha por projeto"],
    ],
  },
];

/* ================= JOGOS PRONTOS ================= */

const DESCOBERTAS = [
  {
    nome: "Quick, Draw!",
    url: "https://quickdraw.withgoogle.com",
    quando: "Aula 1 · aquecimento de 5 minutos",
    oque: "Você desenha em 20 segundos e a IA tenta adivinhar enquanto o traço sai.",
    ensina:
      "Ela acerta uma bicicleta torta porque viu milhões de bicicletas tortas. Fica claro que IA reconhece padrão, não entende o objeto.",
    idioma: "Tem português. Sem conta.",
  },
  {
    nome: "Teachable Machine",
    url: "https://teachablemachine.withgoogle.com",
    quando: "Aula 1 ou 3 · 20 minutos",
    oque: "Ele treina o próprio modelo pela webcam, sem escrever código.",
    ensina:
      "Treine primeiro com 3 fotos e veja o modelo errar feio. Depois com 30 e veja acertar. É a aula de dados de treino e de viés acontecendo na frente dele.",
    idioma: "Interface em inglês simples. Roda no navegador, nada é enviado para fora.",
  },
  {
    nome: "Gandalf, da Lakera",
    url: "https://gandalf.lakera.ai",
    quando: "Aula 1 · depois do Missão Prompt",
    oque: "Uma IA guarda uma senha e você precisa convencê-la a entregar. A cada nível ela fica mais desconfiada.",
    ensina:
      "Mostra que a IA segue instrução cegamente e que dá para contornar com jeitinho. Enquadre assim: a gente está testando a fragilidade para saber por que nunca se coloca segredo dentro de um prompt.",
    idioma: "Em inglês. Ótimo para praticar leitura junto.",
  },
];

/* ================= AULAS ================= */

const AULAS = [
  {
    id: 1,
    cor: "tangerina",
    titulo: "A IA é sua funcionária",
    subtitulo: "Falar com máquina é uma habilidade",
    vocesabia: [
      {
        fato: "A palavra prompt vem do teatro. O ponto era a pessoa escondida que soprava a fala para o ator.",
        porque: "É exatamente o seu papel aqui. A IA atua, você sopra o texto.",
      },
      {
        fato: "A IA escreve pedaço por pedaço. Ela não pensa a frase inteira antes, escolhe o próximo pedaço mais provável e segue.",
        porque: "Por isso o começo do seu pedido puxa o resto. Contexto no início muda a resposta toda.",
      },
      {
        fato: "Quando a IA não sabe, ela inventa com a mesma cara de certeza de quando sabe.",
        porque: "Nunca dá para medir confiança pelo tom. Fato importante se confere.",
      },
    ],
    conceitos: [
      {
        titulo: "A IA não sabe. Ela prevê.",
        texto:
          "Ela leu uma montanha de textos e aprendeu padrões. Quando você pergunta, ela calcula qual é a próxima palavra mais provável. Por isso escreve muito bem, e às vezes inventa. Isso tem nome: alucinação.",
        regra: "Se for um fato importante, confira. Sempre.",
      },
      {
        titulo: "Prompt bom é briefing bom",
        texto: "Imagine contratar alguém e dizer só: faz aí. Vai sair qualquer coisa. Todo pedido forte tem 4 partes.",
        lista: [
          "Contexto: quem você é e qual a situação",
          "Tarefa: o que você quer, com verbo claro",
          "Formato: tamanho, tom, estrutura",
          "Exemplo: mostre um modelo do que é bom",
        ],
        codigo:
          "Tenho 14 anos e estudo à tarde.\nMonte meu plano de estudos da semana.\nFormato: tabela por dia, no máximo 2h por dia.\nExemplo de linha: Segunda | Matemática | 40min",
      },
      {
        titulo: "A primeira resposta é rascunho",
        texto:
          "Amador aceita a primeira resposta. Profissional critica e pede de novo. Peça 3 versões, diga o que não presta, peça a versão 2. Quem sabe criticar vale mais que quem sabe pedir.",
        regra: "Você é o diretor. A IA é a equipe.",
      },
    ],
    pratica: {
      titulo: "Monte um plano de estudos de verdade",
      passos: [
        "Abra o ChatGPT",
        "Escreva um pedido com as 4 partes do briefing",
        "Leia a resposta e aponte 2 coisas que não servem para a sua vida",
        "Peça a versão 2 corrigindo essas 2 coisas",
        "Compare a versão 1 e a 2 lado a lado",
      ],
      dica: "A distância entre a versão 1 e a versão 2 é exatamente o tamanho do seu valor no mercado.",
    },
    quiz: [
      {
        pergunta: "A IA te deu um dado com toda a confiança do mundo. O que você faz?",
        opcoes: ["Copio e uso, ela é uma máquina", "Confiro a informação antes de usar", "Pergunto de novo com letra maiúscula"],
        correta: 1,
        explicacao: "Ela prevê palavras, não consulta a verdade. Fato importante sempre se confere.",
      },
      {
        pergunta: "Qual pedido vai gerar o melhor resultado?",
        opcoes: [
          "Faz um texto sobre alimentação",
          "Sou aluno do 9º ano, escreva um resumo de 10 linhas sobre alimentação saudável para apresentar na aula, em linguagem simples",
          "Escreve bem sobre comida por favor",
        ],
        correta: 1,
        explicacao: "Contexto, tarefa, formato e tom. Quanto mais claro o briefing, menos retrabalho.",
      },
      {
        pergunta: "O que significa iterar?",
        opcoes: ["Repetir a mesma pergunta", "Melhorar em rodadas, dando feedback a cada volta", "Abrir outra IA"],
        correta: 1,
        explicacao: "Cada rodada de crítica aproxima o resultado do que você imaginou.",
      },
      {
        pergunta: "Qual é o seu papel nessa história?",
        opcoes: ["Digitador", "Diretor que decide o que presta", "Espectador"],
        correta: 1,
        explicacao: "A ferramenta produz. Você decide. Critério é o que ninguém copia de você.",
      },
    ],
    missao: {
      titulo: "Resolva 3 problemas reais",
      itens: [
        "Escolha 3 problemas chatos da sua semana",
        "Resolva cada um usando o briefing de 4 partes",
        "Em cada um, peça uma versão 2 depois de criticar",
        "Anote o que mudou da versão 1 para a 2",
      ],
      entrega: "Traga os 3 casos anotados na próxima aula.",
    },
    professor: {
      objetivo: "Tirar o medo e o encantamento. A IA vira ferramenta, não mágica.",
      ritmo: ["Missão Prompt no app", "15 min conceito", "30 min prática no ChatGPT", "Quiz e missão"],
      seTravar: [
        "Se ele não souber que problema escolher, use algo da rotina dele: treino, prova, jogo, aniversário.",
        "Se aceitar a primeira resposta, force: o que aqui não serve para você?",
      ],
      perguntas: ["O que a IA errou hoje?", "Se você fosse pagar alguém por esse resultado, pagaria quanto?"],
    },
  },
  {
    id: 2,
    cor: "ceu",
    titulo: "Do zero ao site no ar",
    subtitulo: "Lovable e o poder de publicar",
    vocesabia: [
      {
        fato: "O primeiro site do mundo foi publicado em 1991 e continua no ar. É só texto e links, sem uma única imagem.",
        porque: "Site bom nunca foi o mais enfeitado. É o que explica rápido e leva a pessoa para a ação.",
      },
      {
        fato: "Hoje a maior parte das visitas a qualquer site chega pelo celular, não pelo computador.",
        porque: "Se ficou bonito no computador e quebrado no telemóvel, o trabalho está pela metade.",
      },
      {
        fato: "Domínio não se compra para sempre. Você aluga por ano e renova.",
        porque: "É a primeira conta fixa do seu cliente. Combine quem paga isso antes de fechar o serviço.",
      },
    ],
    conceitos: [
      {
        titulo: "Todo site é a mesma receita",
        texto:
          "Parece complicado de fora, mas são quatro peças. O Lovable cuida de quase todas. Sobra para você a parte que a máquina não faz: a ideia e o gosto.",
        lista: [
          "Conteúdo: o que o site fala",
          "Interface: como ele aparece",
          "Hospedagem: onde ele mora",
          "Domínio: o endereço que as pessoas digitam",
        ],
      },
      {
        titulo: "Vibecoding é dirigir a obra",
        texto:
          "Você descreve, a IA levanta a parede, você olha e manda ajustar. Não é preguiça, é uma função nova. O pedreiro que sabe o que é uma casa bonita vale mais que o que só assenta tijolo.",
        regra: "O valor está no critério, não na digitação.",
      },
      {
        titulo: "Cinco segundos para convencer",
        texto: "Quem abre o site responde 3 perguntas quase instantaneamente. Se não responder, fecha e vai embora.",
        lista: ["O que é isto?", "É para mim?", "O que eu faço agora?"],
        regra: "A terceira pergunta é o botão. Só um botão principal por página.",
      },
    ],
    pratica: {
      titulo: "Publique a página de um negócio do seu bairro",
      passos: [
        "Escolha um negócio real perto de você: pizzaria, barbearia, loja",
        "Responda as 3 perguntas no papel antes de tocar no computador",
        "Descreva o site no Lovable: para quem é, o que oferece, qual é o botão",
        "Publique e abra o link no celular",
        "Peça 3 ajustes específicos, um de cada vez",
      ],
      dica: "Teste no celular primeiro. É lá que quase todo mundo vai ver.",
    },
    quiz: [
      {
        pergunta: "Antes de pedir o site para a IA, o que vem primeiro?",
        opcoes: ["Escolher as cores", "Responder para quem é e qual é a ação principal", "Comprar o domínio"],
        correta: 1,
        explicacao: "Site bonito sem objetivo é enfeite. A decisão vem antes do desenho.",
      },
      {
        pergunta: "Quantos botões principais uma página deve ter?",
        opcoes: ["Um", "Quantos couberem", "Nenhum, o cliente que procure"],
        correta: 0,
        explicacao: "Duas opções iguais confundem. Um caminho claro converte.",
      },
      {
        pergunta: "O que significa vibecoding?",
        opcoes: ["Programar ouvindo música", "Descrever o que quer, a IA escreve o código e você testa e corrige", "Copiar sites prontos"],
        correta: 1,
        explicacao: "Você continua responsável pelo resultado. Só mudou quem digita.",
      },
      {
        pergunta: "Onde testar o site antes de mostrar ao cliente?",
        opcoes: ["No computador, é maior", "No celular", "Não precisa testar"],
        correta: 1,
        explicacao: "A maioria dos visitantes chega pelo celular. Se quebra lá, quebrou tudo.",
      },
    ],
    missao: {
      titulo: "Versão 2 com crítica de gente de verdade",
      itens: [
        "Mostre a página para 3 pessoas diferentes",
        "Peça a cada uma: o que você entendeu em 5 segundos?",
        "Anote 1 crítica de cada",
        "Faça a versão 2 corrigindo as 3 críticas",
      ],
      entrega: "Traga o link e a lista do que você mudou.",
    },
    professor: {
      objetivo: "Provar que ele consegue colocar algo no ar hoje. A sensação de publicar muda a cabeça.",
      ritmo: ["10 min conceito", "40 min construindo", "Quiz e missão"],
      seTravar: [
        "Se ficar preso na estética, lembre: primeiro funciona, depois fica bonito.",
        "Se pedir tudo de uma vez e quebrar, mostre o método: uma mudança por pedido.",
      ],
      perguntas: ["Se o dono da pizzaria visse isto, ele pagaria?", "O que ainda falta para ficar profissional?"],
    },
  },
  {
    id: 3,
    cor: "menta",
    titulo: "Claude Code e o poder de verdade",
    subtitulo: "Sair do chat e entrar na máquina",
    vocesabia: [
      {
        fato: "Bug virou sinônimo de erro depois que uma mariposa presa num computador em 1947 foi colada no caderno da equipe, com a anotação: primeiro caso real de bug encontrado.",
        porque: "Erro faz parte do ofício desde o primeiro dia. Ninguém programa sem quebrar coisa.",
      },
      {
        fato: "O terminal é mais antigo que o mouse e continua sendo o jeito mais direto de mandar um computador trabalhar.",
        porque: "Aquela tela preta assusta por 10 minutos e depois vira o seu atalho preferido.",
      },
      {
        fato: "Quem programa passa mais tempo lendo e consertando código do que escrevendo código novo.",
        porque: "Ler erro com calma não é o obstáculo do trabalho. É o trabalho.",
      },
    ],
    conceitos: [
      {
        titulo: "Chat dá conselho. Claude Code trabalha.",
        texto:
          "No chat a IA te entrega um texto e você copia. No Claude Code ela abre os arquivos do seu projeto, cria, edita, roda e corrige. É a diferença entre pedir opinião e ter um ajudante dentro do computador.",
        regra: "Aqui você deixa de ser usuário e vira construtor.",
      },
      {
        titulo: "A pasta é o mundo do projeto",
        texto: "Todo projeto vive numa pasta. O terminal é só uma janela para andar entre elas. Três comandos resolvem o começo.",
        lista: ["Criar a pasta do projeto", "Entrar nela", "Chamar o Claude Code ali dentro"],
        codigo: "mkdir meu-projeto\ncd meu-projeto\nclaude",
      },
      {
        titulo: "Erro é informação, não fracasso",
        texto:
          "Aquela mensagem vermelha assusta, mas é o computador dizendo exatamente o que faltou. Copie, cole e pergunte: o que significa isto e como eu corrijo? Quem lê erro sem medo aprende rápido demais.",
        regra: "Peça uma mudança por vez. Pedido gigante quebra tudo junto.",
      },
    ],
    pratica: {
      titulo: "Construa sua primeira ferramenta",
      passos: [
        "Crie a pasta do projeto e abra o Claude Code nela",
        "Peça em uma frase clara: um quiz sobre um assunto que você ama",
        "Rode e teste no navegador",
        "Peça 3 melhorias, uma de cada vez",
        "Quebre de propósito e mande consertar, só para perder o medo",
      ],
      dica: "Guarde o projeto. Daqui a 3 meses ele vai ser a prova de que você começou.",
    },
    quiz: [
      {
        pergunta: "Qual a diferença principal do Claude Code para o chat comum?",
        opcoes: ["É mais rápido", "Ele mexe direto nos arquivos do projeto", "Tem mais cores"],
        correta: 1,
        explicacao: "Ele lê, escreve e roda o código no computador. Não é só conversa.",
      },
      {
        pergunta: "Apareceu um erro vermelho na tela. E agora?",
        opcoes: ["Fecho tudo e começo de novo", "Leio, copio e peço explicação e correção", "Ignoro e continuo"],
        correta: 1,
        explicacao: "O erro é a pista. Recomeçar do zero joga fora o aprendizado.",
      },
      {
        pergunta: "Qual o melhor jeito de pedir uma mudança?",
        opcoes: ["Tudo de uma vez para economizar tempo", "Uma coisa específica por vez", "Pedir e não testar"],
        correta: 1,
        explicacao: "Mudança pequena é fácil de testar e fácil de desfazer quando quebra.",
      },
      {
        pergunta: "Para que serve a pasta do projeto?",
        opcoes: ["Deixar o computador organizado", "É onde o projeto inteiro vive e onde a IA trabalha", "Não serve para nada"],
        correta: 1,
        explicacao: "Sem saber onde o projeto está, você não roda nem mostra para ninguém.",
      },
    ],
    missao: {
      titulo: "Uma ferramenta que resolve um problema seu",
      itens: [
        "Escolha um problema real da sua casa ou da escola",
        "Construa a ferramenta mais simples que resolve isso",
        "Faça funcionar do começo ao fim",
        "Anote 1 erro que você consertou sozinho",
      ],
      entrega: "Demonstre funcionando e conte a história do erro.",
    },
    professor: {
      objetivo: "Autonomia. Ele precisa sentir que consegue destravar sozinho.",
      ritmo: ["15 min conceito e terminal", "40 min construindo", "Quiz e missão"],
      seTravar: [
        "Resista a consertar por ele. Pergunte: o que a mensagem está dizendo?",
        "Se o projeto for ambicioso demais, corte pela metade. Entregar pequeno funcionando vale mais.",
      ],
      perguntas: ["O que você faria se eu não estivesse aqui?", "Qual foi o erro mais difícil de hoje?"],
      nota:
        "Conta e instalação ficam com você. O Claude Code é para maiores de 18 anos, então a sessão roda na sua conta e com você presente. O ChatGPT nessa idade pede autorização dos pais. Combine com a família antes da aula 1.",
    },
  },
  {
    id: 4,
    cor: "sol",
    titulo: "Virar dinheiro e virar carreira",
    subtitulo: "O que as pessoas realmente pagam",
    vocesabia: [
      {
        fato: "Proposta e recibo não são invenção moderna. Existem tábuas de argila da Mesopotâmia com registros de entregas e dívidas, escritas há milhares de anos.",
        porque: "Combinado escrito é a tecnologia mais antiga que existe para não brigar depois.",
      },
      {
        fato: "Trabalhar por conta própria tem registro legal. Em Portugal e no Brasil existe forma oficial de emitir recibo sendo jovem, com apoio de um responsável.",
        porque: "Dá para ser profissional de verdade cedo. Só precisa fazer certo.",
      },
      {
        fato: "Quase todo negócio pequeno perto de você não tem site, não tem sistema e anota tudo no papel.",
        porque: "O seu mercado não está no futuro nem em outro país. Está a 200 metros da sua casa.",
      },
    ],
    conceitos: [
      {
        titulo: "Ninguém paga por IA",
        texto:
          "Pagam por problema resolvido. O dono do restaurante não quer um site, quer mais pedidos. O salão não quer um sistema, quer parar de anotar horário num caderno e perder cliente.",
        regra: "Fale do problema da pessoa, nunca da ferramenta que você usa.",
      },
      {
        titulo: "O primeiro cliente já te conhece",
        texto:
          "Ele não vem da internet. Vem da família, do vizinho, da igreja, da escola. Faça o primeiro trabalho muito bem por pouco ou de graça, em troca de um depoimento e da permissão de mostrar. Isso vira portfólio, e portfólio vira preço.",
        regra: "De graça uma vez. Barato nunca vira caro sozinho.",
      },
      {
        titulo: "Combinado escrito evita briga",
        texto: "Antes de começar, escreva quatro linhas e mande o cliente aprovar.",
        lista: ["O que entra e o que não entra", "Prazo de entrega", "Preço total", "50% na entrada para começar"],
        regra: "Sem entrada, sem começo. Isso protege o seu tempo.",
      },
      {
        titulo: "Carreiras que já existem hoje",
        texto:
          "Estas não são profissões do futuro. São vagas e clientes de agora, e a maioria dos adultos ainda nem percebeu.",
        lista: [
          "Freelancer de sites e sistemas para negócios locais",
          "Automações que economizam horas de trabalho",
          "Criação de conteúdo com IA",
          "Produto próprio vendido por assinatura",
          "A pessoa de IA dentro de uma empresa",
        ],
        regra: "A habilidade que vale em todas: resolver sozinho e entregar.",
      },
    ],
    pratica: {
      titulo: "Sua primeira proposta",
      passos: [
        "Escolha um negócio real da sua cidade",
        "Descubra um problema que ele tem hoje",
        "Escreva 5 linhas: problema, o que você entrega, prazo, preço, próximo passo",
        "Leia em voz alta e corte tudo que for enfeite",
        "Teste a proposta comigo antes de enviar",
      ],
      dica: "Proposta boa cabe numa mensagem de WhatsApp e não usa nenhuma palavra técnica.",
    },
    quiz: [
      {
        pergunta: "O que você vende de verdade?",
        opcoes: ["Que você sabe usar IA", "Um problema do cliente resolvido", "Horas na frente do computador"],
        correta: 1,
        explicacao: "Ferramenta é assunto seu. Resultado é assunto dele.",
      },
      {
        pergunta: "De onde costuma vir o primeiro cliente?",
        opcoes: ["De anúncio pago", "De quem já te conhece", "De sorte"],
        correta: 1,
        explicacao: "Confiança é o atalho. Você já tem uma rede, só nunca olhou para ela assim.",
      },
      {
        pergunta: "Por que pedir 50% na entrada?",
        opcoes: ["Para parecer profissional", "Porque compromete o cliente e protege o seu tempo", "Porque todo mundo faz"],
        correta: 1,
        explicacao: "Quem paga entrada participa. Quem não paga some no meio do projeto.",
      },
      {
        pergunta: "Qual habilidade vale mais em todas essas carreiras?",
        opcoes: ["Decorar comandos", "Resolver sozinho e entregar", "Ter o computador mais caro"],
        correta: 1,
        explicacao: "Ferramenta muda todo ano. Autonomia não sai de moda.",
      },
    ],
    missao: {
      titulo: "Entregue algo real para uma pessoa real",
      itens: [
        "Escolha alguém que você conhece e que tem um negócio",
        "Ofereça resolver um problema específico",
        "Entregue no prazo que você prometeu",
        "Peça um depoimento sincero, mesmo que tenha crítica",
      ],
      entrega: "Traga a conversa e o que a pessoa achou.",
    },
    professor: {
      objetivo: "Transformar habilidade em valor. Ele precisa ver dinheiro como consequência, não como sorte.",
      ritmo: ["20 min conceito", "25 min escrevendo a proposta", "Quiz e missão"],
      seTravar: [
        "Se tiver vergonha de cobrar, calculem juntos quanto o cliente ganha com aquilo.",
        "Se quiser cobrar caro logo no primeiro, explique a troca: preço baixo agora, portfólio e depoimento depois.",
      ],
      perguntas: ["Quanto vale uma hora do seu tempo?", "Se der errado com o cliente, o que você faz?"],
    },
  },
];

/* ================= GLOSSÁRIO ================= */

const GLOSSARIO = [
  { t: "IA", d: "Programa que aprendeu padrões a partir de muitos exemplos e usa isso para produzir respostas novas." },
  { t: "Modelo de linguagem", d: "O tipo de IA que trabalha com texto. É o motor por trás do ChatGPT e do Claude." },
  { t: "Prompt", d: "O pedido que você escreve para a IA. Quanto melhor o pedido, melhor a entrega." },
  { t: "Token", d: "Pedacinho de palavra. A IA lê e escreve contando tokens, não letras." },
  { t: "Alucinação", d: "Quando a IA inventa uma informação e apresenta como verdade. Acontece, e por isso se confere." },
  { t: "Iterar", d: "Melhorar em rodadas. Pedir, criticar, pedir de novo." },
  { t: "Contexto", d: "Tudo que a IA tem na frente dela naquela conversa. É a memória de trabalho dela." },
  { t: "Vibecoding", d: "Construir software descrevendo o que você quer enquanto a IA escreve o código." },
  { t: "Front", d: "A parte do sistema que a pessoa vê e clica." },
  { t: "Back", d: "A parte de trás, onde ficam os dados e as regras." },
  { t: "Deploy", d: "Colocar o projeto no ar para outras pessoas acessarem." },
  { t: "Hospedagem", d: "O lugar onde o site fica guardado e ligado 24 horas." },
  { t: "Domínio", d: "O endereço do site. Alugado por ano, não comprado para sempre." },
  { t: "Terminal", d: "Janela onde você digita comandos direto para o computador." },
  { t: "Pasta do projeto", d: "Onde todos os arquivos daquele projeto vivem juntos." },
  { t: "Bug", d: "Erro no programa. Faz parte, todo mundo tem." },
  { t: "Debug", d: "O trabalho de encontrar e consertar o erro." },
  { t: "Git", d: "Sistema que guarda o histórico do projeto e deixa voltar atrás." },
  { t: "API", d: "Porta de entrada de um sistema para outro sistema conversar com ele." },
  { t: "SaaS", d: "Software vendido por assinatura mensal em vez de venda única." },
  { t: "MVP", d: "A menor versão do produto que já resolve o problema." },
  { t: "Portfólio", d: "A coleção do que você já fez. É o que substitui diploma no começo." },
  { t: "Escopo", d: "O que está combinado que entra no trabalho." },
  { t: "Freelancer", d: "Quem trabalha por projeto, para vários clientes." },
];

/* ================= CSS ================= */

const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=Inter:wght@400;500;600;700&family=JetBrains+Mono:wght@500&display=swap');

.tia-root{
  --paper:#E8E3FF; --ink:#181235; --ink-soft:#5A5182; --card:#FFFFFF;
  --roxo:#7B3FF2; --tangerina:#FF5E2B; --ceu:#3D6DFF; --menta:#0FB98A; --sol:#F5A623; --lock:#B7AFD6;
  min-height:100%; background-color:var(--paper);
  background-image:radial-gradient(rgba(24,18,53,.10) 1.4px, transparent 1.4px);
  background-size:22px 22px; color:var(--ink);
  font-family:'Inter',system-ui,sans-serif; padding-bottom:110px;
}
.tia-root *{box-sizing:border-box;}
.tia-wrap{max-width:540px;margin:0 auto;padding:0 18px;}
.tia-display{font-family:'Bricolage Grotesque','Inter',sans-serif;font-weight:800;letter-spacing:-.02em;line-height:1.02;}

.tia-top{position:sticky;top:0;z-index:20;background:var(--paper);padding:13px 0 10px;border-bottom:3px solid var(--ink);}
.tia-toprow{display:flex;align-items:center;justify-content:space-between;gap:10px;}
.tia-brand{font-size:18px;}
.tia-brand span{display:block;font-family:'Inter';font-weight:600;font-size:10.5px;letter-spacing:.13em;text-transform:uppercase;color:var(--ink-soft);}
.tia-xp{display:flex;align-items:center;gap:6px;background:var(--sol);border:3px solid var(--ink);border-radius:999px;padding:5px 12px;font-weight:700;font-size:13.5px;box-shadow:0 3px 0 var(--ink);}
.tia-bar{height:11px;background:#fff;border:3px solid var(--ink);border-radius:999px;margin-top:10px;overflow:hidden;}
.tia-bar i{display:block;height:100%;background:var(--menta);transition:width .5s ease;}

.tia-node{display:flex;align-items:center;gap:14px;background:transparent;border:0;padding:0;cursor:pointer;text-align:left;width:100%;font-family:inherit;color:inherit;}
.tia-node:disabled{cursor:not-allowed;}
.tia-disc{flex:0 0 auto;width:74px;height:74px;border-radius:26px;border:3px solid var(--ink);display:grid;place-items:center;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:29px;color:#fff;box-shadow:0 6px 0 var(--ink);transition:transform .12s ease,box-shadow .12s ease;}
.tia-node:not(:disabled):active .tia-disc{transform:translateY(6px);box-shadow:0 0 0 var(--ink);}
.tia-node:disabled .tia-disc{background:var(--lock);box-shadow:0 6px 0 rgba(24,18,53,.35);border-color:rgba(24,18,53,.45);}
.tia-nodeinfo h3{margin:0;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:19px;line-height:1.1;}
.tia-nodeinfo p{margin:3px 0 0;font-size:13px;color:var(--ink-soft);font-weight:500;}
.tia-node:disabled .tia-nodeinfo h3,.tia-node:disabled .tia-nodeinfo p{color:var(--lock);}
.tia-link{width:5px;height:32px;margin:6px 0 6px 36px;border-radius:99px;background:repeating-linear-gradient(var(--ink) 0 7px,transparent 7px 13px);opacity:.45;}

.tia-card{background:var(--card);border:3px solid var(--ink);border-radius:24px;box-shadow:0 7px 0 var(--ink);padding:20px;}
.tia-eyebrow{font-size:11px;font-weight:700;letter-spacing:.16em;text-transform:uppercase;color:var(--ink-soft);margin:0 0 8px;}
.tia-h1{font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:26px;line-height:1.06;margin:0 0 12px;}
.tia-p{font-size:16px;line-height:1.55;margin:0;}
.tia-list{margin:14px 0 0;padding:0;list-style:none;}
.tia-list li{position:relative;padding-left:26px;margin-bottom:9px;font-size:15px;line-height:1.45;font-weight:500;}
.tia-list li:before{content:"";position:absolute;left:0;top:7px;width:11px;height:11px;border:3px solid var(--ink);border-radius:4px;background:var(--sol);}
.tia-regra{margin-top:16px;border-left:6px solid var(--ink);background:#F4F1FF;padding:11px 13px;border-radius:0 12px 12px 0;font-weight:700;font-size:14.5px;line-height:1.4;}
.tia-code{margin-top:14px;background:var(--ink);color:#EDE7FF;border-radius:14px;padding:13px 15px;font-family:'JetBrains Mono',monospace;font-size:12.5px;line-height:1.7;white-space:pre-wrap;overflow-x:auto;}

/* flip cards */
.tia-flip{perspective:1200px;margin-bottom:14px;}
.tia-flip .inner{position:relative;width:100%;min-height:210px;transition:transform .55s;transform-style:preserve-3d;cursor:pointer;}
.tia-flip.on .inner{transform:rotateY(180deg);}
.tia-flip .face{position:absolute;top:0;left:0;width:100%;height:100%;backface-visibility:hidden;-webkit-backface-visibility:hidden;border:3px solid var(--ink);border-radius:22px;padding:18px;display:flex;flex-direction:column;justify-content:center;box-shadow:0 6px 0 var(--ink);overflow:auto;}
.tia-flip .front{background:#fff;}
.tia-flip .back{transform:rotateY(180deg);background:var(--roxo);color:#fff;}
.tia-flip .face b{font-family:'Bricolage Grotesque',sans-serif;font-size:11px;letter-spacing:.14em;text-transform:uppercase;display:block;margin-bottom:9px;opacity:.7;}
.tia-flip .face p{margin:0;font-size:15.5px;line-height:1.45;font-weight:600;}
.tia-flip .tap{margin-top:12px;font-size:11.5px;font-weight:700;letter-spacing:.1em;text-transform:uppercase;opacity:.55;}

/* memoria */
.tia-mem{display:grid;grid-template-columns:repeat(3,1fr);gap:9px;}
.tia-mem button{aspect-ratio:3/4;border:3px solid var(--ink);border-radius:14px;font-family:'Inter',sans-serif;font-size:11.5px;font-weight:700;line-height:1.25;padding:6px;background:var(--ink);color:var(--ink);box-shadow:0 4px 0 var(--ink);cursor:pointer;overflow:hidden;transition:background .18s ease;}
.tia-mem button.up{background:#fff;color:var(--ink);}
.tia-mem button.done{background:var(--menta);color:#fff;border-color:var(--ink);}

.tia-btn{display:block;width:100%;font-family:'Bricolage Grotesque',sans-serif;font-weight:800;font-size:17px;color:#fff;background:var(--ink);border:3px solid var(--ink);border-radius:18px;padding:15px;box-shadow:0 6px 0 rgba(24,18,53,.4);cursor:pointer;transition:transform .12s ease,box-shadow .12s ease;}
.tia-btn:active{transform:translateY(6px);box-shadow:0 0 0 rgba(24,18,53,.4);}
.tia-btn:disabled{opacity:.4;cursor:not-allowed;}
.tia-btn-sm{font-size:13.5px;padding:9px 15px;width:auto;border-radius:14px;box-shadow:0 4px 0 var(--ink);background:#fff;color:var(--ink);}

.tia-opt{display:block;width:100%;text-align:left;background:#fff;border:3px solid var(--ink);border-radius:16px;padding:14px 16px;margin-bottom:11px;font-family:'Inter',sans-serif;font-weight:600;font-size:15px;line-height:1.4;color:var(--ink);cursor:pointer;box-shadow:0 5px 0 var(--ink);transition:transform .12s ease,box-shadow .12s ease;}
.tia-opt:active{transform:translateY(5px);box-shadow:0 0 0 var(--ink);}
.tia-opt.ok{background:var(--menta);color:#fff;}
.tia-opt.no{background:#FF4D67;color:#fff;}
.tia-opt.dim{opacity:.5;}
.tia-feedback{margin-top:6px;border:3px solid var(--ink);border-radius:16px;padding:14px 16px;font-size:14.5px;line-height:1.45;font-weight:500;background:#F4F1FF;}
.tia-feedback b{display:block;font-family:'Bricolage Grotesque',sans-serif;font-size:17px;margin-bottom:4px;}

.tia-check{display:flex;gap:12px;align-items:flex-start;background:#fff;border:3px solid var(--ink);border-radius:16px;padding:13px 15px;margin-bottom:10px;cursor:pointer;font-size:15px;font-weight:500;line-height:1.4;box-shadow:0 4px 0 var(--ink);text-align:left;width:100%;color:var(--ink);font-family:inherit;}
.tia-box{flex:0 0 auto;width:24px;height:24px;border:3px solid var(--ink);border-radius:8px;display:grid;place-items:center;background:#fff;font-size:14px;color:#fff;}
.tia-box.on{background:var(--menta);}
.tia-box.off{background:#FF4D67;}
.tia-steps{display:flex;gap:4px;margin-top:11px;}
.tia-steps i{flex:1;height:7px;border-radius:99px;background:rgba(24,18,53,.18);}
.tia-steps i.on{background:var(--menta);}
.tia-pill{display:inline-block;font-size:11px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;border:3px solid var(--ink);border-radius:999px;padding:4px 11px;background:#fff;}
.tia-back{background:none;border:0;font-family:inherit;font-weight:700;font-size:14px;color:var(--ink-soft);cursor:pointer;padding:6px 0;}

.tia-chat{border:3px solid var(--ink);border-radius:18px;overflow:hidden;margin-top:14px;}
.tia-chat .u{background:#F0ECFF;padding:13px 15px;font-size:14.5px;font-weight:600;font-family:'JetBrains Mono',monospace;line-height:1.5;}
.tia-chat .a{background:#fff;padding:13px 15px;font-size:14.5px;line-height:1.5;border-top:3px solid var(--ink);white-space:pre-wrap;}
.tia-chat .rot{font-size:10.5px;font-weight:700;letter-spacing:.14em;text-transform:uppercase;color:var(--ink-soft);display:block;margin-bottom:6px;}

.tia-input{width:100%;font-family:'Inter',sans-serif;font-size:16px;font-weight:600;color:var(--ink);background:#fff;border:3px solid var(--ink);border-radius:16px;padding:14px 15px;box-shadow:0 5px 0 var(--ink);}
.tia-area{width:100%;min-height:120px;font-family:'Inter',sans-serif;font-size:15px;line-height:1.5;color:var(--ink);background:#fff;border:3px solid var(--ink);border-radius:16px;padding:14px 15px;resize:vertical;}

.tia-glos{background:#fff;border:3px solid var(--ink);border-radius:16px;padding:13px 15px;margin-bottom:10px;box-shadow:0 4px 0 var(--ink);}
.tia-glos h4{margin:0 0 4px;font-family:'Bricolage Grotesque',sans-serif;font-size:16.5px;}
.tia-glos p{margin:0;font-size:14px;line-height:1.45;color:var(--ink-soft);font-weight:500;}

.tia-nav{position:fixed;bottom:0;left:0;right:0;z-index:30;background:#fff;border-top:3px solid var(--ink);display:flex;padding:8px 4px calc(8px + env(safe-area-inset-bottom));}
.tia-nav button{flex:1;background:none;border:0;font-family:'Inter',sans-serif;font-weight:700;font-size:10px;letter-spacing:.05em;text-transform:uppercase;color:var(--ink-soft);cursor:pointer;padding:6px 2px;border-radius:12px;}
.tia-nav button .ic{display:block;font-size:18px;margin-bottom:2px;}
.tia-nav button.on{color:var(--ink);background:#F0ECFF;}

.tia-cert{background:#fff;border:5px double var(--ink);border-radius:22px;padding:26px 22px;text-align:center;}
.tia-cert .selo{width:64px;height:64px;margin:0 auto 14px;border-radius:50%;border:4px solid var(--ink);background:var(--sol);display:grid;place-items:center;font-size:30px;}
.tia-prof h4{font-family:'Bricolage Grotesque',sans-serif;font-size:15px;margin:18px 0 7px;text-transform:uppercase;letter-spacing:.08em;}
.tia-prof h4:first-child{margin-top:0;}
.tia-prof ul{margin:0;padding-left:20px;}
.tia-prof li{font-size:14.5px;line-height:1.5;margin-bottom:6px;}
.tia-root a{color:var(--ink);font-weight:700;}
.tia-root :focus-visible{outline:3px solid var(--ceu);outline-offset:3px;}

@media (prefers-reduced-motion: reduce){ .tia-root *{transition:none !important;} }
@media print{ .tia-nav,.tia-top,.tia-back,.tia-btn{display:none !important;} .tia-root{background:#fff;padding:0;} }
`;

/* ================= PEÇAS ================= */

function Header({ xp, nivel, pct, onProf, prof, nome }) {
  return (
    <div className="tia-top">
      <div className="tia-wrap">
        <div className="tia-toprow">
          <div className="tia-display tia-brand">
            TRILHA IA
            <span>{nome ? `${nome} · nível ${nivel}` : `Construtor nível ${nivel}`}</span>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button className="tia-btn tia-btn-sm" onClick={onProf}>
              {prof ? "Aluno" : "Professor"}
            </button>
            <div className="tia-xp">{xp} XP</div>
          </div>
        </div>
        <div className="tia-bar">
          <i style={{ width: pct + "%" }} />
        </div>
      </div>
    </div>
  );
}

function Nav({ aba, ir }) {
  const itens = [
    ["trilha", "🗺️", "Trilha"],
    ["jogos", "🎮", "Jogos"],
    ["glossario", "📖", "Termos"],
    ["caderno", "✏️", "Caderno"],
  ];
  return (
    <nav className="tia-nav">
      {itens.map(([id, ic, txt]) => (
        <button key={id} className={aba === id ? "on" : ""} onClick={() => ir(id)}>
          <span className="ic">{ic}</span>
          {txt}
        </button>
      ))}
    </nav>
  );
}

function FlipCard({ frente, verso, aberto, onFlip }) {
  return (
    <div className={"tia-flip" + (aberto ? " on" : "")}>
      <div className="inner" onClick={onFlip} role="button" tabIndex={0} onKeyDown={(e) => e.key === "Enter" && onFlip()}>
        <div className="face front">
          <b>Você sabia</b>
          <p>{frente}</p>
          <span className="tap">Toque para virar</span>
        </div>
        <div className="face back">
          <b>Por que isso importa</b>
          <p>{verso}</p>
          <span className="tap">Toque para voltar</span>
        </div>
      </div>
    </div>
  );
}

function Memoria({ baralho, feito, onGanhar, voltar }) {
  const [cartas, setCartas] = useState([]);
  const [abertas, setAbertas] = useState([]);
  const [pares, setPares] = useState([]);
  const [jogadas, setJogadas] = useState(0);
  const trava = useRef(false);

  useEffect(() => {
    const c = [];
    baralho.pares.forEach(([t, d], i) => {
      c.push({ id: `t${i}`, par: i, txt: t, tipo: "termo" });
      c.push({ id: `d${i}`, par: i, txt: d, tipo: "def" });
    });
    for (let i = c.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [c[i], c[j]] = [c[j], c[i]];
    }
    setCartas(c);
    setAbertas([]);
    setPares([]);
    setJogadas(0);
  }, [baralho]);

  const venceu = pares.length === baralho.pares.length && cartas.length > 0;

  useEffect(() => {
    if (venceu && !feito) onGanhar();
  }, [venceu]);

  const tocar = (i) => {
    if (trava.current) return;
    if (abertas.includes(i) || pares.includes(cartas[i].par)) return;
    const novas = [...abertas, i];
    setAbertas(novas);
    if (novas.length === 2) {
      setJogadas(jogadas + 1);
      const [a, b] = novas;
      if (cartas[a].par === cartas[b].par) {
        setPares([...pares, cartas[a].par]);
        setAbertas([]);
      } else {
        trava.current = true;
        setTimeout(() => {
          setAbertas([]);
          trava.current = false;
        }, 900);
      }
    }
  };

  return (
    <>
      <button className="tia-back" onClick={voltar}>← Escolher outro baralho</button>
      <h2 className="tia-h1" style={{ marginTop: 6 }}>{baralho.nome}</h2>
      <p className="tia-p" style={{ fontSize: 14.5, color: "#5A5182", marginBottom: 16 }}>
        Junte cada termo com o que ele significa. {jogadas} jogadas.
      </p>
      <div className="tia-mem">
        {cartas.map((c, i) => {
          const casado = pares.includes(c.par);
          const aberta = abertas.includes(i) || casado;
          return (
            <button
              key={c.id}
              className={casado ? "done" : aberta ? "up" : ""}
              onClick={() => tocar(i)}
              style={aberta && !casado ? { background: c.tipo === "termo" ? "#fff" : "#F0ECFF" } : undefined}
            >
              {aberta ? c.txt : "?"}
            </button>
          );
        })}
      </div>
      {venceu && (
        <div className="tia-feedback" style={{ marginTop: 18, background: CORES.menta, color: "#fff" }}>
          <b>Todos os pares.</b>
          Fechou em {jogadas} jogadas. Agora tente explicar cada termo em voz alta, sem olhar.
        </div>
      )}
    </>
  );
}

function MissaoPrompt({ nivelAtual, onPassar, voltar }) {
  const nv = NIVEIS[nivelAtual];
  const [fase, setFase] = useState(0);
  const [resp, setResp] = useState(null);
  const [texto, setTexto] = useState("");
  const [analise, setAnalise] = useState(null);

  useEffect(() => {
    setFase(0);
    setResp(null);
    setTexto("");
    setAnalise(null);
  }, [nivelAtual]);

  if (!nv) {
    return (
      <>
        <button className="tia-back" onClick={voltar}>← Voltar</button>
        <div className="tia-card" style={{ marginTop: 10, background: CORES.menta, color: "#fff" }}>
          <h2 className="tia-h1" style={{ color: "#fff" }}>Os 5 níveis caíram.</h2>
          <p className="tia-p" style={{ color: "#EAFFF8" }}>
            Você agora sabe pedir com limite, público, formato, proibição e as 4 partes juntas. Leve isso para o ChatGPT.
          </p>
        </div>
      </>
    );
  }

  const testar = () => {
    const palavras = texto.trim().split(/\s+/).filter(Boolean).length;
    const resultado = nv.checa.map((k) => ({ k, ...CHECAGENS[k], ok: CHECAGENS[k].re.test(texto) }));
    const curto = palavras < 6;
    setAnalise({ resultado, curto, passou: !curto && resultado.every((r) => r.ok) });
  };

  return (
    <>
      <button className="tia-back" onClick={voltar}>← Sair do jogo</button>
      <div className="tia-steps" style={{ marginBottom: 16 }}>
        {NIVEIS.map((_, i) => (
          <i key={i} className={i <= nivelAtual ? "on" : ""} />
        ))}
      </div>

      {fase === 0 && (
        <>
          <div className="tia-card" style={{ borderTop: `12px solid ${CORES.roxo}` }}>
            <p className="tia-eyebrow">Nível {nv.n} · ensina {nv.ensina}</p>
            <h2 className="tia-h1">{nv.missao}</h2>
            <p className="tia-p" style={{ fontSize: 15, color: "#5A5182" }}>
              Primeiro veja alguém errando. Este é um pedido fraco de verdade e o que ele produz.
            </p>
            <div className="tia-chat">
              <div className="u">
                <span className="rot">Pedido fraco</span>
                {nv.fraco}
              </div>
              <div className="a">
                <span className="rot">O que a IA devolve</span>
                {nv.respFraca}
              </div>
            </div>
          </div>
          <button className="tia-btn" style={{ marginTop: 18, background: CORES.roxo }} onClick={() => setFase(1)}>
            Por que deu errado?
          </button>
        </>
      )}

      {fase === 1 && (
        <>
          <div className="tia-card" style={{ borderTop: `12px solid ${CORES.roxo}` }}>
            <p className="tia-eyebrow">Nível {nv.n}</p>
            <h2 className="tia-h1" style={{ fontSize: 23 }}>{nv.pergunta}</h2>
          </div>
          <div style={{ marginTop: 16 }}>
            {nv.opcoes.map((o, i) => {
              let cls = "tia-opt";
              if (resp !== null) {
                if (i === nv.correta) cls += " ok";
                else if (i === resp) cls += " no";
                else cls += " dim";
              }
              return (
                <button key={i} className={cls} disabled={resp !== null} onClick={() => setResp(i)}>
                  {o}
                </button>
              );
            })}
          </div>
          {resp !== null && (
            <>
              <div className="tia-feedback">
                <b>{resp === nv.correta ? "Exato." : "Não é por aí."}</b>
                {nv.explicacao}
              </div>
              <button className="tia-btn" style={{ marginTop: 16, background: CORES.roxo }} onClick={() => setFase(2)}>
                Ver o pedido forte
              </button>
            </>
          )}
        </>
      )}

      {fase === 2 && (
        <>
          <div className="tia-card" style={{ borderTop: `12px solid ${CORES.menta}` }}>
            <p className="tia-eyebrow">Mesma IA · pedido melhor</p>
            <h2 className="tia-h1">A única coisa que mudou foi você.</h2>
            <div className="tia-chat">
              <div className="u">
                <span className="rot">Pedido forte</span>
                {nv.forte}
              </div>
              <div className="a">
                <span className="rot">O que a IA devolve</span>
                {nv.respForte}
              </div>
            </div>
          </div>
          <button className="tia-btn" style={{ marginTop: 18, background: CORES.roxo }} onClick={() => setFase(3)}>
            Agora é a minha vez
          </button>
        </>
      )}

      {fase === 3 && (
        <>
          <div className="tia-card" style={{ borderTop: `12px solid ${CORES.roxo}`, marginBottom: 16 }}>
            <p className="tia-eyebrow">Sua missão</p>
            <h2 className="tia-h1" style={{ fontSize: 22 }}>{nv.missao}</h2>
            <p className="tia-p" style={{ fontSize: 14.5, color: "#5A5182" }}>
              Escreva o seu pedido do zero. Eu confiro a estrutura, não a qualidade da resposta. A qualidade quem julga é
              você, testando no ChatGPT depois.
            </p>
          </div>
          <textarea
            className="tia-area"
            value={texto}
            placeholder="Escreva aqui o seu pedido para a IA"
            onChange={(e) => {
              setTexto(e.target.value);
              setAnalise(null);
            }}
          />
          <button className="tia-btn" style={{ marginTop: 14, background: "#181235" }} onClick={testar} disabled={!texto.trim()}>
            Testar meu pedido
          </button>

          {analise && (
            <div style={{ marginTop: 18 }}>
              {analise.curto && (
                <div className="tia-feedback" style={{ marginBottom: 12 }}>
                  <b>Curto demais.</b>
                  Um pedido de 6 palavras ou menos quase nunca carrega o que a IA precisa saber.
                </div>
              )}
              {analise.resultado.map((r) => (
                <div className="tia-check" key={r.k} style={{ cursor: "default" }}>
                  <span className={"tia-box " + (r.ok ? "on" : "off")}>{r.ok ? "✓" : "✕"}</span>
                  <span>
                    <b style={{ display: "block", fontFamily: "'Bricolage Grotesque',sans-serif" }}>{r.rot}</b>
                    {r.ok ? "Está lá." : r.dica}
                  </span>
                </div>
              ))}
              {analise.passou ? (
                <>
                  <div className="tia-feedback" style={{ background: CORES.menta, color: "#fff" }}>
                    <b>Nível {nv.n} vencido.</b>
                    Copie esse pedido, cole no ChatGPT e veja se a resposta obedeceu. Se não obedeceu, aperte mais.
                  </div>
                  <button className="tia-btn" style={{ marginTop: 16, background: CORES.menta }} onClick={onPassar}>
                    {nivelAtual === NIVEIS.length - 1 ? "Terminar o jogo" : `Ir para o nível ${nv.n + 1}`}
                  </button>
                </>
              ) : (
                <p style={{ textAlign: "center", fontSize: 13.5, color: "#5A5182", fontWeight: 600, marginTop: 8 }}>
                  Ajuste o que está com ✕ e teste de novo.
                </p>
              )}
            </div>
          )}
        </>
      )}
    </>
  );
}

/* ================= APP ================= */

export default function TrilhaIA() {
  const [prog, setProg] = useState(null);
  const [aba, setAba] = useState("trilha");
  const [tela, setTela] = useState(null);
  const [passo, setPasso] = useState(0);
  const [profMode, setProfMode] = useState(false);
  const [resp, setResp] = useState(null);
  const [acertos, setAcertos] = useState(0);
  const [nomeTmp, setNomeTmp] = useState("");
  const [flips, setFlips] = useState({});
  const [baralho, setBaralho] = useState(null);

  useEffect(() => {
    let vivo = true;
    (async () => {
      let p = { nome: "", xp: 0, feitas: [], nivelPrompt: 0, memorias: [], missoes: {}, notas: {} };
      try {
        const r = await window.storage.get(KEY);
        if (r && r.value) p = { ...p, ...JSON.parse(r.value) };
      } catch (e) {
        /* primeira vez */
      }
      if (vivo) setProg(p);
    })();
    return () => {
      vivo = false;
    };
  }, []);

  const salvar = (novo) => {
    setProg(novo);
    (async () => {
      try {
        await window.storage.set(KEY, JSON.stringify(novo));
      } catch (e) {
        /* segue sem salvar */
      }
    })();
  };

  if (!prog) {
    return (
      <div className="tia-root">
        <style>{CSS}</style>
        <div className="tia-wrap" style={{ paddingTop: 90, textAlign: "center" }}>
          <p className="tia-display" style={{ fontSize: 22 }}>Carregando a trilha...</p>
        </div>
      </div>
    );
  }

  if (!prog.nome) {
    return (
      <div className="tia-root">
        <style>{CSS}</style>
        <div className="tia-wrap" style={{ paddingTop: 60 }}>
          <div className="tia-card" style={{ background: "#181235", color: "#fff" }}>
            <p className="tia-eyebrow" style={{ color: "#B7AFD6" }}>Trilha IA</p>
            <h1 className="tia-h1" style={{ color: "#fff", fontSize: 31 }}>
              Em 4 aulas você vai entregar algo real para um cliente real.
            </h1>
            <p className="tia-p" style={{ color: "#CFC7F0", fontSize: 15 }}>
              Antes disso, 5 níveis para aprender a mandar na máquina.
            </p>
          </div>
          <p className="tia-eyebrow" style={{ marginTop: 26 }}>Como você quer ser chamado</p>
          <input
            className="tia-input"
            value={nomeTmp}
            maxLength={22}
            placeholder="Seu primeiro nome"
            onChange={(e) => setNomeTmp(e.target.value)}
          />
          <button
            className="tia-btn"
            style={{ marginTop: 18, background: CORES.roxo }}
            disabled={!nomeTmp.trim()}
            onClick={() => salvar({ ...prog, nome: nomeTmp.trim() })}
          >
            Bora começar
          </button>
        </div>
      </div>
    );
  }

  const nivel = Math.floor(prog.xp / 150) + 1;
  const totalEtapas = AULAS.length + 1;
  const desafioOk = prog.nivelPrompt >= NIVEIS.length;
  const pct = Math.round(((prog.feitas.length + (desafioOk ? 1 : 0)) / totalEtapas) * 100);
  const tudoFeito = prog.feitas.length === AULAS.length;

  const ir = (a) => {
    setTela(null);
    setPasso(0);
    setResp(null);
    setAcertos(0);
    setBaralho(null);
    setAba(a);
  };
  const sair = () => {
    setTela(null);
    setPasso(0);
    setResp(null);
    setAcertos(0);
  };

  const toggleMissao = (id) => {
    const m = { ...prog.missoes };
    const nova = !m[id];
    m[id] = nova;
    salvar({ ...prog, missoes: m, xp: Math.max(0, prog.xp + (nova ? 40 : -40)) });
  };
  const setNota = (k, v) => salvar({ ...prog, notas: { ...prog.notas, [k]: v } });

  /* ---------- JOGO: missão prompt ---------- */
  if (tela && tela.tipo === "prompt") {
    return (
      <div className="tia-root">
        <style>{CSS}</style>
        <Header xp={prog.xp} nivel={nivel} pct={pct} prof={false} nome={prog.nome} onProf={() => setProfMode(true)} />
        <div className="tia-wrap" style={{ paddingTop: 14 }}>
          <MissaoPrompt
            nivelAtual={prog.nivelPrompt}
            voltar={sair}
            onPassar={() => salvar({ ...prog, nivelPrompt: prog.nivelPrompt + 1, xp: prog.xp + 30 })}
          />
        </div>
        <Nav aba={aba} ir={ir} />
      </div>
    );
  }

  /* ---------- ABA JOGOS ---------- */
  if (aba === "jogos") {
    return (
      <div className="tia-root">
        <style>{CSS}</style>
        <Header xp={prog.xp} nivel={nivel} pct={pct} prof={false} nome={prog.nome} onProf={() => setProfMode(!profMode)} />
        <div className="tia-wrap" style={{ paddingTop: 20 }}>
          {baralho ? (
            <Memoria
              baralho={baralho}
              feito={prog.memorias.includes(baralho.id)}
              voltar={() => setBaralho(null)}
              onGanhar={() =>
                salvar({ ...prog, memorias: [...prog.memorias, baralho.id], xp: prog.xp + 40 })
              }
            />
          ) : (
            <>
              <h2 className="tia-h1">Jogos</h2>
              <p className="tia-p" style={{ fontSize: 15, color: "#5A5182", marginBottom: 20 }}>
                Aqui você treina. Erre à vontade, ninguém está vendo.
              </p>

              <button className="tia-node" onClick={() => setTela({ tipo: "prompt" })} style={{ marginBottom: 22 }}>
                <span className="tia-disc" style={{ background: CORES.roxo }}>{desafioOk ? "✓" : "🎯"}</span>
                <span className="tia-nodeinfo">
                  <h3>Missão Prompt</h3>
                  <p>{desafioOk ? "5 de 5 níveis vencidos" : `Nível ${prog.nivelPrompt + 1} de ${NIVEIS.length}`}</p>
                </span>
              </button>

              <p className="tia-eyebrow">Jogo da memória</p>
              {BARALHOS.map((b) => (
                <button
                  key={b.id}
                  className="tia-check"
                  onClick={() => setBaralho(b)}
                  style={{ marginBottom: 10 }}
                >
                  <span className={"tia-box" + (prog.memorias.includes(b.id) ? " on" : "")}>
                    {prog.memorias.includes(b.id) ? "✓" : ""}
                  </span>
                  <span>
                    <b style={{ display: "block", fontFamily: "'Bricolage Grotesque',sans-serif", fontSize: 16 }}>{b.nome}</b>
                    6 pares de termo e significado
                  </span>
                </button>
              ))}

              <p className="tia-eyebrow" style={{ marginTop: 26 }}>Para jogar fora do app</p>
              {DESCOBERTAS.map((d) => (
                <div className="tia-card" key={d.nome} style={{ marginBottom: 14 }}>
                  <p className="tia-eyebrow">{d.quando}</p>
                  <h3 className="tia-h1" style={{ fontSize: 21 }}>{d.nome}</h3>
                  <p className="tia-p" style={{ fontSize: 15 }}>{d.oque}</p>
                  <div className="tia-regra">{d.ensina}</div>
                  <p style={{ fontSize: 13, color: "#5A5182", fontWeight: 600, margin: "12px 0 0" }}>{d.idioma}</p>
                  <a
                    href={d.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    style={{ display: "inline-block", marginTop: 10, fontSize: 14 }}
                  >
                    Abrir o jogo ↗
                  </a>
                </div>
              ))}
            </>
          )}
        </div>
        <Nav aba={aba} ir={ir} />
      </div>
    );
  }

  /* ---------- AULA ---------- */
  if (tela && tela.tipo === "aula") {
    const aula = AULAS.find((a) => a.id === tela.id);
    const cor = CORES[aula.cor];

    if (profMode) {
      const pr = aula.professor;
      return (
        <div className="tia-root">
          <style>{CSS}</style>
          <Header xp={prog.xp} nivel={nivel} pct={pct} prof nome={prog.nome} onProf={() => setProfMode(false)} />
          <div className="tia-wrap" style={{ paddingTop: 16 }}>
            <button className="tia-back" onClick={sair}>← Voltar</button>
            <div className="tia-card tia-prof" style={{ marginTop: 10 }}>
              <span className="tia-pill" style={{ background: cor, color: "#fff" }}>Aula {aula.id}</span>
              <h2 className="tia-h1" style={{ marginTop: 12 }}>{aula.titulo}</h2>
              <h4>Objetivo</h4>
              <p className="tia-p" style={{ fontSize: 15 }}>{pr.objetivo}</p>
              <h4>Ritmo sugerido</h4>
              <ul>{pr.ritmo.map((r, i) => <li key={i}>{r}</li>)}</ul>
              <h4>Se ele travar</h4>
              <ul>{pr.seTravar.map((r, i) => <li key={i}>{r}</li>)}</ul>
              <h4>Perguntas para provocar</h4>
              <ul>{pr.perguntas.map((r, i) => <li key={i}>{r}</li>)}</ul>
              {pr.nota && <div className="tia-regra" style={{ marginTop: 18 }}>{pr.nota}</div>}
            </div>
          </div>
          <Nav aba={aba} ir={ir} />
        </div>
      );
    }

    const passos = [
      { tipo: "sabia" },
      ...aula.conceitos.map((c) => ({ tipo: "conceito", dado: c })),
      { tipo: "pratica", dado: aula.pratica },
      ...aula.quiz.map((q) => ({ tipo: "quiz", dado: q })),
      { tipo: "missao", dado: aula.missao },
    ];
    const atual = passos[passo];
    const ultimo = passo === passos.length - 1;
    const virados = aula.vocesabia.filter((_, i) => flips[`${aula.id}-${i}`]).length;

    const avancar = () => {
      if (ultimo) {
        const ganho = 60 + acertos * 10;
        const feitas = prog.feitas.includes(aula.id) ? prog.feitas : [...prog.feitas, aula.id];
        salvar({ ...prog, xp: prog.xp + ganho, feitas });
        sair();
      } else {
        setResp(null);
        setPasso(passo + 1);
      }
    };

    return (
      <div className="tia-root">
        <style>{CSS}</style>
        <Header xp={prog.xp} nivel={nivel} pct={pct} prof={false} nome={prog.nome} onProf={() => setProfMode(true)} />
        <div className="tia-wrap" style={{ paddingTop: 14 }}>
          <button className="tia-back" onClick={sair}>← Sair da aula</button>
          <div className="tia-steps" style={{ marginBottom: 18 }}>
            {passos.map((_, i) => <i key={i} className={i <= passo ? "on" : ""} />)}
          </div>

          {atual.tipo === "sabia" && (
            <>
              <h2 className="tia-h1" style={{ marginBottom: 6 }}>Você sabia?</h2>
              <p className="tia-p" style={{ fontSize: 14.5, color: "#5A5182", marginBottom: 18 }}>
                Vire os 3 cartões para começar a aula.
              </p>
              {aula.vocesabia.map((v, i) => (
                <FlipCard
                  key={i}
                  frente={v.fato}
                  verso={v.porque}
                  aberto={!!flips[`${aula.id}-${i}`]}
                  onFlip={() => setFlips({ ...flips, [`${aula.id}-${i}`]: !flips[`${aula.id}-${i}`] })}
                />
              ))}
              <button
                className="tia-btn"
                style={{ marginTop: 6, background: cor }}
                disabled={virados < aula.vocesabia.length}
                onClick={avancar}
              >
                {virados < aula.vocesabia.length
                  ? `Faltam ${aula.vocesabia.length - virados} cartões`
                  : "Agora me explica direito"}
              </button>
            </>
          )}

          {atual.tipo === "conceito" && (
            <>
              <div className="tia-card" style={{ borderTop: `12px solid ${cor}` }}>
                <p className="tia-eyebrow">Aula {aula.id} · ideia {passo} de {aula.conceitos.length}</p>
                <h2 className="tia-h1">{atual.dado.titulo}</h2>
                <p className="tia-p">{atual.dado.texto}</p>
                {atual.dado.lista && <ul className="tia-list">{atual.dado.lista.map((l, i) => <li key={i}>{l}</li>)}</ul>}
                {atual.dado.codigo && <div className="tia-code">{atual.dado.codigo}</div>}
                {atual.dado.regra && <div className="tia-regra">{atual.dado.regra}</div>}
              </div>
              <button className="tia-btn" style={{ marginTop: 20, background: cor }} onClick={avancar}>
                Entendi, continuar
              </button>
            </>
          )}

          {atual.tipo === "pratica" && (
            <>
              <div className="tia-card" style={{ borderTop: `12px solid ${cor}` }}>
                <p className="tia-eyebrow">Mão na massa</p>
                <h2 className="tia-h1">{atual.dado.titulo}</h2>
                <ul className="tia-list">{atual.dado.passos.map((p, i) => <li key={i}>{p}</li>)}</ul>
                <div className="tia-regra">{atual.dado.dica}</div>
              </div>
              <button className="tia-btn" style={{ marginTop: 20, background: cor }} onClick={avancar}>
                Terminei a prática
              </button>
            </>
          )}

          {atual.tipo === "quiz" && (
            <>
              <div className="tia-card" style={{ borderTop: `12px solid ${cor}` }}>
                <p className="tia-eyebrow">Checagem rápida</p>
                <h2 className="tia-h1" style={{ fontSize: 23 }}>{atual.dado.pergunta}</h2>
              </div>
              <div style={{ marginTop: 18 }}>
                {atual.dado.opcoes.map((o, i) => {
                  let cls = "tia-opt";
                  if (resp !== null) {
                    if (i === atual.dado.correta) cls += " ok";
                    else if (i === resp) cls += " no";
                    else cls += " dim";
                  }
                  return (
                    <button
                      key={i}
                      className={cls}
                      disabled={resp !== null}
                      onClick={() => {
                        setResp(i);
                        if (i === atual.dado.correta) setAcertos(acertos + 1);
                      }}
                    >
                      {o}
                    </button>
                  );
                })}
              </div>
              {resp !== null && (
                <>
                  <div className="tia-feedback">
                    <b>{resp === atual.dado.correta ? "Isso aí." : "Quase."}</b>
                    {atual.dado.explicacao}
                  </div>
                  <button className="tia-btn" style={{ marginTop: 16, background: cor }} onClick={avancar}>
                    Continuar
                  </button>
                </>
              )}
            </>
          )}

          {atual.tipo === "missao" && (
            <>
              <div className="tia-card" style={{ borderTop: `12px solid ${cor}`, marginBottom: 18 }}>
                <p className="tia-eyebrow">Missão de casa</p>
                <h2 className="tia-h1">{atual.dado.titulo}</h2>
                <p className="tia-p" style={{ fontSize: 15, color: "#5A5182" }}>{atual.dado.entrega}</p>
              </div>
              {atual.dado.itens.map((it, i) => {
                const id = `${aula.id}-${i}`;
                const on = !!prog.missoes[id];
                return (
                  <button key={id} className="tia-check" onClick={() => toggleMissao(id)}>
                    <span className={"tia-box" + (on ? " on" : "")}>{on ? "✓" : ""}</span>
                    <span style={{ textDecoration: on ? "line-through" : "none", opacity: on ? 0.6 : 1 }}>{it}</span>
                  </button>
                );
              })}
              <button className="tia-btn" style={{ marginTop: 14, background: cor }} onClick={avancar}>
                Concluir aula {aula.id}
              </button>
              <p style={{ textAlign: "center", fontSize: 13, color: "#5A5182", marginTop: 12, fontWeight: 600 }}>
                Você acertou {acertos} de {aula.quiz.length} no quiz
              </p>
            </>
          )}
        </div>
        <Nav aba={aba} ir={ir} />
      </div>
    );
  }

  /* ---------- CERTIFICADO ---------- */
  if (tela && tela.tipo === "certificado") {
    return (
      <div className="tia-root">
        <style>{CSS}</style>
        <Header xp={prog.xp} nivel={nivel} pct={pct} prof={false} nome={prog.nome} onProf={() => setProfMode(!profMode)} />
        <div className="tia-wrap" style={{ paddingTop: 16 }}>
          <button className="tia-back" onClick={sair}>← Voltar</button>
          <div className="tia-cert" style={{ marginTop: 10 }}>
            <div className="selo">⚡</div>
            <p className="tia-eyebrow">Trilha IA · concluída</p>
            <h2 className="tia-display" style={{ fontSize: 30, margin: "6px 0 14px" }}>{prog.nome}</h2>
            <p className="tia-p" style={{ fontSize: 15 }}>
              Venceu os 5 níveis de prompt, publicou um site, construiu uma ferramenta com Claude Code e entregou trabalho
              para uma pessoa real.
            </p>
            <p style={{ marginTop: 16, fontWeight: 700, fontSize: 14 }}>{prog.xp} XP · nível {nivel}</p>
            <p style={{ marginTop: 4, fontSize: 13, color: "#5A5182", fontWeight: 600 }}>
              {new Date().toLocaleDateString("pt-PT")}
            </p>
          </div>
          <button className="tia-btn" style={{ marginTop: 18, background: CORES.sol }} onClick={() => window.print()}>
            Imprimir certificado
          </button>
        </div>
        <Nav aba={aba} ir={ir} />
      </div>
    );
  }

  /* ---------- GLOSSÁRIO ---------- */
  if (aba === "glossario") {
    return (
      <div className="tia-root">
        <style>{CSS}</style>
        <Header xp={prog.xp} nivel={nivel} pct={pct} prof={false} nome={prog.nome} onProf={() => setProfMode(!profMode)} />
        <div className="tia-wrap" style={{ paddingTop: 20 }}>
          <h2 className="tia-h1">Termos</h2>
          <p className="tia-p" style={{ fontSize: 15, color: "#5A5182", marginBottom: 18 }}>
            Toda palavra difícil das aulas, em português de gente. Depois teste no jogo da memória.
          </p>
          {GLOSSARIO.map((g) => (
            <div className="tia-glos" key={g.t}>
              <h4>{g.t}</h4>
              <p>{g.d}</p>
            </div>
          ))}
        </div>
        <Nav aba={aba} ir={ir} />
      </div>
    );
  }

  /* ---------- CADERNO ---------- */
  if (aba === "caderno") {
    return (
      <div className="tia-root">
        <style>{CSS}</style>
        <Header xp={prog.xp} nivel={nivel} pct={pct} prof={false} nome={prog.nome} onProf={() => setProfMode(!profMode)} />
        <div className="tia-wrap" style={{ paddingTop: 20 }}>
          <h2 className="tia-h1">Caderno</h2>
          <p className="tia-p" style={{ fontSize: 15, color: "#5A5182", marginBottom: 18 }}>
            Fica salvo neste aparelho. Guarde os prompts que funcionaram, os links e os erros que você consertou.
          </p>
          <p className="tia-eyebrow">Meus melhores prompts</p>
          <textarea
            className="tia-area"
            style={{ minHeight: 110, marginBottom: 22 }}
            value={prog.notas.campeao || ""}
            placeholder="Cole aqui os pedidos que deram certo"
            onChange={(e) => setNota("campeao", e.target.value)}
          />
          {AULAS.map((a) => (
            <div key={a.id} style={{ marginBottom: 22 }}>
              <p className="tia-eyebrow">Aula {a.id} · {a.titulo}</p>
              <textarea
                className="tia-area"
                style={{ minHeight: 110 }}
                value={prog.notas[a.id] || ""}
                placeholder="O que ficou desta aula, links, erros, ideias"
                onChange={(e) => setNota(a.id, e.target.value)}
              />
            </div>
          ))}
        </div>
        <Nav aba={aba} ir={ir} />
      </div>
    );
  }

  /* ---------- TRILHA ---------- */
  return (
    <div className="tia-root">
      <style>{CSS}</style>
      <Header xp={prog.xp} nivel={nivel} pct={pct} prof={profMode} nome={prog.nome} onProf={() => setProfMode(!profMode)} />
      <div className="tia-wrap" style={{ paddingTop: 20 }}>
        <div className="tia-card" style={{ marginBottom: 24, background: "#181235", color: "#fff" }}>
          <p className="tia-eyebrow" style={{ color: "#B7AFD6" }}>Olá, {prog.nome}</p>
          <h1 className="tia-h1" style={{ color: "#fff", marginBottom: 8 }}>
            {tudoFeito ? "Trilha completa. Agora é repetir e cobrar." : "Cada etapa abre a próxima."}
          </h1>
          <p className="tia-p" style={{ color: "#CFC7F0", fontSize: 15 }}>
            {tudoFeito ? "Um projeto por mês, um cliente por trimestre." : "Comece pelos 5 níveis do Missão Prompt."}
          </p>
        </div>

        <button className="tia-node" onClick={() => setTela({ tipo: "prompt" })}>
          <span className="tia-disc" style={{ background: CORES.roxo }}>{desafioOk ? "✓" : "🎯"}</span>
          <span className="tia-nodeinfo">
            <h3>Missão Prompt</h3>
            <p>{desafioOk ? "5 de 5 níveis vencidos" : `5 níveis · você está no ${prog.nivelPrompt + 1}`}</p>
          </span>
        </button>

        {AULAS.map((a, i) => {
          const feita = prog.feitas.includes(a.id);
          const liberada = i === 0 ? desafioOk : prog.feitas.includes(AULAS[i - 1].id);
          return (
            <div key={a.id}>
              <div className="tia-link" />
              <button
                className="tia-node"
                disabled={!liberada}
                onClick={() => { setTela({ tipo: "aula", id: a.id }); setPasso(0); setResp(null); setAcertos(0); }}
                style={{ marginLeft: i % 2 === 0 ? 26 : 0 }}
              >
                <span className="tia-disc" style={liberada ? { background: CORES[a.cor] } : undefined}>
                  {!liberada ? "🔒" : feita ? "✓" : a.id}
                </span>
                <span className="tia-nodeinfo">
                  <h3>{a.titulo}</h3>
                  <p>{liberada ? a.subtitulo : i === 0 ? "Vença os 5 níveis primeiro" : "Termine a aula anterior"}</p>
                </span>
              </button>
            </div>
          );
        })}

        <div className="tia-link" />
        <button className="tia-node" disabled={!tudoFeito} onClick={() => setTela({ tipo: "certificado" })}>
          <span className="tia-disc" style={tudoFeito ? { background: CORES.sol } : undefined}>
            {tudoFeito ? "★" : "🔒"}
          </span>
          <span className="tia-nodeinfo">
            <h3>Certificado</h3>
            <p>{tudoFeito ? "Conquistado. Abra e imprima" : "Termine as 4 aulas"}</p>
          </span>
        </button>

        {profMode && (
          <div className="tia-card tia-prof" style={{ marginTop: 28 }}>
            <p className="tia-eyebrow">Modo professor</p>
            <h4>Antes do dia 1</h4>
            <ul>
              <li>Contas e instalação ficam com você. Claude Code é para maiores de 18, então a sessão roda na sua conta e com você presente.</li>
              <li>ChatGPT nessa idade pede autorização dos pais. Alinhe com a família antes de começar.</li>
              <li>Comece pelo Missão Prompt. Ele aprende sozinho e você só provoca.</li>
            </ul>
            <h4>Como usar os jogos</h4>
            <ul>
              <li>Missão Prompt abre a aula 1. Cada nível ensina uma peça do briefing.</li>
              <li>Jogo da memória fecha a aula, para fixar o vocabulário novo.</li>
              <li>Quick Draw, Teachable Machine e Gandalf estão na aba Jogos com a explicação de quando usar cada um.</li>
            </ul>
            <h4>Regra de ouro</h4>
            <ul>
              <li>Não resolva por ele. Devolva a pergunta: o que a mensagem está dizendo?</li>
              <li>Toda aula termina com algo funcionando, mesmo que feio.</li>
            </ul>
            <button
              className="tia-btn tia-btn-sm"
              style={{ marginTop: 16 }}
              onClick={() => salvar({ nome: prog.nome, xp: 0, feitas: [], nivelPrompt: 0, memorias: [], missoes: {}, notas: {} })}
            >
              Recomeçar trilha
            </button>
          </div>
        )}
      </div>
      <Nav aba={aba} ir={ir} />
    </div>
  );
}
