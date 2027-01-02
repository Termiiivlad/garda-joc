/*
  CAZURILE JOCULUI „GARDA”. Pacienți fictivi.

  Conținutul medical este validat de autor. O valoare nouă,
  propusă de Claude, primește un comentariu DE_VALIDAT, pe care îl șterge doar autorul.

  Cum editezi un caz:
  - timpii sunt în minute; probabilitățile sunt între 0 și 1 (0.10 = 10%);
  - varsta: [minim, maxim]. Numele se trage la sorți din reguli.js, deci textele
    trebuie să se potrivească și la femei, și la bărbați;
  - stadii[].semne: valorile din mijloc; la fiecare pacient diferă puțin, după variatieSemne din reguli.js;
  - motiv: trei texte, câte unul pentru fiecare dintre cei trei pacienți ai bolii. Într-o gardă vine unul singur, tras la sorți.
    Un al patrulea motiv este tot al primului pacient;
  - alte, lângă „text”, și examenAlte, lângă „examen”: același rezultat, respectiv același examen, scris pentru al doilea și al treilea pacient.
    Pot fi alte cuvinte și alte dimensiuni, dar nu alte semne: șansele, riscurile și punctele sunt comune. Dimensiunile aceluiași pacient
    trebuie să se potrivească între investigații. Unde lipsesc, textul este același la toți trei;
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
  - operatie.stabil, operatie.agravat, operatie.critic, operatie.dupaDren: ce se schimbă la operația pacientului stabil, agravat, critic, respectiv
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
  - arataForma: true la o variantă de ecografie care arată forma bolii, nu doar boala. La CT, orice rezultat concludent o arată,
    în afară de cele cu arataForma: false;
  - formaDinSemne: cum se putea recunoaște forma fără imagini, pentru debriefing („din examenul abdomenului”); formaDinAnalize: true
    dacă forma se recunoaște din semne și din analize;
  - consultAgravat: la tratament "externare", specialitățile care pot prelua pacientul după ce s-a agravat;
  - evidentClinic: true dacă examenul clinic ajunge pentru indicația de operație;
  - scor: valori proprii acestui caz, în locul celor din reguli.js. O valoare sau trei, pe stadii.
    „internatPeSectie”: punctele pentru internarea pe secție, dacă diferă de cele de la ATI;
    „internatDupaCTNeclar”: punctele pentru supraveghere când CT-ul s-a făcut, dar nu a arătat forma bolii. Se dau în aceleași
    condiții ca indiciul: la ATI, dacă indiciu.loc este „ati”, și cu lactatul cel mult cât pragul din indiciu.ctNeclar, dacă există;
  - sectieDacaLipsesteATI: true dacă internarea pe secție primește punctele de la ATI când la ATI nu era niciun loc;
    „internatFaraCT”: punctele pentru supravegherea pacientului stabil când CT-ul nu s-a făcut deloc. Unde boala nu cere contrast, ajunge și cel fără;
    „externatDupaCT”: punctele pentru externarea pacientului stabil, la o boală care se internează, după un CT care a arătat forma ușoară;
  - investigatie.ct și investigatie.ctNativ: variantele CT-ului cu contrast și ale celui fără. Folosesc același zar, deci variantele
    care se potrivesc între ele stau în aceeași ordine. La cel fără contrast nu se scrie ce se vede doar cu el (captare, extravazare);
  - contrastNecesar: dacă boala cere contrast, motivul, pentru debriefing. Un CT fără contrast care nu a lămurit cazul scade atunci
    puncte (scor.ctFaraContrast din reguli.js). De pus și la disecția de aortă, când va exista cazul;
  - contrastDoarStabil: true dacă, după agravare, un CT fără contrast nu mai scade puncte, pentru că atunci ajunge o operație de salvare;
  - faraCT: fraza din debriefing când supravegherea s-a hotărât fără CT (scor.internatFaraCT);
  - ctHotaraste: true dacă tratamentul depinde de CT, chiar după o ecografie sau o radiografie clară.
    Așteptarea creatininei pentru CT nu este atunci socotită timp pierdut;
  - forme: două sau mai multe forme ale aceleiași boli. La sosire se trage una la sorți, după „sansa”, și
    rămâne aceeași toată garda. Fiecare are id, sansa, diagnostic și lectie, plus ce diferă de caz:
    · sansaAgravare: un număr, pentru pacientul stabil, sau trei, pe stadii;
    · analize: le înlocuiește pe cele cu același nume; ecografie și ct: variante în plus față de ale cazului;
    · riscDecesStadiu: trei valori (stabil, agravat, critic), cu cât crește riscul de deces la operație,
      în locul celor din reguli.js. Se poate pune și direct la un caz;
    · tratament, internare, stabilizare, scor, sonde, radiografii, ctHotaraste, diagnosticAgravat, formaDinSemne: le înlocuiesc pe ale cazului;
    · operatie: doar ce diferă de operația cazului (nume, durata, riscuri);
    · motivOperatie: motivul operației din indiciu, după ce CT-ul a arătat forma;
    · motiv, varsta, indiciu (doar ce diferă), stadii (examen și semne, pe stadii, sau null): doar unde forma se poate vedea și fără CT, ca la pancreatită.
  - prezentari: capcanele, adică alte feluri în care aceeași boală arată la sosire. Apar doar la Dificil și la Foarte dificil; câți pacienți
    au una scrie în reguli.js, la niveluri. Fiecare are id, motiv și nota (ce apare în debriefing),
    plus stadii: pentru fiecare stadiu, doar ce diferă (examen, semne), sau null. ecg (opțional) înlocuiește traseele cazului.
    evidentClinic: false dacă boala nu se mai vede la examen, deci operația fără imagistică are risc în plus.
    Când antecedentele cer și altceva (ischemia cu eventrație), se pot înlocui analizele, imaginile, diagnosticul cu cauza lui și numele operației.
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
  - gazLiber (la ecografie) și faraGaz (la CT): dacă ecografia a arătat gaz liber, CT-ul făcut după ea nu mai dă o variantă „faraGaz” (aprobat de autor);
  - concludent: false înseamnă că rezultatul nu lămurește cazul. Jocul nu îi spune
    asta jucătorului; operația după un astfel de rezultat are risc puțin mai mare.

  După modificări rulează:  npm test
*/

// Al doilea și al treilea pacient al fiecărei boli („alte”, „examenAlte” și motivele de după primul) sunt aprobați de autor (02.01.2027): abdomenul acut (apendicita, ulcerul perforat, colecistita, pancreatita, ocluzia, ischemia, cu capcanele și perechile lor), trauma (splina cu capcana ei, pneumotoraxul, hemotoraxul, fracturile costale, contuzia hepatică, hemopneumotoraxul cu splină, plaga toraco-abdominală, contuzia de perete) și celelalte specialități (anevrismul, infarctul, insuficiența cardiacă, cetoacidoza, pneumonia, enterocolita, hepatita, ulcerul duodenal, pielonefrita, colica renală, cistita, cu capcanele și perechile lor), plus hernia strangulată și cea care se reduce, abcesul, stenoza, colica biliară, cele două eventrații, capcana cu eventrație de la ischemie, diverticulita, icterul obstructiv și angiocolita.

// Perechile (aprobate de autor, cu tot cu texte, valori și surse, pe 02.01.2027).
const PERECHI = {
  ulcerPancreatita: {
    varsta: [38, 70],   // aprobat de autor: vârsta comună celor două cazuri
    motiv: [
      "Durere epigastrică violentă, instalată brusc acum 5 ore, cu o vărsătură. Ia antiinflamatoare de o săptămână.",
      "Durere epigastrică intensă, instalată brusc acum 5 ore. O vărsătură. Ia antiinflamatoare pentru o durere de umăr.",
      "Durere epigastrică violentă, instalată brusc acum 5 ore, cu greață și o vărsătură. De câteva zile ia antiinflamatoare pentru gonalgie."
    ],
    semne: { TA: "125/75", AV: 106, temp: 37.5, SpO2: 96 },
    examen: "Durere și apărare în etajul abdominal superior. Abdomen moderat destins, zgomote intestinale rare.",
      examenAlte: [
        "Abdomen moderat destins, cu zgomote intestinale rare. Durere și apărare în etajul abdominal superior.",
        "Durere la palpare și apărare în tot etajul abdominal superior. Zgomote intestinale rare, abdomen moderat destins."
      ],
    despart: "Gazul liber arată perforația. Dacă lipsește la radiografie, hotărăște CT-ul. Lipaza de peste trei ori normalul, fără gaz liber, susține pancreatita."   // aprobat de autor
  },
  colicaInfarct: {
    varsta: [52, 65],
    motiv: [
      "Durere în epigastru și sub rebordul costal drept, de 3 ore, apărută postprandial, cu greață, în prezent mult diminuată. Litiază veziculară cunoscută.",
      "Durere în epigastru și sub rebordul costal drept, apărută postprandial, acum 3 ore, cu greață. În prezent este mult diminuată. Litiază veziculară cunoscută.",
      "De 3 ore, durere în epigastru și sub rebordul costal drept, apărută postprandial, cu greață. Între timp s-a diminuat mult. Litiază veziculară cunoscută."
    ],   // aprobat de autor: „acum mult mai slabă”, ca externarea colicii să fie corectă
    semne: { TA: "125/75", AV: 78, temp: 36.7, SpO2: 97 },
    examen: "Epigastru și hipocondru drept discret sensibile, fără apărare. Semnul Murphy negativ.",
      examenAlte: [
        "Sensibilitate discretă în epigastru și în hipocondrul drept, fără apărare. Semnul Murphy negativ.",
        "Fără apărare. Epigastru și hipocondru drept discret sensibile, semnul Murphy negativ."
      ],
    despart: "ECG-ul și troponina arată infarctul. Ecografia nu le desparte: pietrele din vezica biliară se văd la amândoi."   // aprobat de autor
  },
  anevrismColica: {
    varsta: [64, 75],
    motiv: [
      "Durere violentă în flancul stâng, de 3 ore, cu iradiere spre regiunea inghinală. Greață. Litiază renală în antecedente.",
      "Durere violentă în flancul stâng, instalată acum 3 ore, cu greață. Iradiere spre regiunea inghinală. A mai eliminat calculi renali.",
      "De 3 ore, durere violentă în flancul stâng, cu iradiere spre regiunea inghinală, și greață. Litiază renală cunoscută."
    ],
    semne: { TA: "125/75", AV: 102, temp: 36.6, SpO2: 97 },
    examen: "Durere la palpare în flancul stâng. Manevra Giordano pozitivă pe stânga. Abdomen greu de palpat din cauza obezității, fără apărare.",
      examenAlte: [
        "Abdomen greu de palpat din cauza obezității, fără apărare. Durere la palpare în flancul stâng, manevra Giordano pozitivă pe stânga.",
        "Flancul stâng este dureros la palpare, iar manevra Giordano este pozitivă pe stânga. Fără apărare, abdomen greu de palpat din cauza obezității."
      ],
    despart: "Aorta, la ecografie sau la CT. Sângele în urină nu le desparte: apare și la cei mai mulți pacienți cu anevrism rupt."   // aprobat de autor
  },
  ischemieEnterocolita: {
    varsta: [62, 75],
    motiv: [
      "Dureri abdominale difuze, intense, de 8 ore, cu două vărsături și două scaune moi. Tratament pentru hipertensiune arterială.",
      "De 8 ore, dureri abdominale difuze, intense, cu două vărsături și două scaune moi. Ia tratament pentru hipertensiune arterială.",
      "Dureri abdominale difuze și intense, instalate acum 8 ore. Două scaune moi și două vărsături. Tratament pentru hipertensiune arterială de câțiva ani."
    ],
    semne: { TA: "130/80", AV: 106, temp: 37.3, SpO2: 97 },
    examen: "Abdomen suplu, sensibil difuz, fără apărare. Puls regulat.",
      examenAlte: [
        "Puls regulat. Abdomen suplu, fără apărare, sensibil difuz.",
        "Abdomen sensibil difuz, dar suplu, fără apărare. Puls regulat."
      ],
    despart: "CT-ul cu contrast, care arată dacă artera intestinului este deschisă. CT-ul fără contrast nu ajunge, iar lactatul poate fi normal la început."   // aprobat de autor
  },
  apendicitaPielonefrita: {
    varsta: [20, 45],
    sex: "F",   // pielonefrita din joc vine doar la femei, deci altfel sexul ar trăda boala
    motiv: [
      "Durere în flancul drept și în regiunea lombară, de o zi, cu greață și febră.",
      "De ieri, durere în flancul drept și în regiunea lombară, cu febră și greață.",
      "Durere de o zi în flancul drept, resimțită și în regiunea lombară. Febră și greață."
    ],
    semne: { TA: "120/75", AV: 98, temp: 38.2, SpO2: 98 },
    examen: "Durere la palpare în flancul drept. Manevra Giordano pozitivă pe dreapta. Abdomen suplu, fără apărare.",
      examenAlte: [
        "Abdomen suplu, fără apărare. Durere la palpare în flancul drept, manevra Giordano pozitivă pe dreapta.",
        "Flancul drept este dureros la palpare, iar manevra Giordano este pozitivă pe dreapta. Abdomen suplu, fără apărare."
      ],
    despart: "Sumarul de urină, cu multe leucocite și nitriți în pielonefrită, și CT-ul. Câteva leucocite sau hematii în urină nu exclud apendicita."   // aprobat de autor
  }
};
function perecheDe(p, cu, nota, restul) {
  const { stadii, ...altele } = restul || {};
  return Object.assign({ id: "pereche", motiv: p.motiv, varsta: p.varsta, nota: nota, pereche: { cu: cu, despart: p.despart },
    stadii: [{ semne: p.semne, examen: p.examen, examenAlte: p.examenAlte }].concat(stadii || []) }, p.sex && { sex: p.sex }, altele);
}

// Ce se vede când bila este blocată, după cauză. Folosite de icterul obstructiv și de angiocolită, ca imaginile aceleiași cauze să fie aceleași.
// Aprobate de autor (02.01.2027): textele și șansele. Calculul din coledoc: CT 85% (PMID 23555167), ecografie 73% în Cochrane (PMC6464762); dilatarea se vede mai des decât calculul.
const OBSTACOL = {
  calcul: {
    ecografie: [
      { stadii: [0, 1, 2], sansa: 0.50, concludent: true, arataForma: true, text: "Căi biliare dilatate, coledoc de 12 mm, cu un calcul de 8 mm în porțiunea distală. Calculi veziculari. Fără colecții.",
        alte: [
          "Coledoc de 13 mm, cu un calcul de 9 mm în porțiunea distală. Căi biliare dilatate. Calculi veziculari multipli. Fără colecții.",
          "Căi biliare dilatate. Coledoc de 11 mm, cu un calcul de 6 mm în porțiunea distală. Calculi veziculari. Fără colecții."
        ] },
      { stadii: [0, 1, 2], sansa: 0.30, concludent: true, text: "Căi biliare dilatate, coledoc de 12 mm. Porțiunea distală este mascată de gaze. Calculi veziculari. Fără colecții.",
        alte: [
          "Coledoc de 13 mm, a cărui porțiune distală este mascată de gaze. Căi biliare dilatate. Calculi veziculari multipli. Fără colecții.",
          "Căi biliare dilatate. Coledoc de 11 mm, a cărui porțiune distală este mascată de gaze. Calculi veziculari. Fără colecții."
        ] },
      { stadii: [0, 1, 2], sansa: 0.20, concludent: false, text: "Calculi veziculari. Coledocul este mascat de gaze.",
        alte: [
          "Coledocul este mascat de gaze. Calculi veziculari multipli.",
          "Calculi veziculari. Gazele maschează coledocul."
        ] }
    ],
    ct: [
      { stadii: [0, 1, 2], sansa: 0.85, concludent: true, text: "Căi biliare dilatate, coledoc de 12 mm, cu un calcul în porțiunea distală. Calculi veziculari. Pancreas de aspect normal.",
        alte: [
          "Coledoc de 13 mm, cu un calcul în porțiunea distală. Căi biliare dilatate. Calculi veziculari. Pancreas de aspect normal.",
          "Căi biliare dilatate. Coledoc de 11 mm, cu un calcul în porțiunea distală. Pancreas de aspect normal. Calculi veziculari."
        ] },
      { stadii: [0, 1, 2], sansa: 0.15, concludent: false, text: "Căi biliare dilatate, coledoc de 12 mm. Porțiunea distală este greu de apreciat. Pancreas de aspect normal.",
        alte: [
          "Coledoc de 13 mm, a cărui porțiune distală este greu de apreciat. Căi biliare dilatate. Pancreas de aspect normal.",
          "Căi biliare dilatate, coledoc de 11 mm, a cărui porțiune distală este greu de apreciat. Pancreas de aspect normal."
        ] }
    ],
    ctNativ: [
      { stadii: [0, 1, 2], sansa: 0.75, concludent: true, text: "Coledoc de 12 mm, cu un calcul în porțiunea distală. Calculi veziculari. Pancreas de aspect normal.",
        alte: [
          "Calculi veziculari. Coledoc de 13 mm, cu un calcul în porțiunea distală. Pancreas de aspect normal.",
          "Coledoc de 11 mm, cu un calcul în porțiunea distală. Pancreas de aspect normal. Calculi veziculari."
        ] },
      { stadii: [0, 1, 2], sansa: 0.25, concludent: false, text: "Căi biliare dilatate, coledoc de 12 mm. Porțiunea distală este greu de apreciat. Pancreas de aspect normal.",
        alte: [
          "Coledoc de 13 mm, a cărui porțiune distală este greu de apreciat. Căi biliare dilatate. Pancreas de aspect normal.",
          "Căi biliare dilatate, coledoc de 11 mm, a cărui porțiune distală este greu de apreciat. Pancreas de aspect normal."
        ] }
    ]
  },
  pancreas: {
    ecografie: [
      { stadii: [0, 1, 2], sansa: 0.50, concludent: true, arataForma: true, text: "Căi biliare dilatate, coledoc de 16 mm. Colecist mult destins, fără calculi. Masă hipoecogenă de 3 cm în capul pancreasului.",
        alte: [
          "Masă hipoecogenă de 3,5 cm în capul pancreasului. Căi biliare dilatate, coledoc de 17 mm. Colecist mult destins, fără calculi.",
          "Căi biliare dilatate, coledoc de 15 mm. În capul pancreasului, o masă hipoecogenă de 2,5 cm. Colecist mult destins, fără calculi."
        ] },
      { stadii: [0, 1, 2], sansa: 0.30, concludent: true, text: "Căi biliare dilatate, coledoc de 16 mm. Colecist mult destins, fără calculi. Pancreasul este mascat de gaze.",
        alte: [
          "Coledoc de 17 mm, căi biliare dilatate. Pancreasul este mascat de gaze. Colecist mult destins, fără calculi.",
          "Căi biliare dilatate, coledoc de 15 mm. Colecist mult destins, fără calculi. Gazele maschează pancreasul."
        ] },
      { stadii: [0, 1, 2], sansa: 0.20, concludent: false, text: "Colecist mult destins, fără calculi. Restul examinării este limitat de gaze.",
        alte: [
          "Colecist mult destins, fără calculi. Gazele limitează restul examinării.",
          "Colecist mult destins, fără calculi. Din cauza gazelor, restul examinării este limitat."
        ] }
    ],
    ct: [
      { stadii: [0, 1, 2], sansa: 0.92, concludent: true, text: "Masă de 3 cm în capul pancreasului, hipocaptantă față de restul parenchimului. Căi biliare și canal pancreatic dilatate. Colecist mult destins, fără calculi.",
        alte: [
          "Căi biliare și canal pancreatic dilatate. În capul pancreasului, o masă de 3,5 cm, hipocaptantă față de restul parenchimului. Colecist mult destins, fără calculi.",
          "Masă de 2,5 cm în capul pancreasului, hipocaptantă față de restul parenchimului. Colecist mult destins, fără calculi. Căi biliare și canal pancreatic dilatate."
        ] },
      { stadii: [0, 1, 2], sansa: 0.08, concludent: false, text: "Căi biliare dilatate până la capul pancreasului, care este greu de apreciat. Colecist mult destins, fără calculi.",
        alte: [
          "Capul pancreasului este greu de apreciat. Căi biliare dilatate până la acest nivel. Colecist mult destins, fără calculi.",
          "Căi biliare dilatate până la capul pancreasului, care nu se poate aprecia bine. Colecist mult destins, fără calculi."
        ] }
    ],
    ctNativ: [
      { stadii: [0, 1, 2], sansa: 0.25, concludent: true, text: "Cap pancreatic mărit, cu contur neregulat. Căi biliare dilatate până la acest nivel. Colecist mult destins, fără calculi denși.",
        alte: [
          "Căi biliare dilatate până la capul pancreasului, care este mărit și are contur neregulat. Colecist mult destins, fără calculi denși.",
          "Cap pancreatic mărit, neregulat. Până la acest nivel, căi biliare dilatate. Colecist mult destins, fără calculi denși."
        ] },
      { stadii: [0, 1, 2], sansa: 0.75, concludent: false, text: "Căi biliare dilatate până la capul pancreasului, care este greu de apreciat. Colecist mult destins, fără calculi denși.",
        alte: [
          "Capul pancreasului este greu de apreciat. Căi biliare dilatate până la acest nivel. Colecist mult destins, fără calculi denși.",
          "Căi biliare dilatate până la capul pancreasului, care nu se poate aprecia bine. Colecist mult destins, fără calculi denși."
        ] }
    ]
  },
  cale: {
    ecografie: [
      { stadii: [0, 1, 2], sansa: 0.30, concludent: true, arataForma: true, text: "Căi biliare dilatate, coledoc de 15 mm, care se oprește brusc la o îngroșare a peretelui. Colecist mult destins, fără calculi.",
        alte: [
          "Coledoc de 16 mm, care se oprește brusc la o îngroșare a peretelui. Căi biliare dilatate. Colecist mult destins, fără calculi.",
          "Căi biliare dilatate. Coledoc de 14 mm, oprit brusc de o îngroșare a peretelui. Colecist mult destins, fără calculi."
        ] },
      { stadii: [0, 1, 2], sansa: 0.50, concludent: true, text: "Căi biliare dilatate, coledoc de 15 mm, fără calculi vizibili. Porțiunea distală este mascată de gaze. Colecist mult destins.",
        alte: [
          "Coledoc de 16 mm, fără calculi vizibili. Porțiunea distală este mascată de gaze. Căi biliare dilatate, colecist mult destins.",
          "Căi biliare dilatate, coledoc de 14 mm, fără calculi vizibili. Colecist mult destins. Gazele maschează porțiunea distală a coledocului."
        ] },
      { stadii: [0, 1, 2], sansa: 0.20, concludent: false, text: "Colecist mult destins, fără calculi. Restul examinării este limitat de gaze.",
        alte: [
          "Colecist mult destins, fără calculi. Gazele limitează restul examinării.",
          "Colecist mult destins, fără calculi. Din cauza gazelor, restul examinării este limitat."
        ] }
    ],
    ct: [
      { stadii: [0, 1, 2], sansa: 0.85, concludent: true, text: "Coledoc de 15 mm, care se oprește brusc: pe 2 cm, peretele lui este îngroșat și captează contrastul. Fără calculi. Pancreas de aspect normal.",
        alte: [
          "Coledoc de 16 mm, care se oprește brusc. Pe 2,5 cm, peretele lui este îngroșat și captează contrastul. Fără calculi. Pancreas de aspect normal.",
          "Pancreas de aspect normal. Coledoc de 14 mm, care se oprește brusc: pe 1,5 cm, peretele lui este îngroșat și captează contrastul. Fără calculi."
        ] },
      { stadii: [0, 1, 2], sansa: 0.15, concludent: false, text: "Căi biliare dilatate până la coledocul distal, care este greu de apreciat. Fără calculi vizibili. Pancreas de aspect normal.",
        alte: [
          "Coledocul distal este greu de apreciat. Căi biliare dilatate până la acest nivel. Fără calculi vizibili. Pancreas de aspect normal.",
          "Căi biliare dilatate până la coledocul distal, care nu se poate aprecia bine. Pancreas de aspect normal. Fără calculi vizibili."
        ] }
    ],
    ctNativ: [
      { stadii: [0, 1, 2], sansa: 0.2, concludent: true, text: "Coledoc de 15 mm, care se oprește brusc la o îngroșare a peretelui. Fără calculi denși. Pancreas de aspect normal.",
        alte: [
          "Pancreas de aspect normal. Coledoc de 16 mm, care se oprește brusc la o îngroșare a peretelui. Fără calculi denși.",
          "Coledoc de 14 mm, oprit brusc de o îngroșare a peretelui. Fără calculi denși. Pancreas de aspect normal."
        ] },
      { stadii: [0, 1, 2], sansa: 0.8, concludent: false, text: "Căi biliare dilatate până la coledocul distal, care este greu de apreciat. Fără calculi denși. Pancreas de aspect normal.",
        alte: [
          "Coledocul distal este greu de apreciat. Căi biliare dilatate până la acest nivel. Fără calculi denși. Pancreas de aspect normal.",
          "Căi biliare dilatate până la coledocul distal, care nu se poate aprecia bine. Pancreas de aspect normal. Fără calculi denși."
        ] }
    ]
  },
  contrast: "CT-ul fără contrast arată că bila este blocată, dar tumora se vede greu, iar raportul ei cu vasele nu se vede deloc. De acesta depinde dacă se poate opera."
};

// La angiocolită ajunge ca CT-ul să arate căile biliare dilatate (Ghidul Tokyo; aprobat de autor). Cauza rămâne însă nevăzută: „arataForma: false”.
const DILATATE = (variante) => variante.map((v) => (v.concludent ? v : Object.assign({}, v, { concludent: true, arataForma: false })));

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
      "Durere cu debut periombilical acum o zi, migrată în fosa iliacă dreaptă. Inapetență.",
    "De 14 ore, durere cu debut periombilical, migrată în fosa iliacă dreaptă. Greață, fără vărsături. Durerea se accentuează la mers."
    ],
    stadii: [
      {
        semne: { TA: "125/75", AV: 92, temp: 37.8, SpO2: 99 },
        examen: "Durere și apărare localizate în fosa iliacă dreaptă. Restul abdomenului este suplu.",
          examenAlte: [
            "Fosa iliacă dreaptă este dureroasă, cu apărare. În rest, abdomenul este suplu.",
            "Durere la palpare și apărare în fosa iliacă dreaptă, accentuate la tuse. Restul abdomenului este suplu."
          ],
        sansaAgravare: 0.007             // 5,5% în 4 ore (review, aprobat de autor)
      },
      {
        semne: { TA: "115/70", AV: 108, temp: 38.6, SpO2: 98 },
        examen: "Durerea s-a extins în etajul abdominal inferior. Apărare netă, stare generală alterată.",
          examenAlte: [
            "Stare generală alterată. Durerea a cuprins etajul abdominal inferior, cu apărare netă.",
            "Apărare netă, iar durerea s-a extins în tot etajul abdominal inferior. Stare generală alterată."
          ],
        sansaAgravare: 0.030
      },
      {
        semne: { TA: "90/50", AV: 128, temp: 39.4, SpO2: 94 },
        examen: "Contractură generalizată, extremități reci, confuzie ușoară.",
          examenAlte: [
            "Confuzie ușoară, extremități reci. Contractură generalizată.",
            "Contractură generalizată, confuzie ușoară, extremități reci."
          ],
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
        { stadii: [0], sansa: 0.5, concludent: true, text: "Apendice de 11 mm, necompresibil, cu grăsime hiperecogenă în jur.",
          alte: [
            "Apendice de 12 mm, necompresibil. Grăsimea din jur este hiperecogenă.",
            "Grăsime hiperecogenă în fosa iliacă dreaptă, în jurul unui apendice de 10 mm, necompresibil."
          ] },
        { stadii: [0], sansa: 0.2, concludent: true, text: "Apendice vizibil parțial, necompresibil, cu o lamă fină de lichid alături.",
          alte: [
            "O lamă fină de lichid lângă apendice, care se vizualizează parțial și este necompresibil.",
            "Apendicele se vizualizează doar parțial. Este necompresibil, cu o lamă fină de lichid alături."
          ] },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Apendicele nu se vizualizează din cauza gazelor. Fără lichid liber.",
          alte: [
            "Fără lichid liber. Din cauza gazelor, apendicele nu se vizualizează.",
            "Gaze multe în fosa iliacă dreaptă: apendicele nu se vizualizează. Fără lichid liber."
          ] },
        { stadii: [1], sansa: 0.5, concludent: true, text: "Apendice îngroșat, cu perete întrerupt. Lichid ecogen în fosa iliacă dreaptă și în pelvis, fără colecție delimitată.",
          alte: [
            "Lichid ecogen în fosa iliacă dreaptă și în pelvis, fără colecție delimitată. Apendice îngroșat, cu perete întrerupt.",
            "Apendice îngroșat, al cărui perete este întrerupt la vârf. Lichid ecogen în fosa iliacă dreaptă și în pelvis, fără colecție delimitată."
          ] },  // aprobat de autor
        { stadii: [1], sansa: 0.5, concludent: false, text: "Anse destinse și puțin lichid în pelvis. Apendicele nu se vizualizează.",
          alte: [
            "Apendicele nu se vizualizează. Puțin lichid în pelvis, anse destinse.",
            "Anse destinse, cu mult gaz. Puțin lichid în pelvis. Apendicele nu se vizualizează."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Lichid ecogen în toate cadranele, anse fără peristaltică.",
          alte: [
            "Anse fără peristaltică și lichid ecogen în toate cadranele.",
            "Lichid ecogen în toate cadranele. Ansele nu au peristaltică."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 0.9, concludent: true, text: "Apendice de 11 mm, cu perete care captează contrastul și grăsime infiltrată în jur. Fără colecție.",
          alte: [
            "Grăsime infiltrată în jurul unui apendice de 12 mm, cu perete care captează contrastul. Fără colecție.",
            "Apendice de 10 mm, al cărui perete captează contrastul. Grăsimea din jur este infiltrată. Fără colecție."
          ] },
        { stadii: [0], sansa: 0.1, concludent: false, text: "Apendicele nu se poate separa de ansele din jur. Grăsime ușor infiltrată în fosa iliacă dreaptă.",
          alte: [
            "Grăsime ușor infiltrată în fosa iliacă dreaptă. Apendicele nu se poate separa de ansele din jur.",
            "În fosa iliacă dreaptă, grăsimea este ușor infiltrată, iar apendicele nu se poate deosebi de ansele vecine."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Apendice perforat, cu apendicolit. Bule de gaz și lichid în fosa iliacă dreaptă și în pelvis, fără colecție delimitată.",
          alte: [
            "Bule de gaz și lichid în fosa iliacă dreaptă și în pelvis, fără colecție delimitată. Apendice perforat, cu apendicolit.",
            "Apendice perforat. Apendicolit, bule de gaz și lichid în fosa iliacă dreaptă și în pelvis, fără colecție delimitată."
          ] },  // aprobat de autor
        { stadii: [2], sansa: 1, concludent: true, text: "Lichid liber în tot abdomenul, apendicolit și bule de gaz în fosa iliacă dreaptă.",
          alte: [
            "Apendicolit și bule de gaz în fosa iliacă dreaptă, lichid liber în tot abdomenul.",
            "Lichid liber în tot abdomenul. În fosa iliacă dreaptă, bule de gaz și un apendicolit."
          ] }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.85, concludent: true, text: "Apendice de 11 mm, cu grăsime infiltrată în jur. Fără colecție.",
          alte: [
            "Grăsime infiltrată în jurul unui apendice de 12 mm. Fără colecție.",
            "Apendice de 10 mm. Grăsimea din jurul lui este infiltrată. Fără colecție."
          ] },
        { stadii: [0], sansa: 0.15, concludent: false, text: "Apendicele nu se poate separa de ansele din jur. Grăsime ușor infiltrată în fosa iliacă dreaptă.",
          alte: [
            "Grăsime ușor infiltrată în fosa iliacă dreaptă. Apendicele nu se poate separa de ansele din jur.",
            "În fosa iliacă dreaptă, grăsimea este ușor infiltrată, iar apendicele nu se poate deosebi de ansele vecine."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Apendice îngroșat, cu apendicolit. Bule de gaz extraluminale și lichid în fosa iliacă dreaptă și în pelvis, fără colecție delimitată.",
          alte: [
            "Bule de gaz extraluminale. Apendice îngroșat, cu apendicolit. Lichid în fosa iliacă dreaptă și în pelvis, fără colecție delimitată.",
            "Apendice îngroșat, cu apendicolit. Bule de gaz extraluminale. Lichid în fosa iliacă dreaptă și în pelvis, fără colecție delimitată."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Lichid liber în tot abdomenul, apendicolit și bule de gaz în fosa iliacă dreaptă.",
          alte: [
            "Apendicolit și bule de gaz în fosa iliacă dreaptă, lichid liber în tot abdomenul.",
            "Lichid liber în tot abdomenul. În fosa iliacă dreaptă, bule de gaz și un apendicolit."
          ] }
      ]
    },
    radiografii: {
      abdomen: [                         // review, aprobat de autor
        { stadii: [2], sansa: 1, concludent: false, text: "Anse destinse, câteva niveluri hidroaerice. Fără gaz liber.",
          alte: [
            "Câteva niveluri hidroaerice, anse destinse. Fără gaz liber.",
            "Anse destinse, mai ales în dreapta, cu câteva niveluri hidroaerice. Fără gaz liber."
          ] }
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
      "Durere epigastrică violentă, instalată brusc acum 4 ore. Ia antiinflamatoare pentru lombalgie.",
      "Durere epigastrică violentă, instalată brusc acum 5 ore, cu o vărsătură. Fără antecedente patologice cunoscute.",
    "Durere epigastrică violentă, instalată brusc acum 3 ore, în repaus. De câteva luni avea arsuri epigastrice, pentru care nu s-a prezentat la medic."
    ],
    stadii: [
      {
        semne: { TA: "130/80", AV: 104, temp: 37.4, SpO2: 97 },
        examen: "Contractură în etajul abdominal superior. Evită orice mișcare, respiră superficial.",
          examenAlte: [
            "Respiră superficial și evită orice mișcare. Contractură în etajul abdominal superior.",
            "Contractură în tot etajul abdominal superior. Evită orice mișcare și respiră superficial."
          ],
        sansaAgravare: 0.10
      },
      {
        semne: { TA: "105/60", AV: 122, temp: 38.5, SpO2: 95 },
        examen: "Contractură generalizată, abdomen fără zgomote intestinale, mucoase uscate.",
          examenAlte: [
            "Mucoase uscate. Contractură generalizată, fără zgomote intestinale.",
            "Abdomen fără zgomote intestinale, cu contractură generalizată. Mucoase uscate."
          ],
        sansaAgravare: 0.13
      },
      {
        semne: { TA: "80/45", AV: 136, temp: 39.1, SpO2: 91 },
        examen: "Abdomen de lemn, extremități marmorate, somnolență, oligurie.",
          examenAlte: [
            "Somnolență, extremități marmorate, oligurie. Abdomen de lemn.",
            "Abdomen de lemn, somnolență. Extremitățile sunt marmorate. Oligurie."
          ],
        sansaAgravare: 0.18
      }
    ],
    prezentari: [
      {
        id: "acoperita",
        motiv: [
          "Durere epigastrică intensă, instalată brusc acum 6 ore, în prezent diminuată.",
          "De 6 ore, durere epigastrică instalată brusc, foarte intensă la început, în prezent diminuată.",
          "Durere epigastrică violentă, instalată brusc acum 6 ore, diminuată de aproximativ două ore."
        ],
        stadii: [{ examen: "Epigastru sensibil, cu apărare discretă. Restul abdomenului este suplu.",
          examenAlte: [
            "Apărare discretă în epigastru, care este sensibil. În rest, abdomenul este suplu.",
            "Epigastrul este sensibil la palpare, cu apărare discretă. Restul abdomenului este suplu."
          ] }],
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
        { stadii: [0], sansa: 0.3, concludent: true, gazLiber: true, text: "Gaz liber anterior de ficat și puțin lichid perihepatic.",
          alte: [
            "Puțin lichid perihepatic și gaz liber anterior de ficat.",
            "Gaz liber anterior de ficat. Puțin lichid perihepatic."
          ] },
        { stadii: [0], sansa: 0.7, concludent: false, text: "Puțin lichid subhepatic. Restul examinării este limitat de gaze.",
          alte: [
            "Restul examinării este limitat de gaze. Puțin lichid subhepatic.",
            "Puțin lichid subhepatic. Gazele împiedică restul examinării."
          ] },
        { stadii: [1, 2], sansa: 0.5, concludent: true, text: "Gaz liber anterior de ficat și lichid liber în tot abdomenul.",
          alte: [
            "Lichid liber în tot abdomenul și gaz liber anterior de ficat.",
            "Gaz liber anterior de ficat. Lichid liber în tot abdomenul."
          ] },
        { stadii: [1, 2], sansa: 0.5, concludent: false, text: "Lichid liber în tot abdomenul, fără o cauză vizibilă.",
          alte: [
            "Lichid liber în tot abdomenul. Cauza nu se vizualizează.",
            "Lichid liber în tot abdomenul, între anse. Nu se vizualizează o cauză."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 0.73, concludent: true, text: "Pneumoperitoneu și lichid perihepatic.",
          alte: [
            "Lichid perihepatic și pneumoperitoneu.",
            "Pneumoperitoneu, mai ales anterior de ficat. Lichid perihepatic."
          ] },
        { stadii: [0], sansa: 0.22, concludent: true, text: "Câteva bule de gaz lângă duoden, perete duodenal îngroșat, puțin lichid subhepatic.",
          alte: [
            "Perete duodenal îngroșat, cu câteva bule de gaz lângă duoden. Puțin lichid subhepatic.",
            "Puțin lichid subhepatic. Perete duodenal îngroșat și câteva bule de gaz lângă duoden."
          ] },
        { stadii: [0], sansa: 0.05, concludent: false, faraGaz: true, text: "Perete duodenal îngroșat și puțin lichid în epigastru. Nu se vizualizează gaz liber.",
          alte: [
            "Nu se vizualizează gaz liber. Puțin lichid în epigastru și perete duodenal îngroșat.",
            "Perete duodenal îngroșat. În epigastru, puțin lichid. Nu se vizualizează gaz liber."
          ] },
        { stadii: [1, 2], sansa: 0.75, concludent: true, text: "Pneumoperitoneu important și lichid liber în tot abdomenul.",
          alte: [
            "Lichid liber în tot abdomenul și pneumoperitoneu important.",
            "Pneumoperitoneu important. Lichid liber în tot abdomenul, mai ales în dreapta."
          ] },
        { stadii: [1, 2], sansa: 0.25, concludent: true, text: "Lichid liber în tot abdomenul, bule fine de gaz sub diafragm.",
          alte: [
            "Bule fine de gaz sub diafragm și lichid liber în tot abdomenul.",
            "Lichid liber în tot abdomenul, între anse. Bule fine de gaz sub diafragm."
          ] }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.73, concludent: true, text: "Pneumoperitoneu și lichid perihepatic.",
          alte: [
            "Lichid perihepatic și pneumoperitoneu.",
            "Pneumoperitoneu, mai ales anterior de ficat. Lichid perihepatic."
          ] },
        { stadii: [0], sansa: 0.22, concludent: true, text: "Câteva bule de gaz lângă duoden, perete duodenal îngroșat, puțin lichid subhepatic.",
          alte: [
            "Perete duodenal îngroșat, cu câteva bule de gaz lângă duoden. Puțin lichid subhepatic.",
            "Puțin lichid subhepatic. Perete duodenal îngroșat și câteva bule de gaz lângă duoden."
          ] },
        { stadii: [0], sansa: 0.05, concludent: false, faraGaz: true, text: "Perete duodenal îngroșat și puțin lichid în epigastru. Nu se vizualizează gaz liber.",
          alte: [
            "Nu se vizualizează gaz liber. Puțin lichid în epigastru și perete duodenal îngroșat.",
            "Perete duodenal îngroșat. În epigastru, puțin lichid. Nu se vizualizează gaz liber."
          ] },
        { stadii: [1, 2], sansa: 0.75, concludent: true, text: "Pneumoperitoneu important și lichid liber în tot abdomenul.",
          alte: [
            "Lichid liber în tot abdomenul și pneumoperitoneu important.",
            "Pneumoperitoneu important. Lichid liber în tot abdomenul, mai ales în dreapta."
          ] },
        { stadii: [1, 2], sansa: 0.25, concludent: true, text: "Lichid liber în tot abdomenul, bule fine de gaz sub diafragm.",
          alte: [
            "Bule fine de gaz sub diafragm și lichid liber în tot abdomenul.",
            "Lichid liber în tot abdomenul, între anse. Bule fine de gaz sub diafragm."
          ] }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0], sansa: 0.6, concludent: true, text: "Gaz sub hemidiafragmul drept.",
          alte: [
            "Gaz sub hemidiafragmul drept, o lamă subțire.",
            "Gaz sub hemidiafragmul drept, deasupra ficatului."
          ] },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Nu se vizualizează gaz liber." },
        { stadii: [1, 2], sansa: 0.85, concludent: true, text: "Gaz sub hemidiafragmul drept.",
          alte: [
            "Gaz sub hemidiafragmul drept, o lamă subțire.",
            "Gaz sub hemidiafragmul drept, deasupra ficatului."
          ] },
        { stadii: [1, 2], sansa: 0.15, concludent: false, text: "Nu se vizualizează gaz liber. Anse destinse.",
          alte: [
            "Anse destinse. Nu se vizualizează gaz liber.",
            "Anse destinse, pline cu gaz. Nu se vizualizează gaz liber în afara lor."
          ] }
      ],
      abdomen: [
        { stadii: [0], sansa: 0.4, concludent: true, text: "Gaz liber sub diafragm.",
          alte: [
            "Gaz liber sub diafragm, în dreapta.",
            "Gaz liber sub diafragm, în cantitate mică."
          ] },
        { stadii: [0], sansa: 0.6, concludent: false, text: "Nu se vizualizează gaz liber." },
        { stadii: [1, 2], sansa: 0.65, concludent: true, text: "Gaz liber sub diafragm.",
          alte: [
            "Gaz liber sub diafragm, în dreapta.",
            "Gaz liber sub diafragm, în cantitate mică."
          ] },
        { stadii: [1, 2], sansa: 0.35, concludent: false, text: "Nu se vizualizează gaz liber. Anse destinse.",
          alte: [
            "Anse destinse. Nu se vizualizează gaz liber.",
            "Anse destinse, pline cu gaz. Nu se vizualizează gaz liber în afara lor."
          ] }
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
      "Accident cu trotineta acum 3 ore, lovitură în partea stângă. Durere și amețeală în ortostatism.",
    "Lovitură de ghidon în partea stângă, la o cădere de pe bicicletă, acum 2 ore. Durere sub rebordul costal stâng și în umărul stâng."
    ],
    stadii: [
      {
        semne: { TA: "115/70", AV: 100, temp: 36.6, SpO2: 97 },
        examen: "Echimoză pe flancul stâng, durere la palpare în hipocondrul stâng, care iradiază în umărul stâng. Fără apărare. Paloare.",
          examenAlte: [
            "Durere la palpare în hipocondrul stâng, care iradiază în umărul stâng. Echimoză pe flancul stâng. Paloare. Fără apărare.",
            "Paloare. Echimoză pe flancul stâng. Hipocondrul stâng este dureros la palpare, iar durerea iradiază în umărul stâng. Fără apărare."
          ],  // aprobat de autor
        sansaAgravare: 0.0875            // înlocuită de fiecare formă, mai jos
      },
      {
        semne: { TA: "90/55", AV: 130, temp: 36.1, SpO2: 95 },
        examen: "Abdomen destins și dureros difuz. Transpirații, anxietate, recolorare capilară lentă.",
          examenAlte: [
            "Transpirații, anxietate. Abdomen destins și dureros difuz, recolorare capilară lentă.",
            "Recolorare capilară lentă, transpirații și anxietate. Abdomenul este destins și dureros difuz."
          ],
        sansaAgravare: 0.147             // înlocuită de fiecare formă
      },
      {
        semne: { TA: "65/40", AV: 148, temp: 35.4, SpO2: 90 },
        examen: "Șoc: obnubilare, puls periferic abia perceptibil, abdomen în tensiune.",
          examenAlte: [
            "Abdomen în tensiune. Șoc: puls periferic abia perceptibil, obnubilare.",
            "Șoc: puls periferic abia perceptibil și obnubilare. Abdomen în tensiune."
          ],
        sansaAgravare: 0.218             // înlocuită de fiecare formă
      }
    ],
    prezentari: [
      {
        id: "intarziata",
        motiv: [
          "Durere la baza hemitoracelui stâng și în umărul stâng, accentuată în inspir profund. A alunecat pe gheață acum 5 zile.",
          "De câteva zile, durere la baza hemitoracelui stâng, accentuată în inspir profund, și în umărul stâng. A căzut pe scări acum 5 zile.",
          "Durere în umărul stâng și la baza hemitoracelui stâng, accentuată în inspir profund. Acum 5 zile a primit o lovitură la fotbal."
        ],
        stadii: [{ semne: { AV: 94 }, examen: "Durere la palparea arcurilor costale inferioare stângi și sub rebordul costal stâng. Murmur prezent bilateral. Abdomen suplu, fără echimoze.",
          examenAlte: [
            "Abdomen suplu, fără echimoze. Arcurile costale inferioare stângi și zona de sub rebordul costal stâng sunt dureroase la palpare. Murmur prezent bilateral.",
            "Murmur prezent bilateral. Durere la palparea arcurilor costale inferioare stângi și sub rebordul costal stâng. Abdomen suplu, fără echimoze."
          ] }],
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
        { stadii: [0], sansa: 0.8, concludent: true, text: "eFAST: splină neomogenă, cu contur neregulat. Lichid perisplenic și în pelvis. Fără pneumotorax. Fără lichid în pericard.",
          alte: [
            "eFAST: lichid perisplenic și în pelvis. Splină neomogenă, cu contur neregulat. Fără pneumotorax. Fără lichid în pericard.",
            "eFAST: splină neomogenă, al cărei contur este neregulat. Lichid în pelvis și perisplenic. Fără lichid în pericard. Fără pneumotorax."
          ] },
        { stadii: [0], sansa: 0.1, concludent: false, text: "eFAST: lamă fină de lichid perisplenic. Fără pneumotorax. Fără lichid în pericard.",
          alte: [
            "eFAST: perisplenic, o lamă fină de lichid. Fără pneumotorax. Fără lichid în pericard.",
            "eFAST: lamă fină de lichid perisplenic. Fără lichid în pericard. Fără pneumotorax."
          ] },
        { stadii: [0], sansa: 0.1, concludent: false, text: "eFAST: fără lichid liber evident, examinare limitată. Fără pneumotorax. Fără lichid în pericard.",
          alte: [
            "eFAST: examinare limitată, fără lichid liber evident. Fără pneumotorax. Fără lichid în pericard.",
            "eFAST: fără lichid liber evident, dar examinarea este limitată. Fără lichid în pericard. Fără pneumotorax."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "eFAST: lichid în toate cadranele. Fără pneumotorax. Fără lichid în pericard.",
          alte: [
            "eFAST: lichid în toate cadranele, mai mult în stânga. Fără pneumotorax. Fără lichid în pericard.",
            "eFAST: lichid în toate cadranele. Fără lichid în pericard. Fără pneumotorax."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "eFAST: lichid masiv în toate cadranele. Fără pneumotorax. Fără lichid în pericard.",
          alte: [
            "eFAST: lichid masiv în toate cadranele. Fără lichid în pericard. Fără pneumotorax.",
            "eFAST: lichid masiv în toate cadranele, până în pelvis. Fără pneumotorax. Fără lichid în pericard."
          ] }
      ],
      // CT neclar la 9%, aprobat de autor. Splina nu s-a putut evalua la 14 din 150 de politraumatizați (Karlo, Emerg Radiol 2011): 6% cu brațele ridicate, 14% cu ele pe lângă corp
      ct: [
        { stadii: [0], sansa: 0.09, concludent: false, text: "Lichid perisplenic. Splină greu de evaluat din cauza artefactelor de mișcare.",
          alte: [
            "Splină greu de evaluat din cauza artefactelor de mișcare. Lichid perisplenic.",
            "Lichid perisplenic. Din cauza artefactelor de mișcare, splina este greu de evaluat."
          ] },
        { stadii: [1], sansa: 0.4, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.09, concludent: false, text: "Lichid perisplenic. Splină greu de evaluat din cauza artefactelor de mișcare.",
          alte: [
            "Splină greu de evaluat din cauza artefactelor de mișcare. Lichid perisplenic.",
            "Lichid perisplenic. Din cauza artefactelor de mișcare, splina este greu de evaluat."
          ] },
        { stadii: [1], sansa: 0.4, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0, 1, 2], sansa: 0.6, concludent: false, text: "Fracturi ale arcurilor costale 9–10 stângi. Fără pneumotorax.",
          alte: [
            "Fără pneumotorax. Fracturi ale arcurilor costale 8–9 stângi.",
            "Fracturi ale arcurilor costale 10–11 stângi. Fără pneumotorax."
          ] },
        { stadii: [0, 1, 2], sansa: 0.4, concludent: false, text: "Fără fracturi costale vizibile, fără pneumotorax. Hemidiafragm stâng ușor ascensionat.",
          alte: [
            "Hemidiafragm stâng ușor ascensionat. Fără pneumotorax, fără fracturi costale vizibile.",
            "Fără fracturi costale vizibile. Hemidiafragm stâng ușor ascensionat. Fără pneumotorax."
          ] }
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
          { stadii: [0], sansa: 0.91, concludent: true, text: "Hematom subcapsular splenic mare, fără extravazare evidentă. Lichid perisplenic și în pelvis. Fără alte leziuni abdominale.",
            alte: [
              "Lichid perisplenic și în pelvis. Hematom subcapsular splenic mare, fără extravazare evidentă. Fără alte leziuni abdominale.",
              "Hematom subcapsular splenic mare. Fără extravazare evidentă. Fără alte leziuni abdominale. Lichid în pelvis și perisplenic."
            ] },  // ultima propoziție: aprobată de autor
          { stadii: [1], sansa: 0.6, concludent: true, text: "Hematom splenic rupt, lichid liber în cantitate mare. Fără extravazare arterială evidentă.",
            alte: [
              "Lichid liber în cantitate mare și hematom splenic rupt. Fără extravazare arterială evidentă.",
              "Hematom splenic rupt. Fără extravazare arterială evidentă. Lichid liber în cantitate mare."
            ] }  // textul: review 2, aprobat de autor
        ],
        ctNativ: [   // aprobat de autor
          { stadii: [0], sansa: 0.55, concludent: false, text: "Lichid cu densitate hematică, perisplenic și în pelvis, cu un cheag hiperdens lângă splină. Conturul splinei este șters. Fără gaz liber.",
            alte: [
              "Conturul splinei este șters. Lichid cu densitate hematică, perisplenic și în pelvis, cu un cheag hiperdens lângă splină. Fără gaz liber.",
              "Cheag hiperdens lângă splină, al cărei contur este șters. Lichid cu densitate hematică, perisplenic și în pelvis. Fără gaz liber."
            ] },
          { stadii: [0], sansa: 0.36, concludent: false, text: "Lichid cu densitate hematică, perisplenic și în pelvis. În splină nu se disting zone modificate. Fără gaz liber.",
            alte: [
              "În splină nu se disting zone modificate. Lichid cu densitate hematică, perisplenic și în pelvis. Fără gaz liber.",
              "Lichid cu densitate hematică, în pelvis și perisplenic. În splină nu se disting zone modificate. Fără gaz liber."
            ] },
          { stadii: [1], sansa: 0.6, concludent: true, text: "Lichid cu densitate hematică, în cantitate mare, în tot abdomenul, cu cheaguri perisplenice. Conturul splinei nu se distinge.",
            alte: [
              "Cheaguri perisplenice. Conturul splinei nu se distinge. Lichid cu densitate hematică, în cantitate mare, în tot abdomenul.",
              "Lichid cu densitate hematică în tot abdomenul, în cantitate mare. Conturul splinei nu se distinge. Cheaguri perisplenice."
            ] }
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
          { stadii: [0], sansa: 0.91, concludent: true, text: "Lacerație splenică profundă, cu extravazare de contrast. Lichid liber în cantitate medie.",
            alte: [
              "Lichid liber în cantitate medie. Lacerație splenică profundă, cu extravazare de contrast.",
              "Lacerație splenică profundă, cu extravazare activă de contrast. Lichid liber în cantitate medie."
            ] },
          { stadii: [1], sansa: 0.6, concludent: true, text: "Splină fragmentată, extravazare activă, lichid liber în cantitate mare.",
            alte: [
              "Extravazare activă, splină fragmentată. Lichid liber în cantitate mare.",
              "Splină fragmentată. Lichid liber în cantitate mare. Extravazare activă."
            ] }
        ],
        ctNativ: [   // aprobat de autor
          { stadii: [0], sansa: 0.55, concludent: false, text: "Lichid cu densitate hematică, perisplenic și în pelvis, cu un cheag hiperdens lângă splină. Conturul splinei este șters. Fără gaz liber.",
            alte: [
              "Conturul splinei este șters. Lichid cu densitate hematică, perisplenic și în pelvis, cu un cheag hiperdens lângă splină. Fără gaz liber.",
              "Cheag hiperdens lângă splină, al cărei contur este șters. Lichid cu densitate hematică, perisplenic și în pelvis. Fără gaz liber."
            ] },
          { stadii: [0], sansa: 0.36, concludent: false, text: "Lichid cu densitate hematică, perisplenic și în pelvis. În splină nu se disting zone modificate. Fără gaz liber.",
            alte: [
              "În splină nu se disting zone modificate. Lichid cu densitate hematică, perisplenic și în pelvis. Fără gaz liber.",
              "Lichid cu densitate hematică, în pelvis și perisplenic. În splină nu se disting zone modificate. Fără gaz liber."
            ] },
          { stadii: [1], sansa: 0.6, concludent: true, text: "Lichid cu densitate hematică, în cantitate mare, în tot abdomenul, cu cheaguri perisplenice. Conturul splinei nu se distinge.",
            alte: [
              "Cheaguri perisplenice. Conturul splinei nu se distinge. Lichid cu densitate hematică, în cantitate mare, în tot abdomenul.",
              "Lichid cu densitate hematică în tot abdomenul, în cantitate mare. Conturul splinei nu se distinge. Cheaguri perisplenice."
            ] }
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
          { stadii: [0], sansa: 0.91, concludent: true, text: "Hematom subcapsular splenic, fără extravazare evidentă. Ansă subțire cu perete îngroșat, lichid între anse și bule fine de gaz lângă ea.",
            alte: [
              "Ansă subțire cu perete îngroșat, lichid între anse și bule fine de gaz lângă ea. Hematom subcapsular splenic, fără extravazare evidentă.",
              "Hematom subcapsular splenic. Fără extravazare evidentă. Bule fine de gaz lângă o ansă subțire cu perete îngroșat. Lichid între anse."
            ] },
          { stadii: [1], sansa: 0.6, concludent: true, text: "Hematom splenic, fără extravazare evidentă. Ansă subțire cu perete întrerupt, gaz liber și lichid liber în cantitate mare.",
            alte: [
              "Ansă subțire cu perete întrerupt, gaz liber și lichid liber în cantitate mare. Hematom splenic, fără extravazare evidentă.",
              "Hematom splenic. Fără extravazare evidentă. Gaz liber lângă o ansă subțire cu perete întrerupt. Lichid liber în cantitate mare."
            ] }
        ],
        ctNativ: [   // aprobat de autor
          { stadii: [0], sansa: 0.6, concludent: true, text: "Lichid perisplenic cu densitate hematică. Ansă subțire cu perete îngroșat, lichid între anse și bule fine de gaz extraluminal.",
            alte: [
              "Ansă subțire cu perete îngroșat, lichid între anse și bule fine de gaz extraluminal. Lichid perisplenic cu densitate hematică.",
              "Lichid perisplenic cu densitate hematică. Lichid între anse. Una dintre ansele subțiri are perete îngroșat și bule fine de gaz extraluminal."
            ] },
          { stadii: [0], sansa: 0.31, concludent: false, text: "Lichid perisplenic cu densitate hematică și puțin lichid între anse. Câteva bule de gaz lângă o ansă subțire, fără a se putea preciza dacă sunt extraluminale.",
            alte: [
              "Câteva bule de gaz lângă o ansă subțire, fără a se putea preciza dacă sunt extraluminale. Lichid perisplenic cu densitate hematică și puțin lichid între anse.",
              "Lichid perisplenic cu densitate hematică, puțin lichid între anse. Câteva bule de gaz lângă o ansă subțire: nu se poate preciza dacă sunt extraluminale."
            ] },
          { stadii: [1], sansa: 0.6, concludent: true, text: "Gaz liber și lichid cu densitate hematică, în cantitate mare, cu cheaguri perisplenice. Ansă subțire cu perete îngroșat.",
            alte: [
              "Ansă subțire cu perete îngroșat. Gaz liber și lichid cu densitate hematică, în cantitate mare, cu cheaguri perisplenice.",
              "Lichid cu densitate hematică, în cantitate mare, și gaz liber. Cheaguri perisplenice. Ansă subțire cu perete îngroșat."
            ] }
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
      "Durere în hipocondrul drept și epigastru de 20 de ore, după o masă bogată în grăsimi. Greață.",
      "Durere epigastrică de o zi, cu iradiere dorsală și în umărul drept. Două vărsături.",
    "Durere sub rebordul costal drept de 24 de ore, progresiv mai intensă, după o masă bogată în grăsimi. Greață și o vărsătură."
    ],
    stadii: [
      {
        semne: { TA: "135/80", AV: 94, temp: 38.0, SpO2: 97 },
        examen: "Durere și apărare în hipocondrul drept, accentuate în inspir profund. Restul abdomenului este suplu.",
          examenAlte: [
            "În hipocondrul drept, durere și apărare, care se accentuează în inspir profund. În rest, abdomenul este suplu.",
            "Durere în hipocondrul drept, cu apărare, ambele accentuate în inspir profund. Restul abdomenului este suplu."
          ],
        sansaAgravare: 0.013             // 10% în 4 ore
      },
      {
        semne: { TA: "115/65", AV: 112, temp: 38.9, SpO2: 95 },
        examen: "Împăstare dureroasă în hipocondrul drept, frisoane, stare generală alterată.",
          examenAlte: [
            "Frisoane, stare generală alterată. Împăstare dureroasă în hipocondrul drept.",
            "În hipocondrul drept, o împăstare dureroasă. Stare generală alterată, frisoane."
          ],
        sansaAgravare: 0.020
      },
      {
        semne: { TA: "85/50", AV: 130, temp: 39.5, SpO2: 92 },
        examen: "Contractură în hemiabdomenul drept, extremități reci, confuzie.",
          examenAlte: [
            "Extremități reci, confuzie. Contractură în hemiabdomenul drept.",
            "Contractură în tot hemiabdomenul drept. Confuzie, extremități reci."
          ],
        sansaAgravare: 0.033
      }
    ],
    prezentari: [
      {
        id: "semne-putine",
        motiv: [
          "Disconfort epigastric, greață și inapetență de o zi.",
          "De ieri, greață, disconfort epigastric și inapetență.",
          "Inapetență de o zi, cu greață și un disconfort epigastric surd."
        ],
        stadii: [{ semne: { temp: 37.3 }, examen: "Epigastru și hipocondru drept discret sensibile, fără apărare.",
          examenAlte: [
            "Sensibilitate discretă în epigastru și în hipocondrul drept, fără apărare.",
            "Fără apărare. Hipocondru drept și epigastru discret sensibile."
          ] }],
        nota: "Semnele locale pot fi minime, fără febră. Colecistita se vede la ecografie, iar analizele de sânge arată inflamația."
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
        { stadii: [0], sansa: 0.60, concludent: true, text: "Colecist destins, cu perete de 6 mm și calcul inclavat infundibular. Cale biliară principală de 5 mm.",
          alte: [
            "Calcul inclavat infundibular. Colecist destins, cu perete de 7 mm. Cale biliară principală de 4 mm.",
            "Colecist destins, cu perete de 5 mm. Un calcul inclavat infundibular. Cale biliară principală de 5 mm."
          ] },
        { stadii: [0], sansa: 0.25, concludent: true, text: "Colecist cu calculi multipli, perete de 5 mm, dureros la compresia cu transductorul.",
          alte: [
            "Colecist cu calculi multipli, dureros la compresia cu transductorul, cu perete de 6 mm.",
            "Colecist dureros la compresia cu transductorul, cu calculi multipli și perete de 5 mm."
          ] },
        { stadii: [0], sansa: 0.15, concludent: false, text: "Calculi veziculari, perete la limita normalului. Examinare îngreunată de gaze.",
          alte: [
            "Examinare îngreunată de gaze. Calculi veziculari, perete la limita normalului.",
            "Calculi veziculari. Peretele este la limita normalului. Gazele îngreunează examinarea."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecist cu perete neregulat, întrerupt pe alocuri, și lichid pericolecistic.",
          alte: [
            "Lichid pericolecistic. Colecist cu perete neregulat, întrerupt pe alocuri.",
            "Colecist cu perete neregulat. Pe alocuri, peretele este întrerupt, iar în jur este lichid pericolecistic."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Colecist greu de delimitat, colecție subhepatică și lichid liber în flancul drept.",
          alte: [
            "Colecție subhepatică și lichid liber în flancul drept. Colecist greu de delimitat.",
            "Colecist greu de delimitat. Lichid liber în flancul drept și o colecție subhepatică."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 0.7, concludent: true, text: "Colecist destins, cu perete îngroșat și grăsime infiltrată în jur. Cale biliară principală de calibru normal.",
          alte: [
            "Grăsime infiltrată în jurul colecistului. Colecist destins, cu perete îngroșat. Cale biliară principală de calibru normal.",
            "Colecist destins, cu perete îngroșat. Cale biliară principală de calibru normal. Grăsimea din jurul colecistului este infiltrată."
          ] },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Colecist destins, fără alte modificări clare. Nu se vizualizează calculi.",
          alte: [
            "Nu se vizualizează calculi. Colecist destins, fără alte modificări clare.",
            "Colecist destins. Fără alte modificări clare, fără calculi vizibili."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecist cu perete întrerupt pe alocuri, fără captare, și lichid în jur.",
          alte: [
            "Lichid în jurul colecistului. Colecist cu perete întrerupt pe alocuri, fără captare.",
            "Colecist cu perete întrerupt pe alocuri, în zone fără captare. În jur, lichid."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Colecist greu de delimitat, colecție subhepatică și lichid liber în flancul drept.",
          alte: [
            "Colecție subhepatică și lichid liber în flancul drept. Colecist greu de delimitat.",
            "Colecist greu de delimitat. Lichid liber în flancul drept și o colecție subhepatică."
          ] }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.6, concludent: true, text: "Colecist destins, cu perete îngroșat și grăsime infiltrată în jur. Cale biliară principală de calibru normal.",
          alte: [
            "Grăsime infiltrată în jurul colecistului. Colecist destins, cu perete îngroșat. Cale biliară principală de calibru normal.",
            "Colecist destins, cu perete îngroșat. Cale biliară principală de calibru normal. Grăsimea din jurul colecistului este infiltrată."
          ] },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Colecist destins, fără alte modificări clare. Nu se vizualizează calculi.",
          alte: [
            "Nu se vizualizează calculi. Colecist destins, fără alte modificări clare.",
            "Colecist destins. Fără alte modificări clare, fără calculi vizibili."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecist destins, cu conținut dens și perete îngroșat, neregulat. Lichid și grăsime infiltrată în jur.",
          alte: [
            "Lichid și grăsime infiltrată în jurul colecistului. Colecist destins, cu conținut dens și perete îngroșat, neregulat.",
            "Colecist destins. Conținutul este dens, iar peretele îngroșat și neregulat. În jur, lichid și grăsime infiltrată."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Colecist greu de delimitat, colecție subhepatică și lichid liber în flancul drept.",
          alte: [
            "Colecție subhepatică și lichid liber în flancul drept. Colecist greu de delimitat.",
            "Colecist greu de delimitat. Lichid liber în flancul drept și o colecție subhepatică."
          ] }
      ]
    },
    radiografii: {
      abdomen: [                         // review, aprobat de autor
        { stadii: [2], sansa: 1, concludent: false, text: "Anse destinse, câteva niveluri hidroaerice. Fără gaz liber.",
          alte: [
            "Câteva niveluri hidroaerice, anse destinse. Fără gaz liber.",
            "Anse destinse, mai ales în dreapta, cu câteva niveluri hidroaerice. Fără gaz liber."
          ] }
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
      "Dureri abdominale colicative și vărsături de 8 ore, cu oprirea tranzitului pentru gaze.",
      "Durere inghinală apărută la efort, acum 7 ore, urmată de vărsături și balonare.",
    "Tumefacție în regiunea inghinală, fermă și dureroasă de 6 ore, după ce a ridicat o greutate. Vărsături și dureri abdominale colicative."
    ],
    stadii: [
      {
        semne: { TA: "140/80", AV: 98, temp: 37.2, SpO2: 97 },
        examen: "Abdomen moderat destins. Formațiune inghinală dreaptă fermă, dureroasă, care nu se reduce.",
          examenAlte: [
            "Formațiune inghinală dreaptă, fermă și dureroasă, care nu se reduce. Abdomen moderat destins.",
            "Abdomen moderat destins. În dreapta, o formațiune inghinală fermă, dureroasă, care nu se reduce."
          ],
        sansaAgravare: 0.05              // review 2, aprobat de autor, 34% în 4 ore
      },
      {
        semne: { TA: "110/65", AV: 116, temp: 38.2, SpO2: 95 },
        examen: "Abdomen destins. Formațiune inghinală foarte dureroasă, cu tegument eritematos și edem.",
          examenAlte: [
            "Formațiune inghinală foarte dureroasă, cu edem și tegument eritematos. Abdomen destins.",
            "Abdomen destins. Tegumentul de deasupra formațiunii inghinale este eritematos, cu edem, iar formațiunea este foarte dureroasă."
          ],
        sansaAgravare: 0.06              // review 2, aprobat de autor, 39% în 4 ore
      },
      {
        semne: { TA: "85/50", AV: 132, temp: 39.0, SpO2: 92 },
        examen: "Contractură abdominală, tegument inghinal violaceu, extremități reci.",
          examenAlte: [
            "Extremități reci. Tegument inghinal violaceu, contractură abdominală.",
            "Contractură abdominală, extremități reci. Tegumentul din regiunea inghinală este violaceu."
          ],
        sansaAgravare: 0.14
      }
    ],
    prezentari: [
      {
        id: "nevazuta", evidentClinic: false,
        motiv: [
          "Dureri abdominale colicative, balonare și vărsături de 10 ore. Apendicectomie în tinerețe.",
          "De 10 ore, dureri abdominale colicative, vărsături și balonare. Apendicectomie în tinerețe.",
          "Balonare, dureri abdominale colicative și vărsături de 10 ore. Apendicectomie în copilărie."
        ],
        stadii: [{ examen: "Abdomen moderat destins, cicatrice veche în fosa iliacă dreaptă. Regiunile inghinale sunt greu de examinat din cauza obezității.",
          examenAlte: [
            "Cicatrice veche în fosa iliacă dreaptă. Abdomen moderat destins. Din cauza obezității, regiunile inghinale sunt greu de examinat.",
            "Abdomen moderat destins. Regiunile inghinale sunt greu de examinat din cauza obezității. În fosa iliacă dreaptă, o cicatrice veche."
          ] }],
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
        { stadii: [0], sansa: 0.70, concludent: true, text: "Ansă intestinală în sacul herniar, fără peristaltică, cu lichid în sac. Anse destinse în abdomen.",
          alte: [
            "Anse destinse în abdomen. Ansă intestinală în sacul herniar, fără peristaltică, cu lichid în sac.",
            "Lichid în sacul herniar și o ansă intestinală fără peristaltică. Anse destinse în abdomen."
          ] },
        { stadii: [0], sansa: 0.30, concludent: false, text: "Conținut herniar greu de precizat. Câteva anse destinse în abdomen.",
          alte: [
            "Câteva anse destinse în abdomen. Conținut herniar greu de precizat.",
            "Conținut herniar greu de precizat. În abdomen, câteva anse destinse."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă cu perete îngroșat și fără flux Doppler în sacul herniar. Anse mult destinse.",
          alte: [
            "Anse mult destinse. În sacul herniar, o ansă cu perete îngroșat și fără flux Doppler.",
            "Ansă fără flux Doppler în sacul herniar, cu perete îngroșat. Anse mult destinse."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul herniar, lichid liber în abdomen.",
          alte: [
            "Lichid liber în abdomen. Gaz și lichid în sacul herniar.",
            "Gaz și lichid în sacul herniar. În abdomen, lichid liber."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Ansă intestinală în sacul herniar, cu anse destinse în amonte și colabate în aval.",
          alte: [
            "Ansă intestinală în sacul herniar. Anse destinse în amonte și colabate în aval.",
            "Ansă intestinală în sacul herniar. În amonte ansele sunt destinse, iar în aval sunt colabate."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă fără captare de contrast în sacul herniar, lichid în sac. Anse mult destinse.",
          alte: [
            "Lichid în sacul herniar și o ansă fără captare de contrast. Anse mult destinse.",
            "Anse mult destinse. Ansă fără captare de contrast în sacul herniar, în care este și lichid."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul herniar, lichid liber în abdomen.",
          alte: [
            "Lichid liber în abdomen. Gaz și lichid în sacul herniar.",
            "Gaz și lichid în sacul herniar. În abdomen, lichid liber."
          ] }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 1, concludent: true, text: "Ansă intestinală în sacul herniar, cu anse destinse în amonte și colabate în aval. Fără gaz liber.",
          alte: [
            "Ansă intestinală în sacul herniar. Anse destinse în amonte și colabate în aval. Fără gaz liber.",
            "Ansă intestinală în sacul herniar. În amonte ansele sunt destinse, iar în aval sunt colabate. Fără gaz liber."
          ] },
        { stadii: [1], sansa: 0.55, concludent: true, text: "Ansă cu perete îngroșat și spontan dens în sacul herniar, lichid în sac, grăsimea din jur infiltrată. Anse mult destinse în amonte.",
          alte: [
            "Lichid în sacul herniar și o ansă cu perete îngroșat și spontan dens. Grăsimea din jur este infiltrată. Anse mult destinse în amonte.",
            "Ansă cu perete îngroșat și spontan dens în sacul herniar, lichid în sac. Anse mult destinse în amonte. Grăsime infiltrată în jurul sacului."
          ] },
        { stadii: [1], sansa: 0.45, concludent: true, text: "Ansă cu perete îngroșat în sacul herniar, lichid în sac, grăsimea din jur infiltrată. Anse mult destinse în amonte.",
          alte: [
            "Lichid în sacul herniar și o ansă cu perete îngroșat. Grăsimea din jur este infiltrată. Anse mult destinse în amonte.",
            "Ansă cu perete îngroșat în sacul herniar, lichid în sac. Anse mult destinse în amonte. Grăsime infiltrată în jurul sacului."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul herniar, lichid liber în abdomen.",
          alte: [
            "Lichid liber în abdomen. Gaz și lichid în sacul herniar.",
            "Gaz și lichid în sacul herniar. În abdomen, lichid liber."
          ] }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0], sansa: 0.7, concludent: false, text: "Niveluri hidroaerice multiple pe anse subțiri, fără gaz în colon.",
          alte: [
            "Anse subțiri cu niveluri hidroaerice multiple. Fără gaz în colon.",
            "Multe niveluri hidroaerice, în trepte, pe anse subțiri, fără gaz în colon."
          ] },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Câteva niveluri hidroaerice, gaz prezent în colon.",
          alte: [
            "Gaz prezent în colon și câteva niveluri hidroaerice.",
            "Două-trei niveluri hidroaerice. În colon este gaz."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "Anse subțiri mult destinse, cu niveluri hidroaerice multiple. Fără gaz liber.",
          alte: [
            "Niveluri hidroaerice multiple, pe anse subțiri mult destinse. Fără gaz liber.",
            "Anse subțiri mult destinse, în centrul abdomenului, cu niveluri hidroaerice. Fără gaz liber."
          ] }
      ]
    },
    diagnostic: "Hernie inghinală strangulată",
    sonde: {                             // aprobat de autor: intestinul prins în hernie dă aceeași stază ca o ocluzie
      nazogastrica: { rezultat: [
        "Se evacuează 400 ml de lichid bilios.",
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
    lectie: "Cauza unei ocluzii se caută și în regiunea inghinală. Caut-o și sub ea: la femei, hernia femurală e mică, ușor de ratat și se strangulează des. Nu reduce manual o hernie cu semne de strangulare. Operată devreme, hernia poate fi rezolvată de echipa parțială; după peritonită, cere laparotomie și echipa completă." // review 2, aprobat de autor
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
      "Durere perianală de 3 zile, tot mai intensă. Nu poate sta în poziție șezândă.",
      "Durere pulsatilă perianală și febră de 2 zile.",
    "De 4 zile, tumefacție dureroasă perianală, care a crescut de la o zi la alta. De ieri, febră."
    ],
    stadii: [
      {
        semne: { TA: "130/80", AV: 90, temp: 38.0, SpO2: 98 },
        examen: "Tumefacție perianală de 4 cm, eritematoasă, caldă, fluctuentă.",
          examenAlte: [
            "Tumefacție perianală eritematoasă, caldă și fluctuentă, de 5 cm.",
            "Perianal, o tumefacție de 3 cm, caldă, eritematoasă, fluctuentă."
          ],
        sansaAgravare: 0.0064            // 5% în 4 ore
      },
      {
        semne: { TA: "115/65", AV: 112, temp: 39.0, SpO2: 96 },
        examen: "Tumefacția s-a extins spre fesă. Edem și eritem întinse, frisoane.",
          examenAlte: [
            "Edem și eritem întinse, până spre fesă, unde s-a extins tumefacția. Frisoane.",
            "Frisoane. Tumefacția s-a extins spre fesă, cu edem și eritem pe o zonă întinsă."
          ],
        sansaAgravare: 0.013
      },
      {
        semne: { TA: "85/45", AV: 134, temp: 39.6, SpO2: 92 },
        examen: "Crepitații și zone violacee pe perineu și fesă. Confuzie.",
          examenAlte: [
            "Confuzie. Pe perineu și pe fesă, zone violacee și crepitații.",
            "Zone violacee și crepitații pe perineu și fesă. Confuzie."
          ],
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
        { stadii: [0], sansa: 0.90, concludent: true, text: "Colecție de 4 cm, superficială, cu conținut neomogen.",
          alte: [
            "Colecție superficială, cu conținut neomogen, de 5 cm.",
            "Colecție de 3 cm, superficială, cu conținut neomogen, mai dens în porțiunea declivă."
          ] },
        { stadii: [0], sansa: 0.10, concludent: false, text: "Edem al țesutului subcutanat. Colecția nu se delimitează clar.",
          alte: [
            "Colecția nu se delimitează clar. Edem al țesutului subcutanat.",
            "Edem al țesutului subcutanat, în care colecția nu se delimitează clar."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecție de 7 cm, cu prelungire în fosa ischiorectală.",
          alte: [
            "Colecție de 8 cm, care se prelungește în fosa ischiorectală.",
            "Colecție de 6 cm. O prelungire a ei ajunge în fosa ischiorectală."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz în țesuturile moi, extins la perineu și fesă.",
          alte: [
            "Gaz în țesuturile moi de la perineu și fesă.",
            "Gaz în țesuturile moi, de la perineu până la fesă."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 0.8, concludent: true, text: "Colecție perianală superficială de 4 cm, cu captare în perete.",
          alte: [
            "Colecție perianală superficială de 5 cm, al cărei perete captează contrastul.",
            "Colecție perianală de 3 cm, superficială, cu captare în perete."
          ] },
        { stadii: [0], sansa: 0.2, concludent: false, text: "Grăsime perianală infiltrată. Colecția nu se delimitează clar.",
          alte: [
            "Colecția nu se delimitează clar. Grăsime perianală infiltrată.",
            "Grăsime perianală infiltrată, în care colecția nu se delimitează clar."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecție de 7 cm, extinsă în fosa ischiorectală.",
          alte: [
            "Colecție de 8 cm, întinsă până în fosa ischiorectală.",
            "Colecție de 6 cm, care ajunge în fosa ischiorectală."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz în țesuturile moi, extins la perineu și fesă.",
          alte: [
            "Gaz în țesuturile moi de la perineu și fesă.",
            "Gaz în țesuturile moi, de la perineu până la fesă."
          ] }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.5, concludent: true, text: "Zonă de densitate lichidiană de 4 cm, superficială, perianal, cu grăsime infiltrată în jur.",
          alte: [
            "Perianal, superficial, o zonă de densitate lichidiană de 5 cm. Grăsime infiltrată în jur.",
            "Zonă de densitate lichidiană de 3 cm, perianal, superficială. Grăsimea din jur este infiltrată."
          ] },
        { stadii: [0], sansa: 0.5, concludent: false, text: "Țesuturi perianale îngroșate, cu grăsime infiltrată. Nu se poate deosebi edemul de o colecție.",
          alte: [
            "Nu se poate deosebi edemul de o colecție. Țesuturi perianale îngroșate, cu grăsime infiltrată.",
            "Țesuturi perianale îngroșate și grăsime infiltrată. Nu se poate deosebi edemul de o colecție."
          ] },
        { stadii: [1], sansa: 0.8, concludent: true, text: "Zonă de densitate lichidiană de 7 cm, perianal, cu prelungire în fosa ischiorectală. Grăsime infiltrată până spre fesă.",
          alte: [
            "Zonă de densitate lichidiană de 8 cm, perianal, care se prelungește în fosa ischiorectală. Spre fesă, grăsimea este infiltrată.",
            "Perianal, o zonă de densitate lichidiană de 6 cm, cu prelungire în fosa ischiorectală. Grăsime infiltrată până spre fesă."
          ] },
        { stadii: [1], sansa: 0.2, concludent: false, text: "Țesuturi îngroșate și grăsime infiltrată perianal, în fosa ischiorectală și spre fesă. Nu se delimitează clar o colecție.",
          alte: [
            "Nu se delimitează clar o colecție. Țesuturi îngroșate și grăsime infiltrată perianal, în fosa ischiorectală și spre fesă.",
            "Perianal, în fosa ischiorectală și spre fesă, țesuturi îngroșate și grăsime infiltrată. Nu se delimitează clar o colecție."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz în țesuturile moi, extins la perineu și fesă, cu fascii îngroșate și grăsime infiltrată în jur.",
          alte: [
            "Fascii îngroșate și grăsime infiltrată. Gaz în țesuturile moi, extins la perineu și fesă.",
            "Gaz în țesuturile moi de la perineu și fesă. În jur, fascii îngroșate și grăsime infiltrată."
          ] }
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
    formaDinAnalize: true,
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
      "Durere epigastrică intensă de 6 ore, cu iradiere dorsală. A luat antiinflamatoare, fără efect.",
    "De 7 ore, durere epigastrică foarte intensă, în bară, instalată după o masă copioasă. Greață și vărsături care nu ameliorează durerea."
    ],
    stadii: [
      {
        semne: { TA: "125/75", AV: 108, temp: 37.6, SpO2: 95 },
        examen: "Durere și apărare în epigastru. Abdomen moderat destins, zgomote intestinale rare.",
          examenAlte: [
            "Abdomen moderat destins, cu zgomote intestinale rare. Durere și apărare în epigastru.",
            "Epigastrul este dureros, cu apărare. Zgomote intestinale rare, abdomen moderat destins."
          ],
        sansaAgravare: 0.028             // 20% în 4 ore
      },
      {
        semne: { TA: "100/60", AV: 124, temp: 38.4, SpO2: 92 },
        examen: "Abdomen destins și dureros difuz, fără zgomote intestinale. Tahipnee, mucoase uscate.",
          examenAlte: [
            "Tahipnee, mucoase uscate. Abdomen destins și dureros difuz, fără zgomote intestinale.",
            "Abdomen destins, fără zgomote intestinale, dureros difuz. Mucoase uscate, tahipnee."
          ],
        sansaAgravare: 0.035
      },
      {
        semne: { TA: "80/45", AV: 140, temp: 38.9, SpO2: 87 },
        examen: "Abdomen foarte destins, dispnee severă, oligurie.",
          examenAlte: [
            "Dispnee severă, oligurie. Abdomen foarte destins.",
            "Abdomen foarte destins. Oligurie și dispnee severă."
          ],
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
        { stadii: [0], sansa: 0.35, concludent: true, text: "Pancreas mărit, cu contur șters și lichid peripancreatic. Calculi veziculari.",
          alte: [
            "Calculi veziculari. Lichid peripancreatic și pancreas mărit, cu contur șters.",
            "Pancreas mărit, al cărui contur este șters. Lichid peripancreatic. Calculi veziculari."
          ] },
        { stadii: [0], sansa: 0.65, concludent: false, text: "Pancreasul nu se vizualizează din cauza gazelor. Puțin lichid în epigastru. Calculi veziculari.",
          alte: [
            "Calculi veziculari. Puțin lichid în epigastru. Pancreasul nu se vizualizează din cauza gazelor.",
            "Din cauza gazelor, pancreasul nu se vizualizează. Puțin lichid în epigastru. Calculi veziculari."
          ] },
        { stadii: [1, 2], sansa: 0.5, concludent: true, text: "Pancreas mărit și neomogen, lichid peripancreatic în cantitate mare.",
          alte: [
            "Lichid peripancreatic în cantitate mare. Pancreas mărit și neomogen.",
            "Pancreas mărit, neomogen, cu mult lichid peripancreatic."
          ] },
        { stadii: [1, 2], sansa: 0.5, concludent: false, text: "Lichid în etajul abdominal superior. Pancreasul nu se vizualizează din cauza gazelor.",
          alte: [
            "Pancreasul nu se vizualizează din cauza gazelor. Lichid în etajul abdominal superior.",
            "În etajul abdominal superior este lichid. Din cauza gazelor, pancreasul nu se vizualizează."
          ] }
      ],
      ct: [
        { stadii: [1], sansa: 1, concludent: true, text: "Colecții lichidiene peripancreatice. Fără gaz liber.",
          alte: [
            "Fără gaz liber. Colecții lichidiene peripancreatice.",
            "Colecții lichidiene peripancreatice, mai mult în stânga. Fără gaz liber."
          ] }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [1], sansa: 1, concludent: true, text: "Pancreas mărit, cu contur șters. Colecții lichidiene peripancreatice. Fără gaz liber.",
          alte: [
            "Colecții lichidiene peripancreatice. Pancreas mărit, cu contur șters. Fără gaz liber.",
            "Pancreas mărit, al cărui contur este șters, cu colecții lichidiene peripancreatice. Fără gaz liber."
          ] }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0], sansa: 0.4, concludent: false, text: "Puțin lichid pleural în stânga. Fără gaz sub diafragm.",
          alte: [
            "Fără gaz sub diafragm. Puțin lichid pleural în stânga.",
            "Puțin lichid pleural în stânga, fără gaz sub diafragm."
          ] },
        { stadii: [0], sansa: 0.6, concludent: false, text: "Fără pneumotorax, fără lichid pleural, fără gaz sub diafragm.",
          alte: [
            "Fără gaz sub diafragm, fără lichid pleural, fără pneumotorax.",
            "Fără lichid pleural, fără pneumotorax. Fără gaz sub diafragm."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "Lichid pleural în stânga, baze pulmonare cu transparență redusă. Fără gaz sub diafragm.",
          alte: [
            "Baze pulmonare cu transparență redusă, lichid pleural în stânga. Fără gaz sub diafragm.",
            "Lichid pleural în stânga. Bazele pulmonare au transparență redusă. Fără gaz sub diafragm."
          ] }
      ],
      abdomen: [
        { stadii: [0, 1, 2], sansa: 0.25, concludent: false, text: "Ansă destinsă izolată în etajul superior. Fără gaz liber.",
          alte: [
            "Fără gaz liber. În etajul superior, o ansă destinsă izolată.",
            "Ansă destinsă izolată, în etajul superior, în stânga. Fără gaz liber."
          ] },  // review, aprobat de autor
        { stadii: [0, 1, 2], sansa: 0.75, concludent: false, text: "Câteva anse ușor destinse. Fără gaz liber.",
          alte: [
            "Fără gaz liber. Câteva anse ușor destinse.",
            "Câteva anse ușor destinse, în centrul abdomenului. Fără gaz liber."
          ] }
      ]
    },
    sonde: {                             // staza mai mare: decizia autorului; cantitățile, aprobate de autor
      nazogastrica: { rezultat: [
        "Se evacuează 600 ml de lichid gastric bilios. Balonarea se ameliorează.",
        "Se evacuează 900 ml de lichid gastric bilios.",
        "Se evacuează 1.200 ml de lichid gastric bilios."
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
      nume: "Laparotomie exploratorie, fără gest chirurgical necesar",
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
          { stadii: [0], sansa: 0.55, concludent: true, text: "Pancreas mărit difuz, cu infiltrarea grăsimii din jur și lichid peripancreatic. Fără gaz liber.",
            alte: [
              "Lichid peripancreatic și grăsime infiltrată în jurul pancreasului. Pancreas mărit difuz. Fără gaz liber.",
              "Pancreas mărit difuz. Grăsimea din jur este infiltrată și există lichid peripancreatic. Fără gaz liber."
            ] },
          { stadii: [0], sansa: 0.20, concludent: true, text: "Edem al capului pancreatic și al duodenului, calculi veziculari. Fără gaz liber.",
            alte: [
              "Calculi veziculari. Edem al duodenului și al capului pancreatic. Fără gaz liber.",
              "Edem al capului pancreatic, care cuprinde și duodenul. Calculi veziculari. Fără gaz liber."
            ] },
          { stadii: [0], sansa: 0.25, concludent: false, text: "Puțin lichid în epigastru, în jurul duodenului. Nu se vizualizează gaz liber.",
            alte: [
              "Nu se vizualizează gaz liber. Puțin lichid în epigastru, în jurul duodenului.",
              "În jurul duodenului, în epigastru, puțin lichid. Nu se vizualizează gaz liber."
            ] },
          { stadii: [2], sansa: 1, concludent: true, text: "Colecții lichidiene peripancreatice. Fără gaz liber.",
            alte: [
              "Fără gaz liber. Colecții lichidiene peripancreatice.",
              "Colecții lichidiene peripancreatice, mai mult în stânga. Fără gaz liber."
            ] }
        ],
        ctNativ: [   // aprobat de autor
          { stadii: [0], sansa: 0.55, concludent: true, text: "Pancreas mărit difuz, cu contur șters, infiltrarea grăsimii din jur și lichid peripancreatic. Fără gaz liber.",
            alte: [
              "Lichid peripancreatic și grăsime infiltrată în jurul pancreasului. Pancreas mărit difuz, cu contur șters. Fără gaz liber.",
              "Pancreas mărit difuz, al cărui contur este șters. Grăsimea din jur este infiltrată și există lichid peripancreatic. Fără gaz liber."
            ] },
          { stadii: [0], sansa: 0.2, concludent: true, text: "Cap pancreatic mărit, cu grăsime infiltrată în jurul lui și al duodenului. Calculi veziculari. Fără gaz liber.",
            alte: [
              "Calculi veziculari. Cap pancreatic mărit, cu grăsime infiltrată în jurul lui și al duodenului. Fără gaz liber.",
              "Cap pancreatic mărit. Grăsimea din jurul lui și al duodenului este infiltrată. Calculi veziculari. Fără gaz liber."
            ] },
          { stadii: [0], sansa: 0.25, concludent: false, text: "Puțin lichid în epigastru, în jurul duodenului. Nu se vizualizează gaz liber.",
            alte: [
              "Nu se vizualizează gaz liber. Puțin lichid în epigastru, în jurul duodenului.",
              "În jurul duodenului, în epigastru, puțin lichid. Nu se vizualizează gaz liber."
            ] },
          { stadii: [2], sansa: 1, concludent: true, text: "Pancreas mărit, cu contur șters. Colecții lichidiene peripancreatice. Fără gaz liber.",
            alte: [
              "Colecții lichidiene peripancreatice. Pancreas mărit, cu contur șters. Fără gaz liber.",
              "Pancreas mărit, al cărui contur este șters, cu colecții lichidiene peripancreatice. Fără gaz liber."
            ] }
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
          { semne: { TA: "115/70", AV: 113, temp: 38.1, SpO2: 93 }, examen: "Durere și apărare în tot etajul abdominal superior. Abdomen destins, fără zgomote intestinale. Tahipnee.",
            examenAlte: [
              "Abdomen destins, fără zgomote intestinale. Durere și apărare în tot etajul abdominal superior. Tahipnee.",
              "Tahipnee. Tot etajul abdominal superior este dureros, cu apărare. Abdomen destins, fără zgomote intestinale."
            ] },  // aprobat de autor
          null,
          { examen: "Abdomen în tensiune, foarte destins. Presiunea intraabdominală, măsurată acum intravezical, este de 26 mmHg. Dispnee severă, oligurie.",
            examenAlte: [
              "Dispnee severă, oligurie. Abdomen în tensiune și foarte destins. Presiunea intraabdominală, măsurată acum intravezical, este de 27 mmHg.",
              "Abdomen în tensiune, foarte destins. Dispnee severă și oligurie. Presiunea intraabdominală, măsurată acum intravezical: 25 mmHg."
            ] }  // textul și presiunea: aprobate de autor (peste 20, cu suferință de organ, înseamnă sindrom de compartiment)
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
          { stadii: [0], sansa: 0.85, concludent: true, text: "Pancreas mărit și neomogen, cu lichid peripancreatic în cantitate mare. Lichid pleural în stânga. Fără gaz liber.",
            alte: [
              "Lichid pleural în stânga. Pancreas mărit și neomogen, cu lichid peripancreatic în cantitate mare. Fără gaz liber.",
              "Pancreas mărit, neomogen, cu mult lichid peripancreatic. Lichid pleural în stânga. Fără gaz liber."
            ] },  // aprobat de autor
          { stadii: [0], sansa: 0.15, concludent: false, text: "Lichid în etajul abdominal superior, în jurul duodenului. Nu se vizualizează gaz liber.",
            alte: [
              "Nu se vizualizează gaz liber. Lichid în etajul abdominal superior, în jurul duodenului.",
              "În etajul abdominal superior, lichid în jurul duodenului. Nu se vizualizează gaz liber."
            ] },  // aprobat de autor
          { stadii: [2], sansa: 1, concludent: true, text: "Colecții lichidiene peripancreatice mari, abdomen mult destins. Diafragm ascensionat, venă cavă inferioară aplatizată. Fără gaz liber.",
            alte: [
              "Abdomen mult destins, cu colecții lichidiene peripancreatice mari. Venă cavă inferioară aplatizată, diafragm ascensionat. Fără gaz liber.",
              "Colecții lichidiene peripancreatice mari. Diafragm ascensionat, abdomen mult destins, venă cavă inferioară aplatizată. Fără gaz liber."
            ] }  // aprobat de autor
        ],
        ctNativ: [   // aprobat de autor
          { stadii: [0], sansa: 0.85, concludent: true, text: "Pancreas mărit, cu contur șters și lichid peripancreatic în cantitate mare. Lichid pleural în stânga. Fără gaz liber.",
            alte: [
              "Lichid pleural în stânga. Pancreas mărit, cu contur șters și lichid peripancreatic în cantitate mare. Fără gaz liber.",
              "Pancreas mărit, al cărui contur este șters, cu mult lichid peripancreatic. Lichid pleural în stânga. Fără gaz liber."
            ] },
          { stadii: [0], sansa: 0.15, concludent: false, text: "Lichid în etajul abdominal superior, în jurul duodenului. Nu se vizualizează gaz liber.",
            alte: [
              "Nu se vizualizează gaz liber. Lichid în etajul abdominal superior, în jurul duodenului.",
              "În etajul abdominal superior, lichid în jurul duodenului. Nu se vizualizează gaz liber."
            ] },
          { stadii: [2], sansa: 1, concludent: true, text: "Colecții lichidiene peripancreatice mari, abdomen mult destins. Diafragm ascensionat, venă cavă inferioară aplatizată. Fără gaz liber.",
            alte: [
              "Abdomen mult destins, cu colecții lichidiene peripancreatice mari. Venă cavă inferioară aplatizată, diafragm ascensionat. Fără gaz liber.",
              "Colecții lichidiene peripancreatice mari. Diafragm ascensionat, abdomen mult destins, venă cavă inferioară aplatizată. Fără gaz liber."
            ] }
        ],
        scor: {
          internatNeoperat: [1, 0.7, 0.3],
          internatPeSectie: [0.5, 0.5, 0.1],  // aprobat de autor la pacientul stabil: locul este la ATI de la început
          operat: [0.5, 0.5, 1],         // critic: aprobat de autor; operația are indicație
          operatCuComplicatii: [0.25, 0.25, 0.6]
        },
        operatie: { critic: { nume: "Laparotomie decompresivă, cu abdomen deschis" } },  // aprobat de autor
        lectie: "Pancreatita care se anunță severă se recunoaște după efectul asupra altor organe: puls și respirație rapide, saturație scăzută, lactat și uree crescute. Este cu adevărat severă dacă suferința organelor durează peste 48 de ore. Locul ei este la ATI de la început, fără operație. Rar, pacientul devine critic prin presiune prea mare în abdomen, sângerare sau intestin fără sânge. O presiune de peste 20 mmHg, cu suferința altor organe, se tratează întâi cu sondă, sedare și drenaj; dacă nu ajung, abdomenul se deschide."  // 48 de ore și ultima frază: aprobat de autor
      },
      {
        id: "boli-decompensate",
        sansa: 0.06,                     // aprobat de autor
        diagnostic: "Pancreatită acută severă, la un pacient cu insuficiență cardiacă și boală pulmonară cronică",
        varsta: [58, 78],                // aprobat de autor
        motiv: [                         // aprobat de autor
          "Durere epigastrică violentă, instalată brusc acum 5 ore, cu vărsături repetate. În tratament pentru insuficiență cardiacă și boală pulmonară cronică.",
          "Durere epigastrică intensă de 6 ore, cu iradiere dorsală. Are insuficiență cardiacă și boală pulmonară cronică, cu internări repetate.",
          "De 7 ore, durere epigastrică foarte intensă, instalată după o masă copioasă, cu greață și vărsături. În tratament de ani de zile pentru insuficiență cardiacă și pentru boală pulmonară cronică."
        ],
        indiciu: {                       // aprobat de autor
          loc: "ati",
          tratament: {
            supraveghere: "Respirația rapidă, oxigenul scăzut și lactatul crescut arată că inflamația a început să afecteze și alte organe. Pacientul nu se operează, dar are nevoie de terapie intensivă de la început.",
            agravat: "Starea s-a agravat, dar nimic nu arată o complicație care să se poată repara prin operație. Pacientul are nevoie de terapie intensivă, unde i se susțin inima, plămânii și rinichii."
          }
        },
        stadii: [
          { semne: { TA: "115/70", AV: 113, temp: 38.1, SpO2: 93 }, examen: "Durere și apărare în tot etajul abdominal superior. Abdomen destins, fără zgomote intestinale. Tahipnee.",
            examenAlte: [
              "Abdomen destins, fără zgomote intestinale. Durere și apărare în tot etajul abdominal superior. Tahipnee.",
              "Tahipnee. Tot etajul abdominal superior este dureros, cu apărare. Abdomen destins, fără zgomote intestinale."
            ] },  // aprobat de autor
          null,
          { examen: "Abdomen moderat destins, fără apărare. Dispnee severă, raluri la ambele baze, edeme maleolare, oligurie.",
            examenAlte: [
              "Dispnee severă, oligurie. Raluri la ambele baze, edeme maleolare. Abdomen moderat destins, fără apărare.",
              "Abdomen moderat destins, fără apărare. Edeme maleolare, raluri la ambele baze. Oligurie și dispnee severă."
            ] }  // aprobat de autor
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
          { stadii: [0], sansa: 0.85, concludent: true, text: "Pancreas mărit și neomogen, cu lichid peripancreatic în cantitate mare. Lichid pleural în stânga. Fără gaz liber.",
            alte: [
              "Lichid pleural în stânga. Pancreas mărit și neomogen, cu lichid peripancreatic în cantitate mare. Fără gaz liber.",
              "Pancreas mărit, neomogen, cu mult lichid peripancreatic. Lichid pleural în stânga. Fără gaz liber."
            ] },  // aprobat de autor
          { stadii: [0], sansa: 0.15, concludent: false, text: "Lichid în etajul abdominal superior, în jurul duodenului. Nu se vizualizează gaz liber.",
            alte: [
              "Nu se vizualizează gaz liber. Lichid în etajul abdominal superior, în jurul duodenului.",
              "În etajul abdominal superior, lichid în jurul duodenului. Nu se vizualizează gaz liber."
            ] },  // aprobat de autor
          { stadii: [2], sansa: 1, concludent: true, text: "Colecții lichidiene peripancreatice mici. Cord mărit, lichid pleural bilateral. Fără gaz liber.",
            alte: [
              "Cord mărit, lichid pleural bilateral. Colecții lichidiene peripancreatice mici. Fără gaz liber.",
              "Colecții lichidiene peripancreatice mici. Lichid pleural bilateral și cord mărit. Fără gaz liber."
            ] }  // aprobat de autor
        ],
        ctNativ: [   // aprobat de autor
          { stadii: [0], sansa: 0.85, concludent: true, text: "Pancreas mărit, cu contur șters și lichid peripancreatic în cantitate mare. Lichid pleural în stânga. Fără gaz liber.",
            alte: [
              "Lichid pleural în stânga. Pancreas mărit, cu contur șters și lichid peripancreatic în cantitate mare. Fără gaz liber.",
              "Pancreas mărit, al cărui contur este șters, cu mult lichid peripancreatic. Lichid pleural în stânga. Fără gaz liber."
            ] },
          { stadii: [0], sansa: 0.15, concludent: false, text: "Lichid în etajul abdominal superior, în jurul duodenului. Nu se vizualizează gaz liber.",
            alte: [
              "Nu se vizualizează gaz liber. Lichid în etajul abdominal superior, în jurul duodenului.",
              "În etajul abdominal superior, lichid în jurul duodenului. Nu se vizualizează gaz liber."
            ] },
          { stadii: [2], sansa: 1, concludent: true, text: "Colecții lichidiene peripancreatice mici. Cord mărit, lichid pleural bilateral. Fără gaz liber.",
            alte: [
              "Cord mărit, lichid pleural bilateral. Colecții lichidiene peripancreatice mici. Fără gaz liber.",
              "Colecții lichidiene peripancreatice mici. Lichid pleural bilateral și cord mărit. Fără gaz liber."
            ] }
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
      "Dureri abdominale colicative și vărsături de 12 ore, cu oprirea tranzitului pentru gaze. Intervenție chirurgicală abdominală acum 6 ani.",
      "Balonare, vărsături bilioase și dureri colicative de o zi. Colecistectomie deschisă acum 10 ani.",
    "De 16 ore, dureri abdominale colicative, din ce în ce mai frecvente, și trei vărsături. Tranzitul pentru gaze este oprit. Intervenție chirurgicală pentru ulcer acum 15 ani."
    ],
    stadii: [
      {
        semne: { TA: "125/75", AV: 100, temp: 37.3, SpO2: 97 },
        examen: "Abdomen destins, cicatrice postoperatorie. Zgomote intestinale intense. Orificii herniare libere.",
          examenAlte: [
            "Zgomote intestinale intense. Abdomen destins, cu o cicatrice postoperatorie. Orificii herniare libere.",
            "Abdomen destins. Cicatrice postoperatorie pe linia mediană. Orificii herniare libere, zgomote intestinale intense."
          ],
        sansaAgravare: 0.035             // înlocuită de fiecare formă, mai jos
      },
      {
        semne: { TA: "105/60", AV: 118, temp: 38.1, SpO2: 95 },
        examen: "Abdomen foarte destins, durere continuă, apărare. Zgomotele intestinale au dispărut.",
          examenAlte: [
            "Zgomotele intestinale au dispărut. Durere continuă, apărare, abdomen foarte destins.",
            "Abdomen foarte destins, cu apărare. Durerea a devenit continuă, iar zgomotele intestinale au dispărut."
          ],
        sansaAgravare: 0.051
      },
      {
        semne: { TA: "80/45", AV: 136, temp: 38.9, SpO2: 91 },
        examen: "Contractură generalizată, extremități marmorate, vărsături fecaloide.",
          examenAlte: [
            "Vărsături fecaloide, extremități marmorate. Contractură generalizată.",
            "Contractură generalizată. Vărsături fecaloide. Extremități marmorate."
          ],
        sansaAgravare: 0.077
      }
    ],
    prezentari: [
      {
        id: "cu-scaun",
        motiv: [
          "Dureri abdominale colicative, balonare și vărsături de o zi, după o masă la restaurant. Două scaune moi azi-dimineață.",
          "De ieri, dureri abdominale colicative, balonare și vărsături, apărute după o masă la un picnic. Între timp a avut două scaune moi.",
          "Balonare, dureri abdominale colicative și vărsături de o zi, după o masă cu prietenii. Azi a avut două scaune moi."
        ],
        stadii: [{ examen: "Abdomen moderat destins, sensibil difuz, fără apărare. Zgomote intestinale intense. Cicatrice veche pe linia mediană.",
          examenAlte: [
            "Cicatrice veche pe linia mediană. Abdomen moderat destins, sensibil difuz, fără apărare. Zgomote intestinale intense.",
            "Zgomote intestinale intense. Abdomen sensibil difuz, moderat destins, fără apărare, cu o cicatrice veche pe linia mediană."
          ] }],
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
        { stadii: [0], sansa: 0.45, concludent: true, text: "Anse subțiri destinse, cu peristaltică de luptă.",
          alte: [
            "Peristaltică de luptă la nivelul unor anse subțiri destinse.",
            "Anse subțiri destinse. Peristaltică de luptă vizibilă."
          ] },
        { stadii: [0, 1, 2], sansa: 0.55, concludent: false, text: "Anse destinse, pline cu gaz. Examinare limitată.",
          alte: [
            "Examinare limitată. Anse destinse, pline cu gaz.",
            "Ansele sunt destinse și pline cu gaz, ceea ce limitează examinarea."
          ] },
        { stadii: [1, 2], sansa: 0.45, concludent: true, text: "Anse subțiri mult destinse, fără peristaltică, cu perete îngroșat și lichid între ele.",
          alte: [
            "Lichid între anse. Anse subțiri mult destinse, fără peristaltică, cu perete îngroșat.",
            "Anse subțiri mult destinse, cu perete îngroșat, fără peristaltică. Între ele, lichid."
          ] }
      ],
      ct: [
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Anse subțiri cu perete care nu captează contrastul, zonă de tranziție și lichid între anse.",
          alte: [
            "Zonă de tranziție și lichid între anse. Anse subțiri cu perete care nu captează contrastul.",
            "Anse subțiri, al căror perete nu captează contrastul. Lichid între anse, zonă de tranziție vizibilă."
          ] }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.6, concludent: false, text: "Anse subțiri destinse, de 4 cm, cu niveluri hidroaerice. Zonă de tranziție vizibilă, anse distale colabate. Fără gaz liber. Irigația peretelui intestinal nu se poate aprecia.",
          alte: [
            "Zonă de tranziție vizibilă, anse distale colabate. Anse subțiri destinse, de 4,5 cm, cu niveluri hidroaerice. Fără gaz liber. Irigația peretelui intestinal nu se poate aprecia.",
            "Anse subțiri destinse, de 3,8 cm, cu niveluri hidroaerice, până la o zonă de tranziție. Anse distale colabate. Fără gaz liber. Irigația peretelui intestinal nu se poate aprecia."
          ] },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Anse subțiri destinse, cu niveluri hidroaerice. Zona de tranziție spre ansele colabate nu se poate preciza. Fără gaz liber. Irigația peretelui intestinal nu se poate aprecia.",
          alte: [
            "Zona de tranziție spre ansele colabate nu se poate preciza. Anse subțiri destinse, cu niveluri hidroaerice. Fără gaz liber. Irigația peretelui intestinal nu se poate aprecia.",
            "Irigația peretelui intestinal nu se poate aprecia. Anse subțiri destinse, cu niveluri hidroaerice. Zona de tranziție spre ansele colabate nu se poate preciza. Fără gaz liber."
          ] },
        { stadii: [1, 2], sansa: 0.55, concludent: true, text: "Anse subțiri mult destinse, cu zonă de tranziție. Pe un segment, perete îngroșat și spontan dens. Mezenter infiltrat, lichid între anse, fără gaz liber.",
          alte: [
            "Pe un segment, perete îngroșat și spontan dens. Anse subțiri mult destinse, cu zonă de tranziție. Lichid între anse, mezenter infiltrat, fără gaz liber.",
            "Anse subțiri mult destinse, cu zonă de tranziție. Mezenter infiltrat, lichid între anse. Un segment are perete îngroșat și spontan dens. Fără gaz liber."
          ] },
        { stadii: [1, 2], sansa: 0.45, concludent: true, text: "Anse subțiri mult destinse, cu perete îngroșat și zonă de tranziție. Mezenter infiltrat, lichid între anse, fără gaz liber.",
          alte: [
            "Zonă de tranziție, anse subțiri mult destinse, cu perete îngroșat. Lichid între anse, mezenter infiltrat, fără gaz liber.",
            "Anse subțiri mult destinse, până la o zonă de tranziție. Perete îngroșat, mezenter infiltrat, lichid între anse. Fără gaz liber."
          ] }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0], sansa: 0.7, concludent: true, text: "Niveluri hidroaerice multiple pe anse subțiri, fără gaz în colon.",
          alte: [
            "Anse subțiri cu niveluri hidroaerice multiple. Fără gaz în colon.",
            "Multe niveluri hidroaerice, în trepte, pe anse subțiri, fără gaz în colon."
          ] },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Câteva niveluri hidroaerice, gaz prezent în colon.",
          alte: [
            "Gaz prezent în colon și câteva niveluri hidroaerice.",
            "Două-trei niveluri hidroaerice. În colon este gaz."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Anse subțiri mult destinse, cu niveluri hidroaerice multiple. Fără gaz liber.",
          alte: [
            "Niveluri hidroaerice multiple, pe anse subțiri mult destinse. Fără gaz liber.",
            "Anse subțiri mult destinse, în centrul abdomenului, cu niveluri hidroaerice. Fără gaz liber."
          ] }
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
          { stadii: [0], sansa: 0.8, concludent: true, text: "Anse subțiri de 4 cm, cu zonă de tranziție în fosa iliacă dreaptă. Anse distale colabate. Perete cu captare normală, fără lichid liber.",
            alte: [
              "Zonă de tranziție în fosa iliacă dreaptă, după anse subțiri de 4,5 cm. Anse distale colabate. Perete cu captare normală, fără lichid liber.",
              "Anse subțiri de 3,8 cm. Zonă de tranziție în pelvis, anse distale colabate. Fără lichid liber, perete cu captare normală."
            ] },
          { stadii: [0], sansa: 0.2, concludent: false, text: "Anse subțiri destinse, fără o zonă de tranziție clară.",
            alte: [
              "Fără o zonă de tranziție clară. Anse subțiri destinse.",
              "Anse subțiri destinse, dar fără o zonă de tranziție clară."
            ] }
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
          { stadii: [0], sansa: 0.6, concludent: true, text: "Ansă închisă în pelvis, cu mezenter edemațiat. Anse subțiri destinse în amonte.",
            alte: [
              "Anse subțiri destinse. În aval, ansă închisă în pelvis, în dreapta, cu mezenter edemațiat.",
              "Ansă închisă în pelvis, al cărei mezenter este edemațiat. În amonte, anse subțiri destinse."
            ] },  // review, aprobat de autor
          { stadii: [0], sansa: 0.4, concludent: false, text: "Anse subțiri destinse, fără o zonă de tranziție clară.",
            alte: [
              "Fără o zonă de tranziție clară. Anse subțiri destinse.",
              "Anse subțiri destinse, dar fără o zonă de tranziție clară."
            ] }
        ],
        lectie: "Ansa închisă nu se golește prin sondă și se poate necroza în câteva ore, deci se operează de urgență. Radiografia și ecografia arată ocluzia, dar nu și ansa închisă. O poate opera echipa parțială."
      }
    ]
  },

  // Cerute de autor (02.01.2027): cele două eventrații, după modelul herniei inghinale.
  {
    id: "eventratie",
    // Aprobat de autor (02.01.2027): valorile și textele celor trei pacienți. Cererea lui: o eventrație strangulată, similară cu hernia inghinală.
    // Aprobate de autor (02.01.2027): indiciul și lecția de la eventrația strangulată.
    indiciu: {
      intai: [],
      context: "Umflătura a ieșit prin cicatricea unei operații vechi. Este tare, dureroasă și nu mai intră la loc. Vărsăturile și balonarea arată că în ea este prinsă o porțiune de intestin, prin care nu mai trece nimic.",
      tratament: "Intestinul prins sub cicatrice poate rămâne fără sânge în doar câteva ore, de aceea operația nu se amână."
    },
    varsta: [48, 85],
    gravitate: 2,
    motiv: [
      "Acum 7 ore, tumefacția de la nivelul unei cicatrici postoperatorii vechi a devenit fermă și dureroasă. De atunci, vărsături repetate și oprirea tranzitului pentru gaze.",
      "Dureri abdominale colicative și vărsături de 8 ore. La nivelul unei cicatrici postoperatorii de acum 4 ani, o tumefacție care azi nu se mai reduce.",
    "De 6 ore, tumefacția de la nivelul unei cicatrici postoperatorii vechi este fermă și foarte dureroasă. Balonare, dureri abdominale colicative și două vărsături."
    ],
    stadii: [
      {
        semne: { TA: "140/80", AV: 100, temp: 37.3, SpO2: 97 },
        examen: "Abdomen moderat destins, cu o cicatrice mediană. Pe ea, o formațiune de 8 cm, fermă, dureroasă, care nu se reduce.",
          examenAlte: [
            "Abdomen moderat destins, cu o cicatrice mediană. Pe ea, o formațiune de 7 cm, dureroasă, fermă, care nu se reduce.",
            "Abdomen cu o cicatrice mediană. Pe ea, o formațiune de 9 cm, fermă și dureroasă, care nu se reduce. Restul abdomenului este moderat destins."
          ],
        sansaAgravare: 0.05              // ca la hernia strangulată: 34% în 4 ore
      },
      {
        semne: { TA: "110/65", AV: 118, temp: 38.3, SpO2: 95 },
        examen: "Abdomen destins. Formațiunea de pe cicatrice este foarte dureroasă, cu tegument eritematos și edem.",
          examenAlte: [
            "Formațiunea de pe cicatrice este foarte dureroasă. Tegument eritematos, cu edem. Abdomen destins.",
            "Abdomen destins. Formațiunea de pe cicatrice este foarte dureroasă, iar tegumentul de deasupra ei este eritematos, cu edem."
          ],
        sansaAgravare: 0.06              // 39% în 4 ore
      },
      {
        semne: { TA: "85/50", AV: 134, temp: 39.0, SpO2: 92 },
        examen: "Contractură abdominală, tegument violaceu deasupra formațiunii de pe cicatrice, extremități reci.",
          examenAlte: [
            "Extremități reci. Contractură abdominală, tegument violaceu deasupra formațiunii de pe cicatrice.",
            "Contractură abdominală. Deasupra formațiunii de pe cicatrice, tegumentul este violaceu. Extremități reci."
          ],
        sansaAgravare: 0.14
      }
    ],
    investigatie: {
      analize: [                         // ca la hernia strangulată
        { nume: "Leucocite", valori: [[8500, 13500], [12500, 19000], [16000, 25000]] },
        { nume: "Lactat", valori: [[0.9, 2.2], [2.2, 4.2], [4, 8]] },
        { nume: "Uree", valori: [[25, 55], [40, 90], [70, 160]] },
        { nume: "Potasiu", valori: [[3.3, 4.5], [3.1, 4.4], [3, 5.4]] },
        { nume: "NT-proBNP", valori: [[50, 500], [120, 1200], [250, 4000]] },
        { nume: "D-dimeri", valori: [[200, 1400], [500, 2200], [1500, 6500]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.70, concludent: true, text: "Defect de perete de 4 cm sub cicatrice. Ansă intestinală în sacul de eventrație, fără peristaltică, cu lichid în sac. Anse destinse în abdomen.",
          alte: [
            "Anse destinse în abdomen. Ansă intestinală în sacul de eventrație, fără peristaltică, cu lichid în sac. Defect de perete de 3 cm sub cicatrice.",
            "Sub cicatrice, un defect de perete de 3,5 cm. Lichid în sacul de eventrație și o ansă intestinală fără peristaltică. Anse destinse în abdomen."
          ] },
        { stadii: [0], sansa: 0.30, concludent: false, text: "Conținutul sacului de eventrație este greu de precizat. Câteva anse destinse în abdomen.",
          alte: [
            "Câteva anse destinse în abdomen. Conținutul sacului de eventrație este greu de precizat.",
            "Conținutul sacului de eventrație este greu de precizat. În abdomen, câteva anse destinse."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă cu perete îngroșat și fără flux Doppler în sacul de eventrație. Anse mult destinse.",
          alte: [
            "Anse mult destinse. În sacul de eventrație, o ansă cu perete îngroșat și fără flux Doppler.",
            "Ansă fără flux Doppler în sacul de eventrație, cu perete îngroșat. Anse mult destinse."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul de eventrație, lichid liber în abdomen.",
          alte: [
            "Lichid liber în abdomen. Gaz și lichid în sacul de eventrație.",
            "Gaz și lichid în sacul de eventrație. În abdomen, lichid liber."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Defect de perete de 4 cm sub cicatrice. Ansă intestinală în sacul de eventrație, cu anse destinse în amonte și colabate în aval.",
          alte: [
            "Ansă intestinală în sacul de eventrație, cu anse destinse în amonte și colabate în aval. Defect de perete de 3 cm sub cicatrice.",
            "Sub cicatrice, un defect de perete de 3,5 cm. Ansă intestinală în sacul de eventrație. În amonte ansele sunt destinse, iar în aval sunt colabate."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă fără captare de contrast în sacul de eventrație, lichid în sac. Anse mult destinse.",
          alte: [
            "Lichid în sacul de eventrație și o ansă fără captare de contrast. Anse mult destinse.",
            "Anse mult destinse. Ansă fără captare de contrast în sacul de eventrație, în care este și lichid."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul de eventrație, lichid liber în abdomen.",
          alte: [
            "Lichid liber în abdomen. Gaz și lichid în sacul de eventrație.",
            "Gaz și lichid în sacul de eventrație. În abdomen, lichid liber."
          ] }
      ],
      ctNativ: [
        { stadii: [0], sansa: 1, concludent: true, text: "Defect de perete de 4 cm sub cicatrice. Ansă intestinală în sacul de eventrație, cu anse destinse în amonte și colabate în aval. Fără gaz liber.",
          alte: [
            "Ansă intestinală în sacul de eventrație, cu anse destinse în amonte și colabate în aval. Defect de perete de 3 cm sub cicatrice. Fără gaz liber.",
            "Sub cicatrice, un defect de perete de 3,5 cm. Ansă intestinală în sacul de eventrație. În amonte ansele sunt destinse, iar în aval sunt colabate. Fără gaz liber."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă cu perete îngroșat în sacul de eventrație, lichid în sac, grăsimea din jur infiltrată. Anse mult destinse în amonte.",
          alte: [
            "Lichid în sacul de eventrație și o ansă cu perete îngroșat. Grăsimea din jur este infiltrată. Anse mult destinse în amonte.",
            "Ansă cu perete îngroșat în sacul de eventrație, lichid în sac. Anse mult destinse în amonte. Grăsime infiltrată în jurul sacului."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul de eventrație, lichid liber în abdomen.",
          alte: [
            "Lichid liber în abdomen. Gaz și lichid în sacul de eventrație.",
            "Gaz și lichid în sacul de eventrație. În abdomen, lichid liber."
          ] }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0], sansa: 0.7, concludent: false, text: "Niveluri hidroaerice multiple pe anse subțiri, fără gaz în colon.",
          alte: [
            "Anse subțiri cu niveluri hidroaerice multiple. Fără gaz în colon.",
            "Multe niveluri hidroaerice, în trepte, pe anse subțiri, fără gaz în colon."
          ] },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Câteva niveluri hidroaerice, gaz prezent în colon.",
          alte: [
            "Gaz prezent în colon și câteva niveluri hidroaerice.",
            "Două-trei niveluri hidroaerice. În colon este gaz."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "Anse subțiri mult destinse, cu niveluri hidroaerice multiple. Fără gaz liber.",
          alte: [
            "Niveluri hidroaerice multiple, pe anse subțiri mult destinse. Fără gaz liber.",
            "Anse subțiri mult destinse, în centrul abdomenului, cu niveluri hidroaerice. Fără gaz liber."
          ] }
      ]
    },
    diagnostic: "Eventrație strangulată",
    sonde: {                             // ca la hernia strangulată
      nazogastrica: { rezultat: [
        "Se evacuează 400 ml de lichid bilios.",
        "Se evacuează 900 ml de lichid cu aspect fecaloid.",
        "Se evacuează 1.300 ml de lichid cu aspect fecaloid."
      ] }
    },
    prezumtiv: { corect: "eventratie", acceptabil: ["abdomen-acut", "ocluzie", "hernie"] },
    evidentClinic: true,                 // se poate opera fără imagistică, ca hernia
    stabilizare: { sange: 0, factor: 0.7 },
    internare: { pat: 0.9, ati: 0.8 },
    operatie: {
      nume: "Cura eventrației strangulate",
      tip: "mica",                       // ca la hernie
      durata: 100,                       // aprobat de autor; 70 la hernie, aici sunt și aderențe
      sange: 0,
      riscComplicatii: 0.25,             // aprobat de autor; 31% în toate stadiile la un loc (PMID 39966185)
      riscDeces: 0.03,                   // decese 4% la operația de urgență, toate stadiile la un loc (PMID 39966185)
      postoperator: "pat",
      agravat: { nume: "Cura eventrației strangulate, cu rezecție intestinală", durata: 130, postoperator: "ati" },
      critic: { nume: "Laparotomie, rezecție intestinală și cura eventrației", tip: "mare", durata: 150, postoperator: "ati" }
    },
    riscComplicatiiStadiu: [0, 0.15, 0.40],  // cu riscul de bază, 40% agravat, 65% critic
    riscDecesStadiu: [0, 0.09, 0.25],    // cu riscul de bază, 12% agravat, 28% critic
    lectie: "La un pacient operat pe abdomen, care varsă și nu mai elimină gaze, cauza nu sunt mereu bridele: întâi se palpează cicatricea. O eventrație care s-a întărit, doare și nu mai intră la loc se operează de urgență, fără să se aștepte imagini. Nu se reduce manual o eventrație cu semne de strangulare. Operația de urgență are mult mai multe complicații și decese decât cea programată."
  },

  {
    id: "eventratie-reductibila",
    // Aprobat de autor (02.01.2027): valorile și textele celor trei pacienți. Cererea lui: o eventrație necomplicată, similară cu hernia inghinală care se reduce.
    // Aprobate de autor (02.01.2027): indiciul și lecția de la eventrația care se reduce.
    indiciu: {
      intai: [],
      context: "Umflătura a ieșit prin cicatricea unei operații vechi, dar este moale și intră la loc la apăsare, iar după aceea durerea dispare. Înseamnă că intestinul nu este prins.",
      tratament: {
        supraveghere: "O eventrație care intră la loc nu este o urgență. Pacientul poate pleca acasă, urmând să fie programat pentru operație. Trebuie să revină imediat dacă umflătura se întărește, devine dureroasă și nu mai intră la loc.",
        instabil: "Umflătura nu mai intră la loc, iar în ea poate fi prins intestinul. Pacientul nu mai poate pleca acasă și trebuie operat."
      }
    },
    varsta: [40, 82],
    gravitate: 1,
    tratament: "externare",
    motiv: [
      "Tumefacție dureroasă la nivelul unei cicatrici postoperatorii vechi, apărută azi, la efort. Fără vărsături.",
      "Durere de o zi la nivelul tumefacției de pe cicatricea abdominală, apărută după ridicarea unor greutăți. Tranzit intestinal prezent.",
    "De câteva ore, tumefacția de la nivelul unei cicatrici postoperatorii vechi este mai mare și dureroasă la tuse. Se alimentează normal, tranzit pentru gaze prezent."
    ],
    stadii: [
      {
        semne: { TA: "135/80", AV: 82, temp: 36.7, SpO2: 98 },
        examen: "Abdomen suplu, cu o cicatrice mediană. Pe ea, o formațiune moale de 6 cm, cu impuls la tuse, care se reduce complet la presiune blândă. Nedureroasă după reducere.",
          examenAlte: [
            "Abdomen suplu, cu o cicatrice mediană. Pe ea, o formațiune moale de 5 cm, cu impuls la tuse. La presiune blândă, se reduce complet, iar după reducere este nedureroasă.",
            "Abdomen suplu, cu o cicatrice mediană. Pe ea, o formațiune moale de 7 cm, cu impuls la tuse, care se reduce complet în decubit dorsal. Nedureroasă după reducere."
          ],
        sansaAgravare: 0.0005            // 0,4% în 4 ore, ca la hernia care se reduce
      },
      {
        semne: { TA: "120/75", AV: 102, temp: 37.4, SpO2: 97 },
        examen: "Formațiunea de pe cicatrice a reapărut: fermă, dureroasă, nu se mai reduce. Abdomen ușor destins.",
          examenAlte: [
            "Abdomen ușor destins. Formațiunea de pe cicatrice a reapărut: dureroasă, fermă, nu se mai reduce.",
            "Formațiunea de pe cicatrice a reapărut și nu se mai reduce. Este fermă și dureroasă, iar abdomenul este ușor destins."
          ],
        sansaAgravare: 0.05
      },
      {
        semne: { TA: "85/50", AV: 134, temp: 39.0, SpO2: 92 },
        examen: "Contractură abdominală, tegument violaceu deasupra formațiunii de pe cicatrice, extremități reci.",
          examenAlte: [
            "Extremități reci. Contractură abdominală, tegument violaceu deasupra formațiunii de pe cicatrice.",
            "Contractură abdominală. Deasupra formațiunii de pe cicatrice, tegumentul este violaceu. Extremități reci."
          ],
        sansaAgravare: 0.14
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[5000, 9500], [9000, 14500], [16000, 25000]] },
        { nume: "Lactat", valori: [[0.6, 1.6], [1, 2.4], [4, 8]] },
        { nume: "NT-proBNP", valori: [[20, 300], [80, 900], [250, 4000]] }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.9, concludent: true, text: "Defect de perete de 5 cm sub cicatrice, prin care herniază la tuse puțină grăsime. Se reduce complet. Anse de calibru normal.",
          alte: [
            "Defect de perete de 4,5 cm, sub cicatrice. La tuse, prin el herniază puțină grăsime, care se reduce complet. Anse de calibru normal.",
            "Anse de calibru normal. Sub cicatrice, un defect de perete de 6 cm, prin care herniază la tuse puțină grăsime. Se reduce complet."
          ] },
        { stadii: [0], sansa: 0.1, concludent: false, text: "Peretele de sub cicatrice este greu de examinat. Anse de calibru normal.",
          alte: [
            "Anse de calibru normal. Peretele de sub cicatrice este greu de examinat.",
            "Peretele de sub cicatrice nu se poate examina bine. Anse de calibru normal."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă intestinală în sacul de eventrație, cu puțin lichid în sac. Flux Doppler prezent.",
          alte: [
            "Flux Doppler prezent în ansa din sacul de eventrație. Puțin lichid în sac.",
            "Puțin lichid în sacul de eventrație și o ansă intestinală. Flux Doppler prezent."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul de eventrație, lichid liber în abdomen.",
          alte: [
            "Lichid liber în abdomen. Gaz și lichid în sacul de eventrație.",
            "Gaz și lichid în sacul de eventrație. În abdomen, lichid liber."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Defect de perete de 5 cm sub cicatrice, cu puțină grăsime în sac. Anse de calibru normal.",
          alte: [
            "Defect de perete de 4,5 cm sub cicatrice. În sac este puțină grăsime. Anse de calibru normal.",
            "Anse de calibru normal. Sub cicatrice, un defect de perete de 6 cm, cu puțină grăsime în sac."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă intestinală în sacul de eventrație, cu perete care captează contrastul. Anse ușor destinse în amonte.",
          alte: [
            "În sacul de eventrație, o ansă intestinală cu perete care captează contrastul. Anse ușor destinse în amonte.",
            "Ansă intestinală în sacul de eventrație. Peretele ei captează contrastul. Anse ușor destinse în amonte."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul de eventrație, lichid liber în abdomen.",
          alte: [
            "Lichid liber în abdomen. Gaz și lichid în sacul de eventrație.",
            "Gaz și lichid în sacul de eventrație. În abdomen, lichid liber."
          ] }
      ],
      ctNativ: [
        { stadii: [0], sansa: 1, concludent: true, text: "Defect de perete de 5 cm sub cicatrice, cu puțină grăsime în sac. Anse de calibru normal.",
          alte: [
            "Defect de perete de 4,5 cm sub cicatrice. În sac este puțină grăsime. Anse de calibru normal.",
            "Anse de calibru normal. Sub cicatrice, un defect de perete de 6 cm, cu puțină grăsime în sac."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă intestinală în sacul de eventrație, cu perete de grosime normală și puțin lichid în sac. Anse ușor destinse în amonte.",
          alte: [
            "În sacul de eventrație, puțin lichid și o ansă intestinală cu perete de grosime normală. Anse ușor destinse în amonte.",
            "Ansă intestinală în sacul de eventrație, cu puțin lichid în sac. Peretele ei are grosime normală. Anse ușor destinse în amonte."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul de eventrație, lichid liber în abdomen.",
          alte: [
            "Lichid liber în abdomen. Gaz și lichid în sacul de eventrație.",
            "Gaz și lichid în sacul de eventrație. În abdomen, lichid liber."
          ] }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [1], sansa: 1, concludent: false, text: "Câteva niveluri hidroaerice, gaz prezent în colon.",
          alte: [
            "Gaz prezent în colon și câteva niveluri hidroaerice.",
            "Două-trei niveluri hidroaerice. În colon este gaz."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "Anse subțiri mult destinse, cu niveluri hidroaerice multiple. Fără gaz liber.",
          alte: [
            "Niveluri hidroaerice multiple, pe anse subțiri mult destinse. Fără gaz liber.",
            "Anse subțiri mult destinse, în centrul abdomenului, cu niveluri hidroaerice. Fără gaz liber."
          ] }
      ]
    },
    diagnostic: "Eventrație necomplicată, reductibilă",
    diagnosticAgravat: "Eventrație strangulată",
    sonde: {                             // după ce se strangulează, ca la eventrația strangulată
      nazogastrica: { rezultat: [
        "Se evacuează aproximativ 50 ml de lichid gastric clar, fără sânge.",
        "Se evacuează 900 ml de lichid cu aspect fecaloid.",
        "Se evacuează 1.300 ml de lichid cu aspect fecaloid."
      ] }
    },
    prezumtiv: { corect: "eventratie-reductibila", acceptabil: ["nechirurgical", "hernie-reductibila"],
      agravat: { corect: "eventratie", acceptabil: ["abdomen-acut", "ocluzie", "hernie", "eventratie-reductibila"] } },
    evidentClinic: true,                 // se poate externa fără imagistică
    stabilizare: { sange: 0, factor: 0.7 },
    internare: { pat: 0.9, ati: 0.8 },
    scor: {                              // ca la hernia care se reduce
      internatPeSectie: [0.6, 0.2, 0.05], internatNeoperat: [0.3, 0.2, 0.05],
      operat: [0.4, 1, 1], operatCuComplicatii: [0.2, 0.6, 0.6]
    },
    operatie: {
      nume: "Cură de eventrație",
      tip: "mica",
      durata: 90,
      sange: 0,
      riscComplicatii: 0.10,
      riscDeces: 0.005,
      postoperator: "pat",
      agravat: { nume: "Cura eventrației strangulate", durata: 100 },
      critic: { nume: "Laparotomie, rezecție intestinală și cura eventrației", tip: "mare", durata: 150, postoperator: "ati" }
    },
    riscComplicatiiStadiu: [0, 0.15, 0.55],  // cu riscul de bază, 25% agravat (ca la eventrația strangulată), 65% critic
    riscDecesStadiu: [0, 0.025, 0.275],  // cu riscul de bază, 3% agravat, 28% critic
    lectie: "O eventrație care se reduce ușor, fără durere după reducere și fără semne de ocluzie, nu este o urgență. Pacientul pleacă acasă cu programare la operație și află la ce semne trebuie să revină: durere continuă, umflătură care nu mai intră, vărsături. Programarea contează: în studii, între 2 și 8 din 100 de pacienți care doar au așteptat au ajuns la operație de urgență în câțiva ani."
  },

  // Cerută de autor (02.01.2027), cu cele trei forme: simplă, perforată cu abces lângă colon, perforată cu peritonită generalizată.
  {
    id: "diverticulita",
    // Aprobat de autor (02.01.2027): valorile și textele celor trei pacienți. Cererea lui: cele trei forme, durerea în fosa iliacă stângă și schița de apărare.
    // Aprobate de autor (02.01.2027): indiciile și lecțiile de la diverticulită.
    indiciu: {
      intai: ["ct"], doar: true,
      context: "Durerea este în stânga, jos, unde se află ultima parte a colonului, chiar înainte de rect. Febra arată că acolo este o inflamație sau o infecție. De la examen nu se vede însă cât de departe a ajuns.",
      ctNeclar: { supraveghere: "CT-ul nu arată clar dacă lângă intestin s-a adunat puroi. Cât pacientul este stabil, tratamentul este același la început: lichide, antibiotice și supraveghere pe secție." },
      tratament: {
        supraveghere: "Intestinul gros este inflamat, dar infecția a rămas lângă el. Nu este nevoie de operație: pacientul se tratează pe secție, cu lichide și antibiotice, și este urmărit, ca să se vadă la timp dacă infecția se întinde.",
        instabil: "Infecția s-a întins în tot abdomenul, iar antibioticele singure nu mai ajung. Porțiunea bolnavă de intestin trebuie scoasă prin operație, cât mai repede."
      }
    },
    varsta: [42, 80],
    gravitate: 2,
    motiv: [
      "Durere în fosa iliacă stângă de două zile, cu febră și constipație.",
      "De o zi, durere în fosa iliacă stângă, accentuată la mers. Febră la domiciliu și inapetență.",
    "De trei zile, durere surdă în fosa iliacă stângă, accentuată azi. Febră la domiciliu și tranzit intestinal încetinit."
    ],
    stadii: [
      {
        semne: { TA: "130/80", AV: 90, temp: 37.9, SpO2: 98 },
        examen: "Durere la palpare în fosa iliacă stângă, cu schiță de apărare. Restul abdomenului este suplu.",
          examenAlte: [
            "Schiță de apărare în fosa iliacă stângă, dureroasă la palpare. În rest, abdomenul este suplu.",
            "Fosa iliacă stângă este dureroasă la palpare, cu schiță de apărare. Restul abdomenului este suplu."
          ],
        sansaAgravare: 0.002             // înlocuită de fiecare formă, mai jos
      },
      {
        semne: { TA: "100/60", AV: 120, temp: 38.9, SpO2: 95 },
        examen: "Contractură generalizată, abdomen destins, fără zgomote intestinale. Mucoase uscate.",
          examenAlte: [
            "Mucoase uscate. Abdomen destins, cu contractură generalizată, fără zgomote intestinale.",
            "Contractură generalizată. Abdomen destins, fără zgomote intestinale la auscultație. Mucoase uscate."
          ],
        sansaAgravare: 0.13              // 67% în 4 ore, ca la ulcerul perforat (aprobat de autor)
      },
      {
        semne: { TA: "80/45", AV: 136, temp: 39.4, SpO2: 91 },
        examen: "Abdomen de lemn, extremități marmorate, confuzie, oligurie.",
          examenAlte: [
            "Confuzie, extremități marmorate, oligurie. Abdomen de lemn.",
            "Abdomen de lemn. Oligurie, confuzie, extremități marmorate."
          ],
        sansaAgravare: 0.18              // 80% în 4 ore, ca la ulcerul perforat (aprobat de autor)
      }
    ],
    investigatie: {
      analize: [
        { nume: "Leucocite", valori: [[9500, 15500], [14000, 22000], [17000, 28000]] },
        { nume: "CRP", valori: [[20, 200], [150, 320], [220, 400]] },   // aprobat de autor: la pragul de 150, specificitate de 65% (PMID 25665622)
        { nume: "Lactat", valori: [[0.8, 2], [2.4, 4.4], [4.4, 9]] },
        { nume: "NT-proBNP", valori: [[50, 500], [120, 1200], [250, 4000]] },   // ca la celelalte infecții abdominale de la aceeași vârstă
        { nume: "D-dimeri", valori: [[250, 1300], [600, 2800], [1300, 5300]] }
      ],
      ecografie: [
        { stadii: [1, 2], sansa: 0.45, concludent: true, text: "Gaz liber anterior de ficat și lichid ecogen în toate cadranele.",
          alte: [
            "Lichid ecogen în toate cadranele și gaz liber anterior de ficat.",
            "Gaz liber anterior de ficat. Lichid ecogen în toate cadranele."
          ] },
        { stadii: [1, 2], sansa: 0.55, concludent: false, text: "Lichid ecogen în toate cadranele, fără o cauză vizibilă. Examinare limitată de gaze.",
          alte: [
            "Examinare limitată de gaze. Lichid ecogen în toate cadranele, fără o cauză vizibilă.",
            "Lichid ecogen în toate cadranele. Cauza nu se vizualizează, iar gazele limitează examinarea."
          ] }
      ],
      ct: [
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Gaz liber sub diafragm și lângă sigmoid, lichid în toate cadranele. Sigmoid cu diverticuli și perete îngroșat.",
          alte: [
            "Sigmoid cu perete îngroșat și diverticuli. Lichid în toate cadranele, gaz liber sub diafragm și lângă sigmoid.",
            "Gaz liber sub diafragm și lângă sigmoid. Sigmoid cu diverticuli și perete îngroșat. Lichid în toate cadranele."
          ] }
      ],
      ctNativ: [
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Gaz liber sub diafragm și lângă sigmoid, lichid în toate cadranele. Sigmoid cu diverticuli și perete îngroșat.",
          alte: [
            "Sigmoid cu perete îngroșat și diverticuli. Lichid în toate cadranele, gaz liber sub diafragm și lângă sigmoid.",
            "Gaz liber sub diafragm și lângă sigmoid. Sigmoid cu diverticuli și perete îngroșat. Lichid în toate cadranele."
          ] }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [1, 2], sansa: 0.7, concludent: true, text: "Gaz sub hemidiafragmul drept.",
          alte: [
            "Gaz sub hemidiafragmul drept, o lamă subțire.",
            "Gaz sub hemidiafragmul drept, deasupra ficatului."
          ] },
        { stadii: [1, 2], sansa: 0.3, concludent: false, text: "Nu se vizualizează gaz liber." }
      ],
      abdomen: [
        { stadii: [1, 2], sansa: 0.55, concludent: true, text: "Gaz liber sub diafragm. Anse destinse.",
          alte: [
            "Anse destinse. Gaz liber sub diafragm.",
            "Gaz liber sub diafragm, în dreapta. Anse destinse."
          ] },
        { stadii: [1, 2], sansa: 0.45, concludent: false, text: "Nu se vizualizează gaz liber. Anse destinse.",
          alte: [
            "Anse destinse. Nu se vizualizează gaz liber.",
            "Anse destinse, pline cu gaz. Nu se vizualizează gaz liber în afara lor."
          ] }
      ]
    },
    radiografiiLegate: true,             // gazul văzut pe abdomen se vede și pe torace
    diagnosticAgravat: "Diverticulită acută perforată, cu peritonită generalizată",
    prezumtiv: { corect: "diverticulita", acceptabil: ["abdomen-acut", "peritonita"] },
    stabilizare: { sange: 0, factor: 0.7 },   // ca la ulcerul perforat: lichidele nu închid perforația
    internare: { pat: 0.45, ati: 0.4 },
    scor: {                              // stabil, agravat, critic: după agravare se operează
      internatFaraCT: 0.75,            // aprobat de autor, ca la contuzia hepatică
      internatNeoperat: [1, 0.1, 0.05],
      operat: [0.3, 1, 1],
      operatCuComplicatii: [0.15, 0.6, 0.6]
    },
    operatie: {
      nume: "Rezecție de sigmoid, cu anastomoză sau colostomă",
      tip: "mare",
      durata: 120,
      sange: 1,
      riscComplicatii: 0.35,             // aprobat de autor: 39–44% în studiile citate de ghidul WSES
      riscDeces: 0.05,
      postoperator: "pat",               // ca la ulcerul perforat: la ATI abia după agravare
      agravat: { nume: "Operație Hartmann (rezecție de sigmoid, cu colostomă)", postoperator: "ati" },
      critic: { nume: "Operație Hartmann (rezecție de sigmoid, cu colostomă)" }
    },
    riscDecesStadiu: [0, 0.07, 0.25],    // cu riscul de bază, 12% agravat, 30% critic
    ctHotaraste: true,                   // ecografia arată inflamația, dar nu exclude abcesul
    faraCT: "Tratamentul era potrivit, dar numai CT-ul arată dacă lângă intestin s-a adunat puroi și cât de departe a ajuns infecția.",
    // Primele două forme arată aproape la fel la sosire; diferența o face CT-ul. Peritonita se recunoaște de la examen.
    forme: [
      {
        id: "simpla",
        sansa: 0.7,                      // proporțiile formelor: aprobate de autor
        diagnostic: "Diverticulită acută sigmoidiană, necomplicată",
        sansaAgravare: 0.0005,           // aprobat de autor: pe secție, cam 1% până dimineața; complicații în prima lună la 2% (PMID 29038965)
        tratament: "conservator",
        scor: {                          // externatDupaCT: aprobat de autor; ghidurile acceptă tratamentul acasă
          externatDupaCT: 0.6, internatFaraCT: 0.75,
          internatNeoperat: [1, 0.1, 0.05],
          operat: [0.3, 1, 1],
          operatCuComplicatii: [0.15, 0.6, 0.6]
        },
        ecografie: [
          { stadii: [0], sansa: 0.85, concludent: true, text: "Sigmoid cu perete de 7 mm, dureros la compresia cu transductorul, cu grăsime hiperecogenă în jur. Nu se vizualizează o colecție, dar examinarea este limitată de gaze.",
            alte: [
              "Grăsime hiperecogenă în jurul sigmoidului, care are perete de 8 mm și este dureros la compresia cu transductorul. Nu se vizualizează o colecție, dar examinarea este limitată de gaze.",
              "Sigmoid cu perete de 6 mm, dureros la compresia cu transductorul. Grăsimea din jur este hiperecogenă. Nu se vizualizează o colecție, dar gazele limitează examinarea."
            ] },
          { stadii: [0], sansa: 0.15, concludent: false, text: "Fosa iliacă stângă este mascată de gaze. Fără lichid liber.",
            alte: [
              "Fără lichid liber. Fosa iliacă stângă este mascată de gaze.",
              "Gazele maschează fosa iliacă stângă. Fără lichid liber."
            ] }
        ],
        ct: [
          { stadii: [0], sansa: 0.95, concludent: true, text: "Sigmoid cu diverticuli și perete îngroșat pe 8 cm, cu grăsime infiltrată în jur. Fără colecție, fără gaz liber.",
            alte: [
              "Grăsime infiltrată în jurul sigmoidului, care are diverticuli și perete îngroșat pe 6 cm. Fără colecție, fără gaz liber.",
              "Sigmoid cu perete îngroșat pe 10 cm și diverticuli. Grăsimea din jur este infiltrată. Fără gaz liber, fără colecție."
            ] },
          { stadii: [0], sansa: 0.05, concludent: false, text: "Sigmoid cu diverticuli. Grăsimea din jur este ușor infiltrată, greu de apreciat din cauza artefactelor de mișcare. Fără gaz liber.",
            alte: [
              "Grăsimea din jurul sigmoidului este ușor infiltrată, greu de apreciat din cauza artefactelor de mișcare. Diverticuli pe sigmoid. Fără gaz liber.",
              "Sigmoid cu diverticuli. Din cauza artefactelor de mișcare, grăsimea din jur, ușor infiltrată, este greu de apreciat. Fără gaz liber."
            ] }
        ],
        ctNativ: [
          { stadii: [0], sansa: 0.85, concludent: true, text: "Sigmoid cu diverticuli și perete îngroșat pe 8 cm, cu grăsime infiltrată în jur. Fără colecție, fără gaz liber.",
            alte: [
              "Grăsime infiltrată în jurul sigmoidului, care are diverticuli și perete îngroșat pe 6 cm. Fără colecție, fără gaz liber.",
              "Sigmoid cu perete îngroșat pe 10 cm și diverticuli. Grăsimea din jur este infiltrată. Fără gaz liber, fără colecție."
            ] },
          { stadii: [0], sansa: 0.15, concludent: false, text: "Sigmoid cu diverticuli. Grăsimea din jur este ușor infiltrată. Fără gaz liber.",
            alte: [
              "Grăsimea din jurul sigmoidului este ușor infiltrată. Diverticuli pe sigmoid. Fără gaz liber.",
              "Sigmoid cu diverticuli, cu grăsime ușor infiltrată în jur. Fără gaz liber."
            ] }
        ],
        lectie: "Durerea în fosa iliacă stângă, cu febră și CRP crescut, duce spre diverticulită, dar examenul singur greșește des, iar forma o arată CT-ul. Forma necomplicată nu se operează. Dacă durerea se întinde, iar tensiunea scade, intestinul s-a perforat, iar atunci operația este urgentă. La pacienții cu imunitate bună, fără alte boli grave și fără semne de infecție generală, antibioticele nu sunt obligatorii, iar ghidurile acceptă și tratamentul acasă, cu reevaluare. În gardă, internarea rămâne alegerea mai sigură. Un CRP de peste 150 mg/L ridică bănuiala unei complicații."
      },
      {
        id: "abces",
        sansa: 0.18,
        diagnostic: "Diverticulită acută perforată, cu abces pericolic",
        sansaAgravare: 0.005,            // aprobat de autor: pe secție, 8–10% până dimineața; operație de urgență la 13,9% în toată internarea (PMID 37385866)
        tratament: "conservator",
        stadii: [{ semne: { AV: 98, temp: 38.5 } }],
        analize: [                       // diferă doar la pacientul stabil
          { nume: "Leucocite", valori: [[12500, 19000], [14000, 22000], [17000, 28000]] },
          { nume: "CRP", valori: [[90, 290], [150, 320], [220, 400]] }
        ],
        ecografie: [                     // ecografia găsește complicațiile la 58% (PMID 40088707)
          { stadii: [0], sansa: 0.55, concludent: true, arataForma: true, text: "Sigmoid cu perete de 7 mm. Lângă el, o colecție de 3 cm, cu gaz în interior.",
            alte: [
              "Lângă sigmoid, o colecție de 3,5 cm, cu gaz în interior. Sigmoidul are perete de 8 mm.",
              "Sigmoid cu perete de 6 mm. Lângă el, o colecție de 2,5 cm, în interiorul căreia este gaz."
            ] },
          { stadii: [0], sansa: 0.3, concludent: true, text: "Sigmoid cu perete de 7 mm, dureros la compresia cu transductorul, cu grăsime hiperecogenă în jur. Nu se vizualizează o colecție, dar examinarea este limitată de gaze.",
            alte: [
              "Grăsime hiperecogenă în jurul sigmoidului, care are perete de 8 mm și este dureros la compresia cu transductorul. Nu se vizualizează o colecție, dar examinarea este limitată de gaze.",
              "Sigmoid cu perete de 6 mm, dureros la compresia cu transductorul. Grăsimea din jur este hiperecogenă. Nu se vizualizează o colecție, dar gazele limitează examinarea."
            ] },
          { stadii: [0], sansa: 0.15, concludent: false, text: "Fosa iliacă stângă este mascată de gaze. Fără lichid liber.",
            alte: [
              "Fără lichid liber. Fosa iliacă stângă este mascată de gaze.",
              "Gazele maschează fosa iliacă stângă. Fără lichid liber."
            ] }
        ],
        ct: [
          { stadii: [0], sansa: 0.95, concludent: true, text: "Sigmoid cu diverticuli și perete îngroșat. Lângă el, o colecție de 3 cm, cu gaz în interior și margine care captează contrastul. Fără gaz liber, fără lichid în restul abdomenului.",
            alte: [
              "Lângă sigmoid, o colecție de 3,5 cm, cu gaz în interior și margine care captează contrastul. Sigmoid cu perete îngroșat și diverticuli. Fără gaz liber, fără lichid în restul abdomenului.",
              "Sigmoid cu diverticuli și perete îngroșat. Lângă el, o colecție de 2,5 cm. Are gaz în interior, iar marginea ei captează contrastul. Fără lichid în restul abdomenului, fără gaz liber."
            ] },
          { stadii: [0], sansa: 0.05, concludent: false, text: "Sigmoid cu diverticuli. Grăsimea din jur este ușor infiltrată, greu de apreciat din cauza artefactelor de mișcare. Fără gaz liber.",
            alte: [
              "Grăsimea din jurul sigmoidului este ușor infiltrată, greu de apreciat din cauza artefactelor de mișcare. Diverticuli pe sigmoid. Fără gaz liber.",
              "Sigmoid cu diverticuli. Din cauza artefactelor de mișcare, grăsimea din jur, ușor infiltrată, este greu de apreciat. Fără gaz liber."
            ] }
        ],
        ctNativ: [
          { stadii: [0], sansa: 0.75, concludent: true, text: "Sigmoid cu diverticuli și perete îngroșat. Lângă el, o colecție de 3 cm, cu gaz în interior. Fără gaz liber, fără lichid în restul abdomenului.",
            alte: [
              "Lângă sigmoid, o colecție de 3,5 cm, cu gaz în interior. Sigmoid cu perete îngroșat și diverticuli. Fără gaz liber, fără lichid în restul abdomenului.",
              "Sigmoid cu diverticuli și perete îngroșat. Lângă el, o colecție de 2,5 cm, în interiorul căreia este gaz. Fără lichid în restul abdomenului, fără gaz liber."
            ] },
          { stadii: [0], sansa: 0.25, concludent: false, text: "Sigmoid cu diverticuli și perete îngroșat. Lângă el, o zonă densă care poate fi o colecție sau o ansă. Fără gaz liber.",
            alte: [
              "Lângă sigmoid, o zonă densă care poate fi o colecție sau o ansă. Sigmoid cu perete îngroșat și diverticuli. Fără gaz liber.",
              "Sigmoid cu diverticuli și perete îngroșat. Fără gaz liber. Alături, o zonă densă: poate fi o colecție sau o ansă."
            ] }
        ],
        scor: {                          // operat: aprobat de autor; decese 12,1% la operația de la început, 1,1% fără ea (PMID 27741423)
          internatFaraCT: 0.75,
          internatNeoperat: [1, 0.1, 0.05],
          operat: [0.3, 1, 1],
          operatCuComplicatii: [0.15, 0.6, 0.6]
        },
        lectie: "O perforație mică poate rămâne acoperită, cu un abces lângă colon. Până la 4–5 cm, abcesul se tratează întâi cu antibiotice, sub supraveghere, fără operație. Unul mai mare se drenează prin piele, unde este posibil. La cam unul din cinci pacienți tratamentul nu reușește, iar o parte dintre ei ajung la operație. Durerea care se întinde, apărarea generalizată sau tensiunea care scade o cer de urgență. După vindecare urmează colonoscopia, pentru că un cancer de colon poate arăta la fel."
      },
      {
        id: "peritonita",
        sansa: 0.12,
        diagnostic: "Diverticulită acută perforată, cu peritonită generalizată",
        sansaAgravare: 0.09,             // 53% în 4 ore, aproape ca la ulcerul perforat
        ctHotaraste: false,              // abdomenul și gazul liber ajung pentru operație
        formaDinSemne: "din examenul abdomenului",
        motiv: [
          "Durere în fosa iliacă stângă de două zile. De 6 ore, durere abdominală violentă, generalizată, cu frisoane.",
          "Durere în fosa iliacă stângă de trei zile. De câteva ore, durere abdominală foarte intensă, generalizată, cu o vărsătură.",
        "De o zi, durere în fosa iliacă stângă, cu febră. Acum 4 ore a devenit brusc foarte intensă și s-a generalizat."
        ],
        indiciu: {
          intai: ["rx", "ct"], rx: ["torace", "abdomen"],
          context: "Durerea a început în stânga, jos, dar acum tot abdomenul este tare. Așa se întâmplă când un intestin inflamat se rupe, iar conținutul lui ajunge în abdomen.",
          neclar: "Un abdomen atât de tare cântărește mai mult decât o imagine neclară.",
          ctNeclar: null,
          tratament: "Infecția s-a întins în tot abdomenul, iar antibioticele singure nu ajung. Porțiunea bolnavă de intestin trebuie scoasă prin operație, cât mai repede."
        },
        stadii: [{ semne: { TA: "120/70", AV: 112, temp: 38.5, SpO2: 96 }, examen: "Contractură generalizată, mai dureroasă în fosa iliacă stângă. Abdomen fără zgomote intestinale.",
          examenAlte: [
            "Abdomen fără zgomote intestinale, cu contractură generalizată, mai dureroasă în fosa iliacă stângă.",
            "Contractură generalizată, cu durere maximă în fosa iliacă stângă. Abdomen fără zgomote intestinale."
          ] }],
        analize: [
          { nume: "Leucocite", valori: [[12500, 20000], [14000, 22000], [17000, 28000]] },
          { nume: "CRP", valori: [[130, 300], [150, 320], [220, 400]] },
          { nume: "Lactat", valori: [[1.4, 3], [2.4, 4.4], [4.4, 9]] }
        ],
        ecografie: [
          { stadii: [0], sansa: 0.4, concludent: true, gazLiber: true, text: "Gaz liber anterior de ficat și lichid ecogen între anse.",
            alte: [
              "Lichid ecogen între anse și gaz liber anterior de ficat.",
              "Gaz liber anterior de ficat. Între anse, lichid ecogen."
            ] },
          { stadii: [0], sansa: 0.6, concludent: false, text: "Lichid ecogen între anse, fără o cauză vizibilă. Examinare limitată de gaze.",
            alte: [
              "Examinare limitată de gaze. Lichid ecogen între anse, fără o cauză vizibilă.",
              "Lichid ecogen între anse. Cauza nu se vizualizează, iar gazele limitează examinarea."
            ] }
        ],
        ct: [
          { stadii: [0], sansa: 0.85, concludent: true, text: "Gaz liber sub diafragm și lângă sigmoid, lichid în toate cadranele. Sigmoid cu diverticuli și perete îngroșat.",
            alte: [
              "Sigmoid cu perete îngroșat și diverticuli. Lichid în toate cadranele, gaz liber sub diafragm și lângă sigmoid.",
              "Gaz liber sub diafragm și lângă sigmoid. Sigmoid cu diverticuli și perete îngroșat. Lichid în toate cadranele."
            ] },
          { stadii: [0], sansa: 0.15, concludent: true, faraGaz: true, text: "Lichid în toate cadranele și bule de gaz lângă sigmoid, fără gaz sub diafragm. Sigmoid cu diverticuli și perete îngroșat.",
            alte: [
              "Bule de gaz lângă sigmoid și lichid în toate cadranele, fără gaz sub diafragm. Sigmoid cu perete îngroșat și diverticuli.",
              "Sigmoid cu diverticuli și perete îngroșat. Lichid în toate cadranele și bule de gaz lângă sigmoid, fără gaz sub diafragm."
            ] }   // aprobat de autor; ultima, ca să se potrivească cu radiografia fără gaz
        ],
        ctNativ: [
          { stadii: [0], sansa: 0.85, concludent: true, text: "Gaz liber sub diafragm și lângă sigmoid, lichid în toate cadranele. Sigmoid cu diverticuli și perete îngroșat.",
            alte: [
              "Sigmoid cu perete îngroșat și diverticuli. Lichid în toate cadranele, gaz liber sub diafragm și lângă sigmoid.",
              "Gaz liber sub diafragm și lângă sigmoid. Sigmoid cu diverticuli și perete îngroșat. Lichid în toate cadranele."
            ] },
          { stadii: [0], sansa: 0.15, concludent: true, faraGaz: true, text: "Lichid în toate cadranele și bule de gaz lângă sigmoid, fără gaz sub diafragm. Sigmoid cu diverticuli și perete îngroșat.",
            alte: [
              "Bule de gaz lângă sigmoid și lichid în toate cadranele, fără gaz sub diafragm. Sigmoid cu perete îngroșat și diverticuli.",
              "Sigmoid cu diverticuli și perete îngroșat. Lichid în toate cadranele și bule de gaz lângă sigmoid, fără gaz sub diafragm."
            ] }   // aprobat de autor; ultima, ca să se potrivească cu radiografia fără gaz
        ],
        radiografii: {
          torace: [
            { stadii: [0], sansa: 0.55, concludent: true, text: "Gaz sub hemidiafragmul drept.",
              alte: [
                "Gaz sub hemidiafragmul drept, o lamă subțire.",
                "Gaz sub hemidiafragmul drept, deasupra ficatului."
              ] },
            { stadii: [0], sansa: 0.45, concludent: false, text: "Nu se vizualizează gaz liber." },
            { stadii: [1, 2], sansa: 0.7, concludent: true, text: "Gaz sub hemidiafragmul drept.",
              alte: [
                "Gaz sub hemidiafragmul drept, o lamă subțire.",
                "Gaz sub hemidiafragmul drept, deasupra ficatului."
              ] },
            { stadii: [1, 2], sansa: 0.3, concludent: false, text: "Nu se vizualizează gaz liber." }
          ],
          abdomen: [
            { stadii: [0], sansa: 0.4, concludent: true, text: "Gaz liber sub diafragm.",
              alte: [
                "Gaz liber sub diafragm, în dreapta.",
                "Gaz liber sub diafragm, în cantitate mică."
              ] },
            { stadii: [0], sansa: 0.6, concludent: false, text: "Nu se vizualizează gaz liber." },
            { stadii: [1, 2], sansa: 0.55, concludent: true, text: "Gaz liber sub diafragm. Anse destinse.",
              alte: [
                "Anse destinse. Gaz liber sub diafragm.",
                "Gaz liber sub diafragm, în dreapta. Anse destinse."
              ] },
            { stadii: [1, 2], sansa: 0.45, concludent: false, text: "Nu se vizualizează gaz liber. Anse destinse.",
              alte: [
                "Anse destinse. Nu se vizualizează gaz liber.",
                "Anse destinse, pline cu gaz. Nu se vizualizează gaz liber în afara lor."
              ] }
          ]
        },
        internare: { pat: 0.9, ati: 0.75 },
        scor: {},                        // operația este tratamentul corect în orice stadiu: punctele generale
        lectie: "Diverticulita perforată cu peritonită generalizată se operează de urgență, cu echipa completă. La pacientul instabil sau cu multe boli, operația potrivită este Hartmann: se scoate sigmoidul și se face colostomă. La cel stabil, ghidurile acceptă și refacerea continuității intestinului în aceeași operație, cu sau fără o stomă de protecție. Radiografia poate să nu arate gazul liber, deci nu exclude perforația."
      }
    ]
  },

  // Cerut de autor (02.01.2027): icterul chirurgical, cu două cauze, calculul din coledoc și tumora. Întâi se desparte de hepatită, apoi se caută angiocolita.
  {
    id: "icter-obstructiv",
    // Aprobat de autor (02.01.2027): valorile și textele celor trei pacienți. Cererea lui: cele două cauze, departajarea de hepatită și operația de urgență la angiocolită.
    // Aprobate de autor (02.01.2027): indiciul și lecțiile de la icterul obstructiv.
    indiciu: {
      intai: ["analize", "eco", "ct"],
      context: "Ochii sunt galbeni pentru că bilirubina se adună în sânge. Fie este bolnav ficatul, iar atunci nu se operează, fie bila nu se mai poate scurge, iar atunci boala ține de chirurgie. Analizele și ecografia arată care dintre ele este.",
      tratament: {
        supraveghere: "Căile biliare sunt blocate, dar pacientul nu are febră și este stabil. O operație făcută în grabă nu l-ar ajuta: se internează pe secție, iar blocajul se rezolvă programat, după ce cauza este lămurită.",
        instabil: "Bila blocată s-a infectat, iar antibioticele singure nu ajung. Căile biliare trebuie golite prin operație, cât mai repede."
      }
    },
    varsta: [38, 80],
    gravitate: 1,
    tratament: "conservator",
    motiv: [
      "Dureri colicative în hipocondrul drept, de trei zile. De ieri, icter scleral și urină hipercromă.",
      "Durere postprandială în hipocondrul drept, de două zile. Urină hipercromă și scaune acolice.",
    "De două zile, dureri colicative în hipocondrul drept, cu greață. Azi au apărut icterul scleral și urina hipercromă."
    ],
    stadii: [
      {
        semne: { TA: "130/80", AV: 84, temp: 37.1, SpO2: 98 },
        examen: "Hipocondru drept sensibil, fără apărare. Sclere icterice.",
          examenAlte: [
            "Sclere icterice. Hipocondrul drept este sensibil, fără apărare.",
            "Fără apărare, dar hipocondrul drept este sensibil. Sclere icterice."
          ],
        sansaAgravare: 0.006             // înlocuită la tumori; 4,7% în 4 ore
      },
      {
        semne: { TA: "105/60", AV: 116, temp: 39.0, SpO2: 95 },
        examen: "Icter, frisoane. Hipocondru drept foarte dureros, cu apărare discretă. Stare generală alterată.",
          examenAlte: [
            "Stare generală alterată, icter, frisoane. Hipocondrul drept este foarte dureros, cu apărare discretă.",
            "Icter, frisoane, stare generală alterată. Apărare discretă în hipocondrul drept, care este foarte dureros."
          ],
        sansaAgravare: 0.045             // 31% în 4 ore
      },
      {
        semne: { TA: "80/45", AV: 134, temp: 39.6, SpO2: 91 },
        examen: "Icter intens, confuzie, extremități reci, oligurie. Hipocondru drept foarte dureros.",
          examenAlte: [
            "Confuzie, oligurie, extremități reci. Icter intens. Hipocondrul drept este foarte dureros.",
            "Icter intens. Hipocondru drept foarte dureros. Extremități reci, oligurie, confuzie."
          ],
        sansaAgravare: 0.07              // 44% în 4 ore
      }
    ],
    investigatie: {
      analize: [
        { nume: "Bilirubină totală", valori: [[3.2, 9], [5, 13], [7, 18]] },
        { nume: "Bilirubină directă", valori: [[0.65, 0.85], [0.65, 0.85], [0.6, 0.8]] },
        { nume: "Bilirubină în urină", valori: [[1.6, 3], [2, 3], [2.5, 3]] },
        { nume: "AST", valori: [[60, 560], [90, 600], [120, 700]] },   // aprobat de autor: peste 500 la o treime dintre pacienți (PMID 37269372)
        { nume: "ALT", valori: [[80, 640], [110, 680], [140, 760]] },
        { nume: "GGT", valori: [[260, 900], [300, 1000], [300, 1000]] },
        { nume: "Fosfatază alcalină", valori: [[210, 500], [230, 560], [240, 600]] },
        { nume: "INR", valori: [[1, 1.4], [1.1, 1.7], [1.4, 2.4]] },
        { nume: "Leucocite", valori: [[6500, 11500], [14000, 22000], [17000, 30000]] },
        { nume: "CRP", valori: [[5, 40], [100, 260], [180, 360]] },
        { nume: "Lactat", valori: [[0.8, 2], [2.2, 4.2], [4.4, 9]] },
        // Aprobat de autor: la pacientul stabil, ca la toți; după agravare, ca la angiocolită
        { nume: "Uree", valori: [[18, 45], [40, 95], [70, 160]] },
        { nume: "Creatinină", valori: [[0.6, 1.2], [1.1, 2.2], [1.8, 3.8]] }
      ],
      ecografie: [], ct: [], ctNativ: []   // imaginile țin de cauză: sunt la forme
    },
    sonde: {
      urinara: { rezultat: ["Urină hipercromă, aproximativ 60 ml pe oră.", "Urină hipercromă, aproximativ 30 ml pe oră.", "Urină hipercromă, sub 15 ml pe oră."] }
    },
    prezumtiv: { corect: "icter-obstructiv", acceptabil: ["abdomen-acut"], agravat: { corect: "angiocolita", acceptabil: ["abdomen-acut", "icter-obstructiv"] } },
    stabilizare: { sange: 0, factor: 0.7 },   // lichidele nu golesc bila infectată
    internare: { pat: 0.5, ati: 0.45 },
    scor: {
      internatNeoperat: [1, 0.1, 0.05],
      operat: [0.6, 1, 1],
      operatCuComplicatii: [0.35, 0.6, 0.6]
    },
    operatie: {
      nume: "Coledocotomie cu extragerea calculului, colecistectomie și drenaj Kehr",
      tip: "mare",
      durata: 120,
      sange: 0,
      riscComplicatii: 0.20,             // 20% la operația deschisă, decese 1% (Cochrane, PMC6464772)
      riscDeces: 0.02,
      postoperator: "pat",
      // aprobat de autor: la pacientul instabil se golește doar calea biliară (Ghidul Tokyo 2007)
      agravat: { nume: "Coledocotomie de decompresie, cu drenaj Kehr", durata: 75, postoperator: "ati" },
      critic: { nume: "Coledocotomie de decompresie, cu drenaj Kehr", durata: 60 }
    },
    riscDecesStadiu: [0, 0.08, 0.28],    // cu riscul de bază, 10% agravat, 30% critic: 32% la angiocolita severă operată de urgență (PMID 1584258)
    forme: [
      {
        id: "litiaza",
        sansa: 0.6,
        diagnostic: "Icter obstructiv prin litiază coledociană",
        diagnosticAgravat: "Angiocolită acută, după un icter prin litiază coledociană",
        ecografie: OBSTACOL.calcul.ecografie, ct: OBSTACOL.calcul.ct, ctNativ: OBSTACOL.calcul.ctNativ,
        lectie: "La orice pacient icteric, întâi se află dacă boala este a ficatului sau a căilor biliare. Transaminazele de peste zece ori normalul, cu căi biliare nedilatate, arată spre hepatită. Fosfataza alcalină și GGT mult crescute și căile biliare dilatate arată o obstrucție; bilirubina directă crește în amândouă, iar la un calcul pot crește mult și transaminazele. Ecografia vede mai ușor dilatarea decât calculul. Fără febră, pacientul se internează, iar calculul se extrage programat, endoscopic (ERCP) sau chirurgical. Febra cu frisoane înseamnă angiocolită și schimbă urgența."
      },
      {
        id: "pancreas",
        sansa: 0.32,                     // proporțiile formelor: aprobate de autor
        diagnostic: "Icter obstructiv prin tumoră de cap de pancreas",
        diagnosticAgravat: "Angiocolită acută, după un icter prin tumoră de cap de pancreas",
        varsta: [55, 82],
        motiv: [
          "Icter scleral și urină hipercromă de două săptămâni, fără durere. Scădere ponderală de 8 kg în trei luni.",
          "Prurit generalizat, scaune acolice și o durere dorsală surdă, de trei săptămâni. Colorație icterică a tegumentului, instalată treptat.",
        "De trei săptămâni, icter scleral și colorație icterică a tegumentului, instalate treptat, fără durere. Inapetență, scaune acolice și scădere ponderală de 6 kg în două luni."
        ],
        sansaAgravare: 0.0015,           // 1,2% în 4 ore
        stadii: [{ semne: { AV: 80, temp: 36.8 }, examen: "Icter intens, leziuni de grataj. Abdomen suplu. Sub rebordul costal drept se palpează colecistul mărit, nedureros.",
          examenAlte: [
            "Leziuni de grataj, icter intens. Sub rebordul costal drept se palpează colecistul mărit, nedureros. Abdomen suplu.",
            "Icter intens. Abdomen suplu. Colecistul mărit, nedureros, se palpează sub rebordul costal drept. Leziuni de grataj."
          ] }],
        analize: [
          { nume: "Bilirubină totală", valori: [[9, 22], [11, 24], [13, 28]] },
          { nume: "AST", valori: [[50, 220], [80, 300], [110, 450]] },
          { nume: "ALT", valori: [[60, 260], [90, 340], [120, 480]] },
          { nume: "GGT", valori: [[400, 1400], [400, 1400], [400, 1400]] },
          { nume: "Fosfatază alcalină", valori: [[300, 850], [300, 850], [300, 850]] },
          { nume: "INR", valori: [[1.1, 1.7], [1.2, 1.9], [1.5, 2.6]] },
          { nume: "Glicemie", valori: [[95, 220], [110, 250], [120, 280]] },
          { nume: "D-dimeri", valori: [[400, 2200], [900, 4000], [1800, 8000]] }
        ],
        ecografie: OBSTACOL.pancreas.ecografie, ct: OBSTACOL.pancreas.ct, ctNativ: OBSTACOL.pancreas.ctNativ,
        contrastNecesar: OBSTACOL.contrast, contrastDoarStabil: true,   // după agravare se face doar drenaj
        scor: { internatNeoperat: [1, 0.1, 0.05], operat: [0.2, 1, 1], operatCuComplicatii: [0.1, 0.6, 0.6] },
        operatie: {
          nume: "Derivație biliodigestivă, fără pregătire și fără stadializare",
          stabil: { riscComplicatii: 0.30, riscDeces: 0.08 },   // aprobat de autor (PMID 7996958)
          agravat: { nume: "Drenaj biliar extern de urgență", durata: 90, postoperator: "ati" },
          critic: { nume: "Drenaj biliar extern de urgență", durata: 90 }
        },
        lectie: "Icterul fără durere, care se accentuează, cu slăbire și un colecist mărit, nedureros, arată spre o tumoră care blochează calea biliară. Colecistul palpabil ajută când există, dar lipsește la mulți pacienți. Nu este o operație de noapte. Urmează CT-ul cu contrast, corectarea coagulării cu vitamina K și o hotărâre luată în echipă. Înaintea operației pentru tumoră, drenajul biliar de rutină, cu stent de plastic, a adus mai multe complicații decât operația făcută devreme; el rămâne pentru angiocolită, pentru o operație care se amână și, după unele ghiduri, pentru o bilirubină de peste 15 mg/dL."
      },
      {
        id: "cale-biliara",
        sansa: 0.08,
        diagnostic: "Icter obstructiv prin colangiocarcinom distal",
        diagnosticAgravat: "Angiocolită acută, după un icter prin colangiocarcinom distal",
        varsta: [55, 82],
        motiv: [
          "Icter scleral și prurit generalizat, de două săptămâni, fără durere. Scaune acolice.",
          "Colorație icterică a tegumentului, tot mai intensă, de trei săptămâni, fără durere și fără febră. Urină hipercromă, inapetență.",
        "De câteva săptămâni, prurit tot mai intens, urmat de colorație icterică a tegumentului. Urină hipercromă, fără durere și fără febră."
        ],
        sansaAgravare: 0.0015,
        stadii: [{ semne: { AV: 80, temp: 36.8 }, examen: "Icter intens, leziuni de grataj. Abdomen suplu. Sub rebordul costal drept se palpează colecistul mărit, nedureros.",
          examenAlte: [
            "Leziuni de grataj, icter intens. Sub rebordul costal drept se palpează colecistul mărit, nedureros. Abdomen suplu.",
            "Icter intens. Abdomen suplu. Colecistul mărit, nedureros, se palpează sub rebordul costal drept. Leziuni de grataj."
          ] }],
        analize: [
          { nume: "Bilirubină totală", valori: [[9, 22], [11, 24], [13, 28]] },
          { nume: "AST", valori: [[50, 220], [80, 300], [110, 450]] },
          { nume: "ALT", valori: [[60, 260], [90, 340], [120, 480]] },
          { nume: "GGT", valori: [[400, 1400], [400, 1400], [400, 1400]] },
          { nume: "Fosfatază alcalină", valori: [[300, 850], [300, 850], [300, 850]] },
          { nume: "INR", valori: [[1.1, 1.7], [1.2, 1.9], [1.5, 2.6]] },
          { nume: "D-dimeri", valori: [[400, 2200], [900, 4000], [1800, 8000]] }
        ],
        ecografie: OBSTACOL.cale.ecografie, ct: OBSTACOL.cale.ct, ctNativ: OBSTACOL.cale.ctNativ,
        contrastNecesar: OBSTACOL.contrast, contrastDoarStabil: true,   // după agravare se face doar drenaj
        scor: { internatNeoperat: [1, 0.1, 0.05], operat: [0.2, 1, 1], operatCuComplicatii: [0.1, 0.6, 0.6] },
        operatie: {
          nume: "Derivație biliodigestivă, fără pregătire și fără stadializare",
          stabil: { riscComplicatii: 0.30, riscDeces: 0.08 },   // aprobat de autor (PMID 7996958)
          agravat: { nume: "Drenaj biliar extern de urgență", durata: 90, postoperator: "ati" },
          critic: { nume: "Drenaj biliar extern de urgență", durata: 90 }
        },
        lectie: "O tumoră a căii biliare dă același icter fără durere ca una de pancreas. La CT, calea biliară este dilatată până la un punct, fără calcul și fără masă în pancreas. Când nu se vede nicio piatră, o îngustare a căii biliare se socotește tumoră până la proba contrarie. Operația se hotărăște programat, după imagini cu contrast, într-un centru cu experiență."
      }
    ]
  },

  // Cerută de autor (02.01.2027): icterul obstructiv care vine deja infectat se operează de urgență.
  {
    id: "angiocolita",
    // Aprobat de autor (02.01.2027): valorile și textele celor trei pacienți. Hotărârea lui: intervenția chirurgicală de urgență.
    // Aprobate de autor (02.01.2027): indiciul și lecțiile de la angiocolită.
    indiciu: {
      intai: ["eco", "ct"],
      context: "Trei semne contează împreună: febra cu frisoane, durerea de sub coastele drepte și ochii galbeni. Așa arată de obicei o bilă care nu se mai scurge și s-a infectat. Ecografia arată dacă este blocată.",
      tratament: "Bila blocată s-a infectat, iar infecția trece repede în sânge. Antibioticele singure nu ajung: căile biliare trebuie golite prin operație, cât mai repede."
    },
    varsta: [45, 84],
    gravitate: 2,
    motiv: [
      "Febră cu frisoane, durere în hipocondrul drept și icter scleral, de o zi.",
      "Durere în hipocondrul drept de două zile. De câteva ore, frisoane intense și urină hipercromă.",
    "De 12 ore, frisoane și febră. Durere sub rebordul costal drept și icter scleral, observat de familie."
    ],
    stadii: [
      {
        semne: { TA: "120/70", AV: 106, temp: 38.9, SpO2: 96 },
        examen: "Sclere icterice, frisoane. Hipocondru drept dureros, cu apărare discretă. Restul abdomenului este suplu.",
          examenAlte: [
            "Hipocondrul drept este dureros, cu apărare discretă. Sclere icterice, frisoane. În rest, abdomenul este suplu.",
            "Frisoane, sclere icterice. Apărare discretă și durere în hipocondrul drept. Restul abdomenului este suplu."
          ],
        sansaAgravare: 0.025             // aprobat de autor: 18% în 4 ore; forma severă la 20% dintre cei cu calculi (PMID 7362292)
      },
      {
        semne: { TA: "95/55", AV: 122, temp: 39.4, SpO2: 94 },
        examen: "Icter, frisoane, somnolență ușoară. Hipocondru drept foarte dureros, cu apărare.",
          examenAlte: [
            "Somnolență ușoară, icter, frisoane. Hipocondrul drept este foarte dureros, cu apărare.",
            "Icter, frisoane. Apărare în hipocondrul drept, care este foarte dureros. Somnolență ușoară."
          ],
        sansaAgravare: 0.06              // 39% în 4 ore
      },
      {
        semne: { TA: "80/45", AV: 136, temp: 39.7, SpO2: 91 },
        examen: "Icter intens, confuzie, extremități marmorate, oligurie. Hipocondru drept foarte dureros.",
          examenAlte: [
            "Extremități marmorate, oligurie, confuzie. Icter intens. Hipocondrul drept este foarte dureros.",
            "Icter intens. Hipocondru drept foarte dureros. Confuzie, oligurie, extremități marmorate."
          ],
        sansaAgravare: 0.08              // 49% în 4 ore
      }
    ],
    investigatie: {
      analize: [
        { nume: "Bilirubină totală", valori: [[3.5, 11], [5, 13], [7, 18]] },
        { nume: "Bilirubină directă", valori: [[0.65, 0.85], [0.65, 0.85], [0.6, 0.8]] },
        { nume: "Bilirubină în urină", valori: [[1.6, 3], [2, 3], [2.5, 3]] },
        { nume: "AST", valori: [[80, 440], [90, 440], [120, 600]] },
        { nume: "ALT", valori: [[100, 520], [110, 520], [140, 650]] },
        { nume: "GGT", valori: [[300, 1000], [300, 1000], [300, 1000]] },
        { nume: "Fosfatază alcalină", valori: [[220, 560], [230, 560], [240, 600]] },
        { nume: "INR", valori: [[1, 1.5], [1.2, 1.8], [1.5, 2.6]] },
        { nume: "Leucocite", valori: [[13000, 21000], [15000, 25000], [17000, 30000]] },
        { nume: "CRP", valori: [[80, 220], [120, 280], [180, 360]] },
        { nume: "Lactat", valori: [[1.2, 2.6], [2.4, 4.4], [4.4, 9]] },
        // Aprobat de autor: rinichii suferă repede (PMID 42921458, 35421169, 40486199); sub 3 cât e stabil, deci CT-ul cu contrast nu se blochează
        { nume: "Uree", valori: [[20, 55], [40, 95], [70, 160]] },
        { nume: "Creatinină", valori: [[0.7, 1.4], [1.1, 2.2], [1.8, 3.8]] },
        { nume: "NT-proBNP", valori: [[50, 500], [120, 1200], [250, 4000]] },   // ca la colecistita acută
        { nume: "D-dimeri", valori: [[300, 1500], [600, 2800], [1500, 6500]] }
      ],
      ecografie: [], ct: [], ctNativ: []   // imaginile țin de cauză: sunt la forme
    },
    sonde: {
      urinara: { rezultat: ["Urină hipercromă, aproximativ 50 ml pe oră.", "Urină hipercromă, aproximativ 25 ml pe oră.", "Urină hipercromă, sub 10 ml pe oră."] }
    },
    prezumtiv: { corect: "angiocolita", acceptabil: ["abdomen-acut", "icter-obstructiv"] },
    stabilizare: { sange: 0, factor: 0.7 },
    internare: { pat: 0.4, ati: 0.35 },  // aprobat de autor: internat, cam o treime se agravează până dimineața; antibioticele ajută, dar nu golesc bila
    operatie: {
      nume: "Coledocotomie cu extragerea calculului, colecistectomie și drenaj Kehr",
      tip: "mare",
      durata: 120,
      sange: 0,
      riscComplicatii: 0.25,
      riscDeces: 0.04,
      postoperator: "pat",
      // aprobat de autor: la pacientul instabil se golește doar calea biliară (Ghidul Tokyo 2007)
      agravat: { nume: "Coledocotomie de decompresie, cu drenaj Kehr", durata: 75, postoperator: "ati" },
      critic: { nume: "Coledocotomie de decompresie, cu drenaj Kehr", durata: 60 }
    },
    riscDecesStadiu: [0, 0.10, 0.28],    // cu riscul de bază, 14% agravat, 32% critic (PMID 1584258: 32% la angiocolita severă operată de urgență)
    forme: [
      {
        id: "litiaza",
        sansa: 0.85,
        diagnostic: "Angiocolită acută prin litiază coledociană",
        analize: [                       // aprobat de autor, ca la icterul prin calcul
          { nume: "AST", valori: [[80, 560], [90, 600], [120, 700]] },
          { nume: "ALT", valori: [[100, 640], [110, 680], [140, 760]] }
        ],
        ecografie: OBSTACOL.calcul.ecografie, ct: DILATATE(OBSTACOL.calcul.ct), ctNativ: DILATATE(OBSTACOL.calcul.ctNativ),
        lectie: "Febra cu frisoane, icterul și durerea în hipocondrul drept formează triada lui Charcot. La cei mai mulți pacienți ea nu este completă, mai ales la vârstnici: lipsa durerii sau a icterului nu exclude angiocolita. Dacă se adaugă tensiune mică și confuzie, infecția a trecut în sânge. Bila infectată trebuie evacuată: antibioticele singure ajung doar la formele ușoare. Unde există, drenajul endoscopic (ERCP) este prima alegere: într-un studiu din 1992, la angiocolita severă au murit 10% dintre pacienți, față de 32% după operația de urgență. Spitalul din joc nu îl are, deci se operează cât pacientul este încă stabil. La cel instabil se pune doar drenul; calculul și vezica biliară rămân pentru mai târziu."
      },
      {
        id: "tumora",
        sansa: 0.15,
        diagnostic: "Angiocolită acută prin tumoră de cap de pancreas",
        varsta: [55, 84],
        motiv: [
          "Colorație icterică a tegumentului de trei săptămâni, cu prurit. De ieri, febră cu frisoane și durere în hipocondrul drept. Scădere ponderală de 8 kg.",
        "De două săptămâni, colorație icterică a tegumentului și prurit. De 12 ore, frisoane, febră și durere în hipocondrul drept. Scădere ponderală de 6 kg.",
        "Colorație icterică a tegumentului, cu prurit, de o lună. Scădere ponderală de 10 kg. De ieri, durere în hipocondrul drept, febră și frisoane."
        ],
        analize: [
          { nume: "Bilirubină totală", valori: [[9, 22], [11, 24], [13, 28]] },
          { nume: "GGT", valori: [[400, 1400], [400, 1400], [400, 1400]] },
          { nume: "Fosfatază alcalină", valori: [[300, 850], [300, 850], [300, 850]] },
          { nume: "D-dimeri", valori: [[500, 2600], [900, 4000], [1800, 8000]] }
        ],
        ecografie: OBSTACOL.pancreas.ecografie, ct: DILATATE(OBSTACOL.pancreas.ct), ctNativ: DILATATE(OBSTACOL.pancreas.ctNativ),
        operatie: {
          nume: "Drenaj biliar extern de urgență", durata: 90,
          agravat: { nume: "Drenaj biliar extern de urgență", postoperator: "ati" }, critic: { nume: "Drenaj biliar extern de urgență" }
        },
        lectie: "Și o cale biliară blocată de o tumoră se poate infecta. Urgența este evacuarea bilei, nu scoaterea tumorii: noaptea se face un drenaj, iar hotărârea despre tumoră se ia programat, după ce infecția a trecut și imaginile cu contrast sunt complete. Unde există, și aici drenajul endoscopic este prima alegere."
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
      "Vărsături abundente de 5 zile, seara, cu resturi alimentare din ziua precedentă. Scădere ponderală de 8 kg în două luni.",
      "Balonare după câteva înghițituri, urmată de vărsături abundente. Durerea cedează după vărsătură. În antecedente, ulcer acum 10 ani.",
    "De o săptămână, vărsături abundente, o dată sau de două ori pe zi, cu resturi alimentare din ziua precedentă. Senzație permanentă de plenitudine și scădere ponderală de 6 kg."
    ],
    stadii: [
      {
        semne: { TA: "110/70", AV: 102, temp: 36.7, SpO2: 97 },
        examen: "Epigastru destins, cu clapotaj pe nemâncate. Restul abdomenului este suplu, fără apărare. Mucoase uscate, pliu cutanat persistent.",
          examenAlte: [
            "Clapotaj pe nemâncate, epigastru destins. Mucoase uscate, pliu cutanat persistent. Restul abdomenului este suplu, fără apărare.",
            "Epigastru destins, cu clapotaj pe nemâncate. Pliu cutanat persistent, mucoase uscate. În rest, abdomenul este suplu, fără apărare."
          ],
        sansaAgravare: 0.013             // 10% în 4 ore
      },
      {
        semne: { TA: "95/60", AV: 118, temp: 36.6, SpO2: 96 },
        examen: "Stomac foarte destins, vizibil sub peretele abdominal. Slăbiciune musculară, somnolență, oligurie.",
          examenAlte: [
            "Somnolență, oligurie, slăbiciune musculară. Stomac foarte destins, vizibil sub peretele abdominal.",
            "Stomac foarte destins, care se vede sub peretele abdominal. Oligurie, slăbiciune musculară, somnolență."
          ],
        sansaAgravare: 0.035             // 25% în 4 ore
      },
      {
        semne: { TA: "75/45", AV: 136, temp: 36.1, SpO2: 92 },
        examen: "Răspunsuri incoerente, extremități reci, puls slab. Abdomen suplu, cu epigastrul foarte destins.",
          examenAlte: [
            "Puls slab, extremități reci. Răspunsuri incoerente. Abdomen suplu, cu epigastrul foarte destins.",
            "Abdomen suplu, dar cu epigastrul foarte destins. Răspunsuri incoerente, puls slab, extremități reci."
          ],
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
        { stadii: [0, 1, 2], sansa: 0.65, concludent: true, text: "Stomac mult destins, plin cu lichid și resturi alimentare. Anse intestinale nedestinse. Fără lichid liber.",
          alte: [
            "Anse intestinale nedestinse. Stomac mult destins, plin cu lichid și resturi alimentare. Fără lichid liber.",
            "Stomac mult destins, în care se văd lichid și resturi alimentare. Fără lichid liber. Anse intestinale nedestinse."
          ] },
        { stadii: [0, 1, 2], sansa: 0.35, concludent: false, text: "Examinare limitată de gaze. Stomac destins. Fără lichid liber vizibil.",
          alte: [
            "Stomac destins. Examinare limitată de gaze. Fără lichid liber vizibil.",
            "Gazele limitează examinarea. Fără lichid liber vizibil. Stomac destins."
          ] },
        // aprobat de autor: textele și șansele de după sondă, la toate investigațiile
        { stadii: [0, 1, 2], dupaSonda: true, sansa: 0.65, concludent: false, text: "Stomac golit în parte prin sondă, cu resturi alimentare. Anse intestinale nedestinse. Fără lichid liber.",
          alte: [
            "Anse intestinale nedestinse. Stomac golit în parte prin sondă, în care au rămas resturi alimentare. Fără lichid liber.",
            "Stomac golit în parte prin sondă, cu resturi alimentare. Fără lichid liber. Anse intestinale nedestinse."
          ] },
        { stadii: [0, 1, 2], dupaSonda: true, sansa: 0.35, concludent: false, text: "Examinare limitată de gaze. Sondă în stomac. Fără lichid liber vizibil.",
          alte: [
            "Sondă în stomac. Examinare limitată de gaze. Fără lichid liber vizibil.",
            "Gazele limitează examinarea. Sondă în stomac. Fără lichid liber vizibil."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 0.9, concludent: true, text: "Stomac mult destins, cu resturi alimentare, până la pilor, care are peretele îngroșat. Duoden și anse colabate. Fără gaz liber.",
          alte: [
            "Pilor cu peretele îngroșat. Până la el, stomac mult destins, cu resturi alimentare. Duoden și anse colabate. Fără gaz liber.",
            "Stomac mult destins, cu resturi alimentare. Peretele este îngroșat la nivelul pilorului, iar după el duodenul și ansele sunt colabate. Fără gaz liber."
          ] },
        { stadii: [0], sansa: 0.1, concludent: false, text: "Stomac destins, cu lichid. Nu se vizualizează clar un obstacol. Fără gaz liber.",
          alte: [
            "Nu se vizualizează clar un obstacol. Stomac destins, cu lichid. Fără gaz liber.",
            "Stomac destins, cu lichid. Fără gaz liber. Nu se vizualizează clar un obstacol."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Stomac care coboară până în pelvis, plin cu resturi alimentare. Pilor cu perete îngroșat, anse colabate. Fără gaz liber.",
          alte: [
            "Pilor cu perete îngroșat, anse colabate. Stomac care coboară până în pelvis, plin cu resturi alimentare. Fără gaz liber.",
            "Stomac care coboară până în pelvis. Este plin cu resturi alimentare. Anse colabate, pilor cu perete îngroșat. Fără gaz liber."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0], dupaSonda: true, sansa: 0.9, concludent: true, text: "Sondă în stomac, care este golit în parte și mai conține resturi alimentare. Pilor cu perete îngroșat. Duoden și anse colabate. Fără gaz liber.",
          alte: [
            "Pilor cu perete îngroșat. Duoden și anse colabate. Sondă în stomac, care mai conține resturi alimentare, deși este golit în parte. Fără gaz liber.",
            "Sondă în stomac, care este golit în parte. Mai conține resturi alimentare. Duoden și anse colabate, pilor cu perete îngroșat. Fără gaz liber."
          ] },
        { stadii: [0], dupaSonda: true, sansa: 0.1, concludent: false, text: "Sondă în stomac, care este aproape gol. Nu se vizualizează clar un obstacol. Fără gaz liber.",
          alte: [
            "Nu se vizualizează clar un obstacol. Sondă în stomac, care este aproape gol. Fără gaz liber.",
            "Sondă în stomac, care este aproape gol. Fără gaz liber. Nu se vizualizează clar un obstacol."
          ] },
        { stadii: [1], dupaSonda: true, sansa: 1, concludent: true, text: "Sondă în stomac, care este golit în parte, dar coboară încă mult în abdomen. Pilor cu perete îngroșat, anse colabate. Fără gaz liber.",
          alte: [
            "Pilor cu perete îngroșat, anse colabate. Sondă în stomac, care coboară încă mult în abdomen, deși este golit în parte. Fără gaz liber.",
            "Sondă în stomac, care este golit în parte. Coboară încă mult în abdomen. Anse colabate, pilor cu perete îngroșat. Fără gaz liber."
          ] }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.85, concludent: true, text: "Stomac mult destins, cu resturi alimentare, până la pilor, care pare îngroșat. Duoden și anse colabate. Fără gaz liber.",
          alte: [
            "Pilorul pare îngroșat. Până la el, stomac mult destins, cu resturi alimentare. Duoden și anse colabate. Fără gaz liber.",
            "Stomac mult destins, cu resturi alimentare. Pilorul pare îngroșat, iar după el duodenul și ansele sunt colabate. Fără gaz liber."
          ] },
        { stadii: [0], sansa: 0.15, concludent: false, text: "Stomac destins, cu lichid. Nu se vizualizează clar un obstacol. Fără gaz liber.",
          alte: [
            "Nu se vizualizează clar un obstacol. Stomac destins, cu lichid. Fără gaz liber.",
            "Stomac destins, cu lichid. Fără gaz liber. Nu se vizualizează clar un obstacol."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Stomac care coboară până în pelvis, plin cu resturi alimentare, până la pilor, care pare îngroșat. Anse colabate. Fără gaz liber.",
          alte: [
            "Pilorul pare îngroșat. Până la el, stomac care coboară până în pelvis, plin cu resturi alimentare. Anse colabate. Fără gaz liber.",
            "Stomac care coboară până în pelvis. Este plin cu resturi alimentare. Pilorul pare îngroșat. Anse colabate. Fără gaz liber."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0], dupaSonda: true, sansa: 0.85, concludent: true, text: "Sondă în stomac, care este golit în parte și mai conține resturi alimentare. Pilorul pare îngroșat. Duoden și anse colabate. Fără gaz liber.",
          alte: [
            "Pilorul pare îngroșat. Duoden și anse colabate. Sondă în stomac, care mai conține resturi alimentare, deși este golit în parte. Fără gaz liber.",
            "Sondă în stomac, care este golit în parte. Mai conține resturi alimentare. Duoden și anse colabate. Pilorul pare îngroșat. Fără gaz liber."
          ] },
        { stadii: [0], dupaSonda: true, sansa: 0.15, concludent: false, text: "Sondă în stomac, care este aproape gol. Nu se vizualizează clar un obstacol. Fără gaz liber.",
          alte: [
            "Nu se vizualizează clar un obstacol. Sondă în stomac, care este aproape gol. Fără gaz liber.",
            "Sondă în stomac, care este aproape gol. Fără gaz liber. Nu se vizualizează clar un obstacol."
          ] },
        { stadii: [1], dupaSonda: true, sansa: 1, concludent: true, text: "Sondă în stomac, care este golit în parte, dar coboară încă mult în abdomen. Pilorul pare îngroșat. Anse colabate. Fără gaz liber.",
          alte: [
            "Pilorul pare îngroșat. Anse colabate. Sondă în stomac, care coboară încă mult în abdomen, deși este golit în parte. Fără gaz liber.",
            "Sondă în stomac, care este golit în parte. Coboară încă mult în abdomen. Anse colabate. Pilorul pare îngroșat. Fără gaz liber."
          ] }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0, 1, 2], sansa: 1, concludent: false, text: "Un singur nivel hidroaeric mare, în stomac. Foarte puțin gaz în intestin. Fără gaz liber.",
          alte: [
            "Foarte puțin gaz în intestin. Un singur nivel hidroaeric mare, în stomac. Fără gaz liber.",
            "Un singur nivel hidroaeric mare, în stomac. Fără gaz liber. În intestin, foarte puțin gaz."
          ] },
        { stadii: [0, 1, 2], dupaSonda: true, sansa: 1, concludent: false, text: "Sondă în stomac, care este mai puțin destins. Foarte puțin gaz în intestin. Fără gaz liber.",
          alte: [
            "Foarte puțin gaz în intestin. Sondă în stomac, care este mai puțin destins. Fără gaz liber.",
            "Sondă în stomac, care este mai puțin destins. Fără gaz liber. În intestin, foarte puțin gaz."
          ] }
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
      urinara: { rezultat: ["Urină concentrată, aproximativ 25 ml pe oră.", "Urină foarte concentrată, aproximativ 15 ml pe oră.", "Oligurie severă, sub 10 ml pe oră."] }   // aprobat de autor: ultimul text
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
      nume: "Gastroenteroanastomoză, la un pacient nepregătit",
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
      "Dureri abdominale difuze, foarte intense, de 5 ore. O vărsătură și un scaun moale. Puls neregulat.",
    "De 3 ore, durere abdominală difuză, foarte intensă, instalată brusc. O vărsătură. Are fibrilație atrială și a întrerupt tratamentul anticoagulant."
    ],
    stadii: [
      {
        semne: { TA: "140/85", AV: 112, temp: 36.9, SpO2: 96 },
        examen: "Durere intensă, disproporționată față de examenul obiectiv: abdomen suplu, fără apărare. Puls neregulat.",
          examenAlte: [
            "Abdomen suplu, fără apărare, deși durerea este intensă, disproporționată față de examenul obiectiv. Puls neregulat.",
            "Puls neregulat. Durere intensă, disproporționată față de examenul obiectiv: abdomenul este suplu, fără apărare."
          ],
        sansaAgravare: 0.14
      },
      {
        semne: { TA: "105/60", AV: 128, temp: 37.9, SpO2: 94 },
        examen: "Abdomen destins, apărare difuză, fără zgomote intestinale. Scaun sanguinolent.",
          examenAlte: [
            "Scaun sanguinolent. Abdomen destins, fără zgomote intestinale, cu apărare difuză.",
            "Abdomen destins, cu apărare difuză. Zgomotele intestinale lipsesc. Scaun sanguinolent."
          ],
        sansaAgravare: 0.18
      },
      {
        semne: { TA: "70/40", AV: 144, temp: 38.6, SpO2: 88 },
        examen: "Contractură generalizată, extremități marmorate, obnubilare.",
          examenAlte: [
            "Obnubilare, extremități marmorate. Contractură generalizată.",
            "Contractură generalizată. Extremități marmorate, obnubilare."
          ],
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
        }),
      // Cerută de autor (02.01.2027): fără fibrilație atrială, cu infarct vechi și arteriopatie stadiul II; eventrația se reduce, dar durerea rămâne.
      // Aprobate de autor (02.01.2027): textele celor trei pacienți, analizele, imaginile și nota din debriefing. Cererea autorului: antecedentele, eventrația care se reduce, durerea nespecifică și analizele care arată infarctul entero-mezenteric.
      {
        id: "eventratie", evidentClinic: false,
        diagnostic: "Infarct entero-mezenteric, prin tromboza arterei mezenterice superioare",
        operatie: { nume: "Revascularizarea arterei mezenterice superioare și, la nevoie, rezecție intestinală" },
        motiv: [
          "Dureri abdominale difuze, de 6 ore, și o tumefacție la nivelul unei cicatrici postoperatorii vechi. Infarct miocardic acum 5 ani, arteriopatie obliterantă a membrelor pelvine, stadiul II.",
          "De 5 ore, dureri abdominale difuze. Are și o tumefacție la nivelul unei cicatrici postoperatorii vechi. Infarct miocardic acum 3 ani și arteriopatie obliterantă a membrelor pelvine, stadiul II.",
          "Dureri abdominale difuze, instalate acum 7 ore, și o tumefacție la nivelul unei cicatrici postoperatorii vechi. Arteriopatie obliterantă a membrelor pelvine, stadiul II. Infarct miocardic acum 8 ani."
        ],
        stadii: [{
          semne: { TA: "145/85", AV: 104, temp: 36.9, SpO2: 97 },
          examen: "Abdomen cu o cicatrice mediană. Pe ea, o formațiune moale de 6 cm, care se reduce complet. Durerea din restul abdomenului nu cedează după reducere, dar abdomenul este suplu, fără apărare. Puls regulat, diminuat la ambele membre inferioare.",
            examenAlte: [
              "Abdomen cu o cicatrice mediană. Pe ea, o formațiune moale de 5 cm, care se reduce complet. Abdomenul este suplu, fără apărare, dar durerea din restul lui nu cedează după reducere. Puls regulat, diminuat la ambele membre inferioare.",
              "Puls regulat, diminuat la ambele membre inferioare. Abdomen cu o cicatrice mediană, pe care se află o formațiune moale de 7 cm. Se reduce complet, dar durerea din restul abdomenului nu cedează după reducere. Abdomenul este suplu, fără apărare."
            ]
        }],
        ecg: [{ stadii: [0, 1, 2], sansa: 1, text: "Unde Q în DII, DIII și aVF. Fără modificări de ST." }],   // urma infarctului vechi
        analize: [                       // intestinul suferă deja de la sosire; creatinina și NT-proBNP, ca la un bolnav cu ateroscleroză (aprobate de autor)
          { nume: "Creatinină", valori: [[0.9, 1.6], [1, 1.8], [1.2, 2.2]] },
          { nume: "NT-proBNP", valori: [[200, 1500], [500, 3000], [1200, 7000]] },
          { nume: "Leucocite", valori: [[15000, 23000], [16000, 24000], [19000, 30000]] },
          { nume: "Lactat", valori: [[2.8, 5], [4, 7], [7, 14]] },
          { nume: "pH", valori: [[7.28, 7.35], [7.24, 7.33], [7.08, 7.25]] },
          { nume: "Bicarbonat", valori: [[16, 20], [14, 19], [8, 15]] },
          { nume: "D-dimeri", valori: [[1700, 5400], [2000, 8000], [3000, 15000]] }   // jumătatea din mijloc a pacienților din studiu (PMID 40454240)
        ],
        ecografie: [
          { stadii: [0], sansa: 0.6, concludent: false, text: "Defect de perete sub cicatrice, fără ansă în sac. Anse ușor destinse, puțin lichid între ele. Vasele mezenterice nu se vizualizează.",
            alte: [
              "Anse ușor destinse, puțin lichid între ele. Vasele mezenterice nu se vizualizează. Defect de perete sub cicatrice, fără ansă în sac.",
              "Defect de perete sub cicatrice, fără ansă în sac. Vasele mezenterice nu se vizualizează. Anse ușor destinse, cu puțin lichid între ele."
            ] },
          { stadii: [0], sansa: 0.4, concludent: false, text: "Defect de perete sub cicatrice, fără ansă în sac. Restul examinării este limitat de gaze.",
            alte: [
              "Restul examinării este limitat de gaze. Defect de perete sub cicatrice, fără ansă în sac.",
              "Defect de perete sub cicatrice, fără ansă în sac. Gazele împiedică restul examinării."
            ] },
          { stadii: [1, 2], sansa: 0.3, concludent: true, text: "Fără flux Doppler în artera mezenterică superioară. Anse fără peristaltică. Fără ansă în sacul de eventrație.",
            alte: [
              "Anse fără peristaltică. Fără flux Doppler în artera mezenterică superioară. Fără ansă în sacul de eventrație.",
              "Fără flux Doppler în artera mezenterică superioară. Ansele nu au peristaltică. Fără ansă în sacul de eventrație."
            ] },
          { stadii: [1, 2], sansa: 0.7, concludent: false, text: "Anse fără peristaltică, cu lichid între ele. Vasele mezenterice nu se vizualizează. Fără ansă în sacul de eventrație.",
            alte: [
              "Vasele mezenterice nu se vizualizează. Anse fără peristaltică, cu lichid între ele. Fără ansă în sacul de eventrație.",
              "Lichid între anse, care sunt fără peristaltică. Vasele mezenterice nu se vizualizează. Fără ansă în sacul de eventrație."
            ] }
        ],
        ct: [                            // aceleași șanse ca la prezentarea obișnuită
          { stadii: [0], sansa: 0.90, concludent: true, text: "Artera mezenterică superioară este ocluzionată chiar de la origine, pe o placă calcificată. Anse cu perete subțire, fără captare. Defect de perete sub cicatrice, fără ansă în sac.",
            alte: [
              "Anse cu perete subțire, fără captare. Artera mezenterică superioară este ocluzionată chiar de la origine, pe o placă calcificată. Defect de perete sub cicatrice, fără ansă în sac.",
              "Artera mezenterică superioară este ocluzionată chiar de la origine, unde are o placă calcificată. Defect de perete sub cicatrice, fără ansă în sac. Anse cu perete subțire, fără captare."
            ] },
          { stadii: [0], sansa: 0.10, concludent: false, text: "Anse ușor destinse, puțin lichid între ele. Aortă cu multe calcificări, vasele mezenterice sunt greu de evaluat. Defect de perete sub cicatrice, fără ansă în sac.",
            alte: [
              "Aortă cu multe calcificări, vasele mezenterice sunt greu de evaluat. Anse ușor destinse, puțin lichid între ele. Defect de perete sub cicatrice, fără ansă în sac.",
              "Anse ușor destinse, cu puțin lichid între ele. Vasele mezenterice sunt greu de evaluat. Aortă cu multe calcificări. Defect de perete sub cicatrice, fără ansă în sac."
            ] },
          { stadii: [1], sansa: 0.25, concludent: true, text: "Ocluzie de arteră mezenterică superioară, de la origine. Anse fără captare de contrast pe un segment lung, gaz în peretele intestinal. Fără ansă în sacul de eventrație.",
            alte: [
              "Gaz în peretele intestinal. Anse fără captare de contrast pe un segment lung. Ocluzie de arteră mezenterică superioară, de la origine. Fără ansă în sacul de eventrație.",
              "Ocluzie de arteră mezenterică superioară, de la origine. Gaz în peretele intestinal. Pe un segment lung, anse fără captare de contrast. Fără ansă în sacul de eventrație."
            ] },
          { stadii: [1], sansa: 0.10, concludent: true, text: "Ocluzie de arteră mezenterică superioară, de la origine. Anse fără captare de contrast pe un segment lung, gaz în vena portă. Fără ansă în sacul de eventrație.",
            alte: [
              "Gaz în vena portă. Anse fără captare de contrast pe un segment lung. Ocluzie de arteră mezenterică superioară, de la origine. Fără ansă în sacul de eventrație.",
              "Ocluzie de arteră mezenterică superioară, de la origine. Pe un segment lung, anse fără captare de contrast. Gaz în vena portă. Fără ansă în sacul de eventrație."
            ] },
          { stadii: [1], sansa: 0.65, concludent: true, text: "Ocluzie de arteră mezenterică superioară, de la origine. Anse fără captare de contrast pe un segment lung. Fără gaz în perete. Fără ansă în sacul de eventrație.",
            alte: [
              "Anse fără captare de contrast pe un segment lung. Ocluzie de arteră mezenterică superioară, de la origine. Fără gaz în perete. Fără ansă în sacul de eventrație.",
              "Ocluzie de arteră mezenterică superioară, de la origine. Pe un segment lung, anse fără captare de contrast. Fără gaz în perete. Fără ansă în sacul de eventrație."
            ] },
          { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
        ],
        ctNativ: [
          { stadii: [0], sansa: 1, concludent: false, text: "Anse ușor destinse, puțin lichid între ele. Calcificări mari pe aortă și la originea arterei mezenterice superioare. Defect de perete sub cicatrice, fără ansă în sac. Fără gaz liber.",
            alte: [
              "Calcificări mari pe aortă și la originea arterei mezenterice superioare. Anse ușor destinse, puțin lichid între ele. Defect de perete sub cicatrice, fără ansă în sac. Fără gaz liber.",
              "Anse ușor destinse, cu puțin lichid între ele. Aorta și originea arterei mezenterice superioare au calcificări mari. Defect de perete sub cicatrice, fără ansă în sac. Fără gaz liber."
            ] },
          { stadii: [1], sansa: 0.25, concludent: true, text: "Anse mult destinse, cu perete foarte subțire și gaz în peretele intestinal, pe un segment lung. Lichid între anse, fără gaz liber.",
            alte: [
              "Lichid între anse, fără gaz liber. Pe un segment lung, anse mult destinse, cu perete foarte subțire și gaz în peretele intestinal.",
              "Anse mult destinse, cu perete foarte subțire. Gaz în peretele intestinal, pe un segment lung. Lichid între anse, fără gaz liber."
            ] },
          { stadii: [1], sansa: 0.1, concludent: true, text: "Anse mult destinse, cu perete foarte subțire. Gaz în vena portă și în ramurile ei. Lichid între anse, fără gaz liber.",
            alte: [
              "Gaz în vena portă și în ramurile ei. Anse mult destinse, cu perete foarte subțire. Lichid între anse, fără gaz liber.",
              "Anse mult destinse, al căror perete este foarte subțire. Lichid între anse, fără gaz liber. Gaz în vena portă și în ramurile ei."
            ] },
          { stadii: [1], sansa: 0.65, concludent: false, text: "Anse mult destinse, cu perete subțire și lichid între ele. Fără zonă de tranziție, fără gaz în perete și fără gaz liber.",
            alte: [
              "Lichid între anse, care sunt mult destinse și au perete subțire. Fără zonă de tranziție, fără gaz în perete și fără gaz liber.",
              "Anse mult destinse, al căror perete este subțire, cu lichid între ele. Fără gaz liber, fără gaz în perete și fără zonă de tranziție."
            ] },
          { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
        ],
        nota: "Eventrația exista, dar nu ea dădea durerea. De obicei, după reducere durerea cedează. Dacă rămâne, se caută altă cauză: o ansă care a suferit cât a fost prinsă sau, ca aici, o arteră astupată. Lipsa fibrilației atriale nu exclude ischemia: artera intestinului se poate astupa și pe o placă de aterom, iar arteriopatia arată că arterele sunt bolnave. După un infarct vechi, și inima poate trimite un cheag. Merită întrebat despre dureri după mese și slăbire, care apar des înainte ca artera să se astupe. CT-ul cu contrast se cere din bănuială, fără să aștepte analizele; aici, lactatul, leucocitele și D-dimerii mari, împreună cu acidoza, întăresc bănuiala."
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
        { nume: "CRP", valori: [[1, 10], [1, 15], [2, 25]] },
        // aprobat de autor: D-dimeri 3.100, cu jumătate între 1.700 și 5.400 (PMID 40454240); NT-proBNP ca la fibrilația atrială (37320999)
        { nume: "NT-proBNP", valori: [[300, 2600], [600, 4500], [1500, 9000]] },
        { nume: "D-dimeri", valori: [[400, 4500], [1200, 8000], [3000, 15000]] }
      ],
      ecg: [   // aprobat de autor
        { stadii: [0, 1, 2], sansa: 1, ritm: "Fibrilație atrială", text: "Fără supradenivelare de ST." }
      ],
      ecografie: [
        { stadii: [0], sansa: 0.6, concludent: false, text: "Anse ușor destinse, puțin lichid între ele. Vasele mezenterice nu se vizualizează.",
          alte: [
            "Vasele mezenterice nu se vizualizează. Anse ușor destinse, puțin lichid între ele.",
            "Anse ușor destinse, cu puțin lichid între ele. Vasele mezenterice nu se vizualizează din cauza gazelor."
          ] },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Examinare limitată de gaze. Fără lichid liber vizibil.",
          alte: [
            "Fără lichid liber vizibil. Examinare limitată de gaze.",
            "Gazele limitează mult examinarea. Fără lichid liber vizibil."
          ] },
        { stadii: [1, 2], sansa: 0.3, concludent: true, text: "Fără flux Doppler în artera mezenterică superioară. Anse fără peristaltică.",
          alte: [
            "Anse fără peristaltică. Fără flux Doppler în artera mezenterică superioară.",
            "Fără flux Doppler în artera mezenterică superioară. Ansele nu au peristaltică."
          ] },
        { stadii: [1, 2], sansa: 0.7, concludent: false, text: "Anse fără peristaltică, cu lichid între ele. Vasele mezenterice nu se vizualizează.",
          alte: [
            "Vasele mezenterice nu se vizualizează. Anse fără peristaltică, cu lichid între ele.",
            "Lichid între anse, care sunt fără peristaltică. Vasele mezenterice nu se vizualizează."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 0.90, concludent: true, text: "Opacifierea arterei mezenterice superioare se oprește la 5 cm de origine. Anse cu perete subțire, fără captare.",
          alte: [
            "Anse cu perete subțire, fără captare. Opacifierea arterei mezenterice superioare se oprește la 6 cm de origine.",
            "Opacifierea arterei mezenterice superioare se oprește la 4 cm de origine. Ansele au perete subțire, fără captare."
          ] },
        { stadii: [0], sansa: 0.10, concludent: false, text: "Anse ușor destinse, puțin lichid între ele. Vasele mezenterice sunt greu de evaluat.",
          alte: [
            "Vasele mezenterice sunt greu de evaluat. Anse ușor destinse, puțin lichid între ele.",
            "Anse ușor destinse, cu puțin lichid între ele. Vasele mezenterice sunt greu de evaluat."
          ] },
        // review, aprobat de autor
        { stadii: [1], sansa: 0.25, concludent: true, text: "Ocluzie de arteră mezenterică superioară. Anse fără captare de contrast pe un segment lung, gaz în peretele intestinal.",
          alte: [
            "Gaz în peretele intestinal. Anse fără captare de contrast pe un segment lung. Ocluzie de arteră mezenterică superioară.",
            "Ocluzie de arteră mezenterică superioară. Gaz în peretele intestinal. Pe un segment lung, anse fără captare de contrast."
          ] },
        { stadii: [1], sansa: 0.10, concludent: true, text: "Ocluzie de arteră mezenterică superioară. Anse fără captare de contrast pe un segment lung, gaz în vena portă.",
          alte: [
            "Gaz în vena portă. Anse fără captare de contrast pe un segment lung. Ocluzie de arteră mezenterică superioară.",
            "Ocluzie de arteră mezenterică superioară. Pe un segment lung, anse fără captare de contrast. Gaz în vena portă."
          ] },
        { stadii: [1], sansa: 0.65, concludent: true, text: "Ocluzie de arteră mezenterică superioară. Anse fără captare de contrast pe un segment lung. Fără gaz în perete.",
          alte: [
            "Anse fără captare de contrast pe un segment lung. Ocluzie de arteră mezenterică superioară. Fără gaz în perete.",
            "Ocluzie de arteră mezenterică superioară. Pe un segment lung, anse fără captare de contrast. Fără gaz în perete."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }  // aprobat de autor
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.1, concludent: false, text: "Anse ușor destinse, cu perete subțire. Conținut spontan dens în artera mezenterică superioară, la câțiva centimetri de origine. Fără gaz liber.",
          alte: [
            "Conținut spontan dens în artera mezenterică superioară, la câțiva centimetri de origine. Anse ușor destinse, cu perete subțire. Fără gaz liber.",
            "Anse ușor destinse, al căror perete este subțire. Fără gaz liber. În artera mezenterică superioară, la câțiva centimetri de origine, conținut spontan dens."
          ] },
        { stadii: [0], sansa: 0.9, concludent: false, text: "Anse ușor destinse, puțin lichid între ele. Fără zonă de tranziție, fără gaz în perete și fără gaz liber.",
          alte: [
            "Fără zonă de tranziție, fără gaz în perete și fără gaz liber. Anse ușor destinse, puțin lichid între ele.",
            "Anse ușor destinse, cu puțin lichid între ele. Fără gaz liber, fără gaz în perete și fără zonă de tranziție."
          ] },
        { stadii: [1], sansa: 0.25, concludent: true, text: "Anse mult destinse, cu perete foarte subțire și gaz în peretele intestinal, pe un segment lung. Lichid între anse, fără gaz liber.",
          alte: [
            "Lichid între anse, fără gaz liber. Pe un segment lung, anse mult destinse, cu perete foarte subțire și gaz în peretele intestinal.",
            "Anse mult destinse, cu perete foarte subțire. Gaz în peretele intestinal, pe un segment lung. Lichid între anse, fără gaz liber."
          ] },
        { stadii: [1], sansa: 0.1, concludent: true, text: "Anse mult destinse, cu perete foarte subțire. Gaz în vena portă și în ramurile ei. Lichid între anse, fără gaz liber.",
          alte: [
            "Gaz în vena portă și în ramurile ei. Anse mult destinse, cu perete foarte subțire. Lichid între anse, fără gaz liber.",
            "Anse mult destinse, al căror perete este foarte subțire. Lichid între anse, fără gaz liber. Gaz în vena portă și în ramurile ei."
          ] },
        { stadii: [1], sansa: 0.65, concludent: false, text: "Anse mult destinse, cu perete subțire și lichid între ele. Fără zonă de tranziție, fără gaz în perete și fără gaz liber.",
          alte: [
            "Lichid între anse, care sunt mult destinse și au perete subțire. Fără zonă de tranziție, fără gaz în perete și fără gaz liber.",
            "Anse mult destinse, al căror perete este subțire, cu lichid între ele. Fără gaz liber, fără gaz în perete și fără zonă de tranziție."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0], sansa: 1, concludent: false, text: "Anse ușor destinse, fără niveluri clare. Fără gaz liber.",
          alte: [
            "Fără gaz liber. Anse ușor destinse, fără niveluri clare.",
            "Anse ușor destinse, mai ales în centrul abdomenului, fără niveluri clare. Fără gaz liber."
          ] },
        { stadii: [1, 2], sansa: 0.15, concludent: true, text: "Anse destinse, gaz în peretele intestinal.",
          alte: [
            "Gaz în peretele intestinal, anse destinse.",
            "Anse destinse. Gaz în peretele intestinal, pe câteva anse."
          ] },
        { stadii: [1, 2], sansa: 0.85, concludent: false, text: "Anse mult destinse, câteva niveluri hidroaerice.",
          alte: [
            "Câteva niveluri hidroaerice, anse mult destinse.",
            "Anse mult destinse. Câteva niveluri hidroaerice."
          ] }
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
    lectie: "Durerea disproporționată față de examenul clinic este semnul de alarmă. La suspiciune, CT cu contrast, în faza arterială și în cea venoasă, imediat, fără creatinină, și chirurgul vascular. Lactatul normal la început nu exclude ischemia. Tratamentul înseamnă și heparină, revascularizare și reevaluarea ansei la 24–48 de ore. Unde există experiență, artera se poate redeschide și pe cale endovasculară; peritonita cere oricum operație." // faza și ultima frază: aprobat de autor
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
      "Durere lombară stângă instalată brusc acum 2 ore, cu lipotimie. Hipertensiune arterială veche.",
      "Durere abdominală și în flancul stâng, violentă, de 2 ore, cu transpirații. Litiază renală cunoscută.",
      "Durere epigastrică violentă, instalată brusc acum 2 ore, cu iradiere dorsală. Un episod de lipotimie.",
      "Durere în epigastru și hipocondrul drept, de 3 ore, cu greață. Litiază veziculară cunoscută."
    ],
    stadii: [
      {
        semne: { TA: "105/65", AV: 108, temp: 36.5, SpO2: 96 },
        examen: "Durere la palpare în etajul abdominal superior, cu apărare discretă. Împăstare profundă supraombilicală. Paloare.",
          examenAlte: [
            "Paloare. Împăstare profundă supraombilicală. Durere la palpare în etajul abdominal superior, cu apărare discretă.",
            "Durere la palpare în etajul abdominal superior, cu apărare discretă. Paloare. Supraombilical, împăstare profundă."
          ],
        sansaAgravare: 0.16
      },
      {
        semne: { TA: "80/50", AV: 128, temp: 36.0, SpO2: 94 },
        examen: "Abdomen destins, masă pulsatilă evidentă. Transpirații reci.",
          examenAlte: [
            "Transpirații reci. Masă pulsatilă evidentă, abdomen destins.",
            "Abdomen destins. Transpirații reci. Masă pulsatilă supraombilicală, evidentă."
          ],
        sansaAgravare: 0.25
      },
      {
        semne: { TA: "55/30", AV: 146, temp: 35.2, SpO2: 86 },
        examen: "Șoc: obnubilare, puls femural abia perceptibil, abdomen în tensiune.",
          examenAlte: [
            "Abdomen în tensiune. Șoc: puls femural abia perceptibil, obnubilare.",
            "Șoc: puls femural abia perceptibil și obnubilare. Abdomen în tensiune."
          ],
        sansaAgravare: 0.40
      }
    ],
    prezentari: [
      perecheDe(PERECHI.anevrismColica, "colica-renala",
        "La pacientul obez, masa pulsatilă se simte greu, iar lipsa ei nu exclude anevrismul. După 60 de ani, o durere de colică renală cere o imagine a aortei.",  // aprobat de autor
        {
          stadii: [{ examen: "Abdomen destins, greu de palpat din cauza obezității. Paloare, transpirații reci.",
            examenAlte: [
              "Transpirații reci, paloare. Abdomen destins, greu de palpat din cauza obezității.",
              "Paloare și transpirații reci. Abdomenul este destins și, din cauza obezității, greu de palpat."
            ] }],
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
        { stadii: [0], sansa: 0.85, concludent: true, text: "Aortă abdominală de 7 cm. Retroperitoneul nu se poate evalua.",
          alte: [
            "Retroperitoneul nu se poate evalua. Aortă abdominală de 7,5 cm.",
            "Aortă abdominală de 6,5 cm. Din cauza gazelor, retroperitoneul nu se poate evalua."
          ] },
        { stadii: [0], sansa: 0.15, concludent: false, text: "Aorta nu se vizualizează din cauza gazelor. Fără lichid liber în abdomen.",
          alte: [
            "Fără lichid liber în abdomen. Aorta nu se vizualizează din cauza gazelor.",
            "Gaze abundente: aorta nu se vizualizează. Fără lichid liber în abdomen."
          ] },
        { stadii: [1, 2], sansa: 0.65, concludent: true, text: "Aortă abdominală de 7 cm. Retroperitoneul nu se poate evalua.",
          alte: [
            "Retroperitoneul nu se poate evalua. Aortă abdominală de 7,5 cm.",
            "Aortă abdominală de 6,5 cm. Din cauza gazelor, retroperitoneul nu se poate evalua."
          ] },  // review, aprobat de autor
        { stadii: [1, 2], sansa: 0.25, concludent: true, text: "Aortă abdominală de 7 cm, cu o masă hipoecogenă în jur, spre stânga.",
          alte: [
            "Aortă abdominală de 7,5 cm. În jurul ei, spre stânga, o masă hipoecogenă.",
            "Aortă abdominală de 6,5 cm. În jurul ei, mai ales spre stânga, o masă hipoecogenă."
          ] },
        { stadii: [1, 2], sansa: 0.1, concludent: false, text: "Aorta nu se vizualizează din cauza gazelor. Fără lichid liber în abdomen.",
          alte: [
            "Fără lichid liber în abdomen. Aorta nu se vizualizează din cauza gazelor.",
            "Gaze abundente: aorta nu se vizualizează. Fără lichid liber în abdomen."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 0.80, concludent: true, text: "Anevrism de aortă abdominală infrarenală, de 7 cm, cu hematom retroperitoneal stâng.",
          alte: [
            "Hematom retroperitoneal stâng. Anevrism de aortă abdominală infrarenală, de 7,5 cm.",
            "Anevrism de aortă abdominală infrarenală, de 6,5 cm, însoțit de hematom retroperitoneal stâng."
          ] },
        { stadii: [0], sansa: 0.20, concludent: true, text: "Aortă abdominală de 7 cm, cu grăsimea din jur ușor infiltrată. Calcul renal stâng de 4 mm.",
          alte: [
            "Calcul renal stâng de 3 mm. Aortă abdominală de 7,5 cm, cu grăsimea din jur ușor infiltrată.",
            "Aortă abdominală de 6,5 cm. Grăsimea din jur este ușor infiltrată. Calcul renal stâng de 5 mm."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Anevrism de aortă rupt, hematom retroperitoneal mare, extravazare activă.",
          alte: [
            "Extravazare activă, hematom retroperitoneal mare. Anevrism de aortă rupt.",
            "Anevrism de aortă rupt, cu extravazare activă. Hematom retroperitoneal mare."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.8, concludent: true, text: "Anevrism de aortă abdominală de 7 cm, cu hematom retroperitoneal stâng, spontan dens, în contact cu aorta. Conturul psoasului stâng este șters.",
          alte: [
            "Conturul psoasului stâng este șters. Hematom retroperitoneal stâng, spontan dens, în contact cu un anevrism de aortă abdominală de 7,5 cm.",
            "Anevrism de aortă abdominală de 6,5 cm. În contact cu aorta, un hematom retroperitoneal stâng, spontan dens, care șterge conturul psoasului."
          ] },
        { stadii: [0], sansa: 0.15, concludent: true, text: "Aortă abdominală de 7 cm, cu o semilună spontan densă în perete și cu grăsimea din jur ușor infiltrată. Calcul renal stâng de 4 mm.",
          alte: [
            "Calcul renal stâng de 3 mm. Aortă abdominală de 7,5 cm, cu o semilună spontan densă în perete. Grăsimea din jur este ușor infiltrată.",
            "Aortă abdominală de 6,5 cm. În peretele ei, o semilună spontan densă, iar în jur grăsimea este ușor infiltrată. Calcul renal stâng de 5 mm."
          ] },
        { stadii: [0], sansa: 0.05, concludent: true, text: "Aortă abdominală de 7 cm, cu grăsimea din jur ușor infiltrată. Calcul renal stâng de 4 mm.",
          alte: [
            "Calcul renal stâng de 3 mm. Aortă abdominală de 7,5 cm, cu grăsimea din jur ușor infiltrată.",
            "Aortă abdominală de 6,5 cm. Grăsimea din jur este ușor infiltrată. Calcul renal stâng de 5 mm."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Anevrism de aortă abdominală de 7 cm, cu hematom retroperitoneal mare, spontan dens, care deplasează lateral rinichiul stâng.",
          alte: [
            "Hematom retroperitoneal mare, spontan dens, care deplasează lateral rinichiul stâng. Anevrism de aortă abdominală de 7,5 cm.",
            "Anevrism de aortă abdominală de 6,5 cm. Un hematom retroperitoneal mare, spontan dens, deplasează lateral rinichiul stâng."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0, 1, 2], sansa: 0.35, concludent: true, text: "Calcificări curbilinii, paravertebral stâng, care conturează o aortă mult dilatată.",
          alte: [
            "Paravertebral stâng, calcificări curbilinii, care conturează o aortă mult dilatată.",
            "Calcificări curbilinii paravertebral stâng. Ele conturează o aortă mult dilatată."
          ] },
        { stadii: [0, 1, 2], sansa: 0.65, concludent: false, text: "Fără niveluri hidroaerice, fără gaz liber. Umbra psoasului stâng este ștearsă.",
          alte: [
            "Umbra psoasului stâng este ștearsă. Fără gaz liber, fără niveluri hidroaerice.",
            "Fără gaz liber. Fără niveluri hidroaerice. Umbra psoasului stâng este ștearsă."
          ] }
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
      nume: "Clampare de aortă și interpoziție de grefă",
      tip: "mare",
      durata: 180,
      sange: 2,                          // decizia autorului: cel mult 2 U la operație
      riscComplicatii: 0.40,
      riscDeces: 0.35,
      postoperator: "ati"
    },
    lectie: "Se confundă cel mai des cu colica renală și cu infarctul. Masa pulsatilă lipsește la jumătate dintre pacienți. Aorta lărgită la imagistică sau masa pulsatilă cer consult de chirurgie vasculară imediat, cât pacientul este încă stabil. Dacă ecografia nu se poate face pe loc, nu o aștepta. Ecografia arată anevrismul, nu ruptura: la un pacient cu durere sau hipotensiune, anevrismul se consideră rupt. Nu administra lichide agresiv."  // aprobat de autor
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
      "Lovitură în hemitoracele drept, într-un accident de bicicletă, acum o oră. Durere și dispnee.",
      "Cădere de pe scară acum 2 ore, pe partea dreaptă. Dispnee progresivă.",
    "Accident de mașină acum o oră și jumătate, cu lovitură în hemitoracele drept. Durere și dispnee progresivă."
    ],
    stadii: [
      {
        semne: { TA: "130/80", AV: 108, temp: 36.7, SpO2: 91 },
        examen: "Murmur vezicular mult diminuat pe dreapta, hipersonoritate, crepitații costale, emfizem subcutanat discret. Abdomen suplu.",
          examenAlte: [
            "Hipersonoritate și murmur vezicular mult diminuat pe dreapta. Crepitații costale, emfizem subcutanat discret. Abdomen suplu.",
            "Murmur vezicular mult diminuat pe dreapta. Emfizem subcutanat discret, crepitații costale, hipersonoritate. Abdomen suplu."
          ],
        dupaDren: {
          semne: { TA: "125/75", AV: 88, temp: 36.7, SpO2: 97 },
          examen: "Murmur prezent bilateral. Dren cu barbotaj fin. Durere costală dreaptă. Abdomen suplu.",
            examenAlte: [
              "Dren cu barbotaj fin. Murmur prezent bilateral. Durere costală dreaptă. Abdomen suplu.",
              "Murmur prezent bilateral. Durere costală dreaptă. Pe dren, barbotaj fin. Abdomen suplu."
            ]
        },
        sansaAgravare: 0.0275            // decizia autorului, 20% în 4 ore
      },
      {
        semne: { TA: "100/60", AV: 128, temp: 36.6, SpO2: 85 },
        examen: "Murmur absent pe dreapta, hipersonoritate, emfizem subcutanat, dispnee severă.",
          examenAlte: [
            "Dispnee severă. Hipersonoritate și murmur absent pe dreapta, emfizem subcutanat.",
            "Murmur absent pe dreapta, emfizem subcutanat, hipersonoritate. Dispnee severă."
          ],
        dupaDren: {
          semne: { TA: "110/70", AV: 108, temp: 36.6, SpO2: 94 },
          examen: "Murmur diminuat la baza dreaptă. Dren cu barbotaj la tuse. Dispnee moderată.",
            examenAlte: [
              "Dispnee moderată. Dren cu barbotaj la tuse. Murmur diminuat la baza dreaptă.",
              "Dren cu barbotaj la tuse. Murmur diminuat la baza dreaptă. Dispnee moderată."
            ]
        },
        sansaAgravare: 0.095             // decizia autorului, 55% în 4 ore
      },
      {
        semne: { TA: "70/40", AV: 146, temp: 36.4, SpO2: 74 },
        examen: "Murmur absent pe dreapta, jugulare turgescente, trahee deviată, cianoză.",
          examenAlte: [
            "Cianoză, jugulare turgescente, trahee deviată. Murmur absent pe dreapta.",
            "Murmur absent pe dreapta. Trahee deviată, cianoză, jugulare turgescente."
          ],
        dupaDren: {
          semne: { TA: "90/55", AV: 124, temp: 36.4, SpO2: 88 },
          examen: "Dren funcțional, cu barbotaj redus. Murmur diminuat pe dreapta. Epuizare respiratorie.",
            examenAlte: [
              "Epuizare respiratorie. Murmur diminuat pe dreapta. Dren funcțional, cu barbotaj redus.",
              "Murmur diminuat pe dreapta. Dren funcțional, cu barbotaj redus. Epuizare respiratorie."
            ]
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
        { stadii: [0], sansa: 0.90, concludent: true, text: "eFAST: fără glisaj pleural pe dreapta. Fără lichid în abdomen. Fără lichid în pericard.",
          alte: [
            "eFAST: fără glisaj pleural pe dreapta. Fără lichid în pericard. Fără lichid în abdomen.",
            "eFAST: fără glisaj pleural în partea dreaptă, prezent în stânga. Fără lichid în abdomen. Fără lichid în pericard."
          ] },
        { stadii: [0], sansa: 0.10, concludent: false, text: "eFAST: glisaj pleural greu de evaluat pe dreapta, din cauza emfizemului. Fără lichid în abdomen. Fără lichid în pericard.",
          alte: [
            "eFAST: din cauza emfizemului, glisaj pleural greu de evaluat pe dreapta. Fără lichid în abdomen. Fără lichid în pericard.",
            "eFAST: glisaj pleural greu de evaluat pe dreapta, din cauza emfizemului. Fără lichid în pericard. Fără lichid în abdomen."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "eFAST: glisaj pleural absent în tot hemitoracele drept. Fără lichid în abdomen. Fără lichid în pericard.",
          alte: [
            "eFAST: glisaj pleural absent în tot hemitoracele drept. Fără lichid în pericard. Fără lichid în abdomen.",
            "eFAST: în tot hemitoracele drept, glisaj pleural absent. Fără lichid în abdomen. Fără lichid în pericard."
          ] },
        { stadii: [0], dupaDren: true, sansa: 1, concludent: true, text: "eFAST: glisaj pleural prezent bilateral. Fără lichid în abdomen. Fără lichid în pericard.",
          alte: [
            "eFAST: glisaj pleural prezent bilateral. Fără lichid în pericard. Fără lichid în abdomen.",
            "eFAST: glisaj pleural prezent, în dreapta și în stânga. Fără lichid în abdomen. Fără lichid în pericard."
          ] },
        { stadii: [1, 2], dupaDren: true, sansa: 1, concludent: true, text: "eFAST: glisaj pleural prezent, redus pe dreapta. Fără lichid în abdomen. Fără lichid în pericard.",
          alte: [
            "eFAST: glisaj pleural prezent, redus pe dreapta. Fără lichid în pericard. Fără lichid în abdomen.",
            "eFAST: glisaj pleural prezent, dar mai redus pe dreapta. Fără lichid în abdomen. Fără lichid în pericard."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Pneumotorax drept moderat, fracturi ale arcurilor costale 5–7 drepte. Aortă și abdomen fără leziuni.",
          alte: [
            "Fracturi ale arcurilor costale 4–6 drepte, pneumotorax drept moderat. Aortă și abdomen fără leziuni.",
            "Pneumotorax drept moderat. Fracturi ale arcurilor costale 6–8 drepte. Aortă și abdomen fără leziuni."
          ] },  // aprobat de autor: aorta, aici, mai jos și la fracturile costale
        { stadii: [1], sansa: 1, concludent: true, text: "Pneumotorax drept complet, mediastin deplasat spre stânga. Aortă și abdomen fără leziuni.",
          alte: [
            "Mediastin deplasat spre stânga, pneumotorax drept complet. Aortă și abdomen fără leziuni.",
            "Pneumotorax drept complet. Mediastinul este deplasat spre stânga. Aortă și abdomen fără leziuni."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0, 1, 2], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună, plămân drept reexpansionat aproape complet. Fracturi ale arcurilor costale 5–7 drepte. Abdomen fără leziuni.",
          alte: [
            "Plămân drept reexpansionat aproape complet, dren în poziție bună. Fracturi ale arcurilor costale 4–6 drepte. Abdomen fără leziuni.",
            "Dren în poziție bună. Fracturi ale arcurilor costale 6–8 drepte. Plămân drept reexpansionat aproape complet. Abdomen fără leziuni."
          ] }  // agravat și critic: review 2, aprobat de autor
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 1, concludent: true, text: "Pneumotorax drept moderat, fracturi ale arcurilor costale 5–7 drepte. Mediastin fără hematom. Fără lichid sau gaz liber în abdomen.",
          alte: [
            "Fracturi ale arcurilor costale 4–6 drepte, pneumotorax drept moderat. Mediastin fără hematom. Fără lichid sau gaz liber în abdomen.",
            "Pneumotorax drept moderat. Fracturi ale arcurilor costale 6–8 drepte. Fără lichid sau gaz liber în abdomen. Mediastin fără hematom."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Pneumotorax drept complet, mediastin deplasat spre stânga, fără hematom. Fără lichid sau gaz liber în abdomen.",
          alte: [
            "Mediastin deplasat spre stânga, fără hematom. Pneumotorax drept complet. Fără lichid sau gaz liber în abdomen.",
            "Pneumotorax drept complet. Mediastinul este deplasat spre stânga, fără hematom. Fără lichid sau gaz liber în abdomen."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0, 1, 2], sansa: 1, concludent: true, dupaDren: true, text: "Dren în poziție bună, plămân drept reexpansionat aproape complet. Fracturi ale arcurilor costale 5–7 drepte. Mediastin fără hematom. Fără lichid sau gaz liber în abdomen.",
          alte: [
            "Plămân drept reexpansionat aproape complet, dren în poziție bună. Fracturi ale arcurilor costale 4–6 drepte. Mediastin fără hematom. Fără lichid sau gaz liber în abdomen.",
            "Dren în poziție bună. Fracturi ale arcurilor costale 6–8 drepte. Plămân drept reexpansionat aproape complet. Fără lichid sau gaz liber în abdomen. Mediastin fără hematom."
          ] }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0], sansa: 0.65, concludent: true, text: "Pneumotorax drept moderat, fracturi ale arcurilor costale 5–7 drepte.",
          alte: [
            "Fracturi ale arcurilor costale 4–6 drepte, pneumotorax drept moderat.",
            "Pneumotorax drept moderat. Fracturi ale arcurilor costale 6–8 drepte."
          ] },
        { stadii: [0], sansa: 0.35, concludent: false, text: "Emfizem subcutanat drept. Marginea pulmonară este dificil de vizualizat.",
          alte: [
            "Marginea pulmonară este dificil de vizualizat. Emfizem subcutanat drept.",
            "Emfizem subcutanat drept, din cauza căruia marginea pulmonară este dificil de vizualizat."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Pneumotorax drept complet, mediastin deplasat spre stânga.",
          alte: [
            "Mediastin deplasat spre stânga, pneumotorax drept complet.",
            "Pneumotorax drept complet. Mediastinul este deplasat spre stânga."
          ] },
        { stadii: [0], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună, plămân drept reexpansionat.",
          alte: [
            "Plămân drept reexpansionat, dren în poziție bună.",
            "Dren în poziție bună. Plămânul drept este reexpansionat."
          ] },
        { stadii: [1, 2], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună, plămân drept reexpansionat aproape complet.",
          alte: [
            "Plămân drept reexpansionat aproape complet, dren în poziție bună.",
            "Dren în poziție bună. Plămânul drept este reexpansionat aproape complet."
          ] }  // review 2, aprobat de autor
      ]
    },
    diagnostic: "Pneumotorax traumatic",
    prezumtiv: { corect: "pneumotorax", acceptabil: ["traumatism-toracic"] },
    stabilizare: { sange: 0, factor: 1 },  // factor: lichidele nu ajută (review, aprobat de autor)
    internare: { pat: 1, ati: 0.9 },
    pleurostomie: {
      rezultat: [
        "Se evacuează aer. Respirația se ameliorează.",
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
        nume: "Toracotomie exploratorie, fără gest chirurgical necesar",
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
      "Plagă înjunghiată la nivelul hemitoracelui stâng, acum o oră. Durere la respirație.",
      "Cădere de la 2 metri, pe partea stângă, acum 3 ore. Durere toracică și fatigabilitate la eforturi mici.",
    "Lovitură puternică în hemitoracele stâng, la o cădere din remorcă, acum 2 ore. Dispnee și amețeală în ortostatism."
    ],
    stadii: [
      {
        semne: { TA: "120/75", AV: 104, temp: 36.6, SpO2: 93 },
        examen: "Murmur diminuat la baza stângă, cu matitate. Abdomen suplu, nedureros.",
          examenAlte: [
            "Matitate și murmur diminuat la baza stângă. Abdomen suplu, nedureros.",
            "Abdomen suplu, nedureros. Murmur diminuat și matitate la baza stângă."
          ],
        dupaDren: {
          semne: { TA: "120/75", AV: 90, temp: 36.6, SpO2: 97 },
          examen: "Murmur prezent bilateral. Eliminarea pe dren scade. Abdomen suplu, nedureros.",
            examenAlte: [
              "Eliminarea pe dren scade. Murmur prezent bilateral. Abdomen suplu, nedureros.",
              "Murmur prezent bilateral. Abdomen suplu, nedureros. Pe dren, eliminare în scădere."
            ]
        },
        sansaAgravare: 0.0275            // decizia autorului, 20% în 4 ore
      },
      {
        semne: { TA: "100/60", AV: 122, temp: 36.3, SpO2: 88 },
        examen: "Murmur absent în jumătatea inferioară a hemitoracelui stâng, matitate întinsă. Paloare. Abdomen suplu.",
          examenAlte: [
            "Paloare. Matitate întinsă, murmur absent în jumătatea inferioară a hemitoracelui stâng. Abdomen suplu.",
            "Murmur absent în jumătatea inferioară a hemitoracelui stâng, cu matitate întinsă. Abdomen suplu. Paloare."
          ],
        dupaDren: {
          semne: { TA: "110/65", AV: 108, temp: 36.3, SpO2: 94 },
          examen: "Murmur diminuat la baza stângă. Eliminare moderată pe dren. Paloare. Abdomen suplu.",
            examenAlte: [
              "Paloare. Eliminare moderată pe dren. Murmur diminuat la baza stângă. Abdomen suplu.",
              "Murmur diminuat la baza stângă. Paloare. Pe dren, eliminare moderată. Abdomen suplu."
            ]
        },
        sansaAgravare: 0.095             // decizia autorului, 55% în 4 ore
      },
      {
        semne: { TA: "75/45", AV: 142, temp: 35.8, SpO2: 80 },
        examen: "Murmur absent pe stânga, matitate completă, extremități reci, agitație.",
          examenAlte: [
            "Agitație, extremități reci. Matitate completă și murmur absent pe stânga.",
            "Murmur absent pe stânga, cu matitate completă. Agitație, extremități reci."
          ],
        dupaDren: {
          semne: { TA: "85/50", AV: 128, temp: 35.8, SpO2: 89 },
          examen: "Eliminare continuă pe dren, extremități reci. Murmur diminuat pe stânga.",
            examenAlte: [
              "Extremități reci. Murmur diminuat pe stânga. Eliminare continuă pe dren.",
              "Murmur diminuat pe stânga. Pe dren, eliminare continuă. Extremități reci."
            ]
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
        { stadii: [0], sansa: 0.90, concludent: true, text: "eFAST: lichid pleural stâng în cantitate medie. Fără lichid în abdomen. Fără lichid în pericard.",
          alte: [
            "eFAST: în stânga, lichid pleural în cantitate medie. Fără lichid în abdomen. Fără lichid în pericard.",
            "eFAST: lichid pleural stâng în cantitate medie. Fără lichid în pericard. Fără lichid în abdomen."
          ] },
        { stadii: [0], sansa: 0.10, concludent: false, text: "eFAST: lichid pleural stâng, cantitate greu de estimat. Etajul abdominal superior este dificil de evaluat. Fără lichid în pericard.",
          alte: [
            "eFAST: lichid pleural stâng, într-o cantitate greu de estimat. Etajul abdominal superior este dificil de evaluat. Fără lichid în pericard.",
            "eFAST: etajul abdominal superior este dificil de evaluat. Lichid pleural stâng, cantitate greu de estimat. Fără lichid în pericard."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "eFAST: lichid pleural stâng în cantitate mare. Fără lichid în abdomen. Fără lichid în pericard.",
          alte: [
            "eFAST: în stânga, lichid pleural în cantitate mare. Fără lichid în abdomen. Fără lichid în pericard.",
            "eFAST: lichid pleural stâng în cantitate mare. Fără lichid în pericard. Fără lichid în abdomen."
          ] },
        { stadii: [0, 1], dupaDren: true, sansa: 1, concludent: true, text: "eFAST: puțin lichid pleural rezidual în stânga. Fără lichid în abdomen. Fără lichid în pericard.",
          alte: [
            "eFAST: în stânga, puțin lichid pleural rezidual. Fără lichid în abdomen. Fără lichid în pericard.",
            "eFAST: puțin lichid pleural rezidual în stânga. Fără lichid în pericard. Fără lichid în abdomen."
          ] },
        { stadii: [2], dupaDren: true, sansa: 1, concludent: true, text: "eFAST: lichid pleural stâng, care se reface după dren. Fără lichid în abdomen. Fără lichid în pericard.",
          alte: [
            "eFAST: lichid pleural stâng, care s-a refăcut după dren. Fără lichid în abdomen. Fără lichid în pericard.",
            "eFAST: lichid pleural stâng, care se reface după dren. Fără lichid în pericard. Fără lichid în abdomen."
          ] }  // aprobat de autor
      ],
      ct: [
        { stadii: [0], sansa: 0.95, concludent: true, text: "Hemotorax stâng moderat. Fără semne de leziune diafragmatică. Fără lichid în abdomen.",
          alte: [
            "Fără semne de leziune diafragmatică. Hemotorax stâng moderat. Fără lichid în abdomen.",
            "Hemotorax stâng moderat. Fără lichid în abdomen. Fără semne de leziune diafragmatică."
          ] },
        { stadii: [0], sansa: 0.05, concludent: false, text: "Lichid pleural stâng. Diafragmul nu poate fi evaluat. Fără lichid vizibil în abdomen.",
          alte: [
            "Diafragmul nu poate fi evaluat. Lichid pleural stâng. Fără lichid vizibil în abdomen.",
            "Lichid pleural stâng, din cauza căruia diafragmul nu poate fi evaluat. Fără lichid vizibil în abdomen."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Hemotorax stâng mare, plămân colabat la bază. Fără lichid în abdomen.",
          alte: [
            "Plămân colabat la bază, hemotorax stâng mare. Fără lichid în abdomen.",
            "Hemotorax stâng mare. Plămân colabat la bază. Fără lichid în abdomen."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0, 1], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună, puțin lichid pleural rezidual. Fără semne de leziune diafragmatică. Abdomen fără leziuni.",
          alte: [
            "Puțin lichid pleural rezidual, dren în poziție bună. Abdomen fără leziuni. Fără semne de leziune diafragmatică.",
            "Dren în poziție bună. Lichid pleural rezidual, în cantitate mică. Fără semne de leziune diafragmatică. Abdomen fără leziuni."
          ] },
        { stadii: [2], dupaDren: true, sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }  // aprobat de autor
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.9, concludent: true, text: "Lichid pleural stâng în cantitate medie, cu densitate hematică. Diafragm cu contur continuu. Mediastin fără hematom. Fără lichid în abdomen.",
          alte: [
            "Diafragm cu contur continuu. Lichid pleural stâng, cu densitate hematică, în cantitate medie. Mediastin fără hematom. Fără lichid în abdomen.",
            "Lichid pleural stâng în cantitate medie, cu densitate hematică. Mediastin fără hematom. Fără lichid în abdomen. Diafragm cu contur continuu."
          ] },
        { stadii: [0], sansa: 0.1, concludent: false, text: "Lichid pleural stâng. Diafragmul nu poate fi evaluat. Fără lichid vizibil în abdomen.",
          alte: [
            "Diafragmul nu poate fi evaluat. Lichid pleural stâng. Fără lichid vizibil în abdomen.",
            "Lichid pleural stâng, din cauza căruia diafragmul nu poate fi evaluat. Fără lichid vizibil în abdomen."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Lichid pleural stâng în cantitate mare, cu densitate hematică, plămân colabat la bază. Mediastin fără hematom. Fără lichid în abdomen.",
          alte: [
            "Plămân colabat la bază. Lichid pleural stâng, cu densitate hematică, în cantitate mare. Mediastin fără hematom. Fără lichid în abdomen.",
            "Lichid pleural stâng în cantitate mare, cu densitate hematică. Mediastin fără hematom. Fără lichid în abdomen. Plămân colabat la bază."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0, 1], sansa: 1, concludent: true, dupaDren: true, text: "Dren în poziție bună, puțin lichid pleural rezidual. Diafragm cu contur continuu. Fără lichid sau gaz liber în abdomen.",
          alte: [
            "Puțin lichid pleural rezidual, dren în poziție bună. Diafragm cu contur continuu. Fără lichid sau gaz liber în abdomen.",
            "Dren în poziție bună. Diafragm cu contur continuu. Lichid pleural rezidual, în cantitate mică. Fără lichid sau gaz liber în abdomen."
          ] },
        { stadii: [2], sansa: 1, concludent: false, dupaDren: true, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    radiografii: {                       // șansele: aprobate de autor
      torace: [
        { stadii: [0], sansa: 0.75, concludent: true, text: "Lichid pleural stâng în cantitate medie.",
          alte: [
            "În stânga, lichid pleural în cantitate medie.",
            "Lichid pleural stâng în cantitate medie, până la jumătatea câmpului pulmonar."
          ] },
        { stadii: [0], sansa: 0.25, concludent: false, text: "Hipotransparență la baza stângă. Cantitatea de lichid nu se poate estima.",
          alte: [
            "Cantitatea de lichid nu se poate estima. Hipotransparență la baza stângă.",
            "Hipotransparență la baza stângă, cu lichid a cărui cantitate nu se poate estima."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Lichid pleural stâng în cantitate mare, plămân colabat la bază.",
          alte: [
            "Plămân colabat la bază. Lichid pleural stâng în cantitate mare.",
            "Lichid pleural stâng în cantitate mare. Plămân colabat la bază."
          ] },
        { stadii: [0, 1], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună, puțin lichid pleural rezidual.",
          alte: [
            "Puțin lichid pleural rezidual, dren în poziție bună.",
            "Dren în poziție bună. Lichid pleural rezidual, în cantitate mică."
          ] },
        { stadii: [2], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună. Lichid pleural stâng în cantitate medie.",
          alte: [
            "Lichid pleural stâng în cantitate medie. Dren în poziție bună.",
            "Dren în poziție bună. În stânga, lichid pleural în cantitate medie."
          ] }  // aprobat de autor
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
        nume: "Toracotomie exploratorie, fără gest chirurgical necesar",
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
      "Impact cu volanul, într-un accident, acum 2 ore. Durere toracică la respirație.",
    "A alunecat pe trepte acum 5 ore și s-a lovit la nivelul hemitoracelui stâng. Durere la inspir și la tuse."
    ],
    stadii: [
      {
        semne: { TA: "140/80", AV: 94, temp: 36.8, SpO2: 93 },
        examen: "Durere și crepitații la nivelul arcurilor costale 6–8 stângi. Murmur prezent bilateral, diminuat pe stânga, respirație superficială. Abdomen suplu.",
          examenAlte: [
            "Respirație superficială. Durere și crepitații la nivelul arcurilor costale 5–7 stângi. Murmur prezent bilateral, diminuat pe stânga. Abdomen suplu.",
            "Durere și crepitații la nivelul arcurilor costale 7–9 stângi. Respirație superficială. Abdomen suplu. Murmur prezent bilateral, diminuat pe stânga."
          ],
        sansaAgravare: 0.0013            // decizia autorului, 1% în 4 ore
      },
      {
        semne: { TA: "125/70", AV: 110, temp: 38.3, SpO2: 89 },
        examen: "Respirație superficială și rapidă, raluri la baza stângă, tuse ineficientă. Abdomen suplu.",
          examenAlte: [
            "Tuse ineficientă, raluri la baza stângă. Respirație superficială și rapidă. Abdomen suplu.",
            "Raluri la baza stângă. Respirație superficială și rapidă. Abdomen suplu. Tuse ineficientă."
          ],
        sansaAgravare: 0.0201            // decizia autorului, 15% în 4 ore
      },
      {
        semne: { TA: "95/55", AV: 128, temp: 38.9, SpO2: 82 },
        examen: "Epuizare respiratorie, raluri întinse pe stânga, confuzie.",
          examenAlte: [
            "Confuzie, epuizare respiratorie. Raluri întinse pe stânga.",
            "Raluri întinse pe stânga. Epuizare respiratorie, confuzie."
          ],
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
        { stadii: [0], sansa: 0.7, concludent: false, text: "eFAST: glisaj pleural prezent bilateral. Fără lichid pleural sau abdominal. Fără lichid în pericard.",
          alte: [
            "eFAST: glisaj pleural prezent bilateral. Fără lichid în pericard. Fără lichid pleural sau abdominal.",
            "eFAST: glisaj pleural prezent, în dreapta și în stânga. Fără lichid pleural sau abdominal. Fără lichid în pericard."
          ] },
        { stadii: [0], sansa: 0.3, concludent: false, text: "eFAST: glisaj pleural prezent, lamă pleurală fină în stânga. Fără lichid în abdomen. Fără lichid în pericard.",
          alte: [
            "eFAST: în stânga, o lamă pleurală fină. Glisaj pleural prezent. Fără lichid în abdomen. Fără lichid în pericard.",
            "eFAST: glisaj pleural prezent, lamă pleurală fină în stânga. Fără lichid în pericard. Fără lichid în abdomen."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "eFAST: glisaj pleural prezent, condensare la baza stângă. Fără lichid în abdomen. Fără lichid în pericard.",
          alte: [
            "eFAST: condensare la baza stângă, glisaj pleural prezent. Fără lichid în abdomen. Fără lichid în pericard.",
            "eFAST: glisaj pleural prezent, condensare la baza stângă. Fără lichid în pericard. Fără lichid în abdomen."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 0.95, concludent: true, text: "Fracturi ale arcurilor costale 6–8 stângi, fără deplasare, mică zonă de contuzie pulmonară. Fără aer sau lichid pleural. Aortă fără leziuni.",
          alte: [
            "Mică zonă de contuzie pulmonară. Fracturi ale arcurilor costale 5–7 stângi, fără deplasare. Fără aer sau lichid pleural. Aortă fără leziuni.",
            "Fracturi ale arcurilor costale 7–9 stângi, fără deplasare. Mică zonă de contuzie pulmonară. Aortă fără leziuni. Fără aer sau lichid pleural."
          ] },
        { stadii: [0], sansa: 0.05, concludent: false, text: "Fracturi costale stângi. Lamă pleurală fină, greu de deosebit de contuzie.",
          alte: [
            "Lamă pleurală fină, greu de deosebit de contuzie. Fracturi costale stângi.",
            "Fracturi costale stângi. O lamă pleurală fină nu se poate deosebi bine de contuzie."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Fracturi ale arcurilor costale 6–8 stângi, contuzie pulmonară întinsă, cu condensare la bază. Fără pneumotorax.",
          alte: [
            "Contuzie pulmonară întinsă, cu condensare la bază. Fracturi ale arcurilor costale 5–7 stângi. Fără pneumotorax.",
            "Fracturi ale arcurilor costale 7–9 stângi. Contuzie pulmonară întinsă, cu condensare la bază. Fără pneumotorax."
          ] }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.95, concludent: true, text: "Fracturi ale arcurilor costale 6–8 stângi, fără deplasare, mică zonă de contuzie pulmonară. Fără aer sau lichid pleural. Mediastin fără hematom.",
          alte: [
            "Mică zonă de contuzie pulmonară. Fracturi ale arcurilor costale 5–7 stângi, fără deplasare. Fără aer sau lichid pleural. Mediastin fără hematom.",
            "Fracturi ale arcurilor costale 7–9 stângi, fără deplasare. Mică zonă de contuzie pulmonară. Mediastin fără hematom. Fără aer sau lichid pleural."
          ] },
        { stadii: [0], sansa: 0.05, concludent: false, text: "Fracturi costale stângi. Lamă pleurală fină, greu de deosebit de contuzie. Mediastin fără hematom.",
          alte: [
            "Lamă pleurală fină, greu de deosebit de contuzie. Fracturi costale stângi. Mediastin fără hematom.",
            "Fracturi costale stângi. Mediastin fără hematom. O lamă pleurală fină nu se poate deosebi bine de contuzie."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Fracturi ale arcurilor costale 6–8 stângi, contuzie pulmonară întinsă, cu condensare la bază. Fără pneumotorax. Mediastin fără hematom.",
          alte: [
            "Contuzie pulmonară întinsă, cu condensare la bază. Fracturi ale arcurilor costale 5–7 stângi. Fără pneumotorax. Mediastin fără hematom.",
            "Fracturi ale arcurilor costale 7–9 stângi. Contuzie pulmonară întinsă, cu condensare la bază. Mediastin fără hematom. Fără pneumotorax."
          ] }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0], sansa: 0.50, concludent: true, text: "Fracturi ale arcurilor costale 6–8 stângi. Fără pneumotorax, fără lichid pleural.",
          alte: [
            "Fără pneumotorax, fără lichid pleural. Fracturi ale arcurilor costale 5–7 stângi.",
            "Fracturi ale arcurilor costale 7–9 stângi. Fără lichid pleural, fără pneumotorax."
          ] },
        { stadii: [0], sansa: 0.25, concludent: false, text: "Fracturi costale stângi. Baza stângă este greu de evaluat.",
          alte: [
            "Baza stângă este greu de evaluat. Fracturi costale stângi.",
            "Fracturi costale stângi. Baza stângă nu se poate evalua bine."
          ] },
        { stadii: [0], sansa: 0.25, concludent: false, text: "Fără fracturi costale vizibile. Fără pneumotorax, fără lichid pleural.",
          alte: [
            "Fără pneumotorax, fără lichid pleural. Fără fracturi costale vizibile.",
            "Fără fracturi costale vizibile. Fără lichid pleural, fără pneumotorax."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Fracturi ale arcurilor costale 6–8 stângi, condensare la baza stângă. Fără pneumotorax.",
          alte: [
            "Condensare la baza stângă. Fracturi ale arcurilor costale 5–7 stângi. Fără pneumotorax.",
            "Fracturi ale arcurilor costale 7–9 stângi. Fără pneumotorax. Condensare la baza stângă."
          ] }
      ]
    },
    diagnostic: "Fracturi costale cu contuzie pulmonară",
    prezumtiv: { corect: "fracturi-costale", acceptabil: ["traumatism-toracic"] },
    stabilizare: { sange: 0, factor: 0.8 },  // factor: review, aprobat de autor
    internare: { pat: 0.4, ati: 0.25 },
    sectieDacaLipsesteATI: true,
    scor: { internatNeoperat: [1, 0.7, 0.3], internatPeSectie: [1, 0.5, 0.1], operat: 0.4, operatCuComplicatii: 0.2 },  // internatPeSectie: ca la pancreatită, aprobat de autor
    operatie: {
      nume: "Toracotomie exploratorie, fără gest chirurgical necesar",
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
      "Accident rutier acum 2 ore, cu centura de siguranță cuplată. Durere în hipocondrul drept.",
      "Cădere de la 2 metri, pe partea dreaptă, acum 3 ore. Durere sub rebordul costal drept.",
    "Lovitură de copită sub rebordul costal drept, acum 2 ore. Durere în hipocondrul drept."
    ],
    stadii: [
      {
        semne: { TA: "120/75", AV: 98, temp: 36.7, SpO2: 98 },
        examen: "Durere la palpare în hipocondrul drept, echimoză pe flancul drept. Fără apărare. Murmur prezent bilateral.",
          examenAlte: [
            "Echimoză pe flancul drept. Durere la palpare în hipocondrul drept. Murmur prezent bilateral. Fără apărare.",
            "Hipocondrul drept este dureros la palpare. Fără apărare. Echimoză pe flancul drept. Murmur prezent bilateral."
          ],
        sansaAgravare: 0.0064            // decizia autorului, 5% în 4 ore
      },
      {
        semne: { TA: "100/60", AV: 120, temp: 36.3, SpO2: 96 },
        examen: "Durere abdominală difuză, apărare în hemiabdomenul drept. Paloare, transpirații.",
          examenAlte: [
            "Paloare, transpirații. Apărare în hemiabdomenul drept, durere abdominală difuză.",
            "Durere abdominală difuză. Transpirații, paloare. Apărare în hemiabdomenul drept."
          ],
        sansaAgravare: 0.0353            // decizia autorului, 25% în 4 ore
      },
      {
        semne: { TA: "70/40", AV: 142, temp: 35.6, SpO2: 91 },
        examen: "Abdomen destins, extremități reci, obnubilare.",
          examenAlte: [
            "Obnubilare, extremități reci. Abdomen destins.",
            "Abdomen destins. Extremități reci, obnubilare."
          ],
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
        { stadii: [0], sansa: 0.5, concludent: true, text: "eFAST: zonă neomogenă în lobul hepatic drept, cu puțin lichid perihepatic. Fără pneumotorax. Fără lichid în pericard.",
          alte: [
            "eFAST: puțin lichid perihepatic. Zonă neomogenă în lobul hepatic drept. Fără pneumotorax. Fără lichid în pericard.",
            "eFAST: în lobul hepatic drept, o zonă neomogenă, cu puțin lichid perihepatic. Fără lichid în pericard. Fără pneumotorax."
          ] },
        { stadii: [0], sansa: 0.2, concludent: false, text: "eFAST: puțin lichid perihepatic. Fără pneumotorax. Fără lichid în pericard.",
          alte: [
            "eFAST: perihepatic, puțin lichid. Fără pneumotorax. Fără lichid în pericard.",
            "eFAST: puțin lichid perihepatic. Fără lichid în pericard. Fără pneumotorax."
          ] },
        { stadii: [0], sansa: 0.3, concludent: false, text: "eFAST: fără lichid liber evident, examinare limitată. Fără pneumotorax. Fără lichid în pericard.",
          alte: [
            "eFAST: examinare limitată, fără lichid liber evident. Fără pneumotorax. Fără lichid în pericard.",
            "eFAST: fără lichid liber evident, dar examinarea este limitată. Fără lichid în pericard. Fără pneumotorax."
          ] },
        { stadii: [1], sansa: 0.5, concludent: true, text: "eFAST: zonă neomogenă în lobul hepatic drept, lichid perihepatic și în pelvis. Fără pneumotorax. Fără lichid în pericard.",
          alte: [
            "eFAST: lichid perihepatic și în pelvis. Zonă neomogenă în lobul hepatic drept. Fără pneumotorax. Fără lichid în pericard.",
            "eFAST: în lobul hepatic drept, o zonă neomogenă. Lichid în pelvis și perihepatic. Fără lichid în pericard. Fără pneumotorax."
          ] },
        { stadii: [1], sansa: 0.5, concludent: false, text: "eFAST: lichid perihepatic și în pelvis. Fără pneumotorax. Fără lichid în pericard.",
          alte: [
            "eFAST: lichid în pelvis și perihepatic. Fără pneumotorax. Fără lichid în pericard.",
            "eFAST: lichid perihepatic și în pelvis. Fără lichid în pericard. Fără pneumotorax."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "eFAST: lichid în toate cadranele. Fără pneumotorax. Fără lichid în pericard.",
          alte: [
            "eFAST: lichid în toate cadranele, mai mult în dreapta. Fără pneumotorax. Fără lichid în pericard.",
            "eFAST: lichid în toate cadranele. Fără lichid în pericard. Fără pneumotorax."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 0.90, concludent: true, text: "Lacerație hepatică de 3 cm, fără extravazare. Puțin lichid perihepatic.",
          alte: [
            "Puțin lichid perihepatic. Lacerație hepatică de 3,5 cm, fără extravazare.",
            "Lacerație hepatică de 2,5 cm. Fără extravazare. Puțin lichid perihepatic."
          ] },
        { stadii: [0], sansa: 0.10, concludent: false, text: "Lamă fină de lichid perihepatic. Zonă hepatică neomogenă, greu de caracterizat.",
          alte: [
            "Zonă hepatică neomogenă, greu de caracterizat. Lamă fină de lichid perihepatic.",
            "Lamă fină de lichid perihepatic și o zonă hepatică neomogenă, greu de caracterizat."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Lacerație hepatică de 3 cm, cu lichid în cantitate mai mare, perihepatic și în pelvis. Fără extravazare arterială evidentă.",
          alte: [
            "Lichid în cantitate mai mare, perihepatic și în pelvis. Lacerație hepatică de 3,5 cm. Fără extravazare arterială evidentă.",
            "Lacerație hepatică de 2,5 cm. Lichid perihepatic și în pelvis, în cantitate mai mare. Fără extravazare arterială evidentă."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.6, concludent: false, text: "Zonă hipodensă, imprecis delimitată, în lobul hepatic drept. Puțin lichid perihepatic, cu densitate hematică. Fără gaz liber.",
          alte: [
            "Puțin lichid perihepatic, cu densitate hematică. În lobul hepatic drept, o zonă hipodensă, imprecis delimitată. Fără gaz liber.",
            "Zonă hipodensă, imprecis delimitată, în lobul hepatic drept. Fără gaz liber. Puțin lichid perihepatic, cu densitate hematică."
          ] },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Puțin lichid perihepatic, cu densitate hematică. În ficat nu se disting zone modificate. Fără gaz liber.",
          alte: [
            "În ficat nu se disting zone modificate. Puțin lichid perihepatic, cu densitate hematică. Fără gaz liber.",
            "Puțin lichid perihepatic, cu densitate hematică. Fără gaz liber. În ficat nu se disting zone modificate."
          ] },
        { stadii: [1], sansa: 0.6, concludent: true, text: "Lichid cu densitate hematică, perihepatic și în pelvis, cu un cheag lângă lobul hepatic drept, unde se vede o zonă hipodensă.",
          alte: [
            "Cheag lângă lobul hepatic drept, unde se vede o zonă hipodensă. Lichid cu densitate hematică, perihepatic și în pelvis.",
            "Lichid cu densitate hematică, în pelvis și perihepatic. Lobul hepatic drept are o zonă hipodensă, cu un cheag alături."
          ] },
        { stadii: [1], sansa: 0.4, concludent: false, text: "Lichid cu densitate hematică, perihepatic și în pelvis. Sursa sângerării nu se distinge. Fără gaz liber.",
          alte: [
            "Sursa sângerării nu se distinge. Lichid cu densitate hematică, perihepatic și în pelvis. Fără gaz liber.",
            "Lichid cu densitate hematică, în pelvis și perihepatic. Nu se distinge sursa sângerării. Fără gaz liber."
          ] },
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
      nume: "Hemostază hepatică și packing perihepatic",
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
      "Accident de motocicletă acum 45 de minute, lovitură pe partea stângă. Dispnee și dureri abdominale.",
      "Strivire între două utilaje acum o oră, pe partea stângă. Dispnee, durere sub rebordul costal stâng.",
    "Accident pe trecerea de pietoni, acum 40 de minute, cu lovitură pe partea stângă. Dispnee și dureri abdominale."
    ],
    stadii: [
      {
        semne: { TA: "110/70", AV: 106, temp: 36.4, SpO2: 89 },
        examen: "Murmur absent la baza stângă, emfizem subcutanat. Apărare în hipocondrul stâng. Paloare.",
          examenAlte: [
            "Apărare în hipocondrul stâng. Murmur absent la baza stângă, emfizem subcutanat. Paloare.",
            "Paloare. Murmur absent la baza stângă. Emfizem subcutanat. Apărare în hipocondrul stâng."
          ],
        dupaDren: {
          semne: { TA: "110/70", AV: 100, temp: 36.4, SpO2: 95 },
          examen: "Murmur prezent bilateral. Apărarea din hipocondrul stâng persistă. Paloare.",
            examenAlte: [
              "Apărarea din hipocondrul stâng persistă. Murmur prezent bilateral. Paloare.",
              "Paloare. Murmur prezent bilateral, dar apărarea din hipocondrul stâng persistă."
            ]
        },
        sansaAgravare: 0.083             // decizia autorului, 50% în 4 ore
      },
      {
        semne: { TA: "85/50", AV: 134, temp: 36, SpO2: 83 },
        examen: "Murmur absent pe stânga, dispnee severă. Abdomen destins, dureros difuz. Transpirații reci.",
          examenAlte: [
            "Transpirații reci, dispnee severă. Murmur absent pe stânga. Abdomen destins, dureros difuz.",
            "Abdomen destins, dureros difuz. Murmur absent pe stânga. Dispnee severă, transpirații reci."
          ],
        dupaDren: {
          semne: { TA: "85/50", AV: 130, temp: 36, SpO2: 92 },
          examen: "Respirație ameliorată, murmur prezent. Abdomen destins, dureros difuz. Transpirații reci.",
            examenAlte: [
              "Transpirații reci. Murmur prezent, respirație ameliorată. Abdomen destins, dureros difuz.",
              "Abdomen destins, dureros difuz. Respirație ameliorată, murmur prezent. Transpirații reci."
            ]
        },
        sansaAgravare: 0.1724            // decizia autorului, 78% în 4 ore
      },
      {
        semne: { TA: "55/30", AV: 150, temp: 35.1, SpO2: 72 },
        examen: "Murmur absent pe stânga, cianoză, abdomen în tensiune, puls periferic abia perceptibil.",
          examenAlte: [
            "Abdomen în tensiune. Cianoză, murmur absent pe stânga. Puls periferic abia perceptibil.",
            "Puls periferic abia perceptibil, cianoză. Murmur absent pe stânga. Abdomen în tensiune."
          ],
        dupaDren: {
          semne: { TA: "65/35", AV: 146, temp: 35.1, SpO2: 86 },
          examen: "Murmur diminuat pe stânga. Abdomen în tensiune, puls periferic abia perceptibil.",
            examenAlte: [
              "Abdomen în tensiune. Murmur diminuat pe stânga. Puls periferic abia perceptibil.",
              "Puls periferic abia perceptibil. Murmur diminuat pe stânga, abdomen în tensiune."
            ]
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
        { stadii: [0], sansa: 0.8, concludent: true, text: "eFAST: fără glisaj pleural în stânga, lichid pleural stâng. Splină neomogenă, cu contur neregulat, și lichid perisplenic. Fără lichid în pericard.",
          alte: [
            "eFAST: fără glisaj pleural în stânga, lichid pleural stâng. Lichid perisplenic. Splină neomogenă, cu contur neregulat. Fără lichid în pericard.",
            "eFAST: lichid pleural stâng, fără glisaj pleural în stânga. Splină neomogenă, al cărei contur este neregulat, și lichid perisplenic. Fără lichid în pericard."
          ] },
        { stadii: [0], sansa: 0.2, concludent: false, text: "eFAST: fără glisaj pleural în stânga, lichid pleural stâng. Etajul abdominal superior este dificil de evaluat. Fără lichid în pericard.",
          alte: [
            "eFAST: etajul abdominal superior este dificil de evaluat. Fără glisaj pleural în stânga, lichid pleural stâng. Fără lichid în pericard.",
            "eFAST: lichid pleural stâng, fără glisaj pleural în stânga. Etajul abdominal superior este dificil de evaluat. Fără lichid în pericard."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "eFAST: fără glisaj pleural în stânga, lichid pleural stâng și lichid în toate cadranele abdominale. Fără lichid în pericard.",
          alte: [
            "eFAST: lichid în toate cadranele abdominale. Fără glisaj pleural în stânga, lichid pleural stâng. Fără lichid în pericard.",
            "eFAST: lichid pleural stâng, fără glisaj pleural în stânga. Lichid în toate cadranele abdominale. Fără lichid în pericard."
          ] },
        { stadii: [0], dupaDren: true, sansa: 0.8, concludent: true, text: "eFAST: glisaj pleural prezent în stânga. Splină neomogenă, cu contur neregulat, lichid perisplenic și în pelvis. Fără lichid în pericard.",
          alte: [
            "eFAST: splină neomogenă, cu contur neregulat, lichid perisplenic și în pelvis. Glisaj pleural prezent în stânga. Fără lichid în pericard.",
            "eFAST: glisaj pleural prezent în stânga. Lichid în pelvis și perisplenic. Splină neomogenă, al cărei contur este neregulat. Fără lichid în pericard."
          ] },
        { stadii: [0], dupaDren: true, sansa: 0.2, concludent: false, text: "eFAST: glisaj pleural prezent în stânga. Lichid în pelvis. Etajul abdominal superior este dificil de evaluat. Fără lichid în pericard.",
          alte: [
            "eFAST: etajul abdominal superior este dificil de evaluat. Lichid în pelvis. Glisaj pleural prezent în stânga. Fără lichid în pericard.",
            "eFAST: lichid în pelvis. Glisaj pleural prezent în stânga. Etajul abdominal superior este dificil de evaluat. Fără lichid în pericard."
          ] },
        { stadii: [1, 2], dupaDren: true, sansa: 1, concludent: true, text: "eFAST: glisaj pleural prezent în stânga. Lichid în toate cadranele abdominale. Fără lichid în pericard.",
          alte: [
            "eFAST: lichid în toate cadranele abdominale. Glisaj pleural prezent în stânga. Fără lichid în pericard.",
            "eFAST: glisaj pleural prezent în stânga. Fără lichid în pericard. Lichid în toate cadranele abdominale."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 0.90, concludent: true, text: "Hemopneumotorax stâng, fracturi ale arcurilor costale 7–10 stângi. Ruptură splenică cu extravazare, lichid liber în cantitate medie.",
          alte: [
            "Ruptură splenică cu extravazare, lichid liber în cantitate medie. Hemopneumotorax stâng, fracturi ale arcurilor costale 8–10 stângi.",
            "Hemopneumotorax stâng, fracturi ale arcurilor costale 6–9 stângi. Lichid liber în cantitate medie. Ruptură splenică cu extravazare."
          ] },
        { stadii: [0], sansa: 0.10, concludent: false, text: "Hemopneumotorax stâng. Lichid perisplenic, splină greu de evaluat din cauza mișcărilor respiratorii.",
          alte: [
            "Lichid perisplenic. Splină greu de evaluat din cauza mișcărilor respiratorii. Hemopneumotorax stâng.",
            "Hemopneumotorax stâng. Din cauza mișcărilor respiratorii, splina este greu de evaluat. Lichid perisplenic."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună, plămân stâng reexpansionat. Ruptură splenică cu extravazare, lichid liber în cantitate medie.",
          alte: [
            "Ruptură splenică cu extravazare, lichid liber în cantitate medie. Plămân stâng reexpansionat, dren în poziție bună.",
            "Dren în poziție bună, plămân stâng reexpansionat. Lichid liber în cantitate medie. Ruptură splenică cu extravazare."
          ] },
        { stadii: [1, 2], dupaDren: true, sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.55, concludent: false, text: "Hemopneumotorax stâng, fracturi ale arcurilor costale 7–10 stângi. Lichid abdominal cu densitate hematică, în cantitate medie, cu un cheag lângă splină. Fără gaz liber în abdomen.",
          alte: [
            "Lichid abdominal cu densitate hematică, în cantitate medie, cu un cheag lângă splină. Hemopneumotorax stâng, fracturi ale arcurilor costale 8–10 stângi. Fără gaz liber în abdomen.",
            "Hemopneumotorax stâng, fracturi ale arcurilor costale 6–9 stângi. Cheag lângă splină. Lichid abdominal cu densitate hematică, în cantitate medie. Fără gaz liber în abdomen."
          ] },
        { stadii: [0], sansa: 0.35, concludent: false, text: "Hemopneumotorax stâng, fracturi ale arcurilor costale 7–10 stângi. Lichid abdominal cu densitate hematică, în cantitate medie. În splină nu se disting zone modificate. Fără gaz liber în abdomen.",
          alte: [
            "Lichid abdominal cu densitate hematică, în cantitate medie. În splină nu se disting zone modificate. Hemopneumotorax stâng, fracturi ale arcurilor costale 8–10 stângi. Fără gaz liber în abdomen.",
            "Hemopneumotorax stâng, fracturi ale arcurilor costale 6–9 stângi. În splină nu se disting zone modificate. Lichid abdominal cu densitate hematică, în cantitate medie. Fără gaz liber în abdomen."
          ] },
        { stadii: [0], sansa: 0.1, concludent: false, text: "Hemopneumotorax stâng. Lichid perisplenic, splină greu de evaluat din cauza mișcărilor respiratorii.",
          alte: [
            "Lichid perisplenic. Splină greu de evaluat din cauza mișcărilor respiratorii. Hemopneumotorax stâng.",
            "Hemopneumotorax stâng. Din cauza mișcărilor respiratorii, splina este greu de evaluat. Lichid perisplenic."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0], sansa: 0.6, concludent: false, dupaDren: true, text: "Dren în poziție bună, plămân stâng reexpansionat. Lichid abdominal cu densitate hematică, în cantitate medie, cu un cheag lângă splină. Fără gaz liber în abdomen.",
          alte: [
            "Lichid abdominal cu densitate hematică, în cantitate medie, cu un cheag lângă splină. Plămân stâng reexpansionat, dren în poziție bună. Fără gaz liber în abdomen.",
            "Dren în poziție bună, plămân stâng reexpansionat. Cheag lângă splină. Lichid abdominal cu densitate hematică, în cantitate medie. Fără gaz liber în abdomen."
          ] },
        { stadii: [0], sansa: 0.4, concludent: false, dupaDren: true, text: "Dren în poziție bună, plămân stâng reexpansionat. Lichid abdominal cu densitate hematică, în cantitate medie. În splină nu se disting zone modificate.",
          alte: [
            "Lichid abdominal cu densitate hematică, în cantitate medie. În splină nu se disting zone modificate. Plămân stâng reexpansionat, dren în poziție bună.",
            "Dren în poziție bună, plămân stâng reexpansionat. În splină nu se disting zone modificate. Lichid abdominal cu densitate hematică, în cantitate medie."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: false, dupaDren: true, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0, 1, 2], sansa: 1, concludent: false, text: "Pneumotorax și lichid pleural în stânga, fracturi ale arcurilor costale 7–10 stângi.",
          alte: [
            "Fracturi ale arcurilor costale 8–10 stângi. Pneumotorax și lichid pleural în stânga.",
            "Pneumotorax și lichid pleural în stânga. Fracturi ale arcurilor costale 6–9 stângi."
          ] },
        { stadii: [0, 1, 2], dupaDren: true, sansa: 1, concludent: false, text: "Dren în poziție bună, plămân stâng reexpansionat. Fracturi ale arcurilor costale 7–10 stângi.",
          alte: [
            "Fracturi ale arcurilor costale 8–10 stângi. Plămân stâng reexpansionat, dren în poziție bună.",
            "Dren în poziție bună. Fracturi ale arcurilor costale 6–9 stângi. Plămân stâng reexpansionat."
          ] }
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
    lectie: "Primul gest este pleurostoma. Apoi abdomenul decide: la pacientul stabil se continuă investigațiile, iar cel instabil merge direct în sală."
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
      "Plagă înjunghiată sub rebordul costal stâng, acum o oră. Durere la respirație și în epigastru.",
      "Plagă înjunghiată la baza hemitoracelui stâng, acum 40 de minute. Durere la respirație.",
    "Plagă înjunghiată la baza hemitoracelui stâng, acum 50 de minute, la o altercație. Durere la respirație, care iradiază în epigastru."
    ],
    stadii: [
      {
        semne: { TA: "125/75", AV: 102, temp: 36.7, SpO2: 92 },
        examen: "Murmur diminuat la baza stângă. Durere și apărare discretă în hipocondrul stâng.",
          examenAlte: [
            "Durere și apărare discretă în hipocondrul stâng. Murmur diminuat la baza stângă.",
            "Hipocondrul stâng este dureros, cu apărare discretă. Murmur diminuat la baza stângă."
          ],
        dupaDren: {
          semne: { TA: "125/75", AV: 94, temp: 36.7, SpO2: 97 },
          examen: "Murmur prezent bilateral. Durerea și apărarea din hipocondrul stâng persistă.",
            examenAlte: [
              "Durerea și apărarea din hipocondrul stâng persistă. Murmur prezent bilateral.",
              "Murmur prezent bilateral. În hipocondrul stâng persistă durerea și apărarea."
            ]
        },
        sansaAgravare: 0.075             // review, aprobat de autor
      },
      {
        semne: { TA: "105/60", AV: 122, temp: 37.9, SpO2: 86 },
        examen: "Murmur absent la baza stângă. Contractură în etajul abdominal superior.",
          examenAlte: [
            "Contractură în etajul abdominal superior. Murmur absent la baza stângă.",
            "Contractură în tot etajul abdominal superior. Murmur absent la baza stângă."
          ],
        dupaDren: {
          semne: { TA: "105/60", AV: 118, temp: 37.9, SpO2: 94 },
          examen: "Murmur prezent bilateral. Contractură în etajul abdominal superior.",
            examenAlte: [
              "Contractură în etajul abdominal superior. Murmur prezent bilateral.",
              "Murmur prezent bilateral. Contractură în tot etajul abdominal superior."
            ]
        },
        sansaAgravare: 0.16              // decizia autorului
      },
      {
        semne: { TA: "75/45", AV: 142, temp: 38.4, SpO2: 78 },
        examen: "Murmur absent pe stânga, cianoză. Contractură generalizată, extremități reci.",
          examenAlte: [
            "Contractură generalizată, extremități reci. Cianoză, murmur absent pe stânga.",
            "Cianoză, extremități reci. Murmur absent pe stânga. Contractură generalizată."
          ],
        dupaDren: {
          semne: { TA: "80/45", AV: 138, temp: 38.4, SpO2: 88 },
          examen: "Murmur diminuat pe stânga. Contractură generalizată, extremități reci.",
            examenAlte: [
              "Contractură generalizată, extremități reci. Murmur diminuat pe stânga.",
              "Extremități reci. Murmur diminuat pe stânga. Contractură generalizată."
            ]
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
        { stadii: [0], sansa: 0.6, concludent: false, text: "eFAST: puțin lichid pleural stâng, glisaj absent la vârf. Lamă fină de lichid perisplenic. Fără lichid în pericard.",
          alte: [
            "eFAST: glisaj absent la vârf, puțin lichid pleural stâng. Lamă fină de lichid perisplenic. Fără lichid în pericard.",
            "eFAST: lamă fină de lichid perisplenic. Puțin lichid pleural stâng, glisaj absent la vârf. Fără lichid în pericard."
          ] },
        { stadii: [0], sansa: 0.4, concludent: false, text: "eFAST: puțin lichid pleural stâng, glisaj absent la vârf. Fără lichid vizibil în abdomen. Fără lichid în pericard.",
          alte: [
            "eFAST: glisaj absent la vârf, puțin lichid pleural stâng. Fără lichid vizibil în abdomen. Fără lichid în pericard.",
            "eFAST: puțin lichid pleural stâng, glisaj absent la vârf. Fără lichid în pericard. Fără lichid vizibil în abdomen."
          ] },
        { stadii: [1, 2], sansa: 0.85, concludent: true, text: "eFAST: fără glisaj pleural în stânga, lichid pleural stâng. Lichid în etajul abdominal superior și gaz liber anterior de ficat. Fără lichid în pericard.",
          alte: [
            "eFAST: gaz liber anterior de ficat și lichid în etajul abdominal superior. Fără glisaj pleural în stânga, lichid pleural stâng. Fără lichid în pericard.",
            "eFAST: lichid pleural stâng, fără glisaj pleural în stânga. Gaz liber anterior de ficat. Lichid în etajul abdominal superior. Fără lichid în pericard."
          ] },
        { stadii: [1, 2], sansa: 0.15, concludent: false, text: "eFAST: fără glisaj pleural în stânga, lichid pleural stâng. Lichid în etajul abdominal superior, fără o cauză vizibilă. Fără lichid în pericard.",
          alte: [
            "eFAST: lichid în etajul abdominal superior, fără o cauză vizibilă. Fără glisaj pleural în stânga, lichid pleural stâng. Fără lichid în pericard.",
            "eFAST: lichid pleural stâng, fără glisaj pleural în stânga. În etajul abdominal superior, lichid fără o cauză vizibilă. Fără lichid în pericard."
          ] },
        { stadii: [0], dupaDren: true, sansa: 0.6, concludent: false, text: "eFAST: glisaj pleural prezent în stânga. Lamă fină de lichid perisplenic. Fără lichid în pericard.",
          alte: [
            "eFAST: lamă fină de lichid perisplenic. Glisaj pleural prezent în stânga. Fără lichid în pericard.",
            "eFAST: glisaj pleural prezent în stânga. Fără lichid în pericard. Lamă fină de lichid perisplenic."
          ] },
        { stadii: [0], dupaDren: true, sansa: 0.4, concludent: false, text: "eFAST: glisaj pleural prezent în stânga. Fără lichid vizibil în abdomen. Fără lichid în pericard.",
          alte: [
            "eFAST: fără lichid vizibil în abdomen. Glisaj pleural prezent în stânga. Fără lichid în pericard.",
            "eFAST: glisaj pleural prezent în stânga. Fără lichid în pericard. Fără lichid vizibil în abdomen."
          ] },
        { stadii: [1, 2], dupaDren: true, sansa: 0.85, concludent: true, text: "eFAST: glisaj pleural prezent în stânga. Lichid în etajul abdominal superior și gaz liber anterior de ficat. Fără lichid în pericard.",
          alte: [
            "eFAST: gaz liber anterior de ficat și lichid în etajul abdominal superior. Glisaj pleural prezent în stânga. Fără lichid în pericard.",
            "eFAST: glisaj pleural prezent în stânga. Gaz liber anterior de ficat. Lichid în etajul abdominal superior. Fără lichid în pericard."
          ] },
        { stadii: [1, 2], dupaDren: true, sansa: 0.15, concludent: false, text: "eFAST: glisaj pleural prezent în stânga. Lichid în etajul abdominal superior, fără o cauză vizibilă. Fără lichid în pericard.",
          alte: [
            "eFAST: lichid în etajul abdominal superior, fără o cauză vizibilă. Glisaj pleural prezent în stânga. Fără lichid în pericard.",
            "eFAST: glisaj pleural prezent în stânga. În etajul abdominal superior, lichid fără o cauză vizibilă. Fără lichid în pericard."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 0.6, concludent: true, text: "Hemopneumotorax stâng mic. Bule de gaz sub diafragm și lichid perigastric.",
          alte: [
            "Lichid perigastric și bule de gaz sub diafragm. Hemopneumotorax stâng mic.",
            "Hemopneumotorax stâng mic. Bule de gaz sub diafragm. Lichid perigastric."
          ] },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Hemopneumotorax stâng mic. Diafragmul nu poate fi evaluat. Lamă fină de lichid perisplenic, splină fără leziuni.",
          alte: [
            "Diafragmul nu poate fi evaluat. Splină fără leziuni, lamă fină de lichid perisplenic. Hemopneumotorax stâng mic.",
            "Hemopneumotorax stâng mic. Lamă fină de lichid perisplenic, splină fără leziuni. Diafragmul nu poate fi evaluat."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Hemopneumotorax stâng. Pneumoperitoneu și lichid liber în etajul abdominal superior.",
          alte: [
            "Pneumoperitoneu și lichid liber în etajul abdominal superior. Hemopneumotorax stâng.",
            "Hemopneumotorax stâng. Lichid liber în etajul abdominal superior. Pneumoperitoneu."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0], dupaDren: true, sansa: 0.6, concludent: true, text: "Dren în poziție bună. Bule de gaz sub diafragm și lichid perigastric.",
          alte: [
            "Lichid perigastric și bule de gaz sub diafragm. Dren în poziție bună.",
            "Dren în poziție bună. Bule de gaz sub diafragm. Lichid perigastric."
          ] },
        { stadii: [0], dupaDren: true, sansa: 0.4, concludent: false, text: "Dren în poziție bună. Diafragmul nu poate fi evaluat. Lamă fină de lichid perisplenic, splină fără leziuni.",
          alte: [
            "Diafragmul nu poate fi evaluat. Splină fără leziuni, lamă fină de lichid perisplenic. Dren în poziție bună.",
            "Dren în poziție bună. Lamă fină de lichid perisplenic, splină fără leziuni. Diafragmul nu poate fi evaluat."
          ] },
        { stadii: [1], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună. Pneumoperitoneu și lichid liber în etajul abdominal superior.",
          alte: [
            "Pneumoperitoneu și lichid liber în etajul abdominal superior. Dren în poziție bună.",
            "Dren în poziție bună. Lichid liber în etajul abdominal superior. Pneumoperitoneu."
          ] },
        { stadii: [2], dupaDren: true, sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.6, concludent: true, text: "Hemopneumotorax stâng mic. Bule de gaz sub diafragm și lichid perigastric.",
          alte: [
            "Lichid perigastric și bule de gaz sub diafragm. Hemopneumotorax stâng mic.",
            "Hemopneumotorax stâng mic. Bule de gaz sub diafragm. Lichid perigastric."
          ] },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Hemopneumotorax stâng mic. Diafragmul nu poate fi evaluat. Lamă fină de lichid perisplenic. În splină nu se disting zone modificate.",
          alte: [
            "Diafragmul nu poate fi evaluat. În splină nu se disting zone modificate. Lamă fină de lichid perisplenic. Hemopneumotorax stâng mic.",
            "Hemopneumotorax stâng mic. Lamă fină de lichid perisplenic. În splină nu se disting zone modificate. Diafragmul nu poate fi evaluat."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Hemopneumotorax stâng. Pneumoperitoneu și lichid liber în etajul abdominal superior.",
          alte: [
            "Pneumoperitoneu și lichid liber în etajul abdominal superior. Hemopneumotorax stâng.",
            "Hemopneumotorax stâng. Lichid liber în etajul abdominal superior. Pneumoperitoneu."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." },
        { stadii: [0], sansa: 0.6, concludent: true, dupaDren: true, text: "Dren în poziție bună. Bule de gaz sub diafragm și lichid perigastric.",
          alte: [
            "Lichid perigastric și bule de gaz sub diafragm. Dren în poziție bună.",
            "Dren în poziție bună. Bule de gaz sub diafragm. Lichid perigastric."
          ] },
        { stadii: [0], sansa: 0.4, concludent: false, dupaDren: true, text: "Dren în poziție bună. Diafragmul nu poate fi evaluat. Lamă fină de lichid perisplenic. În splină nu se disting zone modificate.",
          alte: [
            "Diafragmul nu poate fi evaluat. În splină nu se disting zone modificate. Lamă fină de lichid perisplenic. Dren în poziție bună.",
            "Dren în poziție bună. Lamă fină de lichid perisplenic. În splină nu se disting zone modificate. Diafragmul nu poate fi evaluat."
          ] },
        { stadii: [1], sansa: 1, concludent: true, dupaDren: true, text: "Dren în poziție bună. Pneumoperitoneu și lichid liber în etajul abdominal superior.",
          alte: [
            "Pneumoperitoneu și lichid liber în etajul abdominal superior. Dren în poziție bună.",
            "Dren în poziție bună. Lichid liber în etajul abdominal superior. Pneumoperitoneu."
          ] },
        { stadii: [2], sansa: 1, concludent: false, dupaDren: true, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0], sansa: 0.3, concludent: true, text: "Pneumotorax stâng mic, puțin lichid pleural. Gaz sub diafragm.",
          alte: [
            "Gaz sub diafragm. Puțin lichid pleural, pneumotorax stâng mic.",
            "Pneumotorax stâng mic. Gaz sub diafragm. Puțin lichid pleural."
          ] },
        { stadii: [0], sansa: 0.7, concludent: false, text: "Pneumotorax stâng mic, puțin lichid pleural.",
          alte: [
            "Puțin lichid pleural, pneumotorax stâng mic.",
            "Pneumotorax stâng mic. În stânga, puțin lichid pleural."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Pneumotorax și lichid pleural în stânga. Gaz sub diafragm.",
          alte: [
            "Gaz sub diafragm. Pneumotorax și lichid pleural în stânga.",
            "Lichid pleural în stânga. Pneumotorax stâng. Gaz sub diafragm."
          ] },
        { stadii: [0], dupaDren: true, sansa: 0.3, concludent: true, text: "Dren în poziție bună. Gaz sub diafragm.",
          alte: [
            "Gaz sub diafragm. Dren în poziție bună.",
            "Drenul este în poziție bună. Gaz sub diafragm."
          ] },
        { stadii: [0], dupaDren: true, sansa: 0.7, concludent: false, text: "Dren în poziție bună, plămân reexpansionat.",
          alte: [
            "Plămân reexpansionat, dren în poziție bună.",
            "Dren în poziție bună. Plămânul este reexpansionat."
          ] },
        { stadii: [1, 2], dupaDren: true, sansa: 1, concludent: true, text: "Dren în poziție bună. Gaz sub diafragm.",
          alte: [
            "Gaz sub diafragm. Dren în poziție bună.",
            "Drenul este în poziție bună. Gaz sub diafragm."
          ] }
      ],
      abdomen: [                         // aprobat de autor
        { stadii: [0], sansa: 0.2, concludent: true, text: "Gaz liber sub diafragm.",
          alte: [
            "Gaz liber sub diafragm, în dreapta.",
            "Gaz liber sub diafragm, în cantitate mică."
          ] },
        { stadii: [0], sansa: 0.8, concludent: false, text: "Nu se vizualizează gaz liber." },
        { stadii: [1, 2], sansa: 0.6, concludent: true, text: "Gaz liber sub diafragm.",
          alte: [
            "Gaz liber sub diafragm, în dreapta.",
            "Gaz liber sub diafragm, în cantitate mică."
          ] },
        { stadii: [1, 2], sansa: 0.4, concludent: false, text: "Nu se vizualizează gaz liber." },
        { stadii: [0], dupaDren: true, sansa: 0.2, concludent: true, text: "Gaz liber sub diafragm.",
          alte: [
            "Gaz liber sub diafragm, în dreapta.",
            "Gaz liber sub diafragm, în cantitate mică."
          ] },
        { stadii: [0], dupaDren: true, sansa: 0.8, concludent: false, text: "Nu se vizualizează gaz liber." },
        { stadii: [1, 2], dupaDren: true, sansa: 0.6, concludent: true, text: "Gaz liber sub diafragm.",
          alte: [
            "Gaz liber sub diafragm, în dreapta.",
            "Gaz liber sub diafragm, în cantitate mică."
          ] },
        { stadii: [1, 2], dupaDren: true, sansa: 0.4, concludent: false, text: "Nu se vizualizează gaz liber." }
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
      nume: "Laparotomie, sutură gastrică și diafragmatică",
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
      "Durere epigastrică de 3 ore, cu greață și transpirații. În tratament pentru hipertensiune arterială.",
      "Durere epigastrică de 3 ore, apărută postprandial, cu o vărsătură și astenie.",
    "De 4 ore, durere în epigastru, cu caracter de apăsare, cu greață, astenie și transpirații reci. Tabagism cronic."
    ],
    stadii: [
      {
        semne: { TA: "110/70", AV: 58, temp: 36.6, SpO2: 96 },
        examen: "Epigastru discret sensibil, abdomen suplu, fără apărare. Tegumente palide, transpirate.",
          examenAlte: [
            "Tegumente palide, transpirate. Abdomen suplu, fără apărare, cu epigastrul discret sensibil.",
            "Abdomen suplu, fără apărare. Epigastru discret sensibil. Tegumente transpirate și palide."
          ],
        sansaAgravare: 0.03              // 22% în 4 ore (review, aprobat de autor)
      },
      {
        semne: { TA: "90/60", AV: 48, temp: 36.5, SpO2: 93 },
        examen: "Abdomen suplu. Extremități reci, jugulare turgescente, amețeală în ortostatism.",
          examenAlte: [
            "Amețeală în ortostatism, jugulare turgescente, extremități reci. Abdomen suplu.",
            "Abdomen suplu. Jugulare turgescente. Extremități reci și amețeală în ortostatism."
          ],
        sansaAgravare: 0.083
      },
      {
        semne: { TA: "70/40", AV: 40, temp: 36.2, SpO2: 88 },
        examen: "Confuzie, tegumente marmorate, puls filiform. Abdomen suplu.",
          examenAlte: [
            "Puls filiform, tegumente marmorate, confuzie. Abdomen suplu.",
            "Abdomen suplu. Confuzie, puls filiform, tegumente marmorate."
          ],
        sansaAgravare: 0.134
      }
    ],
    prezentari: [
      perecheDe(PERECHI.colicaInfarct, "colica-biliara",
        "Infarctul inferior poate durea în dreapta sus, iar litiaza cunoscută abate atenția. ECG-ul îl arată, de obicei, în câteva minute. Dacă traseul nu este clar, suspiciunea rămâne: se repetă ECG-ul și se urmărește troponina.",
        {
          // aprobat de autor: pietrele despre care știe pacientul se văd mereu, ca la colică; imaginea nu arată boala.
          ecografie: [
            { stadii: [0], sansa: 0.85, concludent: false, text: "Colecist cu calculi mobili, perete de 2 mm, fără lichid în jur, nedureros la compresia cu transductorul. Cale biliară principală de 4 mm.",
              alte: [
                "Calculi mobili în colecist, care are perete de 2 mm, este nedureros la compresia cu transductorul și nu are lichid în jur. Cale biliară principală de 5 mm.",
                "Colecist cu calculi mobili, nedureros la compresia cu transductorul. Perete de 2 mm, fără lichid în jur. Cale biliară principală de 3 mm."
              ] },
            { stadii: [0], sansa: 0.15, concludent: false, text: "Calculi veziculari. Peretele colecistului și calea biliară se vizualizează parțial, din cauza gazelor.",
              alte: [
                "Din cauza gazelor, peretele colecistului și calea biliară se vizualizează parțial. Calculi veziculari.",
                "Calculi veziculari. Peretele colecistului și calea biliară se vizualizează doar parțial, din cauza gazelor."
              ] },
            { stadii: [1, 2], sansa: 1, concludent: false, text: "Calculi veziculari, perete subțire. Fără lichid în abdomen. Vena cavă inferioară dilatată.",
              alte: [
                "Vena cavă inferioară dilatată. Calculi veziculari, perete subțire. Fără lichid în abdomen.",
                "Calculi veziculari. Peretele colecistului este subțire. Vena cavă inferioară dilatată. Fără lichid în abdomen."
              ] }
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
        { stadii: [0], sansa: 0.7, concludent: false, text: "Fără lichid în abdomen. Ficat și pancreas fără modificări. Colecist vizualizat parțial.",
          alte: [
            "Colecist vizualizat parțial. Ficat și pancreas fără modificări. Fără lichid în abdomen.",
            "Ficat și pancreas fără modificări. Fără lichid în abdomen. Colecist vizualizat parțial, din cauza gazelor."
          ] },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Câțiva calculi veziculari mici, perete subțire. Fără lichid în abdomen.",
          alte: [
            "Fără lichid în abdomen. Câțiva calculi veziculari mici, perete subțire.",
            "Câțiva calculi veziculari mici. Peretele colecistului este subțire. Fără lichid în abdomen."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "Fără lichid în abdomen. Vena cavă inferioară dilatată.",
          alte: [
            "Vena cavă inferioară dilatată. Fără lichid în abdomen.",
            "Fără lichid în abdomen. Vena cavă inferioară dilatată, fără variații în inspir."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Fără gaz liber, fără lichid. Organe abdominale fără leziuni acute.",
          alte: [
            "Organe abdominale fără leziuni acute. Fără gaz liber, fără lichid.",
            "Fără lichid, fără gaz liber. Organe abdominale fără leziuni acute."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Fără gaz liber, fără lichid. Organe abdominale fără leziuni acute. Venă cavă inferioară dilatată.",
          alte: [
            "Venă cavă inferioară dilatată. Organe abdominale fără leziuni acute. Fără gaz liber, fără lichid.",
            "Fără lichid, fără gaz liber. Organe abdominale fără leziuni acute. Venă cavă inferioară dilatată."
          ] },  // aprobat de autor: vena cavă
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }  // aprobat de autor
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 1, concludent: false, text: "Fără gaz liber, fără lichid în abdomen. Ficat, pancreas și anse intestinale fără modificări acute vizibile.",
          alte: [
            "Ficat, pancreas și anse intestinale fără modificări acute vizibile. Fără gaz liber, fără lichid în abdomen.",
            "Fără lichid în abdomen, fără gaz liber. Ficat, pancreas și anse intestinale fără modificări acute vizibile."
          ] },
        { stadii: [1], sansa: 1, concludent: false, text: "Fără gaz liber, fără lichid în abdomen. Ficat, pancreas și anse intestinale fără modificări acute vizibile. Venă cavă inferioară largă.",
          alte: [
            "Venă cavă inferioară largă. Ficat, pancreas și anse intestinale fără modificări acute vizibile. Fără gaz liber, fără lichid în abdomen.",
            "Fără lichid în abdomen, fără gaz liber. Ficat, pancreas și anse intestinale fără modificări acute vizibile. Venă cavă inferioară largă."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [1, 2], sansa: 1, concludent: false, text: "Siluetă cardiacă la limita superioară a normalului, fără gaz sub diafragm.",
          alte: [
            "Fără gaz sub diafragm. Siluetă cardiacă la limita superioară a normalului.",
            "Siluetă cardiacă la limita superioară a normalului. Fără gaz sub diafragm."
          ] }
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
    lectie: "Orice durere epigastrică la un adult cu risc cere ECG în primele 10 minute. Suspiciunea clinică ajunge pentru consultul de cardiologie: troponina crescută o întărește, dar una normală la început nu o exclude. Hipotensiunea cu jugulare pline și plămâni curați sugerează afectarea ventriculului drept: fără nitrați, lichide doar cu prudență."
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
      "Durere în hipocondrul drept de 4 zile, balonare și greață. Fatigabilitate la eforturi mici.",
      "Durere în hipocondrul drept, abdomen mărit de volum, edeme maleolare.",
    "De o săptămână, durere surdă în hipocondrul drept, fatigabilitate și edeme maleolare progresive. Ortopnee: doarme cu două perne."
    ],
    stadii: [
      {
        semne: { TA: "140/85", AV: 104, temp: 36.7, SpO2: 92 },
        examen: "Hipocondru drept sensibil, ficat palpabil, fără apărare. Edeme maleolare.",
          examenAlte: [
            "Edeme maleolare. Ficat palpabil, hipocondru drept sensibil, fără apărare.",
            "Hipocondrul drept este sensibil, fără apărare. Ficat palpabil. Edeme maleolare."
          ],
        sansaAgravare: 0.028             // 20% în 4 ore
      },
      {
        semne: { TA: "110/70", AV: 122, temp: 36.6, SpO2: 87 },
        examen: "Hipocondru drept sensibil, abdomen destins, jugulare turgescente. Raluri la ambele baze.",
          examenAlte: [
            "Raluri la ambele baze, jugulare turgescente. Hipocondru drept sensibil, abdomen destins.",
            "Abdomen destins, hipocondru drept sensibil. Jugulare turgescente. Raluri la ambele baze."
          ],
        sansaAgravare: 0.056
      },
      {
        semne: { TA: "80/50", AV: 136, temp: 36.4, SpO2: 80 },
        examen: "Dispnee severă, extremități reci. Abdomen destins, fără apărare.",
          examenAlte: [
            "Extremități reci, dispnee severă. Abdomen destins, fără apărare.",
            "Abdomen destins, fără apărare. Dispnee severă, extremități reci."
          ],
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
        { stadii: [0], sansa: 0.6, concludent: true, text: "Colecist cu perete de 6 mm, fără calculi. Vene hepatice dilatate, puțin lichid perihepatic.",
          alte: [
            "Vene hepatice dilatate, puțin lichid perihepatic. Colecist cu perete de 7 mm, fără calculi.",
            "Colecist cu perete de 5 mm, fără calculi. Puțin lichid perihepatic. Vene hepatice dilatate."
          ] },
        { stadii: [0], sansa: 0.4, concludent: false, text: "Colecist cu perete îngroșat, fără calculi vizibili. Examinare limitată de gaze.",
          alte: [
            "Examinare limitată de gaze. Colecist cu perete îngroșat, fără calculi vizibili.",
            "Colecist cu perete îngroșat, fără calculi vizibili. Gazele limitează examinarea."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Vene hepatice și venă cavă inferioară mult dilatate. Colecist cu perete îngroșat, fără calculi. Lichid pleural bilateral.",
          alte: [
            "Lichid pleural bilateral. Vene hepatice și venă cavă inferioară mult dilatate. Colecist cu perete îngroșat, fără calculi.",
            "Colecist cu perete îngroșat, fără calculi. Lichid pleural bilateral. Venă cavă inferioară și vene hepatice mult dilatate."
          ] }
      ],
      ct: [
        { stadii: [0, 1, 2], sansa: 1, concludent: true, text: "Ficat mărit, cu captare neomogenă, vene hepatice dilatate. Colecist cu perete îngroșat, fără calculi vizibili. Lichid pleural bilateral.",
          alte: [
            "Vene hepatice dilatate. Ficat mărit, cu captare neomogenă. Colecist cu perete îngroșat, fără calculi vizibili. Lichid pleural bilateral.",
            "Ficat mărit, cu captare neomogenă. Lichid pleural bilateral. Vene hepatice dilatate. Colecist cu perete îngroșat, fără calculi vizibili."
          ] }  // aprobat de autor: peretele colecistului
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.7, concludent: true, text: "Ficat mărit, venă cavă inferioară largă. Colecist cu perete îngroșat, fără calculi denși. Puțin lichid pleural bilateral.",
          alte: [
            "Venă cavă inferioară largă, ficat mărit. Puțin lichid pleural bilateral. Colecist cu perete îngroșat, fără calculi denși.",
            "Ficat mărit. Colecist cu perete îngroșat, fără calculi denși. Venă cavă inferioară largă. Puțin lichid pleural bilateral."
          ] },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Ficat mărit. Colecist cu perete îngroșat, fără calculi denși. Puțin lichid pleural bilateral.",
          alte: [
            "Puțin lichid pleural bilateral. Ficat mărit. Colecist cu perete îngroșat, fără calculi denși.",
            "Colecist cu perete îngroșat, fără calculi denși. Ficat mărit. Puțin lichid pleural bilateral."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Ficat mărit, venă cavă inferioară și vene hepatice mult dilatate. Colecist cu perete îngroșat, fără calculi denși. Cord mărit, lichid pleural bilateral.",
          alte: [
            "Cord mărit, lichid pleural bilateral. Ficat mărit, venă cavă inferioară și vene hepatice mult dilatate. Colecist cu perete îngroșat, fără calculi denși.",
            "Ficat mărit. Colecist cu perete îngroșat, fără calculi denși. Vene hepatice și venă cavă inferioară mult dilatate. Lichid pleural bilateral, cord mărit."
          ] }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0], sansa: 0.7, concludent: true, text: "Cord mărit, desen vascular accentuat, puțin lichid pleural bilateral.",
          alte: [
            "Desen vascular accentuat, cord mărit. Puțin lichid pleural bilateral.",
            "Cord mărit. Puțin lichid pleural bilateral. Desen vascular accentuat."
          ] },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Cord la limita superioară a normalului, fără gaz sub diafragm.",
          alte: [
            "Fără gaz sub diafragm. Cord la limita superioară a normalului.",
            "Cord la limita superioară a normalului. Fără gaz sub diafragm."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Cord mărit, edem pulmonar, lichid pleural bilateral.",
          alte: [
            "Lichid pleural bilateral, edem pulmonar. Cord mărit.",
            "Cord mărit. Lichid pleural bilateral și edem pulmonar."
          ] }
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
    lectie: "Peretele colecistic îngroșat nu înseamnă mereu colecistită. Venele hepatice dilatate, edemele și lipsa inflamației orientează spre o cauză cardiacă. Lichidele agravează congestia."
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
      "Dureri abdominale și vărsături repetate de 12 ore. Astenie, micțiuni foarte frecvente în ultimele zile.",
    "De ieri, vărsături și dureri abdominale difuze. Sete intensă și micțiuni frecvente, de aproximativ două săptămâni. Scădere ponderală de 4 kg."
    ],
    stadii: [
      {
        semne: { TA: "110/70", AV: 112, temp: 36.9, SpO2: 98 },
        examen: "Abdomen sensibil difuz, cu apărare discretă. Mucoase uscate, respirație amplă.",
          examenAlte: [
            "Mucoase uscate, respirație amplă. Abdomen sensibil difuz, cu apărare discretă.",
            "Abdomen sensibil difuz, cu apărare discretă. Respirație amplă, mucoase uscate."
          ],
        sansaAgravare: 0.044             // 30% în 4 ore
      },
      {
        semne: { TA: "95/60", AV: 126, temp: 36.8, SpO2: 98 },
        examen: "Abdomen dureros difuz, zgomote intestinale rare. Respirație amplă și rapidă, somnolență.",
          examenAlte: [
            "Somnolență, respirație amplă și rapidă. Abdomen dureros difuz, zgomote intestinale rare.",
            "Abdomen dureros difuz. Zgomote intestinale rare. Somnolență. Respirație amplă și rapidă."
          ],
        sansaAgravare: 0.077
      },
      {
        semne: { TA: "75/45", AV: 142, temp: 36.2, SpO2: 95 },
        examen: "Răspunsuri incoerente, respirație amplă, tegumente reci. Abdomen greu de evaluat.",
          examenAlte: [
            "Tegumente reci, respirație amplă, răspunsuri incoerente. Abdomen greu de evaluat.",
            "Abdomen greu de evaluat. Răspunsuri incoerente, tegumente reci, respirație amplă."
          ],
        sansaAgravare: 0.124
      }
    ],
    prezentari: [
      {
        id: "abdomen-chirurgical",
        motiv: [
          "Dureri abdominale de intensitate crescândă și vărsături, de o zi. Infecție urinară săptămâna trecută.",
          "De ieri, vărsături și dureri abdominale de intensitate crescândă. Săptămâna trecută a urmat tratament antibiotic pentru o infecție urinară.",
          "Vărsături și dureri abdominale de o zi, de intensitate crescândă. Infecție urinară tratată recent."
        ],
        stadii: [{ examen: "Abdomen dureros difuz, cu apărare netă. Limbă uscată, tahipnee.",
          examenAlte: [
            "Tahipnee, limbă uscată. Abdomen dureros difuz, cu apărare netă.",
            "Abdomen dureros difuz, cu apărare netă. Tahipnee. Limbă uscată."
          ] }],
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
        { stadii: [0, 1, 2], sansa: 0.7, concludent: false, text: "Stomac plin cu lichid. Fără lichid în abdomen. Colecist fără modificări.",
          alte: [
            "Colecist fără modificări. Stomac plin cu lichid. Fără lichid în abdomen.",
            "Stomac plin cu lichid. Colecist fără modificări. Fără lichid în abdomen."
          ] },
        { stadii: [0, 1, 2], sansa: 0.3, concludent: false, text: "Examinare limitată de gaze. Fără lichid liber vizibil.",
          alte: [
            "Fără lichid liber vizibil. Examinare limitată de gaze.",
            "Gazele limitează mult examinarea. Fără lichid liber vizibil."
          ] }
      ],
      ct: [
        { stadii: [0, 1], sansa: 1, concludent: true, text: "Stomac destins. Apendice de calibru normal. Fără gaz liber, fără lichid.",
          alte: [
            "Apendice de calibru normal. Stomac destins. Fără gaz liber, fără lichid.",
            "Stomac destins. Fără lichid, fără gaz liber. Apendice de calibru normal."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }  // aprobat de autor
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0, 1], sansa: 0.8, concludent: true, text: "Stomac destins, cu lichid. Pancreas fără modificări vizibile. Apendice de calibru normal. Fără gaz liber, fără lichid în abdomen.",
          alte: [
            "Pancreas fără modificări vizibile. Stomac destins, cu lichid. Apendice de calibru normal. Fără gaz liber, fără lichid în abdomen.",
            "Stomac destins, cu lichid. Apendice de calibru normal. Pancreas fără modificări vizibile. Fără lichid în abdomen, fără gaz liber."
          ] },
        { stadii: [0, 1], sansa: 0.2, concludent: false, text: "Stomac destins, cu lichid. Apendicele nu se identifică cu certitudine. Fără gaz liber, fără lichid în abdomen.",
          alte: [
            "Apendicele nu se identifică cu certitudine. Stomac destins, cu lichid. Fără gaz liber, fără lichid în abdomen.",
            "Stomac destins, cu lichid. Fără lichid în abdomen, fără gaz liber. Apendicele nu se identifică cu certitudine."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    sonde: {                             // aprobat de autor
      nazogastrica: { rezultat: ["Se evacuează 400 ml de lichid gastric maroniu.", "Se evacuează 600 ml de lichid gastric maroniu.", "Se evacuează 800 ml de lichid gastric maroniu."] },
      urinara: { rezultat: ["Urină foarte deschisă la culoare, aproximativ 200 ml pe oră.", "Urină deschisă la culoare, aproximativ 80 ml pe oră.", "Oligurie, sub 15 ml pe oră."] }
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
      "Durere în hipocondrul drept, accentuată în inspir, cu febră de ieri.",
    "De 3 zile, febră și astenie. De ieri, durere în hipocondrul drept, accentuată în inspir profund."
    ],
    stadii: [
      {
        semne: { TA: "125/75", AV: 104, temp: 38.7, SpO2: 93 },
        examen: "Hipocondru drept sensibil, fără apărare. Respirație superficială, din cauza durerii.",
          examenAlte: [
            "Respirație superficială, din cauza durerii. Hipocondru drept sensibil, fără apărare.",
            "Hipocondrul drept este sensibil, fără apărare. Din cauza durerii, respirația este superficială."
          ],
        sansaAgravare: 0.013             // 10% în 4 ore
      },
      {
        semne: { TA: "105/60", AV: 120, temp: 39.2, SpO2: 88 },
        examen: "Hipocondru drept sensibil, abdomen suplu. Raluri la baza dreaptă, tahipnee.",
          examenAlte: [
            "Tahipnee, raluri la baza dreaptă. Hipocondru drept sensibil, abdomen suplu.",
            "Abdomen suplu, hipocondru drept sensibil. Tahipnee. Raluri la baza dreaptă."
          ],
        sansaAgravare: 0.027
      },
      {
        semne: { TA: "80/45", AV: 138, temp: 39.4, SpO2: 80 },
        examen: "Dispnee severă, buze cianotice, confuzie. Abdomen suplu.",
          examenAlte: [
            "Confuzie, buze cianotice, dispnee severă. Abdomen suplu.",
            "Abdomen suplu. Dispnee severă, confuzie, buze cianotice."
          ],
        sansaAgravare: 0.051
      }
    ],
    prezentari: [
      {
        id: "ca-o-colecistita",
        motiv: [
          "Durere sub rebordul costal drept, de o zi, cu greață și febră. Debut în cursul nopții, după o cină bogată în grăsimi.",
          "De o zi, durere sub rebordul costal drept, cu febră și greață. Debut după o masă bogată în grăsimi.",
          "Durere sub rebordul costal drept și febră, cu debut acum 18 ore, după o masă copioasă. Greață."
        ],
        stadii: [{ examen: "Durere și apărare discretă în hipocondrul drept, accentuate în inspir profund. Restul abdomenului este suplu.",
          examenAlte: [
            "Durerea și apărarea discretă din hipocondrul drept se accentuează în inspir profund. În rest, abdomenul este suplu.",
            "Durere în hipocondrul drept, cu apărare discretă, ambele accentuate în inspir profund. Restul abdomenului este suplu."
          ] }],
        nota: "Pneumonia bazală irită pleura, iar durerea la inspir seamănă cu semnul Murphy. Saturația scăzută și vezica biliară normală la ecografie sunt indiciile."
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
        { stadii: [0, 1, 2], sansa: 0.6, concludent: true, text: "Colecist fără calculi, cu perete subțire. Condensare la baza dreaptă, cu puțin lichid pleural.",
          alte: [
            "Condensare la baza dreaptă, cu puțin lichid pleural. Colecist fără calculi, cu perete subțire.",
            "Puțin lichid pleural și condensare la baza dreaptă. Colecist fără calculi, cu perete subțire."
          ] },
        { stadii: [0, 1, 2], sansa: 0.4, concludent: false, text: "Colecist dificil de vizualizat din cauza gazelor. Fără lichid în abdomen.",
          alte: [
            "Fără lichid în abdomen. Colecist dificil de vizualizat din cauza gazelor.",
            "Din cauza gazelor, colecistul este dificil de vizualizat. Fără lichid în abdomen."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Condensare în lobul inferior drept, puțin lichid pleural. Abdomen fără leziuni.",
          alte: [
            "Puțin lichid pleural și condensare în lobul inferior drept. Abdomen fără leziuni.",
            "Abdomen fără leziuni. Condensare în lobul inferior drept. Puțin lichid pleural."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Condensare întinsă în lobul inferior drept, puțin lichid pleural. Abdomen fără leziuni.",
          alte: [
            "Puțin lichid pleural și condensare întinsă în lobul inferior drept. Abdomen fără leziuni.",
            "Abdomen fără leziuni. Condensare întinsă în lobul inferior drept. Puțin lichid pleural."
          ] }  // aprobat de autor: „întinsă”
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 1, concludent: true, text: "Condensare în lobul inferior drept, cu bronhogramă aerică, puțin lichid pleural. Colecist cu perete subțire. Fără lichid în abdomen.",
          alte: [
            "Puțin lichid pleural. Condensare în lobul inferior drept, cu bronhogramă aerică. Fără lichid în abdomen. Colecist cu perete subțire.",
            "Colecist cu perete subțire. Condensare în lobul inferior drept, cu bronhogramă aerică. Puțin lichid pleural. Fără lichid în abdomen."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Condensare întinsă în lobul inferior drept, cu bronhogramă aerică, puțin lichid pleural. Colecist cu perete subțire. Fără lichid în abdomen.",
          alte: [
            "Puțin lichid pleural. Condensare întinsă în lobul inferior drept, cu bronhogramă aerică. Fără lichid în abdomen. Colecist cu perete subțire.",
            "Colecist cu perete subțire. Condensare întinsă în lobul inferior drept, cu bronhogramă aerică. Puțin lichid pleural. Fără lichid în abdomen."
          ] }
      ]
    },
    radiografii: {
      torace: [
        { stadii: [0], sansa: 0.75, concludent: true, text: "Condensare la baza dreaptă. Fără gaz sub diafragm.",
          alte: [
            "Fără gaz sub diafragm. Condensare la baza dreaptă.",
            "Condensare la baza dreaptă, fără gaz sub diafragm."
          ] },
        { stadii: [0], sansa: 0.15, concludent: false, text: "Transparență redusă la baza dreaptă, radiografie efectuată în expir.",
          alte: [
            "Radiografie efectuată în expir, cu transparență redusă la baza dreaptă.",
            "Transparență redusă la baza dreaptă. Radiografia este efectuată în expir."
          ] },
        { stadii: [0], sansa: 0.10, concludent: false, text: "Fără condensare vizibilă, fără gaz sub diafragm.",
          alte: [
            "Fără gaz sub diafragm, fără condensare vizibilă.",
            "Fără condensare vizibilă. Fără gaz sub diafragm."
          ] },   // review, aprobat de autor
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Condensare întinsă la baza dreaptă, puțin lichid pleural.",
          alte: [
            "Puțin lichid pleural, condensare întinsă la baza dreaptă.",
            "Condensare întinsă la baza dreaptă. Puțin lichid pleural."
          ] }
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
    lectie: "O pneumonie bazală dreaptă poate imita o colecistită. Saturația scăzută și radiografia de torace, care durează 3 minute, fac diferența. O radiografie normală nu exclude pneumonia."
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
      "Dureri abdominale colicative, balonare și vărsături de o zi, cu febră. Câteva scaune apoase.",
    "De două zile, febră, scaune moi și dureri abdominale colicative, mai intense în fosa iliacă dreaptă. Greață, fără vărsături."
    ],
    stadii: [
      {
        semne: { TA: "115/70", AV: 100, temp: 38.3, SpO2: 98 },
        examen: "Abdomen sensibil difuz, mai ales în fosa iliacă dreaptă, fără apărare. Zgomote intestinale vii.",
          examenAlte: [
            "Zgomote intestinale vii. Abdomen sensibil difuz, fără apărare, mai ales în fosa iliacă dreaptă.",
            "Abdomen sensibil difuz, mai mult în fosa iliacă dreaptă. Fără apărare. Zgomote intestinale vii."
          ],
        sansaAgravare: 0.0064            // 5% în 4 ore
      },
      {
        semne: { TA: "95/60", AV: 118, temp: 38.9, SpO2: 97 },
        examen: "Abdomen destins, sensibil difuz, fără apărare. Mucoase uscate, pliu cutanat persistent.",
          examenAlte: [
            "Mucoase uscate, pliu cutanat persistent. Abdomen destins, sensibil difuz, fără apărare.",
            "Abdomen sensibil difuz, destins, fără apărare. Pliu cutanat persistent, mucoase uscate."
          ],
        sansaAgravare: 0.015
      },
      {
        semne: { TA: "75/40", AV: 138, temp: 39.3, SpO2: 94 },
        examen: "Abdomen destins, extremități reci, confuzie, anurie de câteva ore.",
          examenAlte: [
            "Confuzie, extremități reci, anurie de câteva ore. Abdomen destins.",
            "Abdomen destins, anurie de câteva ore. Confuzie, extremități reci."
          ],
        sansaAgravare: 0.031
      }
    ],
    prezentari: [
      {
        id: "ca-o-apendicita",
        motiv: [
          "Durere cu debut periombilical ieri, migrată în fosa iliacă dreaptă. Greață și febră.",
          "De ieri, durere cu debut periombilical, care a migrat în fosa iliacă dreaptă. Febră și greață.",
          "Febră, greață și o durere care, de ieri, a migrat din regiunea periombilicală în fosa iliacă dreaptă."
        ],
        stadii: [{ examen: "Durere și apărare discretă în fosa iliacă dreaptă. Restul abdomenului este suplu.",
          examenAlte: [
            "Fosa iliacă dreaptă este dureroasă, cu apărare discretă. În rest, abdomenul este suplu.",
            "Durere în fosa iliacă dreaptă, cu apărare discretă. Restul abdomenului este suplu."
          ] }],
        nota: "Ileita infecțioasă poate imita apendicita, înainte să apară diareea. Apendicele normal la ecografie sau la CT schimbă decizia."
      },
      perecheDe(PERECHI.ischemieEnterocolita, "ischemie",
        "La un vârstnic cu durere puternică și abdomen suplu, enterocolita se acceptă abia după ce CT-ul cu contrast arată că arterele intestinului sunt permeabile.",   // aprobat de autor
        {
          // aprobat de autor: după doar 8 ore, CRP-ul este încă mic; valorile obișnuite ale cazului ar trăda perechea.
          analize: [{ nume: "CRP", valori: [[5, 60], [80, 240], [150, 340]] }],
          // aprobat de autor: aceleași imagini, cu arterele descrise
          ct: [
            { stadii: [0, 1], sansa: 1, concludent: true, text: "Perete îngroșat la ileonul terminal și colonul drept. Arterele mezenterice se opacifiază normal. Apendice de calibru normal. Fără gaz liber, fără colecții.",
              alte: [
                "Arterele mezenterice se opacifiază normal. Perete îngroșat la ileonul terminal și colonul drept. Apendice de calibru normal. Fără gaz liber, fără colecții.",
                "Perete îngroșat la ileonul terminal și colonul drept. Apendice de calibru normal. Arterele mezenterice se opacifiază normal. Fără colecții, fără gaz liber."
              ] },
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
        { stadii: [0], sansa: 0.5, concludent: true, text: "Perete îngroșat la ileonul terminal și colonul drept, ganglioni mezenterici măriți. Apendice de calibru normal.",
          alte: [
            "Ganglioni mezenterici măriți. Perete îngroșat la colonul drept și ileonul terminal. Apendice de calibru normal.",
            "Apendice de calibru normal. Perete îngroșat la ileonul terminal și colonul drept. Ganglioni mezenterici măriți."
          ] },
        { stadii: [0], sansa: 0.5, concludent: false, text: "Anse cu conținut lichid, peristaltică vie. Apendicele nu se vizualizează.",
          alte: [
            "Apendicele nu se vizualizează. Peristaltică vie, anse cu conținut lichid.",
            "Anse cu conținut lichid, cu peristaltică vie. Din cauza gazelor, apendicele nu se vizualizează."
          ] },
        // review 2, aprobat de autor
        { stadii: [1, 2], sansa: 0.4, concludent: true, text: "Perete colonic îngroșat pe un segment lung, anse pline cu lichid. Fără lichid liber. Apendice de calibru normal.",
          alte: [
            "Anse pline cu lichid, perete colonic îngroșat pe un segment lung. Apendice de calibru normal. Fără lichid liber.",
            "Perete colonic îngroșat pe un segment lung. Apendice de calibru normal. Anse pline cu lichid. Fără lichid liber."
          ] },
        { stadii: [1, 2], sansa: 0.6, concludent: false, text: "Perete colonic îngroșat pe un segment lung, anse pline cu lichid. Fără lichid liber. Apendicele nu se vizualizează.",
          alte: [
            "Anse pline cu lichid, perete colonic îngroșat pe un segment lung. Apendicele nu se vizualizează. Fără lichid liber.",
            "Perete colonic îngroșat pe un segment lung. Apendicele nu se vizualizează. Anse pline cu lichid. Fără lichid liber."
          ] }
      ],
      ct: [
        { stadii: [0, 1], sansa: 1, concludent: true, text: "Perete îngroșat la ileonul terminal și colonul drept. Apendice de calibru normal. Fără gaz liber, fără colecții.",
          alte: [
            "Apendice de calibru normal. Perete îngroșat la colonul drept și ileonul terminal. Fără gaz liber, fără colecții.",
            "Perete îngroșat la ileonul terminal și colonul drept. Fără colecții, fără gaz liber. Apendice de calibru normal."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }  // aprobat de autor
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.75, concludent: true, text: "Perete îngroșat la ileonul terminal și colonul drept, câțiva ganglioni mezenterici măriți. Apendice de calibru normal. Fără gaz liber, fără colecții evidente.",
          alte: [
            "Câțiva ganglioni mezenterici măriți. Perete îngroșat la colonul drept și ileonul terminal. Apendice de calibru normal. Fără gaz liber, fără colecții evidente.",
            "Apendice de calibru normal. Perete îngroșat la ileonul terminal și colonul drept. Câțiva ganglioni mezenterici măriți. Fără colecții evidente, fără gaz liber."
          ] },
        { stadii: [0], sansa: 0.25, concludent: false, text: "Anse cu conținut lichid, câțiva ganglioni mezenterici măriți. Apendicele nu se identifică cu certitudine. Fără gaz liber, fără colecții evidente.",
          alte: [
            "Câțiva ganglioni mezenterici măriți, anse cu conținut lichid. Apendicele nu se identifică cu certitudine. Fără gaz liber, fără colecții evidente.",
            "Apendicele nu se identifică cu certitudine. Anse cu conținut lichid. Câțiva ganglioni mezenterici măriți. Fără colecții evidente, fără gaz liber."
          ] },
        { stadii: [1], sansa: 0.75, concludent: true, text: "Perete îngroșat la ileonul terminal și pe un segment lung de colon drept, anse pline cu lichid. Apendice de calibru normal. Fără gaz liber, fără colecții evidente.",
          alte: [
            "Anse pline cu lichid. Perete îngroșat la ileonul terminal și pe un segment lung de colon drept. Apendice de calibru normal. Fără gaz liber, fără colecții evidente.",
            "Perete îngroșat pe un segment lung de colon drept și la ileonul terminal. Apendice de calibru normal. Anse pline cu lichid. Fără colecții evidente, fără gaz liber."
          ] },
        { stadii: [1], sansa: 0.25, concludent: false, text: "Perete îngroșat pe un segment lung de colon drept, anse pline cu lichid. Apendicele nu se identifică cu certitudine. Fără gaz liber, fără colecții evidente.",
          alte: [
            "Anse pline cu lichid. Perete îngroșat pe un segment lung de colon drept. Apendicele nu se identifică cu certitudine. Fără gaz liber, fără colecții evidente.",
            "Perete îngroșat pe un segment lung de colon drept. Apendicele nu se identifică cu certitudine. Anse pline cu lichid. Fără colecții evidente, fără gaz liber."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0, 1, 2], sansa: 1, concludent: false, text: "Câteva niveluri hidroaerice mici, gaz prezent în colon.",
          alte: [
            "Gaz prezent în colon, câteva niveluri hidroaerice mici.",
            "Câteva niveluri hidroaerice mici. Gaz prezent în colon."
          ] }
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
    lectie: "Poate semăna cu o apendicită. Durerea difuză, zgomotele intestinale vii și scaunele modificate cer imagistică înainte de sală. Hipotensiunea sau confuzia cer lichide imediat, în paralel cu consultul. Potasiul se corectează după ionogramă, când se reia diureza."  // aprobat de autor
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
      "Durere surdă în hipocondrul drept de 4 zile, greață, urină hipercromă.",
      "Durere în hipocondrul drept și inapetență. De ieri, icter scleral.",
    "De o săptămână, astenie, greață și o durere surdă în hipocondrul drept. De două zile, urină hipercromă și icter scleral."
    ],
    stadii: [
      {
        semne: { TA: "120/75", AV: 84, temp: 37.5, SpO2: 98 },
        examen: "Hipocondru drept sensibil, ficat palpabil, fără apărare. Sclere icterice.",
          examenAlte: [
            "Sclere icterice. Ficat palpabil, hipocondru drept sensibil, fără apărare.",
            "Hipocondrul drept este sensibil, fără apărare. Ficat palpabil. Sclere icterice."
          ],
        sansaAgravare: 0.00126           // 1% în 4 ore
      },
      {
        semne: { TA: "110/65", AV: 100, temp: 37.8, SpO2: 97 },
        examen: "Icter intens, hipocondru drept dureros, somnolență ușoară.",
          examenAlte: [
            "Somnolență ușoară, icter intens. Hipocondru drept dureros.",
            "Hipocondru drept dureros. Icter intens. Somnolență ușoară."
          ],
        sansaAgravare: 0.016
      },
      {
        semne: { TA: "90/50", AV: 120, temp: 37.4, SpO2: 94 },
        examen: "Confuzie, tremor al mâinilor, echimoze la locurile de puncție.",
          examenAlte: [
            "Echimoze la locurile de puncție, tremor al mâinilor. Confuzie.",
            "Tremor al mâinilor, confuzie. La locurile de puncție au apărut echimoze."
          ],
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
        { stadii: [0], sansa: 0.7, concludent: true, text: "Ficat mărit, căi biliare nedilatate. Colecist contractat, cu perete îngroșat, fără calculi.",
          alte: [
            "Căi biliare nedilatate, ficat mărit. Colecist contractat, cu perete îngroșat, fără calculi.",
            "Ficat mărit. Colecist contractat, cu perete îngroșat, fără calculi. Căi biliare nedilatate."
          ] },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Colecist contractat, cu perete îngroșat. Calculii nu pot fi excluși.",
          alte: [
            "Calculii nu pot fi excluși. Colecist contractat, cu perete îngroșat.",
            "Colecist contractat, cu perete îngroșat; calculii nu pot fi excluși."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "Ficat neomogen, puțin lichid perihepatic. Căi biliare nedilatate, fără calculi.",
          alte: [
            "Puțin lichid perihepatic, ficat neomogen. Căi biliare nedilatate, fără calculi.",
            "Ficat neomogen. Căi biliare nedilatate, fără calculi. Puțin lichid perihepatic."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Ficat mărit, cu edem periportal. Colecist contractat, cu perete îngroșat. Căi biliare nedilatate, fără calculi vizibili.",
          alte: [
            "Edem periportal, ficat mărit. Căi biliare nedilatate, fără calculi vizibili. Colecist contractat, cu perete îngroșat.",
            "Colecist contractat, cu perete îngroșat. Ficat mărit, cu edem periportal. Căi biliare nedilatate, fără calculi vizibili."
          ] },  // aprobat de autor: colecistul
        { stadii: [1], sansa: 1, concludent: true, text: "Ficat mărit, neomogen, cu edem periportal. Puțin lichid perihepatic. Căi biliare nedilatate, fără calculi vizibili.",
          alte: [
            "Puțin lichid perihepatic. Ficat neomogen, mărit, cu edem periportal. Căi biliare nedilatate, fără calculi vizibili.",
            "Ficat mărit, neomogen. Edem periportal, puțin lichid perihepatic. Căi biliare nedilatate, fără calculi vizibili."
          ] },  // aprobat de autor: lichidul
        { stadii: [2], sansa: 1, concludent: true, text: "Ficat micșorat, neomogen, lichid perihepatic. Căi biliare nedilatate, fără calculi.",
          alte: [
            "Lichid perihepatic. Ficat neomogen, micșorat. Căi biliare nedilatate, fără calculi.",
            "Ficat micșorat, neomogen. Căi biliare nedilatate, fără calculi. Lichid perihepatic."
          ] }   // review, aprobat de autor
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.8, concludent: true, text: "Ficat mărit. Colecist contractat, cu perete îngroșat, fără calculi denși. Căi biliare nedilatate.",
          alte: [
            "Căi biliare nedilatate. Ficat mărit. Colecist contractat, cu perete îngroșat, fără calculi denși.",
            "Colecist contractat, cu perete îngroșat, fără calculi denși. Ficat mărit, căi biliare nedilatate."
          ] },
        { stadii: [0], sansa: 0.2, concludent: false, text: "Ficat mărit. Benzi hipodense de-a lungul ramurilor venei porte; calibrul căilor biliare intrahepatice este greu de apreciat. Fără calculi denși.",
          alte: [
            "Calibrul căilor biliare intrahepatice este greu de apreciat, din cauza unor benzi hipodense de-a lungul ramurilor venei porte. Ficat mărit. Fără calculi denși.",
            "Ficat mărit. Fără calculi denși. De-a lungul ramurilor venei porte, benzi hipodense; calibrul căilor biliare intrahepatice este greu de apreciat."
          ] },
        { stadii: [1], sansa: 0.8, concludent: true, text: "Ficat mărit, cu densitate neomogenă, puțin lichid perihepatic. Căi biliare nedilatate, fără calculi denși.",
          alte: [
            "Puțin lichid perihepatic. Ficat mărit, cu densitate neomogenă. Căi biliare nedilatate, fără calculi denși.",
            "Ficat mărit, cu densitate neomogenă. Căi biliare nedilatate, fără calculi denși. Puțin lichid perihepatic."
          ] },
        { stadii: [1], sansa: 0.2, concludent: false, text: "Ficat mărit, puțin lichid perihepatic. Benzi hipodense de-a lungul ramurilor venei porte; calibrul căilor biliare intrahepatice este greu de apreciat.",
          alte: [
            "Puțin lichid perihepatic, ficat mărit. Calibrul căilor biliare intrahepatice este greu de apreciat, din cauza unor benzi hipodense de-a lungul ramurilor venei porte.",
            "Ficat mărit. De-a lungul ramurilor venei porte, benzi hipodense; calibrul căilor biliare intrahepatice este greu de apreciat. Puțin lichid perihepatic."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Ficat micșorat, cu densitate neomogenă, lichid perihepatic. Căi biliare nedilatate, fără calculi denși.",
          alte: [
            "Lichid perihepatic. Ficat micșorat, cu densitate neomogenă. Căi biliare nedilatate, fără calculi denși.",
            "Ficat micșorat, cu densitate neomogenă. Căi biliare nedilatate, fără calculi denși. Lichid perihepatic."
          ] }
      ]
    },
    sonde: {                             // aprobat de autor
      urinara: { rezultat: ["Urină hipercromă, aproximativ 60 ml pe oră.", "Urină hipercromă, aproximativ 30 ml pe oră.", "Urină hipercromă, sub 15 ml pe oră."] }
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
    lectie: "Transaminazele de peste zece ori mai mari decât normalul orientează spre o boală a ficatului, nu a colecistului. Și un calcul în coledoc poate ridica trecător atât de mult transaminazele. Căile biliare nedilatate fac obstrucția puțin probabilă, dar nu o exclud. Somnolența sau confuzia la un pacient icteric înseamnă insuficiență hepatică acută până la proba contrarie: INR, glicemie repetată, ATI și legătura cu un centru de transplant."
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
      "Durere epigastrică de două săptămâni, mai ales nocturnă. Cedează după ingestia de alimente.",
      "Durere și arsuri epigastrice de trei săptămâni, mai intense de aseară. Ia antiinflamatoare pentru lombalgie.",
    "De 10 zile, durere în epigastru, pe nemâncate și noaptea, care cedează după ingestia de alimente. Fumează."
    ],
    stadii: [
      {
        semne: { TA: "130/80", AV: 78, temp: 36.7, SpO2: 98 },
        examen: "Abdomen suplu, cu sensibilitate discretă în epigastru. Fără apărare. Zgomote intestinale prezente.",
          examenAlte: [
            "Fără apărare. Epigastrul este discret sensibil, abdomenul suplu. Zgomote intestinale prezente.",
            "Zgomote intestinale prezente. Abdomen suplu, fără apărare, cu sensibilitate discretă în epigastru."
          ],
        sansaAgravare: 0.0013            // 1% în 4 ore; agravat înseamnă că ulcerul sângerează
      },
      {
        semne: { TA: "105/65", AV: 108, temp: 36.6, SpO2: 97 },
        examen: "Paloare, amețeală în ortostatism. Abdomen suplu. Melenă la tușeul rectal.",
          examenAlte: [
            "Melenă la tușeul rectal. Amețeală în ortostatism, paloare. Abdomen suplu.",
            "Abdomen suplu. Paloare și amețeală în ortostatism. La tușeul rectal, melenă."
          ],
        sansaAgravare: 0.02              // 15% în 4 ore
      },
      {
        semne: { TA: "80/50", AV: 132, temp: 36.1, SpO2: 94 },
        examen: "Hematemeză. Paloare marcată, extremități reci. Abdomen suplu.",
          examenAlte: [
            "Paloare marcată, extremități reci. Hematemeză. Abdomen suplu.",
            "Abdomen suplu. Extremități reci, paloare marcată. Hematemeză."
          ],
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
        { stadii: [0, 1, 2], sansa: 0.75, concludent: false, text: "Colecist fără calculi, căi biliare nedilatate. Pancreas fără modificări. Fără lichid liber.",
          alte: [
            "Pancreas fără modificări. Căi biliare nedilatate, colecist fără calculi. Fără lichid liber.",
            "Colecist fără calculi. Pancreas fără modificări. Căi biliare nedilatate. Fără lichid liber."
          ] },
        { stadii: [0, 1, 2], sansa: 0.25, concludent: false, text: "Examinare limitată de gaze. Colecist fără calculi. Fără lichid liber vizibil.",
          alte: [
            "Colecist fără calculi. Examinare limitată de gaze. Fără lichid liber vizibil.",
            "Gazele limitează examinarea. Fără lichid liber vizibil. Colecist fără calculi."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 0.3, concludent: true, text: "Perete duodenal îngroșat pe o porțiune scurtă. Fără gaz liber, fără lichid. Restul abdomenului, fără modificări.",
          alte: [
            "Fără gaz liber, fără lichid. Perete duodenal îngroșat pe o porțiune scurtă. Restul abdomenului, fără modificări.",
            "Pe o porțiune scurtă, perete duodenal îngroșat. Fără lichid, fără gaz liber. Restul abdomenului, fără modificări."
          ] },
        { stadii: [0], sansa: 0.7, concludent: false, text: "Fără gaz liber, fără lichid. Abdomen fără modificări vizibile.",
          alte: [
            "Abdomen fără modificări vizibile. Fără gaz liber, fără lichid.",
            "Fără lichid, fără gaz liber. Abdomen fără modificări vizibile."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Perete duodenal îngroșat, cu sânge în duoden și în stomac. Fără extravazare de contrast, fără gaz liber.",
          alte: [
            "Sânge în duoden și în stomac. Perete duodenal îngroșat. Fără extravazare de contrast, fără gaz liber.",
            "Perete duodenal îngroșat. În stomac și în duoden este sânge. Fără gaz liber, fără extravazare de contrast."
          ] },  // aprobat de autor: extravazarea, aici și la critic
        { stadii: [2], sansa: 1, concludent: true, text: "Perete duodenal îngroșat, cu extravazare de contrast în duoden. Stomac plin cu sânge. Fără gaz liber.",
          alte: [
            "Stomac plin cu sânge. Perete duodenal îngroșat, cu extravazare de contrast în duoden. Fără gaz liber.",
            "Extravazare de contrast în duoden. Perete duodenal îngroșat, stomac plin cu sânge. Fără gaz liber."
          ] }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.1, concludent: false, text: "Duoden colabat, cu perete care pare îngroșat pe o porțiune scurtă. Fără gaz liber, fără lichid. Restul abdomenului, fără modificări vizibile.",
          alte: [
            "Fără gaz liber, fără lichid. Duoden colabat; pe o porțiune scurtă, peretele pare îngroșat. Restul abdomenului, fără modificări vizibile.",
            "Duoden colabat, cu perete care pare îngroșat pe o porțiune scurtă. Restul abdomenului, fără modificări vizibile. Fără lichid, fără gaz liber."
          ] },
        { stadii: [0], sansa: 0.9, concludent: false, text: "Fără gaz liber, fără lichid. Abdomen fără modificări vizibile.",
          alte: [
            "Abdomen fără modificări vizibile. Fără gaz liber, fără lichid.",
            "Fără lichid, fără gaz liber. Abdomen fără modificări vizibile."
          ] },
        { stadii: [1], sansa: 0.6, concludent: true, text: "Conținut dens în duoden și în stomac, cu aspect de sânge recent. Peretele duodenului este greu de delimitat. Fără gaz liber, fără lichid în abdomen.",
          alte: [
            "Peretele duodenului este greu de delimitat. În stomac și în duoden, conținut dens, cu aspect de sânge recent. Fără gaz liber, fără lichid în abdomen.",
            "Conținut dens în stomac și în duoden, cu aspect de sânge recent. Fără lichid în abdomen, fără gaz liber. Peretele duodenului este greu de delimitat."
          ] },
        { stadii: [1], sansa: 0.4, concludent: false, text: "Stomac și duoden cu lichid neomogen, fără cheaguri evidente. Fără gaz liber, fără lichid în abdomen.",
          alte: [
            "Fără cheaguri evidente. Stomac și duoden cu lichid neomogen. Fără gaz liber, fără lichid în abdomen.",
            "Lichid neomogen în stomac și în duoden, fără cheaguri evidente. Fără lichid în abdomen, fără gaz liber."
          ] },
        { stadii: [2], sansa: 0.85, concludent: true, text: "Stomac destins, cu cheaguri și conținut dens, cu aspect de sânge recent, care continuă în duoden. Fără gaz liber, fără lichid în abdomen.",
          alte: [
            "Stomac destins, cu cheaguri. Conținutul dens, cu aspect de sânge recent, se vede și în duoden. Fără gaz liber, fără lichid în abdomen.",
            "Stomac destins. Conține cheaguri și lichid dens, cu aspect de sânge recent, care continuă în duoden. Fără lichid în abdomen, fără gaz liber."
          ] },
        { stadii: [2], sansa: 0.15, concludent: false, text: "Stomac destins, cu lichid neomogen, în care sângele se distinge greu de alimente. Fără gaz liber, fără lichid în abdomen.",
          alte: [
            "Stomac destins. Conține lichid neomogen, în care sângele se distinge greu de alimente. Fără gaz liber, fără lichid în abdomen.",
            "Stomac destins, cu lichid neomogen. Sângele se distinge greu de alimente. Fără lichid în abdomen, fără gaz liber."
          ] }
      ]
    },
    sonde: {                             // necomplicat, nimic aparte (decizia autorului); după agravare, sânge
      nazogastrica: { rezultat: [
        "Se evacuează aproximativ 50 ml de lichid gastric clar, fără sânge.",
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
      critic: { nume: "Laparotomie cu hemostază, pentru ulcer hemoragic" }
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
      "Durere în hemiabdomenul drept și în regiunea lombară, de o zi, cu febră, frisoane și vărsături.",
      "Febră de 39 °C cu frisoane și durere sub rebordul costal drept, de ieri. Acum 4 zile a prezentat disurie.",
    "De 12 ore, frisoane, febră și durere în hemiabdomenul drept, cu iradiere în regiunea lombară. De câteva zile, polakiurie și disurie."
    ],
    stadii: [
      {
        semne: { TA: "120/70", AV: 104, temp: 39.0, SpO2: 97 },
        examen: "Sensibilitate în flancul drept, fără apărare. Semnul Murphy negativ. Manevra Giordano intens pozitivă pe dreapta.",
          examenAlte: [
            "Manevra Giordano intens pozitivă pe dreapta. Flancul drept este sensibil, fără apărare. Semnul Murphy negativ.",
            "Sensibilitate în flancul drept, fără apărare. Manevra Giordano intens pozitivă pe dreapta. Semnul Murphy negativ."
          ],
        sansaAgravare: 0.013             // 10% în 4 ore
      },
      {
        semne: { TA: "95/55", AV: 122, temp: 39.6, SpO2: 95 },
        examen: "Frison, tegumente calde, tahipnee. Manevra Giordano intens pozitivă pe dreapta. Abdomen suplu.",
          examenAlte: [
            "Manevra Giordano intens pozitivă pe dreapta. Tahipnee, tegumente calde, frison. Abdomen suplu.",
            "Abdomen suplu. Manevra Giordano intens pozitivă pe dreapta. Frison, tahipnee, tegumente calde."
          ],
        sansaAgravare: 0.035             // 25% în 4 ore
      },
      {
        semne: { TA: "75/40", AV: 140, temp: 39.9, SpO2: 91 },
        examen: "Confuzie, extremități marmorate, oligurie. Abdomen suplu, regiunea lombară dreaptă foarte dureroasă.",
          examenAlte: [
            "Oligurie, extremități marmorate, confuzie. Regiunea lombară dreaptă foarte dureroasă, abdomen suplu.",
            "Abdomen suplu. Regiunea lombară dreaptă foarte dureroasă. Confuzie, oligurie, extremități marmorate."
          ],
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
        { stadii: [0, 1, 2], sansa: 0.7, concludent: false, text: "Rinichi drept ușor mărit, fără dilatarea căilor urinare. Colecist fără calculi, cu perete subțire. Fără lichid liber.",
          alte: [
            "Colecist fără calculi, cu perete subțire. Rinichi drept ușor mărit, fără dilatarea căilor urinare. Fără lichid liber.",
            "Rinichi drept ușor mărit. Căile urinare nu sunt dilatate. Fără lichid liber. Colecist fără calculi, cu perete subțire."
          ] },
        { stadii: [0, 1, 2], sansa: 0.3, concludent: false, text: "Căi urinare nedilatate. Colecist fără calculi. Fosa iliacă dreaptă, mascată de gaze.",
          alte: [
            "Fosa iliacă dreaptă, mascată de gaze. Colecist fără calculi. Căi urinare nedilatate.",
            "Căi urinare nedilatate. Gazele maschează fosa iliacă dreaptă. Colecist fără calculi."
          ] }
      ],
      ct: [
        // aprobat de autor: varianta fără modificări, 20%. În studiu, CT-ul cu contrast a fost normal la 22,8% dintre pacienți (PMID 30224907)
        { stadii: [0, 1], sansa: 0.8, concludent: true, text: "Rinichi drept mărit, cu zone care captează slab contrastul și grăsime infiltrată în jur. Căi urinare nedilatate. Colecist cu perete subțire, apendice de calibru normal.",
          alte: [
            "Căi urinare nedilatate. Rinichi drept mărit, cu grăsime infiltrată în jur și zone care captează slab contrastul. Apendice de calibru normal, colecist cu perete subțire.",
            "Rinichi drept mărit, în care unele zone captează slab contrastul. Grăsime infiltrată în jur. Colecist cu perete subțire, apendice de calibru normal. Căi urinare nedilatate."
          ] },
        { stadii: [0, 1], sansa: 0.2, concludent: false, text: "Rinichi drept ușor mărit, care captează contrastul uniform. Căi urinare nedilatate. Colecist cu perete subțire, apendice de calibru normal.",
          alte: [
            "Căi urinare nedilatate. Rinichi drept ușor mărit, care captează contrastul uniform. Apendice de calibru normal, colecist cu perete subțire.",
            "Rinichi drept ușor mărit, cu captare uniformă a contrastului. Colecist cu perete subțire, apendice de calibru normal. Căi urinare nedilatate."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ],
      // aprobat de autor: „Aspect nespecific” și niciun rezultat concludent. Grăsimea infiltrată apare și la 39% dintre cei fără pielonefrită (PMID 28507449)
      ctNativ: [   // restul, aprobat de autor
        { stadii: [0], sansa: 0.56, concludent: false, text: "Rinichi drept ușor mărit, cu grăsime infiltrată în jur, aspect nespecific. Căi urinare nedilatate, fără calculi. Colecist cu perete subțire, apendice de calibru normal.",
          alte: [
            "Căi urinare nedilatate, fără calculi. Rinichi drept ușor mărit, cu grăsime infiltrată în jur, aspect nespecific. Apendice de calibru normal, colecist cu perete subțire.",
            "Rinichi drept ușor mărit. Grăsime infiltrată în jur, aspect nespecific. Colecist cu perete subțire, apendice de calibru normal. Căi urinare nedilatate, fără calculi."
          ] },
        { stadii: [0], sansa: 0.44, concludent: false, text: "Rinichi drept ușor mărit, de densitate omogenă. Căi urinare nedilatate, fără calculi. Colecist cu perete subțire, apendice de calibru normal.",
          alte: [
            "Căi urinare nedilatate, fără calculi. Rinichi drept ușor mărit, cu densitate omogenă. Apendice de calibru normal, colecist cu perete subțire.",
            "Rinichi drept ușor mărit, de densitate omogenă. Colecist cu perete subțire, apendice de calibru normal. Căi urinare nedilatate, fără calculi."
          ] },
        { stadii: [1], sansa: 0.7, concludent: false, text: "Rinichi drept mărit, cu grăsime infiltrată în jur, aspect nespecific. Căi urinare nedilatate, fără calculi. Colecist cu perete subțire, apendice de calibru normal.",
          alte: [
            "Căi urinare nedilatate, fără calculi. Rinichi drept mărit, cu grăsime infiltrată în jur, aspect nespecific. Apendice de calibru normal, colecist cu perete subțire.",
            "Rinichi drept mărit. Grăsime infiltrată în jur, aspect nespecific. Colecist cu perete subțire, apendice de calibru normal. Căi urinare nedilatate, fără calculi."
          ] },
        { stadii: [1], sansa: 0.3, concludent: false, text: "Rinichi drept ușor mărit, de densitate omogenă. Căi urinare nedilatate, fără calculi. Colecist cu perete subțire, apendice de calibru normal.",
          alte: [
            "Căi urinare nedilatate, fără calculi. Rinichi drept ușor mărit, cu densitate omogenă. Apendice de calibru normal, colecist cu perete subțire.",
            "Rinichi drept ușor mărit, de densitate omogenă. Colecist cu perete subțire, apendice de calibru normal. Căi urinare nedilatate, fără calculi."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    sonde: { urinara: { rezultat: ["Urină tulbure, aproximativ 50 ml pe oră.", "Urină tulbure, aproximativ 25 ml pe oră.", "Urină tulbure, sub 10 ml pe oră."] } },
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
      "Durere colicativă violentă în flancul drept, de 3 ore, cu iradiere spre regiunea inghinală. Greață.",
      "Durere colicativă foarte intensă în flancul drept, de aseară, cu iradiere spre regiunea inghinală. O vărsătură.",
    "De 5 ore, dureri colicative violente în flancul drept, cu iradiere spre regiunea inghinală. Greață. Între crize, durerea se ameliorează parțial."
    ],
    stadii: [
      {
        semne: { TA: "145/85", AV: 96, temp: 36.8, SpO2: 98 },
        examen: "Agitație, fără poziție antalgică. Abdomen suplu, fără apărare. Manevra Giordano intens pozitivă pe dreapta.",
          examenAlte: [
            "Manevra Giordano intens pozitivă pe dreapta. Agitație, fără poziție antalgică. Abdomen suplu, fără apărare.",
            "Abdomen suplu, fără apărare. Agitație, fără poziție antalgică. Manevra Giordano intens pozitivă pe dreapta."
          ],
        sansaAgravare: 0.0013            // 1% în 4 ore (aprobat de autor); agravat înseamnă infecție deasupra calculului
      },
      {
        semne: { TA: "100/60", AV: 120, temp: 39.3, SpO2: 96 },
        examen: "Frison, tegumente calde. Manevra Giordano intens pozitivă pe dreapta. Abdomen suplu.",
          examenAlte: [
            "Manevra Giordano intens pozitivă pe dreapta. Tegumente calde, frison. Abdomen suplu.",
            "Abdomen suplu. Manevra Giordano intens pozitivă pe dreapta. Frison, tegumente calde."
          ],
        sansaAgravare: 0.044             // 30% în 4 ore
      },
      {
        semne: { TA: "75/40", AV: 140, temp: 39.8, SpO2: 91 },
        examen: "Confuzie, extremități marmorate, oligurie. Abdomen suplu, regiunea lombară dreaptă foarte dureroasă.",
          examenAlte: [
            "Oligurie, extremități marmorate, confuzie. Regiunea lombară dreaptă foarte dureroasă, abdomen suplu.",
            "Abdomen suplu. Regiunea lombară dreaptă foarte dureroasă. Confuzie, oligurie, extremități marmorate."
          ],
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
            { examen: "Frison, tegumente calde. Manevra Giordano intens pozitivă pe stânga. Abdomen suplu.",
              examenAlte: [
                "Manevra Giordano intens pozitivă pe stânga. Tegumente calde, frison. Abdomen suplu.",
                "Abdomen suplu. Manevra Giordano intens pozitivă pe stânga. Frison, tegumente calde."
              ] },
            { examen: "Confuzie, extremități marmorate, oligurie. Abdomen suplu, regiunea lombară stângă foarte dureroasă.",
              examenAlte: [
                "Oligurie, extremități marmorate, confuzie. Regiunea lombară stângă foarte dureroasă, abdomen suplu.",
                "Abdomen suplu. Regiunea lombară stângă foarte dureroasă. Confuzie, oligurie, extremități marmorate."
              ] }
          ],
          ecografie: [
            { stadii: [0, 1, 2], sansa: 0.85, concludent: true, text: "Uretero-hidronefroză stângă: bazinetul și ureterul sunt dilatate. Aortă de calibru normal. Fără lichid liber.",
              alte: [
                "Aortă de calibru normal. Uretero-hidronefroză stângă: ureterul și bazinetul sunt dilatate. Fără lichid liber.",
                "Uretero-hidronefroză stângă, cu bazinetul și ureterul dilatate. Fără lichid liber. Aortă de calibru normal."
              ] },
            { stadii: [0, 1, 2], sansa: 0.15, concludent: false, text: "Rinichi stâng mascat de gaze. Aorta nu se vizualizează din cauza gazelor. Fără lichid liber.",
              alte: [
                "Aorta nu se vizualizează din cauza gazelor. Rinichi stâng mascat de gaze. Fără lichid liber.",
                "Gazele maschează rinichiul stâng. Aorta nu se vizualizează din cauza gazelor. Fără lichid liber."
              ] }
          ],
          ct: [
            { stadii: [0], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul stâng, cu uretero-hidronefroză în amonte. Aortă de calibru normal.",
              alte: [
                "Aortă de calibru normal. Calcul de 8 mm în ureterul stâng, cu uretero-hidronefroză în amonte.",
                "Uretero-hidronefroză în amonte de un calcul de 6 mm, aflat în ureterul stâng. Aortă de calibru normal."
              ] },
            { stadii: [1], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul stâng, cu uretero-hidronefroză și grăsime infiltrată în jurul rinichiului. Aortă de calibru normal.",
              alte: [
                "Aortă de calibru normal. Calcul de 8 mm în ureterul stâng, cu uretero-hidronefroză. Grăsime infiltrată în jurul rinichiului.",
                "Uretero-hidronefroză în amonte de un calcul de 6 mm, aflat în ureterul stâng, și grăsime infiltrată în jurul rinichiului. Aortă de calibru normal."
              ] },
            { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
          ],
          ctNativ: [
            { stadii: [0], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul stâng, cu uretero-hidronefroză în amonte. Fără alți calculi. Aortă de calibru normal.",
              alte: [
                "Aortă de calibru normal. Calcul de 8 mm în ureterul stâng, cu uretero-hidronefroză în amonte. Fără alți calculi.",
                "Uretero-hidronefroză în amonte de un calcul de 6 mm, aflat în ureterul stâng. Fără alți calculi. Aortă de calibru normal."
              ] },
            { stadii: [1], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul stâng, cu uretero-hidronefroză și grăsime infiltrată în jurul rinichiului. Fără gaz în rinichi. Aortă de calibru normal.",
              alte: [
                "Aortă de calibru normal. Calcul de 8 mm în ureterul stâng, cu uretero-hidronefroză. Grăsime infiltrată în jurul rinichiului. Fără gaz în rinichi.",
                "Uretero-hidronefroză în amonte de un calcul de 6 mm, aflat în ureterul stâng, și grăsime infiltrată în jurul rinichiului. Fără gaz în rinichi. Aortă de calibru normal."
              ] },
            { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
          ],
          radiografii: { abdomen: [
            { stadii: [0, 1, 2], sansa: 0.5, concludent: false, text: "Mică opacitate pe traiectul ureterului stâng. Fără niveluri hidroaerice, fără gaz liber.",
              alte: [
                "Pe traiectul ureterului stâng, o mică opacitate. Fără gaz liber, fără niveluri hidroaerice.",
                "Fără niveluri hidroaerice, fără gaz liber. Mică opacitate pe traiectul ureterului stâng."
              ] },
            { stadii: [0, 1, 2], sansa: 0.5, concludent: false, text: "Fără niveluri hidroaerice, fără gaz liber.",
              alte: [
                "Fără gaz liber, fără niveluri hidroaerice.",
                "Fără niveluri hidroaerice. Fără gaz liber."
              ] }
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
        { stadii: [0, 1, 2], sansa: 0.85, concludent: true, text: "Uretero-hidronefroză dreaptă: bazinetul și ureterul sunt dilatate. Colecist fără calculi. Fără lichid liber.",
          alte: [
            "Colecist fără calculi. Uretero-hidronefroză dreaptă: ureterul și bazinetul sunt dilatate. Fără lichid liber.",
            "Uretero-hidronefroză dreaptă, cu bazinetul și ureterul dilatate. Fără lichid liber. Colecist fără calculi."
          ] },
        { stadii: [0, 1, 2], sansa: 0.15, concludent: false, text: "Rinichi drept mascat de gaze. Colecist fără calculi. Fără lichid liber.",
          alte: [
            "Colecist fără calculi. Rinichi drept mascat de gaze. Fără lichid liber.",
            "Gazele maschează rinichiul drept. Colecist fără calculi. Fără lichid liber."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul drept, cu uretero-hidronefroză în amonte. Apendice de calibru normal. Aortă de calibru normal.",
          alte: [
            "Apendice de calibru normal. Calcul de 8 mm în ureterul drept, cu uretero-hidronefroză în amonte. Aortă de calibru normal.",
            "Uretero-hidronefroză în amonte de un calcul de 6 mm, aflat în ureterul drept. Aortă de calibru normal. Apendice de calibru normal."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul drept, cu uretero-hidronefroză și grăsime infiltrată în jurul rinichiului. Apendice de calibru normal.",
          alte: [
            "Apendice de calibru normal. Calcul de 8 mm în ureterul drept, cu uretero-hidronefroză. Grăsime infiltrată în jurul rinichiului.",
            "Uretero-hidronefroză în amonte de un calcul de 6 mm, aflat în ureterul drept, și grăsime infiltrată în jurul rinichiului. Apendice de calibru normal."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul drept, cu uretero-hidronefroză în amonte. Fără alți calculi. Apendice de calibru normal. Aortă de calibru normal.",
          alte: [
            "Apendice de calibru normal. Calcul de 8 mm în ureterul drept, cu uretero-hidronefroză în amonte. Fără alți calculi. Aortă de calibru normal.",
            "Uretero-hidronefroză în amonte de un calcul de 6 mm, aflat în ureterul drept. Fără alți calculi. Aortă de calibru normal. Apendice de calibru normal."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Calcul de 7 mm în ureterul drept, cu uretero-hidronefroză și grăsime infiltrată în jurul rinichiului. Fără gaz în rinichi. Apendice de calibru normal.",
          alte: [
            "Apendice de calibru normal. Calcul de 8 mm în ureterul drept, cu uretero-hidronefroză. Grăsime infiltrată în jurul rinichiului. Fără gaz în rinichi.",
            "Uretero-hidronefroză în amonte de un calcul de 6 mm, aflat în ureterul drept, și grăsime infiltrată în jurul rinichiului. Fără gaz în rinichi. Apendice de calibru normal."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [0, 1, 2], sansa: 0.5, concludent: false, text: "Mică opacitate pe traiectul ureterului drept. Fără niveluri hidroaerice, fără gaz liber.",
          alte: [
            "Pe traiectul ureterului drept, o mică opacitate. Fără gaz liber, fără niveluri hidroaerice.",
            "Fără niveluri hidroaerice, fără gaz liber. Mică opacitate pe traiectul ureterului drept."
          ] },
        { stadii: [0, 1, 2], sansa: 0.5, concludent: false, text: "Fără niveluri hidroaerice, fără gaz liber.",
          alte: [
            "Fără gaz liber, fără niveluri hidroaerice.",
            "Fără niveluri hidroaerice. Fără gaz liber."
          ] }
      ]
    },
    sonde: { urinara: { rezultat: ["Urină clară, aproximativ 50 ml pe oră.", "Urină tulbure, aproximativ 25 ml pe oră.", "Urină tulbure, sub 10 ml pe oră."] } },   // aprobat de autor: primul text; sângele din urină se vede de obicei doar la microscop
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
    lectie: "Durere în valuri care coboară spre zona inghinală, agitație, abdomen suplu și sânge în urină: colică renală. Ecografia arată uretero-hidronefroza, iar CT-ul, calculul. Sângele poate lipsi din urină la unul sau doi pacienți din zece, deci o urină curată nu exclude calculul. După 50–60 de ani, aceeași durere poate fi un anevrism de aortă rupt, deci privește și aorta. Febra la un pacient cu un calcul care blochează urina este o urgență: urologia drenează rinichiul imediat, fără să aștepte efectul antibioticelor."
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
      "Durere în hipocondrul drept, apărută acum 5 ore, după o masă bogată în grăsimi. A durat două ore, apoi a cedat.",
      "Durere epigastrică colicativă, cu greață, apărută azi-noapte. A cedat după un antispastic.",
    "Durere sub rebordul costal drept, apărută acum 10 ore, la o oră după masă, cu greață. A durat aproximativ trei ore și a cedat spontan."
    ],
    stadii: [
      {
        semne: { TA: "130/80", AV: 80, temp: 36.7, SpO2: 98 },
        examen: "Abdomen suplu, sensibilitate discretă în hipocondrul drept. Fără apărare, semnul Murphy negativ.",
          examenAlte: [
            "Fără apărare, semnul Murphy negativ. Abdomen suplu, sensibilitate discretă în hipocondrul drept.",
            "Hipocondru drept discret sensibil, abdomen suplu. Semnul Murphy negativ. Fără apărare."
          ],
        sansaAgravare: 0.0005            // 0,4% în 4 ore; agravat înseamnă colecistită acută
      },
      {
        semne: { TA: "115/70", AV: 104, temp: 38.4, SpO2: 97 },
        examen: "Durerea a revenit și nu mai cedează. Apărare în hipocondrul drept, semnul Murphy pozitiv.",
          examenAlte: [
            "Apărare în hipocondrul drept, semnul Murphy pozitiv. Durerea a revenit și nu mai cedează.",
            "Durerea a revenit și nu mai cedează. Semnul Murphy pozitiv. Apărare în hipocondrul drept."
          ],
        sansaAgravare: 0.013             // ca la colecistita stabilă
      },
      {
        semne: { TA: "85/50", AV: 130, temp: 39.5, SpO2: 92 },
        examen: "Contractură în hemiabdomenul drept, extremități reci, confuzie.",
          examenAlte: [
            "Confuzie, extremități reci. Contractură în hemiabdomenul drept.",
            "Contractură în tot hemiabdomenul drept. Extremități reci, confuzie."
          ],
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
        { stadii: [0], sansa: 0.85, concludent: true, text: "Colecist cu calculi mobili, perete de 2 mm, fără lichid în jur, nedureros la compresia cu transductorul. Cale biliară principală de 4 mm.",
          alte: [
            "Calculi mobili în colecist, care are perete de 2 mm, este nedureros la compresia cu transductorul și nu are lichid în jur. Cale biliară principală de 5 mm.",
            "Colecist cu calculi mobili, nedureros la compresia cu transductorul. Perete de 2 mm, fără lichid în jur. Cale biliară principală de 3 mm."
          ] },
        { stadii: [0], sansa: 0.15, concludent: false, text: "Calculi veziculari. Peretele colecistului și calea biliară se vizualizează parțial, din cauza gazelor.",
          alte: [
            "Din cauza gazelor, peretele colecistului și calea biliară se vizualizează parțial. Calculi veziculari.",
            "Calculi veziculari. Peretele colecistului și calea biliară se vizualizează doar parțial, din cauza gazelor."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecist destins, cu perete de 5 mm și calcul inclavat infundibular, dureros la compresia cu transductorul.",
          alte: [
            "Calcul inclavat infundibular. Colecist destins, dureros la compresia cu transductorul, cu perete de 6 mm.",
            "Colecist destins, cu perete de 5 mm, dureros la compresia cu transductorul. Un calcul inclavat infundibular."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Colecist greu de delimitat, colecție subhepatică și lichid liber în flancul drept.",
          alte: [
            "Colecție subhepatică și lichid liber în flancul drept. Colecist greu de delimitat.",
            "Colecist greu de delimitat. Lichid liber în flancul drept și o colecție subhepatică."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 0.45, concludent: true, text: "Calculi calcificați în colecist, cu perete subțire, fără lichid sau grăsime infiltrată în jur. Căi biliare nedilatate. Restul abdomenului, fără modificări.",
          alte: [
            "Căi biliare nedilatate. Calculi calcificați în colecist, cu perete subțire, fără lichid sau grăsime infiltrată în jur. Restul abdomenului, fără modificări.",
            "Restul abdomenului, fără modificări. Căi biliare nedilatate. Calculi calcificați în colecist, cu perete subțire, fără lichid sau grăsime infiltrată în jur."
          ] },  // aprobat de autor: calculii, aici și mai jos
        { stadii: [0], sansa: 0.25, concludent: true, text: "Colecist cu perete subțire, fără lichid sau grăsime infiltrată în jur. Nu se vizualizează calculi calcificați. Căi biliare nedilatate. Restul abdomenului, fără modificări.",
          alte: [
            "Nu se vizualizează calculi calcificați. Colecist cu perete subțire, fără lichid sau grăsime infiltrată în jur. Căi biliare nedilatate. Restul abdomenului, fără modificări.",
            "Colecist cu perete subțire, fără lichid sau grăsime infiltrată în jur. Căi biliare nedilatate. Nu se vizualizează calculi calcificați. Restul abdomenului, fără modificări."
          ] },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Colecist greu de apreciat, contractat. Căi biliare nedilatate.",
          alte: [
            "Căi biliare nedilatate. Colecist contractat, greu de apreciat.",
            "Colecist contractat, de aceea greu de apreciat. Căi biliare nedilatate."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Colecist destins, cu perete îngroșat și grăsime infiltrată în jur.",
          alte: [
            "Colecist destins, cu grăsime infiltrată în jur și perete îngroșat.",
            "Colecist destins, cu perete îngroșat. Grăsimea din jur este infiltrată."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Colecist greu de delimitat, colecție subhepatică și lichid liber în flancul drept.",
          alte: [
            "Colecție subhepatică și lichid liber în flancul drept. Colecist greu de delimitat.",
            "Colecist greu de delimitat. Lichid liber în flancul drept și o colecție subhepatică."
          ] }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.45, concludent: true, text: "Calculi calcificați în colecist, cu perete subțire, fără lichid sau grăsime infiltrată în jur. Căi biliare nedilatate. Restul abdomenului, fără modificări.",
          alte: [
            "Căi biliare nedilatate. Calculi calcificați în colecist, cu perete subțire, fără lichid sau grăsime infiltrată în jur. Restul abdomenului, fără modificări.",
            "Restul abdomenului, fără modificări. Căi biliare nedilatate. Calculi calcificați în colecist, cu perete subțire, fără lichid sau grăsime infiltrată în jur."
          ] },
        { stadii: [0], sansa: 0.25, concludent: true, text: "Colecist cu perete subțire, fără lichid sau grăsime infiltrată în jur. Nu se vizualizează calculi calcificați. Căi biliare nedilatate. Restul abdomenului, fără modificări.",
          alte: [
            "Nu se vizualizează calculi calcificați. Colecist cu perete subțire, fără lichid sau grăsime infiltrată în jur. Căi biliare nedilatate. Restul abdomenului, fără modificări.",
            "Colecist cu perete subțire, fără lichid sau grăsime infiltrată în jur. Căi biliare nedilatate. Nu se vizualizează calculi calcificați. Restul abdomenului, fără modificări."
          ] },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Colecist contractat, cu perete greu de apreciat. Căi biliare nedilatate.",
          alte: [
            "Căi biliare nedilatate. Colecist contractat, cu perete greu de apreciat.",
            "Colecist contractat, cu perete care nu se poate aprecia bine. Căi biliare nedilatate."
          ] },
        { stadii: [1], sansa: 0.85, concludent: true, text: "Colecist destins, cu perete îngroșat și grăsime infiltrată în jur. Căi biliare nedilatate.",
          alte: [
            "Căi biliare nedilatate. Colecist destins, cu perete îngroșat și grăsime infiltrată în jur.",
            "Colecist destins, cu perete îngroșat. Căi biliare nedilatate. Grăsimea din jurul colecistului este infiltrată."
          ] },
        { stadii: [1], sansa: 0.15, concludent: false, text: "Colecist destins, cu perete greu de delimitat. Căi biliare nedilatate.",
          alte: [
            "Căi biliare nedilatate. Colecist destins, cu perete greu de delimitat.",
            "Colecist destins, al cărui perete este greu de delimitat. Căi biliare nedilatate."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Colecist greu de delimitat, cu grăsime infiltrată în jur, colecție subhepatică și lichid liber în flancul drept.",
          alte: [
            "Colecție subhepatică și lichid liber în flancul drept. Colecist greu de delimitat, cu grăsime infiltrată în jur.",
            "Colecist greu de delimitat. În jurul lui, grăsime infiltrată și o colecție subhepatică. Lichid liber în flancul drept."
          ] }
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
    lectie: "Durere care a cedat complet, fără febră, cu analize normale și perete vezicular subțire: colică, nu colecistită. Pacientul pleacă acasă cu regim, antialgic și programare la colecistectomie și află la ce semne trebuie să revină. Durerea nu revine la toți, dar pot apărea și complicații."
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
      "Tumefacție dureroasă în regiunea inghinală, apărută la efort acum 5 ore. Fără vărsături.",
      "Durere inghinală de o zi, apărută după ridicarea unor greutăți. Tranzit intestinal prezent.",
    "De câteva luni, tumefacție în regiunea inghinală, care apare la efort. De câteva ore este dureroasă. Fără vărsături, tranzit pentru gaze prezent."
    ],
    stadii: [
      {
        semne: { TA: "135/80", AV: 82, temp: 36.7, SpO2: 98 },
        examen: "Abdomen suplu. Formațiune inghinală dreaptă moale, cu impuls la tuse, care se reduce complet la presiune blândă. Nedureroasă după reducere.",
          examenAlte: [
            "Formațiune inghinală dreaptă moale, cu impuls la tuse. La presiune blândă, se reduce complet, iar după reducere este nedureroasă. Abdomen suplu.",
            "Abdomen suplu. Formațiune inghinală dreaptă moale, cu impuls la tuse, care se reduce complet în decubit dorsal. Nedureroasă după reducere."
          ],
        sansaAgravare: 0.0005            // 0,4% în 4 ore; agravat înseamnă că hernia iese din nou și nu se mai reduce
      },
      {
        semne: { TA: "120/75", AV: 102, temp: 37.4, SpO2: 97 },
        examen: "Formațiunea inghinală a reapărut: fermă, dureroasă, nu se mai reduce. Abdomen ușor destins.",
          examenAlte: [
            "Abdomen ușor destins. Formațiunea inghinală a reapărut: dureroasă, fermă, nu se mai reduce.",
            "Formațiunea inghinală a reapărut și nu se mai reduce. Este fermă și dureroasă, iar abdomenul este ușor destins."
          ],
        sansaAgravare: 0.05              // ca la hernia strangulată stabilă
      },
      {
        semne: { TA: "85/50", AV: 132, temp: 39.0, SpO2: 92 },
        examen: "Contractură abdominală, tegument inghinal violaceu, extremități reci.",
          examenAlte: [
            "Extremități reci. Tegument inghinal violaceu, contractură abdominală.",
            "Contractură abdominală, extremități reci. Tegumentul din regiunea inghinală este violaceu."
          ],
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
        { stadii: [0], sansa: 0.85, concludent: true, text: "Defect de perete inghinal, prin care herniază la tuse grăsime, care se reduce. Fără ansă în sac. Anse de calibru normal.",
          alte: [
            "Anse de calibru normal. Defect de perete inghinal, prin care herniază la tuse grăsime, care se reduce. Fără ansă în sac.",
            "Defect de perete inghinal. La tuse herniază prin el puțină grăsime, care se reduce. Fără ansă în sac. Anse de calibru normal."
          ] },
        { stadii: [0], sansa: 0.15, concludent: false, text: "Regiune inghinală fără modificări în repaus. Anse de calibru normal.",
          alte: [
            "Anse de calibru normal. Regiune inghinală fără modificări în repaus.",
            "În repaus, regiune inghinală fără modificări. Anse de calibru normal."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă intestinală în sacul herniar, cu puțin lichid în sac. Flux Doppler prezent.",
          alte: [
            "Flux Doppler prezent. Ansă intestinală în sacul herniar, cu puțin lichid în sac.",
            "Puțin lichid în sacul herniar și o ansă intestinală. Flux Doppler prezent."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul herniar, lichid liber în abdomen.",
          alte: [
            "Lichid liber în abdomen. Gaz și lichid în sacul herniar.",
            "Gaz și lichid în sacul herniar. În abdomen, lichid liber."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Defect de perete inghinal, cu puțină grăsime în canal. Fără ansă herniată, anse de calibru normal.",
          alte: [
            "Fără ansă herniată, anse de calibru normal. Defect de perete inghinal, cu puțină grăsime în canal.",
            "Defect de perete inghinal. În canal se află doar puțină grăsime. Fără ansă herniată, anse de calibru normal."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă intestinală în sacul herniar, cu perete care captează contrastul. Anse ușor destinse în amonte.",
          alte: [
            "În sacul herniar, o ansă intestinală cu perete care captează contrastul. Anse ușor destinse în amonte.",
            "Ansă intestinală în sacul herniar. Peretele ei captează contrastul. Anse ușor destinse în amonte."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul herniar, lichid liber în abdomen.",
          alte: [
            "Lichid liber în abdomen. Gaz și lichid în sacul herniar.",
            "Gaz și lichid în sacul herniar. În abdomen, lichid liber."
          ] }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 1, concludent: true, text: "Defect de perete inghinal, cu puțină grăsime în canal. Fără ansă herniată, anse de calibru normal.",
          alte: [
            "Fără ansă herniată, anse de calibru normal. Defect de perete inghinal, cu puțină grăsime în canal.",
            "Defect de perete inghinal. În canal se află doar puțină grăsime. Fără ansă herniată, anse de calibru normal."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Ansă intestinală în sacul herniar, cu perete de grosime normală și puțin lichid în sac. Anse ușor destinse în amonte.",
          alte: [
            "În sacul herniar, puțin lichid și o ansă intestinală cu perete de grosime normală. Anse ușor destinse în amonte.",
            "Ansă intestinală în sacul herniar, cu puțin lichid în sac. Peretele ei are grosime normală. Anse ușor destinse în amonte."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Gaz și lichid în sacul herniar, lichid liber în abdomen.",
          alte: [
            "Lichid liber în abdomen. Gaz și lichid în sacul herniar.",
            "Gaz și lichid în sacul herniar. În abdomen, lichid liber."
          ] }
      ]
    },
    radiografii: {
      abdomen: [
        { stadii: [1], sansa: 1, concludent: false, text: "Câteva niveluri hidroaerice, gaz prezent în colon.",
          alte: [
            "Gaz prezent în colon și câteva niveluri hidroaerice.",
            "Două-trei niveluri hidroaerice. În colon este gaz."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "Anse subțiri mult destinse, cu niveluri hidroaerice multiple. Fără gaz liber.",
          alte: [
            "Niveluri hidroaerice multiple, pe anse subțiri mult destinse. Fără gaz liber.",
            "Anse subțiri mult destinse, în centrul abdomenului, cu niveluri hidroaerice. Fără gaz liber."
          ] }
      ]
    },
    diagnostic: "Hernie inghinală reductibilă",
    diagnosticAgravat: "Hernie inghinală strangulată",   // aprobat de autor
    sonde: {                             // după ce se strangulează, textele aprobate la hernia strangulată
      nazogastrica: { rezultat: [
        "Se evacuează aproximativ 50 ml de lichid gastric clar, fără sânge.",
        "Se evacuează 900 ml de lichid cu aspect fecaloid.",
        "Se evacuează 1.300 ml de lichid cu aspect fecaloid."
      ] }
    },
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
    lectie: "O hernie care se reduce ușor, fără durere după reducere și fără semne de ocluzie, nu este o urgență. Pacientul pleacă acasă cu programare la operație și află la ce semne trebuie să revină: durere continuă, umflătură care nu mai intră, vărsături."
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
      "Accident rutier la viteză mică, acum 3 ore, cu centura de siguranță cuplată. Durere în hemiabdomenul stâng.",
    "Lovitură în hemiabdomenul drept, la un antrenament de lupte, acum 4 ore. Durere la ridicare sau la rotația trunchiului."
    ],
    stadii: [
      {
        semne: { TA: "125/75", AV: 84, temp: 36.7, SpO2: 98 },
        examen: "Durere superficială la palpare, accentuată la contracția musculaturii abdominale. Fără apărare. Fără durere la compresia toracelui sau a bazinului. Murmur prezent bilateral.",
          examenAlte: [
            "Durerea este superficială la palpare și se accentuează la contracția musculaturii abdominale. Fără apărare. Murmur prezent bilateral. Fără durere la compresia toracelui sau a bazinului.",
            "Fără apărare. Durere superficială la palpare, accentuată la contracția musculaturii abdominale. Murmur prezent bilateral. Compresia toracelui și a bazinului este nedureroasă."
          ],
        sansaAgravare: 0.0001            // 0,1% în 4 ore; agravat înseamnă hematom de perete care crește
      },
      {
        semne: { TA: "110/70", AV: 108, temp: 36.7, SpO2: 97 },
        examen: "Tumefacție dureroasă în peretele abdominal, în creștere, cu echimoză. Restul abdomenului este suplu. Paloare discretă.",
          examenAlte: [
            "Paloare discretă. În peretele abdominal, o tumefacție dureroasă, în creștere, cu echimoză. Restul abdomenului este suplu.",
            "Tumefacție dureroasă în peretele abdominal, în creștere, cu echimoză. Paloare discretă. În rest, abdomenul este suplu."
          ],
        sansaAgravare: 0.0064            // 5% în 4 ore
      },
      {
        semne: { TA: "80/45", AV: 132, temp: 36.0, SpO2: 94 },
        examen: "Tumefacție mare, în tensiune, în peretele abdominal. Extremități reci, paloare marcată.",
          examenAlte: [
            "Paloare marcată, extremități reci. Tumefacție mare în peretele abdominal, în tensiune.",
            "În peretele abdominal, o tumefacție mare, în tensiune. Paloare marcată, extremități reci."
          ],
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
        { stadii: [0], sansa: 0.7, concludent: false, text: "eFAST: fără lichid liber. Fără pneumotorax. Fără lichid în pericard.",
          alte: [
            "eFAST: fără lichid liber. Fără lichid în pericard. Fără pneumotorax.",
            "eFAST: fără lichid liber în abdomen. Fără pneumotorax. Fără lichid în pericard."
          ] },
        { stadii: [0], sansa: 0.3, concludent: false, text: "eFAST: fără lichid liber, examinare limitată. Fără pneumotorax. Fără lichid în pericard.",
          alte: [
            "eFAST: examinare limitată, fără lichid liber. Fără pneumotorax. Fără lichid în pericard.",
            "eFAST: fără lichid liber, dar examinarea este limitată. Fără lichid în pericard. Fără pneumotorax."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: true, text: "eFAST: colecție în grosimea peretelui abdominal. Fără lichid liber. Fără pneumotorax. Fără lichid în pericard.",
          alte: [
            "eFAST: fără lichid liber. Colecție în grosimea peretelui abdominal. Fără pneumotorax. Fără lichid în pericard.",
            "eFAST: în grosimea peretelui abdominal, o colecție. Fără lichid liber. Fără lichid în pericard. Fără pneumotorax."
          ] }
      ],
      ct: [
        { stadii: [0], sansa: 1, concludent: true, text: "Țesut subcutanat infiltrat, la locul impactului. Ficat, splină, rinichi și anse fără leziuni. Fără lichid sau gaz liber.",
          alte: [
            "Ficat, splină, rinichi și anse fără leziuni. Țesut subcutanat infiltrat, la locul impactului. Fără lichid sau gaz liber.",
            "La locul loviturii, țesut subcutanat infiltrat. Fără lichid sau gaz liber. Ficat, splină, rinichi și anse fără leziuni."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Hematom de 7 cm în peretele abdominal, fără extravazare. Organe fără leziuni. Fără lichid liber.",
          alte: [
            "Organe fără leziuni. Hematom de 8 cm în peretele abdominal, fără extravazare. Fără lichid liber.",
            "Hematom de 6 cm în peretele abdominal. Fără extravazare. Fără lichid liber. Organe fără leziuni."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Hematom de 14 cm în peretele abdominal, cu extravazare de contrast. Organe fără leziuni.",
          alte: [
            "Organe fără leziuni. Hematom de 15 cm în peretele abdominal, cu extravazare de contrast.",
            "Hematom de 13 cm în peretele abdominal. Extravazare de contrast. Organe fără leziuni."
          ] }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 1, concludent: false, text: "Țesut subcutanat infiltrat, la locul impactului. Fără lichid sau gaz liber. Ficat, splină și rinichi cu contur obișnuit; leziunile mici nu se pot exclude.",
          alte: [
            "Fără lichid sau gaz liber. Țesut subcutanat infiltrat, la locul impactului. Ficat, splină și rinichi cu contur obișnuit; leziunile mici nu se pot exclude.",
            "La locul loviturii, țesut subcutanat infiltrat. Ficat, splină și rinichi cu contur obișnuit, dar leziunile mici nu se pot exclude. Fără lichid sau gaz liber."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Hematom de 7 cm în peretele abdominal. Fără lichid sau gaz liber în abdomen.",
          alte: [
            "Fără lichid sau gaz liber în abdomen. Hematom de 8 cm în peretele abdominal.",
            "În peretele abdominal, un hematom de 6 cm. Fără lichid sau gaz liber în abdomen."
          ] },
        { stadii: [2], sansa: 1, concludent: true, text: "Hematom de 14 cm în peretele abdominal, cu zone de densitate diferită. Fără lichid sau gaz liber în abdomen.",
          alte: [
            "Fără lichid sau gaz liber în abdomen. Hematom de 15 cm în peretele abdominal, cu zone de densitate diferită.",
            "În peretele abdominal, un hematom de 13 cm, cu zone de densitate diferită. Fără lichid sau gaz liber în abdomen."
          ] }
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
    motivClar: [0, 2],                   // aprobat de autor (și 2, al treilea pacient, pe 02.01.2027): la simptome tipice, fără secreții vaginale, diagnosticul se poate pune fără teste (PMID 38393801)
    consultUtil: ["urologie"],
    consultAgravat: ["urologie", "infectioase", "interne"],
    raspunsConsult: { urologie: "Cistită simplă. Nu trebuie internată la urologie: poate pleca acasă, cu antibiotic." },
    motiv: [
      "Durere în hipogastru, de o zi. Polakiurie, cu micțiuni în cantitate mică, și disurie. Fără secreții vaginale.",   // aprobat de autor: ultima frază
      "Disurie de două zile, iar de azi și durere suprapubiană, mai accentuată spre dreapta.",
    "De ieri, disurie și polakiurie, cu micțiuni în cantitate mică. Durere suprapubiană. Fără secreții vaginale."
    ],
    stadii: [
      {
        semne: { TA: "120/75", AV: 78, temp: 36.9, SpO2: 99 },
        examen: "Sensibilitate suprapubiană discretă. Abdomen suplu, fără apărare. Manevra Giordano negativă bilateral.",
          examenAlte: [
            "Manevra Giordano negativă bilateral. Abdomen suplu, fără apărare, cu sensibilitate suprapubiană discretă.",
            "Abdomen suplu, fără apărare. Suprapubian, sensibilitate discretă. Manevra Giordano negativă bilateral."
          ],
        sansaAgravare: 0.0005            // 0,4% în 4 ore; agravat înseamnă pielonefrită
      },
      {
        semne: { TA: "105/65", AV: 110, temp: 39.0, SpO2: 97 },
        examen: "Frison. Manevra Giordano intens pozitivă pe dreapta. Abdomen suplu.",
          examenAlte: [
            "Manevra Giordano intens pozitivă pe dreapta. Frison. Abdomen suplu.",
            "Abdomen suplu. Frison. Manevra Giordano intens pozitivă pe dreapta."
          ],
        sansaAgravare: 0.013             // ca la pielonefrita stabilă
      },
      {
        semne: { TA: "75/40", AV: 140, temp: 39.8, SpO2: 91 },
        examen: "Confuzie, extremități marmorate, oligurie. Abdomen suplu, regiunea lombară dreaptă foarte dureroasă.",
          examenAlte: [
            "Oligurie, extremități marmorate, confuzie. Regiunea lombară dreaptă foarte dureroasă, abdomen suplu.",
            "Abdomen suplu. Regiunea lombară dreaptă foarte dureroasă. Confuzie, oligurie, extremități marmorate."
          ],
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
        { stadii: [0], sansa: 0.7, concludent: false, text: "Vezică urinară cu perete ușor îngroșat. Rinichi fără dilatare pielocaliceală. Apendice de calibru normal. Fără lichid liber.",
          alte: [
            "Rinichi fără dilatare pielocaliceală. Vezică urinară cu perete ușor îngroșat. Apendice de calibru normal. Fără lichid liber.",
            "Vezică urinară cu perete ușor îngroșat. Apendice de calibru normal. Fără lichid liber. Rinichi fără dilatare pielocaliceală."
          ] },
        { stadii: [0], sansa: 0.3, concludent: false, text: "Vezică urinară aproape goală, greu de evaluat. Rinichi fără dilatare pielocaliceală. Fără lichid liber.",
          alte: [
            "Rinichi fără dilatare pielocaliceală. Vezică urinară aproape goală, greu de evaluat. Fără lichid liber.",
            "Vezică urinară aproape goală, de aceea greu de evaluat. Fără lichid liber. Rinichi fără dilatare pielocaliceală."
          ] },
        { stadii: [1, 2], sansa: 1, concludent: false, text: "Rinichi drept ușor mărit, fără dilatarea căilor urinare. Fără lichid liber.",
          alte: [
            "Fără lichid liber. Rinichi drept ușor mărit, fără dilatarea căilor urinare.",
            "Rinichi drept ușor mărit. Căile urinare nu sunt dilatate. Fără lichid liber."
          ] }
      ],
      // aprobat de autor: la pacienta stabilă, CT-ul nu lămurește cistita, nici cu contrast, nici fără; o confirmă urina
      ct: [
        { stadii: [0], sansa: 1, concludent: false, text: "Vezică urinară cu perete ușor îngroșat. Rinichi și căi urinare fără modificări. Apendice de calibru normal. Fără lichid liber.",
          alte: [
            "Rinichi și căi urinare fără modificări. Vezică urinară cu perete ușor îngroșat. Apendice de calibru normal. Fără lichid liber.",
            "Vezică urinară cu perete ușor îngroșat. Apendice de calibru normal. Fără lichid liber. Rinichi și căi urinare fără modificări."
          ] },
        { stadii: [1], sansa: 1, concludent: true, text: "Rinichi drept mărit, cu zone care captează slab contrastul. Căi urinare nedilatate. Apendice de calibru normal.",
          alte: [
            "Căi urinare nedilatate. Rinichi drept mărit, cu zone care captează slab contrastul. Apendice de calibru normal.",
            "Rinichi drept mărit, în care unele zone captează slab contrastul. Apendice de calibru normal. Căi urinare nedilatate."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ],
      ctNativ: [   // aprobat de autor
        { stadii: [0], sansa: 0.6, concludent: false, text: "Vezică urinară cu perete ușor îngroșat. Rinichi fără calculi, căi urinare nedilatate. Apendice de calibru normal. Fără lichid liber.",
          alte: [
            "Rinichi fără calculi, căi urinare nedilatate. Vezică urinară cu perete ușor îngroșat. Apendice de calibru normal. Fără lichid liber.",
            "Vezică urinară cu perete ușor îngroșat. Apendice de calibru normal. Fără lichid liber. Căi urinare nedilatate, rinichi fără calculi."
          ] },
        { stadii: [0], sansa: 0.2, concludent: false, text: "Vezică urinară aproape goală, cu perete greu de apreciat. Rinichi fără calculi, căi urinare nedilatate. Apendice de calibru normal. Fără lichid liber.",
          alte: [
            "Rinichi fără calculi, căi urinare nedilatate. Vezică urinară aproape goală, cu perete greu de apreciat. Apendice de calibru normal. Fără lichid liber.",
            "Vezică urinară aproape goală, al cărei perete este greu de apreciat. Apendice de calibru normal. Fără lichid liber. Căi urinare nedilatate, rinichi fără calculi."
          ] },
        { stadii: [0], sansa: 0.2, concludent: false, text: "Vezică urinară cu perete ușor îngroșat. Rinichi fără calculi. Apendice vizualizat doar parțial, fără grăsime infiltrată în jur. Fără lichid liber.",
          alte: [
            "Rinichi fără calculi. Vezică urinară cu perete ușor îngroșat. Apendice vizualizat doar parțial, fără grăsime infiltrată în jur. Fără lichid liber.",
            "Vezică urinară cu perete ușor îngroșat. Apendice vizualizat doar parțial, fără grăsime infiltrată în jur. Fără lichid liber. Rinichi fără calculi."
          ] },
        { stadii: [1], sansa: 0.56, concludent: true, text: "Rinichi drept ușor mărit, cu grăsime infiltrată în jur. Căi urinare nedilatate, fără calculi. Apendice de calibru normal.",
          alte: [
            "Căi urinare nedilatate, fără calculi. Rinichi drept ușor mărit, cu grăsime infiltrată în jur. Apendice de calibru normal.",
            "Rinichi drept ușor mărit. Grăsime infiltrată în jur. Apendice de calibru normal. Căi urinare nedilatate, fără calculi."
          ] },
        { stadii: [1], sansa: 0.44, concludent: false, text: "Rinichi drept ușor mărit, de densitate omogenă. Căi urinare nedilatate, fără calculi. Apendice de calibru normal.",
          alte: [
            "Căi urinare nedilatate, fără calculi. Rinichi drept ușor mărit, cu densitate omogenă. Apendice de calibru normal.",
            "Rinichi drept ușor mărit, de densitate omogenă. Apendice de calibru normal. Căi urinare nedilatate, fără calculi."
          ] },
        { stadii: [2], sansa: 1, concludent: false, text: "CT-ul nu s-a putut face: pacientul este prea instabil." }
      ]
    },
    sonde: { urinara: { rezultat: ["Urină tulbure, aproximativ 60 ml pe oră.", "Urină tulbure, aproximativ 40 ml pe oră.", "Urină tulbure, sub 10 ml pe oră."] } },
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
