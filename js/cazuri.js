/*
  CAZURILE JOCULUI „GARDA”. Pacienți fictivi.

  Conținutul medical este validat de autor. O valoare nouă,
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
    precis; „acceptabil” sunt cele generice sau apropiate, care duc la aceeași indicație. „agravat” (opțional): ce le
    înlocuiește după agravare, când boala a devenit alta (hernia care se reducea s-a strangulat);

  Opționale:
  - sosire: [cel mai devreme, cel mai târziu], în minute de la ora 08:00, dacă boala vine doar la anumite ore.
    Altfel, ora se trage din „sosiri”, în reguli.js;
  - operatie.agravat, operatie.critic, operatie.dupaDren: ce se schimbă la operația pacientului agravat, critic, respectiv
    după pleurostomă (nume, tip, durata, loc, riscuri etc.);
  - operatie.pleurostoma: true dacă operația este chiar pleurostoma, făcută în sală;
  - riscComplicatiiStadiu, riscDecesStadiu: cu cât cresc riscurile la operație pe stadii (trei valori), în locul celor din reguli.js;
  - stabilizare.sange: unitățile date la echilibrare. O valoare sau trei, pe stadii;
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
  - preluatCritic: ce adaugă debriefingul când pacientul este preluat în stadiul critic (opțional);
  - pleurostomie: pentru cazurile care au nevoie de dren. „rezultat” este ce se
    evacuează, un text sau trei, după stadiul în care se montează drenul; „factorRisc” înmulțește șansa de agravare după montare;
    „riscComplicatii” (opțional, trei valori, pe stadii): riscul pleurostomei făcute în UPU;
    „decompresie”: după câte minute de la începutul pleurostomei scade riscul, unde boala vine doar din aerul sub presiune;
    „amelioreaza: true” înseamnă că drenul readuce pacientul cu un stadiu. Amândouă pot avea trei valori, pe stadii. Fiecare
    stadiu are atunci și „dupaDren” (semne și examen), iar ecografia și CT-ul au variante
    cu dupaDren: true;
  - sonde: ce iese pe sonda nazogastrică și pe cea urinară („nazogastrica”, „urinara”), când diferă de textele din reguli.js. „rezultat” este
    un text sau trei, după stadiul în care se montează. Opțional: „indicata: true”, dacă pacientul are nevoie de ea; atunci „deCe” spune
    motivul, în indiciu și în debriefing, iar „factor” (una sau trei valori) înmulțește șansa de agravare după montare.
    Unde sonda schimbă imaginile, ecografia, CT-ul și radiografiile au variante cu dupaSonda: true (sonda nazogastrică);
  - sex: "F" sau "M", doar dacă boala apare așa numai la un sex. Altfel, textele se potrivesc la amândouă;
  - lamuritDe: panoul de analize care pune singur diagnosticul, fără imagini. Externarea după el nu mai e socotită neclară;
  - motivClar: la ce variante de „motiv” (0 = prima) ajung motivul și examenul, fără nicio investigație, ca pacientul să plece acasă;
  - diagnosticAgravat: numele bolii după ce pacientul s-a agravat, dacă devine alta. Apare la preluare, la operație și în debriefing;
  - consultAgravat: la tratament "externare", specialitățile care pot prelua pacientul după ce s-a agravat;
  - evidentClinic: true dacă examenul clinic ajunge pentru indicația de operație;
  - scor: valori proprii acestui caz, în locul celor din reguli.js. O valoare sau trei, pe stadii.
    „internatPeSectie”: punctele pentru internarea pe secție, dacă diferă de cele de la ATI;
    „internatDupaCTNeclar”: punctele pentru supraveghere când CT-ul s-a făcut, dar nu a arătat forma bolii. Se dau în aceleași
    condiții ca indiciul: la ATI, dacă indiciu.loc este „ati”, și cu lactatul cel mult cât pragul din indiciu.ctNeclar, dacă există;
  - sectieDacaLipsesteATI: true dacă internarea pe secție primește punctele de la ATI când la ATI nu era niciun loc;
    „internatFaraCT”: punctele pentru supravegherea pacientului stabil când CT-ul nu s-a făcut deloc;
  - investigatie.ct și investigatie.ctNativ: variantele CT-ului cu contrast și ale celui fără. Folosesc același zar, deci variantele
    care se potrivesc între ele stau în aceeași ordine. La cel fără contrast nu se scrie ce se vede doar cu el (captare, extravazare);
  - contrastNecesar: dacă boala cere contrast, motivul, pentru debriefing. Un CT fără contrast care nu a lămurit cazul scade atunci
    puncte (scor.ctFaraContrast din reguli.js). De pus și la disecția de aortă, când va exista cazul;
  - ctHotaraste: true dacă tratamentul depinde de CT, chiar după o ecografie sau o radiografie clară.
    Așteptarea creatininei pentru CT nu este atunci socotită timp pierdut;
  - forme: două sau mai multe forme ale aceleiași boli. La sosire se trage una la sorți, după „sansa”, și
    rămâne aceeași toată garda. Fiecare are id, sansa, diagnostic și lectie, plus ce diferă de caz:
    · sansaAgravare: un număr, pentru pacientul stabil, sau trei, pe stadii;
    · analize: le înlocuiește pe cele cu același nume; ecografie și ct: variante în plus față de ale cazului;
    · riscDecesStadiu: trei valori (stabil, agravat, critic), cu cât crește riscul de deces la operație,
      în locul celor din reguli.js. Se poate pune și direct la un caz;
    · tratament, internare, stabilizare, scor, sonde: le înlocuiesc pe ale cazului;
    · operatie: doar ce diferă de operația cazului (nume, durata, riscuri);
    · motivOperatie: motivul operației din indiciu, după ce CT-ul a arătat forma;
    · motiv, varsta, indiciu (doar ce diferă), stadii (examen și semne, pe stadii, sau null): doar unde forma se poate vedea și fără CT, ca la pancreatită.
  - prezentari: capcanele, adică alte feluri în care aceeași boală arată la sosire. Apar doar la Dificil și la Foarte dificil; câți pacienți
    au una scrie în reguli.js, la niveluri. Fiecare are id, motiv și nota (ce apare în debriefing),
    plus stadii: pentru fiecare stadiu, doar ce diferă (examen, semne), sau null. ecg (opțional) înlocuiește traseele cazului.
    evidentClinic: false dacă boala nu se mai vede la examen, deci operația fără imagistică are risc în plus.
    Boala, tratamentul, riscurile și punctele nu se pot schimba aici;
  - perechile (PERECHI, mai jos): două boli care arată la fel la sosire, dar cer hotărâri opuse. Textul comun se scrie o singură dată,
    iar fiecare boală îl ia cu perecheDe(…), care primește: perechea, diagnosticul cu care se confundă, nota din debriefing și ce mai diferă
    (stadiile următoare, forma, diagnosticul cu partea corpului, analizele și imaginile, care le înlocuiesc pe ale cazului).
    „despart” apare în debriefing: ce investigație le deosebește;

  Investigațiile dau rezultate, nu diagnosticul:
  - ecografie și ct: investigații separate, fiecare cu variantele ei de rezultat.
    Duratele aparatelor sunt în reguli.js. Textele aceluiași caz nu trebuie să se
    contrazică între ele (de exemplu, dimensiunile);
  - analize: doar cele care diferă de valorile generale din reguli.js (panouri). „lipsa: 0.15” = la 15% dintre pacienți,
    semnul lipsește și rămân valorile generale, toată garda.
    Trei intervale [minim, maxim]: stabil, agravat, critic;
  - indiciu: doar pentru nivelul Ușor, pe înțelesul unui nespecialist.
      intai: investigațiile, în ordinea în care le recomandă indiciul („analize”, „ecg”, „rx”, „eco”, „ct”, „ctn” = CT fără contrast, „sonda” = sonda indicată); listă goală dacă ajunge examenul clinic
      rx: ce se radiografiază; ajung: panoul de analize care lămurește singur cazul; enzime: true dacă se cer și enzimele cardiace, pentru că bănuiala este la inimă; loc: „ati” dacă supravegherea se face de la început la ATI
      context: ce spun semnele acestui pacient, fără să numească boala. Apare și la explicațiile cuvintelor.
      arata (opțional): la bolile altor specialități, ce analize din panoul „ajung” arată boala. Înlocuiește „Rezultatele se potrivesc cu …”
      cuECG (opțional): analizele din „ajung” ridică bănuiala, iar diagnosticul se completează cu ECG-ul: ce se spune fără ECG,
        la pacientul stabil și la cel instabil, și ce se spune după un ECG neclar
      doar: true dacă după „intai” nu se mai cer alte imagini, pentru că nu ajută la această boală
      urgent: true dacă, atunci când ecograful este ocupat, specialistul se cheamă fără imagine
      inainteDeExternare: panoul de analize care trebuie să vină înainte ca pacientul să plece acasă
      neclar (opțional): de ce se trece la tratament, deși imaginile nu au lămurit cazul
      dren (opțional), tratament: de ce urmează pasul respectiv, adevărat în orice stadiu. Dacă tratamentul se schimbă pe parcurs,
        are mai multe texte: supraveghere, operatie (la pacientul stabil), agravat (instabil, dar fără operație) și instabil (operat)
      ctNeclar (opțional, unde CT-ul hotărăște tratamentul): ce se face cât CT-ul nu arată forma: supraveghere sau, la lactat peste „lactat”, operatie
  - radiografii (opțional): torace, abdomen, membre, cu variante ca la ecografie și CT.
    Ce lipsește de aici iese normal;
  - ecg (opțional): variante de traseu, când diferă de cele generale din reguli.js. „ritm” înlocuiește ritmul sinusal;
    frecvența se adaugă singură, din fișă. „concludent: true” dacă traseul arată boala, false dacă repetarea poate da alt rezultat;
  - radiografiiLegate: true dacă toracele, abdomenul și primul CT se trag cu același zar, ca să nu se contrazică.
    Primele variante trebuie să fie cele cu semnul căutat, mai rare la investigația care îl arată mai greu;
  - variantele: „stadii” spune în ce stadii poate apărea
    (0 stabil, 1 agravat, 2 critic), iar „sansa” cât de des, față de celelalte;
  - concludent: false înseamnă că rezultatul nu lămurește cazul. Jocul nu îi spune
    asta jucătorului; operația după un astfel de rezultat are risc puțin mai mare.

  După modificări rulează:  npm test
*/

// Perechile (aprobate de autor, cu tot cu texte, valori și surse, pe 02.01.2027).
const PERECHI = {
  ulcerPancreatita: {
    varsta: [38, 70],   // aprobat de autor: vârsta comună celor două cazuri
    motiv: "Durere violentă în epigastru, instalată brusc acum 5 ore, cu o vărsătură. Ia antiinflamatoare de o săptămână.",
    semne: { TA: "125/75", AV: 106, temp: 37.5, SpO2: 96 },
    examen: "Durere și apărare în etajul abdominal superior. Abdomen moderat destins, zgomote intestinale rare.",
    despart: "Gazul liber arată perforația. Dacă lipsește la radiografie, hotărăște CT-ul. Lipaza de peste trei ori normalul, fără gaz liber, susține pancreatita."   // aprobat de autor
  },
  colicaInfarct: {
    varsta: [52, 65],
    motiv: "Durere în epigastru și sub coastele drepte, de 3 ore, după masă, cu greață, acum mult mai slabă. Are pietre la vezica biliară.",   // aprobat de autor: „acum mult mai slabă”, ca externarea colicii să fie corectă
    semne: { TA: "125/75", AV: 78, temp: 36.7, SpO2: 97 },
    examen: "Epigastru și hipocondru drept discret sensibile, fără apărare. Inspirul profund nu este oprit de durere.",
    despart: "ECG-ul și troponina arată infarctul. Ecografia nu le desparte: pietrele din vezica biliară se văd la amândoi."   // aprobat de autor
  },
  anevrismColica: {
    varsta: [64, 75],
    motiv: "Durere violentă în flancul stâng, de 3 ore, care coboară spre zona inghinală. Greață. A mai avut pietre la rinichi.",
    semne: { TA: "125/75", AV: 102, temp: 36.6, SpO2: 97 },
    examen: "Durere la palpare în flancul stâng și la lovirea ușoară a lombei stângi. Abdomen greu de palpat din cauza obezității, fără apărare.",
    despart: "Aorta, la ecografie sau la CT. Sângele în urină nu le desparte: apare și la cei mai mulți pacienți cu anevrism rupt."   // aprobat de autor
  },
  ischemieEnterocolita: {
    varsta: [62, 75],
    motiv: "Dureri abdominale difuze, puternice, de 8 ore, cu două vărsături și două scaune moi. Tratament pentru hipertensiune.",
    semne: { TA: "130/80", AV: 106, temp: 37.3, SpO2: 97 },
    examen: "Abdomen suplu, sensibil difuz, fără apărare. Puls regulat.",
    despart: "CT-ul cu contrast, care arată dacă artera intestinului este deschisă. CT-ul fără contrast nu ajunge, iar lactatul poate fi normal la început."   // aprobat de autor
  },
  apendicitaPielonefrita: {
    varsta: [20, 45],
    sex: "F",   // pielonefrita din joc vine doar la femei, deci altfel sexul ar trăda boala
    motiv: "Durere în flancul drept și în spate, de o zi, cu greață și febră.",
    semne: { TA: "120/75", AV: 98, temp: 38.2, SpO2: 98 },
    examen: "Durere la palpare în flancul drept și la lovirea ușoară a lombei drepte. Abdomen suplu, fără apărare.",
    despart: "Sumarul de urină, cu multe leucocite și nitriți în pielonefrită, și CT-ul. Câteva leucocite sau hematii în urină nu exclud apendicita."   // aprobat de autor
  }
};
function perecheDe(p, cu, nota, restul) {
  const { stadii, ...altele } = restul || {};
  return Object.assign({ id: "pereche", motiv: p.motiv, varsta: p.varsta, nota: nota, pereche: { cu: cu, despart: p.despart },
    stadii: [{ semne: p.semne, examen: p.examen }].concat(stadii || []) }, p.sex && { sex: p.sex }, altele);
}

