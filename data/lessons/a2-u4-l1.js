window.LESSONS = window.LESSONS || {};

window.LESSONS["a2-u4-l1"] = {
  id: "a2-u4-l1",
  title: "Pronomi indiretti: mi, ti, gli, le, ci, vi, gli",
  level: "A2",
  xp: 40,
  theory: [
    {
      title: "Che cosa sono i pronomi indiretti",
      summary: "I pronomi indiretti sostituiscono la persona a cui si parla, si scrive o si dà qualcosa. Rispondono alla domanda «a chi?» e vanno prima del verbo coniugato.",
      rule: [
        "mi = a me: Mi parla.",
        "ti = a te: Ti scrivo.",
        "gli = a lui: Gli dico ciao.",
        "le = a lei: Le telefono.",
        "ci = a noi: Ci aiutano.",
        "vi = a voi: Vi rispondo.",
        "gli = a loro (anche femminile plurale): Gli scrivono."
      ],
      table: {
        headers: ["Persona", "Pronome", "Esempio"],
        rows: [
          ["a me", "mi", "Mi parla."],
          ["a te", "ti", "Ti scrivo."],
          ["a lui", "gli", "Gli dico ciao."],
          ["a lei", "le", "Le telefono."],
          ["a noi", "ci", "Ci aiutano."],
          ["a voi", "vi", "Vi rispondo."],
          ["a loro", "gli", "Gli scrivono."]
        ]
      },
      tips: [
        "Segreto: gli = a lui e anche a loro; le = solo a lei.",
        "Segreto: il pronome indiretto sta prima del verbo coniugato: Gli parlo, non parlo gli.",
        "Segreto: mi, ti, ci, vi sono uguali per maschile e femminile."
      ],
      mistakes: [
        "Non usare lo per a lui: Lo vedo è oggetto diretto, Gli parlo è indiretto.",
        "Non dire *Gli telefono a Maria: se c'è il nome non serve il pronome; senza nome si dice Le telefono.",
        "Non usare le per a loro: ai miei amici dico -> Gli dico, non Le dico."
      ],
      examples: [
        { it: "Scrivo a Marco. Gli scrivo una lettera.", ru: "Я пишу Марко. Я пишу ему письмо." },
        { it: "Telefono a Giulia. Le telefono stasera.", ru: "Я звоню Джулии. Я позвоню ей сегодня вечером." },
        { it: "Il professore spiega la regola a noi. Ci spiega la regola.", ru: "Преподаватель объясняет нам правило. Он объясняет нам правило." },
        { it: "I miei amici abitano a Roma. Gli scrivo spesso.", ru: "Мои друзья живут в Риме. Я часто им пишу." }
      ],
      dialog: [
        { who: "Luca", text: "Hai scritto a Marta?", ru: "Ты написал Марте?" },
        { who: "Anna", text: "Sì, le ho scritto ieri.", ru: "Да, я написал ей вчера." },
        { who: "Luca", text: "E a Paolo e Giacomo?", ru: "А Паоло и Джакомо?" },
        { who: "Anna", text: "Gli scrivo dopo.", ru: "Я напишу им позже." }
      ]
    },
    {
      title: "Dare, dire, scrivere: a chi?",
      summary: "Molti verbi richiedono la preposizione «a» davanti alla persona e usano i pronomi indiretti: dare, dire, scrivere, telefonare, mandare, regalare, rispondere.",
      rule: [
        "dire a qualcuno -> Gli dico la verità. / Le dico la verità.",
        "dare qualcosa a qualcuno -> Gli do il libro. / Le do il libro.",
        "scrivere a qualcuno -> Ti scrivo domani.",
        "telefonare a qualcuno -> Gli telefono ogni sera.",
        "rispondere a qualcuno -> Vi rispondo subito.",
        "Ordine normale: pronome indiretto + verbo coniugato + oggetto diretto: Gli do il libro."
      ],
      table: {
        headers: ["Frase con a + persona", "Con pronome"],
        rows: [
          ["Do il libro a Marco.", "Gli do il libro."],
          ["Scrivo a mia madre.", "Le scrivo."],
          ["Telefoniamo a voi.", "Vi telefoniamo."],
          ["Rispondo ai clienti.", "Gli rispondo."]
        ]
      },
      tips: [
        "Segreto: se togli il nome della persona, il pronome indiretto diventa obbligatorio: Do il libro a Marco -> Gli do il libro.",
        "Segreto: l'oggetto diretto (il libro, la verità, una lettera) resta dopo il verbo."
      ],
      mistakes: [
        "Non mettere il pronome dopo il verbo: *Do a Marco il libro gli -> Gli do il libro.",
        "Non dire *Le scrivo a Maria: o Le scrivo oppure Scrivo a Maria.",
        "Non usare l'oggetto diretto con questi verbi: *Lo telefono -> Gli telefono."
      ],
      examples: [
        { it: "Gli do il libro di italiano.", ru: "Я даю ему учебник итальянского." },
        { it: "Le scrivo un messaggio prima di cena.", ru: "Я напишу ей сообщение до ужина." },
        { it: "Vi mandiamo una foto della città.", ru: "Мы отправим вам фотографию города." },
        { it: "Gli rispondo domani mattina.", ru: "Я отвечу ему завтра утром." }
      ],
      dialog: [
        { who: "Marco", text: "Dai il regalo a Giulia?", ru: "Ты даришь подарок Джулии?" },
        { who: "Anna", text: "Sì, le do il regalo stasera.", ru: "Да, я подарю ей подарок сегодня вечером." }
      ]
    }
  ],
  exercises: [
    {
      type: "choice",
      question: "Quale pronome sostituisce «a Marco»?",
      options: ["gli", "le", "lo", "mi"],
      answer: "gli",
      hint: "a lui -> gli.",
      explain: "A Marco -> Gli parlo."
    },
    {
      type: "gap",
      question: "Completa con il pronome giusto",
      sentence: "Telefono a Giulia. ___ telefono stasera.",
      options: ["Le", "Gli", "La", "Li"],
      answer: "Le",
      hint: "a lei -> le.",
      explain: "Le telefono stasera."
    },
    {
      type: "table",
      question: "Completa la tabella dei pronomi indiretti",
      headers: ["A chi?", "Pronome"],
      rows: [
        ["a noi", "ci"],
        ["a loro", ""]
      ],
      targetRow: 1,
      targetColumn: 1,
      options: ["gli", "le", "ci", "vi"],
      answer: "gli",
      hint: "a loro -> gli.",
      explain: "A loro -> gli."
    },
    {
      type: "match",
      question: "Collega la persona e il pronome",
      pairs: [
        { left: "a me", right: "mi (a me)" },
        { left: "a te", right: "ti (a te)" },
        { left: "a lui", right: "gli (a lui)" },
        { left: "a lei", right: "le (a lei)" },
        { left: "a noi", right: "ci (a noi)" },
        { left: "a voi", right: "vi (a voi)" }
      ],
      explain: "mi, ti, ci, vi non cambiano per genere; gli è per lui e per loro, le per lei.",
      explainWrong: "Coppia sbagliata. Ricorda: gli = a lui / a loro, le = a lei."
    },
    {
      type: "error-choice",
      question: "Trova l'errore",
      tokens: [
        { text: "Dico", id: "0" },
        { text: "gli", id: "wrong" },
        { text: "la", id: "2" },
        { text: "verità.", id: "3" }
      ],
      answer: "wrong",
      hint: "Il pronome indiretto va prima del verbo.",
      explain: "Corretto: Gli dico la verità."
    },
    {
      type: "dialog-choice",
      question: "Scegli la risposta corretta",
      dialog: [
        { who: "Anna", text: "Hai risposto a Luca?" }
      ],
      options: [
        "Sì, gli ho risposto.",
        "Sì, le ho risposto.",
        "Sì, lo ho risposto.",
        "Sì, risposto gli ho."
      ],
      answer: "Sì, gli ho risposto.",
      hint: "a lui -> gli.",
      explain: "Gli ho risposto."
    },
    {
      type: "fill",
      question: "Scrivi: Gli do il libro",
      answer: "Gli do il libro",
      accept: [
        "Gli do il libro",
        "gli do il libro"
      ],
      placeholder: "Scrivi in italiano",
      hint: "Pronome indiretto prima del verbo.",
      explain: "Gli do il libro."
    },
    {
      type: "build",
      question: "Costruisci: Gli scrivo domani",
      words: ["Gli", "scrivo", "domani"],
      answer: "Gli scrivo domani",
      hint: "Pronome + verbo + avverbio.",
      explain: "Gli scrivo domani."
    },
    {
      type: "choice",
      question: "Quale frase è corretta?",
      options: [
        "Le telefono ogni giorno.",
        "La telefono ogni giorno.",
        "Lei telefono ogni giorno.",
        "Telefono le ogni giorno."
      ],
      answer: "Le telefono ogni giorno.",
      hint: "a lei -> le, prima del verbo.",
      explain: "Le telefono ogni giorno."
    },
    {
      type: "table",
      question: "Completa la frase con il pronome",
      headers: ["Frase", "Pronome"],
      rows: [
        ["Rispondo a Maria.", "le"],
        ["Rispondo a Marco.", ""]
      ],
      targetRow: 1,
      targetColumn: 1,
      options: ["gli", "le", "lo", "ci"],
      answer: "gli",
      hint: "Marco è maschile: a lui -> gli.",
      explain: "Gli rispondo."
    }
  ]
};
