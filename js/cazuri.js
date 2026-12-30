/*
  CAZURILE JOCULUI „GARDA”. Pacienți fictivi.

  Conținutul medical este validat de autor, în afară de ultimele 3 cazuri, care se externează. O valoare nouă,
  propusă de Claude, primește un comentariu DE_VALIDAT, pe care îl șterge doar autorul.

  Cum editezi un caz:
  - timpii sunt în minute; probabilitățile sunt între 0 și 1 (0.10 = 10%);
  - varsta: [minim, maxim]. Numele se trage la sorți din reguli.js, deci textele
    trebuie să se potrivească și la femei, și la bărbați;
  - stadii[].semne: valorile din mijloc; la fiecare pacient diferă puțin, după variatieSemne din reguli.js;
  - motiv: un text sau o listă de variante, dintre care se trage una la sorți;
  - gravitate: 1–3, cât cântărește cazul la scor;
  - stadii: exact trei, în ordinea stabil, agravat, critic. „sansaAgravare” este
    șansa ca pacientul NETRATAT să treacă la stadiul următor, în 30 min
    (din „critic” trece la deces). Riscul se cumulează: pentru un risc R în 4 ore,
    scrii 1 − (1 − R)^(1/8). De exemplu, 15% în 4 ore înseamnă 0.020;
  - internare: cu cât se înmulțește șansa de agravare dacă e doar internat
    (0.5 = riscul scade la jumătate);
  - operatie.tip: "mica" (o poate face și echipa parțială) sau "mare";
  - operatie.postoperator: "pat" sau "ati". Operat în stadiul critic, pacientul merge oricum la ATI;

  - prezumtiv: diagnosticele din reguli.js care se potrivesc cazului. „corect” este cel
    precis; „acceptabil” sunt cele generice sau apropiate, care duc la aceeași indicație;

  Opționale:
  - sosire: [cel mai devreme, cel mai târziu], în minute de la ora 08:00, dacă boala vine doar la anumite ore.
    Altfel, ora se trage din „sosiri”, în reguli.js;
  - operatie.agravat, operatie.critic, operatie.dupaDren: ce se schimbă la operația pacientului agravat, critic, respectiv
    după pleurostomă (nume, tip, durata, loc, riscuri etc.);
  - operatie.pleurostoma: true dacă operația este chiar pleurostoma, făcută în sală;
  - riscComplicatiiStadiu, riscDecesStadiu: cu cât cresc riscurile la operație pe stadii (trei valori), în locul celor din reguli.js;
  - stabilizare.factor: cu cât înmulțește echilibrarea șansa de agravare, în locul valorii din reguli.js.
    O valoare sau trei, pe stadii. 1 = nu ajută, peste 1 = face rău; în ambele cazuri nu scade nici riscul operator.
    Dacă lipsește sângele cerut, nu ajută deloc;
  - raspunsConsult: răspunsul unei specialități la acest caz. Apare doar dacă diagnosticul prezumtiv este cel corect; la
    specialitățile din raspunsFaraImagine (reguli.js), după o ecografie sau un CT care lămurește cazul;
  - prezumtiv.suficient: diagnostice la fel de bune ca cel corect, fără puncte scăzute;
  - consultUtil: consulturi justificate. Nu preiau pacientul și nu se numără printre cele nenecesare. Nu țin loc de
    imagistică: operația doar după ele are riscul unei imagini neconcludente;
  - tratament: "conservator" (tratamentul corect este internarea), "pleurostoma"
    (pleurostomă, apoi internare), "consult" (nu ține de chirurgia generală:
    îl preia altă specialitate) sau "externare" (cât e stabil, pleacă acasă din UPU; după agravare,
    se internează sau se operează, după scor.operat). Dacă lipsește, cazul se operează;
  - consult: la tratament "consult", specialitățile care preiau pacientul: "interne",
    "cardiologie", "infectioase", "vasculara" (lista e în reguli.js);
  - pleurostomie: pentru cazurile care au nevoie de dren. „rezultat” este ce se
    evacuează, un text sau trei, după stadiul în care se montează drenul; „factorRisc” înmulțește șansa de agravare după montare;
    „riscComplicatii” și „riscDeces” (opționale, trei valori, pe stadii): riscurile pleurostomei făcute în UPU;
    „amelioreaza: true” înseamnă că drenul readuce pacientul cu un stadiu. Amândouă pot avea trei valori, pe stadii. Fiecare
    stadiu are atunci și „dupaDren” (semne și examen), iar ecografia și CT-ul au variante
    cu dupaDren: true;
  - evidentClinic: true dacă examenul clinic ajunge pentru indicația de operație;
  - scor: valori proprii acestui caz, în locul celor din reguli.js. O valoare sau trei, pe stadii.
    „internatPeSectie”: punctele pentru internarea pe secție, dacă diferă de cele de la ATI;
  - sectieDacaLipsesteATI: true dacă internarea pe secție primește punctele de la ATI când la ATI nu era niciun loc;
  - ctHotaraste: true dacă tratamentul depinde de CT, chiar după o ecografie sau o radiografie clară.
    Așteptarea creatininei pentru CT nu este atunci socotită timp pierdut;
  - forme: două sau mai multe forme ale aceleiași boli. La sosire se trage una la sorți, după „sansa”, și
    rămâne aceeași toată garda. Fiecare are id, sansa, diagnostic și lectie, plus ce diferă de caz:
    · sansaAgravare: un număr, pentru pacientul stabil, sau trei, pe stadii;
    · analize: le înlocuiește pe cele cu același nume; ecografie și ct: variante în plus față de ale cazului;
    · riscDecesStadiu: trei valori (stabil, agravat, critic), cu cât crește riscul de deces la operație,
      în locul celor din reguli.js. Se poate pune și direct la un caz;
    · tratament, internare, stabilizare, scor: le înlocuiesc pe ale cazului.

  Investigațiile dau rezultate, nu diagnosticul:
  - ecografie și ct: investigații separate, fiecare cu variantele ei de rezultat.
    Duratele aparatelor sunt în reguli.js. Textele aceluiași caz nu trebuie să se
    contrazică între ele (de exemplu, dimensiunile);
  - analize: doar cele care diferă de valorile generale din reguli.js (panouri).
    Trei intervale [minim, maxim]: stabil, agravat, critic;
  - radiografii (opțional): torace, abdomen, membre, cu variante ca la ecografie și CT.
    Ce lipsește de aici iese normal;
  - radiografiiLegate: true dacă toracele, abdomenul și primul CT se trag cu același zar, ca să nu se contrazică.
    Primele variante trebuie să fie cele cu semnul căutat, mai rare la investigația care îl arată mai greu;
  - variantele: „stadii” spune în ce stadii poate apărea
    (0 stabil, 1 agravat, 2 critic), iar „sansa” cât de des, față de celelalte;
  - concludent: false înseamnă că rezultatul nu lămurește cazul. Jocul nu îi spune
    asta jucătorului; operația după un astfel de rezultat are risc puțin mai mare.

  După modificări rulează:  npm test
*/
const CAZURI = [
  {
    id: "apendicita",
    varsta: [16, 45],
    gravitate: 1,
    motiv: [
      "Durere în fosa iliacă dreaptă de 18 ore, greață, o vărsătură.",
      "Durere pornită din jurul ombilicului acum o zi, coborâtă în dreapta jos. Fără poftă de mâncare."
    ],
    stadii: [
      {
        semne: { TA: "125/75", AV: 92, temp: 37.8, SpO2: 99 },
        examen: "Durere și apărare localizate în fosa iliacă dreaptă. Restul abdomenului este suplu.",
        sansaAgravare: 0.007             // 5,5% în 4 ore (review, aprobat de autor)
      },
      {
        semne: { TA: "115/70", AV: 108, temp: 38.6, SpO2: 98 },
        examen: "Durerea s-a extins în etajul abdominal inferior. Apărare netă, stare generală alterată.",
        sansaAgravare: 0.030
      },
      {
        semne: { TA: "90/50", AV: 128, temp: 39.4, SpO2: 94 },
        examen: "Contractură generalizată, extremități reci, confuzie ușoară.",
        sansaAgravare: 0.051
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[8800, 15500], [13000, 19500], [16000, 25000]] },
        { nume: "CRP", valori: [[8, 70], [70, 180], [160, 320]] },
        { nume: "Bilirubină totală", valori: [[0.4, 1.3], [0.5, 1.8], [0.8, 2.6]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.5, concludent: true, text: "Apendice de 11 mm, necompresibil, cu grăsime hiperecogenă în jur." },
        { stadii: [0], sansa: 0.2, concludent: true, text: "Apendice vizibil parțial, necompresibil, cu o lamă fină de lichid alături." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Apendicele nu se vizualizează din cauza gazelor. Fără lichid liber." },
        { stadii: [1], sansa: 0.5, concludent: true, text: "Colecție de 3 cm în fosa iliacă dreaptă." },
        { stadii: [1], sansa: 0.5, concludent: false, text: "Anse destinse și puțin lichid în pelvis. Apendicele nu se vizualizează." },
        { stadii: [2], sansa: 1, concludent: true, text: "Lichid ecogen în toate cadranele, anse fără peristaltică." }
      ],
      ct: [
        { stadii: [0], sansa: 0.9, concludent: true, text: "Apendice de 11 mm, cu perete care captează contrastul și grăsime infiltrată în jur. Fără colecție." },
        { stadii: [0], sansa: 0.1, concludent: false, text: "Apendicele nu se poate separa de ansele din jur. Grăsime ușor infiltrată în fosa iliacă dreaptă." },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecție de 3 cm în fosa iliacă dreaptă, cu apendicolit." },
        { stadii: [2], sansa: 1, concludent: true, text: "Lichid liber în tot abdomenul, apendicolit și bule de gaz în fosa iliacă dreaptă." }
      ]
    },
    radiografii: {
      abdomen: [                         // review, aprobat de autor
        { stadii: [2], sansa: 1, concludent: false, text: "Anse destinse, câteva niveluri hidroaerice. Fără gaz liber." }
      ]
    },
    diagnostic: "Apendicită acută",
    prezumtiv: { corect: "apendicita", acceptabil: ["abdomen-acut", "peritonita"] },
    // Decizia autorului, după review: examenul clinic nu ajunge; consultul ginecologic e justificat, dar nu ține loc de ecografie.
    consultUtil: ["ginecologie"],
    stabilizare: { sange: 0 },
    internare: { pat: 0.6, ati: 0.5 },
    operatie: {
      nume: "Apendicectomie",
      tip: "mica",                       // decizia autorului, și la peritonita generalizată
      durata: 60,
      sange: 0,
      riscComplicatii: 0.05,
      riscDeces: 0.001,
      postoperator: "pat"
    },
    lectie: "Suportă o așteptare supravegheată, dar nu una nelimitată. O poate opera echipa parțială. O ecografie neconcludentă nu o exclude. La femeia de vârstă fertilă, gândește-te și la torsiune, chist rupt, infecție pelvină sau sarcină ectopică."
  },

  {
    id: "ulcer-perforat",
    varsta: [38, 74],
    gravitate: 2,
    motiv: [
      "Durere epigastrică violentă, instalată brusc acum 4 ore. Ia antiinflamatoare pentru spate.",
      "Durere epigastrică violentă, instalată brusc acum 5 ore, cu o vărsătură. Fără boli cunoscute."
    ],
    stadii: [
      {
        semne: { TA: "130/80", AV: 104, temp: 37.4, SpO2: 97 },
        examen: "Contractură în etajul abdominal superior. Evită orice mișcare, respiră superficial.",
        sansaAgravare: 0.10
      },
      {
        semne: { TA: "105/60", AV: 122, temp: 38.5, SpO2: 95 },
        examen: "Contractură generalizată, abdomen fără zgomote intestinale, mucoase uscate.",
        sansaAgravare: 0.13
      },
      {
        semne: { TA: "80/45", AV: 136, temp: 39.1, SpO2: 91 },
        examen: "Abdomen de lemn, extremități marmorate, somnolență, oligurie.",
        sansaAgravare: 0.18
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[10500, 16000], [14000, 21000], [17000, 27000]] },
        { nume: "Hemoglobină", valori: [[12, 16], [12, 16.5], [11, 16]] },
        { nume: "Lipază", valori: [[30, 220], [60, 280], [80, 350]] },
        { nume: "Lactat", valori: [[1.2, 2.8], [2.6, 4.5], [4.5, 9]] },
        { nume: "Amilază", valori: [[40, 220], [60, 300], [80, 380]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.3, concludent: true, text: "Gaz liber în fața ficatului și puțin lichid perihepatic." },
        { stadii: [0], sansa: 0.7, concludent: false, text: "Puțin lichid subhepatic. Restul examinării este limitat de gaze." },
        { stadii: [1, 2], sansa: 0.5, concludent: true, text: "Gaz liber în fața ficatului și lichid liber în tot abdomenul." },
        { stadii: [1, 2], sansa: 0.5, concludent: false, text: "Lichid liber în tot abdomenul, fără o cauză vizibilă." }
      ],
      ct: [
        { stadii: [0], sansa: 0.73, concludent: true, text: "Pneumoperitoneu și lichid perihepatic." },
        { stadii: [0], sansa: 0.22, concludent: true, text: "Câteva bule de gaz lângă duoden, perete duodenal îngroșat, puțin lichid subhepatic." },
        { stadii: [0], sansa: 0.05, concludent: false, text: "Perete duodenal îngroșat și puțin lichid în epigastru. Nu se vede gaz liber." },
        { stadii: [1, 2], sansa: 0.75, concludent: true, text: "Pneumoperitoneu important și lichid liber în tot abdomenul." },
        { stadii: [1, 2], sansa: 0.25, concludent: true, text: "Lichid liber în tot abdomenul, bule fine de gaz sub diafragm." }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0], sansa: 0.6, concludent: true, text: "Gaz sub diafragmul drept." },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Nu se vede gaz liber." },
        { stadii: [1, 2], sansa: 0.85, concludent: true, text: "Gaz sub diafragmul drept." },
        { stadii: [1, 2], sansa: 0.15, concludent: false, text: "Nu se vede gaz liber. Anse destinse." }
      ],
      abdomen: [
        { stadii: [0], sansa: 0.4, concludent: true, text: "Gaz liber sub diafragm." },
        { stadii: [0], sansa: 0.6, concludent: false, text: "Nu se vede gaz liber." },
        { stadii: [1, 2], sansa: 0.65, concludent: true, text: "Gaz liber sub diafragm." },
        { stadii: [1, 2], sansa: 0.35, concludent: false, text: "Nu se vede gaz liber. Anse destinse." }
      ]
    },
    radiografiiLegate: true,             // gazul văzut pe abdomen se vede și pe torace
    diagnostic: "Ulcer duodenal perforat",
    prezumtiv: { corect: "ulcer-perforat", acceptabil: ["abdomen-acut", "peritonita"] },
    stabilizare: { sange: 0, factor: 0.7 },  // factor: aprobat de autor; lichidele nu închid perforația
    internare: { pat: 0.9, ati: 0.75 },
    operatie: {
      nume: "Sutură de ulcer perforat și lavaj",
      tip: "mare",
      durata: 90,                        // decizia autorului
      sange: 0,                          // decizia autorului
      riscComplicatii: 0.15,
      riscDeces: 0.05,                   // decizia autorului
      postoperator: "pat",
      agravat: { postoperator: "ati" }   // review 2, aprobat de autor
    },
    lectie: "Fiecare oră până la operație contează. Lipsa gazului liber la CT nu exclude perforația. Este o operație pentru echipa completă."
  },

  {
    id: "splina",
    varsta: [19, 60],
    gravitate: 3,
    motiv: [
      "Cădere de pe schelă, de la aproximativ 3 metri, acum o oră. Durere în hipocondrul stâng.",
      "Accident cu trotineta acum 3 ore, lovitură în partea stângă. Durere și amețeală la ridicare."
    ],
    stadii: [
      {
        semne: { TA: "115/70", AV: 100, temp: 36.6, SpO2: 97 },
        examen: "Echimoză pe flancul stâng, durere la palpare în hipocondrul stâng și în umărul stâng. Paloare.",
        sansaAgravare: 0.0875            // înlocuită de fiecare formă, mai jos
      },
      {
        semne: { TA: "90/55", AV: 130, temp: 36.1, SpO2: 95 },
        examen: "Abdomen destins și dureros difuz. Transpirații, anxietate, recolorare capilară lentă.",
        sansaAgravare: 0.147             // înlocuită de fiecare formă
      },
      {
        semne: { TA: "65/40", AV: 148, temp: 35.4, SpO2: 90 },
        examen: "Șoc: obnubilare, puls periferic abia perceptibil, abdomen în tensiune.",
        sansaAgravare: 0.218             // înlocuită de fiecare formă
      }
    ],
    investigatie: {
      analize: [
        { nume: "Hemoglobină", valori: [[10.5, 14], [9, 12.5], [7.5, 11]] },
        { nume: "Lactat", valori: [[1.6, 3.2], [3, 5.5], [5.5, 11]] },
        { nume: "Uree", valori: [[18, 45], [20, 50], [25, 60]] },
        { nume: "Creatinină", valori: [[0.7, 1.2], [0.8, 1.4], [1, 1.8]] },
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] }
      ],
      ecografie: [                       // ruptura se vede la peste 75% dintre pacienții stabili (decizia autorului)
        { stadii: [0], sansa: 0.8, concludent: true, text: "eFAST: splină neomogenă, cu contur neregulat. Lichid perisplenic și în pelvis. Fără pneumotorax. Fără lichid în pericard." },
        { stadii: [0], sansa: 0.1, concludent: false, text: "eFAST: lamă fină de lichid perisplenic. Fără pneumotorax. Fără lichid în pericard." },
        { stadii: [0], sansa: 0.1, concludent: false, text: "eFAST: fără lichid liber evident, examinare limitată. Fără pneumotorax. Fără lichid în pericard." },
        { stadii: [1], sansa: 1, concludent: true, text: "eFAST: lichid în toate cadranele. Fără pneumotorax. Fără lichid în pericard." },
        { stadii: [2], sansa: 1, concludent: true, text: "eFAST: lichid masiv în toate cadranele. Fără pneumotorax. Fără lichid în pericard." }
      ],
      ct: [
        { stadii: [0], sansa: 0.05, concludent: false, text: "Lichid perisplenic. Splină greu de evaluat din cauza artefactelor de mișcare." },
        { stadii: [1], sansa: 0.4, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0, 1, 2], sansa: 0.6, concludent: false, text: "Fracturi de coaste 9–10 stângi. Fără pneumotorax." },
        { stadii: [0, 1, 2], sansa: 0.4, concludent: false, text: "Fără fracturi costale vizibile, fără pneumotorax. Diafragm stâng ușor ridicat." }
      ]
    },
    prezumtiv: { corect: "splina", acceptabil: ["traumatism-abdominal"], suficient: ["hemoperitoneu"] },  // decizia autorului
    stabilizare: { sange: 2, factor: 0.7 },  // factor: review, aprobat de autor
    internare: { pat: 1, ati: 0.22 },    // înlocuită de forme; ati: decizia autorului, cam 6 din 10 rămân stabili până dimineața (media formelor)
    scor: { internatNeoperat: [1, 0.1, 0.05] },  // stabil: tratamentul conservator e acceptat (decizia autorului)
    operatie: {
      nume: "Splenectomie de hemostază",
      tip: "mare",
      durata: 90,                        // aprobat de autor
      sange: 2,                          // decizia autorului: cel mult 2 U la operație
      riscComplicatii: 0.15,
      riscDeces: 0.04,
      postoperator: "ati"
    },
    riscDecesStadiu: [0, 0.08, 0.25],    // cu riscul de bază: 12% agravat, 29% critic, la ambele forme (decizia autorului)
    ctHotaraste: true,                   // ecografia arată ruptura, dar nu și extravazarea
    // Ambele forme arată la fel la examen, la analize și la ecografie; diferența o face CT-ul.
    forme: [
      {
        id: "fara-extravazare",
        sansa: 0.5,
        diagnostic: "Ruptură de splină posttraumatică, fără extravazare",
        sansaAgravare: [0.0353, 0.083, 0.123],  // decizia autorului: 25%, 50%, 65% în 4 ore
        internare: { pat: 0.48, ati: 0.24 },  // la ATI, cam 8 din 10 rămân stabili până dimineața; pe secție, cam 6 din 10 (review, aprobat de autor)
        scor: { internatNeoperat: [1, 0.1, 0.05], internatPeSectie: [0.5, 0.1, 0.05] },  // pe secție: aprobat de autor
        ct: [
          { stadii: [0], sansa: 0.95, concludent: true, text: "Hematom subcapsular splenic mare, fără extravazare evidentă. Lichid perisplenic și în pelvis." },
          { stadii: [1], sansa: 0.6, concludent: true, text: "Hematom splenic rupt, lichid liber în cantitate mare. Fără extravazare arterială evidentă." }  // textul: review 2, aprobat de autor
        ],
        lectie: "Pacientul stabil, fără extravazare la CT, poate fi supravegheat la ATI sau operat. Pe secție nu este în siguranță. Dacă devine instabil, se operează."
      },
      {
        id: "cu-extravazare",
        sansa: 0.5,
        diagnostic: "Ruptură de splină posttraumatică, cu sângerare activă",
        sansaAgravare: [0.1397, 0.2111, 0.3123],  // decizia autorului: 70%, 85%, 95% în 4 ore
        internare: { pat: 1, ati: 0.22 },  // la ATI, cam 4 din 10 rămân stabili până dimineața
        ct: [
          { stadii: [0], sansa: 0.95, concludent: true, text: "Lacerație splenică profundă, cu extravazare de contrast. Lichid liber în cantitate medie." },
          { stadii: [1], sansa: 0.6, concludent: true, text: "Splină fragmentată, extravazare activă, lichid liber în cantitate mare." }
        ],
        scor: { internatNeoperat: [0.5, 0.1, 0.05] },  // supravegherea nu mai este tratamentul potrivit
        lectie: "Extravazarea la CT înseamnă sângerare activă. Spitalul nu are embolizare, deci se operează cu echipa completă. Hemoglobina inițială bună nu exclude hemoragia."
      }
    ]
  },

  {
    id: "colecistita",
    varsta: [30, 78],
    gravitate: 1,
    motiv: [
      "Durere în hipocondrul drept și epigastru de 20 de ore, după o masă grasă. Greață.",
      "Durere epigastrică de o zi, care iradiază în spate și în umărul drept. Două vărsături."
    ],
    stadii: [
      {
        semne: { TA: "135/80", AV: 94, temp: 38.0, SpO2: 97 },
        examen: "Durere și apărare în hipocondrul drept, accentuate în inspir profund. Restul abdomenului este suplu.",
        sansaAgravare: 0.013             // 10% în 4 ore
      },
      {
        semne: { TA: "115/65", AV: 112, temp: 38.9, SpO2: 95 },
        examen: "Împăstare dureroasă în hipocondrul drept, frisoane, stare generală alterată.",
        sansaAgravare: 0.020
      },
      {
        semne: { TA: "85/50", AV: 130, temp: 39.5, SpO2: 92 },
        examen: "Contractură în jumătatea dreaptă a abdomenului, extremități reci, confuzie.",
        sansaAgravare: 0.033
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[9500, 15500], [14000, 20000], [17000, 26000]] },
        { nume: "CRP", valori: [[20, 110], [110, 240], [200, 380]] },
        { nume: "Bilirubină totală", valori: [[0.6, 2], [1, 3], [1.5, 4.5]] },
        { nume: "AST", valori: [[20, 90], [30, 140], [40, 240]] },
        { nume: "ALT", valori: [[20, 110], [35, 170], [40, 260]] },
        { nume: "GGT", valori: [[25, 180], [60, 300], [80, 380]] },
        { nume: "Fosfatază alcalină", valori: [[60, 160], [90, 240], [100, 300]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.60, concludent: true, text: "Colecist destins, cu perete de 6 mm și calcul inclavat infundibular. Cale biliară principală de 5 mm." },
        { stadii: [0], sansa: 0.25, concludent: true, text: "Colecist cu calculi multipli, perete de 5 mm, dureros la apăsarea cu sonda." },
        { stadii: [0], sansa: 0.15, concludent: false, text: "Calculi veziculari, perete la limita normalului. Examinare îngreunată de gaze." },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecist cu perete neregulat, întrerupt pe alocuri, și lichid pericolecistic." },
        { stadii: [2], sansa: 1, concludent: true, text: "Colecist greu de delimitat, colecție subhepatică și lichid liber în flancul drept." }
      ],
      ct: [
        { stadii: [0], sansa: 0.7, concludent: true, text: "Colecist destins, cu perete îngroșat și grăsime infiltrată în jur. Cale biliară principală de calibru normal." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Colecist destins, fără alte modificări clare. Nu se văd calculi." },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecist cu perete întrerupt pe alocuri, fără captare, și lichid în jur." },
        { stadii: [2], sansa: 1, concludent: true, text: "Colecist greu de delimitat, colecție subhepatică și lichid liber în flancul drept." }
      ]
    },
    radiografii: {
      abdomen: [                         // review, aprobat de autor
        { stadii: [2], sansa: 1, concludent: false, text: "Anse destinse, câteva niveluri hidroaerice. Fără gaz liber." }
      ]
    },
    diagnostic: "Colecistită acută",
    prezumtiv: { corect: "colecistita", acceptabil: ["abdomen-acut", "peritonita"] },
    stabilizare: { sange: 0 },
    internare: { pat: 0.35, ati: 0.3 },
    scor: { internatNeoperat: [0.8, 0.4, 0.1] },  // poate aștepta operația de a doua zi
    operatie: {
      nume: "Colecistectomie",
      tip: "mare",
      durata: 80,
      sange: 0,
      riscComplicatii: 0.08,
      riscDeces: 0.005,
      postoperator: "pat"
    },
    lectie: "În stadiul stabil, internarea cu antibiotic este acceptabilă până dimineața și lasă echipa completă liberă pentru urgențe mai mari."
  },

  {
    id: "hernie",
    varsta: [45, 85],
    gravitate: 2,
    motiv: [
      "Dureri abdominale în crampe și vărsături de 8 ore. Nu a mai eliminat gaze de atunci.",
      "Durere inghinală apărută la efort, acum 7 ore, urmată de vărsături și balonare."
    ],
    stadii: [
      {
        semne: { TA: "140/80", AV: 98, temp: 37.2, SpO2: 97 },
        examen: "Abdomen moderat destins. Formațiune inghinală dreaptă fermă, dureroasă, care nu se reduce.",
        sansaAgravare: 0.05              // review 2, aprobat de autor, 34% în 4 ore
      },
      {
        semne: { TA: "110/65", AV: 116, temp: 38.2, SpO2: 95 },
        examen: "Abdomen destins. Formațiune inghinală foarte dureroasă, cu tegument roșu și edem.",
        sansaAgravare: 0.06              // review 2, aprobat de autor, 39% în 4 ore
      },
      {
        semne: { TA: "85/50", AV: 132, temp: 39.0, SpO2: 92 },
        examen: "Contractură abdominală, tegument violaceu inghinal, extremități reci.",
        sansaAgravare: 0.14
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[8500, 13500], [12500, 19000], [16000, 25000]] },
        { nume: "Lactat", valori: [[0.9, 2.2], [2.2, 4.2], [4, 8]] },
        { nume: "Uree", valori: [[25, 55], [40, 90], [70, 160]] },
        { nume: "Potasiu", valori: [[3.3, 4.5], [3.1, 4.4], [3, 5.4]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.70, concludent: true, text: "Ansă intestinală în sacul herniar, fără peristaltică, cu lichid în sac. Anse destinse în abdomen." },
        { stadii: [0], sansa: 0.30, concludent: false, text: "Conținut herniar greu de precizat. Câteva anse destinse în abdomen." },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă cu perete îngroșat și fără flux Doppler în sacul herniar. Anse mult destinse." },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul herniar, lichid liber în abdomen." }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Ansă intestinală în sacul herniar, cu anse destinse deasupra și colabate dedesubt." },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă fără captare de contrast în sacul herniar, lichid în sac. Anse mult destinse." },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul herniar, lichid liber în abdomen." }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0], sansa: 0.7, concludent: false, text: "Niveluri hidroaerice multiple pe anse subțiri, fără gaz în colon." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Câteva niveluri hidroaerice, gaz prezent în colon." },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "Anse subțiri mult destinse, cu niveluri hidroaerice multiple. Fără gaz liber." }
      ]
    },
    diagnostic: "Hernie inghinală strangulată",
    prezumtiv: { corect: "hernie", acceptabil: ["abdomen-acut", "ocluzie"] },
    evidentClinic: true,                 // se poate opera fără imagistică, fără risc în plus
    stabilizare: { sange: 0, factor: 0.7 },  // factor: review 2, aprobat de autor
    internare: { pat: 0.9, ati: 0.8 },
    operatie: {
      nume: "Cura herniei strangulate",
      tip: "mica",                       // decizia autorului, și în stadiul agravat
      durata: 70,
      sange: 0,
      riscComplicatii: 0.08,
      riscDeces: 0.01,                   // review, aprobat de autor
      postoperator: "pat",
      agravat: {                         // aprobat de autor: ansa nu mai are flux, dar operația rămâne mică
        nume: "Cura herniei strangulate, cu rezecție intestinală",
        durata: 90,
        postoperator: "ati"
      },
      critic: {                          // review 2, aprobat de autor
        nume: "Laparotomie, rezecție intestinală și cura herniei",
        tip: "mare",
        durata: 110,
        postoperator: "ati"
      }
    },
    riscComplicatiiStadiu: [0, 0.27, 0.52],  // review 2, aprobat de autor: cu riscul de bază, 35% agravat, 60% critic
    riscDecesStadiu: [0, 0.09, 0.24],    // review, aprobat de autor: cu riscul de bază, 10% agravat, 25% critic
    lectie: "O ocluzie se caută și în regiunea inghinală. Caut-o și sub ea: la femei, hernia femurală e mică, ușor de ratat și se strangulează des. Nu reduce manual o hernie cu semne de strangulare. Operată devreme, o poate rezolva echipa parțială; după peritonită, cere laparotomie și echipa completă." // review 2, aprobat de autor
  },

  {
    id: "abces",
    varsta: [22, 65],
    gravitate: 1,
    motiv: [
      "Durere perianală de 3 zile, tot mai intensă. Nu poate sta pe scaun.",
      "Durere pulsatilă perianală și febră de 2 zile."
    ],
    stadii: [
      {
        semne: { TA: "130/80", AV: 90, temp: 38.0, SpO2: 98 },
        examen: "Tumefacție perianală de 4 cm, roșie, caldă, fluctuentă.",
        sansaAgravare: 0.0064            // 5% în 4 ore
      },
      {
        semne: { TA: "115/65", AV: 112, temp: 39.0, SpO2: 96 },
        examen: "Tumefacția s-a extins spre fesă. Edem și roșeață întinse, frisoane.",
        sansaAgravare: 0.013
      },
      {
        semne: { TA: "85/45", AV: 134, temp: 39.6, SpO2: 92 },
        examen: "Crepitații și zone violacee pe perineu și fesă. Confuzie.",
        sansaAgravare: 0.027
      }
    ],
    investigatie: {
      analize: [                         // CRP: review, aprobat de autor
        { nume: "Leucocite", valori: [[9500, 15500], [15000, 21000], [18000, 28000]] },
        { nume: "Glicemie", valori: [[80, 150], [110, 260], [180, 420]] },
        { nume: "CRP", valori: [[5, 90], [60, 220], [110, 320]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.90, concludent: true, text: "Colecție de 4 cm, superficială, cu conținut neomogen." },
        { stadii: [0], sansa: 0.10, concludent: false, text: "Edem al țesutului subcutanat. Colecția nu se delimitează clar." },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecție de 7 cm, cu prelungire în fosa ischiorectală." },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz în țesuturile moi, extins la perineu și fesă." }
      ],
      ct: [
        { stadii: [0], sansa: 0.8, concludent: true, text: "Colecție perianală superficială de 4 cm, cu captare în perete." },
        { stadii: [0], sansa: 0.2, concludent: false, text: "Grăsime perianală infiltrată. Colecția nu se delimitează clar." },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecție de 7 cm, extinsă în fosa ischiorectală." },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz în țesuturile moi, extins la perineu și fesă." }
      ]
    },
    diagnostic: "Abces perianal",
    prezumtiv: { corect: "abces", acceptabil: ["infectie-parti-moi"] },
    evidentClinic: true,                 // se poate opera fără imagistică, fără risc în plus
    stabilizare: { sange: 0 },
    internare: { pat: 0.8, ati: 0.8 },
    operatie: {
      nume: "Incizie și drenaj",
      tip: "mica",
      durata: 30,
      sange: 0,
      riscComplicatii: 0.08,             // aprobat de autor: 7,6% reintervenții în 10 zile (Onaca 2001)
      riscDeces: 0.001,
      postoperator: "pat",
      critic: {                          // gangrenă Fournier (review, aprobat de autor): 60% complicații, 25% deces, cu tot cu riscul stadiului
        nume: "Debridare largă a țesuturilor necrozate",
        tip: "mare",
        durata: 90,
        sange: 1,                        // aprobat de autor
        riscComplicatii: 0.30,
        postoperator: "ati"
      }
    },
    riscDecesStadiu: [0, 0.03, 0.25],    // critic: review, aprobat de autor
    // review, aprobat de autor
    lectie: "Operație scurtă, potrivită pentru echipa parțială. Nu aștepta imagistica. Fără diabet, imunosupresie sau semne de sepsis, poate aștepta câteva ore. Cu oricare dintre ele, drenajul este urgent. Crepitațiile sau zonele violacee înseamnă gangrenă Fournier și cer debridare largă imediată, cu echipa completă. Debridarea se reia până nu mai rămâne țesut necrozat."
  },

  {
    id: "pancreatita",
    varsta: [32, 70],
    gravitate: 2,
    tratament: "conservator",
    motiv: [
      "Durere epigastrică violentă, instalată brusc acum 5 ore, cu vărsături repetate.",
      "Durere epigastrică intensă de 6 ore, care iradiază în spate. A luat antiinflamatoare, fără efect."
    ],
    stadii: [
      {
        semne: { TA: "125/75", AV: 108, temp: 37.6, SpO2: 95 },
        examen: "Durere și apărare în epigastru. Abdomen moderat destins, zgomote intestinale rare.",
        sansaAgravare: 0.028             // 20% în 4 ore
      },
      {
        semne: { TA: "100/60", AV: 124, temp: 38.4, SpO2: 92 },
        examen: "Abdomen destins și dureros difuz, fără zgomote intestinale. Respirație rapidă, mucoase uscate.",
        sansaAgravare: 0.035
      },
      {
        semne: { TA: "80/45", AV: 140, temp: 38.9, SpO2: 87 },
        examen: "Abdomen foarte destins, dispnee severă, oligurie.",
        sansaAgravare: 0.049
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[10500, 16500], [14000, 21000], [17000, 27000]] },
        { nume: "Hemoglobină", valori: [[13, 16.5], [13.5, 17], [12, 16]] },
        { nume: "Lipază", valori: [[240, 3500], [400, 4000], [400, 4000]] },
        { nume: "Lactat", valori: [[1, 2.6], [2.4, 4.4], [4.2, 8.5]] },
        { nume: "Amilază", valori: [[180, 1800], [300, 2500], [300, 2500]] },
        { nume: "AST", valori: [[25, 160], [30, 220], [50, 300]] },
        { nume: "ALT", valori: [[30, 220], [35, 280], [50, 340]] },
        { nume: "GGT", valori: [[30, 250], [40, 320], [50, 360]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.35, concludent: true, text: "Pancreas mărit, cu contur șters și lichid peripancreatic. Calculi veziculari." },
        { stadii: [0], sansa: 0.65, concludent: false, text: "Pancreasul nu se vede din cauza gazelor. Puțin lichid în epigastru. Calculi veziculari." },
        { stadii: [1, 2], sansa: 0.5, concludent: true, text: "Pancreas mărit și neomogen, lichid peripancreatic în cantitate mare." },
        { stadii: [1, 2], sansa: 0.5, concludent: false, text: "Lichid în etajul abdominal superior. Pancreasul nu se vede din cauza gazelor." }
      ],
      ct: [
        { stadii: [0], sansa: 0.55, concludent: true, text: "Pancreas mărit difuz, cu infiltrarea grăsimii din jur și lichid peripancreatic. Fără gaz liber." },
        { stadii: [0], sansa: 0.20, concludent: true, text: "Edem al capului pancreatic și al duodenului, calculi veziculari. Fără gaz liber." },
        { stadii: [0], sansa: 0.25, concludent: false, text: "Puțin lichid în epigastru, în jurul duodenului. Nu se vede gaz liber." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Colecții lichidiene peripancreatice. Fără gaz liber." }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0], sansa: 0.4, concludent: false, text: "Puțin lichid pleural în stânga. Fără gaz sub diafragm." },
        { stadii: [0], sansa: 0.6, concludent: false, text: "Fără pneumotorax, fără lichid pleural, fără gaz sub diafragm." },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "Lichid pleural în stânga, baze pulmonare mai puțin transparente. Fără gaz sub diafragm." }
      ],
      abdomen: [
        { stadii: [0, 1, 2], sansa: 0.25, concludent: false, text: "Ansă destinsă izolată în etajul superior. Fără gaz liber." },  // review, aprobat de autor
        { stadii: [0, 1, 2], sansa: 0.75, concludent: false, text: "Câteva anse ușor destinse. Fără gaz liber." }
      ]
    },
    diagnostic: "Pancreatită acută",
    prezumtiv: { corect: "pancreatita", acceptabil: ["abdomen-acut"] },
    stabilizare: { sange: 0 },
    internare: { pat: 0.4, ati: 0.2 },
    sectieDacaLipsesteATI: true,
    scor: {                              // internarea este tratamentul corect; după agravare, la ATI
      internatNeoperat: [1, 0.7, 0.3],
      internatPeSectie: [1, 0.5, 0.1],
      operat: 0.5,
      operatCuComplicatii: 0.25
    },
    operatie: {
      nume: "Laparotomie exploratorie, fără gest necesar",
      tip: "mare",
      durata: 90,
      sange: 1,
      riscComplicatii: 0.40,
      riscDeces: 0.10,
      postoperator: "ati"
    },
    riscDecesStadiu: [0, 0.03, 0.15],    // decizia autorului: cu riscul de bază, 25% la critic; decesul apare de obicei mai târziu
    lectie: "Seamănă cu ulcerul perforat, dar nu se operează de urgență. Lipaza mult crescută și lipsa gazului liber fac diferența. Locul la ATI este pentru disfuncția de organ: hipotensiune, hipoxemie, oligurie."
  },

  {
    id: "ocluzie",
    varsta: [35, 80],
    gravitate: 2,
    motiv: [
      "Dureri abdominale în crampe și vărsături de 12 ore. Nu a mai eliminat gaze. Operație pe abdomen acum 6 ani.",
      "Balonare, vărsături verzui și dureri în crampe de o zi. Colecistectomie deschisă acum 10 ani."
    ],
    stadii: [
      {
        semne: { TA: "125/75", AV: 100, temp: 37.3, SpO2: 97 },
        examen: "Abdomen destins, cicatrice postoperatorie. Zgomote intestinale intense. Orificii herniare libere.",
        sansaAgravare: 0.035             // înlocuită de fiecare formă, mai jos
      },
      {
        semne: { TA: "105/60", AV: 118, temp: 38.1, SpO2: 95 },
        examen: "Abdomen foarte destins, durere continuă, apărare. Zgomotele intestinale au dispărut.",
        sansaAgravare: 0.051
      },
      {
        semne: { TA: "80/45", AV: 136, temp: 38.9, SpO2: 91 },
        examen: "Contractură generalizată, extremități marmorate, vărsături fecaloide.",
        sansaAgravare: 0.077
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[8500, 14000], [13000, 20000], [16000, 26000]] },
        { nume: "Hemoglobină", valori: [[12.5, 16], [12.5, 16.5], [11.5, 16]] },
        { nume: "Lipază", valori: [[20, 110], [30, 180], [40, 240]] },
        { nume: "Lactat", valori: [[1, 2.4], [2.4, 4.6], [4.5, 9]] },
        { nume: "Amilază", valori: [[30, 140], [40, 220], [50, 300]] },
        { nume: "Uree", valori: [[25, 60], [45, 100], [80, 170]] },
        { nume: "Potasiu", valori: [[3, 4.2], [2.9, 4.1], [2.8, 5.2]] },
        { nume: "Clor", valori: [[92, 103], [89, 101], [86, 102]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.45, concludent: true, text: "Anse subțiri destinse, cu peristaltică de luptă." },
        { stadii: [0, 1, 2], sansa: 0.55, concludent: false, text: "Anse destinse, pline cu gaz. Examinare limitată." },
        { stadii: [1, 2], sansa: 0.45, concludent: true, text: "Anse subțiri mult destinse, fără peristaltică, cu perete îngroșat și lichid între ele." }
      ],
      ct: [
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Anse subțiri cu perete care nu captează contrastul, zonă de tranziție și lichid între anse." }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0], sansa: 0.7, concludent: true, text: "Niveluri hidroaerice multiple pe anse subțiri, fără gaz în colon." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Câteva niveluri hidroaerice, gaz prezent în colon." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Anse subțiri mult destinse, cu niveluri hidroaerice multiple. Fără gaz liber." }
      ]
    },
    prezumtiv: { corect: "ocluzie", acceptabil: ["abdomen-acut"] },
    stabilizare: { sange: 0 },
    internare: { pat: 0.65, ati: 0.6 },
    operatie: {
      nume: "Secțiune de bride",
      tip: "mica",
      durata: 90,                        // decizia autorului
      sange: 0,
      riscComplicatii: 0.15,
      riscDeces: 0.03,
      postoperator: "pat",
      agravat: { nume: "Secțiune de bride și rezecție de ansă", postoperator: "ati" },  // review 2, aprobat de autor
      critic: { nume: "Secțiune de bride și rezecție de ansă", postoperator: "ati" }    // review 2, aprobat de autor
    },
    riscDecesStadiu: [0, 0.09, 0.19],    // review 2, aprobat de autor: cu riscul de bază, 12% agravat, 22% critic
    ctHotaraste: true,                   // ecografia și radiografia arată ocluzia, dar nu și forma ei
    // Ambele forme arată la fel la examen și la ecografie. Analizele se suprapun în parte; diferența o face CT-ul.
    forme: [
      {
        id: "simpla",
        sansa: 0.8,                      // review, aprobat de autor
        diagnostic: "Ocluzie intestinală prin bride, simplă",
        tratament: "conservator",        // decizia autorului; după agravare se operează
        sansaAgravare: 0.013,            // 10% în 4 ore
        ct: [
          { stadii: [0], sansa: 0.8, concludent: true, text: "Anse subțiri de 4 cm, cu zonă de tranziție în fosa iliacă dreaptă. Anse distale colabate. Perete cu captare normală, fără lichid liber." },
          { stadii: [0], sansa: 0.2, concludent: false, text: "Anse subțiri destinse, fără o zonă de tranziție clară." }
        ],
        scor: {                          // stabil, agravat, critic
          internatNeoperat: [1, 0.1, 0.05],
          operat: [0.6, 1, 1],
          operatCuComplicatii: [0.35, 0.6, 0.6]
        },
        lectie: "Ocluzia prin bride fără semne de suferință a ansei se tratează întâi conservator: sondă, perfuzii, reevaluare. Durerea continuă, apărarea sau lactatul în creștere cer operație."
      },
      {
        id: "ansa-inchisa",
        sansa: 0.2,                      // review, aprobat de autor
        diagnostic: "Ocluzie intestinală prin bride, cu ansă închisă",
        sansaAgravare: [0.083, 0.09, 0.10],  // stabil: 50% în 4 ore; agravat și critic: aprobate de autor
        stabilizare: { sange: 0, factor: 0.7 },  // review 2, aprobat de autor
        analize: [                       // diferă doar la pacientul stabil
          { nume: "Leucocite", valori: [[10000, 16500], [13000, 20000], [16000, 26000]] },
          { nume: "Lactat", valori: [[1.4, 3.2], [2.4, 4.6], [4.5, 9]] }
        ],
        ct: [
          { stadii: [0], sansa: 0.6, concludent: true, text: "Ansă închisă în pelvis, cu mezenter edemațiat. Anse subțiri destinse deasupra." },  // review, aprobat de autor
          { stadii: [0], sansa: 0.4, concludent: false, text: "Anse subțiri destinse, fără o zonă de tranziție clară." }
        ],
        lectie: "Ansa închisă nu se golește prin sondă și se poate necroza în câteva ore, deci se operează de urgență. Radiografia și ecografia arată ocluzia, dar nu și ansa închisă. O poate opera echipa parțială."
      }
    ]
  },

  {
    id: "ischemie",
    varsta: [62, 86],
    gravitate: 3,
    motiv: [
      "Durere abdominală foarte intensă, instalată brusc acum 4 ore. Fibrilație atrială, fără anticoagulant de o lună.",
      "Dureri abdominale difuze, foarte puternice, de 5 ore. O vărsătură și un scaun moale. Puls neregulat."
    ],
    stadii: [
      {
        semne: { TA: "140/85", AV: 112, temp: 36.9, SpO2: 96 },
        examen: "Durere mult mai mare decât arată palparea: abdomen suplu, fără apărare. Puls neregulat.",
        sansaAgravare: 0.14
      },
      {
        semne: { TA: "105/60", AV: 128, temp: 37.9, SpO2: 94 },
        examen: "Abdomen destins, apărare difuză, fără zgomote intestinale. Scaun cu sânge.",
        sansaAgravare: 0.18
      },
      {
        semne: { TA: "70/40", AV: 144, temp: 38.6, SpO2: 88 },
        examen: "Contractură generalizată, extremități marmorate, obnubilare.",
        sansaAgravare: 0.25
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[11000, 18000], [16000, 24000], [19000, 30000]] },
        { nume: "Hemoglobină", valori: [[12.5, 16], [12.5, 16.5], [11.5, 16]] },
        { nume: "Lipază", valori: [[25, 160], [50, 280], [80, 380]] },
        { nume: "Troponină", valori: [[8, 45], [15, 90], [30, 200]] },
        { nume: "Lactat", valori: [[1.2, 4.2], [4, 7], [7, 14]] },
        { nume: "Amilază", valori: [[40, 200], [80, 350], [120, 500]] },
        { nume: "Uree", valori: [[18, 45], [20, 50], [25, 60]] },
        { nume: "Creatinină", valori: [[0.7, 1.2], [0.8, 1.4], [1, 1.8]] },
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.6, concludent: false, text: "Anse ușor destinse, puțin lichid între ele. Vasele mezenterice nu se văd." },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Examinare limitată de gaze. Fără lichid liber vizibil." },
        { stadii: [1, 2], sansa: 0.3, concludent: true, text: "Fără flux Doppler în artera mezenterică superioară. Anse fără peristaltică." },
        { stadii: [1, 2], sansa: 0.7, concludent: false, text: "Anse fără peristaltică, cu lichid între ele. Vasele mezenterice nu se văd." }
      ],
      ct: [
        { stadii: [0], sansa: 0.90, concludent: true, text: "Artera mezenterică superioară se oprește la 5 cm de origine. Anse cu perete subțire, fără captare." },
        { stadii: [0], sansa: 0.10, concludent: false, text: "Anse ușor destinse, puțin lichid între ele. Vasele mezenterice sunt greu de evaluat." },
        // review, aprobat de autor
        { stadii: [1, 2], sansa: 0.25, concludent: true, text: "Ocluzie de arteră mezenterică superioară. Anse fără captare de contrast pe un segment lung, gaz în peretele intestinal." },
        { stadii: [1, 2], sansa: 0.10, concludent: true, text: "Ocluzie de arteră mezenterică superioară. Anse fără captare de contrast pe un segment lung, gaz în vena portă." },
        { stadii: [1, 2], sansa: 0.65, concludent: true, text: "Ocluzie de arteră mezenterică superioară. Anse fără captare de contrast pe un segment lung. Fără gaz în perete." }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0], sansa: 1, concludent: false, text: "Anse ușor destinse, fără niveluri clare. Fără gaz liber." },
        { stadii: [1, 2], sansa: 0.15, concludent: true, text: "Anse destinse, gaz în peretele intestinal." },
        { stadii: [1, 2], sansa: 0.85, concludent: false, text: "Anse mult destinse, câteva niveluri hidroaerice." }
      ]
    },
    radiografiiLegate: true,             // gazul văzut pe radiografie se vede și la CT
    diagnostic: "Ischemie mezenterică acută",
    prezumtiv: { corect: "ischemie", acceptabil: ["abdomen-acut", "peritonita"] },
    consultUtil: ["vasculara"],          // review, aprobat de autor
    raspunsConsult: { vasculara: "Vin în sală pentru artera mezenterică. Nu întârzia laparotomia." },
    stabilizare: { sange: 0, factor: 0.7 },  // review, aprobat de autor
    internare: { pat: 1, ati: 0.85 },
    operatie: {
      nume: "Embolectomie mezenterică și rezecție intestinală",
      tip: "mare",
      durata: 130,
      sange: 1,
      riscComplicatii: 0.30,
      riscDeces: 0.40,                   // decizia autorului, după review
      postoperator: "ati"
    },
    riscDecesStadiu: [0, 0.15, 0.30],    // cu riscul de bază: 55% agravat, 70% critic; media rămâne cam 50%
    lectie: "Durerea disproporționată față de examenul clinic este semnul de alarmă. La suspiciune, CT cu contrast imediat, fără creatinină, și chirurgul vascular. Lactatul normal la început nu exclude ischemia. Tratamentul înseamnă și heparină, revascularizare și reevaluarea ansei la 24–48 de ore."
  },

  {
    id: "anevrism",
    varsta: [64, 84],
    gravitate: 3,
    tratament: "consult",                // decizia autorului
    consult: ["vasculara"],
    motiv: [
      "Durere lombară stângă instalată brusc acum 2 ore, cu o stare de leșin. Hipertensiune veche.",
      "Durere abdominală și în flancul stâng, violentă, de 2 ore, cu transpirații. Știe că are pietre la rinichi.",
      "Durere epigastrică violentă, instalată brusc acum 2 ore, care iradiază în spate. O stare de leșin.",
      "Durere în epigastru și hipocondrul drept, de 3 ore, cu greață. Are litiază veziculară cunoscută."
    ],
    stadii: [
      {
        semne: { TA: "105/65", AV: 108, temp: 36.5, SpO2: 96 },
        examen: "Durere la palpare în etajul abdominal superior, cu apărare discretă. Împăstare profundă deasupra ombilicului. Paloare.",
        sansaAgravare: 0.16
      },
      {
        semne: { TA: "80/50", AV: 128, temp: 36.0, SpO2: 94 },
        examen: "Abdomen destins, masă pulsatilă evidentă. Transpirații reci.",
        sansaAgravare: 0.25
      },
      {
        semne: { TA: "55/30", AV: 146, temp: 35.2, SpO2: 86 },
        examen: "Șoc: obnubilare, puls femural abia perceptibil, abdomen în tensiune.",
        sansaAgravare: 0.40
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[9000, 15000], [11000, 18000], [13000, 22000]] },
        { nume: "Hemoglobină", valori: [[10.5, 14], [9, 12.5], [7.5, 11]] },   // review, aprobat de autor
        { nume: "Lipază", valori: [[20, 210], [30, 260], [40, 320]] },
        { nume: "Lactat", valori: [[1.5, 3.2], [3.2, 6], [6, 12]] },
        { nume: "Amilază", valori: [[30, 190], [40, 250], [50, 320]] },
        { nume: "Uree", valori: [[18, 45], [20, 50], [25, 60]] },
        { nume: "Creatinină", valori: [[0.7, 1.2], [0.8, 1.4], [1, 1.8]] },
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.85, concludent: true, text: "Aortă abdominală de 7 cm. Retroperitoneul nu se poate evalua." },
        { stadii: [0], sansa: 0.15, concludent: false, text: "Aorta nu se vede din cauza gazelor. Fără lichid liber în abdomen." },
        { stadii: [1, 2], sansa: 0.65, concludent: true, text: "Aortă abdominală de 7 cm. Retroperitoneul nu se poate evalua." },  // review, aprobat de autor
        { stadii: [1, 2], sansa: 0.25, concludent: true, text: "Aortă abdominală de 7 cm, cu o masă hipoecogenă în jur, spre stânga." },
        { stadii: [1, 2], sansa: 0.1, concludent: false, text: "Aorta nu se vede din cauza gazelor. Fără lichid liber în abdomen." }
      ],
      ct: [
        { stadii: [0], sansa: 0.80, concludent: true, text: "Anevrism de aortă abdominală de 7 cm, sub arterele renale, cu hematom retroperitoneal stâng." },
        { stadii: [0], sansa: 0.20, concludent: true, text: "Aortă abdominală de 7 cm, cu grăsimea din jur ușor infiltrată. Calcul renal stâng de 4 mm." },
        { stadii: [1], sansa: 1, concludent: true, text: "Anevrism de aortă rupt, hematom retroperitoneal mare, extravazare activă." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0, 1, 2], sansa: 0.35, concludent: true, text: "Calcificări curbe, în stânga coloanei, care conturează o aortă mult lărgită." },
        { stadii: [0, 1, 2], sansa: 0.65, concludent: false, text: "Fără niveluri hidroaerice, fără gaz liber. Umbra psoasului stâng este ștearsă." }
      ]
    },
    diagnostic: "Anevrism de aortă abdominală rupt",
    prezumtiv: { corect: "anevrism", acceptabil: ["abdomen-acut", "hemoperitoneu"] },
    stabilizare: { sange: 2, factor: 0.9 },  // factor: review, aprobat de autor
    internare: { pat: 1, ati: 0.9 },
    scor: {                              // operația aparține chirurgiei vasculare
      internatNeoperat: [0.2, 0.1, 0.05],
      operat: 0.5,
      operatCuComplicatii: 0.3
    },
    operatie: {
      nume: "Clampare și grefă de aortă",
      tip: "mare",
      durata: 180,
      sange: 2,                          // decizia autorului: cel mult 2 U la operație
      riscComplicatii: 0.40,
      riscDeces: 0.35,
      postoperator: "ati"
    },
    lectie: "Se confundă cel mai des cu colica renală și cu infarctul. Masa pulsatilă lipsește la jumătate dintre pacienți. Aorta lărgită la imagistică sau masa pulsatilă cer consult de chirurgie vasculară imediat, cât pacientul este încă stabil. Ecografia arată anevrismul, nu ruptura: un pacient cu durere sau hipotensiune se consideră rupt. Nu umple agresiv cu lichide."
  },

  {
    id: "pneumotorax",
    varsta: [18, 60],
    gravitate: 2,
    tratament: "pleurostoma",
    motiv: [
      "Lovitură în partea dreaptă a toracelui, într-un accident de bicicletă, acum o oră. Durere și lipsă de aer.",
      "Cădere de pe scară acum 2 ore, pe partea dreaptă. Respirație tot mai grea."
    ],
    stadii: [
      {
        semne: { TA: "130/80", AV: 108, temp: 36.7, SpO2: 91 },
        examen: "Murmur vezicular mult diminuat pe dreapta, hipersonoritate, crepitații costale, emfizem subcutanat discret. Abdomen suplu.",
        dupaDren: {
          semne: { TA: "125/75", AV: 88, temp: 36.7, SpO2: 97 },
          examen: "Murmur prezent bilateral. Dren cu bule fine. Durere costală dreaptă. Abdomen suplu."
        },
        sansaAgravare: 0.0275            // decizia autorului, 20% în 4 ore
      },
      {
        semne: { TA: "100/60", AV: 128, temp: 36.6, SpO2: 85 },
        examen: "Murmur absent pe dreapta, hipersonoritate, emfizem subcutanat, dispnee severă.",
        dupaDren: {
          semne: { TA: "110/70", AV: 108, temp: 36.6, SpO2: 94 },
          examen: "Murmur diminuat la baza dreaptă. Dren cu bule la tuse. Dispnee moderată."
        },
        sansaAgravare: 0.095             // decizia autorului, 55% în 4 ore
      },
      {
        semne: { TA: "70/40", AV: 146, temp: 36.4, SpO2: 74 },
        examen: "Murmur absent pe dreapta, jugulare turgescente, trahee deviată, cianoză.",
        dupaDren: {
          semne: { TA: "90/55", AV: 124, temp: 36.4, SpO2: 88 },
          examen: "Dren funcțional, cu bule puține. Murmur slab pe dreapta. Epuizare respiratorie."
        },
        sansaAgravare: 0.1591            // decizia autorului, 75% în 4 ore
      }
    ],
    investigatie: {
      analize: [
        { nume: "Hemoglobină", valori: [[12.5, 16], [12.5, 16], [12, 15.5]] },
        { nume: "Lactat", valori: [[1, 2.4], [2.4, 4.6], [4.6, 9]] },
        { nume: "Uree", valori: [[18, 45], [20, 50], [25, 60]] },
        { nume: "Creatinină", valori: [[0.7, 1.2], [0.8, 1.4], [1, 1.8]] },
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.90, concludent: true, text: "eFAST: fără glisaj pleural pe dreapta. Fără lichid în abdomen. Fără lichid în pericard." },
        { stadii: [0], sansa: 0.10, concludent: false, text: "eFAST: glisaj pleural greu de evaluat pe dreapta, din cauza emfizemului. Fără lichid în abdomen. Fără lichid în pericard." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "eFAST: glisaj pleural absent pe toată dreapta. Fără lichid în abdomen. Fără lichid în pericard." },
        { stadii: [0], dupaDren: true, sansa: 1, concludent: true, text: "eFAST: glisaj pleural prezent pe ambele părți. Fără lichid în abdomen. Fără lichid în pericard." },
        { stadii: [1, 2], dupaDren: true, sansa: 1, concludent: true, text: "eFAST: glisaj pleural prezent, redus pe dreapta. Fără lichid în abdomen. Fără lichid în pericard." }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Pneumotorax drept moderat, fracturi de coaste 5–7 drepte. Abdomen fără leziuni." },
        { stadii: [1], sansa: 1, concludent: true, text: "Pneumotorax drept complet, mediastin împins spre stânga. Abdomen fără leziuni." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0, 1, 2], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună, plămân drept reexpansionat aproape complet. Fracturi de coaste 5–7 drepte. Abdomen fără leziuni." }  // agravat și critic: review 2, aprobat de autor
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0], sansa: 0.65, concludent: true, text: "Pneumotorax drept moderat, fracturi de coaste 5–7 drepte." },
        { stadii: [0], sansa: 0.35, concludent: false, text: "Emfizem subcutanat drept. Marginea plămânului nu se vede clar." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Pneumotorax drept complet, mediastin împins spre stânga." },
        { stadii: [0], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună, plămân drept reexpansionat." },
        { stadii: [1, 2], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună, plămân drept reexpansionat aproape complet." }  // review 2, aprobat de autor
      ]
    },
    diagnostic: "Pneumotorax traumatic",
    prezumtiv: { corect: "pneumotorax", acceptabil: ["traumatism-toracic"] },
    stabilizare: { sange: 0, factor: 1 },  // factor: lichidele nu ajută (review, aprobat de autor)
    internare: { pat: 1, ati: 0.9 },
    pleurostomie: {
      rezultat: [
        "Iese aer. Respirația devine mai ușoară.",
        "Aer sub presiune. Respirația se ameliorează imediat.",
        "Aer sub presiune. Respirația se ameliorează imediat."
      ],
      riscComplicatii: [0.15, 0.25, 0.25],  // decizia autorului; critic: review 2, aprobat de autor
      riscDeces: [0.01, 0.03, 0.03],     // decizia autorului; critic: review 2, aprobat de autor
      amelioreaza: true,
      factorRisc: 0.09                   // aprobat de autor: cam 6% agravări până dimineața
    },
    scor: { internatNeoperat: [1, 0.8, 0.4], operat: 0.5, operatCuComplicatii: 0.25 },
    operatie: {
      nume: "Pleurostomă",               // decizia autorului
      pleurostoma: true,
      tip: "mica",
      durata: 15,                        // decizia autorului
      sange: 0,
      riscComplicatii: 0.15,             // decizia autorului
      riscDeces: 0.01,                   // decizia autorului
      postoperator: "pat",
      dupaDren: {                        // operat cu drenul montat
        nume: "Toracotomie exploratorie, fără gest necesar",
        tip: "mare",
        durata: 90,
        sange: 1,
        riscComplicatii: 0.35,
        riscDeces: 0.08,
        riscComplicatiiStadiu: [0, 0.10, 0.45],
        riscDecesStadiu: [0, 0.02, 0.14],
        postoperator: "ati",
        pleurostoma: false
      }
    },
    // pleurostoma în sală, ca în UPU: complicații 15%, 25%, 25%; deces 1%, 3%, 3%
    riscComplicatiiStadiu: [0, 0.10, 0.10],
    riscDecesStadiu: [0, 0.02, 0.02],
    lectie: "Pleurostoma este tratamentul. Dacă examenul clinic este clar, nu aștepta imagistica. Pneumotoraxul sufocant cere decompresie imediată, fără radiografie." // review, aprobat de autor
  },

  {
    id: "hemotorax",
    varsta: [18, 65],
    gravitate: 2,
    tratament: "pleurostoma",
    motiv: [
      "Plagă înjunghiată în partea stângă a toracelui, acum o oră. Durere la respirație.",
      "Cădere de la 2 metri, pe partea stângă, acum 3 ore. Durere toracică și oboseală la efort mic."
    ],
    stadii: [
      {
        semne: { TA: "120/75", AV: 104, temp: 36.6, SpO2: 93 },
        examen: "Murmur diminuat la baza stângă, cu matitate. Abdomen suplu, nedureros.",
        dupaDren: {
          semne: { TA: "120/75", AV: 90, temp: 36.6, SpO2: 97 },
          examen: "Murmur prezent bilateral. Eliminarea pe dren scade. Abdomen suplu, nedureros."
        },
        sansaAgravare: 0.0275            // decizia autorului, 20% în 4 ore
      },
      {
        semne: { TA: "100/60", AV: 122, temp: 36.3, SpO2: 88 },
        examen: "Murmur absent în jumătatea inferioară stângă, matitate întinsă. Paloare. Abdomen suplu.",
        dupaDren: {
          semne: { TA: "110/65", AV: 108, temp: 36.3, SpO2: 94 },
          examen: "Murmur diminuat la baza stângă. Eliminare moderată pe dren. Paloare. Abdomen suplu."
        },
        sansaAgravare: 0.095             // decizia autorului, 55% în 4 ore
      },
      {
        semne: { TA: "75/45", AV: 142, temp: 35.8, SpO2: 80 },
        examen: "Murmur absent pe stânga, matitate completă, extremități reci, agitație.",
        dupaDren: {
          semne: { TA: "85/50", AV: 128, temp: 35.8, SpO2: 89 },
          examen: "Eliminare continuă pe dren, extremități reci. Murmur slab pe stânga."
        },
        sansaAgravare: 0.1591            // decizia autorului, 75% în 4 ore
      }
    ],
    investigatie: {
      analize: [
        { nume: "Hemoglobină", valori: [[11, 14.5], [9.5, 12.5], [8, 11]] },
        { nume: "Lactat", valori: [[1.3, 2.8], [2.8, 5], [5, 10]] },
        { nume: "Uree", valori: [[18, 45], [20, 50], [25, 60]] },
        { nume: "Creatinină", valori: [[0.7, 1.2], [0.8, 1.4], [1, 1.8]] },
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] }
      ],
      ecografie: [                       // șansele: aprobate de autor
        { stadii: [0], sansa: 0.90, concludent: true, text: "eFAST: lichid pleural stâng în cantitate medie. Fără lichid în abdomen. Fără lichid în pericard." },
        { stadii: [0], sansa: 0.10, concludent: false, text: "eFAST: lichid pleural stâng, cantitate greu de estimat. Etajul abdominal superior nu se vede bine. Fără lichid în pericard." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "eFAST: lichid pleural stâng în cantitate mare. Fără lichid în abdomen. Fără lichid în pericard." },
        { stadii: [0, 1], dupaDren: true, sansa: 1, concludent: true, text: "eFAST: puțin lichid pleural rezidual în stânga. Fără lichid în abdomen. Fără lichid în pericard." },
        { stadii: [2], dupaDren: true, sansa: 1, concludent: true, text: "eFAST: lichid pleural stâng, care se reface după dren. Fără lichid în abdomen. Fără lichid în pericard." }  // aprobat de autor
      ],
      ct: [
        { stadii: [0], sansa: 0.95, concludent: true, text: "Hemotorax stâng moderat. Fără semne de leziune diafragmatică. Fără lichid în abdomen." },
        { stadii: [0], sansa: 0.05, concludent: false, text: "Lichid pleural stâng. Diafragmul nu poate fi evaluat. Fără lichid vizibil în abdomen." },
        { stadii: [1], sansa: 1, concludent: true, text: "Hemotorax stâng mare, plămân colabat la bază. Fără lichid în abdomen." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0, 1], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună, lichid pleural rezidual puțin. Fără semne de leziune diafragmatică. Abdomen fără leziuni." },
        { stadii: [2], dupaDren: true, sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }  // aprobat de autor
      ]
    },
    radiografii: {                       // șansele: aprobate de autor
      torace: [
        { stadii: [0], sansa: 0.75, concludent: true, text: "Lichid pleural stâng în cantitate medie." },
        { stadii: [0], sansa: 0.25, concludent: false, text: "Baza stângă mai puțin transparentă. Lichidul nu se poate estima." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Lichid pleural stâng în cantitate mare, plămân colabat la bază." },
        { stadii: [0, 1], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună, lichid pleural rezidual puțin." },
        { stadii: [2], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună. Lichid pleural stâng în cantitate medie." }  // aprobat de autor
      ]
    },
    diagnostic: "Hemotorax traumatic",
    prezumtiv: { corect: "hemotorax", acceptabil: ["traumatism-toracic"] },
    stabilizare: { sange: 1, factor: 0.7 },  // factor: review 2, aprobat de autor
    internare: { pat: 1, ati: 0.9 },
    pleurostomie: {
      rezultat: [                        // pe stadii, aprobat de autor
        "600 ml de sânge, apoi eliminarea scade.",
        "1.000 ml de sânge, apoi eliminarea scade.",
        "1.600 ml de sânge, eliminarea continuă."
      ],
      riscComplicatii: [0.15, 0.25, 0.25],  // decizia autorului; critic: review 2, aprobat de autor
      riscDeces: [0.01, 0.03, 0.03],     // decizia autorului; critic: review 2, aprobat de autor
      amelioreaza: [true, true, false],  // la critic sângerarea continuă, deci se operează (review, aprobat de autor)
      factorRisc: [0.15, 0.15, 0.6]      // aprobat de autor: cam 10% agravări până dimineața; la critic, 60% din riscul fără dren
    },
    scor: { internatNeoperat: [1, 0.8, 0.4], operat: [0.5, 0.5, 1], operatCuComplicatii: [0.25, 0.25, 0.6] },
    operatie: {
      nume: "Pleurostomă",               // decizia autorului
      pleurostoma: true,
      tip: "mica",
      durata: 15,                        // decizia autorului
      sange: 0,
      riscComplicatii: 0.15,             // decizia autorului
      riscDeces: 0.01,                   // decizia autorului
      postoperator: "pat",
      dupaDren: {                        // operat cu drenul montat
        nume: "Toracotomie exploratorie, fără gest necesar",
        tip: "mare",
        durata: 90,
        sange: 2,
        riscComplicatii: 0.35,
        riscDeces: 0.08,
        postoperator: "ati",
        pleurostoma: false
      },
      critic: {                          // review, aprobat de autor
        nume: "Toracotomie de hemostază",
        tip: "mare",
        durata: 90,
        sange: 2,
        riscComplicatii: 0.15,
        riscDeces: 0.01,
        postoperator: "ati",
        pleurostoma: false
      }
    },
    // cu riscul de bază: 15%, 25% la pleurostoma în sală; la critic, toracotomia de hemostază: complicații 60%, deces 25% (review 2, aprobat de autor)
    riscComplicatiiStadiu: [0, 0.10, 0.45],
    riscDecesStadiu: [0, 0.02, 0.24],
    lectie: "Cele mai multe hemotoraxuri se rezolvă cu pleurostomă. Se face toracotomie de hemostază la instabilitate prin sângerare toracică, la peste 1.500 ml la montare sau la peste 200 ml pe oră, timp de 2–4 ore. Debitul singur poate înșela." // review, aprobat de autor
  },

  {
    id: "fracturi-costale",
    varsta: [40, 82],
    gravitate: 1,
    tratament: "conservator",
    motiv: [
      "Cădere în baie, aseară, pe partea stângă. Durere la fiecare respirație.",
      "Lovitură în volan, într-un accident, acum 2 ore. Durere toracică la respirație."
    ],
    stadii: [
      {
        semne: { TA: "140/80", AV: 94, temp: 36.8, SpO2: 93 },
        examen: "Durere și crepitații la coastele 6–8 stângi. Murmur prezent bilateral, mai slab pe stânga, respirație superficială. Abdomen suplu.",
        sansaAgravare: 0.0013            // decizia autorului, 1% în 4 ore
      },
      {
        semne: { TA: "125/70", AV: 110, temp: 38.3, SpO2: 89 },
        examen: "Respirație superficială și rapidă, raluri la baza stângă, tuse ineficientă. Abdomen suplu.",
        sansaAgravare: 0.0201            // decizia autorului, 15% în 4 ore
      },
      {
        semne: { TA: "95/55", AV: 128, temp: 38.9, SpO2: 82 },
        examen: "Epuizare respiratorie, raluri întinse pe stânga, confuzie.",
        sansaAgravare: 0.0353            // decizia autorului, 25% în 4 ore
      }
    ],
    investigatie: {
      analize: [
        { nume: "Hemoglobină", valori: [[12, 15.5], [11.5, 15], [11, 14.5]] },
        { nume: "Lactat", valori: [[0.9, 2], [1.8, 3.6], [3.6, 7]] },
        { nume: "pH", valori: [[7.36, 7.44], [7.28, 7.38], [7.08, 7.26]] },   // hipoventilație: acidoză respiratorie
        { nume: "Bicarbonat", valori: [[22, 27], [22, 28], [20, 27]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.7, concludent: false, text: "eFAST: glisaj pleural prezent pe ambele părți. Fără lichid pleural sau abdominal. Fără lichid în pericard." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "eFAST: glisaj pleural prezent, lamă pleurală fină în stânga. Fără lichid în abdomen. Fără lichid în pericard." },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "eFAST: glisaj pleural prezent, condensare la baza stângă. Fără lichid în abdomen. Fără lichid în pericard." }
      ],
      ct: [
        { stadii: [0], sansa: 0.95, concludent: true, text: "Fracturi de coaste 6–8 stângi, fără deplasare, mică zonă de contuzie pulmonară. Fără aer sau lichid pleural." },
        { stadii: [0], sansa: 0.05, concludent: false, text: "Fracturi costale stângi. Lamă pleurală fină, greu de deosebit de contuzie." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Fracturi de coaste 6–8 stângi, contuzie pulmonară întinsă, cu condensare la bază. Fără pneumotorax." }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0], sansa: 0.50, concludent: true, text: "Fracturi de coaste 6–8 stângi. Fără pneumotorax, fără lichid pleural." },
        { stadii: [0], sansa: 0.25, concludent: false, text: "Fracturi costale stângi. Baza stângă este greu de evaluat." },
        { stadii: [0], sansa: 0.25, concludent: false, text: "Fără fracturi costale vizibile. Fără pneumotorax, fără lichid pleural." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Fracturi de coaste 6–8 stângi, condensare la baza stângă. Fără pneumotorax." }
      ]
    },
    diagnostic: "Fracturi costale cu contuzie pulmonară",
    prezumtiv: { corect: "fracturi-costale", acceptabil: ["traumatism-toracic"] },
    stabilizare: { sange: 0, factor: 0.8 },  // factor: review, aprobat de autor
    internare: { pat: 0.4, ati: 0.25 },
    scor: { internatNeoperat: [1, 0.7, 0.3], operat: 0.4, operatCuComplicatii: 0.2 },
    operatie: {
      nume: "Toracotomie exploratorie, fără gest necesar",
      tip: "mare",
      durata: 90,
      sange: 1,
      riscComplicatii: 0.35,
      riscDeces: 0.08,
      postoperator: "ati"
    },
    lectie: "Murmurul slab poate veni doar din durere. Fără aer sau lichid pleural, tratamentul este analgezia și supravegherea, nu pleurostoma. Aici nu se operează. Fixarea se discută la volet costal sau la fracturi multiple, mult deplasate."
  },

  {
    id: "contuzie-hepatica",
    varsta: [18, 60],
    gravitate: 2,
    tratament: "conservator",
    motiv: [
      "Accident rutier acum 2 ore, cu centura pusă. Durere în hipocondrul drept.",
      "Cădere de la 2 metri, pe partea dreaptă, acum 3 ore. Durere sub coastele drepte."
    ],
    stadii: [
      {
        semne: { TA: "120/75", AV: 98, temp: 36.7, SpO2: 98 },
        examen: "Durere la palpare în hipocondrul drept, echimoză pe flancul drept. Fără apărare. Murmur prezent bilateral.",
        sansaAgravare: 0.0064            // decizia autorului, 5% în 4 ore
      },
      {
        semne: { TA: "100/60", AV: 120, temp: 36.3, SpO2: 96 },
        examen: "Durere abdominală difuză, apărare în dreapta. Paloare, transpirații.",
        sansaAgravare: 0.0353            // decizia autorului, 25% în 4 ore
      },
      {
        semne: { TA: "70/40", AV: 142, temp: 35.6, SpO2: 91 },
        examen: "Abdomen destins, extremități reci, obnubilare.",
        sansaAgravare: 0.095             // decizia autorului, 55% în 4 ore
      }
    ],
    investigatie: {
      analize: [
        { nume: "Hemoglobină", valori: [[11, 14.5], [9.5, 12.5], [8, 11]] },
        { nume: "Lactat", valori: [[1.2, 2.6], [2.6, 4.8], [4.8, 10]] },
        { nume: "AST", valori: [[120, 600], [250, 1200], [300, 1500]] },
        { nume: "ALT", valori: [[100, 550], [220, 1100], [280, 1400]] },
        { nume: "Uree", valori: [[18, 45], [20, 50], [25, 60]] },
        { nume: "Creatinină", valori: [[0.7, 1.2], [0.8, 1.4], [1, 1.8]] },
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] }
      ],
      ecografie: [                       // lămurește cazul la 50%, stabil și agravat (decizia autorului)
        { stadii: [0], sansa: 0.5, concludent: true, text: "eFAST: zonă neomogenă în lobul hepatic drept, cu puțin lichid perihepatic. Fără pneumotorax. Fără lichid în pericard." },
        { stadii: [0], sansa: 0.2, concludent: false, text: "eFAST: puțin lichid perihepatic. Fără pneumotorax. Fără lichid în pericard." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "eFAST: fără lichid liber evident, examinare limitată. Fără pneumotorax. Fără lichid în pericard." },
        { stadii: [1], sansa: 0.5, concludent: true, text: "eFAST: zonă neomogenă în lobul hepatic drept, lichid perihepatic și în pelvis. Fără pneumotorax. Fără lichid în pericard." },
        { stadii: [1], sansa: 0.5, concludent: false, text: "eFAST: lichid perihepatic și în pelvis. Fără pneumotorax. Fără lichid în pericard." },
        { stadii: [2], sansa: 1, concludent: true, text: "eFAST: lichid în toate cadranele. Fără pneumotorax. Fără lichid în pericard." }
      ],
      ct: [
        { stadii: [0], sansa: 0.90, concludent: true, text: "Lacerație hepatică de 3 cm, fără extravazare. Puțin lichid perihepatic." },
        { stadii: [0], sansa: 0.10, concludent: false, text: "Lichid perihepatic fin. Zonă hepatică neomogenă, greu de caracterizat." },
        { stadii: [1], sansa: 1, concludent: true, text: "Lacerație hepatică de 3 cm, cu mai mult lichid, perihepatic și în pelvis. Fără extravazare arterială evidentă." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    diagnostic: "Contuzie hepatică",
    prezumtiv: { corect: "contuzie-hepatica", acceptabil: ["traumatism-abdominal", "hemoperitoneu"] },
    stabilizare: { sange: 1, factor: [0.4, 0.7, 0.7] },  // factor: review, aprobat de autor
    internare: { pat: 0.85, ati: 0.65 }, // ati: aprobat de autor, cam 11% agravări până dimineața
    scor: { internatNeoperat: [1, 0.4, 0.2], internatPeSectie: [1, 0.3, 0.2], operat: [0.5, 1, 1], operatCuComplicatii: [0.25, 0.6, 0.6] },
    riscComplicatiiStadiu: [0, 0.15, 0.35],  // decizia autorului: cu riscul de bază, 15%, 30%, 50%
    riscDecesStadiu: [0, 0.17, 0.57],    // decizia autorului: cu riscul de bază, 3%, 20%, 60%
    operatie: {
      nume: "Hemostază hepatică și packing",
      tip: "mare",
      durata: 100,
      sange: 2,                          // decizia autorului: cel mult 2 U la operație
      riscComplicatii: 0.15,             // decizia autorului
      riscDeces: 0.03,                   // decizia autorului
      postoperator: "ati"
    },
    lectie: "La pacientul stabil, contuzia hepatică se supraveghează, de preferat la ATI. Dacă devine instabil, se operează: spitalul nu are embolizare."
  },

  {
    id: "toraco-abdominal",
    varsta: [18, 58],
    gravitate: 3,
    motiv: [
      "Accident de motocicletă acum 45 de minute, lovitură pe partea stângă. Lipsă de aer și dureri abdominale.",
      "Strivire între două utilaje acum o oră, pe partea stângă. Respirație grea, durere sub coaste."
    ],
    stadii: [
      {
        semne: { TA: "110/70", AV: 106, temp: 36.4, SpO2: 89 },
        examen: "Murmur absent la baza stângă, emfizem subcutanat. Apărare în hipocondrul stâng. Paloare.",
        dupaDren: {
          semne: { TA: "110/70", AV: 100, temp: 36.4, SpO2: 95 },
          examen: "Murmur prezent bilateral. Apărarea din hipocondrul stâng persistă. Paloare."
        },
        sansaAgravare: 0.083             // decizia autorului, 50% în 4 ore
      },
      {
        semne: { TA: "85/50", AV: 134, temp: 36, SpO2: 83 },
        examen: "Murmur absent pe stânga, dispnee severă. Abdomen destins, dureros difuz. Transpirații reci.",
        dupaDren: {
          semne: { TA: "85/50", AV: 130, temp: 36, SpO2: 92 },
          examen: "Respirație ameliorată, murmur prezent. Abdomen destins, dureros difuz. Transpirații reci."
        },
        sansaAgravare: 0.1724            // decizia autorului, 78% în 4 ore
      },
      {
        semne: { TA: "55/30", AV: 150, temp: 35.1, SpO2: 72 },
        examen: "Murmur absent pe stânga, cianoză, abdomen în tensiune, puls periferic abia perceptibil.",
        dupaDren: {
          semne: { TA: "65/35", AV: 146, temp: 35.1, SpO2: 86 },
          examen: "Murmur slab pe stânga. Abdomen în tensiune, puls periferic abia perceptibil."
        },
        sansaAgravare: 0.2707            // decizia autorului, 92% în 4 ore
      }
    ],
    investigatie: {
      analize: [
        { nume: "Hemoglobină", valori: [[10.5, 14], [8.5, 12], [7, 10.5]] },
        { nume: "Lactat", valori: [[2, 3.8], [3.8, 6.5], [6.5, 13]] },
        { nume: "Uree", valori: [[18, 45], [20, 50], [25, 60]] },
        { nume: "Creatinină", valori: [[0.7, 1.2], [0.8, 1.4], [1, 1.8]] },
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] }
      ],
      ecografie: [                       // ruptura de splină se vede la peste 75% dintre pacienții stabili (decizia autorului)
        { stadii: [0], sansa: 0.8, concludent: true, text: "eFAST: fără glisaj pleural în stânga, lichid pleural stâng. Splină neomogenă, cu contur neregulat, și lichid perisplenic. Fără lichid în pericard." },
        { stadii: [0], sansa: 0.2, concludent: false, text: "eFAST: fără glisaj pleural în stânga, lichid pleural stâng. Etajul abdominal superior nu se vede bine. Fără lichid în pericard." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "eFAST: fără glisaj pleural în stânga, lichid pleural stâng și lichid în toate cadranele abdominale. Fără lichid în pericard." },
        { stadii: [0], dupaDren: true, sansa: 0.8, concludent: true, text: "eFAST: glisaj pleural prezent în stânga. Splină neomogenă, cu contur neregulat, lichid perisplenic și în pelvis. Fără lichid în pericard." },
        { stadii: [0], dupaDren: true, sansa: 0.2, concludent: false, text: "eFAST: glisaj pleural prezent în stânga. Lichid în pelvis. Etajul abdominal superior nu se vede bine. Fără lichid în pericard." },
        { stadii: [1, 2], dupaDren: true, sansa: 1, concludent: true, text: "eFAST: glisaj pleural prezent în stânga. Lichid în toate cadranele abdominale. Fără lichid în pericard." }
      ],
      ct: [
        { stadii: [0], sansa: 0.90, concludent: true, text: "Hemopneumotorax stâng, fracturi de coaste 7–10. Ruptură splenică cu extravazare, lichid liber în cantitate medie." },
        { stadii: [0], sansa: 0.10, concludent: false, text: "Hemopneumotorax stâng. Lichid perisplenic, splină greu de evaluat din cauza mișcărilor respiratorii." },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună, plămân stâng reexpansionat. Ruptură splenică cu extravazare, lichid liber în cantitate medie." },
        { stadii: [1, 2], dupaDren: true, sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0, 1, 2], sansa: 1, concludent: false, text: "Pneumotorax și lichid pleural în stânga, fracturi de coaste 7–10." },
        { stadii: [0, 1, 2], dupaDren: true, sansa: 1, concludent: false, text: "Dren în poziție bună, plămân stâng reexpansionat. Fracturi de coaste 7–10." }
      ]
    },
    diagnostic: "Hemopneumotorax stâng și ruptură de splină",
    prezumtiv: { corect: "toraco-abdominal", acceptabil: ["traumatism-toraco-abdominal", "hemoperitoneu", "traumatism-abdominal", "splina"] },
    stabilizare: { sange: 2, factor: 0.7 },  // factor: review, aprobat de autor
    internare: { pat: 1, ati: 0.9 },
    pleurostomie: {
      rezultat: "Aer și 300 ml de sânge. Respirația se ameliorează, abdomenul rămâne dureros.",
      riscComplicatii: [0.15, 0.25, 0.25],
      riscDeces: [0.01, 0.03, 0.03],
      factorRisc: 0.8                    // aprobat de autor; cu noua evoluție, 42% în 4 ore după dren
    },
    riscDecesStadiu: [0, 0.08, 0.25],    // aprobat de autor: cu riscul de bază, 16% agravat, 33% critic
    operatie: {
      nume: "Splenectomie de hemostază",
      tip: "mare",
      durata: 110,                       // aprobat de autor
      sange: 2,                          // decizia autorului: cel mult 2 U la operație
      riscComplicatii: 0.3,
      riscDeces: 0.08,
      postoperator: "ati"
    },
    lectie: "Primul gest este pleurostoma. Apoi abdomenul decide: stabil, continuă investigațiile; instabil, direct în sală."
  },

  {
    id: "plaga-toraco-abdominala",
    varsta: [18, 55],
    gravitate: 3,
    motiv: [
      "Plagă înjunghiată sub coastele stângi, acum o oră. Durere la respirație și în epigastru.",
      "Plagă înjunghiată în partea stângă a toracelui, jos, acum 40 de minute. Durere la respirație."
    ],
    stadii: [
      {
        semne: { TA: "125/75", AV: 102, temp: 36.7, SpO2: 92 },
        examen: "Murmur diminuat la baza stângă. Durere și apărare discretă în hipocondrul stâng.",
        dupaDren: {
          semne: { TA: "125/75", AV: 94, temp: 36.7, SpO2: 97 },
          examen: "Murmur prezent bilateral. Durerea și apărarea din hipocondrul stâng persistă."
        },
        sansaAgravare: 0.075             // review, aprobat de autor
      },
      {
        semne: { TA: "105/60", AV: 122, temp: 37.9, SpO2: 86 },
        examen: "Murmur absent la baza stângă. Contractură în etajul abdominal superior.",
        dupaDren: {
          semne: { TA: "105/60", AV: 118, temp: 37.9, SpO2: 94 },
          examen: "Murmur prezent bilateral. Contractură în etajul abdominal superior."
        },
        sansaAgravare: 0.16              // decizia autorului
      },
      {
        semne: { TA: "75/45", AV: 142, temp: 38.4, SpO2: 78 },
        examen: "Murmur absent pe stânga, cianoză. Contractură generalizată, extremități reci.",
        dupaDren: {
          semne: { TA: "80/45", AV: 138, temp: 38.4, SpO2: 88 },
          examen: "Murmur slab pe stânga. Contractură generalizată, extremități reci."
        },
        sansaAgravare: 0.25              // decizia autorului
      }
    ],
    investigatie: {
      analize: [
        { nume: "Hemoglobină", valori: [[11, 14.5], [9.5, 12.5], [7.5, 10.5]] },
        { nume: "Lactat", valori: [[1.3, 2.8], [2.8, 5], [5, 10]] },
        { nume: "Uree", valori: [[18, 45], [20, 50], [25, 60]] },
        { nume: "Creatinină", valori: [[0.7, 1.2], [0.8, 1.4], [1, 1.8]] },
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.6, concludent: false, text: "eFAST: puțin lichid pleural stâng, glisaj absent la vârf. Lichid perisplenic fin. Fără lichid în pericard." },
        { stadii: [0], sansa: 0.4, concludent: false, text: "eFAST: puțin lichid pleural stâng, glisaj absent la vârf. Fără lichid vizibil în abdomen. Fără lichid în pericard." },
        { stadii: [1, 2], sansa: 0.85, concludent: true, text: "eFAST: fără glisaj pleural în stânga, lichid pleural stâng. Lichid în etajul abdominal superior și gaz liber în fața ficatului. Fără lichid în pericard." },
        { stadii: [1, 2], sansa: 0.15, concludent: false, text: "eFAST: fără glisaj pleural în stânga, lichid pleural stâng. Lichid în etajul abdominal superior, fără o cauză vizibilă. Fără lichid în pericard." },
        { stadii: [0], dupaDren: true, sansa: 0.6, concludent: false, text: "eFAST: glisaj pleural prezent în stânga. Lichid perisplenic fin. Fără lichid în pericard." },
        { stadii: [0], dupaDren: true, sansa: 0.4, concludent: false, text: "eFAST: glisaj pleural prezent în stânga. Fără lichid vizibil în abdomen. Fără lichid în pericard." },
        { stadii: [1, 2], dupaDren: true, sansa: 0.85, concludent: true, text: "eFAST: glisaj pleural prezent în stânga. Lichid în etajul abdominal superior și gaz liber în fața ficatului. Fără lichid în pericard." },
        { stadii: [1, 2], dupaDren: true, sansa: 0.15, concludent: false, text: "eFAST: glisaj pleural prezent în stânga. Lichid în etajul abdominal superior, fără o cauză vizibilă. Fără lichid în pericard." }
      ],
      ct: [
        { stadii: [0], sansa: 0.6, concludent: true, text: "Hemopneumotorax stâng mic. Bule de gaz sub diafragm și lichid în jurul stomacului." },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Hemopneumotorax stâng mic. Diafragmul nu poate fi evaluat. Lichid perisplenic fin." },
        { stadii: [1], sansa: 1, concludent: true, text: "Hemopneumotorax stâng. Pneumoperitoneu și lichid liber în etajul abdominal superior." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0], dupaDren: true, sansa: 0.6, concludent: true, text: "Dren în poziție bună. Bule de gaz sub diafragm și lichid în jurul stomacului." },
        { stadii: [0], dupaDren: true, sansa: 0.4, concludent: false, text: "Dren în poziție bună. Diafragmul nu poate fi evaluat. Lichid perisplenic fin." },
        { stadii: [1], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună. Pneumoperitoneu și lichid liber în etajul abdominal superior." },
        { stadii: [2], dupaDren: true, sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0], sansa: 0.3, concludent: true, text: "Pneumotorax stâng mic, puțin lichid pleural. Gaz sub diafragm." },
        { stadii: [0], sansa: 0.7, concludent: false, text: "Pneumotorax stâng mic, puțin lichid pleural." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Pneumotorax și lichid pleural în stânga. Gaz sub diafragm." },
        { stadii: [0], dupaDren: true, sansa: 0.3, concludent: true, text: "Dren în poziție bună. Gaz sub diafragm." },
        { stadii: [0], dupaDren: true, sansa: 0.7, concludent: false, text: "Dren în poziție bună, plămân reexpansionat." },
        { stadii: [1, 2], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună. Gaz sub diafragm." }
      ],
      abdomen: [                         // aprobat de autor
        { stadii: [0], sansa: 0.2, concludent: true, text: "Gaz liber sub diafragm." },
        { stadii: [0], sansa: 0.8, concludent: false, text: "Nu se vede gaz liber." },
        { stadii: [1, 2], sansa: 0.6, concludent: true, text: "Gaz liber sub diafragm." },
        { stadii: [1, 2], sansa: 0.4, concludent: false, text: "Nu se vede gaz liber." },
        { stadii: [0], dupaDren: true, sansa: 0.2, concludent: true, text: "Gaz liber sub diafragm." },
        { stadii: [0], dupaDren: true, sansa: 0.8, concludent: false, text: "Nu se vede gaz liber." },
        { stadii: [1, 2], dupaDren: true, sansa: 0.6, concludent: true, text: "Gaz liber sub diafragm." },
        { stadii: [1, 2], dupaDren: true, sansa: 0.4, concludent: false, text: "Nu se vede gaz liber." }
      ]
    },
    radiografiiLegate: true,             // review, aprobat de autor: cele două radiografii și CT-ul nu se contrazic
    diagnostic: "Plagă toraco-abdominală cu leziune de diafragm și stomac",
    prezumtiv: { corect: "plaga-toraco-abdominala", acceptabil: ["traumatism-toraco-abdominal", "peritonita", "hemoperitoneu", "traumatism-abdominal"] },
    stabilizare: { sange: 1 },
    internare: { pat: 0.9, ati: 0.8 },
    pleurostomie: {
      rezultat: "Aer și 200 ml de sânge. Durerea abdominală persistă.",
      riscComplicatii: [0.15, 0.25, 0.25],
      riscDeces: [0.01, 0.03, 0.03],
      factorRisc: 0.6
    },
    operatie: {
      nume: "Laparotomie, sutură gastrică și de diafragm",
      tip: "mare",
      durata: 120,                       // decizia autorului
      sange: 1,
      riscComplicatii: 0.18,             // decizia autorului
      riscDeces: 0.05,                   // decizia autorului
      postoperator: "ati"                // decizia autorului
    },
    lectie: "O plagă joasă a toracelui poate ajunge în abdomen. După pleurostomă, abdomenul dureros cere investigații sau operație. CT-ul normal nu exclude leziunea de diafragm." // ultima propoziție: aprobată de autor
  },

  // ------------------------------------------------ Cazuri ale altor specialități, trimise la consult chirurgical

  {
    id: "infarct",
    varsta: [52, 82],
    gravitate: 3,
    tratament: "consult",
    consult: ["cardiologie"],            // oricare dintre ele preia pacientul
    motiv: [
      "Durere epigastrică de 3 ore, cu greață și transpirații. Tratament pentru hipertensiune.",
      "Durere epigastrică apărută după masă, cu o vărsătură și stare de slăbiciune."
    ],
    stadii: [
      {
        semne: { TA: "110/70", AV: 58, temp: 36.6, SpO2: 96 },
        examen: "Epigastru discret sensibil, abdomen suplu, fără apărare. Tegumente palide, transpirate.",
        sansaAgravare: 0.03              // 22% în 4 ore (review, aprobat de autor)
      },
      {
        semne: { TA: "90/60", AV: 48, temp: 36.5, SpO2: 93 },
        examen: "Abdomen suplu. Extremități reci, jugulare pline, amețeală la ridicare.",
        sansaAgravare: 0.083
      },
      {
        semne: { TA: "70/40", AV: 40, temp: 36.2, SpO2: 88 },
        examen: "Confuzie, tegumente marmorate, puls filiform. Abdomen suplu.",
        sansaAgravare: 0.134
      }
    ],
    investigatie: {
      analize: [
        { nume: "Troponină", valori: [[60, 900], [400, 4000], [1500, 12000]] },
        { nume: "CK-MB", valori: [[10, 60], [60, 220], [120, 400]] },
        { nume: "Leucocite", valori: [[8000, 14000], [9000, 16000], [11000, 20000]] },
        { nume: "Glicemie", valori: [[110, 220], [130, 260], [150, 320]] },
        { nume: "Lactat", valori: [[1, 2.4], [2.4, 5], [5, 10]] },
        { nume: "Uree", valori: [[18, 45], [20, 50], [25, 60]] },
        { nume: "Creatinină", valori: [[0.7, 1.2], [0.8, 1.4], [1, 1.8]] },
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.7, concludent: false, text: "Fără lichid în abdomen. Ficat și pancreas fără modificări. Colecistul se vede parțial." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Câțiva calculi veziculari mici, perete subțire. Fără lichid în abdomen." },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "Fără lichid în abdomen. Vena cavă inferioară dilatată." }
      ],
      ct: [
        { stadii: [0, 1, 2], sansa: 1, concludent: true, text: "Fără gaz liber, fără lichid. Organe abdominale fără leziuni acute." }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [1, 2], sansa: 1, concludent: false, text: "Siluetă cardiacă la limita superioară. Fără gaz sub diafragm." }
      ]
    },
    diagnostic: "Infarct miocardic inferior",
    prezumtiv: { corect: "infarct", acceptabil: ["abdomen-acut", "nechirurgical"] },
    stabilizare: { sange: 0, factor: [0.8, 1, 1] },  // jugulare pline: lichidele nu ajută (review 2, aprobat de autor)
    internare: { pat: 0.8, ati: 0.5 },   // pe chirurgie, fără tratamentul bolii
    scor: {
      internatNeoperat: [0.3, 0.15, 0.05],
      operat: [0.1, 0.1, 0],             // critic: review 2, aprobat de autor
      operatCuComplicatii: [0.05, 0.05, 0]
    },
    operatie: {
      nume: "Laparotomie exploratorie, fără leziuni abdominale",
      tip: "mare",
      durata: 60,
      sange: 0,
      riscComplicatii: 0.35,
      riscDeces: 0.2,
      postoperator: "ati"
    },
    riscDecesStadiu: [0, 0.03, 0.40],    // review, aprobat de autor: cu riscul de bază, 60% la critic
    lectie: "Orice durere epigastrică la un adult cu risc cere ECG în primele 10 minute. Suspiciunea clinică ajunge pentru consultul de cardiologie: troponina crescută o întărește, dar una normală la început nu o exclude. Hipotensiunea cu jugulare pline și plămâni curați sugerează ventriculul drept: fără nitrați, lichide doar cu prudență."
  },
  {
    id: "insuficienta-cardiaca",
    varsta: [62, 85],
    gravitate: 2,
    tratament: "consult",
    consult: ["cardiologie", "interne"], // oricare dintre ele preia pacientul
    motiv: [
      "Durere în hipocondrul drept de 4 zile, balonare și greață. Oboseală la efort mic.",
      "Durere în hipocondrul drept, abdomen mărit de volum, glezne umflate."
    ],
    stadii: [
      {
        semne: { TA: "140/85", AV: 104, temp: 36.7, SpO2: 92 },
        examen: "Hipocondru drept sensibil, ficat palpabil, fără apărare. Edeme la glezne.",
        sansaAgravare: 0.028             // 20% în 4 ore
      },
      {
        semne: { TA: "110/70", AV: 122, temp: 36.6, SpO2: 87 },
        examen: "Hipocondru drept sensibil, abdomen destins, jugulare pline. Raluri la ambele baze.",
        sansaAgravare: 0.056
      },
      {
        semne: { TA: "80/50", AV: 136, temp: 36.4, SpO2: 80 },
        examen: "Dispnee severă, extremități reci. Abdomen destins, fără apărare.",
        sansaAgravare: 0.102
      }
    ],
    investigatie: {
      analize: [
        { nume: "Troponină", valori: [[15, 60], [30, 120], [60, 300]] },
        { nume: "AST", valori: [[25, 110], [40, 250], [300, 1800]] },
        { nume: "ALT", valori: [[25, 110], [40, 250], [300, 1900]] },
        { nume: "GGT", valori: [[50, 180], [70, 220], [90, 260]] },
        { nume: "Bilirubină totală", valori: [[1.1, 2.4], [1.5, 3.2], [2, 4.5]] },
        { nume: "Uree", valori: [[40, 90], [60, 130], [90, 190]] },
        { nume: "Creatinină", valori: [[1, 1.8], [1.4, 2.6], [2, 4]] },
        { nume: "Leucocite", valori: [[5500, 10500], [6500, 12000], [8000, 15000]] },
        { nume: "CRP", valori: [[3, 25], [8, 45], [15, 80]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.6, concludent: true, text: "Colecist cu perete de 6 mm, fără calculi. Vene hepatice dilatate, puțin lichid în jurul ficatului." },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Colecist cu perete îngroșat, fără calculi vizibili. Examinare limitată de gaze." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Vene hepatice și venă cavă inferioară mult dilatate. Colecist cu perete îngroșat, fără calculi. Lichid pleural bilateral." }
      ],
      ct: [
        { stadii: [0, 1, 2], sansa: 1, concludent: true, text: "Ficat mărit, cu captare neomogenă, vene hepatice dilatate. Colecist fără calculi. Lichid pleural bilateral." }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0], sansa: 0.7, concludent: true, text: "Cord mărit, desen vascular accentuat, puțin lichid pleural bilateral." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Cord la limita superioară. Fără gaz sub diafragm." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Cord mărit, edem pulmonar, lichid pleural bilateral." }
      ]
    },
    diagnostic: "Insuficiență cardiacă decompensată, cu ficat de stază",
    prezumtiv: { corect: "insuficienta-cardiaca", acceptabil: ["abdomen-acut", "nechirurgical"] },
    stabilizare: { sange: 0, factor: 1.3 },  // lichidele fac rău (review, aprobat de autor)
    internare: { pat: 0.7, ati: 0.4 },   // pe chirurgie, fără tratamentul bolii
    scor: {
      internatNeoperat: [0.4, 0.2, 0.05],
      operat: [0.1, 0.1, 0],             // critic: review 2, aprobat de autor
      operatCuComplicatii: [0.05, 0.05, 0]
    },
    operatie: {
      nume: "Laparoscopie exploratorie, colecist fără inflamație",
      tip: "mare",
      durata: 60,
      sange: 0,
      riscComplicatii: 0.35,
      riscDeces: 0.12,
      postoperator: "ati"
    },
    riscDecesStadiu: [0, 0.03, 0.40],    // review 2, aprobat de autor: cu riscul de bază, 52% la critic
    lectie: "Peretele colecistic îngroșat nu înseamnă mereu colecistită. Venele hepatice dilatate, edemele și lipsa inflamației arată spre inimă. Lichidele agravează congestia."
  },
  {
    id: "cetoacidoza",
    varsta: [18, 45],
    gravitate: 2,
    tratament: "consult",
    consult: ["interne"],                // oricare dintre ele preia pacientul
    motiv: [
      "Dureri abdominale difuze și vărsături de o zi. Sete intensă în ultima săptămână.",
      "Dureri abdominale și vărsături repetate de 12 ore. Slăbiciune, urinări foarte dese în ultimele zile."
    ],
    stadii: [
      {
        semne: { TA: "110/70", AV: 112, temp: 36.9, SpO2: 98 },
        examen: "Abdomen sensibil difuz, cu apărare discretă. Mucoase uscate, respirație amplă.",
        sansaAgravare: 0.044             // 30% în 4 ore
      },
      {
        semne: { TA: "95/60", AV: 126, temp: 36.8, SpO2: 98 },
        examen: "Abdomen dureros difuz, zgomote intestinale rare. Respirație amplă și rapidă, somnolență.",
        sansaAgravare: 0.077
      },
      {
        semne: { TA: "75/45", AV: 142, temp: 36.2, SpO2: 95 },
        examen: "Răspunsuri incoerente, respirație amplă, tegumente reci. Abdomen greu de evaluat.",
        sansaAgravare: 0.124
      }
    ],
    investigatie: {
      analize: [
        { nume: "pH", valori: [[7.15, 7.27], [7.02, 7.15], [6.85, 7.02]] },
        { nume: "Bicarbonat", valori: [[7, 12], [4, 8], [3, 5]] },
        { nume: "Cetone", valori: [[4, 8], [6, 10], [7, 12]] },
        { nume: "Glicemie", valori: [[380, 620], [450, 750], [550, 950]] },
        { nume: "Potasiu", valori: [[4, 5.8], [4.3, 6.4], [4.8, 7.2]] },
        { nume: "Sodiu", valori: [[126, 136], [124, 135], [122, 138]] },
        { nume: "Leucocite", valori: [[12000, 19000], [14000, 23000], [16000, 28000]] },
        { nume: "Uree", valori: [[45, 80], [60, 120], [90, 180]] },
        { nume: "Creatinină", valori: [[1.1, 1.8], [1.4, 2.6], [2, 4]] },
        { nume: "Amilază", valori: [[60, 250], [80, 320], [100, 400]] },
        { nume: "Lactat", valori: [[1.2, 2.8], [2, 4], [4, 8]] },
        { nume: "Clor", valori: [[91, 99], [91, 99], [90, 99]] }
      ],
      ecografie: [
        { stadii: [0, 1, 2], sansa: 0.7, concludent: false, text: "Stomac plin cu lichid. Fără lichid în abdomen. Colecist fără modificări." },
        { stadii: [0, 1, 2], sansa: 0.3, concludent: false, text: "Examinare limitată de gaze. Fără lichid liber vizibil." }
      ],
      ct: [
        { stadii: [0, 1, 2], sansa: 1, concludent: true, text: "Stomac destins. Apendice de calibru normal. Fără gaz liber, fără lichid." }
      ]
    },
    diagnostic: "Cetoacidoză diabetică",
    prezumtiv: { corect: "cetoacidoza", acceptabil: ["abdomen-acut", "nechirurgical"] },
    stabilizare: { sange: 0 },
    internare: { pat: 0.7, ati: 0.4 },   // pe chirurgie, fără tratamentul bolii
    scor: {
      internatNeoperat: [0.3, 0.15, 0.05],
      operat: [0.1, 0.1, 0],             // critic: review 2, aprobat de autor
      operatCuComplicatii: [0.05, 0.05, 0]
    },
    operatie: {
      nume: "Laparotomie exploratorie, fără leziuni abdominale",
      tip: "mare",
      durata: 60,
      sange: 0,
      riscComplicatii: 0.35,
      riscDeces: 0.15,
      postoperator: "ati"
    },
    lectie: "Cetoacidoza poate da dureri abdominale, apărare și leucocitoză. Glicemia, cetonele și pH-ul din gazometrie pun diagnosticul în câteva minute. Dacă acidoza e ușoară sau durerea persistă după corectarea ei, caută o cauză abdominală."
  },
  {
    id: "pneumonie",
    varsta: [35, 78],
    gravitate: 1,
    tratament: "consult",
    consult: ["interne", "infectioase"], // oricare dintre ele preia pacientul
    motiv: [
      "Durere în hipocondrul drept de 2 zile, febră și frisoane.",
      "Durere în hipocondrul drept, mai puternică la inspir, cu febră de ieri."
    ],
    stadii: [
      {
        semne: { TA: "125/75", AV: 104, temp: 38.7, SpO2: 93 },
        examen: "Hipocondru drept sensibil, fără apărare. Respirație superficială, din cauza durerii.",
        sansaAgravare: 0.013             // 10% în 4 ore
      },
      {
        semne: { TA: "105/60", AV: 120, temp: 39.2, SpO2: 88 },
        examen: "Hipocondru drept sensibil, abdomen suplu. Raluri la baza dreaptă, respirație rapidă.",
        sansaAgravare: 0.027
      },
      {
        semne: { TA: "80/45", AV: 138, temp: 39.4, SpO2: 80 },
        examen: "Dispnee severă, buze cianotice, confuzie. Abdomen suplu.",
        sansaAgravare: 0.051
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[13000, 20000], [16000, 25000], [18000, 30000]] },
        { nume: "CRP", valori: [[90, 220], [160, 320], [220, 420]] },
        { nume: "Lactat", valori: [[1, 2.4], [2.2, 4.2], [4, 8]] }
      ],
      ecografie: [
        { stadii: [0, 1, 2], sansa: 0.6, concludent: true, text: "Colecist fără calculi, cu perete subțire. Condensare la baza dreaptă, cu puțin lichid pleural." },
        { stadii: [0, 1, 2], sansa: 0.4, concludent: false, text: "Colecistul se vede greu din cauza gazelor. Fără lichid în abdomen." }
      ],
      ct: [
        { stadii: [0, 1, 2], sansa: 1, concludent: true, text: "Condensare în lobul inferior drept, puțin lichid pleural. Abdomen fără leziuni." }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0], sansa: 0.75, concludent: true, text: "Condensare la baza dreaptă. Fără gaz sub diafragm." },
        { stadii: [0], sansa: 0.15, concludent: false, text: "Baza dreaptă mai puțin transparentă, film făcut în expir." },
        { stadii: [0], sansa: 0.10, concludent: false, text: "Fără condensare vizibilă, fără gaz sub diafragm." },   // review, aprobat de autor
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Condensare întinsă la baza dreaptă, puțin lichid pleural." }
      ]
    },
    diagnostic: "Pneumonie bazală dreaptă",
    prezumtiv: { corect: "pneumonie", acceptabil: ["abdomen-acut", "nechirurgical"] },
    stabilizare: { sange: 0, factor: 0.8 },  // review, aprobat de autor
    internare: { pat: 0.6, ati: 0.4 },   // pe chirurgie, fără tratamentul bolii
    scor: {
      internatNeoperat: [0.4, 0.2, 0.05],
      operat: [0.1, 0.1, 0],             // critic: review 2, aprobat de autor
      operatCuComplicatii: [0.05, 0.05, 0]
    },
    operatie: {
      nume: "Laparoscopie exploratorie, colecist fără inflamație",
      tip: "mare",
      durata: 60,
      sange: 0,
      riscComplicatii: 0.3,
      riscDeces: 0.06,
      postoperator: "ati"
    },
    lectie: "O pneumonie de bază dreaptă poate imita o colecistită. Saturația scăzută și radiografia de torace, care durează 3 minute, fac diferența. O radiografie normală nu exclude pneumonia."
  },
  {
    id: "enterocolita",
    varsta: [18, 70],
    gravitate: 1,
    tratament: "consult",
    consult: ["infectioase"],            // oricare dintre ele preia pacientul
    motiv: [
      "Durere în fosa iliacă dreaptă de o zi, febră și greață. Scaune moi.",
      "Crampe abdominale, balonare și vărsături de o zi, cu febră. Câteva scaune apoase."
    ],
    stadii: [
      {
        semne: { TA: "115/70", AV: 100, temp: 38.3, SpO2: 98 },
        examen: "Abdomen sensibil difuz, mai ales în fosa iliacă dreaptă, fără apărare. Zgomote intestinale vii.",
        sansaAgravare: 0.0064            // 5% în 4 ore
      },
      {
        semne: { TA: "95/60", AV: 118, temp: 38.9, SpO2: 97 },
        examen: "Abdomen destins, sensibil difuz, fără apărare. Mucoase uscate, pliu cutanat persistent.",
        sansaAgravare: 0.015
      },
      {
        semne: { TA: "75/40", AV: 138, temp: 39.3, SpO2: 94 },
        examen: "Abdomen destins, extremități reci, confuzie, fără urină de câteva ore.",
        sansaAgravare: 0.031
      }
    ],
    investigatie: {
      analize: [
        { nume: "CRP", valori: [[30, 140], [80, 240], [150, 340]] },
        { nume: "Potasiu", valori: [[3.2, 4.2], [2.8, 3.9], [2.5, 4.5]] },
        { nume: "Uree", valori: [[30, 70], [60, 120], [90, 180]] },
        { nume: "Creatinină", valori: [[0.8, 1.5], [1.3, 2.4], [2, 4]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.5, concludent: true, text: "Perete îngroșat la ileonul terminal și colonul drept, ganglioni mezenterici măriți. Apendice de calibru normal." },
        { stadii: [0], sansa: 0.5, concludent: false, text: "Anse cu conținut lichid, peristaltică vie. Apendicele nu se vizualizează." },
        // review 2, aprobat de autor
        { stadii: [1, 2], sansa: 0.4, concludent: true, text: "Perete colonic îngroșat pe un segment lung, anse pline cu lichid. Fără lichid liber. Apendice de calibru normal." },
        { stadii: [1, 2], sansa: 0.6, concludent: false, text: "Perete colonic îngroșat pe un segment lung, anse pline cu lichid. Fără lichid liber. Apendicele nu se vizualizează." }
      ],
      ct: [
        { stadii: [0, 1, 2], sansa: 1, concludent: true, text: "Perete îngroșat la ileonul terminal și colonul drept. Apendice de calibru normal. Fără gaz liber, fără colecții." }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0, 1, 2], sansa: 1, concludent: false, text: "Câteva niveluri hidroaerice mici, gaz prezent în colon." }
      ]
    },
    diagnostic: "Enterocolită infecțioasă",
    prezumtiv: { corect: "enterocolita", acceptabil: ["abdomen-acut", "nechirurgical"] },
    consultUtil: ["ginecologie"],        // review 2, aprobat de autor
    stabilizare: { sange: 0 },
    internare: { pat: 0.6, ati: 0.4 },   // pe chirurgie, fără tratamentul bolii
    scor: {
      internatNeoperat: [0.4, 0.2, 0.05],
      operat: [0.2, 0.2, 0],             // critic: review 2, aprobat de autor
      operatCuComplicatii: [0.1, 0.1, 0]
    },
    operatie: {
      nume: "Apendicectomie, apendice fără inflamație",
      tip: "mica",
      durata: 45,
      sange: 0,
      riscComplicatii: 0.15,
      riscDeces: 0.01,
      postoperator: "pat"
    },
    lectie: "Poate semăna cu o apendicită. Durerea difuză, zgomotele intestinale vii și scaunele modificate cer imagistică înainte de sală. Hipotensiunea sau confuzia cer întâi lichide, în paralel cu consultul. Potasiul se corectează după ionogramă, când reia diureza."
  },
  {
    id: "hepatita",
    varsta: [20, 55],
    gravitate: 1,
    tratament: "consult",
    consult: ["infectioase"],            // oricare dintre ele preia pacientul
    motiv: [
      "Durere surdă în hipocondrul drept de 4 zile, greață, urină închisă la culoare.",
      "Durere în hipocondrul drept și lipsa poftei de mâncare. De ieri, ochi îngălbeniți."
    ],
    stadii: [
      {
        semne: { TA: "120/75", AV: 84, temp: 37.5, SpO2: 98 },
        examen: "Hipocondru drept sensibil, ficat palpabil, fără apărare. Sclere galbene.",
        sansaAgravare: 0.00126           // 1% în 4 ore
      },
      {
        semne: { TA: "110/65", AV: 100, temp: 37.8, SpO2: 97 },
        examen: "Icter intens, hipocondru drept dureros, somnolență ușoară.",
        sansaAgravare: 0.016
      },
      {
        semne: { TA: "90/50", AV: 120, temp: 37.4, SpO2: 94 },
        examen: "Confuzie, tremor al mâinilor, echimoze la locurile de puncție.",
        sansaAgravare: 0.0077            // 6% în 4 ore (review, aprobat de autor)
      }
    ],
    investigatie: {
      analize: [
        { nume: "Glicemie", valori: [[80, 150], [60, 110], [40, 80]] },   // scade în insuficiența hepatică
        { nume: "AST", valori: [[600, 2200], [1200, 4000], [2000, 7000]] },
        { nume: "ALT", valori: [[800, 3000], [1500, 5000], [2200, 8000]] },
        { nume: "Bilirubină totală", valori: [[3, 8], [7, 15], [12, 28]] },
        { nume: "Bilirubină directă", valori: [[0.45, 0.65], [0.45, 0.65], [0.4, 0.6]] },
        { nume: "GGT", valori: [[80, 260], [100, 320], [120, 380]] },
        { nume: "Fosfatază alcalină", valori: [[90, 200], [100, 230], [110, 260]] },
        { nume: "Leucocite", valori: [[4000, 8500], [4500, 10000], [6000, 14000]] },
        { nume: "CRP", valori: [[3, 20], [5, 35], [10, 60]] },
        { nume: "Sodiu", valori: [[135, 144], [132, 143], [122, 135]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.7, concludent: true, text: "Ficat mărit, căi biliare nedilatate. Colecist contractat, cu perete îngroșat, fără calculi." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Colecist contractat, cu perete îngroșat. Calculii nu pot fi excluși." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Ficat neomogen, puțin lichid perihepatic. Căi biliare nedilatate, fără calculi." }
      ],
      ct: [
        { stadii: [0, 1], sansa: 1, concludent: true, text: "Ficat mărit, cu edem în jurul venei porte. Căi biliare nedilatate, fără calculi." },
        { stadii: [2], sansa: 1, concludent: true, text: "Ficat micșorat, neomogen, lichid perihepatic. Căi biliare nedilatate, fără calculi." }   // review, aprobat de autor
      ]
    },
    diagnostic: "Hepatită acută virală",
    prezumtiv: { corect: "hepatita", acceptabil: ["abdomen-acut", "nechirurgical"] },
    stabilizare: { sange: 0 },
    internare: { pat: 0.8, ati: 0.6 },   // pe chirurgie, fără tratamentul bolii
    scor: {
      internatNeoperat: [0.4, 0.2, 0.05],
      operat: [0.1, 0.1, 0],             // critic: review 2, aprobat de autor
      operatCuComplicatii: [0.05, 0.05, 0]
    },
    operatie: {
      nume: "Laparoscopie exploratorie, colecist fără inflamație",
      tip: "mare",
      durata: 60,
      sange: 0,
      riscComplicatii: 0.3,
      riscDeces: 0.08,
      postoperator: "ati"
    },
    riscDecesStadiu: [0, 0.03, 0.52],    // review 2, aprobat de autor: cu riscul de bază, 60% la critic
    lectie: "Transaminazele de peste zece ori normalul arată spre o boală a ficatului, nu a colecistului. Și un calcul în coledoc poate ridica trecător atât de mult transaminazele. Căile biliare nedilatate fac obstrucția puțin probabilă, dar nu o exclud. Somnolența sau confuzia la un pacient icteric înseamnă insuficiență hepatică acută până la proba contrarie: INR, glicemie repetată, ATI și legătura cu un centru de transplant."
  },

  // ---------------------------------------------------------------- Cazuri care pot pleca acasă
  // Cele 3 cazuri de mai jos: propuse de Claude, aprobate de autor

  {
    id: "colica-biliara",
    varsta: [25, 65],
    gravitate: 1,
    tratament: "externare",
    motiv: [
      "Durere în hipocondrul drept după o masă grasă, acum 5 ore. A durat două ore, apoi a cedat.",
      "Durere epigastrică în crampă, cu greață, începută azi-noapte. S-a oprit după un antispastic."
    ],
    stadii: [
      {
        semne: { TA: "130/80", AV: 80, temp: 36.7, SpO2: 98 },
        examen: "Abdomen suplu, sensibilitate discretă în hipocondrul drept. Fără apărare, inspirul profund nu este oprit de durere.",
        sansaAgravare: 0.0005            // 0,4% în 4 ore; agravat înseamnă colecistită acută
      },
      {
        semne: { TA: "115/70", AV: 104, temp: 38.4, SpO2: 97 },
        examen: "Durerea a revenit și nu mai cedează. Apărare în hipocondrul drept, inspirul profund este oprit de durere.",
        sansaAgravare: 0.013             // ca la colecistita stabilă
      },
      {
        semne: { TA: "85/50", AV: 130, temp: 39.5, SpO2: 92 },
        examen: "Contractură în jumătatea dreaptă a abdomenului, extremități reci, confuzie.",
        sansaAgravare: 0.033
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[5000, 9500], [11000, 17000], [17000, 26000]] },
        { nume: "CRP", valori: [[1, 8], [40, 150], [200, 380]] },
        { nume: "Bilirubină totală", valori: [[0.4, 1.1], [0.6, 2], [1.5, 4.5]] },
        { nume: "AST", valori: [[15, 38], [20, 100], [40, 240]] },
        { nume: "ALT", valori: [[12, 40], [20, 120], [40, 260]] },
        { nume: "GGT", valori: [[12, 55], [30, 200], [80, 380]] },
        { nume: "Fosfatază alcalină", valori: [[45, 110], [60, 180], [100, 300]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.85, concludent: true, text: "Colecist cu calculi mobili, perete de 2 mm, fără lichid în jur, nedureros la apăsarea cu sonda. Cale biliară principală de 4 mm." },
        { stadii: [0], sansa: 0.15, concludent: false, text: "Calculi veziculari. Peretele colecistului și calea biliară se văd parțial, din cauza gazelor." },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecist destins, cu perete de 5 mm și calcul inclavat infundibular, dureros la apăsarea cu sonda." },
        { stadii: [2], sansa: 1, concludent: true, text: "Colecist greu de delimitat, colecție subhepatică și lichid liber în flancul drept." }
      ],
      ct: [
        { stadii: [0], sansa: 0.7, concludent: true, text: "Colecist cu perete subțire, fără lichid sau grăsime infiltrată în jur. Căi biliare nedilatate. Restul abdomenului, fără modificări." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Colecist greu de apreciat, contractat. Căi biliare nedilatate." },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecist destins, cu perete îngroșat și grăsime infiltrată în jur." },
        { stadii: [2], sansa: 1, concludent: true, text: "Colecist greu de delimitat, colecție subhepatică și lichid liber în flancul drept." }
      ]
    },
    diagnostic: "Colică biliară necomplicată",
    prezumtiv: { corect: "colica-biliara", acceptabil: ["abdomen-acut", "nechirurgical"] },
    stabilizare: { sange: 0 },
    internare: { pat: 0.35, ati: 0.3 },  // ca la colecistită
    scor: {
      internatPeSectie: [0.6, 0.6, 0.1], internatNeoperat: [0.3, 0.6, 0.1],
      operat: [0.4, 1, 1], operatCuComplicatii: [0.2, 0.6, 0.6]
    },
    operatie: {
      nume: "Colecistectomie",
      tip: "mare",
      durata: 80,
      sange: 0,
      riscComplicatii: 0.05,
      riscDeces: 0.002,
      postoperator: "pat"
    },
    lectie: "Durere care a cedat complet, fără febră, cu analize normale și perete vezicular subțire: colică, nu colecistită. Pleacă acasă cu regim, antialgic, semnele care cer revenirea și programare rapidă la colecistectomie, pentru că durerea revine des."
  },

  {
    id: "hernie-reductibila",
    varsta: [30, 80],
    gravitate: 1,
    tratament: "externare",
    motiv: [
      "Umflătură dureroasă în zona inghinală, apărută la efort acum 5 ore. Fără vărsături.",
      "Durere inghinală de o zi, după ce a ridicat greutăți. A avut scaun azi."
    ],
    stadii: [
      {
        semne: { TA: "135/80", AV: 82, temp: 36.7, SpO2: 98 },
        examen: "Abdomen suplu. Formațiune inghinală dreaptă moale, cu impuls la tuse, care se reduce complet la presiune blândă. După reducere nu mai doare.",
        sansaAgravare: 0.0005            // 0,4% în 4 ore; agravat înseamnă că hernia iese din nou și nu se mai reduce
      },
      {
        semne: { TA: "120/75", AV: 102, temp: 37.4, SpO2: 97 },
        examen: "Formațiunea inghinală a reapărut: fermă, dureroasă, nu se mai reduce. Abdomen ușor destins.",
        sansaAgravare: 0.05              // ca la hernia strangulată stabilă
      },
      {
        semne: { TA: "85/50", AV: 132, temp: 39.0, SpO2: 92 },
        examen: "Contractură abdominală, tegument violaceu inghinal, extremități reci.",
        sansaAgravare: 0.14
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[5000, 9500], [9000, 14500], [16000, 25000]] },
        { nume: "Lactat", valori: [[0.6, 1.6], [1, 2.4], [4, 8]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.85, concludent: true, text: "Defect de perete inghinal, prin care iese grăsime la tuse și se reduce. Fără ansă în sac. Anse de calibru normal." },
        { stadii: [0], sansa: 0.15, concludent: false, text: "Regiune inghinală fără modificări în repaus. Anse de calibru normal." },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă intestinală în sacul herniar, cu puțin lichid în sac. Flux Doppler prezent." },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul herniar, lichid liber în abdomen." }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Defect de perete inghinal, cu puțină grăsime în canal. Fără ansă herniată, anse de calibru normal." },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă intestinală în sacul herniar, cu perete care captează contrastul. Anse ușor destinse deasupra." },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul herniar, lichid liber în abdomen." }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [1], sansa: 1, concludent: false, text: "Câteva niveluri hidroaerice, gaz prezent în colon." },
        { stadii: [2], sansa: 1, concludent: false, text: "Anse subțiri mult destinse, cu niveluri hidroaerice multiple. Fără gaz liber." }
      ]
    },
    diagnostic: "Hernie inghinală reductibilă",
    prezumtiv: { corect: "hernie-reductibila", acceptabil: ["nechirurgical"] },
    evidentClinic: true,                 // se poate externa fără imagistică
    stabilizare: { sange: 0, factor: 0.7 },
    internare: { pat: 0.9, ati: 0.8 },
    scor: {
      internatPeSectie: [0.6, 0.2, 0.05], internatNeoperat: [0.3, 0.2, 0.05],
      operat: [0.4, 1, 1], operatCuComplicatii: [0.2, 0.6, 0.6]
    },
    operatie: {
      nume: "Cură de hernie inghinală",
      tip: "mica",
      durata: 60,
      sange: 0,
      riscComplicatii: 0.05,
      riscDeces: 0.002,
      postoperator: "pat",
      critic: {                          // ca la hernia strangulată critică
        nume: "Laparotomie, rezecție intestinală și cura herniei",
        tip: "mare",
        durata: 110,
        postoperator: "ati"
      }
    },
    riscComplicatiiStadiu: [0, 0.05, 0.55],  // cu riscul de bază, 10% agravat, 60% critic
    riscDecesStadiu: [0, 0.01, 0.248],   // cu riscul de bază, 1% agravat, 25% critic
    lectie: "O hernie care se reduce ușor, fără durere după reducere și fără semne de ocluzie, nu este o urgență. Pleacă acasă cu programare la operație și cu semnele care cer revenirea: durere continuă, umflătură care nu mai intră, vărsături."
  },

  {
    id: "contuzie-perete",
    varsta: [18, 60],
    gravitate: 1,
    tratament: "externare",
    motiv: [
      "Lovitură în abdomen la fotbal, acum 2 ore. Durere în flancul drept.",
      "Accident rutier la viteză mică, acum 3 ore, cu centura pusă. Durere în partea stângă a abdomenului."
    ],
    stadii: [
      {
        semne: { TA: "125/75", AV: 84, temp: 36.7, SpO2: 98 },
        examen: "Durere superficială la palpare, mai mare când își încordează abdomenul. Fără apărare. Fără durere la compresia toracelui sau a bazinului. Murmur prezent bilateral.",
        sansaAgravare: 0.0001            // 0,1% în 4 ore; agravat înseamnă hematom de perete care crește
      },
      {
        semne: { TA: "110/70", AV: 108, temp: 36.7, SpO2: 97 },
        examen: "Tumefacție dureroasă în peretele abdominal, care crește, cu echimoză. Restul abdomenului este suplu. Paloare discretă.",
        sansaAgravare: 0.0064            // 5% în 4 ore
      },
      {
        semne: { TA: "80/45", AV: 132, temp: 36.0, SpO2: 94 },
        examen: "Tumefacție mare, în tensiune, în peretele abdominal. Extremități reci, paloare marcată.",
        sansaAgravare: 0.05
      }
    ],
    investigatie: {
      analize: [
        { nume: "Hemoglobină", valori: [[12.5, 16], [10, 13], [7.5, 10]] },
        { nume: "Lactat", valori: [[0.7, 1.8], [1.6, 3], [4, 8]] },
        { nume: "AST", valori: [[15, 38], [15, 40], [20, 70]] },
        { nume: "ALT", valori: [[12, 40], [12, 42], [15, 60]] },
        { nume: "CRP", valori: [[1, 8], [2, 15], [3, 25]] }
      ],
      ecografie: [                       // ecografia fără lichid nu exclude o leziune de organ; CT-ul lămurește cazul
        { stadii: [0], sansa: 0.7, concludent: false, text: "eFAST: fără lichid liber. Fără pneumotorax. Fără lichid în pericard." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "eFAST: fără lichid liber, examinare limitată. Fără pneumotorax. Fără lichid în pericard." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "eFAST: colecție în grosimea peretelui abdominal. Fără lichid liber. Fără pneumotorax. Fără lichid în pericard." }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Țesut subcutanat infiltrat, la locul loviturii. Ficat, splină, rinichi și anse fără leziuni. Fără lichid sau gaz liber." },
        { stadii: [1], sansa: 1, concludent: true, text: "Hematom de 7 cm în peretele abdominal, fără extravazare. Organe fără leziuni. Fără lichid liber." },
        { stadii: [2], sansa: 1, concludent: true, text: "Hematom de 14 cm în peretele abdominal, cu extravazare de contrast. Organe fără leziuni." }
      ]
    },
    diagnostic: "Contuzie de perete abdominal",
    prezumtiv: { corect: "contuzie-perete", acceptabil: ["traumatism-abdominal", "nechirurgical"] },
    stabilizare: { sange: 1 },
    internare: { pat: 0.6, ati: 0.4 },
    scor: {
      internatPeSectie: [0.6, 1, 0.2], internatNeoperat: [0.3, 1, 0.4],
      operat: [0.1, 0.4, 1], operatCuComplicatii: [0.05, 0.2, 0.6]
    },
    operatie: {
      nume: "Explorarea peretelui abdominal, evacuarea hematomului și hemostază",
      tip: "mare",
      durata: 60,
      sange: 1,
      riscComplicatii: 0.08,
      riscDeces: 0.005,
      postoperator: "pat"
    },
    lectie: "Ecografia fără lichid nu exclude o leziune de organ. Dacă și CT-ul este normal, iar pacientul e stabil, poate pleca acasă cu antialgic și cu semnele care cer revenirea."
  }
];

if (typeof module !== "undefined") module.exports = CAZURI;