const CAZURI = [
  {
    id: "apendicita",
    indiciu: {
      intai: ["eco", "ct"],
      context: "Durerea s-a fixat în partea dreaptă, jos, iar mușchii abdomenului se încordează la apăsare. Acolo se află apendicele, însă durerea poate veni și de la intestin sau, la femei, de la ovar.",
      tratament: "Apendicele inflamat se scoate prin operație, cât mai repede: dacă se sparge, infecția se poate răspândi în tot abdomenul."
    },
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
    prezentari: [
      perecheDe(PERECHI.apendicitaPielonefrita, "pielonefrita",
        "Apendicele retrocecal doare în flanc, iar abdomenul poate fi suplu. Dacă ecografia nu îl vede, CT-ul îl arată.",
        { stadii: [{ semne: { TA: "105/65" } }] })   // aprobat de autor: după agravare, în loc de 115/70, ca scăderea tensiunii să se vadă
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[8800, 15500], [13000, 19500], [16000, 25000]] },
        { nume: "Leucocite în urină", valori: [[0, 5], [0, 5], [0, 5]] },      // urina normală la apendicită, în orice stadiu: decizia autorului
        { nume: "Hematii în urină", valori: [[0, 3], [0, 3], [0, 3]] },
        { nume: "CRP", valori: [[8, 70], [70, 180], [160, 320]] },
        { nume: "Bilirubină totală", valori: [[0.4, 1.3], [0.5, 1.8], [0.8, 2.6]] },
        // aprobat de autor: D-dimeri 450 la forma simplă, 750 la cea complicată (PMID 42323591); la critic, după șocul septic (31564926), mai puțin la tineri
        { nume: "NT-proBNP", valori: [[20, 120], [30, 250], [100, 1500]] },
        { nume: "D-dimeri", valori: [[150, 640], [300, 1300], [1000, 5000]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.5, concludent: true, text: "Apendice de 11 mm, necompresibil, cu grăsime hiperecogenă în jur." },
        { stadii: [0], sansa: 0.2, concludent: true, text: "Apendice vizibil parțial, necompresibil, cu o lamă fină de lichid alături." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Apendicele nu se vizualizează din cauza gazelor. Fără lichid liber." },
        { stadii: [1], sansa: 0.5, concludent: true, text: "Apendice îngroșat, cu perete întrerupt. Lichid neclar în fosa iliacă dreaptă și în pelvis, fără colecție delimitată." },  // aprobat de autor
        { stadii: [1], sansa: 0.5, concludent: false, text: "Anse destinse și puțin lichid în pelvis. Apendicele nu se vizualizează." },
        { stadii: [2], sansa: 1, concludent: true, text: "Lichid ecogen în toate cadranele, anse fără peristaltică." }
      ],
      ct: [
        { stadii: [0], sansa: 0.9, concludent: true, text: "Apendice de 11 mm, cu perete care captează contrastul și grăsime infiltrată în jur. Fără colecție." },
        { stadii: [0], sansa: 0.1, concludent: false, text: "Apendicele nu se poate separa de ansele din jur. Grăsime ușor infiltrată în fosa iliacă dreaptă." },
        { stadii: [1], sansa: 1, concludent: true, text: "Apendice perforat, cu apendicolit. Bule de gaz și lichid în fosa iliacă dreaptă și în pelvis, fără colecție delimitată." },  // aprobat de autor
        { stadii: [2], sansa: 1, concludent: true, text: "Lichid liber în tot abdomenul, apendicolit și bule de gaz în fosa iliacă dreaptă." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.85, concludent: true, text: "Apendice de 11 mm, cu grăsime infiltrată în jur. Fără colecție." },
        { stadii: [0], sansa: 0.15, concludent: false, text: "Apendicele nu se poate separa de ansele din jur. Grăsime ușor infiltrată în fosa iliacă dreaptă." },
        { stadii: [1], sansa: 1, concludent: true, text: "Apendice îngroșat, cu apendicolit. Bule de gaz în afara lui și lichid în fosa iliacă dreaptă și în pelvis, fără colecție delimitată." },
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
    lectie: "Suportă o așteptare supravegheată, dar nu una nelimitată. O poate opera echipa parțială. O ecografie neconcludentă nu o exclude. La femeia de vârstă fertilă, gândește-te și la torsiune, chist rupt, infecție pelvină sau sarcină ectopică. La unii adulți cu apendicită necomplicată, ghidurile acceptă și tratamentul cu antibiotice, sub supraveghere; în joc, tratamentul este operația." // ultima frază: aprobat de autor
  },

  {
    id: "ulcer-perforat",
    indiciu: {
      intai: ["rx", "ct"], rx: ["torace", "abdomen"], doar: true,
      neclar: "Un abdomen atât de tare cântărește mai mult decât o imagine neclară.",
      context: "Durerea a apărut brusc, iar partea de sus a abdomenului este foarte tare. Așa se manifestă de obicei o ruptură în peretele stomacului sau al intestinului, prin care aerul și lichidul din interior ajung în abdomen.",
      tratament: "Perforația trebuie închisă prin operație. Lichidele și antibioticele sunt de ajutor, dar nu pot rezolva singure problema."
    },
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
    prezentari: [
      {
        id: "acoperita",
        motiv: "Durere epigastrică puternică, instalată brusc acum 6 ore, acum mai slabă.",
        stadii: [{ examen: "Epigastru sensibil, cu apărare discretă. Restul abdomenului este suplu." }],
        nota: "O perforație acoperită poate durea mai puțin după câteva ore. Debutul brusc rămâne semnul de alarmă."
      },
      perecheDe(PERECHI.ulcerPancreatita, "pancreatita",
        "O perforație fără contractură poate arăta ca o pancreatită. Lipaza puțin crescută nu înseamnă pancreatită: crește și la ulcerul perforat.")   // aprobat de autor
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[10500, 16000], [14000, 21000], [17000, 27000]] },
        { nume: "Hemoglobină", valori: [[12, 16], [12, 16.5], [11, 16]] },
        { nume: "Lipază", valori: [[30, 220], [60, 280], [80, 350]] },
        { nume: "Lactat", valori: [[1.2, 2.8], [2.6, 4.5], [4.5, 9]] },
        { nume: "Amilază", valori: [[40, 220], [60, 300], [80, 380]] },
        // aprobat de autor: D-dimeri 960 fără șoc, 2.910 în șoc (PMID 40977984); NT-proBNP după colecistita acută (40216437)
        { nume: "NT-proBNP", valori: [[50, 500], [120, 1200], [250, 4000]] },
        { nume: "D-dimeri", valori: [[250, 1300], [600, 2800], [1300, 5300]] }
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
      ],
      ctNativ: [   // aprobat de autor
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
    sonde: {                             // aprobat de autor
      nazogastrica: { rezultat: "Se evacuează 150 ml de lichid gastric, fără sânge." }
    },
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
    indiciu: {
      intai: ["eco", "ct"], loc: "ati",
      ctNeclar: {
        supraveghere: "CT-ul nu arată clar splina. Cât timp pacientul rămâne stabil, iar abdomenul nu se încordează la apăsare, locul lui este la ATI, sub supraveghere atentă."  // aprobat de autor
      },
      context: "Lovitura a fost în partea stângă, în dreptul splinei, un organ prin care trece mult sânge. Paloarea și durerea din umăr pot trăda o hemoragie internă.",
      tratament: {
        supraveghere: "Splina este ruptă, dar pacientul este stabil, abdomenul nu se încordează la apăsare, iar la CT nu se văd nici sângerare activă, nici alte leziuni. Doar pentru că toate acestea sunt adevărate operația poate fi evitată, cu supraveghere atentă la ATI.",  // aprobat de autor
        operatie: "CT-ul arată că splina sângerează chiar acum. Pacientul este încă stabil, dar poate pierde mult sânge în scurt timp, așa că hemoragia trebuie oprită prin operație.",
        instabil: "Pacientul a devenit instabil, semn că splina sângerează în continuare. Hemoragia trebuie oprită acum, prin operație."
      }
    },
    varsta: [19, 60],
    gravitate: 3,
    motiv: [
      "Cădere de pe schelă, de la aproximativ 3 metri, acum o oră. Durere în hipocondrul stâng.",
      "Accident cu trotineta acum 3 ore, lovitură în partea stângă. Durere și amețeală la ridicare."
    ],
    stadii: [
      {
        semne: { TA: "115/70", AV: 100, temp: 36.6, SpO2: 97 },
        examen: "Echimoză pe flancul stâng, durere la palpare în hipocondrul stâng și în umărul stâng. Fără apărare. Paloare.",  // aprobat de autor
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
    prezentari: [
      {
        id: "intarziata",
        motiv: "Durere la baza toracelui, în stânga, și în umărul stâng, mai mare când respiră adânc. A alunecat pe gheață acum 5 zile.",
        stadii: [{ semne: { AV: 94 }, examen: "Durere la apăsarea coastelor stângi de jos și sub ele. Murmur prezent bilateral. Abdomen suplu, fără echimoze." }],
        nota: "Splina se poate rupe în doi timpi, la zile după lovitură. Durerea din umărul stâng poate veni de la sângele de sub diafragm; o hemoglobină în scădere întărește suspiciunea."
      }
    ],
    investigatie: {
      analize: [
        { nume: "Hematii în urină", valori: [[0, 8], [0, 8], [0, 8]] },   // după o lovitură: aprobat de autor
        { nume: "Hemoglobină", valori: [[10.5, 14], [9, 12.5], [7.5, 11]] },
        { nume: "Lactat", valori: [[1.6, 3.2], [3, 5.5], [5.5, 11]] },
        { nume: "Uree", valori: [[18, 45], [20, 50], [25, 60]] },
        { nume: "Creatinină", valori: [[0.7, 1.2], [0.8, 1.4], [1, 1.8]] },
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] },
        // aprobat de autor: după un traumatism, D-dimerii sunt sub 2.500 doar la cam 30% (PMID 33413585); NT-proBNP crește abia după o zi (41945855)
        { nume: "NT-proBNP", valori: [[15, 120], [20, 180], [30, 300]] },
        { nume: "D-dimeri", valori: [[1000, 8000], [2000, 14000], [5000, 30000]] }
      ],
      ecografie: [                       // ruptura se vede la peste 75% dintre pacienții stabili (decizia autorului)
        { stadii: [0], sansa: 0.8, concludent: true, text: "eFAST: splină neomogenă, cu contur neregulat. Lichid perisplenic și în pelvis. Fără pneumotorax. Fără lichid în pericard." },
        { stadii: [0], sansa: 0.1, concludent: false, text: "eFAST: lamă fină de lichid perisplenic. Fără pneumotorax. Fără lichid în pericard." },
        { stadii: [0], sansa: 0.1, concludent: false, text: "eFAST: fără lichid liber evident, examinare limitată. Fără pneumotorax. Fără lichid în pericard." },
        { stadii: [1], sansa: 1, concludent: true, text: "eFAST: lichid în toate cadranele. Fără pneumotorax. Fără lichid în pericard." },
        { stadii: [2], sansa: 1, concludent: true, text: "eFAST: lichid masiv în toate cadranele. Fără pneumotorax. Fără lichid în pericard." }
      ],
      // CT neclar la 9%, aprobat de autor. Splina nu s-a putut evalua la 14 din 150 de politraumatizați (Karlo, Emerg Radiol 2011): 6% cu brațele ridicate, 14% cu ele pe lângă corp
      ct: [
        { stadii: [0], sansa: 0.09, concludent: false, text: "Lichid perisplenic. Splină greu de evaluat din cauza artefactelor de mișcare." },
        { stadii: [1], sansa: 0.4, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.09, concludent: false, text: "Lichid perisplenic. Splină greu de evaluat din cauza artefactelor de mișcare." },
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
    contrastNecesar: "Fără contrast se vede sângele din abdomen, dar nu se vede cât de gravă este ruptura și nici dacă splina sângerează chiar acum. Tocmai acestea hotărăsc, la pacientul stabil, între operație și supraveghere.",   // aprobat de autor
    prezumtiv: { corect: "splina", acceptabil: ["traumatism-abdominal"], suficient: ["hemoperitoneu"] },  // decizia autorului
    stabilizare: { sange: [0, 2, 2], factor: 0.7 },  // sange: 0 cât e stabil; ambele aprobate de autor
    internare: { pat: 1, ati: 0.22 },    // înlocuită de forme; la ATI rămân stabili până dimineața cam 6–7 din 10, ca medie a formelor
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
    riscDecesStadiu: [0, 0.08, 0.25],    // cu riscul de bază: 12% agravat, 29% critic, la toate formele (decizia autorului)
    ctHotaraste: true,                   // ecografia arată ruptura, dar nu și extravazarea
    // Formele arată la fel la examen, la analize și la ecografie; diferența o face CT-ul.
    forme: [
      {
        id: "fara-extravazare",
        sansa: 0.7,
        diagnostic: "Ruptură de splină posttraumatică, fără extravazare",
        sansaAgravare: [0.0353, 0.083, 0.123],  // decizia autorului: 25%, 50%, 65% în 4 ore
        internare: { pat: 0.48, ati: 0.24 },  // la ATI, cam 8 din 10 rămân stabili până dimineața; pe secție, cam 6 din 10 (review, aprobat de autor)
        scor: { internatNeoperat: [1, 0.1, 0.05], internatPeSectie: [0.5, 0.1, 0.05] },  // pe secție: aprobat de autor
        ct: [
          { stadii: [0], sansa: 0.91, concludent: true, text: "Hematom subcapsular splenic mare, fără extravazare evidentă. Lichid perisplenic și în pelvis. Fără alte leziuni abdominale." },  // ultima propoziție: aprobată de autor
          { stadii: [1], sansa: 0.6, concludent: true, text: "Hematom splenic rupt, lichid liber în cantitate mare. Fără extravazare arterială evidentă." }  // textul: review 2, aprobat de autor
        ],
        ctNativ: [   // aprobat de autor
          { stadii: [0], sansa: 0.55, concludent: false, text: "Lichid cu densitate de sânge în jurul splinei și în pelvis, cu un cheag mai dens lângă splină. Conturul splinei este șters. Fără gaz liber." },
          { stadii: [0], sansa: 0.36, concludent: false, text: "Lichid cu densitate de sânge în jurul splinei și în pelvis. În splină nu se disting zone modificate. Fără gaz liber." },
          { stadii: [1], sansa: 0.6, concludent: true, text: "Lichid cu densitate de sânge, în cantitate mare, în tot abdomenul, cu cheaguri în jurul splinei. Conturul splinei nu se distinge." }
        ],
        lectie: "Lipsa extravazării la CT nu ajunge pentru tratamentul conservator. Supravegherea la ATI este potrivită doar dacă pacientul este stabil, nu are iritație peritoneală și nici alte leziuni abdominale care cer operație. Dacă una dintre condiții nu este îndeplinită, se operează. Și pacientul stabil poate fi operat; pe secție nu este în siguranță." // condițiile sunt ale autorului
      },
      {
        id: "cu-extravazare",
        sansa: 0.2,                      // aleasă de autor, după studii: 22% leziuni vasculare la CT (Marmery 2008), 8–19% extravazare în alte serii
        diagnostic: "Ruptură de splină posttraumatică, cu sângerare activă",
        sansaAgravare: [0.1397, 0.2111, 0.3123],  // decizia autorului: 70%, 85%, 95% în 4 ore
        internare: { pat: 1, ati: 0.22 },  // la ATI, cam 4 din 10 rămân stabili până dimineața
        ct: [
          { stadii: [0], sansa: 0.91, concludent: true, text: "Lacerație splenică profundă, cu extravazare de contrast. Lichid liber în cantitate medie." },
          { stadii: [1], sansa: 0.6, concludent: true, text: "Splină fragmentată, extravazare activă, lichid liber în cantitate mare." }
        ],
        ctNativ: [   // aprobat de autor
          { stadii: [0], sansa: 0.55, concludent: false, text: "Lichid cu densitate de sânge în jurul splinei și în pelvis, cu un cheag mai dens lângă splină. Conturul splinei este șters. Fără gaz liber." },
          { stadii: [0], sansa: 0.36, concludent: false, text: "Lichid cu densitate de sânge în jurul splinei și în pelvis. În splină nu se disting zone modificate. Fără gaz liber." },
          { stadii: [1], sansa: 0.6, concludent: true, text: "Lichid cu densitate de sânge, în cantitate mare, în tot abdomenul, cu cheaguri în jurul splinei. Conturul splinei nu se distinge." }
        ],
        // supravegherea nu mai este tratamentul potrivit; dacă CT-ul nu a arătat extravazarea, rămâne totuși o decizie bună (aprobat de autor)
        scor: { internatNeoperat: [0.5, 0.1, 0.05], internatDupaCTNeclar: [1, 0.1, 0.05] },
        lectie: "Extravazarea la CT înseamnă sângerare activă. Spitalul nu are embolizare, deci se operează cu echipa completă. Hemoglobina inițială bună nu exclude hemoragia."
      },
      {
        // Cerută de autor: pacient stabil, fără extravazare, dar cu indicație operatorie. Toate valorile și textele ei sunt aprobate de autor
        id: "leziune-intestin",
        sansa: 0.1,                      // în registre, cam 3% dintre rupturile de splină izolate (Swaid 2014, citat de Hsieh 2014); mai des aici, ca să fie întâlnită
        diagnostic: "Ruptură de splină posttraumatică, fără extravazare, cu leziune de intestin",
        sansaAgravare: [0.0619, 0.1082, 0.1591],  // 40%, 60%, 75% în 4 ore
        internare: { pat: 1, ati: 0.8 }, // supravegherea nu închide perforația
        ct: [
          { stadii: [0], sansa: 0.91, concludent: true, text: "Hematom subcapsular splenic, fără extravazare evidentă. Ansă subțire cu perete îngroșat, lichid între anse și bule fine de gaz lângă ea." },
          { stadii: [1], sansa: 0.6, concludent: true, text: "Hematom splenic, fără extravazare evidentă. Ansă subțire cu perete întrerupt, gaz liber și lichid liber în cantitate mare." }
        ],
        ctNativ: [   // aprobat de autor
          { stadii: [0], sansa: 0.6, concludent: true, text: "Lichid cu densitate de sânge în jurul splinei. Ansă subțire cu perete îngroșat, lichid între anse și bule fine de gaz în afara ei." },
          { stadii: [0], sansa: 0.31, concludent: false, text: "Lichid cu densitate de sânge în jurul splinei și puțin lichid între anse. Câteva bule de gaz lângă o ansă subțire, greu de spus dacă sunt în afara ei." },
          { stadii: [1], sansa: 0.6, concludent: true, text: "Gaz liber și lichid cu densitate de sânge, în cantitate mare, cu cheaguri în jurul splinei. Ansă subțire cu perete îngroșat." }
        ],
        scor: { internatNeoperat: [0.5, 0.1, 0.05], internatDupaCTNeclar: [1, 0.1, 0.05] },  // ca la extravazare
        operatie: { nume: "Splenectomie și sutură intestinală", durata: 110, riscComplicatii: 0.25 },
        motivOperatie: "La CT, splina nu sângerează activ, dar lângă o ansă de intestin se văd gaz și lichid, semn că și intestinul este rănit. O astfel de leziune nu se închide singură, așa că pacientul trebuie operat, chiar dacă este stabil.",
        lectie: "Lipsa extravazării nu înseamnă tratament conservator: leziunea de intestin cere operație și la pacientul stabil. La început abdomenul poate fi moale, pentru că iritația peritoneală apare abia după câteva ore. Un CT neclar se repetă după 6 ore, dacă pacientul rămâne stabil. Întârzierea operației poate crește riscul de deces." // CT-ul repetat: aprobat de autor
      }
    ]
  },

  {
    id: "colecistita",
    indiciu: {
      intai: ["eco", "ct"],
      context: "Durerea este sub coastele din dreapta, în dreptul vezicii biliare, și se accentuează când pacientul inspiră adânc.",
      tratament: "Vezica biliară inflamată se scoate prin operație, iar rezultatele sunt mai bune dacă intervenția nu se amână."
    },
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
    prezentari: [
      {
        id: "semne-putine",
        motiv: "Disconfort epigastric și greață de o zi, fără poftă de mâncare.",
        stadii: [{ semne: { temp: 37.3 }, examen: "Epigastru și hipocondru drept discret sensibile, fără apărare." }],
        nota: "Semnele locale pot fi minime, fără febră. Ecografia și analizele inflamatorii o arată."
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
        { nume: "Fosfatază alcalină", valori: [[60, 160], [90, 240], [100, 300]] },
        // aprobat de autor: NT-proBNP 255 și 340 (PMID 40216437); D-dimeri 540, la forma gangrenoasă 1.020 (39757162)
        { nume: "NT-proBNP", valori: [[50, 500], [120, 1200], [250, 4000]] },
        { nume: "D-dimeri", valori: [[300, 1100], [500, 2200], [1500, 6500]] }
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
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.6, concludent: true, text: "Colecist destins, cu perete îngroșat și grăsime infiltrată în jur. Cale biliară principală de calibru normal." },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Colecist destins, fără alte modificări clare. Nu se văd calculi." },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecist destins, cu conținut dens și perete îngroșat, neregulat. Lichid și grăsime infiltrată în jur." },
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
    indiciu: {
      intai: [],
      context: "Umflătura din zona inghinală este tare, dureroasă și nu mai intră la loc. Vărsăturile și balonarea arată că în ea este prinsă o porțiune de intestin, prin care nu mai trece nimic.",
      tratament: "Intestinul prins în hernie poate rămâne fără sânge în doar câteva ore, de aceea operația nu se amână."
    },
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
    prezentari: [
      {
        id: "nevazuta", evidentClinic: false,
        motiv: "Crampe abdominale, balonare și vărsături de 10 ore. Operație de apendicită în tinerețe.",
        stadii: [{ examen: "Abdomen moderat destins, cicatrice veche în fosa iliacă dreaptă. Regiunile inghinale sunt greu de examinat din cauza obezității." }],
        nota: "La pacientul obez, o hernie mică se poate pierde la examen, iar cicatricea duce gândul la bride. La orice ocluzie se caută hernia, la nevoie cu ecografie sau CT."
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[8500, 13500], [12500, 19000], [16000, 25000]] },
        { nume: "Lactat", valori: [[0.9, 2.2], [2.2, 4.2], [4, 8]] },
        { nume: "Uree", valori: [[25, 55], [40, 90], [70, 160]] },
        { nume: "Potasiu", valori: [[3.3, 4.5], [3.1, 4.4], [3, 5.4]] },
        // aprobat de autor: D-dimeri 690 la hernia încarcerată, 1.280 la cea strangulată (PMID 41105324); NT-proBNP după vârstă (41143903)
        { nume: "NT-proBNP", valori: [[50, 500], [120, 1200], [250, 4000]] },
        { nume: "D-dimeri", valori: [[200, 1400], [500, 2200], [1500, 6500]] }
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
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 1, concludent: true, text: "Ansă intestinală în sacul herniar, cu anse destinse deasupra și colabate dedesubt. Fără gaz liber." },
        { stadii: [1], sansa: 0.55, concludent: true, text: "Ansă cu perete îngroșat și spontan dens în sacul herniar, lichid în sac, grăsimea din jur infiltrată. Anse mult destinse deasupra." },
        { stadii: [1], sansa: 0.45, concludent: true, text: "Ansă cu perete îngroșat în sacul herniar, lichid în sac, grăsimea din jur infiltrată. Anse mult destinse deasupra." },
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
    sonde: {                             // aprobat de autor: intestinul prins în hernie dă aceeași stază ca o ocluzie
      nazogastrica: { rezultat: [
        "Se evacuează 400 ml de lichid verzui.",
        "Se evacuează 900 ml de lichid cu aspect fecaloid.",
        "Se evacuează 1.300 ml de lichid cu aspect fecaloid."
      ] }
    },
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
    indiciu: {
      intai: [],
      context: "Umflătura este roșie, caldă și moale în mijloc, semn că sub piele s-a adunat puroi.",
      tratament: "Puroiul trebuie evacuat printr-o incizie. Antibioticele singure nu sunt suficiente."
    },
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
        { nume: "CRP", valori: [[5, 90], [60, 220], [110, 320]] },
        // aprobat de autor: D-dimeri 900 la abces, 3.170 la gangrena Fournier (PMID 41023712)
        { nume: "D-dimeri", valori: [[200, 1300], [500, 2200], [1000, 5500]] }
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
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.5, concludent: true, text: "Zonă de densitate lichidiană de 4 cm, superficială, perianal, cu grăsime infiltrată în jur." },
        { stadii: [0], sansa: 0.5, concludent: false, text: "Țesuturi perianale îngroșate, cu grăsime infiltrată. Nu se poate deosebi edemul de o colecție." },
        { stadii: [1], sansa: 0.8, concludent: true, text: "Zonă de densitate lichidiană de 7 cm, perianal, cu prelungire în fosa ischiorectală. Grăsime infiltrată până spre fesă." },
        { stadii: [1], sansa: 0.2, concludent: false, text: "Țesuturi îngroșate și grăsime infiltrată perianal, în fosa ischiorectală și spre fesă. Nu se delimitează clar o colecție." },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz în țesuturile moi, extins la perineu și fesă, cu fascii îngroșate și grăsime infiltrată în jur." }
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
    lectie: "Operație scurtă, potrivită pentru echipa parțială. Nu aștepta imagistica. Fără diabet, imunosupresie sau semne de sepsis, poate aștepta câteva ore. Cu oricare dintre ele, drenajul este urgent. Crepitațiile sau zonele violacee înseamnă gangrenă Fournier și cer debridare largă imediată, cu echipa completă, și antibiotice cu spectru larg, începute odată cu pregătirea operației. Debridarea se reia până nu mai rămâne țesut necrozat." // antibioticele: aprobat de autor
  },

  {
    id: "pancreatita",
    indiciu: {
      intai: ["analize", "eco", "ct"], ajung: "Biochimie",
      context: "Durerea este foarte puternică, în partea de sus a abdomenului, în dreptul stomacului și al pancreasului. Ca să afli de unde vine, cere analizele: lipaza, din biochimie, crește mult când pancreasul este bolnav.",
      tratament: {                       // aprobat de autor
        supraveghere: "Pancreasul este inflamat, dar inima, plămânii și rinichii lucrează bine. Nu este nevoie de operație: pacientul se tratează pe secție, cu lichide, medicamente împotriva durerii și supraveghere.",
        agravat: "Starea s-a agravat, dar nimic nu arată o complicație care să se poată repara prin operație. Pacientul are nevoie de terapie intensivă, unde i se susțin inima, plămânii și rinichii."
      }
    },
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
    prezentari: [
      // Doar forma edematoasă: celelalte două se văd deja din semnele vitale.
      perecheDe(PERECHI.ulcerPancreatita, "ulcer-perforat",
        "Durerea bruscă și apărarea pot arăta ca un ulcer perforat, mai ales după antiinflamatoare. Înainte de operație, caută gazul liber și cere lipaza.",   // aprobat de autor
        { forma: "edematoasa" })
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
        { nume: "GGT", valori: [[30, 250], [40, 320], [50, 360]] },
        // aprobat de autor: D-dimeri 1.534 la forma ușoară, 2.960 la cea severă (PMID 42827233); NT-proBNP în medie 345 (33842589)
        { nume: "NT-proBNP", valori: [[50, 500], [120, 1200], [250, 4000]] },
        { nume: "D-dimeri", valori: [[600, 2500], [1500, 5000], [2500, 9000]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.35, concludent: true, text: "Pancreas mărit, cu contur șters și lichid peripancreatic. Calculi veziculari." },
        { stadii: [0], sansa: 0.65, concludent: false, text: "Pancreasul nu se vede din cauza gazelor. Puțin lichid în epigastru. Calculi veziculari." },
        { stadii: [1, 2], sansa: 0.5, concludent: true, text: "Pancreas mărit și neomogen, lichid peripancreatic în cantitate mare." },
        { stadii: [1, 2], sansa: 0.5, concludent: false, text: "Lichid în etajul abdominal superior. Pancreasul nu se vede din cauza gazelor." }
      ],
      ct: [
        { stadii: [1], sansa: 1, concludent: true, text: "Colecții lichidiene peripancreatice. Fără gaz liber." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [1], sansa: 1, concludent: true, text: "Pancreas mărit, cu contur șters. Colecții lichidiene peripancreatice. Fără gaz liber." }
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
    sonde: {                             // staza mai mare: decizia autorului; cantitățile, aprobate de autor
      nazogastrica: { rezultat: [
        "Se evacuează 600 ml de lichid gastric verzui. Pacientul se simte mai puțin balonat.",
        "Se evacuează 900 ml de lichid gastric verzui.",
        "Se evacuează 1.200 ml de lichid gastric verzui."
      ] }
    },
    prezumtiv: { corect: "pancreatita", acceptabil: ["abdomen-acut"] },
    stabilizare: { sange: 0 },
    internare: { pat: 0.4, ati: 0.2 },
    sectieDacaLipsesteATI: true,
    scor: {                              // internarea este tratamentul corect; după agravare, la ATI
      internatNeoperat: [1, 0.7, 0.3],
      internatPeSectie: [1, 0.5, 0.1],
      operat: [0.5, 0.5, 0.2],           // critic: aprobat de autor (era 0.5); la alte boli decompensate, operația este o greșeală (regula autorului)
      operatCuComplicatii: [0.25, 0.25, 0.1]  // critic: aprobat de autor (era 0.25)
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
    // Regula autorului: cele mai multe pancreatite sunt edematoase, nu se operează și se pot interna pe secție. Cele severe merg la ATI
    // și doar rar ajung critice. La critic, operația nu este o greșeală dacă a apărut o complicație acută; este o greșeală dacă
    // pacientului i s-au decompensat bolile pe care le avea deja.
    // Forma nu e ascunsă până la CT: severitatea se vede din semnele vitale, examen și analize, iar bolile vechi, din motiv.
    // Proporțiile: forme ușoare 61–81% în registre (clasificarea Atlanta revizuită), restul moderat severe și severe.
    forme: [
      {
        id: "edematoasa",
        sansa: 0.75,                     // aprobat de autor
        diagnostic: "Pancreatită acută edematoasă",
        sansaAgravare: [0.004, 0.015, 0.049],  // aprobat de autor: 3% în 4 ore, cât e stabilă
        stadii: [{ semne: { AV: 98, SpO2: 97 } }],  // aprobat de autor
        analize: [
          { nume: "Lactat", valori: [[0.8, 1.9], [2.4, 4.4], [4.2, 8.5]] }  // aprobat de autor la pacientul stabil
        ],
        ct: [
          { stadii: [0], sansa: 0.55, concludent: true, text: "Pancreas mărit difuz, cu infiltrarea grăsimii din jur și lichid peripancreatic. Fără gaz liber." },
          { stadii: [0], sansa: 0.20, concludent: true, text: "Edem al capului pancreatic și al duodenului, calculi veziculari. Fără gaz liber." },
          { stadii: [0], sansa: 0.25, concludent: false, text: "Puțin lichid în epigastru, în jurul duodenului. Nu se vede gaz liber." },
          { stadii: [2], sansa: 1, concludent: true, text: "Colecții lichidiene peripancreatice. Fără gaz liber." }
        ],
        ctNativ: [   // aprobat de autor
          { stadii: [0], sansa: 0.55, concludent: true, text: "Pancreas mărit difuz, cu contur șters, infiltrarea grăsimii din jur și lichid peripancreatic. Fără gaz liber." },
          { stadii: [0], sansa: 0.2, concludent: true, text: "Cap pancreatic mărit, cu grăsime infiltrată în jurul lui și al duodenului. Calculi veziculari. Fără gaz liber." },
          { stadii: [0], sansa: 0.25, concludent: false, text: "Puțin lichid în epigastru, în jurul duodenului. Nu se vede gaz liber." },
          { stadii: [2], sansa: 1, concludent: true, text: "Pancreas mărit, cu contur șters. Colecții lichidiene peripancreatice. Fără gaz liber." }
        ],
        lectie: "Seamănă cu ulcerul perforat, dar nu se operează. Lipaza mult crescută susține pancreatita, însă poate crește și în ulcerul perforat, iar lipsa gazului liber nu îl exclude. Durerea bruscă, cu un abdomen foarte tare, cere CT înainte să te oprești la acest diagnostic. Cele mai multe pancreatite sunt edematoase, fără suferința altor organe, și se tratează pe secție, cu lichide, calmante și supraveghere. Valoarea lipazei nu arată cât de gravă este boala."  // fraza despre lipază și cea despre CT: aprobat de autor
      },
      {
        id: "severa",
        sansa: 0.19,                     // aprobat de autor
        diagnostic: "Pancreatită acută severă",
        indiciu: {                       // aprobat de autor
          loc: "ati",
          tratament: {
            supraveghere: "Respirația rapidă, oxigenul scăzut și lactatul crescut arată că inflamația a început să afecteze și alte organe. Pacientul nu se operează, dar are nevoie de terapie intensivă de la început.",
            agravat: "Starea s-a agravat, dar nimic nu arată o complicație care să se poată repara prin operație. Pacientul are nevoie de terapie intensivă, unde i se susțin inima, plămânii și rinichii.",
            instabil: "Abdomenul s-a umflat atât de tare încât apasă pe vasele de sânge, pe plămâni și pe rinichi. Presiunea măsurată este foarte mare, iar în acest stadiu tratamentul fără operație nu mai ajunge. Abdomenul trebuie deschis, ca presiunea să scadă."  // aprobat de autor
          }
        },
        stadii: [
          { semne: { TA: "115/70", AV: 113, temp: 38.1, SpO2: 93 }, examen: "Durere și apărare în tot etajul abdominal superior. Abdomen destins, fără zgomote intestinale. Respirație rapidă." },  // aprobat de autor
          null,
          { examen: "Abdomen în tensiune, foarte destins. Presiunea din abdomen, măsurată acum prin vezica urinară, este de 26 mmHg. Dispnee severă, oligurie." }  // textul și presiunea: aprobate de autor (peste 20, cu suferință de organ, înseamnă sindrom de compartiment)
        ],
        sansaAgravare: [0.056, 0.075, 0.049],  // aprobat de autor: la ATI, critică la 13% dintre cei internați până la 18:00 (ținta autorului), la 3% dintre cei sosiți la 02:00
        analize: [                       // aprobat de autor
          { nume: "Lactat", valori: [[2.2, 3.8], [2.6, 4.6], [4.2, 8.5]] },
          { nume: "Leucocite", valori: [[13500, 20000], [14000, 21000], [17000, 27000]] },
          { nume: "Hemoglobină", valori: [[14.5, 17.5], [13.5, 17], [12, 16]] },
          { nume: "Uree", valori: [[48, 80], [55, 100], [80, 160]] },
          { nume: "Creatinină", valori: [[1.1, 1.8], [1.3, 2.4], [1.8, 3.6]] },
          // aprobat de autor: forma severă (PMID 42827233); NT-proBNP în medie 578 (33842589)
          { nume: "NT-proBNP", valori: [[80, 900], [150, 1500], [250, 4000]] },
          { nume: "D-dimeri", valori: [[1200, 4700], [1500, 5000], [2500, 9000]] }
        ],
        ct: [
          { stadii: [0], sansa: 0.85, concludent: true, text: "Pancreas mărit și neomogen, cu lichid peripancreatic în cantitate mare. Lichid pleural în stânga. Fără gaz liber." },  // aprobat de autor
          { stadii: [0], sansa: 0.15, concludent: false, text: "Lichid în etajul abdominal superior, în jurul duodenului. Nu se vede gaz liber." },  // aprobat de autor
          { stadii: [2], sansa: 1, concludent: true, text: "Colecții lichidiene peripancreatice mari, abdomen mult destins. Diafragm ridicat, venă cavă inferioară turtită. Fără gaz liber." }  // aprobat de autor
        ],
        ctNativ: [   // aprobat de autor
          { stadii: [0], sansa: 0.85, concludent: true, text: "Pancreas mărit, cu contur șters și lichid peripancreatic în cantitate mare. Lichid pleural în stânga. Fără gaz liber." },
          { stadii: [0], sansa: 0.15, concludent: false, text: "Lichid în etajul abdominal superior, în jurul duodenului. Nu se vede gaz liber." },
          { stadii: [2], sansa: 1, concludent: true, text: "Colecții lichidiene peripancreatice mari, abdomen mult destins. Diafragm ridicat, venă cavă inferioară turtită. Fără gaz liber." }
        ],
        scor: {
          internatNeoperat: [1, 0.7, 0.3],
          internatPeSectie: [0.5, 0.5, 0.1],  // aprobat de autor la pacientul stabil: locul este la ATI de la început
          operat: [0.5, 0.5, 1],         // critic: aprobat de autor; operația are indicație
          operatCuComplicatii: [0.25, 0.25, 0.6]
        },
        operatie: { critic: { nume: "Laparotomie de decompresie, cu abdomenul lăsat deschis" } },  // aprobat de autor
        lectie: "Pancreatita care se anunță severă se recunoaște după efectul asupra altor organe: puls și respirație rapide, saturație scăzută, lactat și uree crescute. Severă cu adevărat este dacă suferința organelor durează peste 48 de ore. Locul ei este la ATI de la început, fără operație. Rar, pacientul devine critic prin presiune prea mare în abdomen, sângerare sau intestin fără sânge. O presiune de peste 20 mmHg, cu suferința altor organe, se tratează întâi cu sondă, sedare și drenaj; dacă nu ajung, abdomenul se deschide."  // 48 de ore și ultima frază: aprobat de autor
      },
      {
        id: "boli-decompensate",
        sansa: 0.06,                     // aprobat de autor
        diagnostic: "Pancreatită acută severă, la un pacient cu insuficiență cardiacă și boală pulmonară cronică",
        varsta: [58, 78],                // aprobat de autor
        motiv: [                         // aprobat de autor
          "Durere epigastrică violentă, instalată brusc acum 5 ore, cu vărsături repetate. Se tratează pentru insuficiență cardiacă și boală pulmonară cronică.",
          "Durere epigastrică intensă de 6 ore, care iradiază în spate. Are insuficiență cardiacă și boală pulmonară cronică, cu internări repetate."
        ],
        indiciu: {                       // aprobat de autor
          loc: "ati",
          tratament: {
            supraveghere: "Respirația rapidă, oxigenul scăzut și lactatul crescut arată că inflamația a început să afecteze și alte organe. Pacientul nu se operează, dar are nevoie de terapie intensivă de la început.",
            agravat: "Starea s-a agravat, dar nimic nu arată o complicație care să se poată repara prin operație. Pacientul are nevoie de terapie intensivă, unde i se susțin inima, plămânii și rinichii."
          }
        },
        stadii: [
          { semne: { TA: "115/70", AV: 113, temp: 38.1, SpO2: 93 }, examen: "Durere și apărare în tot etajul abdominal superior. Abdomen destins, fără zgomote intestinale. Respirație rapidă." },  // aprobat de autor
          null,
          { examen: "Abdomen moderat destins, fără apărare. Dispnee severă, raluri la ambele baze, edeme la glezne, oligurie." }  // aprobat de autor
        ],
        sansaAgravare: [0.056, 0.075, 0.049],  // aprobat de autor: la ATI, critică la 13% dintre cei internați până la 18:00 (ținta autorului), la 3% dintre cei sosiți la 02:00
        analize: [                       // aprobat de autor
          { nume: "Lactat", valori: [[2.2, 3.8], [2.6, 4.6], [4.2, 8.5]] },
          { nume: "Leucocite", valori: [[13500, 20000], [14000, 21000], [17000, 27000]] },
          { nume: "Hemoglobină", valori: [[14.5, 17.5], [13.5, 17], [12, 16]] },
          { nume: "Uree", valori: [[48, 80], [55, 100], [80, 160]] },
          { nume: "Creatinină", valori: [[1.1, 1.8], [1.3, 2.4], [1.8, 3.6]] },
          // aprobat de autor: insuficiență cardiacă cunoscută, 3.423 la o boală acută (PMID 33477268); forma severă (42827233)
          { nume: "NT-proBNP", valori: [[1500, 6000], [3000, 12000], [6000, 25000]] },
          { nume: "D-dimeri", valori: [[1200, 4700], [1500, 5000], [2500, 9000]] }
        ],
        ct: [
          { stadii: [0], sansa: 0.85, concludent: true, text: "Pancreas mărit și neomogen, cu lichid peripancreatic în cantitate mare. Lichid pleural în stânga. Fără gaz liber." },  // aprobat de autor
          { stadii: [0], sansa: 0.15, concludent: false, text: "Lichid în etajul abdominal superior, în jurul duodenului. Nu se vede gaz liber." },  // aprobat de autor
          { stadii: [2], sansa: 1, concludent: true, text: "Colecții lichidiene peripancreatice mici. Cord mărit, lichid pleural bilateral. Fără gaz liber." }  // aprobat de autor
        ],
        ctNativ: [   // aprobat de autor
          { stadii: [0], sansa: 0.85, concludent: true, text: "Pancreas mărit, cu contur șters și lichid peripancreatic în cantitate mare. Lichid pleural în stânga. Fără gaz liber." },
          { stadii: [0], sansa: 0.15, concludent: false, text: "Lichid în etajul abdominal superior, în jurul duodenului. Nu se vede gaz liber." },
          { stadii: [2], sansa: 1, concludent: true, text: "Colecții lichidiene peripancreatice mici. Cord mărit, lichid pleural bilateral. Fără gaz liber." }
        ],
        scor: {
          internatNeoperat: [1, 0.7, 0.3],
          internatPeSectie: [0.5, 0.5, 0.1],  // aprobat de autor la pacientul stabil
          operat: [0.5, 0.5, 0.2],       // critic: aprobat de autor; operația este o greșeală
          operatCuComplicatii: [0.25, 0.25, 0.1]
        },
        stabilizare: { sange: 0, factor: [0.4, 0.4, 0.8] },  // aprobat de autor: la critic, inima nu mai duce lichidele
        lectie: "Pancreatita severă poate dezechilibra bolile pe care pacientul le avea deja, deci locul lui este la ATI de la început. Dacă devine critic din cauza inimii și a plămânilor, cu un abdomen care nu este în tensiune și fără nimic de reparat la CT, rămâne la ATI, iar operația este o greșeală."  // aprobat de autor
      }
    ]
  },

  {
    id: "ocluzie",
    indiciu: {
      intai: ["rx", "ct"], rx: ["abdomen"], doar: true,
      ctNeclar: {
        supraveghere: "CT-ul nu arată dacă intestinul suferă. Pacientul rămâne sub supraveghere și se operează la primul semn de agravare.",
        operatie: "CT-ul nu arată dacă intestinul suferă, dar lactatul crescut este un semn de alarmă. În această situație, operația este mai sigură decât așteptarea.",
        lactat: 2.4   // aprobat de autor (era 2): până la 2,4, lactatul poate fi și al ocluziei simple
      },
      context: "Crampele, vărsăturile și balonarea arată că intestinul este blocat. Cicatricea poate fi explicația: după o operație, în abdomen se pot forma benzi de țesut care strâng intestinul.",
      tratament: {
        supraveghere: "Intestinul este blocat, dar nimic nu arată că ar suferi. De multe ori se deblochează fără operație, cu lichide și cu o sondă care golește stomacul.",
        operatie: "O porțiune de intestin este prinsă la ambele capete și riscă să rămână fără sânge. Sonda și lichidele nu sunt suficiente, este nevoie de operație.",
        instabil: "Starea s-a agravat, iar intestinul poate fi în suferință. Sonda și lichidele nu mai sunt suficiente, este nevoie de operație."
      }
    },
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
    prezentari: [
      {
        id: "cu-scaun",
        motiv: "Crampe, balonare și vărsături de o zi, după o masă la restaurant. Două scaune moi azi-dimineață.",
        stadii: [{ examen: "Abdomen moderat destins, sensibil difuz, fără apărare. Zgomote intestinale intense. Cicatrice veche pe linia mediană." }],
        nota: "La începutul ocluziei, intestinul de sub obstacol se golește, deci un scaun nu o exclude. Cicatricea, balonarea și vărsăturile cer o imagine."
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
        { nume: "Clor", valori: [[92, 103], [89, 101], [86, 102]] },
        // aprobat de autor: la fel la ambele forme, ca să nu o trădeze; D-dimeri 670 fără ischemie, 1.430 cu ischemie (PMID 38976662); NT-proBNP după vârstă (41143903)
        { nume: "NT-proBNP", valori: [[50, 500], [120, 1200], [250, 4000]] },
        { nume: "D-dimeri", valori: [[200, 1500], [500, 2500], [1300, 6000]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.45, concludent: true, text: "Anse subțiri destinse, cu peristaltică de luptă." },
        { stadii: [0, 1, 2], sansa: 0.55, concludent: false, text: "Anse destinse, pline cu gaz. Examinare limitată." },
        { stadii: [1, 2], sansa: 0.45, concludent: true, text: "Anse subțiri mult destinse, fără peristaltică, cu perete îngroșat și lichid între ele." }
      ],
      ct: [
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Anse subțiri cu perete care nu captează contrastul, zonă de tranziție și lichid între anse." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.6, concludent: false, text: "Anse subțiri destinse, de 4 cm, cu niveluri hidroaerice. Zonă de tranziție vizibilă, anse distale colabate. Fără gaz liber. Irigația peretelui intestinal nu se poate aprecia." },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Anse subțiri destinse, cu niveluri hidroaerice. Locul trecerii spre ansele colabate nu se poate preciza. Fără gaz liber. Irigația peretelui intestinal nu se poate aprecia." },
        { stadii: [1, 2], sansa: 0.55, concludent: true, text: "Anse subțiri mult destinse, cu zonă de tranziție. Pe un segment, perete îngroșat și spontan dens. Mezenter infiltrat, lichid între anse, fără gaz liber." },
        { stadii: [1, 2], sansa: 0.45, concludent: true, text: "Anse subțiri mult destinse, cu perete îngroșat și zonă de tranziție. Mezenter infiltrat, lichid între anse, fără gaz liber." }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0], sansa: 0.7, concludent: true, text: "Niveluri hidroaerice multiple pe anse subțiri, fără gaz în colon." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Câteva niveluri hidroaerice, gaz prezent în colon." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Anse subțiri mult destinse, cu niveluri hidroaerice multiple. Fără gaz liber." }
      ]
    },
    sonde: {                             // aspectul fecaloid: decizia autorului; cantitățile, și „deCe”, aprobate de autor
      nazogastrica: {
        indicata: true,
        deCe: "Intestinul blocat se umple, iar lichidul se întoarce în stomac. Sonda îl scoate, oprește vărsăturile și ferește plămânii.",
        rezultat: [
          "Se evacuează 800 ml de lichid cu aspect fecaloid.",
          "Se evacuează 1.200 ml de lichid cu aspect fecaloid.",
          "Se evacuează 1.500 ml de lichid cu aspect fecaloid."
        ]
      }
    },
    contrastNecesar: "CT-ul fără contrast arată blocajul la fel de bine: ansele destinse, nivelurile și, de multe ori, zona de tranziție. Nu arată însă dacă sângele mai ajunge la intestin, iar de asta depinde alegerea între sondă și operație.",   // aprobat de autor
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
        lectie: "Ocluzia prin bride fără semne de suferință a ansei se tratează întâi conservator: sondă, perfuzii, reevaluare. Durerea continuă și apărarea cer operație. Lactatul în creștere este un semn de alarmă: cere reevaluare imediată și un CT nou, dacă primul nu a fost clar." // ultima frază: aprobat de autor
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
        scor: { internatDupaCTNeclar: [1, 0.1, 0.05] },   // aprobat de autor, ca la splină
        ct: [
          { stadii: [0], sansa: 0.6, concludent: true, text: "Ansă închisă în pelvis, cu mezenter edemațiat. Anse subțiri destinse deasupra." },  // review, aprobat de autor
          { stadii: [0], sansa: 0.4, concludent: false, text: "Anse subțiri destinse, fără o zonă de tranziție clară." }
        ],
        lectie: "Ansa închisă nu se golește prin sondă și se poate necroza în câteva ore, deci se operează de urgență. Radiografia și ecografia arată ocluzia, dar nu și ansa închisă. O poate opera echipa parțială."
      }
    ]
  },

  // Cerut de autor: stenoza se internează, iar pe sondă ies 2–3 litri. Restul cazului, aprobat de autor.
  {
    id: "stenoza",
    indiciu: {
      intai: ["sonda", "analize", "ct"], doar: true,   // aprobat de autor: sonda înaintea imaginilor
      neclar: "CT-ul nu a lămurit de tot cazul, dar vărsăturile cu mâncare veche arată că stomacul nu se mai golește.",
      context: "Pacientul varsă mâncare înghițită cu multe ore înainte, iar stomacul este plin și pe nemâncate. Conținutul stomacului nu mai trece în intestin.",
      tratament: {
        supraveghere: "Ieșirea din stomac s-a îngustat, iar vărsăturile au scos din organism multă apă și multe săruri. Întâi se înlocuiesc ele, pe secție. Operația sau endoscopia se hotărăște în zilele următoare, nu în gardă.",
        agravat: "Pacientul a pierdut atât de multă apă și atâtea săruri încât inima și rinichii au de suferit. Are nevoie de terapie intensivă, nu de operație în noaptea aceasta."
      }
    },
    varsta: [48, 80],
    gravitate: 2,
    tratament: "conservator",
    motiv: [
      "Vărsături abundente de 5 zile, seara, cu resturi din mâncarea de ieri. A slăbit 8 kg în două luni.",
      "Se umflă după câteva înghițituri, apoi varsă mult. Durerea trece după ce varsă. A avut ulcer acum 10 ani."
    ],
    stadii: [
      {
        semne: { TA: "110/70", AV: 102, temp: 36.7, SpO2: 97 },
        examen: "Epigastru destins, cu clapotaj pe nemâncate. Restul abdomenului este suplu, fără apărare. Mucoase uscate, pliu cutanat persistent.",
        sansaAgravare: 0.013             // 10% în 4 ore
      },
      {
        semne: { TA: "95/60", AV: 118, temp: 36.6, SpO2: 96 },
        examen: "Stomac foarte destins, vizibil sub peretele abdominal. Slăbiciune musculară, somnolență, oligurie.",
        sansaAgravare: 0.035             // 25% în 4 ore
      },
      {
        semne: { TA: "75/45", AV: 136, temp: 36.1, SpO2: 92 },
        examen: "Răspunsuri incoerente, extremități reci, puls slab. Abdomen suplu, cu epigastrul foarte destins.",
        sansaAgravare: 0.062             // 40% în 4 ore
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[6000, 11500], [8000, 14000], [11000, 18000]] },
        { nume: "pH", valori: [[7.48, 7.55], [7.51, 7.59], [7.47, 7.56]] },
        { nume: "Bicarbonat", valori: [[32, 39], [36, 44], [35, 43]] },
        { nume: "Lactat", valori: [[1, 2.1], [1.8, 3.4], [3.5, 6.5]] },
        { nume: "Cetone", valori: [[0.4, 1.5], [0.5, 1.8], [0.6, 2]] },
        { nume: "Uree", valori: [[55, 95], [80, 140], [110, 200]] },
        { nume: "Creatinină", valori: [[1.2, 2.1], [1.7, 2.9], [2.4, 4]] },
        { nume: "Sodiu", valori: [[133, 139], [131, 138], [129, 137]] },
        { nume: "Potasiu", valori: [[2.9, 3.5], [2.5, 3.1], [2.2, 2.9]] },
        { nume: "Clor", valori: [[82, 90], [77, 85], [74, 84]] },
        { nume: "CRP", valori: [[2, 25], [5, 50], [20, 110]] },
        { nume: "Cetone în urină", valori: [[1, 2.4], [1, 2.6], [1, 3]] },
        { nume: "Densitate urinară", valori: [[1024, 1032], [1026, 1034], [1028, 1036]] },
        // aprobat de autor: NT-proBNP după vârstă (PMID 41143903); D-dimeri ca la ocluzia simplă (38976662)
        { nume: "NT-proBNP", valori: [[40, 400], [120, 1200], [250, 4000]] },
        { nume: "D-dimeri", valori: [[200, 1100], [500, 2200], [1500, 6500]] }
      ],
      ecografie: [
        { stadii: [0, 1, 2], sansa: 0.65, concludent: true, text: "Stomac mult destins, plin cu lichid și resturi alimentare. Anse intestinale nedestinse. Fără lichid liber." },
        { stadii: [0, 1, 2], sansa: 0.35, concludent: false, text: "Examinare limitată de gaze. Stomac destins. Fără lichid liber vizibil." },
        // aprobat de autor: textele și șansele de după sondă, la toate investigațiile
        { stadii: [0, 1, 2], dupaSonda: true, sansa: 0.65, concludent: false, text: "Stomac golit în parte prin sondă, cu resturi alimentare. Anse intestinale nedestinse. Fără lichid liber." },
        { stadii: [0, 1, 2], dupaSonda: true, sansa: 0.35, concludent: false, text: "Examinare limitată de gaze. Sondă în stomac. Fără lichid liber vizibil." }
      ],
      ct: [
        { stadii: [0], sansa: 0.9, concludent: true, text: "Stomac mult destins, cu resturi alimentare, până la pilor, care are peretele îngroșat. Duoden și anse colabate. Fără gaz liber." },
        { stadii: [0], sansa: 0.1, concludent: false, text: "Stomac destins, cu lichid. Nu se vede clar un obstacol. Fără gaz liber." },
        { stadii: [1], sansa: 1, concludent: true, text: "Stomac care coboară până în pelvis, plin cu resturi alimentare. Pilor cu perete îngroșat, anse colabate. Fără gaz liber." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0], dupaSonda: true, sansa: 0.9, concludent: true, text: "Sondă în stomac, care este golit în parte și mai conține resturi alimentare. Pilor cu perete îngroșat. Duoden și anse colabate. Fără gaz liber." },
        { stadii: [0], dupaSonda: true, sansa: 0.1, concludent: false, text: "Sondă în stomac, care este aproape gol. Nu se vede clar un obstacol. Fără gaz liber." },
        { stadii: [1], dupaSonda: true, sansa: 1, concludent: true, text: "Sondă în stomac, care este golit în parte, dar coboară încă mult în abdomen. Pilor cu perete îngroșat, anse colabate. Fără gaz liber." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.85, concludent: true, text: "Stomac mult destins, cu resturi alimentare, până la pilor, care pare îngroșat. Duoden și anse colabate. Fără gaz liber." },
        { stadii: [0], sansa: 0.15, concludent: false, text: "Stomac destins, cu lichid. Nu se vede clar un obstacol. Fără gaz liber." },
        { stadii: [1], sansa: 1, concludent: true, text: "Stomac care coboară până în pelvis, plin cu resturi alimentare, până la pilor, care pare îngroșat. Anse colabate. Fără gaz liber." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0], dupaSonda: true, sansa: 0.85, concludent: true, text: "Sondă în stomac, care este golit în parte și mai conține resturi alimentare. Pilorul pare îngroșat. Duoden și anse colabate. Fără gaz liber." },
        { stadii: [0], dupaSonda: true, sansa: 0.15, concludent: false, text: "Sondă în stomac, care este aproape gol. Nu se vede clar un obstacol. Fără gaz liber." },
        { stadii: [1], dupaSonda: true, sansa: 1, concludent: true, text: "Sondă în stomac, care este golit în parte, dar coboară încă mult în abdomen. Pilorul pare îngroșat. Anse colabate. Fără gaz liber." }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0, 1, 2], sansa: 1, concludent: false, text: "Un singur nivel hidroaeric mare, în stomac. Foarte puțin gaz în intestin. Fără gaz liber." },
        { stadii: [0, 1, 2], dupaSonda: true, sansa: 1, concludent: false, text: "Sondă în stomac, care este mai puțin destins. Foarte puțin gaz în intestin. Fără gaz liber." }
      ]
    },
    sonde: {
      nazogastrica: {                    // 2–3 litri: decizia autorului
        indicata: true, factor: 0.6,
        deCe: "Stomacul plin se poate goli doar prin sondă. Fără ea, pacientul varsă în continuare și vărsătura îi poate ajunge în plămâni.",
        rezultat: [
          "Se evacuează 2.200 ml de lichid gastric, cu resturi alimentare vechi, fără bilă.",
          "Se evacuează 2.600 ml de lichid gastric, cu resturi alimentare vechi, fără bilă.",
          "Se evacuează 3.000 ml de lichid gastric, cu resturi alimentare vechi, fără bilă."
        ]
      },
      urinara: { rezultat: ["Urină concentrată, cam 25 ml pe oră.", "Urină foarte concentrată, cam 15 ml pe oră.", "Aproape fără urină, sub 10 ml pe oră."] }   // aprobat de autor: ultimul text
    },
    diagnostic: "Stenoză digestivă înaltă, la nivelul pilorului",
    prezumtiv: { corect: "stenoza", acceptabil: ["abdomen-acut", "ocluzie"] },
    stabilizare: { sange: 0 },
    internare: { pat: 0.25, ati: 0.15 }, // aprobat de autor: cu sondă, pe secție, 8% se agravează până dimineața la sosirea de la 14:00
    sectieDacaLipsesteATI: true,
    scor: {                              // internarea este tratamentul corect; după agravare, la ATI
      internatNeoperat: [1, 0.7, 0.3],
      internatPeSectie: [1, 0.5, 0.1],
      operat: [0.4, 0.3, 0.1],
      operatCuComplicatii: [0.2, 0.15, 0.05]
    },
    operatie: {
      nume: "Gastro-enteroanastomoză, la un pacient nepregătit",
      tip: "mare",
      durata: 110,
      sange: 1,
      riscComplicatii: 0.35,
      riscDeces: 0.08,
      postoperator: "ati"
    },
    lectie: "Vărsăturile cu mâncare veche, fără bilă, și clapotajul pe nemâncate arată că stomacul nu se golește. Sonda scoate 2–3 litri, iar analizele arată alcaloză, cu clor și potasiu mici. Întâi se golește stomacul și se corectează apa și sărurile, cu ser fiziologic și potasiu. Endoscopia, cu biopsie, arată apoi dacă este vorba de un ulcer vechi sau de o tumoră, iar tratamentul depinde de cauză: medicamente, lărgirea îngustării prin endoscopie sau operație." // aprobat de autor: ultima frază
  },

  {
    id: "ischemie",
    indiciu: {
      intai: ["ct"], doar: true,
      neclar: "CT-ul nu a lămurit cazul, dar durerea foarte puternică și pulsul neregulat rămân suspecte.",
      context: "Durerea este foarte puternică, deși abdomenul este moale. Pulsul neregulat dă de gândit: din inimă poate pleca un cheag care să astupe artera intestinului. Fiecare oră contează.",
      tratament: "Un intestin rămas fără sânge moare în câteva ore, așa că operația nu mai poate fi amânată."
    },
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
    prezentari: [
      perecheDe(PERECHI.ischemieEnterocolita, "enterocolita",
        "Scaunele moi nu înseamnă mereu o infecție, iar pulsul regulat nu exclude embolia: fibrilația atrială poate fi intermitentă. La un vârstnic cu durere puternică și abdomen suplu, întâi se exclude ischemia.",   // aprobat de autor
        {
          // Fibrilația este intermitentă: lipsește la sosire și reapare după agravare.
          ecg: [
            { stadii: [0], sansa: 1, text: "Fără modificări de ST." },
            { stadii: [1, 2], sansa: 1, ritm: "Fibrilație atrială", text: "Fără supradenivelare de ST." }
          ]
        })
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
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] },
        // aprobat de autor: D-dimeri 3.100, cu jumătate între 1.700 și 5.400 (PMID 40454240); NT-proBNP ca la fibrilația atrială (37320999)
        { nume: "NT-proBNP", valori: [[300, 2600], [600, 4500], [1500, 9000]] },
        { nume: "D-dimeri", valori: [[400, 4500], [1200, 8000], [3000, 15000]] }
      ],
      ecg: [   // aprobat de autor
        { stadii: [0, 1, 2], sansa: 1, ritm: "Fibrilație atrială", text: "Fără supradenivelare de ST." }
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
        { stadii: [1], sansa: 0.25, concludent: true, text: "Ocluzie de arteră mezenterică superioară. Anse fără captare de contrast pe un segment lung, gaz în peretele intestinal." },
        { stadii: [1], sansa: 0.10, concludent: true, text: "Ocluzie de arteră mezenterică superioară. Anse fără captare de contrast pe un segment lung, gaz în vena portă." },
        { stadii: [1], sansa: 0.65, concludent: true, text: "Ocluzie de arteră mezenterică superioară. Anse fără captare de contrast pe un segment lung. Fără gaz în perete." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }  // aprobat de autor
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.1, concludent: false, text: "Anse ușor destinse, cu perete subțire. Conținut spontan dens în artera mezenterică superioară, la câțiva centimetri de origine. Fără gaz liber." },
        { stadii: [0], sansa: 0.9, concludent: false, text: "Anse ușor destinse, puțin lichid între ele. Fără zonă de tranziție, fără gaz în perete și fără gaz liber." },
        { stadii: [1], sansa: 0.25, concludent: true, text: "Anse mult destinse, cu perete foarte subțire și gaz în peretele intestinal, pe un segment lung. Lichid între anse, fără gaz liber." },
        { stadii: [1], sansa: 0.1, concludent: true, text: "Anse mult destinse, cu perete foarte subțire. Gaz în vena portă și în ramurile ei. Lichid între anse, fără gaz liber." },
        { stadii: [1], sansa: 0.65, concludent: false, text: "Anse mult destinse, cu perete subțire și lichid între ele. Fără zonă de tranziție, fără gaz în perete și fără gaz liber." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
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
    contrastNecesar: "Fără contrast nu se vede dacă sângele trece prin artera intestinului, iar un CT nativ aproape normal nu exclude ischemia: doar întârzie diagnosticul. La bănuiala de ischemie se face direct CT cu contrast, fără să se aștepte creatinina.",   // aprobat de autor
    prezumtiv: { corect: "ischemie", acceptabil: ["abdomen-acut", "peritonita"] },
    consultUtil: ["vasculara"],          // review, aprobat de autor
    raspunsConsult: { vasculara: "Vin în sală pentru artera mezenterică. Nu întârzia laparotomia." },
    stabilizare: { sange: 0, factor: 0.7 },  // review, aprobat de autor
    internare: { pat: 1, ati: 0.85 },
    operatie: {
      nume: "Embolectomie mezenterică și, la nevoie, rezecție intestinală",  // aprobat de autor
      tip: "mare",
      durata: 130,
      sange: 1,
      riscComplicatii: 0.30,
      riscDeces: 0.40,                   // decizia autorului, după review
      postoperator: "ati"
    },
    riscDecesStadiu: [0, 0.15, 0.30],    // cu riscul de bază: 55% agravat, 70% critic; media rămâne cam 50%
    lectie: "Durerea disproporționată față de examenul clinic este semnul de alarmă. La suspiciune, CT cu contrast, în faza arterială și în cea venoasă, imediat, fără creatinină, și chirurgul vascular. Lactatul normal la început nu exclude ischemia. Tratamentul înseamnă și heparină, revascularizare și reevaluarea ansei la 24–48 de ore. Unde există experiență, artera se poate desface și pe cale endovasculară; peritonita cere oricum operație." // faza și ultima frază: aprobat de autor
  },

  {
    id: "anevrism",
    indiciu: {
      intai: ["eco"], doar: true, urgent: true,          // după o ecografie neclară sau dacă ecograful e ocupat, direct consultul, fără CT (NICE NG156, aprobat de autor)
      neclar: "Ecografia nu a reușit să arate aorta, dar bănuiala rămâne, iar chirurgul vascular trebuie anunțat înaintea oricărei alte investigații.",
      context: "Durerea a apărut de puține ore, pacientul este palid, iar deasupra ombilicului se simte, în profunzime, o zonă tare. Pe acolo trece aorta, cea mai mare arteră a corpului. Chiar dacă pacientul știe că are pietre la rinichi sau la vezica biliară, nu te opri la această explicație.",
      tratament: "O aortă ruptă trebuie reparată de urgență de chirurgul vascular. Fiecare minut contează."
    },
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
    prezentari: [
      perecheDe(PERECHI.anevrismColica, "colica-renala",
        "La pacientul obez, masa pulsatilă se simte greu, iar lipsa ei nu exclude anevrismul. După 60 de ani, o durere de colică renală cere o imagine a aortei.",  // aprobat de autor
        {
          stadii: [{ examen: "Abdomen destins, greu de palpat din cauza obezității. Paloare, transpirații reci." }],
          // aprobat de autor: sânge în urină la 85% dintre pacienți; într-o serie de 30 de anevrisme rupte, la 87% (PMID 8775616). Aceleași valori ca la colica renală.
          analize: [{ nume: "Hematii în urină", lipsa: 0.15, valori: [[20, 150], [20, 150], [20, 150]] }]
        })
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
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] },
        // aprobat de autor: D-dimeri 5.630, cu jumătate între 2.120 și 19.600 (PMID 40322533), deși o sinteză din 2016 îi găsea crescuți la 46% (27021777)
        { nume: "NT-proBNP", valori: [[80, 450], [200, 1200], [600, 4500]] },
        { nume: "D-dimeri", valori: [[1000, 9000], [2000, 15000], [3000, 20000]] }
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
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.8, concludent: true, text: "Anevrism de aortă abdominală de 7 cm, cu hematom retroperitoneal stâng, spontan dens, în contact cu aorta. Conturul psoasului stâng este șters." },
        { stadii: [0], sansa: 0.15, concludent: true, text: "Aortă abdominală de 7 cm, cu o semilună spontan densă în perete și cu grăsimea din jur ușor infiltrată. Calcul renal stâng de 4 mm." },
        { stadii: [0], sansa: 0.05, concludent: true, text: "Aortă abdominală de 7 cm, cu grăsimea din jur ușor infiltrată. Calcul renal stâng de 4 mm." },
        { stadii: [1], sansa: 1, concludent: true, text: "Anevrism de aortă abdominală de 7 cm, cu hematom retroperitoneal mare, spontan dens, care împinge rinichiul stâng în lateral." },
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
    stabilizare: { sange: [0, 2, 2], factor: 0.9 },  // sange: 0 cât e stabil, aprobat de autor; factor: review, aprobat de autor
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
    lectie: "Se confundă cel mai des cu colica renală și cu infarctul. Masa pulsatilă lipsește la jumătate dintre pacienți. Aorta lărgită la imagistică sau masa pulsatilă cer consult de chirurgie vasculară imediat, cât pacientul este încă stabil. Dacă ecografia nu se poate face pe loc, nu o aștepta. Ecografia arată anevrismul, nu ruptura: un pacient cu durere sau hipotensiune se consideră rupt. Nu umple agresiv cu lichide."  // aprobat de autor
  },

  {
    id: "pneumotorax",
    indiciu: {
      intai: ["rx"], rx: ["torace"],
      context: "După lovitură, respirația abia se mai aude în partea dreaptă, iar toracele sună a gol când este ciocănit ușor cu degetele. Cel mai probabil, plămânul este apăsat de aerul scăpat în jurul lui.",
      tratament: "Aerul trebuie evacuat printr-un tub introdus între coaste, pentru ca plămânul să se poată destinde din nou."
    },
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
        { nume: "Hematii în urină", valori: [[0, 8], [0, 8], [0, 8]] },   // după o lovitură: aprobat de autor
        { nume: "Hemoglobină", valori: [[12.5, 16], [12.5, 16], [12, 15.5]] },
        { nume: "Lactat", valori: [[1, 2.4], [2.4, 4.6], [4.6, 9]] },
        { nume: "Uree", valori: [[18, 45], [20, 50], [25, 60]] },
        { nume: "Creatinină", valori: [[0.7, 1.2], [0.8, 1.4], [1, 1.8]] },
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] },
        // aprobat de autor: traumatism izolat (PMID 33413585, 37475021)
        { nume: "NT-proBNP", valori: [[15, 120], [20, 180], [30, 300]] },
        { nume: "D-dimeri", valori: [[300, 2500], [400, 3000], [800, 5000]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.90, concludent: true, text: "eFAST: fără glisaj pleural pe dreapta. Fără lichid în abdomen. Fără lichid în pericard." },
        { stadii: [0], sansa: 0.10, concludent: false, text: "eFAST: glisaj pleural greu de evaluat pe dreapta, din cauza emfizemului. Fără lichid în abdomen. Fără lichid în pericard." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "eFAST: glisaj pleural absent pe toată dreapta. Fără lichid în abdomen. Fără lichid în pericard." },
        { stadii: [0], dupaDren: true, sansa: 1, concludent: true, text: "eFAST: glisaj pleural prezent pe ambele părți. Fără lichid în abdomen. Fără lichid în pericard." },
        { stadii: [1, 2], dupaDren: true, sansa: 1, concludent: true, text: "eFAST: glisaj pleural prezent, redus pe dreapta. Fără lichid în abdomen. Fără lichid în pericard." }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Pneumotorax drept moderat, fracturi de coaste 5–7 drepte. Aortă și abdomen fără leziuni." },  // aprobat de autor: aorta, aici, mai jos și la fracturile costale
        { stadii: [1], sansa: 1, concludent: true, text: "Pneumotorax drept complet, mediastin împins spre stânga. Aortă și abdomen fără leziuni." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0, 1, 2], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună, plămân drept reexpansionat aproape complet. Fracturi de coaste 5–7 drepte. Abdomen fără leziuni." }  // agravat și critic: review 2, aprobat de autor
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 1, concludent: true, text: "Pneumotorax drept moderat, fracturi de coaste 5–7 drepte. Mediastin fără hematom. Fără lichid sau gaz liber în abdomen." },
        { stadii: [1], sansa: 1, concludent: true, text: "Pneumotorax drept complet, mediastin împins spre stânga, fără hematom. Fără lichid sau gaz liber în abdomen." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0, 1, 2], sansa: 1, concludent: true, dupaDren: true, text: "Dren în poziție bună, plămân drept reexpansionat aproape complet. Fracturi de coaste 5–7 drepte. Mediastin fără hematom. Fără lichid sau gaz liber în abdomen." }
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
      amelioreaza: true,
      factorRisc: 0.09,                  // aprobat de autor: cam 6% agravări până dimineața
      decompresie: 5                     // aprobat de autor: aerul iese după primele minute, deci pacientul critic moare la 2,5% dintre pleurostome, nu la 8%
    },
    scor: { internatNeoperat: [1, 0.8, 0.4], operat: 0.5, operatCuComplicatii: 0.25 },
    operatie: {
      nume: "Pleurostomă",               // decizia autorului
      pleurostoma: true,
      tip: "mica",
      durata: 15,                        // decizia autorului
      sange: 0,
      riscComplicatii: 0.15,             // decizia autorului
      riscDeces: 0,                      // ca în UPU: decesul vine doar din boală (aprobat de autor)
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
    // pleurostoma în sală, ca în UPU: complicații 15%, 25%, 25%; deces 0
    riscComplicatiiStadiu: [0, 0.10, 0.10],
    riscDecesStadiu: [0, 0, 0],
    lectie: "Pleurostoma este tratamentul. Dacă pacientul este instabil sau respiră foarte greu, pneumotoraxul este sufocant și cere decompresie imediată, fără radiografie. La pacientul stabil, imagistica se face întâi, dar fără întârziere." // după NICE NG39, corectura cerută de autor
  },

  {
    id: "hemotorax",
    indiciu: {
      intai: ["rx"], rx: ["torace"],
      context: "În partea stângă, jos, respirația se aude slab, iar toracele sună înfundat când este ciocănit ușor cu degetele. Sunt semne de lichid în jurul plămânului, iar după un traumatism acesta este, de cele mai multe ori, sânge.",
      tratament: {
        supraveghere: "Sângele trebuie evacuat printr-un tub introdus între coaste, pentru ca plămânul să se poată destinde din nou.",
        instabil: "Starea pacientului s-a agravat, iar sângerarea continuă, deși tubul este montat. Este nevoie de operație."
      }
    },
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
        { nume: "Hematii în urină", valori: [[0, 8], [0, 8], [0, 8]] },   // după o lovitură: aprobat de autor
        { nume: "Hemoglobină", valori: [[11, 14.5], [9.5, 12.5], [8, 11]] },
        { nume: "Lactat", valori: [[1.3, 2.8], [2.8, 5], [5, 10]] },
        { nume: "Uree", valori: [[18, 45], [20, 50], [25, 60]] },
        { nume: "Creatinină", valori: [[0.7, 1.2], [0.8, 1.4], [1, 1.8]] },
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] },
        // aprobat de autor: traumatism izolat (PMID 33413585); sângerare masivă, în medie 12.850 (36376795)
        { nume: "NT-proBNP", valori: [[15, 120], [20, 180], [30, 300]] },
        { nume: "D-dimeri", valori: [[800, 6000], [1500, 10000], [4000, 20000]] }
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
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.9, concludent: true, text: "Lichid pleural stâng în cantitate medie, cu densitate de sânge. Diafragm cu contur continuu. Mediastin fără hematom. Fără lichid în abdomen." },
        { stadii: [0], sansa: 0.1, concludent: false, text: "Lichid pleural stâng. Diafragmul nu poate fi evaluat. Fără lichid vizibil în abdomen." },
        { stadii: [1], sansa: 1, concludent: true, text: "Lichid pleural stâng în cantitate mare, cu densitate de sânge, plămân colabat la bază. Mediastin fără hematom. Fără lichid în abdomen." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0, 1], sansa: 1, concludent: true, dupaDren: true, text: "Dren în poziție bună, lichid pleural rezidual puțin. Diafragm cu contur continuu. Fără lichid sau gaz liber în abdomen." },
        { stadii: [2], sansa: 1, concludent: false, dupaDren: true, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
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
    stabilizare: { sange: [0, 1, 1], factor: 0.7 },  // sange: 0 cât e stabil; ambele aprobate de autor
    internare: { pat: 1, ati: 0.9 },
    pleurostomie: {
      rezultat: [                        // pe stadii, aprobat de autor
        "600 ml de sânge, apoi eliminarea scade.",
        "1.000 ml de sânge, apoi eliminarea scade.",
        "1.600 ml de sânge, eliminarea continuă."
      ],
      riscComplicatii: [0.15, 0.25, 0.25],  // decizia autorului; critic: review 2, aprobat de autor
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
      riscDeces: 0,                      // ca în UPU: decesul vine doar din boală (aprobat de autor)
      postoperator: "pat",
      dupaDren: {                        // operat cu drenul montat
        nume: "Toracotomie exploratorie, fără gest necesar",
        tip: "mare",
        durata: 90,
        sange: 2,
        riscComplicatii: 0.35,
        riscDeces: 0.08,
        riscDecesStadiu: [0, 0.02, 0.24],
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
    riscDecesStadiu: [0, 0, 0.24],
    lectie: "Cele mai multe hemotoraxuri se rezolvă cu pleurostomă. Se face toracotomie de hemostază la instabilitate prin sângerare toracică, la peste 1.500 ml la montare sau la peste 200 ml pe oră, timp de 3 ore, fără altă sursă de sângerare. Debitul singur poate înșela." // review, aprobat de autor; cele 3 ore și altă sursă: aprobat de autor
  },

  {
    id: "fracturi-costale",
    indiciu: {
      intai: ["rx"], rx: ["torace"],
      context: "Coastele din stânga dor și trosnesc la apăsare, deci cel mai probabil sunt rupte. Rămâne de văzut dacă au rănit și plămânul.",
      tratament: {
        supraveghere: "Coastele rupte se vindecă de la sine. Pacientul are nevoie de medicamente împotriva durerii, ca să poată respira adânc, și de supraveghere, fiindcă plămânul lovit se poate agrava.",
        agravat: "Plămânul lovit s-a agravat, iar pacientul nu mai respiră suficient. Are nevoie de oxigen și de supraveghere la ATI."
      }
    },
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
        { nume: "Hematii în urină", valori: [[0, 8], [0, 8], [0, 8]] },   // după o lovitură: aprobat de autor
        { nume: "Hemoglobină", valori: [[12, 15.5], [11.5, 15], [11, 14.5]] },
        { nume: "Lactat", valori: [[0.9, 2], [1.8, 3.6], [3.6, 7]] },
        { nume: "pH", valori: [[7.36, 7.44], [7.28, 7.38], [7.08, 7.26]] },   // hipoventilație: acidoză respiratorie
        { nume: "Bicarbonat", valori: [[22, 27], [22, 28], [20, 27]] },
        // aprobat de autor: D-dimeri 1.170, cu jumătate între 400 și 4.350 (PMID 37475021); NT-proBNP după vârstă (41143903)
        { nume: "NT-proBNP", valori: [[20, 250], [50, 500], [150, 2500]] },
        { nume: "D-dimeri", valori: [[600, 4500], [1000, 6000], [2000, 9000]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.7, concludent: false, text: "eFAST: glisaj pleural prezent pe ambele părți. Fără lichid pleural sau abdominal. Fără lichid în pericard." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "eFAST: glisaj pleural prezent, lamă pleurală fină în stânga. Fără lichid în abdomen. Fără lichid în pericard." },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "eFAST: glisaj pleural prezent, condensare la baza stângă. Fără lichid în abdomen. Fără lichid în pericard." }
      ],
      ct: [
        { stadii: [0], sansa: 0.95, concludent: true, text: "Fracturi de coaste 6–8 stângi, fără deplasare, mică zonă de contuzie pulmonară. Fără aer sau lichid pleural. Aortă fără leziuni." },
        { stadii: [0], sansa: 0.05, concludent: false, text: "Fracturi costale stângi. Lamă pleurală fină, greu de deosebit de contuzie." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Fracturi de coaste 6–8 stângi, contuzie pulmonară întinsă, cu condensare la bază. Fără pneumotorax." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.95, concludent: true, text: "Fracturi de coaste 6–8 stângi, fără deplasare, mică zonă de contuzie pulmonară. Fără aer sau lichid pleural. Mediastin fără hematom." },
        { stadii: [0], sansa: 0.05, concludent: false, text: "Fracturi costale stângi. Lamă pleurală fină, greu de deosebit de contuzie. Mediastin fără hematom." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Fracturi de coaste 6–8 stângi, contuzie pulmonară întinsă, cu condensare la bază. Fără pneumotorax. Mediastin fără hematom." }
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
    sectieDacaLipsesteATI: true,
    scor: { internatNeoperat: [1, 0.7, 0.3], internatPeSectie: [1, 0.5, 0.1], operat: 0.4, operatCuComplicatii: 0.2 },  // internatPeSectie: ca la pancreatită, aprobat de autor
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
    indiciu: {
      intai: ["eco", "ct"], loc: "ati",
      context: "Lovitura a fost în partea dreaptă, sub coaste, acolo unde se află ficatul. Un ficat rănit poate sângera fără ca acest lucru să se vadă din afară.",
      tratament: {
        supraveghere: "Cât timp pacientul este stabil, sângerarea dintr-un ficat rănit se oprește de obicei de la sine. Are nevoie de supraveghere atentă și se operează doar dacă pacientul devine instabil.",
        instabil: "Pacientul a devenit instabil, semn că ficatul sângerează în continuare. Hemoragia trebuie oprită prin operație."
      },
      ctNeclar: { supraveghere: "CT-ul nu arată clar cât de gravă este rana ficatului. Cât timp pacientul rămâne stabil, locul lui este la ATI, sub supraveghere atentă." }  // aprobat de autor
    },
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
        { nume: "Hematii în urină", valori: [[0, 8], [0, 8], [0, 8]] },   // după o lovitură: aprobat de autor
        { nume: "Hemoglobină", valori: [[11, 14.5], [9.5, 12.5], [8, 11]] },
        { nume: "Lactat", valori: [[1.2, 2.6], [2.6, 4.8], [4.8, 10]] },
        { nume: "AST", valori: [[120, 600], [250, 1200], [300, 1500]] },
        { nume: "ALT", valori: [[100, 550], [220, 1100], [280, 1400]] },
        { nume: "Uree", valori: [[18, 45], [20, 50], [25, 60]] },
        { nume: "Creatinină", valori: [[0.7, 1.2], [0.8, 1.4], [1, 1.8]] },
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] },
        // aprobat de autor: ca la splină (PMID 33413585, 41945855)
        { nume: "NT-proBNP", valori: [[15, 120], [20, 180], [30, 300]] },
        { nume: "D-dimeri", valori: [[1000, 8000], [2000, 14000], [5000, 30000]] }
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
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.6, concludent: false, text: "Zonă mai puțin densă, slab delimitată, în lobul hepatic drept. Puțin lichid cu densitate de sânge în jurul ficatului. Fără gaz liber." },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Puțin lichid cu densitate de sânge în jurul ficatului. În ficat nu se disting zone modificate. Fără gaz liber." },
        { stadii: [1], sansa: 0.6, concludent: true, text: "Lichid cu densitate de sânge în jurul ficatului și în pelvis, cu un cheag lângă lobul hepatic drept, unde se vede o zonă mai puțin densă." },
        { stadii: [1], sansa: 0.4, concludent: false, text: "Lichid cu densitate de sânge în jurul ficatului și în pelvis. Locul de unde provine nu se distinge. Fără gaz liber." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    diagnostic: "Contuzie hepatică",
    contrastNecesar: "Fără contrast se vede sângele din jurul ficatului și, uneori, zona lovită, dar nu și cât de adâncă este ruptura sau dacă sângerează activ. Înainte de a hotărî supravegherea, ghidul WSES cere CT cu contrast.",   // aprobat de autor
    prezumtiv: { corect: "contuzie-hepatica", acceptabil: ["traumatism-abdominal", "hemoperitoneu"] },
    stabilizare: { sange: [0, 1, 1], factor: [0.4, 0.7, 0.7] },  // sange: 0 cât e stabil; ambele aprobate de autor
    internare: { pat: 0.85, ati: 0.65 }, // ati: aprobat de autor, cam 11% agravări până dimineața
    ctHotaraste: true,                   // decizia autorului, după WSES 2020: supravegherea se hotărăște după CT, nu după ecografie
    scor: { internatFaraCT: 0.75, internatNeoperat: [1, 0.4, 0.2], internatPeSectie: [1, 0.3, 0.2], operat: [0.5, 1, 1], operatCuComplicatii: [0.25, 0.6, 0.6] },  // internatFaraCT: aprobat de autor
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
    lectie: "La pacientul stabil, contuzia hepatică se supraveghează, de preferat la ATI, dar numai după un CT cu contrast: ecografia nu arată cât de gravă este leziunea, dacă sângerează activ și dacă mai este rănit și alt organ. Dacă devine instabil, se operează: spitalul nu are embolizare."  // aprobat de autor
  },

  {
    id: "toraco-abdominal",
    indiciu: {
      intai: ["eco", "ct"],
      context: "Lovitura a afectat și toracele, și abdomenul. În stânga, jos, respirația nu se aude deloc, iar abdomenul este dureros în dreptul splinei. Pot exista două leziuni în același timp.",
      dren: "În jurul plămânului s-au strâns aer și sânge. Un tub introdus între coaste îi permite să se destindă și face operația mai sigură.",
      tratament: "Splina ruptă sângerează în abdomen și trebuie operată, după ce plămânul a fost eliberat cu ajutorul tubului din torace."
    },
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
        { nume: "Hematii în urină", valori: [[0, 8], [0, 8], [0, 8]] },   // după o lovitură: aprobat de autor
        { nume: "Hemoglobină", valori: [[10.5, 14], [8.5, 12], [7, 10.5]] },
        { nume: "Lactat", valori: [[2, 3.8], [3.8, 6.5], [6.5, 13]] },
        { nume: "Uree", valori: [[18, 45], [20, 50], [25, 60]] },
        { nume: "Creatinină", valori: [[0.7, 1.2], [0.8, 1.4], [1, 1.8]] },
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] },
        // aprobat de autor: politraumatism grav, D-dimeri 24.500, cu jumătate între 8.800 și 62.400 (PMID 30819212); instabili, 43.300 (33209332)
        { nume: "NT-proBNP", valori: [[15, 120], [20, 180], [30, 300]] },
        { nume: "D-dimeri", valori: [[5000, 35000], [8000, 45000], [15000, 80000]] }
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
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.55, concludent: false, text: "Hemopneumotorax stâng, fracturi de coaste 7–10. Lichid cu densitate de sânge, în cantitate medie, cu un cheag lângă splină. Fără gaz liber în abdomen." },
        { stadii: [0], sansa: 0.35, concludent: false, text: "Hemopneumotorax stâng, fracturi de coaste 7–10. Lichid cu densitate de sânge, în cantitate medie. În splină nu se disting zone modificate. Fără gaz liber în abdomen." },
        { stadii: [0], sansa: 0.1, concludent: false, text: "Hemopneumotorax stâng. Lichid perisplenic, splină greu de evaluat din cauza mișcărilor respiratorii." },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0], sansa: 0.6, concludent: false, dupaDren: true, text: "Dren în poziție bună, plămân stâng reexpansionat. Lichid abdominal cu densitate de sânge, în cantitate medie, cu un cheag lângă splină. Fără gaz liber în abdomen." },
        { stadii: [0], sansa: 0.4, concludent: false, dupaDren: true, text: "Dren în poziție bună, plămân stâng reexpansionat. Lichid abdominal cu densitate de sânge, în cantitate medie. În splină nu se disting zone modificate." },
        { stadii: [1, 2], sansa: 1, concludent: false, dupaDren: true, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0, 1, 2], sansa: 1, concludent: false, text: "Pneumotorax și lichid pleural în stânga, fracturi de coaste 7–10." },
        { stadii: [0, 1, 2], dupaDren: true, sansa: 1, concludent: false, text: "Dren în poziție bună, plămân stâng reexpansionat. Fracturi de coaste 7–10." }
      ]
    },
    diagnostic: "Hemopneumotorax stâng și ruptură de splină",
    contrastNecesar: "Fără contrast se văd aerul și sângele din torace, coastele rupte și sângele din abdomen, dar nu și ruptura splinei sau sângerarea activă. După o lovitură atât de puternică, trebuie verificate și vasele mari.",   // aprobat de autor
    prezumtiv: { corect: "toraco-abdominal", acceptabil: ["traumatism-toraco-abdominal", "hemoperitoneu", "traumatism-abdominal", "splina"] },
    stabilizare: { sange: [0, 2, 2], factor: 0.7 },  // sange: 0 cât e stabil; ambele aprobate de autor
    internare: { pat: 1, ati: 0.9 },
    pleurostomie: {
      rezultat: "Aer și 300 ml de sânge. Respirația se ameliorează, abdomenul rămâne dureros.",
      riscComplicatii: [0.15, 0.25, 0.25],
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
    indiciu: {
      intai: ["eco", "ct"],
      context: "Plaga este la granița dintre torace și abdomen, așa că lama poate să fi atins atât plămânul, cât și un organ din abdomen.",
      dren: "În jurul plămânului s-a strâns sânge sau aer. Un tub introdus între coaste îi permite să se destindă și face operația mai sigură.",
      tratament: "Lama a pătruns și în abdomen, deci organele trebuie verificate și, la nevoie, reparate prin operație."
    },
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
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] },
        // aprobat de autor: la traumatismele penetrante, D-dimerii sunt de câteva ori mai mici decât la cele închise (PMID 40642615)
        { nume: "NT-proBNP", valori: [[15, 120], [20, 180], [30, 300]] },
        { nume: "D-dimeri", valori: [[200, 2000], [600, 4000], [2000, 12000]] }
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
        { stadii: [0], sansa: 0.4, concludent: false, text: "Hemopneumotorax stâng mic. Diafragmul nu poate fi evaluat. Lichid perisplenic fin, splină fără leziuni." },
        { stadii: [1], sansa: 1, concludent: true, text: "Hemopneumotorax stâng. Pneumoperitoneu și lichid liber în etajul abdominal superior." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0], dupaDren: true, sansa: 0.6, concludent: true, text: "Dren în poziție bună. Bule de gaz sub diafragm și lichid în jurul stomacului." },
        { stadii: [0], dupaDren: true, sansa: 0.4, concludent: false, text: "Dren în poziție bună. Diafragmul nu poate fi evaluat. Lichid perisplenic fin, splină fără leziuni." },
        { stadii: [1], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună. Pneumoperitoneu și lichid liber în etajul abdominal superior." },
        { stadii: [2], dupaDren: true, sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.6, concludent: true, text: "Hemopneumotorax stâng mic. Bule de gaz sub diafragm și lichid în jurul stomacului." },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Hemopneumotorax stâng mic. Diafragmul nu poate fi evaluat. Lichid perisplenic fin. În splină nu se disting zone modificate." },
        { stadii: [1], sansa: 1, concludent: true, text: "Hemopneumotorax stâng. Pneumoperitoneu și lichid liber în etajul abdominal superior." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0], sansa: 0.6, concludent: true, dupaDren: true, text: "Dren în poziție bună. Bule de gaz sub diafragm și lichid în jurul stomacului." },
        { stadii: [0], sansa: 0.4, concludent: false, dupaDren: true, text: "Dren în poziție bună. Diafragmul nu poate fi evaluat. Lichid perisplenic fin. În splină nu se disting zone modificate." },
        { stadii: [1], sansa: 1, concludent: true, dupaDren: true, text: "Dren în poziție bună. Pneumoperitoneu și lichid liber în etajul abdominal superior." },
        { stadii: [2], sansa: 1, concludent: false, dupaDren: true, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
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
    contrastNecesar: "La o plagă care poate trece din torace în abdomen, CT-ul cu contrast arată splina și vasele. Fără el se văd aerul și sângele, dar nu și organul rănit.",   // aprobat de autor
    prezumtiv: { corect: "plaga-toraco-abdominala", acceptabil: ["traumatism-toraco-abdominal", "peritonita", "hemoperitoneu", "traumatism-abdominal"] },
    stabilizare: { sange: [0, 1, 1] },  // sange: 0 cât e stabil, aprobat de autor
    internare: { pat: 0.9, ati: 0.8 },
    pleurostomie: {
      rezultat: "Aer și 200 ml de sânge. Durerea abdominală persistă.",
      riscComplicatii: [0.15, 0.25, 0.25],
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
    indiciu: {
      intai: ["ecg", "analize"], ajung: "Enzime cardiace", enzime: true,
      context: "Durerea este în partea de sus a abdomenului, dar abdomenul este moale, iar pacientul este palid și transpirat. O durere care vine de la inimă se poate simți și aici, nu numai în piept.",
      tratament: "Problema este la inimă, nu în abdomen, iar pacientul trebuie preluat imediat de cardiolog.",
      cuECG: {                           // cerut de autor; textele sunt aprobate de autor
        stabil: "Troponina este crescută. Cel mai probabil este o ischemie miocardică acută, adică mușchiul inimii nu primește suficient oxigen. Pentru a completa diagnosticul este nevoie de ECG.",
        instabil: "Starea s-a agravat, iar troponina este crescută. Cel mai probabil este o ischemie miocardică acută, adică mușchiul inimii nu primește suficient oxigen.",
        neclar: "ECG-ul nu este clar, dar asta nu exclude un infarct, iar troponina crescută arată că mușchiul inimii suferă. Pacientul trebuie preluat imediat de cardiolog."
      }
    },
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
    prezentari: [
      perecheDe(PERECHI.colicaInfarct, "colica-biliara",
        "Infarctul inferior poate durea în dreapta sus, iar litiaza cunoscută abate atenția. ECG-ul îl arată, de obicei, în câteva minute. Dacă traseul nu este clar, suspiciunea rămâne: se repetă ECG-ul și se urmărește troponina.",
        {
          // aprobat de autor: pietrele despre care știe pacientul se văd mereu, ca la colică; imaginea nu arată boala.
          ecografie: [
            { stadii: [0], sansa: 0.85, concludent: false, text: "Colecist cu calculi mobili, perete de 2 mm, fără lichid în jur, nedureros la apăsarea cu sonda. Cale biliară principală de 4 mm." },
            { stadii: [0], sansa: 0.15, concludent: false, text: "Calculi veziculari. Peretele colecistului și calea biliară se văd parțial, din cauza gazelor." },
            { stadii: [1, 2], sansa: 1, concludent: false, text: "Calculi veziculari, perete subțire. Fără lichid în abdomen. Vena cavă inferioară dilatată." }
          ]
        })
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
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] },
        // aprobat de autor: la sosire, NT-proBNP este încă mic: 89, respectiv 160 (PMID 32657561, 43224196); D-dimeri normali la 69% (34422138)
        { nume: "NT-proBNP", valori: [[40, 400], [300, 2500], [1500, 9000]] },
        { nume: "D-dimeri", valori: [[200, 800], [400, 1800], [900, 4500]] }
      ],
      ecg: [   // aprobat de autor
        { stadii: [0], sansa: 0.9, concludent: true, text: "Supradenivelare de ST în DII, DIII și aVF, cu subdenivelare în DI și aVL." },
        { stadii: [0], sansa: 0.1, concludent: false, text: "Modificări nespecifice ale undei T în DIII și aVF." },
        { stadii: [1], sansa: 1, concludent: true, text: "Supradenivelare de ST în DII, DIII și aVF, cu subdenivelare în DI și aVL." },
        { stadii: [2], sansa: 1, concludent: true, ritm: "Bloc atrioventricular complet", text: "Supradenivelare de ST în DII, DIII și aVF." }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.7, concludent: false, text: "Fără lichid în abdomen. Ficat și pancreas fără modificări. Colecistul se vede parțial." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Câțiva calculi veziculari mici, perete subțire. Fără lichid în abdomen." },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "Fără lichid în abdomen. Vena cavă inferioară dilatată." }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Fără gaz liber, fără lichid. Organe abdominale fără leziuni acute." },
        { stadii: [1], sansa: 1, concludent: true, text: "Fără gaz liber, fără lichid. Organe abdominale fără leziuni acute. Venă cavă inferioară dilatată." },  // aprobat de autor: vena cavă
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }  // aprobat de autor
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 1, concludent: false, text: "Fără gaz liber, fără lichid în abdomen. Ficat, pancreas și anse intestinale fără modificări acute vizibile." },
        { stadii: [1], sansa: 1, concludent: false, text: "Fără gaz liber, fără lichid în abdomen. Ficat, pancreas și anse intestinale fără modificări acute vizibile. Venă cavă inferioară largă." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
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
    indiciu: {
      intai: ["eco", "rx"], rx: ["torace"], doar: true, enzime: true,
      context: "Pe lângă durerea din dreapta, pacientul are ficatul mărit și gleznele umflate. Toate acestea pot apărea atunci când inima pompează slab, iar sângele stagnează în ficat și în picioare.",
      tratament: "Ficatul doare din cauza sângelui care stagnează în el. De fapt, inima este cea care trebuie tratată, la cardiologie sau la medicina internă."
    },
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
        { nume: "CRP", valori: [[3, 25], [8, 45], [15, 80]] },
        // aprobat de autor: NT-proBNP 4.466 și D-dimeri 1.600, la o vârstă medie de 75 de ani (PMID 34441860)
        { nume: "NT-proBNP", valori: [[1800, 8000], [3500, 15000], [5000, 25000]] },
        { nume: "D-dimeri", valori: [[400, 2600], [800, 4500], [1500, 9000]] }
      ],
      ecg: [   // aprobat de autor
        { stadii: [0, 1, 2], sansa: 1, text: "Hipertrofie ventriculară stângă, modificări nespecifice de ST-T." }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.6, concludent: true, text: "Colecist cu perete de 6 mm, fără calculi. Vene hepatice dilatate, puțin lichid în jurul ficatului." },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Colecist cu perete îngroșat, fără calculi vizibili. Examinare limitată de gaze." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Vene hepatice și venă cavă inferioară mult dilatate. Colecist cu perete îngroșat, fără calculi. Lichid pleural bilateral." }
      ],
      ct: [
        { stadii: [0, 1, 2], sansa: 1, concludent: true, text: "Ficat mărit, cu captare neomogenă, vene hepatice dilatate. Colecist cu perete îngroșat, fără calculi vizibili. Lichid pleural bilateral." }  // aprobat de autor: peretele colecistului
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.7, concludent: true, text: "Ficat mărit, venă cavă inferioară largă. Colecist cu perete îngroșat, fără calculi denși. Puțin lichid pleural bilateral." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Ficat mărit. Colecist cu perete îngroșat, fără calculi denși. Puțin lichid pleural bilateral." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Ficat mărit, venă cavă inferioară și vene hepatice mult dilatate. Colecist cu perete îngroșat, fără calculi denși. Cord mărit, lichid pleural bilateral." }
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
    indiciu: {
      intai: ["analize"], ajung: "Gazometrie",
      arata: "Glicemia și cetonele sunt foarte mari, iar bicarbonatul este mult scăzut. Împreună, ele arată o cetoacidoză diabetică.",   // aprobat de autor
      context: "Gura este uscată, respirația este adâncă, iar în ultimele zile au apărut setea intensă sau urinările dese. Toate acestea pot fi semnele unei glicemii foarte mari, nu ale unei boli din abdomen.",
      tratament: "Când lipsește insulina, în sânge se acumulează acizi, iar aceștia provoacă durerea. Pacientul are nevoie de lichide și de insulină, nu de operație. Îl preia medicina internă, iar dacă acidoza este severă sau pacientul este somnolent, tratamentul se face la terapie intensivă."  // ultima frază: aprobat de autor
    },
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
    prezentari: [
      {
        id: "abdomen-chirurgical",
        motiv: "Dureri abdominale tot mai puternice și vărsături de o zi. A avut o infecție urinară săptămâna trecută.",
        stadii: [{ examen: "Abdomen dureros difuz, cu apărare netă. Limbă uscată, respirație rapidă." }],
        nota: "Cetoacidoza poate imita un abdomen chirurgical, cu apărare, înainte ca diabetul să fie cunoscut. Glicemia, cetonele și pH-ul vin cu gazometria, în 5 minute."
      }
    ],
    investigatie: {
      analize: [
        { nume: "pH", valori: [[7.15, 7.27], [7.02, 7.15], [6.85, 7.02]] },
        { nume: "Bicarbonat", valori: [[7, 12], [4, 8], [3, 5]] },
        { nume: "Cetone", valori: [[4, 8], [6, 10], [7, 12]] },
        { nume: "Glicemie", valori: [[380, 620], [450, 750], [550, 950]] },
        { nume: "Glucoză în urină", valori: [[2.6, 3], [2.6, 3], [2.6, 3]] },  // aprobat de autor
        { nume: "Cetone în urină", valori: [[1.8, 3], [2.5, 3], [2.5, 3]] },   // aprobat de autor
        { nume: "Potasiu", valori: [[4, 5.8], [4.3, 6.4], [4.8, 7.2]] },
        { nume: "Sodiu", valori: [[126, 136], [124, 135], [122, 138]] },
        { nume: "Leucocite", valori: [[12000, 19000], [14000, 23000], [16000, 28000]] },
        { nume: "Uree", valori: [[45, 80], [60, 120], [90, 180]] },
        { nume: "Creatinină", valori: [[1.1, 1.8], [1.4, 2.6], [2, 4]] },
        { nume: "Amilază", valori: [[60, 250], [80, 320], [100, 400]] },
        { nume: "Lactat", valori: [[1.2, 2.8], [2, 4], [4, 8]] },
        { nume: "Clor", valori: [[91, 99], [91, 99], [90, 99]] },
        // aprobat de autor: D-dimeri în medie 2.830, doar 38 de pacienți (PMID 33277786)
        { nume: "D-dimeri", valori: [[200, 1800], [600, 3200], [1500, 6500]] }
      ],
      ecografie: [
        { stadii: [0, 1, 2], sansa: 0.7, concludent: false, text: "Stomac plin cu lichid. Fără lichid în abdomen. Colecist fără modificări." },
        { stadii: [0, 1, 2], sansa: 0.3, concludent: false, text: "Examinare limitată de gaze. Fără lichid liber vizibil." }
      ],
      ct: [
        { stadii: [0, 1], sansa: 1, concludent: true, text: "Stomac destins. Apendice de calibru normal. Fără gaz liber, fără lichid." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }  // aprobat de autor
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0, 1], sansa: 0.8, concludent: true, text: "Stomac destins, cu lichid. Pancreas fără modificări vizibile. Apendice de calibru normal. Fără gaz liber, fără lichid în abdomen." },
        { stadii: [0, 1], sansa: 0.2, concludent: false, text: "Stomac destins, cu lichid. Apendicele nu se identifică cu certitudine. Fără gaz liber, fără lichid în abdomen." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    sonde: {                             // aprobat de autor
      nazogastrica: { rezultat: ["Se evacuează 400 ml de lichid gastric maroniu.", "Se evacuează 600 ml de lichid gastric maroniu.", "Se evacuează 800 ml de lichid gastric maroniu."] },
      urinara: { rezultat: ["Urină foarte deschisă la culoare, cam 200 ml pe oră.", "Urină deschisă la culoare, cam 80 ml pe oră.", "Urină puțină, sub 15 ml pe oră."] }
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
    lectie: "Cetoacidoza poate da dureri abdominale, apărare și leucocitoză. Glicemia, cetonele și pH-ul din gazometrie pun diagnosticul în câteva minute. Bicarbonatul sub 10, pH-ul sub 7 sau alterarea stării de conștiență înseamnă formă severă, tratată la ATI. Potasiul se verifică înainte de insulină. Dacă acidoza e ușoară sau durerea persistă după corectarea ei, caută o cauză abdominală." // forma severă și potasiul: aprobat de autor
  },
  {
    id: "pneumonie",
    indiciu: {
      intai: ["rx"], rx: ["torace"],
      context: "Pacientul are febră și respiră superficial din cauza durerii, dar abdomenul nu se încordează la apăsare. Chiar deasupra locului dureros se află baza plămânului, de unde poate veni, de fapt, durerea.",
      tratament: "Infecția este în plămân, nu în abdomen, și se tratează cu antibiotice, la medicina internă sau la boli infecțioase."
    },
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
    prezentari: [
      {
        id: "ca-o-colecistita",
        motiv: "Durere sub coastele drepte de o zi, cu greață și febră. A început noaptea, după o cină grasă.",
        stadii: [{ examen: "Durere și apărare discretă în hipocondrul drept, accentuate în inspir profund. Restul abdomenului este suplu." }],
        nota: "Pneumonia bazală irită pleura, iar durerea la inspir seamănă cu semnul Murphy. Saturația scăzută și vezica biliară normală la ecografie sunt indiciul."
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[13000, 20000], [16000, 25000], [18000, 30000]] },
        { nume: "CRP", valori: [[90, 220], [160, 320], [220, 420]] },
        { nume: "Lactat", valori: [[1, 2.4], [2.2, 4.2], [4, 8]] },
        // aprobat de autor: NT-proBNP 306 la forma simplă, 1.267 la cea complicată (PMID 27596535); D-dimeri 2.074 la forma severă (42919385)
        { nume: "NT-proBNP", valori: [[80, 700], [300, 2200], [900, 6000]] },
        { nume: "D-dimeri", valori: [[350, 1600], [800, 3000], [1500, 6000]] }
      ],
      ecografie: [
        { stadii: [0, 1, 2], sansa: 0.6, concludent: true, text: "Colecist fără calculi, cu perete subțire. Condensare la baza dreaptă, cu puțin lichid pleural." },
        { stadii: [0, 1, 2], sansa: 0.4, concludent: false, text: "Colecistul se vede greu din cauza gazelor. Fără lichid în abdomen." }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Condensare în lobul inferior drept, puțin lichid pleural. Abdomen fără leziuni." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Condensare întinsă în lobul inferior drept, puțin lichid pleural. Abdomen fără leziuni." }  // aprobat de autor: „întinsă”
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 1, concludent: true, text: "Condensare în lobul inferior drept, cu bronhii aerate vizibile în interior, puțin lichid pleural. Colecist cu perete subțire. Fără lichid în abdomen." },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Condensare întinsă în lobul inferior drept, cu bronhii aerate vizibile în interior, puțin lichid pleural. Colecist cu perete subțire. Fără lichid în abdomen." }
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
    indiciu: {
      intai: ["eco", "ct"],
      context: "Scaunele moi, febra și abdomenul care nu se încordează la apăsare sugerează o infecție a intestinului. Totuși, pentru că durerea este mai mare în dreapta, jos, trebuie verificat și apendicele.",
      tratament: "Este o infecție a intestinului, care nu se operează. Pacientul trebuie preluat de medicul de boli infecțioase."
    },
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
    prezentari: [
      {
        id: "ca-o-apendicita",
        motiv: "Durere pornită din jurul ombilicului ieri, coborâtă în dreapta jos. Greață și febră.",
        stadii: [{ examen: "Durere și apărare discretă în fosa iliacă dreaptă. Restul abdomenului este suplu." }],
        nota: "Ileita infecțioasă poate imita apendicita, înainte să apară diareea. Apendicele normal la ecografie sau la CT schimbă decizia."
      },
      perecheDe(PERECHI.ischemieEnterocolita, "ischemie",
        "La un vârstnic cu durere puternică și abdomen suplu, enterocolita se acceptă abia după ce CT-ul cu contrast arată că arterele intestinului sunt deschise.",   // aprobat de autor
        {
          // aprobat de autor: după doar 8 ore, CRP-ul este încă mic; valorile obișnuite ale cazului ar trăda perechea.
          analize: [{ nume: "CRP", valori: [[5, 60], [80, 240], [150, 340]] }],
          // aprobat de autor: aceleași imagini, cu arterele descrise
          ct: [
            { stadii: [0, 1], sansa: 1, concludent: true, text: "Perete îngroșat la ileonul terminal și colonul drept. Arterele mezenterice se opacifiază normal. Apendice de calibru normal. Fără gaz liber, fără colecții." },
            { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
          ]
        })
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
        { stadii: [0, 1], sansa: 1, concludent: true, text: "Perete îngroșat la ileonul terminal și colonul drept. Apendice de calibru normal. Fără gaz liber, fără colecții." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }  // aprobat de autor
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.75, concludent: true, text: "Perete îngroșat la ileonul terminal și colonul drept, câțiva ganglioni mezenterici măriți. Apendice de calibru normal. Fără gaz liber, fără colecții evidente." },
        { stadii: [0], sansa: 0.25, concludent: false, text: "Anse cu conținut lichid, câțiva ganglioni mezenterici măriți. Apendicele nu se identifică cu certitudine. Fără gaz liber, fără colecții evidente." },
        { stadii: [1], sansa: 0.75, concludent: true, text: "Perete îngroșat la ileonul terminal și pe un segment lung de colon drept, anse pline cu lichid. Apendice de calibru normal. Fără gaz liber, fără colecții evidente." },
        { stadii: [1], sansa: 0.25, concludent: false, text: "Perete îngroșat pe un segment lung de colon drept, anse pline cu lichid. Apendicele nu se identifică cu certitudine. Fără gaz liber, fără colecții evidente." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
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
    lectie: "Poate semăna cu o apendicită. Durerea difuză, zgomotele intestinale vii și scaunele modificate cer imagistică înainte de sală. Hipotensiunea sau confuzia cer lichide imediat, în paralel cu consultul. Potasiul se corectează după ionogramă, când reia diureza."  // aprobat de autor
  },
  {
    id: "hepatita",
    indiciu: {
      intai: ["analize", "eco"], ajung: "Biochimie",
      arata: "AST și ALT, enzimele ficatului, sunt mult peste normal, iar bilirubina este crescută. Împreună, ele arată o hepatită acută.",   // aprobat de autor
      context: "Albul ochilor este galben, iar ficatul este mărit. Culoarea este dată de bilirubină, care se acumulează fie pentru că ficatul este bolnav, fie pentru că bila nu se poate scurge.",
      tratament: {
        supraveghere: "Este o infecție a ficatului, care nu se operează. Pacientul trebuie preluat de medicul de boli infecțioase.",
        agravat: "Când pielea este galbenă, somnolența poate fi primul semn că ficatul nu mai face față. Cheamă medicul de boli infecțioase: pacientul are nevoie de supraveghere la terapie intensivă și de legătura cu un centru de transplant.",   // aprobat de autor
        critic: "Ficatul nu mai face față, de aceea pacientul este confuz și are echimoze. Cheamă medicul de boli infecțioase: pacientul are nevoie de terapie intensivă și de legătura cu un centru de transplant."   // aprobat de autor
      }
    },
    varsta: [20, 55],
    gravitate: 1,
    tratament: "consult",
    consult: ["infectioase"],            // oricare dintre ele preia pacientul
    preluatCritic: "În acest stadiu, preluarea înseamnă terapie intensivă și legătura cu un centru de transplant, nu doar un pat la boli infecțioase.",   // aprobat de autor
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
        { nume: "Bilirubină în urină", valori: [[1.6, 3], [2.5, 3], [2.5, 3]] },  // aprobat de autor
        { nume: "INR", valori: [[1, 1.4], [1.5, 2.3], [2.5, 5]] },         // aprobat de autor: peste 1,5, cu somnolență, înseamnă insuficiență hepatică acută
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
        { stadii: [0], sansa: 1, concludent: true, text: "Ficat mărit, cu edem în jurul venei porte. Colecist contractat, cu perete îngroșat. Căi biliare nedilatate, fără calculi vizibili." },  // aprobat de autor: colecistul
        { stadii: [1], sansa: 1, concludent: true, text: "Ficat mărit, neomogen, cu edem în jurul venei porte. Puțin lichid perihepatic. Căi biliare nedilatate, fără calculi vizibili." },  // aprobat de autor: lichidul
        { stadii: [2], sansa: 1, concludent: true, text: "Ficat micșorat, neomogen, lichid perihepatic. Căi biliare nedilatate, fără calculi." }   // review, aprobat de autor
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.8, concludent: true, text: "Ficat mărit. Colecist contractat, cu perete îngroșat, fără calculi denși. Căi biliare nedilatate." },
        { stadii: [0], sansa: 0.2, concludent: false, text: "Ficat mărit. Benzi cu densitate scăzută de-a lungul ramurilor venei porte; calibrul căilor biliare din ficat este greu de apreciat. Fără calculi denși." },
        { stadii: [1], sansa: 0.8, concludent: true, text: "Ficat mărit, cu densitate neomogenă, puțin lichid perihepatic. Căi biliare nedilatate, fără calculi denși." },
        { stadii: [1], sansa: 0.2, concludent: false, text: "Ficat mărit, puțin lichid perihepatic. Benzi cu densitate scăzută de-a lungul ramurilor venei porte; calibrul căilor biliare din ficat este greu de apreciat." },
        { stadii: [2], sansa: 1, concludent: true, text: "Ficat micșorat, cu densitate neomogenă, lichid perihepatic. Căi biliare nedilatate, fără calculi denși." }
      ]
    },
    sonde: {                             // aprobat de autor
      urinara: { rezultat: ["Urină brună, cam 60 ml pe oră.", "Urină brună, cam 30 ml pe oră.", "Urină brună, sub 15 ml pe oră."] }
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

  // Cerut de autor: ulcerul necomplicat este preluat de medicina internă. Restul cazului, aprobat de autor.
  {
    id: "ulcer-duodenal",
    indiciu: {
      intai: ["analize", "eco"], doar: true,
      neclar: "Ecografia nu arată altă boală, iar o durere care trece după masă se potrivește cu o rană a duodenului.",
      context: "Durerea vine noaptea sau pe nemâncate și se liniștește după masă, iar abdomenul este moale. Acidul din stomac poate irita o rană aflată chiar la ieșirea din el.",
      tratament: {
        supraveghere: "Rana nu este perforată, deci nu este nimic de operat. Se vindecă în câteva săptămâni, cu medicamente care scad acidul. Medicina internă stabilește tratamentul și programează endoscopia.",
        agravat: "Ulcerul a început să sângereze: scaunul este negru, iar tensiunea scade. Cheamă imediat medicina internă, pentru endoscopie, care poate opri sângerarea. Până vine, pacientul primește lichide și, la nevoie, sânge."
      }
    },
    varsta: [25, 65],
    gravitate: 1,
    tratament: "consult",
    consult: ["interne"],                // decizia autorului
    motiv: [
      "Durere epigastrică de două săptămâni, mai ales noaptea. Se liniștește după ce mănâncă.",
      "Arsuri și durere epigastrică de trei săptămâni, mai tari de aseară. Ia antiinflamatoare pentru spate."
    ],
    stadii: [
      {
        semne: { TA: "130/80", AV: 78, temp: 36.7, SpO2: 98 },
        examen: "Abdomen suplu, cu sensibilitate discretă în epigastru. Fără apărare. Zgomote intestinale prezente.",
        sansaAgravare: 0.0013            // 1% în 4 ore; agravat înseamnă că ulcerul sângerează
      },
      {
        semne: { TA: "105/65", AV: 108, temp: 36.6, SpO2: 97 },
        examen: "Paloare, amețeală la ridicare. Abdomen suplu. Scaun negru, lucios, la tușeul rectal.",
        sansaAgravare: 0.02              // 15% în 4 ore
      },
      {
        semne: { TA: "80/50", AV: 132, temp: 36.1, SpO2: 94 },
        examen: "Vărsătură cu sânge. Paloare marcată, extremități reci. Abdomen suplu.",
        sansaAgravare: 0.062             // 40% în 4 ore
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[5000, 9800], [7000, 13000], [9000, 17000]] },
        { nume: "Hemoglobină", valori: [[12.5, 16], [9, 11.5], [6.5, 9]] },
        { nume: "Lactat", valori: [[0.6, 1.6], [1.6, 3], [4, 8]] },
        { nume: "Uree", valori: [[18, 42], [60, 110], [80, 150]] },
        { nume: "Lipază", valori: [[15, 65], [20, 80], [25, 110]] },
        { nume: "CRP", valori: [[1, 9], [2, 15], [4, 30]] },
        // aprobat de autor: la sângerarea din ulcer, D-dimerii sunt mici la 75% (PMID 42847958); la critic, estimare
        { nume: "D-dimeri", valori: [[150, 700], [200, 1500], [600, 4000]] }
      ],
      ecografie: [
        { stadii: [0, 1, 2], sansa: 0.75, concludent: false, text: "Colecist fără calculi, căi biliare nedilatate. Pancreas fără modificări. Fără lichid liber." },
        { stadii: [0, 1, 2], sansa: 0.25, concludent: false, text: "Examinare limitată de gaze. Colecist fără calculi. Fără lichid liber vizibil." }
      ],
      ct: [
        { stadii: [0], sansa: 0.3, concludent: true, text: "Perete duodenal îngroșat pe o porțiune scurtă. Fără gaz liber, fără lichid. Restul abdomenului, fără modificări." },
        { stadii: [0], sansa: 0.7, concludent: false, text: "Fără gaz liber, fără lichid. Abdomen fără modificări vizibile." },
        { stadii: [1], sansa: 1, concludent: true, text: "Perete duodenal îngroșat, cu sânge în duoden și în stomac. Fără extravazare de contrast, fără gaz liber." },  // aprobat de autor: extravazarea, aici și la critic
        { stadii: [2], sansa: 1, concludent: true, text: "Perete duodenal îngroșat, cu extravazare de contrast în duoden. Stomac plin cu sânge. Fără gaz liber." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.1, concludent: false, text: "Duoden colabat, cu perete care pare îngroșat pe o porțiune scurtă. Fără gaz liber, fără lichid. Restul abdomenului, fără modificări vizibile." },
        { stadii: [0], sansa: 0.9, concludent: false, text: "Fără gaz liber, fără lichid. Abdomen fără modificări vizibile." },
        { stadii: [1], sansa: 0.6, concludent: true, text: "Conținut dens în duoden și în stomac, cu aspect de sânge recent. Peretele duodenului este greu de delimitat. Fără gaz liber, fără lichid în abdomen." },
        { stadii: [1], sansa: 0.4, concludent: false, text: "Stomac și duoden cu lichid neomogen, fără cheaguri evidente. Fără gaz liber, fără lichid în abdomen." },
        { stadii: [2], sansa: 0.85, concludent: true, text: "Stomac destins, cu cheaguri și conținut dens, cu aspect de sânge recent, care continuă în duoden. Fără gaz liber, fără lichid în abdomen." },
        { stadii: [2], sansa: 0.15, concludent: false, text: "Stomac destins, cu lichid neomogen, în care sângele se distinge greu de alimente. Fără gaz liber, fără lichid în abdomen." }
      ]
    },
    sonde: {                             // necomplicat, nimic aparte (decizia autorului); după agravare, sânge
      nazogastrica: { rezultat: [
        "Se evacuează cam 50 ml de lichid gastric clar, fără sânge.",
        "Se evacuează 300 ml de lichid negru, cu aspect de zaț de cafea.",
        "Se evacuează 700 ml de sânge cu cheaguri."
      ] }
    },
    diagnostic: "Ulcer duodenal, necomplicat la sosire",
    diagnosticAgravat: "Ulcer duodenal cu hemoragie digestivă superioară",   // aprobat de autor
    prezumtiv: { corect: "ulcer-duodenal", acceptabil: ["abdomen-acut", "nechirurgical"] },
    stabilizare: { sange: [0, 1, 2] },
    internare: { pat: 0.8, ati: 0.6 },   // pe chirurgie, fără tratamentul bolii
    scor: {
      internatNeoperat: [0.4, 0.2, 0.05],
      operat: [0.1, 0.1, 0.3],           // critic: operația oprește sângerarea, dar consultul rămâne mai bun
      operatCuComplicatii: [0.05, 0.05, 0.15]
    },
    operatie: {
      nume: "Laparotomie exploratorie, fără perforație",
      tip: "mare",
      durata: 70,
      sange: 0,
      riscComplicatii: 0.20,
      riscDeces: 0.02,
      postoperator: "pat",
      critic: { nume: "Laparotomie cu hemostază, pentru ulcerul care sângerează" }
    },
    riscDecesStadiu: [0, 0.03, 0.28],    // cu riscul de bază, 30% la critic
    lectie: "Durerea de noapte sau pe nemâncate, care cedează după masă, cu abdomen suplu, sugerează un ulcer necomplicat. Nu se operează: se tratează cu medicamente care scad acidul, se caută Helicobacter pylori și se opresc antiinflamatoarele. Endoscopia pune diagnosticul. Apărarea, durerea bruscă, scaunul negru sau vărsăturile repetate arată o complicație. Scaunul negru și vărsătura cu sânge înseamnă hemoragie digestivă: pacientul primește lichide și, la nevoie, sânge, iar endoscopia caută ulcerul și oprește sângerarea. Dacă ea nu reușește, urmează embolizarea sau, unde nu există, ca în acest spital, operația. Durerea epigastrică poate veni și de la un infarct: cere ECG și troponină. Un prim ECG normal nu îl exclude." // aprobat de autor: de la „Scaunul negru și vărsătura cu sânge”
  },

  // Cerut de autor: pielonefrita, care trebuie deosebită de colecistită și de apendicită. Cine o preia și restul cazului, aprobate de autor.
  {
    id: "pielonefrita",
    indiciu: {
      intai: ["analize"], ajung: "Sumar de urină",
      arata: "În urină sunt multe leucocite, iar în sânge, semne de infecție puternică. Împreună cu febra și cu durerea din spate, arată o infecție a rinichiului, numită pielonefrită.",
      context: "Durerea este în dreapta, dar cel mai tare doare la lovirea ușoară a spatelui, în dreptul rinichiului, iar abdomenul este moale. Frisoanele arată o infecție. Analizele de sânge și de urină pot spune de unde vine.",
      tratament: "Infecția a ajuns la rinichi și se tratează cu antibiotice în venă, nu prin operație. Urologia verifică și dacă urina se scurge bine, pentru că o infecție în spatele unui blocaj este foarte periculoasă."
    },
    varsta: [20, 60],
    sex: "F",
    gravitate: 2,
    tratament: "consult",
    consult: ["urologie", "infectioase", "interne"],
    motiv: [
      "Durere în partea dreaptă a abdomenului și în spate de o zi, cu febră, frisoane și vărsături.",
      "Febră 39 °C cu frisoane și durere sub coastele drepte de ieri. Acum 4 zile a avut usturime la urinat."
    ],
    stadii: [
      {
        semne: { TA: "120/70", AV: 104, temp: 39.0, SpO2: 97 },
        examen: "Sensibilitate în flancul drept, fără apărare. Inspirul profund nu este oprit de durere. Lovirea ușoară a lombei drepte este foarte dureroasă.",
        sansaAgravare: 0.013             // 10% în 4 ore
      },
      {
        semne: { TA: "95/55", AV: 122, temp: 39.6, SpO2: 95 },
        examen: "Frison, tegumente calde, respirație rapidă. Lomba dreaptă foarte dureroasă la lovirea ușoară. Abdomen suplu.",
        sansaAgravare: 0.035             // 25% în 4 ore
      },
      {
        semne: { TA: "75/40", AV: 140, temp: 39.9, SpO2: 91 },
        examen: "Confuzie, extremități marmorate, oligurie. Abdomen suplu, lomba dreaptă foarte dureroasă.",
        sansaAgravare: 0.062             // 40% în 4 ore
      }
    ],
    prezentari: [
      perecheDe(PERECHI.apendicitaPielonefrita, "apendicita",
        "Fără frisoane și fără usturime la urinat, o pielonefrită dreaptă poate arăta ca o apendicită cu apendicele așezat în spatele cecului. Sumarul de urină și imaginile le deosebesc.")   // aprobat de autor
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[13000, 20000], [16000, 25000], [18000, 30000]] },
        { nume: "CRP", valori: [[90, 220], [150, 320], [220, 400]] },
        { nume: "Lactat", valori: [[1, 2.2], [2.2, 4], [4.5, 9]] },
        { nume: "Creatinină", valori: [[0.7, 1.3], [1.2, 2], [1.8, 3.4]] },
        { nume: "Leucocite în urină", valori: [[50, 200], [80, 250], [80, 250]] },
        { nume: "Hematii în urină", valori: [[3, 20], [5, 30], [5, 30]] },
        { nume: "Nitriți în urină", valori: [[0.2, 1], [0.2, 1], [0.2, 1]] },
        // aprobat de autor: D-dimeri 1.249, cu jumătate între 777 și 1.831 (PMID 42041326)
        { nume: "D-dimeri", valori: [[250, 1300], [500, 2200], [1500, 6500]] }
      ],
      ecografie: [
        { stadii: [0, 1, 2], sansa: 0.7, concludent: false, text: "Rinichi drept ușor mărit, fără dilatarea căilor urinare. Colecist fără calculi, cu perete subțire. Fără lichid liber." },
        { stadii: [0, 1, 2], sansa: 0.3, concludent: false, text: "Căi urinare nedilatate. Colecist fără calculi. Fosa iliacă dreaptă, acoperită de gaze." }
      ],
      ct: [
        // aprobat de autor: varianta fără modificări, 20%. În studiu, CT-ul cu contrast a fost normal la 22,8% dintre pacienți (PMID 30224907)
        { stadii: [0, 1], sansa: 0.8, concludent: true, text: "Rinichi drept mărit, cu zone care captează slab contrastul și grăsime infiltrată în jur. Căi urinare nedilatate. Colecist cu perete subțire, apendice de calibru normal." },
        { stadii: [0, 1], sansa: 0.2, concludent: false, text: "Rinichi drept ușor mărit, care captează contrastul uniform. Căi urinare nedilatate. Colecist cu perete subțire, apendice de calibru normal." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ],
      // aprobat de autor: „Aspect nespecific” și niciun rezultat concludent. Grăsimea infiltrată apare și la 39% dintre cei fără pielonefrită (PMID 28507449)
      ctNativ: [   // restul, aprobat de autor
        { stadii: [0], sansa: 0.56, concludent: false, text: "Rinichi drept ușor mărit, cu grăsime infiltrată în jur, aspect nespecific. Căi urinare nedilatate, fără calculi. Colecist cu perete subțire, apendice de calibru normal." },
        { stadii: [0], sansa: 0.44, concludent: false, text: "Rinichi drept ușor mărit, de densitate omogenă. Căi urinare nedilatate, fără calculi. Colecist cu perete subțire, apendice de calibru normal." },
        { stadii: [1], sansa: 0.7, concludent: false, text: "Rinichi drept mărit, cu grăsime infiltrată în jur, aspect nespecific. Căi urinare nedilatate, fără calculi. Colecist cu perete subțire, apendice de calibru normal." },
        { stadii: [1], sansa: 0.3, concludent: false, text: "Rinichi drept ușor mărit, de densitate omogenă. Căi urinare nedilatate, fără calculi. Colecist cu perete subțire, apendice de calibru normal." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    sonde: { urinara: { rezultat: ["Urină tulbure, cam 50 ml pe oră.", "Urină tulbure, cam 25 ml pe oră.", "Urină tulbure, sub 10 ml pe oră."] } },
    diagnostic: "Pielonefrită acută dreaptă",
    prezumtiv: { corect: "pielonefrita", acceptabil: ["abdomen-acut", "nechirurgical", "cistita"] },
    stabilizare: { sange: 0 },
    internare: { pat: 0.7, ati: 0.4 },   // pe chirurgie, fără specialitatea potrivită
    scor: {
      internatNeoperat: [0.4, 0.2, 0.05],
      operat: [0.1, 0.1, 0],
      operatCuComplicatii: [0.05, 0.05, 0]
    },
    operatie: {
      nume: "Laparotomie exploratorie, fără leziuni abdominale",
      tip: "mare",
      durata: 60,
      sange: 0,
      riscComplicatii: 0.25,
      riscDeces: 0.03,
      postoperator: "pat"
    },
    lectie: "Pielonefrita dreaptă poate semăna cu o colecistită sau cu o apendicită. O deosebesc frisoanele, durerea la lovirea lombei, abdomenul suplu și sumarul de urină cu multe leucocite. Câteva leucocite sau hematii în urină apar însă și în apendicită, când apendicele atinge ureterul. Ecografia caută un blocaj al urinei: o infecție cu uretero-hidronefroză cere drenaj de urgență. Dacă pacientul se agravează, o ecografie normală nu ajunge și este nevoie de CT. Înainte de antibiotic se recoltează urocultura." // aprobat de autor: ultimele trei fraze
  },

  // Cerut de autor: colica renală cu uretero-hidronefroză. Urologia a fost adăugată la consulturi tot de autor. Restul cazului, aprobat de autor.
  {
    id: "colica-renala",
    indiciu: {
      intai: ["eco", "ctn"],   // CT-ul fără contrast ajunge la bănuiala de calcul (EAU)
      context: "Durerea vine în valuri și coboară spre zona inghinală, iar pacientul nu își găsește locul, deși abdomenul este moale. Poate fi un blocaj pe drumul urinei, de la rinichi spre vezică.",
      tratament: {
        supraveghere: "O piatră blochează urina, iar rinichiul se umflă deasupra ei. Urologia calmează durerea și hotărăște dacă piatra poate ieși singură sau trebuie montat un tub care să lase urina să curgă. Dacă apare febra, drenajul nu mai poate aștepta.",
        agravat: "Urina blocată deasupra pietrei s-a infectat. Antibioticele nu ajung singure: urologia trebuie chemată imediat, ca să dreneze rinichiul."
      }
    },
    varsta: [25, 65],
    gravitate: 2,
    tratament: "consult",
    consult: ["urologie"],
    motiv: [
      "Durere violentă în flancul drept, în valuri, de 3 ore. Coboară spre zona inghinală. Greață.",
      "Durere foarte puternică în dreapta, care vine și trece, de aseară. Coboară spre zona inghinală. A vărsat o dată."
    ],
    stadii: [
      {
        semne: { TA: "145/85", AV: 96, temp: 36.8, SpO2: 98 },
        examen: "Agitație, nicio poziție nu calmează durerea. Abdomen suplu, fără apărare. Lovirea ușoară a lombei drepte este foarte dureroasă.",
        sansaAgravare: 0.0013            // 1% în 4 ore (aprobat de autor); agravat înseamnă infecție deasupra calculului
      },
      {
        semne: { TA: "100/60", AV: 120, temp: 39.3, SpO2: 96 },
        examen: "Frison, tegumente calde. Lomba dreaptă foarte dureroasă la lovirea ușoară. Abdomen suplu.",
        sansaAgravare: 0.044             // 30% în 4 ore
      },
      {
        semne: { TA: "75/40", AV: 140, temp: 39.8, SpO2: 91 },
        examen: "Confuzie, extremități marmorate, oligurie. Abdomen suplu, lomba dreaptă foarte dureroasă.",
        sansaAgravare: 0.07              // 44% în 4 ore
      }
    ],
    prezentari: [
      // aprobat de autor: colica pe stânga, ca anevrismul; aceleași texte ca pe dreapta, cu aorta descrisă în locul apendicelui
      perecheDe(PERECHI.anevrismColica, "anevrism",
        "După 60 de ani, o durere de colică renală cere o imagine a aortei, chiar și la cine a mai avut pietre. Aici aorta era normală, iar ureterul era blocat de un calcul.",
        {
          diagnostic: "Colică renală stângă, cu uretero-hidronefroză",
          stadii: [
            { examen: "Frison, tegumente calde. Lomba stângă foarte dureroasă la lovirea ușoară. Abdomen suplu." },
            { examen: "Confuzie, extremități marmorate, oligurie. Abdomen suplu, lomba stângă foarte dureroasă." }
          ],
          ecografie: [
            { stadii: [0, 1, 2], sansa: 0.85, concludent: true, text: "Uretero-hidronefroză stângă: bazinetul și ureterul sunt dilatate. Aortă de calibru normal. Fără lichid liber." },
            { stadii: [0, 1, 2], sansa: 0.15, concludent: false, text: "Rinichi stâng acoperit de gaze. Aorta nu se vede din cauza gazelor. Fără lichid liber." }
          ],
          ct: [
            { stadii: [0], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul stâng, cu uretero-hidronefroză deasupra. Aortă de calibru normal." },
            { stadii: [1], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul stâng, cu uretero-hidronefroză și grăsime infiltrată în jurul rinichiului. Aortă de calibru normal." },
            { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
          ],
          ctNativ: [
            { stadii: [0], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul stâng, cu uretero-hidronefroză deasupra. Fără alți calculi. Aortă de calibru normal." },
            { stadii: [1], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul stâng, cu uretero-hidronefroză și grăsime infiltrată în jurul rinichiului. Fără gaz în rinichi. Aortă de calibru normal." },
            { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
          ],
          radiografii: { abdomen: [
            { stadii: [0, 1, 2], sansa: 0.5, concludent: false, text: "Mică opacitate în dreptul ureterului stâng. Fără niveluri hidroaerice, fără gaz liber." },
            { stadii: [0, 1, 2], sansa: 0.5, concludent: false, text: "Fără niveluri hidroaerice, fără gaz liber." }
          ] }
        })
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[6500, 12500], [15000, 24000], [18000, 30000]] },
        { nume: "CRP", valori: [[1, 15], [90, 240], [200, 380]] },
        { nume: "Lactat", valori: [[0.8, 1.9], [2.2, 4.2], [4.5, 9]] },
        { nume: "Creatinină", valori: [[0.9, 1.6], [1.4, 2.4], [2, 3.8]] },
        { nume: "Leucocite în urină", valori: [[0, 10], [40, 200], [60, 250]] },
        { nume: "Hematii în urină", lipsa: 0.15, valori: [[20, 150], [20, 150], [20, 150]] },   // fără sânge în urină la 15%: aprobat de autor
        { nume: "Nitriți în urină", valori: [[0, 0], [0.2, 1], [0.2, 1]] }
      ],
      ecografie: [
        { stadii: [0, 1, 2], sansa: 0.85, concludent: true, text: "Uretero-hidronefroză dreaptă: bazinetul și ureterul sunt dilatate. Colecist fără calculi. Fără lichid liber." },
        { stadii: [0, 1, 2], sansa: 0.15, concludent: false, text: "Rinichi drept acoperit de gaze. Colecist fără calculi. Fără lichid liber." }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul drept, cu uretero-hidronefroză deasupra. Apendice de calibru normal. Aortă de calibru normal." },
        { stadii: [1], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul drept, cu uretero-hidronefroză și grăsime infiltrată în jurul rinichiului. Apendice de calibru normal." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul drept, cu uretero-hidronefroză deasupra. Fără alți calculi. Apendice de calibru normal. Aortă de calibru normal." },
        { stadii: [1], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul drept, cu uretero-hidronefroză și grăsime infiltrată în jurul rinichiului. Fără gaz în rinichi. Apendice de calibru normal." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0, 1, 2], sansa: 0.5, concludent: false, text: "Mică opacitate în dreptul ureterului drept. Fără niveluri hidroaerice, fără gaz liber." },
        { stadii: [0, 1, 2], sansa: 0.5, concludent: false, text: "Fără niveluri hidroaerice, fără gaz liber." }
      ]
    },
    sonde: { urinara: { rezultat: ["Urină clară, cam 50 ml pe oră.", "Urină tulbure, cam 25 ml pe oră.", "Urină tulbure, sub 10 ml pe oră."] } },   // aprobat de autor: primul text; sângele din urină se vede de obicei doar la microscop
    diagnostic: "Colică renală dreaptă, cu uretero-hidronefroză",
    prezumtiv: { corect: "colica-renala", acceptabil: ["abdomen-acut", "nechirurgical", "pielonefrita"] },
    stabilizare: { sange: 0 },
    internare: { pat: 0.8, ati: 0.5 },   // pe chirurgie, fără drenaj
    scor: {
      internatNeoperat: [0.4, 0.2, 0.05],
      operat: [0.1, 0.1, 0],
      operatCuComplicatii: [0.05, 0.05, 0]
    },
    operatie: {
      nume: "Laparotomie exploratorie, fără leziuni abdominale",
      tip: "mare",
      durata: 60,
      sange: 0,
      riscComplicatii: 0.20,
      riscDeces: 0.02,
      postoperator: "pat"
    },
    lectie: "Durere în valuri care coboară spre zona inghinală, agitație, abdomen suplu și sânge în urină: colică renală. Ecografia arată uretero-hidronefroza, iar CT-ul, calculul. Sângele poate lipsi din urină la unul sau doi pacienți din zece, deci o urină curată nu exclude calculul. După 50–60 de ani, aceeași durere poate fi un anevrism de aortă rupt, deci privește și aorta. Febra deasupra unui calcul care blochează urina este o urgență: urologia drenează rinichiul imediat, fără să aștepte efectul antibioticelor."
  },

  // ---------------------------------------------------------------- Cazuri care pot pleca acasă
  // Primele 3 cazuri de mai jos: propuse de Claude, aprobate de autor

  {
    id: "colica-biliara",
    indiciu: {
      intai: ["eco", "ct"], inainteDeExternare: "Biochimie",
      context: "Durerea a venit ca o criză și a trecut, iar abdomenul este moale. Este posibil ca o piatră să fi blocat pentru scurt timp ieșirea din vezica biliară.",
      tratament: {
        supraveghere: "Vezica biliară are pietre, dar nu este inflamată, așa că pacientul poate pleca acasă, urmând să fie programat pentru operație. Trebuie să revină imediat dacă durerea nu mai cedează, dacă face febră sau dacă i se îngălbenește pielea.",
        instabil: "Între timp, vezica biliară s-a inflamat. Pacientul nu mai poate pleca acasă și trebuie operat."
      }
    },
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
    prezentari: [
      perecheDe(PERECHI.colicaInfarct, "infarct",
        "După 50 de ani, o durere în epigastru cere întâi un ECG, chiar și la cine are pietre cunoscute. Aici inima nu avea nimic, iar durerea venea de la vezica biliară.")   // aprobat de autor
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[5000, 9500], [11000, 17000], [17000, 26000]] },
        { nume: "CRP", valori: [[1, 8], [40, 150], [200, 380]] },
        { nume: "Bilirubină totală", valori: [[0.4, 1.1], [0.6, 2], [1.5, 4.5]] },
        { nume: "AST", valori: [[15, 38], [20, 100], [40, 240]] },
        { nume: "ALT", valori: [[12, 40], [20, 120], [40, 260]] },
        { nume: "GGT", valori: [[12, 55], [30, 200], [80, 380]] },
        { nume: "Fosfatază alcalină", valori: [[45, 110], [60, 180], [100, 300]] },
        // aprobat de autor: după agravare, ca la colecistită (PMID 39757162)
        { nume: "D-dimeri", valori: [[150, 700], [300, 1600], [1500, 6500]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.85, concludent: true, text: "Colecist cu calculi mobili, perete de 2 mm, fără lichid în jur, nedureros la apăsarea cu sonda. Cale biliară principală de 4 mm." },
        { stadii: [0], sansa: 0.15, concludent: false, text: "Calculi veziculari. Peretele colecistului și calea biliară se văd parțial, din cauza gazelor." },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecist destins, cu perete de 5 mm și calcul inclavat infundibular, dureros la apăsarea cu sonda." },
        { stadii: [2], sansa: 1, concludent: true, text: "Colecist greu de delimitat, colecție subhepatică și lichid liber în flancul drept." }
      ],
      ct: [
        { stadii: [0], sansa: 0.45, concludent: true, text: "Calculi calcificați în colecist, cu perete subțire, fără lichid sau grăsime infiltrată în jur. Căi biliare nedilatate. Restul abdomenului, fără modificări." },  // aprobat de autor: calculii, aici și mai jos
        { stadii: [0], sansa: 0.25, concludent: true, text: "Colecist cu perete subțire, fără lichid sau grăsime infiltrată în jur. Nu se văd calculi calcificați. Căi biliare nedilatate. Restul abdomenului, fără modificări." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Colecist greu de apreciat, contractat. Căi biliare nedilatate." },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecist destins, cu perete îngroșat și grăsime infiltrată în jur." },
        { stadii: [2], sansa: 1, concludent: true, text: "Colecist greu de delimitat, colecție subhepatică și lichid liber în flancul drept." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.45, concludent: true, text: "Calculi calcificați în colecist, cu perete subțire, fără lichid sau grăsime infiltrată în jur. Căi biliare nedilatate. Restul abdomenului, fără modificări." },
        { stadii: [0], sansa: 0.25, concludent: true, text: "Colecist cu perete subțire, fără lichid sau grăsime infiltrată în jur. Nu se văd calculi calcificați. Căi biliare nedilatate. Restul abdomenului, fără modificări." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Colecist contractat, cu perete greu de apreciat. Căi biliare nedilatate." },
        { stadii: [1], sansa: 0.85, concludent: true, text: "Colecist destins, cu perete îngroșat și grăsime infiltrată în jur. Căi biliare nedilatate." },
        { stadii: [1], sansa: 0.15, concludent: false, text: "Colecist destins, cu perete greu de delimitat. Căi biliare nedilatate." },
        { stadii: [2], sansa: 1, concludent: true, text: "Colecist greu de delimitat, cu grăsime infiltrată în jur, colecție subhepatică și lichid liber în flancul drept." }
      ]
    },
    diagnostic: "Colică biliară necomplicată",
    diagnosticAgravat: "Colică biliară complicată cu colecistită acută",   // aprobat de autor
    prezumtiv: { corect: "colica-biliara", acceptabil: ["abdomen-acut", "nechirurgical"],
      agravat: { corect: "colecistita", acceptabil: ["abdomen-acut", "peritonita", "colica-biliara"] } },  // aprobat de autor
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
    lectie: "Durere care a cedat complet, fără febră, cu analize normale și perete vezicular subțire: colică, nu colecistită. Pleacă acasă cu regim, antialgic, semnele care cer revenirea și programare la colecistectomie: durerea nu revine la toți, dar pot apărea și complicații."
  },

  {
    id: "hernie-reductibila",
    indiciu: {
      intai: [],
      context: "Umflătura este moale și intră la loc la apăsare, iar după aceea durerea dispare. Înseamnă că intestinul nu este prins.",
      tratament: {
        supraveghere: "O hernie care intră la loc nu este o urgență. Pacientul poate pleca acasă, urmând să fie programat pentru operație. Trebuie să revină imediat dacă umflătura se întărește, devine dureroasă și nu mai intră la loc.",
        instabil: "Umflătura nu mai intră la loc, iar în ea poate fi prins intestinul. Pacientul nu mai poate pleca acasă și trebuie operat."
      }
    },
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
        { nume: "Lactat", valori: [[0.6, 1.6], [1, 2.4], [4, 8]] },
        // aprobat de autor: NT-proBNP după vârstă (PMID 41143903)
        { nume: "NT-proBNP", valori: [[20, 300], [80, 900], [250, 4000]] }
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
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 1, concludent: true, text: "Defect de perete inghinal, cu puțină grăsime în canal. Fără ansă herniată, anse de calibru normal." },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă intestinală în sacul herniar, cu perete de grosime normală și puțin lichid în sac. Anse ușor destinse deasupra." },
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
    diagnosticAgravat: "Hernie inghinală strangulată",   // aprobat de autor
    prezumtiv: { corect: "hernie-reductibila", acceptabil: ["nechirurgical"],
      agravat: { corect: "hernie", acceptabil: ["abdomen-acut", "ocluzie", "hernie-reductibila"] } },  // aprobat de autor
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
    indiciu: {
      intai: ["eco", "ct"],
      context: "Durerea crește când pacientul își încordează abdomenul, deci vine, probabil, de la mușchi. După o lovitură trebuie totuși exclusă o hemoragie internă.",
      tratament: {
        supraveghere: "La CT, organele sunt întregi: a fost lovit doar peretele abdomenului. Pacientul este stabil și poate pleca acasă. Trebuie să revină imediat dacă umflătura crește, dacă durerea se extinde sau dacă are amețeli.",
        agravat: "În peretele abdomenului se adună tot mai mult sânge. Pacientul nu mai poate pleca acasă și are nevoie de supraveghere.",
        instabil: "Pacientul sângerează în peretele abdomenului și a devenit instabil. Hemoragia trebuie oprită prin operație."
      }
    },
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
        { nume: "Hematii în urină", valori: [[0, 8], [0, 8], [0, 8]] },   // după o lovitură: aprobat de autor
        { nume: "Hemoglobină", valori: [[12.5, 16], [10, 13], [7.5, 10]] },
        { nume: "Lactat", valori: [[0.7, 1.8], [1.6, 3], [4, 8]] },
        { nume: "AST", valori: [[15, 38], [15, 40], [20, 70]] },
        { nume: "ALT", valori: [[12, 40], [12, 42], [15, 60]] },
        { nume: "CRP", valori: [[1, 8], [2, 15], [3, 25]] },
        // aprobat de autor: după un traumatism, D-dimerii sunt crescuți la 80% (PMID 35775666)
        { nume: "NT-proBNP", valori: [[15, 120], [20, 180], [30, 300]] },
        { nume: "D-dimeri", valori: [[300, 1800], [500, 2200], [1500, 6500]] }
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
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 1, concludent: false, text: "Țesut subcutanat infiltrat, la locul loviturii. Fără lichid sau gaz liber. Ficat, splină și rinichi cu contur obișnuit; leziunile mici nu se pot exclude." },
        { stadii: [1], sansa: 1, concludent: true, text: "Hematom de 7 cm în peretele abdominal. Fără lichid sau gaz liber în abdomen." },
        { stadii: [2], sansa: 1, concludent: true, text: "Hematom de 14 cm în peretele abdominal, cu zone de densitate diferită. Fără lichid sau gaz liber în abdomen." }
      ]
    },
    diagnostic: "Contuzie de perete abdominal",
    contrastNecesar: "Un CT fără contrast normal arată că nu există sânge sau gaz în abdomen, dar poate rata o ruptură mică de ficat sau de splină. Înainte ca pacientul să plece acasă, ea trebuie exclusă prin CT cu contrast.",   // aprobat de autor
    prezumtiv: { corect: "contuzie-perete", acceptabil: ["traumatism-abdominal", "nechirurgical"] },
    stabilizare: { sange: [0, 1, 1] },  // sange: 0 cât e stabil, aprobat de autor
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
  },

  // Cerut de autor: infecția urinară simplă. Externarea și restul cazului, aprobate de autor.
  {
    id: "cistita",
    indiciu: {
      intai: ["analize"], ajung: "Sumar de urină", doar: true,
      context: "Usturimea și drumurile dese la toaletă arată că durerea vine, probabil, din vezica urinară. Abdomenul este moale, iar febra lipsește. O probă de urină poate lămuri cazul, fără alte imagini.",
      tratament: {
        supraveghere: "În urină sunt multe leucocite, iar febra și durerea de spate lipsesc: infecția este doar în vezica urinară. Se tratează acasă, cu un antibiotic luat câteva zile. Pacienta trebuie să revină dacă apar febră, frisoane, vărsături sau dureri în spate.",
        agravat: "Infecția a urcat la rinichi, iar pacienta nu mai poate pleca acasă. Are nevoie de antibiotice în venă și de supraveghere."
      }
    },
    varsta: [20, 50],
    sex: "F",
    gravitate: 1,
    tratament: "externare",
    lamuritDe: "Sumar de urină",
    motivClar: [0],                      // aprobat de autor: la simptome tipice, fără secreții vaginale, diagnosticul se poate pune fără teste (PMID 38393801)
    consultUtil: ["urologie"],
    consultAgravat: ["urologie", "infectioase", "interne"],
    raspunsConsult: { urologie: "Cistită simplă. Nu trebuie internată la urologie: poate pleca acasă, cu antibiotic." },
    motiv: [
      "Durere în partea de jos a abdomenului de o zi. Urinează des și puțin, cu usturime. Fără secreții vaginale.",   // aprobat de autor: ultima frază
      "Usturime la urinat de două zile, iar de azi și durere deasupra pubisului, mai mult spre dreapta."
    ],
    stadii: [
      {
        semne: { TA: "120/75", AV: 78, temp: 36.9, SpO2: 99 },
        examen: "Sensibilitate discretă deasupra pubisului. Abdomen suplu, fără apărare. Lovirea ușoară a lombelor nu doare.",
        sansaAgravare: 0.0005            // 0,4% în 4 ore; agravat înseamnă pielonefrită
      },
      {
        semne: { TA: "105/65", AV: 110, temp: 39.0, SpO2: 97 },
        examen: "Frison. Lovirea ușoară a lombei drepte este foarte dureroasă. Abdomen suplu.",
        sansaAgravare: 0.013             // ca la pielonefrita stabilă
      },
      {
        semne: { TA: "75/40", AV: 140, temp: 39.8, SpO2: 91 },
        examen: "Confuzie, extremități marmorate, oligurie. Abdomen suplu, lomba dreaptă foarte dureroasă.",
        sansaAgravare: 0.062
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[5000, 9800], [13000, 20000], [18000, 30000]] },
        { nume: "CRP", valori: [[1, 9], [90, 220], [220, 400]] },
        { nume: "Lactat", valori: [[0.6, 1.6], [1.2, 2.6], [4.5, 9]] },
        { nume: "Leucocite în urină", valori: [[40, 200], [60, 250], [80, 250]] },
        { nume: "Hematii în urină", valori: [[3, 40], [3, 40], [5, 40]] },
        { nume: "Nitriți în urină", valori: [[0.2, 1], [0.2, 1], [0.2, 1]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.7, concludent: false, text: "Vezică urinară cu perete ușor îngroșat. Rinichi fără dilatare. Apendice de calibru normal. Fără lichid liber." },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Vezică urinară aproape goală, greu de evaluat. Rinichi fără dilatare. Fără lichid liber." },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "Rinichi drept ușor mărit, fără dilatarea căilor urinare. Fără lichid liber." }
      ],
      // aprobat de autor: la pacienta stabilă, CT-ul nu lămurește cistita, nici cu contrast, nici fără; o confirmă urina
      ct: [
        { stadii: [0], sansa: 1, concludent: false, text: "Vezică urinară cu perete ușor îngroșat. Rinichi și căi urinare fără modificări. Apendice de calibru normal. Fără lichid liber." },
        { stadii: [1], sansa: 1, concludent: true, text: "Rinichi drept mărit, cu zone care captează slab contrastul. Căi urinare nedilatate. Apendice de calibru normal." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.6, concludent: false, text: "Vezică urinară cu perete ușor îngroșat. Rinichi fără calculi, căi urinare nedilatate. Apendice de calibru normal. Fără lichid liber." },
        { stadii: [0], sansa: 0.2, concludent: false, text: "Vezică urinară aproape goală, cu perete greu de apreciat. Rinichi fără calculi, căi urinare nedilatate. Apendice de calibru normal. Fără lichid liber." },
        { stadii: [0], sansa: 0.2, concludent: false, text: "Vezică urinară cu perete ușor îngroșat. Rinichi fără calculi. Apendicele se vede doar parțial, fără grăsime infiltrată în jur. Fără lichid liber." },
        { stadii: [1], sansa: 0.56, concludent: true, text: "Rinichi drept ușor mărit, cu grăsime infiltrată în jur. Căi urinare nedilatate, fără calculi. Apendice de calibru normal." },
        { stadii: [1], sansa: 0.44, concludent: false, text: "Rinichi drept ușor mărit, de densitate omogenă. Căi urinare nedilatate, fără calculi. Apendice de calibru normal." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    sonde: { urinara: { rezultat: ["Urină tulbure, cam 60 ml pe oră.", "Urină tulbure, cam 40 ml pe oră.", "Urină tulbure, sub 10 ml pe oră."] } },
    diagnostic: "Cistită acută necomplicată",
    diagnosticAgravat: "Cistită complicată cu pielonefrită acută",   // aprobat de autor
    prezumtiv: { corect: "cistita", acceptabil: ["abdomen-acut", "nechirurgical"],
      agravat: { corect: "pielonefrita", acceptabil: ["abdomen-acut", "nechirurgical", "cistita"] } },
    stabilizare: { sange: 0 },
    internare: { pat: 0.5, ati: 0.3 },
    scor: {
      internatPeSectie: [0.6, 0.4, 0.05], internatNeoperat: [0.3, 0.4, 0.05],   // după agravare, ca la pielonefrită
      operat: [0.1, 0.1, 0], operatCuComplicatii: [0.05, 0.05, 0]
    },
    operatie: {
      nume: "Laparotomie exploratorie, fără leziuni abdominale",
      tip: "mare",
      durata: 60,
      sange: 0,
      riscComplicatii: 0.15,
      riscDeces: 0.01,
      postoperator: "pat"
    },
    lectie: "Usturime la urinat și urinări dese, fără febră și fără durere în lombă: cistită simplă. Când semnele sunt tipice și nu există secreții vaginale, diagnosticul se poate pune și fără analize. Dacă durerea este mai mult într-o parte, sumarul de urină îl confirmă. Imaginile nu sunt necesare. Pleacă acasă cu antibiotic și cu semnele care cer revenirea: febră, frisoane, vărsături, durere în spate. Dacă durerea se mută în fosa iliacă dreaptă, gândește-te la apendicită, chiar dacă urina nu este curată." // aprobat de autor: frazele despre diagnosticul fără analize
  }
];

if (typeof module !== "undefined") module.exports = CAZURI;
