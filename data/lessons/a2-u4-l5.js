window.LESSONS = window.LESSONS || {};

window.LESSONS["a2-u4-l5"] = {
  id: "a2-u4-l5",
  title: "Errori tipici: mi piace, gli dico, lo chiamo",
  level: "A2",
  xp: 40,
  theory: [
    {
      title: "Mi piace o mi piacciono? Gli o le?",
      summary: "Il soggetto di piacere è la cosa che piace: singolare -> piace, plurale -> piacciono. Ricorda anche che gli è per lui e per loro, le è solo per lei.",
      rule: [
        "Mi piace il libro. / Mi piacciono i libri.",
        "Gli dico = dico a lui / dico a loro; Le dico = dico a lei.",
        "Lo dico = dico una cosa (oggetto diretto); Gli dico = dico a una persona (indiretto).",
        "Nello standard: A me piace oppure Mi piace; «A me mi piace» è colloquiale.",
        "Chiamare Marco -> Lo chiamo; telefonare a Marco -> Gli telefono."
      ],
      table: {
        headers: ["Errore frequente", "Forma corretta"],
        rows: [
          ["*Mi piace i film.", "Mi piacciono i film."],
          ["*Io piace la pizza.", "Mi piace la pizza."],
          ["*Le dico a lui.", "Gli dico."],
          ["*Chiamo a Marco.", "Chiamo Marco."],
          ["*Telefono Marco.", "Telefono a Marco / Gli telefono."]
        ]
      },
      tips: [
        "Segreto: prima di scegliere piace/piacciono, chiedi: qual è la cosa che piace? Se è plurale, piacciono.",
        "Segreto: lo/la/li/le sono oggetto diretto; mi/ti/gli/le/ci/vi/gli rispondono alla domanda «a chi?» (indiretto).",
        "Segreto: le può essere diretto femminile plurale (Le vedo = vedo loro) o indiretto femminile singolare (Le parlo = parlo a lei): guarda il verbo."
      ],
      mistakes: [
        "Non dire *Mi piace i film: i film è plurale -> Mi piacciono i film.",
        "Non dire *Io piace la pizza: corretto Mi piace la pizza.",
        "Non dire *Le dico a lui: a lui -> Gli dico."
      ],
      examples: [
        { it: "Mi piacciono i film italiani, ma non mi piace l'horror.", ru: "Мне нравятся итальянские фильмы, но не нравится хоррор." },
        { it: "Gli dico la verità, a lei non dico bugie.", ru: "Я скажу ему правду, а ей не буду лгать." },
        { it: "Mi piace questa città, ma non mi piacciono i prezzi.", ru: "Мне нравится этот город, но мне не нравятся цены." },
        { it: "Lo dico a tutti: questo corso mi piace molto.", ru: "Я всем говорю: этот курс мне очень нравится." }
      ],
      dialog: [
        { who: "Marco", text: "Ti piace questa pizza?", ru: "Тебе нравится эта пицца?" },
        { who: "Anna", text: "Sì, mi piace molto! Mi piacciono anche gli spaghetti.", ru: "Да, очень нравится! Мне нравятся и спагетти." },
        { who: "Marco", text: "Allora ordino per tutti. Gli dico di portare anche gli spaghetti.", ru: "Тогда я закажу для всех. Скажу официанту принести ещё и спагетти." },
        { who: "Anna", text: "Perfetto, grazie!", ru: "Отлично, спасибо!" }
      ]
    },
    {
      title: "Chiamare, telefonare e non ripetere la persona",
      summary: "Attenzione a non ripetere la persona con il pronome indiretto e a distinguere i verbi: chiamare vuole l'oggetto diretto, telefonare vuole la preposizione a.",
      rule: [
        "Non dire *Gli dico a Marco: o Gli dico o Dico a Marco.",
        "chiamare qualcuno -> Lo chiamo / La chiamo (diretto).",
        "telefonare a qualcuno -> Gli telefono / Le telefono (indiretto).",
        "scrivere a qualcuno -> Gli scrivo / Le scrivo.",
        "«A me mi piace» è colloquiale: nello standard A me piace / Mi piace."
      ],
      table: {
        headers: ["Frase sbagliata", "Frase corretta"],
        rows: [
          ["*Lo telefono.", "Gli telefono."],
          ["*Gli chiamo.", "Lo chiamo."],
          ["*Gli dico a Marco.", "Gli dico."],
          ["*A me mi piace.", "A me piace / Mi piace."],
          ["*Mi piace i libri.", "Mi piacciono i libri."]
        ]
      },
      tips: [
        "Segreto: per scegliere il pronome, guarda la struttura del verbo: chiamare + oggetto diretto, telefonare a + persona.",
        "Segreto: non mettere due volte la persona: se usi gli/le, non aggiungere a Marco/a Maria.",
        "Segreto: con piacere e con i verbi seguiti da a, la persona è sempre indiretta."
      ],
      mistakes: [
        "Non dire *Gli chiamo ogni sera: corretto Lo chiamo ogni sera oppure Gli telefono ogni sera.",
        "Non dire *Lo telefono: telefonare vuole il pronome indiretto, Gli telefono.",
        "Non dire *A me mi piace: nello standard A me piace o Mi piace."
      ],
      examples: [
        { it: "Chiamo il dottore. Lo chiamo subito.", ru: "Я позвоню врачу. Я наберу его сейчас же." },
        { it: "Telefono al dottore. Gli telefono subito.", ru: "Я звоню врачу. Я позвоню ему сейчас же." },
        { it: "A me piace la cucina italiana, ma mi piacciono anche i piatti russi.", ru: "Мне нравится итальянская кухня, но мне нравятся и русские блюда." },
        { it: "Non dico a Marco che parto: gli dico solo che vado in Italia.", ru: "Я не говорю Марко, что уезжаю: скажу ему только, что еду в Италию." }
      ],
      dialog: [
        { who: "Anna", text: "Hai chiamato il ristorante?", ru: "Ты позвонила в ресторан?" },
        { who: "Luca", text: "Sì, l'ho chiamato e gli ho chiesto un tavolo per due.", ru: "Да, я позвонил туда и попросил столик на двоих." },
        { who: "Anna", text: "Perfetto! E a che ora ti rispondono?", ru: "Отлично! А во сколько они тебе ответят?" },
        { who: "Luca", text: "Mi hanno detto alle otto, ma ti mandano un messaggio.", ru: "Мне сказали в восемь, но они пришлют тебе сообщение." }
      ]
    }
  ],
  exercises: [
    {
      type: "choice",
      question: "Quale frase è corretta?",
      options: [
        "Mi piacciono i libri.",
        "Mi piace i libri.",
        "Io piace i libri.",
        "Mi piacere i libri."
      ],
      answer: "Mi piacciono i libri.",
      hint: "i libri è plurale.",
      explain: "La cosa che piace è il soggetto: i libri -> piacciono."
    },
    {
      type: "gap",
      question: "Completa con il pronome giusto",
      sentence: "Telefono a Marco: ___ telefono stasera.",
      options: ["gli", "lo", "la", "ci"],
      answer: "gli",
      hint: "a lui -> gli.",
      explain: "Gli telefono stasera."
    },
    {
      type: "table",
      question: "Correggi la frase",
      headers: ["Frase sbagliata", "Frase corretta"],
      rows: [
        ["*Mi piace i dolci.", "Mi piacciono i dolci."],
        ["*Gli chiamo ogni sera.", ""]
      ],
      targetRow: 1,
      targetColumn: 1,
      options: [
        "Lo chiamo ogni sera.",
        "Gli chiamo ogni sera.",
        "La chiamo ogni sera.",
        "Le chiamo ogni sera."
      ],
      answer: "Lo chiamo ogni sera.",
      hint: "chiamare vuole il pronome diretto.",
      explain: "Lo chiamo ogni sera."
    },
    {
      type: "match",
      question: "Collega la frase e la forma corretta",
      pairs: [
        { left: "Mi ___ il caffè.", right: "piace" },
        { left: "Mi ___ i libri.", right: "piacciono" },
        { left: "Chiamo Marco.", right: "Lo chiamo." },
        { left: "Telefono a Giulia.", right: "Le telefono." },
        { left: "Dico a Paolo.", right: "Gli dico." }
      ],
      explain: "piace/piacciono dipendono dal soggetto; chiamare vuole il pronome diretto, telefonare e dire vogliono l'indiretto.",
      explainWrong: "Coppia sbagliata. Controlla il soggetto di piacere e la struttura del verbo."
    },
    {
      type: "error-choice",
      question: "Trova l'errore",
      tokens: [
        { text: "A", id: "0" },
        { text: "me", id: "1" },
        { text: "mi", id: "wrong" },
        { text: "piace", id: "3" },
        { text: "la", id: "4" },
        { text: "pizza.", id: "5" }
      ],
      answer: "wrong",
      hint: "Nello standard non si ripete il pronome.",
      explain: "Corretto: A me piace la pizza. Oppure: Mi piace la pizza."
    },
    {
      type: "dialog-choice",
      question: "Scegli la risposta corretta",
      dialog: [
        { who: "Anna", text: "Ti piacciono i dolci?" }
      ],
      options: [
        "Sì, mi piacciono molto.",
        "Sì, mi piace molto.",
        "Sì, ti piacciono molto.",
        "Sì, li piace molto."
      ],
      answer: "Sì, mi piacciono molto.",
      hint: "i dolci è plurale.",
      explain: "Mi piacciono molto."
    },
    {
      type: "fill",
      question: "Scrivi: Gli dico la verità",
      answer: "Gli dico la verità",
      accept: [
        "Gli dico la verità",
        "gli dico la verità"
      ],
      placeholder: "Scrivi in italiano",
      hint: "a lui -> gli.",
      explain: "Gli dico la verità."
    },
    {
      type: "build",
      question: "Costruisci: Lo chiamo ogni sera",
      words: ["Lo", "chiamo", "ogni", "sera"],
      answer: "Lo chiamo ogni sera",
      hint: "chiamare + pronome diretto.",
      explain: "Lo chiamo ogni sera."
    },
    {
      type: "error-choice",
      question: "Trova l'errore",
      sentence: "Lo telefono ogni giorno.",
      options: ["Lo", "telefono", "ogni", "giorno"],
      answer: "Lo",
      hint: "telefonare a qualcuno -> pronome indiretto.",
      explain: "Corretto: Gli telefono ogni giorno."
    },
    {
      type: "choice",
      question: "Quale coppia è corretta?",
      options: [
        "Chiamo Marco -> Lo chiamo.",
        "Chiamo Marco -> Gli chiamo.",
        "Telefono a Marco -> Lo telefono.",
        "Telefono a Marco -> Le telefono."
      ],
      answer: "Chiamo Marco -> Lo chiamo.",
      hint: "chiamare + oggetto diretto; telefonare a + indiretto.",
      explain: "Chiamo Marco -> Lo chiamo. Telefono a Marco -> Gli telefono."
    }
  ]
};
