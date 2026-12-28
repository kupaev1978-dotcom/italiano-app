window.LESSONS = window.LESSONS || {};

window.LESSONS["a2-u4-l6"] = {
  id: "a2-u4-l6",
  title: "Checkpoint: pronomi indiretti",
  level: "A2",
  xp: 60,
  theory: [
    {
      title: "Grande test A2-U4",
      summary: "Qui mescoliamo i pronomi indiretti, i verbi con il dativo, i modali, il passato prossimo, la negazione e le domande. L'obiettivo è rispondere a «a chi?» senza ripetere la persona.",
      rule: [
        "mi = a me, ti = a te, gli = a lui / a loro, le = a lei, ci = a noi, vi = a voi.",
        "Il pronome indiretto sta prima del verbo coniugato: Gli parlo. Non le scrivo.",
        "Con i modali: Gli voglio dire / Voglio dirgli; Le devo telefonare / Devo telefonarle.",
        "Con il passato prossimo: Gli ho detto, Le ho scritto, Mi ha risposto; il participio resta -o.",
        "piacere, sembrare, mancare: la cosa è il soggetto: Mi piace il libro / Mi piacciono i libri; Mi manca Roma / Mi mancano i miei amici.",
        "telefonare a, chiedere a, rispondere a, scrivere a -> pronome indiretto; chiamare qualcuno -> pronome diretto."
      ],
      tips: [
        "Prima di scegliere il pronome, chiedi: a chi? (indiretto) oppure chi / che cosa? (diretto).",
        "Con piacere, sembrare e mancare controlla il numero del soggetto: singolare o plurale.",
        "Nella frase negativa: non + pronome + verbo; mai e niente dopo il verbo."
      ],
      examples: [
        { it: "Gli ho scritto ieri e mi ha risposto subito.", ru: "Я написал ему вчера, и он мне сразу ответил." },
        { it: "Le devo telefonare, ma non le dico ancora niente.", ru: "Мне нужно позвонить ей, но я пока ничего ей не скажу." },
        { it: "Mi piacciono i dolci, ma non mi piace il caffè amaro.", ru: "Мне нравятся сладости, но не нравится горький кофе." },
        { it: "Chiami tu il dottore? Sì, lo chiamo io.", ru: "Ты позвонишь врачу? Да, я его наберу." },
        { it: "Telefoni a tua madre? Sì, le telefono ogni sera.", ru: "Ты звонишь маме? Да, я звоню ей каждый вечер." }
      ],
      dialog: [
        { who: "Sara", text: "Hai già scritto a Giulia?", ru: "Ты уже написала Джулии?" },
        { who: "Paolo", text: "Sì, le ho scritto ieri e mi ha risposto subito.", ru: "Да, я написал ей вчера, и она мне сразу ответила." },
        { who: "Sara", text: "Le hai detto del concerto?", ru: "Ты сказал ей о концерте?" },
        { who: "Paolo", text: "Sì, le ho detto tutto. Le piacciono molto i concerti.", ru: "Да, я ей всё сказал. Ей очень нравятся концерты." }
      ],
      note: "Это итоговый checkpoint юнита A2-U4: если что-то не получается, повтори уроки о местоимениях, piacere и глаголах с «a», затем переходи дальше."
    }
  ],
  exercises: [
    {
      type: "gap",
      question: "Completa con il pronome giusto",
      sentence: "Scrivo a Giulia. ___ scrivo una lettera.",
      options: ["Le", "Gli", "La", "Li"],
      answer: "Le",
      hint: "a lei -> le.",
      explain: "Le scrivo una lettera."
    },
    {
      type: "table",
      question: "Completa la tabella dei pronomi indiretti",
      headers: ["Frase", "Pronome"],
      rows: [
        ["Rispondo a Marco.", "gli"],
        ["Rispondo a mia sorella.", ""]
      ],
      targetRow: 1,
      targetColumn: 1,
      options: ["le", "gli", "la", "li"],
      answer: "le",
      hint: "a lei -> le.",
      explain: "Rispondo a mia sorella -> Le rispondo."
    },
    {
      type: "match",
      question: "Collega la persona e il pronome",
      pairs: [
        { left: "a noi", right: "ci (a noi)" },
        { left: "a voi", right: "vi (a voi)" },
        { left: "a lui", right: "gli (a lui)" },
        { left: "a lei", right: "le (a lei)" },
        { left: "a loro", right: "gli (a loro)" }
      ],
      explain: "mi, ti, ci, vi non cambiano per genere; gli è per lui e per loro, le per lei.",
      explainWrong: "Coppia sbagliata. Ricorda: gli = a lui / a loro, le = a lei."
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
        { who: "Anna", text: "Hai telefonato a Giulia?" }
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
      question: "Scrivi: Non gli dico niente",
      answer: "Non gli dico niente",
      accept: [
        "Non gli dico niente",
        "non gli dico niente"
      ],
      placeholder: "Scrivi in italiano",
      hint: "non + pronome + verbo.",
      explain: "Non gli dico niente."
    },
    {
      type: "build",
      question: "Costruisci: Voglio scriverle domani",
      words: ["Voglio", "scriverle", "domani"],
      answer: "Voglio scriverle domani",
      hint: "Infinito + pronome attaccato.",
      explain: "Voglio scriverle domani."
    },
    {
      type: "choice",
      question: "Quale frase è corretta?",
      options: [
        "Le ho scritto una lettera.",
        "Le ho scritta una lettera.",
        "Ho le scritto una lettera.",
        "Le scritto ho una lettera."
      ],
      answer: "Le ho scritto una lettera.",
      hint: "Il participio non si accorda con il pronome indiretto.",
      explain: "Le ho scritto una lettera."
    },
    {
      type: "table",
      question: "Completa con il passato prossimo",
      headers: ["Presente", "Passato prossimo"],
      rows: [
        ["Gli dico tutto.", "Gli ho detto tutto."],
        ["Le scrivo un messaggio.", ""]
      ],
      targetRow: 1,
      targetColumn: 1,
      options: [
        "Le ho scritto un messaggio.",
        "Le ho scritta un messaggio.",
        "Ho le scritto un messaggio.",
        "Le scrivo un messaggio."
      ],
      answer: "Le ho scritto un messaggio.",
      hint: "Pronome prima dell'ausiliare, participio -o.",
      explain: "Le ho scritto un messaggio."
    },
    {
      type: "error-choice",
      question: "Trova l'errore",
      tokens: [
        { text: "Gli", id: "wrong" },
        { text: "non", id: "1" },
        { text: "dico", id: "2" },
        { text: "niente.", id: "3" }
      ],
      answer: "wrong",
      hint: "non va prima del pronome.",
      explain: "Corretto: Non gli dico niente."
    },
    {
      type: "choice",
      question: "Cosa rispondi a «Ti manca l'Italia?»",
      options: [
        "Sì, mi manca molto.",
        "Sì, mi mancano molto.",
        "Sì, li manca molto.",
        "Sì, la manca molto."
      ],
      answer: "Sì, mi manca molto.",
      hint: "l'Italia è singolare.",
      explain: "Mi manca molto."
    },
    {
      type: "gap",
      question: "Completa con il pronome giusto",
      sentence: "Marco ama la montagna. ___ piace anche sciare.",
      options: ["Gli", "Le", "Lo", "Li"],
      answer: "Gli",
      hint: "A Marco -> a lui -> gli.",
      explain: "Gli piace anche sciare."
    },
    {
      type: "dialog-choice",
      question: "Scegli la risposta corretta",
      dialog: [
        { who: "Sara", text: "Hai risposto ai clienti?" }
      ],
      options: [
        "Sì, gli ho risposto subito.",
        "Sì, le ho risposto subito.",
        "Sì, ho gli risposto subito.",
        "Sì, gli risposto ho subito."
      ],
      answer: "Sì, gli ho risposto subito.",
      hint: "ai clienti = a loro -> gli.",
      explain: "Gli ho risposto subito."
    },
    {
      type: "build",
      question: "Costruisci: Mi piacciono i dolci",
      words: ["Mi", "piacciono", "i", "dolci"],
      answer: "Mi piacciono i dolci",
      hint: "i dolci è plurale.",
      explain: "Mi piacciono i dolci."
    },
    {
      type: "choice",
      question: "Quale frase è corretta?",
      options: [
        "Non le scrivo mai.",
        "Non scrivo le mai.",
        "Le non scrivo mai.",
        "Non mai le scrivo."
      ],
      answer: "Non le scrivo mai.",
      hint: "non + pronome + verbo + mai.",
      explain: "Non le scrivo mai."
    },
    {
      type: "error-choice",
      question: "Trova l'errore",
      sentence: "Ho gli dato il libro.",
      options: ["Ho", "gli", "dato", "il", "libro"],
      answer: "gli",
      hint: "Il pronome indiretto va prima dell'ausiliare.",
      explain: "Corretto: Gli ho dato il libro."
    },
    {
      type: "gap",
      question: "Completa con il pronome giusto",
      sentence: "Marco ti scrive da ieri. Perché non ___ rispondi?",
      options: ["gli", "le", "lo", "ci"],
      answer: "gli",
      hint: "Marco = a lui -> gli.",
      explain: "Perché non gli rispondi?"
    }
  ]
};
