window.LESSONS = window.LESSONS || {};

window.LESSONS["a2-u4-l3"] = {
  id: "a2-u4-l3",
  title: "Pronomi indiretti con i verbi modali e il passato prossimo",
  level: "A2",
  xp: 40,
  theory: [
    {
      title: "Pronomi indiretti con i verbi modali",
      summary: "Con volere, dovere, potere il pronome indiretto può stare prima del verbo modale oppure attaccato all'infinito. In entrambi i casi il significato non cambia.",
      rule: [
        "gli voglio dire / voglio dirgli",
        "le devo telefonare / devo telefonarle",
        "mi puoi rispondere? / puoi rispondermi?",
        "vi vogliamo dire una cosa / vogliamo dirvi una cosa",
        "Con l'infinito si toglie la -e finale e si attacca il pronome: dire + gli -> dirgli, rispondere + mi -> rispondermi.",
        "Non lasciare il pronome da solo dopo l'infinito: *voglio dire gli -> voglio dirgli."
      ],
      table: {
        headers: ["Forma 1", "Forma 2"],
        rows: [
          ["Gli voglio scrivere.", "Voglio scrivergli."],
          ["Le devo telefonare.", "Devo telefonarle."],
          ["Mi puoi rispondere?", "Puoi rispondermi?"],
          ["Vi vogliamo dire una cosa.", "Vogliamo dirvi una cosa."]
        ]
      },
      tips: [
        "Segreto: le due forme sono entrambe corrette; scegli quella che suona più naturale.",
        "Segreto: con l'infinito in -are, -ere, -ire si toglie sempre la -e finale prima del pronome: scrivere + gli -> scrivergli, dire + le -> dirle.",
        "Segreto: il pronome non si mette tra il modale e l'infinito: *voglio gli scrivere -> Gli voglio scrivere / Voglio scrivergli."
      ],
      mistakes: [
        "Non dire *Voglio dire gli: corretto Voglio dirgli.",
        "Non dire *Devo le telefonare: corretto Le devo telefonare oppure Devo telefonarle.",
        "Non dire *Gli voglio scrivergli: il pronome si usa una volta sola."
      ],
      examples: [
        { it: "Gli voglio scrivere / Voglio scrivergli una lettera.", ru: "Я хочу написать ему письмо (обе формы верны)." },
        { it: "Le devo telefonare stasera.", ru: "Мне нужно позвонить ей сегодня вечером." },
        { it: "Puoi rispondermi prima di cena?", ru: "Можешь ответить мне до ужина?" },
        { it: "Vogliamo dirvi una cosa importante.", ru: "Мы хотим сказать вам важную вещь." }
      ],
      dialog: [
        { who: "Anna", text: "Devi telefonare a Giulia?", ru: "Тебе нужно позвонить Джулии?" },
        { who: "Luca", text: "Sì, le devo telefonare stasera. Anzi, devo telefonarle prima di cena.", ru: "Да, мне нужно позвонить ей сегодня вечером. Точнее, я должен позвонить ей до ужина." },
        { who: "Anna", text: "Allora è meglio se le telefoni prima di cena.", ru: "Тогда лучше позвони ей до ужина." },
        { who: "Luca", text: "Sì, e poi le scrivo anche un messaggio.", ru: "Да, а потом я ещё напишу ей сообщение." }
      ]
    },
    {
      title: "Pronomi indiretti con il passato prossimo",
      summary: "Con il passato prossimo il pronome indiretto va prima dell'ausiliare avere e il participio passato non cambia: resta sempre al maschile singolare.",
      rule: [
        "gli ho detto, le ho scritto, mi ha risposto, ci hanno telefonato",
        "non gli ho dato il libro, non le ho parlato",
        "ti ho mandato un messaggio",
        "Il participio non si accorda con il pronome indiretto: Le ho scritto (non Le ho scritta).",
        "Con gli/le + ho non si elide: gli ho detto, le ho scritto.",
        "L'ausiliare di dire, dare, scrivere, telefonare, rispondere, mandare è avere."
      ],
      table: {
        headers: ["Presente", "Passato prossimo"],
        rows: [
          ["Gli dico la verità.", "Gli ho detto la verità."],
          ["Le scrivo una lettera.", "Le ho scritto una lettera."],
          ["Mi risponde subito.", "Mi ha risposto subito."],
          ["Ci telefonano ogni giorno.", "Ci hanno telefonato ieri."]
        ]
      },
      tips: [
        "Segreto: il participio resta -o con tutti i pronomi indiretti: Gli ho dato, Le ho dato, Ci hanno dato.",
        "Segreto: il pronome sta prima dell'ausiliare avere, mai tra avere e participio: Gli ho detto, non Ho gli detto.",
        "Segreto: se c'è un oggetto diretto (la lettera, il libro), resta dopo il participio: Le ho scritto la lettera."
      ],
      mistakes: [
        "Non dire *Le ho scritta la lettera: il pronome indiretto non accorda il participio -> Le ho scritto la lettera.",
        "Non dire *Ho gli detto: il pronome va prima dell'ausiliare -> Gli ho detto.",
        "Non dire *Gli sono telefonato: telefonare vuole avere -> Gli ho telefonato."
      ],
      examples: [
        { it: "Gli ho parlato ieri e mi ha risposto subito.", ru: "Я поговорил с ним вчера, и он мне сразу ответил." },
        { it: "Le ho scritto un messaggio, ma non mi ha risposto.", ru: "Я написал ей сообщение, но она мне не ответила." },
        { it: "Non ci hanno detto la verità.", ru: "Они не сказали нам правду." },
        { it: "Ti ho mandato i fiori: ti sono piaciuti?", ru: "Я отправил тебе цветы: тебе понравились?" }
      ],
      dialog: [
        { who: "Marco", text: "Hai parlato con Laura?", ru: "Ты говорил с Лаурой?" },
        { who: "Anna", text: "Sì, le ho parlato ieri e mi ha risposto.", ru: "Да, я говорила с ней вчера, и она мне ответила." },
        { who: "Marco", text: "E le hai detto del viaggio?", ru: "А ты сказала ей о поездке?" },
        { who: "Anna", text: "Sì, le ho detto tutto.", ru: "Да, я ей всё сказала." }
      ]
    }
  ],
  exercises: [
    {
      type: "choice",
      question: "Quale frase è corretta?",
      options: [
        "Voglio scrivergli.",
        "Voglio scrivere gli.",
        "Voglio gli scrivere.",
        "Gli scrivere voglio."
      ],
      answer: "Voglio scrivergli.",
      hint: "Con l'infinito il pronome si attacca alla fine.",
      explain: "Voglio scrivergli. Oppure: Gli voglio scrivere."
    },
    {
      type: "gap",
      question: "Completa con il pronome giusto",
      sentence: "Devo telefonare a Giulia. ___ devo telefonare stasera.",
      options: ["Le", "Gli", "La", "Lo"],
      answer: "Le",
      hint: "a lei -> le.",
      explain: "Le devo telefonare stasera."
    },
    {
      type: "table",
      question: "Completa con il passato prossimo",
      headers: ["Presente", "Passato prossimo"],
      rows: [
        ["Gli dico la verità.", "Gli ho detto la verità."],
        ["Le scrivo una lettera.", ""]
      ],
      targetRow: 1,
      targetColumn: 1,
      options: [
        "Le ho scritto una lettera.",
        "Le ho scritta una lettera.",
        "Ho le scritto una lettera.",
        "Le scrivo una lettera."
      ],
      answer: "Le ho scritto una lettera.",
      hint: "Il participio non si accorda con il pronome indiretto.",
      explain: "Le ho scritto una lettera."
    },
    {
      type: "match",
      question: "Collega presente e passato prossimo",
      pairs: [
        { left: "gli dico", right: "gli ho detto" },
        { left: "le scrivo", right: "le ho scritto" },
        { left: "mi risponde", right: "mi ha risposto" },
        { left: "ci telefonano", right: "ci hanno telefonato" },
        { left: "ti mando un messaggio", right: "ti ho mandato un messaggio" }
      ],
      explain: "Il pronome indiretto resta prima dell'ausiliare e il participio resta -o.",
      explainWrong: "Coppia sbagliata. Ricorda: pronome prima dell'ausiliare, participio invariato."
    },
    {
      type: "error-choice",
      question: "Trova l'errore",
      tokens: [
        { text: "Le", id: "0" },
        { text: "ho", id: "1" },
        { text: "scritta", id: "wrong" },
        { text: "la", id: "3" },
        { text: "lettera.", id: "4" }
      ],
      answer: "wrong",
      hint: "Con il pronome indiretto il participio resta -o.",
      explain: "Corretto: Le ho scritto la lettera."
    },
    {
      type: "dialog-choice",
      question: "Scegli la risposta corretta",
      dialog: [
        { who: "Luca", text: "Hai telefonato a Giulia?" }
      ],
      options: [
        "Sì, le ho telefonato ieri.",
        "Sì, gli ho telefonato ieri.",
        "Sì, la ho telefonato ieri.",
        "Sì, ho le telefonato ieri."
      ],
      answer: "Sì, le ho telefonato ieri.",
      hint: "a lei -> le.",
      explain: "Le ho telefonato ieri."
    },
    {
      type: "fill",
      question: "Scrivi: Gli ho parlato ieri",
      answer: "Gli ho parlato ieri",
      accept: [
        "Gli ho parlato ieri",
        "gli ho parlato ieri"
      ],
      placeholder: "Scrivi in italiano",
      hint: "Pronome prima dell'ausiliare.",
      explain: "Gli ho parlato ieri."
    },
    {
      type: "build",
      question: "Costruisci: Voglio dirgli la verità",
      words: ["Voglio", "dirgli", "la", "verità"],
      answer: "Voglio dirgli la verità",
      hint: "Infinito + pronome attaccato.",
      explain: "Voglio dirgli la verità."
    },
    {
      type: "choice",
      question: "Quale pronome indiretto femminile singolare è corretto in «___ ho mandato un messaggio»?",
      options: ["le", "la", "lo", "li"],
      answer: "le",
      hint: "a lei -> le.",
      explain: "Le ho mandato un messaggio."
    },
    {
      type: "error-choice",
      question: "Trova l'errore",
      sentence: "Ho gli dato il libro.",
      options: ["Ho", "gli", "dato", "il", "libro"],
      answer: "gli",
      hint: "Il pronome indiretto va prima dell'ausiliare.",
      explain: "Corretto: Gli ho dato il libro."
    }
  ]
};
