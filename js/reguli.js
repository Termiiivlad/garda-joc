/*
  REGULILE GENERALE ALE JOCULUI.
  Timpii (minute), pragurile și probabilitățile (0–1) sunt aprobate de autor, în afară de ce are marcajul de validare.
  Valorile care țin de un singur pacient sunt în cazuri.js.
*/
const REGULI = {
  // Garda
  oraStart: 8,
  durataGarda: 1440,                     // 24 de ore, 08:00–08:00
  schimbDeTura: 480,                     // cerut de autor: la fiecare 8 ore, garda se oprește la un bilanț scurt, deci la 16:00 și la 00:00
  secundePerMinut: 1.25,                 // secunde reale pentru un minut de gardă (24 de ore = 30 min la 1×)
  viteze: [0.5, 1, 3, 10],               // de câte ori poate merge ceasul mai repede sau mai încet
  vitezaLaNoutati: 0.5,                  // cerută de autor: la un pacient nou sau la un rezultat nou, timpul încetinește singur
  primaSosire: 60,                       // decizia autorului: primul pacient vine oricând în prima oră
  // Garda scurtă (cerută de autor, pentru cine nu are răbdare 24 de ore): regulile ei, în locul celor de aici. Nu intră în clasament.
  // Se recunoaște după începutul codului, deci un cod trimis unui coleg spune singur ce fel de gardă este.
  gardaScurta: {
    cod: "8h-",
    durataGarda: 480,                    // 08:00–16:00, aprobat de autor
    pacientiPeGarda: [5, 6],             // aprobat de autor
    niveluri: { "foarte-dificil": { pacientiPeGarda: [6, 6], capcane: 4 / 6 } },   // hotărârea autorului: 2 cazuri tipice și 4 cu capcană
    sosiri: [                            // ultimul, până la 13:30: aprobat de autor
      { pana: 120, pondere: 0.5 },       // jumătate până la 10:00, aprobat de autor
      { pana: 330, pondere: 0.5 }
    ]
  },

  // Pacienții gărzii, trași la sorți din cazuri.js
  pacientiPeGarda: [14, 18],             // aprobat de autor, minim și maxim
  // Nivelurile de dificultate (cerute de autor). capcane: partea din pacienți cu o prezentare mai puțin tipică, iar garda se alege astfel încât să fie destui.
  // explicatii: cuvintele din fișă se pot atinge, iar analizele arată valorile normale (js/explicatii.js). pacientiPeGarda: în locul celui general.
  // Bolile, riscurile și punctajul sunt aceleași la toate.
  niveluri: [
    { id: "usor", nume: "Ușor", capcane: 0, explicatii: true, indicii: 5, pacientiPeGarda: [8, 10],
      descriere: "Mai puțini pacienți, explicații la fiecare semn, analiză și boală, și 5 indicii. Nu îți trebuie cunoștințe medicale." },
    { id: "mediu", nume: "Mediu", capcane: 0, descriere: "Cazuri tipice, fără explicații. Pentru studenți și rezidenți în primul an." },
    { id: "dificil", nume: "Dificil", capcane: 0.3, descriere: "O parte dintre pacienți nu arată ca în carte. Pentru rezidenți mari și specialiști." },
    { id: "foarte-dificil", nume: "Foarte dificil", capcane: 0.5,   // jumătate: cerută de autor
      pacientiPeGarda: [22, 24],         // hotărârea autorului, când erau 25 de cazuri; rămâne și la 30
      descriere: "Mai mulți pacienți, iar jumătate dintre ei nu arată ca în carte. Pentru cine a trecut de Dificil." }
  ],
  // Când vin: „pondere” este partea din pacienți care vine până la minutul „pana”, de la intervalul dinainte.
  // Ultimul poate veni la 06:30, ca să mai fie timp de o decizie.
  sosiri: [                              // aprobat de autor
    { pana: 360, pondere: 0.30 },        // 08:00–14:00
    { pana: 720, pondere: 0.30 },        // 14:00–20:00
    { pana: 1080, pondere: 0.27 },       // 20:00–02:00
    { pana: 1350, pondere: 0.13 }        // 02:00–06:30
  ],
  // Cu cât diferă semnele vitale ale unui pacient de cele din cazuri.js. Abaterea este aceeași în toate stadiile, deci agravarea se vede mereu.
  // TA și AV: parte din valoare. Temperatura (°C) și SpO2 (puncte): diferență.
  variatieSemne: { TA: 0.08, AV: 0.10, temp: 0.3, SpO2: 2 },   // aprobat de autor

  // Resurse la început
  sali: 2,
  paturi: 15,                            // decizia autorului
  ati: 5,                                // decizia autorului, după review; cu 3, doi operați pe gardă nu găseau loc
  sange: 10,                             // unități
  aparate: {                             // duratele pe pacient sunt stabilite de autor
    eco: { nume: "ecograf", investigatie: "Ecografie", bucati: 1, durata: 5 },
    // Două feluri, pe același aparat și cu aceeași durată (cerute de autor): cu contrast și fără, adică nativ. Cel fără contrast nu așteaptă creatinina.
    ct: { nume: "CT", investigatie: "CT cu contrast", nativ: "CT fără contrast", bucati: 1, durata: 10,   // la fel și când pacientul e prea instabil și CT-ul nu iese (aprobat de autor)
      // La pacientul stabil: uree și creatinină înainte de contrast, iar la creatinină peste 3 nu se face (regulile autorului)
      cerePanou: "Biochimie", creatininaMaxima: 3,
      repetaNeclar: 360,                 // după câte minute un CT neconcludent, repetat, poate da alt rezultat; aprobat de autor (6 ore: WSES 2022, la leziunile intestinale; extins la toate bolile)
      // La aceste diagnostice prezumtive, CT-ul se face imediat, oricare ar fi creatinina
      // (decizia autorului; trauma abdominală: review 2, aprobat de autor)
      faraCreatininaLa: ["ischemie", "anevrism", "hemoperitoneu", "traumatism-abdominal", "traumatism-toraco-abdominal",
        "contuzie-hepatica", "plaga-toraco-abdominala", "splina", "toraco-abdominal"] },
    // Sala este rezervată și pe durata transportului.
    rx: { nume: "radiologie", bucati: 1, transport: 2, regiuni: { torace: 1, abdomen: 1, membre: 1 } }
  },
  pregatireSala: 20,                     // după fiecare operație

  /*
    Analizele: cinci panouri, în trei cereri separate (cerut de autor): sânge, enzime cardiace, urină. „durata” (minute) este stabilită de autor; la urină, aprobată de autor.
    Toți pacienții primesc aceleași analize, ca lista lor să nu trădeze boala.
    valori: [minim, maxim] pentru stabil, agravat, critic. Un caz le poate înlocui în cazuri.js.
    parteDin: valorile sunt o fracțiune din altă analiză (bilirubina directă, din cea totală).
    legat: analizele cu aceeași legătură se trag cu același zar, ca să se potrivească între ele; „invers” = una crește când celelalte scad.
    trepte: rezultatul se scrie în cuvinte sau în plusuri; valorile sunt poziții în listă, de la 0, și nu variază la repetare.
    urmeaza: cel puțin un „+” când altă analiză, din aceeași recoltare, trece de un prag (glucoza din urină urmează glicemia).
    sub: valorile spun cu cât este mai mică decât altă analiză (clorul, față de sodiu). Valorile proprii unui caz sunt cele reale.
  */
  panouri: [
    { nume: "Gazometrie", durata: 5, analize: [
      { nume: "pH", unitate: "", pas: 0.01, legat: "acid-baza", valori: [[7.36, 7.44], [7.32, 7.39], [7.18, 7.32]] },
      { nume: "Lactat", unitate: "mmol/L", pas: 0.1, legat: "acid-baza", invers: true, valori: [[0.8, 2], [2, 4], [4, 9]] },
      { nume: "Bicarbonat", unitate: "mmol/L", pas: 1, legat: "acid-baza", valori: [[22, 27], [18, 24], [10, 19]] },
      { nume: "Cetone", unitate: "mmol/L", pas: 0.1, valori: [[0.1, 0.6], [0.1, 0.9], [0.1, 1.5]] },                 // beta-hidroxibutirat
      { nume: "Glicemie", unitate: "mg/dL", pas: 1, valori: [[80, 150], [100, 200], [120, 260]] }
    ] },
    { nume: "Hemogramă", durata: 10, analize: [
      { nume: "Leucocite", unitate: "/µL", pas: 100, valori: [[6000, 13000], [9000, 17000], [12000, 22000]] },
      { nume: "Hemoglobină", unitate: "g/dL", pas: 0.1, valori: [[12, 16], [11.5, 15.5], [10.5, 15]] }
    ] },
    { nume: "Enzime cardiace", durata: 10, analize: [
      { nume: "Troponină", unitate: "ng/L", pas: 1, valori: [[2, 14], [6, 35], [20, 120]] },
      { nume: "CK-MB", unitate: "U/L", pas: 1, valori: [[5, 22], [8, 30], [12, 45]] },
      // Cerute de autor. La oameni sănătoși, NT-proBNP sub 145 (PMID 42070996), iar peste 70 de ani, medianele sunt 116–437 (41143903); în șocul septic, mediana 2.727 (38744896).
      { nume: "NT-proBNP", unitate: "pg/mL", pas: 1, valori: [[20, 180], [60, 700], [250, 4000]] },                  // aprobat de autor
      // În urgență, la pacienții fără cheaguri, mediana D-dimerilor este 450, cu jumătate dintre ei între 260 și 1.030 (PMC10988841)
      { nume: "D-dimeri", unitate: "ng/mL", pas: 10, valori: [[150, 700], [500, 2200], [1500, 6500]] }               // aprobat de autor
    ] },
    { nume: "Biochimie", durata: 30, analize: [
      // aprobat de autor: peOra, cu cât se poate schimba valoarea într-o oră, după ce pacientul s-a agravat sau s-a ameliorat
      { nume: "AST", unitate: "U/L", pas: 1, peOra: 150, valori: [[12, 40], [18, 70], [40, 220]] },
      { nume: "ALT", unitate: "U/L", pas: 1, peOra: 150, valori: [[10, 42], [15, 70], [35, 200]] },
      { nume: "GGT", unitate: "U/L", pas: 1, valori: [[10, 55], [12, 70], [20, 110]] },
      { nume: "Fosfatază alcalină", unitate: "U/L", pas: 1, valori: [[40, 120], [45, 130], [50, 160]] },
      { nume: "Uree", unitate: "mg/dL", pas: 1, peOra: 5, valori: [[18, 45], [30, 75], [60, 150]] },
      { nume: "Creatinină", unitate: "mg/dL", pas: 0.1, peOra: 0.1, valori: [[0.6, 1.2], [1, 1.9], [1.6, 3.4]] },
      { nume: "Sodiu", unitate: "mmol/L", pas: 1, valori: [[135, 144], [132, 143], [129, 146]] },
      { nume: "Potasiu", unitate: "mmol/L", pas: 0.1, valori: [[3.6, 4.8], [3.4, 5], [3.3, 5.8]] },
      { nume: "Clor", unitate: "mmol/L", pas: 1, sub: "Sodiu", valori: [[33, 39], [33, 39], [33, 39]] },                // legat de sodiu ca gaura anionică să cuprindă lactatul
      { nume: "Bilirubină totală", unitate: "mg/dL", pas: 0.1, peOra: 0.3, valori: [[0.3, 1.2], [0.4, 1.6], [0.6, 2.4]] },
      { nume: "Bilirubină directă", unitate: "mg/dL", pas: 0.01, parteDin: "Bilirubină totală", valori: [[0.15, 0.35], [0.2, 0.45], [0.25, 0.55]] },
      { nume: "Amilază", unitate: "U/L", pas: 1, valori: [[30, 100], [35, 140], [45, 220]] },
      { nume: "Lipază", unitate: "U/L", pas: 1, valori: [[15, 70], [20, 120], [30, 200]] },
      { nume: "CRP", unitate: "mg/L", pas: 1, peOra: 10, valori: [[2, 40], [30, 140], [80, 260]] },
      { nume: "INR", unitate: "", pas: 0.1, valori: [[0.9, 1.2], [1, 1.3], [1.1, 1.6]] }                             // aprobat de autor
    ] },
    // Sumarul de urină (cerut de autor). Se cere separat de analizele de sânge.
    { nume: "Sumar de urină", durata: 20, analize: [                                                              // tot panoul: aprobat de autor
      { nume: "Leucocite în urină", unitate: "/câmp", pas: 1, valori: [[0, 5], [0, 8], [1, 10]] },
      { nume: "Hematii în urină", unitate: "/câmp", pas: 1, valori: [[0, 3], [0, 5], [0, 8]] },
      { nume: "Nitriți în urină", unitate: "", pas: 1, trepte: ["negativ", "pozitiv"], valori: [[0, 0], [0, 0], [0, 0]] },
      { nume: "Glucoză în urină", unitate: "", pas: 1, urmeaza: { analiza: "Glicemie", peste: 200 }, trepte: ["negativ", "+", "++", "+++"], valori: [[0, 0], [0, 0], [0, 1]] },
      { nume: "Cetone în urină", unitate: "", pas: 1, trepte: ["negativ", "+", "++", "+++"], valori: [[0, 0.8], [0, 1.4], [0, 2]] },
      { nume: "Bilirubină în urină", unitate: "", pas: 1, urmeaza: { analiza: "Bilirubină totală", peste: 2.5 }, trepte: ["negativ", "+", "++", "+++"], valori: [[0, 0], [0, 0], [0, 0]] },
      { nume: "Densitate urinară", unitate: "", pas: 1, valori: [[1010, 1025], [1015, 1030], [1018, 1034]] }
    ] }
  ],

  // Ce se cere odată (cerut de autor). Cele cerute în același minut se recoltează împreună, deci țin pacientul un singur minut (aprobat de autor).
  recoltari: {
    sange: { nume: "Analize de sânge", articulat: "analizele de sânge", recoltat: "analize de sânge recoltate", panouri: ["Gazometrie", "Hemogramă", "Biochimie"] },
    enzime: { nume: "Enzime cardiace", articulat: "enzimele cardiace", recoltat: "enzime cardiace recoltate", panouri: ["Enzime cardiace"] },
    urina: { nume: "Sumar de urină", articulat: "sumarul de urină", recoltat: "urină recoltată pentru sumar", panouri: ["Sumar de urină"] }
  },

  /*
    ECG: la pat, la cerere, oricând în afară de sală; nu blochează nimic. Se descrie traseul, nu diagnosticul.
    Frecvența este cea din fișă, iar potasiul, cel al pacientului din acel moment, ca traseul să nu contrazică analizele.
    variante: când cazul nu are „ecg” propriu, în cazuri.js.
  */
  ecg: {
    durata: 5,                             // minute până la rezultat; aprobat de autor
    termen: 10,                            // minute de la sosire până la primul ECG, la durerea din capul pieptului (ghidul ESC 2023, ca în lecție)
    bradicardie: 60, tahicardie: 100,      // sub, respectiv peste: ritmul sinusal își schimbă numele
    potasiu: {                             // mmol/L; praguri și texte aprobate de autor
      peste: 6, textPeste: "Unde T înalte, ascuțite.",
      sub: 2.8, textSub: "Unde T aplatizate, cu unde U."
    },
    variante: [                            // aprobate de autor
      { stadii: [0, 1], sansa: 1, text: "Fără modificări de ST." },
      { stadii: [2], sansa: 0.7, text: "Fără modificări de ST." },
      { stadii: [2], sansa: 0.3, text: "Subdenivelare difuză de ST, de 1 mm." }
    ]
  },

  // Ce arată o radiografie când cazul nu are un rezultat propriu.
  radiografiiNormale: {
    torace: "Fără pneumotorax, fără lichid pleural, fără gaz sub diafragm.",
    abdomen: "Fără niveluri hidroaerice, fără gaz liber.",
    membre: "Fără fracturi vizibile."
  },

  /*
    Diagnosticele prezumtive din care alege jucătorul, aceleași la toți pacienții.
    echipa: "partiala" dacă operația pentru acest diagnostic o poate face și echipa parțială.
    sangerare: true la bolile care sângerează. Contează doar în debriefing: împărțirea echipei pentru ele nu e o greșeală. Lista: aprobată de autor.
  */
  // „cautare”: prescurtările și cuvintele după care se mai găsește un diagnostic. Apar doar la căutare. Aprobate de autor.
  diagnostice: [
    { grup: "Generic", lista: [
      { id: "abdomen-acut", nume: "Abdomen acut", echipa: "partiala" },   // decizia autorului: poate începe; o operație mare o preia echipa completă
      { id: "peritonita", nume: "Peritonită generalizată", echipa: "completa" },
      { id: "hemoperitoneu", nume: "Hemoperitoneu", echipa: "completa", sangerare: true },
      { id: "traumatism-abdominal", nume: "Traumatism abdominal", echipa: "completa", sangerare: true },
      { id: "traumatism-toracic", nume: "Traumatism toracic", echipa: "completa", sangerare: true },
      { id: "traumatism-toraco-abdominal", nume: "Traumatism toraco-abdominal", echipa: "completa", sangerare: true },
      { id: "infectie-parti-moi", nume: "Infecție de părți moi", echipa: "partiala" }
    ] },
    { grup: "Abdomen", lista: [
      { id: "abces", nume: "Abces perianal", echipa: "partiala" },
      { id: "anevrism", nume: "Anevrism de aortă rupt", cautare: ["AAA"], echipa: "completa", sangerare: true },
      { id: "angiocolita", nume: "Angiocolită acută", cautare: ["colangită"], echipa: "completa" },   // aprobat de autor: numele și căutarea
      { id: "apendicita", nume: "Apendicită acută", echipa: "partiala" },
      { id: "colecistita", nume: "Colecistită acută", echipa: "completa" },
      { id: "colica-biliara", nume: "Colică biliară", cautare: ["litiază", "calcul"], echipa: "completa" },
      { id: "diverticulita", nume: "Diverticulită acută", cautare: ["sigmoidită", "perforație", "abces pericolic"], echipa: "completa" },   // aprobat de autor: numele și căutarea
      { id: "eventratie-reductibila", nume: "Eventrație care se reduce", cautare: ["eventrație reductibilă", "hernie incizională", "hernie ventrală"], echipa: "partiala" },   // aprobat de autor: numele și căutarea
      { id: "eventratie", nume: "Eventrație ireductibilă sau strangulată", cautare: ["eventrație încarcerată", "hernie incizională", "hernie ventrală"], echipa: "partiala" },   // aprobat de autor: numele și căutarea
      { id: "hernie-reductibila", nume: "Hernie care se reduce", cautare: ["hernie reductibilă"], echipa: "partiala" },   // aprobat de autor: căutarea
      { id: "hernie", nume: "Hernie ireductibilă sau strangulată", cautare: ["hernie încarcerată", "hernie strangulată"], echipa: "partiala" },   // aprobat de autor: căutarea
      { id: "icter-obstructiv", nume: "Icter obstructiv", cautare: ["icter mecanic", "litiază coledociană", "calcul în coledoc", "tumoră de cap de pancreas", "colangiocarcinom"], echipa: "completa" },   // aprobat de autor: numele și căutarea
      { id: "ischemie", nume: "Ischemie mezenterică", cautare: ["infarct entero-mezenteric", "infarct mezenteric"], echipa: "completa" },   // aprobat de autor: căutarea
      { id: "ocluzie", nume: "Ocluzie intestinală", cautare: ["ileus"], echipa: "partiala" },
      { id: "pancreatita", nume: "Pancreatită acută", cautare: ["pancreas"], echipa: "completa" },   // aprobat de autor: căutarea
      { id: "stenoza", nume: "Stenoză digestivă înaltă", echipa: "completa" },
      { id: "ulcer-perforat", nume: "Ulcer perforat", cautare: ["perforație"], echipa: "completa" }
    ] },
    { grup: "Traumă", lista: [
      { id: "contuzie-hepatica", nume: "Contuzie hepatică", echipa: "completa", sangerare: true },
      { id: "contuzie-perete", nume: "Contuzie de perete abdominal", echipa: "completa" },
      { id: "fracturi-costale", nume: "Fracturi costale", echipa: "completa" },
      { id: "hemotorax", nume: "Hemotorax", echipa: "completa", sangerare: true },
      { id: "plaga-toraco-abdominala", nume: "Plagă toraco-abdominală", echipa: "completa", sangerare: true },
      { id: "pneumotorax", nume: "Pneumotorax", echipa: "completa" },
      { id: "splina", nume: "Ruptură de splină", echipa: "completa", sangerare: true },
      { id: "toraco-abdominal", nume: "Ruptură de splină cu hemopneumotorax", echipa: "completa", sangerare: true }
    ] },
    { grup: "Medical", lista: [
      { id: "nechirurgical", nume: "Fără patologie chirurgicală", echipa: "completa" },
      { id: "cetoacidoza", nume: "Cetoacidoză diabetică", cautare: ["CAD"], echipa: "completa" },
      { id: "cistita", nume: "Cistită", cautare: ["ITU"], echipa: "completa" },
      { id: "colica-renala", nume: "Colică renală", cautare: ["litiază", "calcul"], echipa: "completa" },
      { id: "enterocolita", nume: "Enterocolită infecțioasă", echipa: "completa" },
      { id: "hepatita", nume: "Hepatită acută", echipa: "completa" },
      { id: "infarct", nume: "Infarct miocardic", cautare: ["IMA", "STEMI", "NSTEMI", "SCA"], echipa: "completa" },
      { id: "insuficienta-cardiaca", nume: "Insuficiență cardiacă, ficat de stază", cautare: ["ICC"], echipa: "completa" },
      { id: "pielonefrita", nume: "Pielonefrită acută", cautare: ["PNA", "ITU"], echipa: "completa" },
      { id: "pneumonie", nume: "Pneumonie bazală", echipa: "completa" },
      { id: "ulcer-duodenal", nume: "Ulcer duodenal necomplicat", echipa: "completa" }
    ] }
  ],

  // Consulturile: consultantul vine în UPU și preia pacientul doar dacă boala ține de specialitatea lui.
  variatieAnalize: 0.1,                  // la repetare, valoarea se mută cu cel mult atât din lățimea intervalului
  durataRecoltare: 1,                    // stabilită de autor: analizele se pot lua oricând și lungesc cu atât ce se face cu pacientul

  durataConsult: 20,
  consulturi: {
    interne: "Medicină internă",
    cardiologie: "Cardiologie",
    infectioase: "Boli infecțioase",
    vasculara: "Chirurgie vasculară",
    urologie: "Urologie",                // cerută de autor
    ginecologie: "Ginecologie"
  },
  consulturiDoarLaFemei: ["ginecologie"],
  // În locul răspunsului obișnuit (texte aprobate de autor). Un caz poate avea răspunsul lui, în cazuri.js.
  raspunsConsult: { ginecologie: "Fără semne de torsiune, chist rupt sau infecție pelvină. Asta nu confirmă o cauză chirurgicală. Pacienta rămâne în grija ta." },
  // Specialitatea nu se pronunță fără o ecografie sau un CT care lămurește cazul. Răspunsul e același la toți, ca să nu trădeze
  // boala; după rezultat poate fi chemată din nou (review 2, aprobat de autor).
  raspunsFaraImagine: { vasculara: "Nu pot confirma fără CT cu contrast. Cheamă-mă cu rezultatul." },
  // Apare în fișa oricărei femei de vârstă fertilă, de la sosire (text și prag de vârstă: decizia autorului)
  testSarcina: { varstaMaxima: 50, text: "Test de sarcină la triaj: negativ.", laConsult: "Test de sarcină negativ: sarcina este puțin probabilă. Dacă durerea nu se explică, se verifică beta-hCG din sânge." },

  // Evoluția pacienților netratați
  intervalEvolutie: 30,                  // minutele pentru care e dată sansaAgravare în cazuri.js; verificarea se face la fiecare minut (aprobat de autor)

  // Acțiuni
  durataStabilizare: 20,
  efectStabilizare: 90,                  // cât ține efectul
  factorStabilizare: 0.4,                // șansa de agravare se înmulțește cu atât; un caz poate avea factorul lui (stabilizare.factor)
  factorStabilizareFaraSange: 0.7,       // dacă nu a ajuns sângele
  durataPleurostoma: 15,                 // decizia autorului; în UPU, fără sală și fără echipă
  /*
    Sondele (cerute de autor): se montează în UPU, la orice pacient, fără sală și fără echipă. Nu scad puncte unde nu erau necesare.
    rezultat: ce iese pe sondă, un text sau trei, pe stadii. Un caz poate avea rezultatul lui, în cazuri.js, la „sonde”.
  */
  sonde: {
    nazogastrica: { nume: "Sondă nazogastrică", durata: 10,            // durata: aprobat de autor
      rezultat: "Se evacuează aproximativ 50 ml de lichid gastric clar, fără sânge." },   // aprobat de autor
    urinara: { nume: "Sondă urinară", durata: 5,                       // durata: aprobat de autor
      rezultat: ["Urină clară, aproximativ 60 ml pe oră.", "Urină concentrată, aproximativ 30 ml pe oră.", "Oligurie, sub 15 ml pe oră."] }   // aprobat de autor
  },
  durataInternare: 10,
  monitorizare: 240,                     // minute în UPU, până la reevaluare (cerută de autor)
  amanari: [30, 60, 120],
  // Renunțarea la un ordin în curs (cerută de autor; regula și valorile, aprobate de autor). Timpul trecut rămâne pierdut.
  anulare: {
    gratuit: 2,                          // minute de la început: până atunci nu scade puncte, iar sângele pentru echilibrare nu s-a luat încă din stoc
    pleurostoma: 5                       // de la acest minut drenul e montat și nu se mai poate renunța
  },

  // Riscul operator: se adaugă la riscul de bază al cazului
  operatie: {
    stadiu: {
      complicatii: [0, 0.12, 0.30],              // stabil, agravat, critic
      deces: [0, 0.03, 0.15]
    },
    faraInvestigatii: { complicatii: 0.12, deces: 0.02, factorDurata: 1.25 },
    neconcludent: { complicatii: 0.06, deces: 0.01, factorDurata: 1.1 },       // investigații care nu lămuresc cazul
    /*
      Echipa este una singură și se poate împărți în două echipe parțiale, pentru orice operație (regula autorului). O operație mare făcută cu jumătate
      din echipă merge mai încet și are riscuri mai mari, proporțional cu cât din ea s-a lucrat așa.
    */
    factorDurataPartiala: 1.4,                   // de câte ori durează mai mult
    echipaNepotrivita: { complicatii: 0.10, deces: 0.04 },  // dacă toată operația mare se face cu echipa parțială
    durataExplorare: 20,                         // după cât timp își dă seama echipa parțială
    durataEstimataMica: 60,                      // ce se afișează până atunci
    faraPleurostoma: { complicatii: 0.15, deces: 0.10 },    // dacă avea nevoie de ea înainte de anestezie
    unitateSangeLipsa: { complicatii: 0.10, deces: 0.05 },  // pentru fiecare unitate
    faraLocATI: { complicatii: 0.10, deces: 0.05 },
    factorDecesStabilizat: 0.6                   // la pacientul stabilizat: înmulțește doar riscul de deces adus de stadiu
  },

  /*
    Scor: cât din valoarea cazului primești pentru fiecare final.
    Operația e punctată după riscul asumat, nu după rezultat: „operat” și „operatCuComplicatii” intră în calculul așteptat.
  */
  scor: {
    operat: 1,
    operatCuComplicatii: 0.6,
    ctFaraContrast: 0.1,                         // aprobat de autor: cât scade un CT fără contrast la un caz care cerea contrast (contrastNecesar în cazuri.js); că scade, decizia autorului
    ctContrastDupa: 0.5,                         // decizia autorului: dacă urmează și CT-ul cu contrast, scade doar jumătate
    preluat: [1, 0.8, 0.5],                      // preluat de altă specialitate după consult: stabil, agravat, critic
    internatNeoperat: [0.2, 0.1, 0.05],          // la ora 08:00, deși trebuia operat
    ramasInUPU: [0.15, 0.05, 0],                 // la ora 08:00
    // Diagnosticul prezumtiv: cât se scade din valoarea cazului
    diagnosticIncomplet: 0.05,                   // generic la un pacient stabil; la cel instabil nu se scade nimic
    diagnosticGresit: 0.1,                       // greșit sau lipsă, chiar dacă indicația a fost bună
    decedat: 0,                                  // înainte de tratament
    consultInutil: [0, 0.1, 0.2, 0.3],           // cât scade primul consult nenecesar, al doilea, al treilea și fiecare dintre următoarele (aprobat de autor)
    pleurostomaInutila: 0.2,                     // se scade din valoarea cazului
    anulare: 0.02,                               // fiecare ordin la care se renunță după minutele gratuite; aprobat de autor
    externatCorect: 1,                           // externat când chiar putea pleca acasă (aprobat de autor)
    // cât se scade la o externare corectă, dacă imagistica lipsea sau nu lămurea cazul (hernia care se reduce nu are nevoie); aprobat de autor
    externatNeclar: { faraInvestigatii: 0.5, neconcludent: 0.25 },
    externat: -1                                 // decizia autorului; externat fără tratament și fără consultul potrivit: pierde cazul și încă o dată punctele lui
  },

  // Nume fictive, trase la sorți la fiecare gardă
  numePacienti: [
    { nume: "Ilinca R.", sex: "F" }, { nume: "Dumitru V.", sex: "M" }, { nume: "Radu C.", sex: "M" },
    { nume: "Elena M.", sex: "F" }, { nume: "Sorin P.", sex: "M" }, { nume: "Mara T.", sex: "F" },
    { nume: "Victor D.", sex: "M" }, { nume: "Ioana B.", sex: "F" }, { nume: "Petre N.", sex: "M" },
    { nume: "Daria S.", sex: "F" }, { nume: "Costin A.", sex: "M" }, { nume: "Livia G.", sex: "F" },
    { nume: "Matei O.", sex: "M" }, { nume: "Corina F.", sex: "F" }, { nume: "Traian L.", sex: "M" },
    { nume: "Anca H.", sex: "F" }, { nume: "Silviu G.", sex: "M" }, { nume: "Oana R.", sex: "F" },
    { nume: "Mihnea S.", sex: "M" }, { nume: "Teodora C.", sex: "F" }, { nume: "Horia B.", sex: "M" },
    { nume: "Raluca D.", sex: "F" }, { nume: "Emil F.", sex: "M" }, { nume: "Sanda I.", sex: "F" },
    { nume: "Luca E.", sex: "M" }, { nume: "Simona V.", sex: "F" },
    { nume: "Tudor I.", sex: "M" }, { nume: "Carmen L.", sex: "F" }, { nume: "Iustin M.", sex: "M" }, { nume: "Adela P.", sex: "F" },
    { nume: "Paul Z.", sex: "M" }, { nume: "Nadia O.", sex: "F" }, { nume: "Cezar T.", sex: "M" }, { nume: "Irina E.", sex: "F" }, { nume: "Liviu O.", sex: "M" }, { nume: "Olga Z.", sex: "F" }
  ],

  // Debriefing
  pragRiscNotabil: 0.05,                 // sub atât decizia nu apare
  pragInternareAcceptabila: 0.7,         // de la atâtea puncte internarea până dimineața e acceptabilă
  pragRiscMare: 0.15                     // de aici decizia e numită riscantă
};

if (typeof module !== "undefined") module.exports = REGULI;
