window.LESSONS = window.LESSONS || {};

window.LESSONS["a2-u4-l2"] = {
  id: "a2-u4-l2",
  title: "Verbi con il dativo: piacere, sembrare, mancare, telefonare",
  level: "A2",
  xp: 40,
  theory: [
    {
      title: "Il verbo piacere: mi piace o mi piacciono?",
      summary: "Per parlare di ciò che piace si usa il verbo piacere con il pronome indiretto: la persona che prova piacere è il pronome, la cosa che piace è il soggetto. Se la cosa è plurale, il verbo diventa piacciono.",
      rule: [
        "mi piace il caffè / mi piacciono i dolci",
        "ti piace la musica? / ti piacciono le canzoni italiane?",
        "gli piace viaggiare / le piace leggere / ci piace cucinare",
        "Con l'infinito singolare: Mi piace ballare.",
        "Negativo: non mi piace il tè / non mi piacciono le bevande gassate.",
        "La persona che prova piacere è sempre un pronome indiretto: mi, ti, gli, le, ci, vi, gli."
      ],
      table: {
        headers: ["Struttura", "Esempio"],
        rows: [
          ["pronome + piace + singolare o infinito", "Mi piace il sole."],
          ["pronome + piacciono + plurale", "Mi piacciono gli spaghetti."],
          ["domanda", "Ti piace la pizza?"],
          ["risposta breve", "Sì, mi piace molto."],
          ["negativa", "Non mi piace il caffè amaro."]
        ]
      },
      tips: [
        "Segreto: prima di scegliere piace o piacciono, chiedi: qual è la cosa che piace? Se è plurale, piacciono.",
        "Segreto: «A me piace» e «Mi piace» vanno bene; «A me mi piace» è molto colloquiale.",
        "Segreto: con i nomi plurali di cibi o oggetti si usa piacciono: Mi piacciono i dolci, Mi piacciono i film italiani."
      ],
      mistakes: [
        "Non dire *Io piace il caffè: in italiano si dice Mi piace il caffè.",
        "Non dire *Mi piace i gatti: i gatti è plurale -> Mi piacciono i gatti.",
        "Non usare il pronome diretto: *Lo piace la pizza -> Gli piace la pizza."
      ],
      examples: [
        { it: "Mi piace il caffè italiano.", ru: "Мне нравится итальянский кофе." },
        { it: "Ti piacciono i dolci?", ru: "Тебе нравятся сладости?" },
        { it: "A Paolo piace la montagna. Gli piace sciare.", ru: "Паоло любит горы. Ему нравится кататься на лыжах." },
        { it: "Ai bambini piace giocare. Gli piacciono anche le favole.", ru: "Детям нравится играть. Им нравятся также сказки." }
      ],
      dialog: [
        { who: "Maria", text: "Ti piace la cucina italiana?", ru: "Тебе нравится итальянская кухня?" },
        { who: "Ivan", text: "Sì, mi piace molto. Mi piacciono soprattutto le pizze.", ru: "Да, очень нравится. Особенно мне нравятся пиццы." },
        { who: "Maria", text: "Anche a me! E ti piace cucinare?", ru: "Мне тоже! А тебе нравится готовить?" },
        { who: "Ivan", text: "Sì, mi piace, ma non sono un cuoco.", ru: "Да, нравится, но я не повар." }
      ]
    },
    {
      title: "Sembrare, mancare e i verbi con a",
      summary: "Come piacere funzionano sembrare e mancare. Con telefonare, chiedere, rispondere e scrivere si usa invece il pronome indiretto con la persona a cui ci si rivolge.",
      rule: [
        "sembrare: Mi sembra una buona idea. / Ti sembra difficile?",
        "mancare: Mi manca Roma. / Mi mancate, ragazzi!",
        "telefonare a: Gli telefono stasera. / Le telefono domani.",
        "chiedere a: Gli chiedo un favore. / Le chiedo aiuto.",
        "rispondere a: Gli rispondiamo subito.",
        "scrivere a: Gli scrivo una lettera. / Le scrivo un messaggio."
      ],
      table: {
        headers: ["Espressione", "Significato"],
        rows: [
          ["Mi sembra strano.", "Secondo me è strano."],
          ["Mi manchi.", "Sento la tua mancanza."],
          ["Gli telefono.", "Telefono a lui."],
          ["Le chiedo scusa.", "Chiedo scusa a lei."],
          ["Gli rispondiamo.", "Rispondiamo a lui / a loro."]
        ]
      },
      tips: [
        "Segreto: mancare funziona come piacere: Mi manca Marco (singolare), Mi mancano i miei amici (plurale).",
        "Segreto: chiedere qualcosa a qualcuno -> Gli chiedo un consiglio; rispondere a qualcuno -> Gli rispondo.",
        "Segreto: sembrare è come piacere: la cosa che sembra è il soggetto, la persona è il pronome indiretto."
      ],
      mistakes: [
        "Non dire *Telefono te: corretto Ti telefono.",
        "Non dire *Mi manco i miei amici: i miei amici è plurale -> Mi mancano i miei amici.",
        "Non dire *Gli chiedo a Marco: non ripetere la persona insieme al pronome."
      ],
      examples: [
        { it: "Ti sembra utile questo esercizio?", ru: "Тебе кажется полезным это упражнение?" },
        { it: "Mi manca molto la mia città.", ru: "Я очень скучаю по своему городу." },
        { it: "Le telefono ogni sera per sapere come sta.", ru: "Я звоню ей каждый вечер, чтобы узнать, как она." },
        { it: "Gli chiedo un consiglio.", ru: "Я спрошу у него совет." }
      ],
      dialog: [
        { who: "Sara", text: "Ti manca l'Italia?", ru: "Ты скучаешь по Италии?" },
        { who: "Ivan", text: "Sì, mi mancano molto le città e mi manca anche il cibo.", ru: "Да, я очень скучаю по городам и скучаю по еде." },
        { who: "Sara", text: "Ti sembra difficile vivere all'estero?", ru: "Тебе кажется трудным жить за границей?" },
        { who: "Ivan", text: "A volte sì, ma mi piace imparare cose nuove.", ru: "Иногда да, но мне нравится учиться новому." }
      ]
    }
  ],
  exercises: [
    {
      type: "choice",
      question: "Quale frase è corretta?",
      options: [
        "Mi piacciono i film italiani.",
        "Mi piace i film italiani.",
        "Io piace i film italiani.",
        "Mi piacciono il film italiano."
      ],
      answer: "Mi piacciono i film italiani.",
      hint: "i film è plurale.",
      explain: "La cosa che piace è il soggetto: i film -> piacciono."
    },
    {
      type: "gap",
      question: "Completa con il pronome giusto",
      sentence: "A te ___ piace la pizza?",
      options: ["ti", "lo", "la", "ci"],
      answer: "ti",
      hint: "A te -> ti.",
      explain: "Ti piace la pizza?"
    },
    {
      type: "table",
      question: "Scegli piace o piacciono",
      headers: ["Frase", "Forma giusta"],
      rows: [
        ["Mi ___ i dolci.", "piacciono"],
        ["Mi ___ il caffè.", ""]
      ],
      targetRow: 1,
      targetColumn: 1,
      options: ["piace", "piacciono", "piacere", "piaceva"],
      answer: "piace",
      hint: "il caffè è singolare.",
      explain: "Mi piace il caffè."
    },
    {
      type: "match",
      question: "Collega domanda e risposta",
      pairs: [
        { left: "Ti piace la pizza?", right: "Sì, mi piace molto." },
        { left: "Ti piacciono i dolci?", right: "Sì, mi piacciono molto." },
        { left: "Ti manca casa?", right: "Sì, mi manca tanto." },
        { left: "Ti sembra difficile?", right: "Sì, mi sembra difficile." },
        { left: "Ti telefono stasera.", right: "Telefono a te stasera." }
      ],
      explain: "Con piacere, sembrare e mancare la cosa o la persona è il soggetto: singolare o plurale cambia il verbo.",
      explainWrong: "Coppia sbagliata. Controlla se il soggetto è singolare o plurale."
    },
    {
      type: "error-choice",
      question: "Trova l'errore",
      tokens: [
        { text: "Mi", id: "0" },
        { text: "piace", id: "wrong" },
        { text: "i", id: "2" },
        { text: "gatti.", id: "3" }
      ],
      answer: "wrong",
      hint: "i gatti è plurale.",
      explain: "Corretto: Mi piacciono i gatti."
    },
    {
      type: "dialog-choice",
      question: "Scegli la risposta corretta",
      dialog: [
        { who: "Marco", text: "Ti piace la cucina italiana?" }
      ],
      options: [
        "Sì, mi piace molto.",
        "Sì, lo piace molto.",
        "Sì, mi piacciono molto.",
        "Sì, ti piace molto."
      ],
      answer: "Sì, mi piace molto.",
      hint: "la cucina è singolare.",
      explain: "Mi piace molto."
    },
    {
      type: "fill",
      question: "Scrivi: Mi piacciono i dolci",
      answer: "Mi piacciono i dolci",
      accept: [
        "Mi piacciono i dolci",
        "mi piacciono i dolci"
      ],
      placeholder: "Scrivi in italiano",
      hint: "i dolci è plurale.",
      explain: "Mi piacciono i dolci."
    },
    {
      type: "build",
      question: "Costruisci: Mi sembra difficile",
      words: ["Mi", "sembra", "difficile"],
      answer: "Mi sembra difficile",
      hint: "Pronome indiretto + verbo + aggettivo.",
      explain: "Mi sembra difficile."
    },
    {
      type: "choice",
      question: "Cosa rispondi a «Ti mancano i tuoi amici?»",
      options: [
        "Sì, mi mancano molto.",
        "Sì, mi manca molto.",
        "Sì, li mancano molto.",
        "Sì, gli mancano molto."
      ],
      answer: "Sì, mi mancano molto.",
      hint: "i tuoi amici è plurale.",
      explain: "Mi mancano molto."
    },
    {
      type: "gap",
      question: "Completa con il pronome giusto",
      sentence: "A Marco piace la montagna. ___ piace anche sciare.",
      options: ["Gli", "Le", "Lo", "Ci"],
      answer: "Gli",
      hint: "A Marco -> a lui -> gli.",
      explain: "Gli piace anche sciare."
    }
  ]
};
