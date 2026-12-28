window.LESSONS = window.LESSONS || {};

window.LESSONS["a2-u4-l4"] = {
  id: "a2-u4-l4",
  title: "Negazione e domande con i pronomi indiretti",
  level: "A2",
  xp: 40,
  theory: [
    {
      title: "La negazione con i pronomi indiretti",
      summary: "Nella frase negativa «non» precede il gruppo pronome + verbo. Il pronome resta tra non e il verbo, e le parole negative (mai, niente, nulla) vanno dopo il verbo.",
      rule: [
        "Non mi piace il caffè amaro.",
        "Non gli dico niente. / Non le parlo da mesi.",
        "Non ci hanno risposto.",
        "Non gli ho detto nulla del regalo.",
        "Le parole negative vanno dopo il verbo: Non gli dico mai bugie.",
        "Ordine: non + pronome + verbo coniugato (+ altro)."
      ],
      table: {
        headers: ["Affermativa", "Negativa"],
        rows: [
          ["Gli dico la verità.", "Non gli dico la verità."],
          ["Le telefono spesso.", "Non le telefono mai."],
          ["Ci hanno risposto.", "Non ci hanno risposto."],
          ["Mi piace il caffè.", "Non mi piace il caffè."]
        ]
      },
      tips: [
        "Segreto: non + pronome + verbo è un blocco unico: Non mi piace, Non gli parlo, Non ci credono.",
        "Segreto: mai, niente, nulla, nessuno stanno dopo il verbo: Non gli scrivo mai.",
        "Segreto: il pronome non si sposta dopo il verbo: Non gli dico, non dico gli."
      ],
      mistakes: [
        "Non dire *Gli non dico: il non va all'inizio del gruppo -> Non gli dico.",
        "Non dire *Non dico gli: il pronome sta prima del verbo -> Non gli dico.",
        "Non dire *Mai gli dico bugie: più naturale Non gli dico mai bugie."
      ],
      examples: [
        { it: "Non mi piace il caffè amaro.", ru: "Мне не нравится горький кофе." },
        { it: "Non gli ho detto niente del regalo.", ru: "Я ничего не сказал ему о подарке." },
        { it: "Perché non ci rispondi?", ru: "Почему ты нам не отвечаешь?" },
        { it: "Non le scrivo da una settimana.", ru: "Я не пишу ей уже неделю." }
      ],
      dialog: [
        { who: "Marco", text: "Perché non rispondi a Giulia?", ru: "Почему ты не отвечаешь Джулии?" },
        { who: "Anna", text: "Non le ho ancora risposto. È che non mi piace scrivere messaggi.", ru: "Я ей ещё не ответила. Просто мне не нравится писать сообщения." },
        { who: "Marco", text: "Allora è meglio se le telefoni.", ru: "Тогда лучше позвони ей." },
        { who: "Anna", text: "Sì, le telefono stasera.", ru: "Да, я позвоню ей вечером." }
      ]
    },
    {
      title: "Le domande con i pronomi indiretti",
      summary: "Nelle domande il pronome indiretto sta sempre prima del verbo coniugato. L'ordine delle parole non cambia: cambia solo l'intonazione, che sale alla fine.",
      rule: [
        "Ti piace la pizza? — Sì, mi piace molto.",
        "Gli hai scritto? — No, non gli ho scritto.",
        "Le scrivi spesso? — Sì, le scrivo ogni giorno.",
        "Ci rispondete? — Sì, vi rispondiamo subito.",
        "A chi scrivi? — Scrivo a Marco / Gli scrivo.",
        "Che cosa gli dici? — Gli dico la verità."
      ],
      table: {
        headers: ["Domanda", "Risposta"],
        rows: [
          ["Ti piace il tè?", "Sì, mi piace."],
          ["Gli hai parlato?", "No, non gli ho parlato."],
          ["Le scrivi spesso?", "Sì, le scrivo ogni giorno."],
          ["A chi telefoni?", "Telefono a Marco, gli telefono stasera."]
        ]
      },
      tips: [
        "Segreto: nella domanda il pronome resta prima del verbo: Gli scrivi? non Scrivi gli?",
        "Segreto: alla domanda «A chi...?» rispondi con a + persona oppure con il pronome indiretto: A Marco / Gli.",
        "Segreto: «Perché non...?» è molto comune: Perché non gli rispondi?"
      ],
      mistakes: [
        "Non dire *Scrivi gli? corretto Gli scrivi?",
        "Non dire *Piace ti la pizza? corretto Ti piace la pizza?",
        "Non dire *A chi gli scrivi? ridondante: A chi scrivi? oppure Gli scrivi?"
      ],
      examples: [
        { it: "Ti piace questo posto?", ru: "Тебе нравится это место?" },
        { it: "Gli hai detto la verità?", ru: "Ты сказал ему правду?" },
        { it: "A chi scrivi? Scrivo a mia sorella, le scrivo una lettera.", ru: "Кому ты пишешь? Пишу сестре, пишу ей письмо." },
        { it: "Perché non ci rispondete?", ru: "Почему вы нам не отвечаете?" }
      ],
      dialog: [
        { who: "Paolo", text: "Non so come prenotare l'hotel.", ru: "Не знаю, как забронировать отель." },
        { who: "Sara", text: "Possiamo telefonare: gli telefono io e gli chiedo un preventivo.", ru: "Мы можем позвонить: я позвоню им и спрошу расчёт." },
        { who: "Paolo", text: "Grazie! E a che ora gli telefoni?", ru: "Спасибо! А во сколько ты им позвонишь?" },
        { who: "Sara", text: "Alle sei, così mi rispondono subito.", ru: "В шесть, так они мне сразу ответят." }
      ]
    }
  ],
  exercises: [
    {
      type: "choice",
      question: "Quale frase è corretta?",
      options: [
        "Non gli scrivo mai.",
        "Gli non scrivo mai.",
        "Non scrivo gli mai.",
        "Mai gli scrivo."
      ],
      answer: "Non gli scrivo mai.",
      hint: "non + pronome + verbo.",
      explain: "Non gli scrivo mai."
    },
    {
      type: "gap",
      question: "Completa con la negazione corretta",
      sentence: "___ piace il caffè amaro.",
      options: ["Non mi", "Mi non", "Non lo", "Non me"],
      answer: "Non mi",
      hint: "non precede il pronome.",
      explain: "Non mi piace il caffè amaro."
    },
    {
      type: "table",
      question: "Completa la frase negativa",
      headers: ["Affermativa", "Negativa"],
      rows: [
        ["Gli parlo.", "Non gli parlo."],
        ["Le scrivo.", ""]
      ],
      targetRow: 1,
      targetColumn: 1,
      options: [
        "Non le scrivo.",
        "Le non scrivo.",
        "Non scrivo le.",
        "Non la scrivo."
      ],
      answer: "Non le scrivo.",
      hint: "non + pronome + verbo.",
      explain: "Non le scrivo."
    },
    {
      type: "match",
      question: "Collega domanda e risposta",
      pairs: [
        { left: "Ti piace la musica?", right: "Sì, mi piace molto." },
        { left: "Gli hai scritto?", right: "No, non gli ho scritto." },
        { left: "Le telefoni stasera?", right: "Sì, le telefono dopo." },
        { left: "Ci rispondete?", right: "Sì, vi rispondiamo subito." },
        { left: "A chi scrivi?", right: "Scrivo a mio zio, gli scrivo." }
      ],
      explain: "Nelle domande e nelle risposte il pronome indiretto resta prima del verbo.",
      explainWrong: "Coppia sbagliata. Ricorda: pronome prima del verbo e non prima del pronome."
    },
    {
      type: "error-choice",
      question: "Trova l'errore",
      tokens: [
        { text: "Gli", id: "wrong" },
        { text: "non", id: "1" },
        { text: "dico", id: "2" },
        { text: "la", id: "3" },
        { text: "verità.", id: "4" }
      ],
      answer: "wrong",
      hint: "non va prima del pronome.",
      explain: "Corretto: Non gli dico la verità."
    },
    {
      type: "dialog-choice",
      question: "Scegli la risposta corretta",
      dialog: [
        { who: "Anna", text: "Hai scritto a Luca?" }
      ],
      options: [
        "No, non gli ho scritto.",
        "No, non le ho scritto.",
        "No, gli non ho scritto.",
        "No, non ho gli scritto."
      ],
      answer: "No, non gli ho scritto.",
      hint: "a lui -> gli.",
      explain: "Non gli ho scritto."
    },
    {
      type: "fill",
      question: "Scrivi: Non le telefono",
      answer: "Non le telefono",
      accept: [
        "Non le telefono",
        "non le telefono"
      ],
      placeholder: "Scrivi in italiano",
      hint: "non + pronome + verbo.",
      explain: "Non le telefono."
    },
    {
      type: "build",
      question: "Costruisci: Non gli dico niente",
      words: ["Non", "gli", "dico", "niente"],
      answer: "Non gli dico niente",
      hint: "non + pronome + verbo.",
      explain: "Non gli dico niente."
    },
    {
      type: "choice",
      question: "A chi scrivi? Scegli la risposta corretta.",
      options: [
        "Scrivo a Giulia, le scrivo una lettera.",
        "A chi le scrivo?",
        "Le scrivo a Giulia.",
        "Scrivo lei una lettera."
      ],
      answer: "Scrivo a Giulia, le scrivo una lettera.",
      hint: "a + persona oppure pronome indiretto, non tutti e due insieme.",
      explain: "Scrivo a Giulia, le scrivo una lettera."
    },
    {
      type: "gap",
      question: "Completa con il pronome giusto",
      sentence: "Paolo ti scrive, ma tu non ___ rispondi.",
      options: ["gli", "le", "lo", "ci"],
      answer: "gli",
      hint: "Paolo = a lui -> gli.",
      explain: "Non gli rispondi."
    }
  ]
};
