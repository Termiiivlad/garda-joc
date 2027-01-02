/*
  TUTORIALUL: o gardă scurtă, cu 5 pacienți simpli, în care jucătorul încearcă pe rând principalele instrumente ale jocului.
  Cazurile sunt cele din cazuri.js, cu ore de sosire fixe. Norocul vine din „seed”, ales astfel încât povestea de mai jos să iasă
  exact așa. Dacă o schimbare de valori o strică, testul o spune, iar „node unelte/seed-tutorial.js” caută alt seed.

  Pașii, în ordine. „text” se poate edita direct; unde apar cifre, ele vin din reguli.js. Fiecare pas are o singură cerință:
    (nimic)      se citește, apoi „Mai departe”; „tinta” este ce se conturează
    apasa        o apăsare pe elementul conturat (selector CSS); „lipsa” este textul care apare dacă elementul nu mai există
    ordin        un buton din fișa pacientului
    diagnostic   alegerea diagnosticului prezumtiv
    viteza       timpul merge, la viteza cerută („salt” = următorul eveniment), până când „pana” este adevărat
    pauza        timpul merge singur până se apasă Pauză
*/
const TUTORIAL = (() => {
  const p = (stare, id) => stare.pacienti.find((x) => x.id === id);
  const sosit = (id) => (stare) => p(stare, id).loc !== "nesosit";
  const imagine = (id, tip) => (stare) => p(stare, id).rezultate.some((x) => x.tip === tip);
  const panou = (id, nume) => (stare) => p(stare, id).analize.some((a) => a.panou === nume && a.sosite);
  const fisa = (id) => '#lista-pacienti [data-pacient="' + id + '"]';
  const colica = "colica-biliara", infarct = "infarct", pneumotorax = "pneumotorax", splina = "splina", apendicita = "apendicita";

  return {
    seed: "tutorial-2136",
    nivel: "usor",
    durataGarda: 300,   // până la 13:00
    // Cine vine și în ce minut al gărzii.
    pacienti: [
      { id: colica, sosire: 0 },
      { id: infarct, sosire: 8 },
      { id: pneumotorax, sosire: 40 },
      { id: splina, forma: "cu-extravazare", sosire: 62 },
      { id: apendicita, sosire: 88 }
    ],

    reguli(reguli) {
      return Object.assign({}, reguli, { durataGarda: this.durataGarda });
    },
    cazuri(cazuri, formele) {
      return this.pacienti.map((x) => Object.assign({}, formele(cazuri.find((c) => c.id === x.id)).find((c) => !x.forma || c.forma === x.forma), { sosire: [x.sosire, x.sosire] }));
    },

    pasi: [
      { text: "Ești chirurgul de gardă. Vei trata cinci pacienți și vei încerca pe rând principalele instrumente ale jocului. Fă de fiecare dată ce este conturat cu galben. Cât citești, timpul stă pe loc." },

      // ---------------------------------------------------------------- 1. Fișa, analizele, ecografia, viteza
      { pacient: colica, apasa: fisa(colica), text: "A sosit primul pacient. Cei care au nevoie de tine stau mereu primii, la „Așteaptă decizia ta”. Deschide-i fișa." },
      { pacient: colica, tinta: "#fisa .semne", text: "Numele și semnele vitale rămân sus orice ai face în fișă, iar sub ele stau motivul prezentării și examenul clinic. Eticheta de lângă nume spune cât de grav este pacientul: stabil, agravat sau critic." },
      { pacient: colica, apasa: "#fisa .fisa-text .termen", text: "Cuvintele subliniate cu puncte au o explicație. Atinge-l pe cel conturat." },
      { pacient: colica, apasa: "#lamurire .secundar", text: "Aici afli ce înseamnă un semn și la ce boli te poți gândi. Explicațiile există doar la nivelul Ușor. Închide fereastra." },
      { pacient: colica, ordin: { tip: "analize", ce: "sange" }, text: (r) => "Durerea a trecut, dar trebuie să afli de la ce a fost. Cere analizele de sânge. Ele vin pe rând, primele după " + r.panouri[0].durata + " minute, ultimele după " + Math.max(...r.panouri.map((x) => x.durata)) + ". Enzimele cardiace și sumarul de urină se cer separat, când ai nevoie de ele." },
      { pacient: colica, ordin: { tip: "investigheaza", aparat: "eco" }, text: "Cere și ecografia. Spitalul are un singur ecograf, un singur CT și o singură sală de radiologie, așa că uneori pacienții stau la coadă." },
      { pacient: colica, viteza: "salt", pana: panou(colica, "Gazometrie"), text: "Nu mai ai nimic de făcut până vin rezultatele. Butonul acesta duce timpul până la următorul eveniment." },
      { pacient: colica, viteza: 10, pana: imagine(colica, "eco"), text: "A venit prima dintre analize. La Rezultate, poți atinge numele oricărei analize ca să afli ce înseamnă. Timpul poate merge și mai încet sau mai repede. Alege 10× și așteaptă ecografia." },
      { pacient: colica, apasa: "#fisa .noutati", text: "Un rezultat nou este anunțat aici, cu albastru, până îl citești. Apasă ca să ajungi la el.",
        lipsa: "Un rezultat nou este anunțat în fișă, cu albastru, până îl citești. Ecografia ai văzut-o deja." },
      { pacient: colica, tinta: '#fisa [data-fel="eco"]', text: "Vezica biliară are pietre, dar peretele ei este subțire, deci nu este inflamată. Jocul îți dă rezultatul, nu diagnosticul. Concluzia o tragi tu." },
      { pacient: colica, viteza: "salt", pana: sosit(infarct), text: "Ultimele analize întârzie. Până vin, treci la următorul eveniment." },

      // ---------------------------------------------------------------- 2. Pauza, ECG-ul, consultul
      { pacient: infarct, pauza: true, text: "A sosit al doilea pacient, iar acum timpul merge. Apasă Pauză. Poți citi și da ordine și cu timpul oprit." },
      { pacient: infarct, apasa: fisa(infarct), text: "Deschide fișa pacientului nou." },
      { pacient: infarct, ordin: { tip: "ecg" }, text: (r) => "Durerea din capul pieptului, paloarea și transpirațiile pot veni și de la inimă. Cere un ECG. Se face la pat și durează " + r.ecg.durata + " minute." },
      { pacient: infarct, viteza: "salt", pana: (s) => p(s, infarct).ecg.some((x) => x.sosit), text: "Așteaptă rezultatul." },
      { pacient: infarct, tinta: '#fisa [data-fel="ecg"]', text: "Supradenivelarea de ST arată un infarct. Nu este un caz pentru chirurg, ci pentru cardiolog." },
      { pacient: infarct, apasa: '#fisa [data-rubrica="consulturi"]', text: "Tot ce poți face pentru pacient se deschide din cele cinci butoane din josul fișei: investigații, consult, diagnostic, manevre și decizie. Deschide consulturile." },
      { pacient: infarct, ordin: { tip: "consult", specialitate: "cardiologie" }, text: "Cheamă cardiologul. Specialitatea potrivită preia pacientul, iar cazul este rezolvat. Una nepotrivită îți consumă timpul, iar de la al doilea consult nenecesar pierzi și puncte." },
      { pacient: infarct, viteza: "salt", pana: panou(colica, "Biochimie"), text: "Până vine cardiologul, te poți ocupa de altcineva. Treci la următorul eveniment." },

      // ---------------------------------------------------------------- 1, din nou. Diagnosticul și externarea
      { pacient: colica, apasa: fisa(colica), text: "Au venit și ultimele analize ale primului pacient. Întoarce-te la fișa lui." },
      { pacient: colica, diagnostic: "colica-biliara", text: "Durerea a trecut, vezica biliară nu este inflamată, iar analizele sunt bune: a fost o colică biliară. Alege diagnosticul prezumtiv din listă; îl găsești mai repede dacă scrii câteva litere. Îl poți schimba oricând până la operație." },
      { pacient: colica, ordin: { tip: "externeaza" }, text: "Pacientul poate pleca acasă. Externarea este definitivă, așa că jocul îți cere să confirmi. Să externezi pe cine nu trebuie este cea mai scumpă greșeală." },
      { pacient: colica, viteza: "salt", pana: sosit(pneumotorax), text: "Cardiologul îl preia pe al doilea pacient, apoi vine al treilea. Treci mai departe." },

      // ---------------------------------------------------------------- 3. Radiografia, pleurostoma, internarea
      { pacient: pneumotorax, apasa: fisa(pneumotorax), text: "Deschide fișa pacientului nou." },
      { pacient: pneumotorax, ordin: { tip: "radiografiaza", regiuni: ["torace"] }, text: (r) => "După o lovitură în piept, respirația abia se aude pe partea dreaptă. Cere o radiografie de torace. Durează doar " + (r.aparate.rx.transport + r.aparate.rx.regiuni.torace) + " minute." },
      { pacient: pneumotorax, viteza: "salt", pana: imagine(pneumotorax, "rx"), text: "Așteaptă rezultatul." },
      { pacient: pneumotorax, diagnostic: "pneumotorax", text: "Radiografia arată aer în jurul plămânului, adică un pneumotorax. Alege diagnosticul." },
      { pacient: pneumotorax, ordin: { tip: "dreneaza" }, text: "Aerul se scoate printr-un tub introdus între coaste, numit pleurostomă. Se montează în UPU, fără sală și fără echipă." },
      { pacient: pneumotorax, viteza: "salt", pana: (s) => p(s, pneumotorax).dren !== null, text: "Așteaptă până când tubul este montat." },
      { pacient: pneumotorax, ordin: { tip: "interneaza", loc: "pat" }, text: "Pacientul respiră mai bine, dar trebuie supravegheat. Internează-l pe secție. Alături ai internarea la ATI, pentru pacienții instabili sau cu risc mare." },
      { pacient: pneumotorax, viteza: "salt", pana: sosit(splina), text: "Treci la următorul eveniment." },

      // ---------------------------------------------------------------- 4. Indiciul, CT-ul, operația mare, resursele
      { pacient: splina, apasa: fisa(splina), text: "Deschide fișa pacientului nou." },
      { pacient: splina, ordin: { tip: "indiciu" }, text: (r) => "Când nu știi ce urmează, poți cere un indiciu. Ai " + r.niveluri[0].indicii + " pe gardă, doar la nivelul Ușor, și nu scad punctajul. Cere unul acum." },
      { pacient: splina, ordin: { tip: "investigheaza", aparat: "eco" }, text: "Citește indiciul din fișă, apoi cere ecografia." },
      { pacient: splina, viteza: "salt", pana: imagine(splina, "eco"), text: "Așteaptă rezultatul." },
      { pacient: splina, diagnostic: "splina", text: "Lângă splină este lichid. După o lovitură, cel mai probabil este sânge. Alege ruptura de splină." },
      { pacient: splina, ordin: { tip: "investigheaza", aparat: "ct" }, text: "Cere un CT cu contrast, ca să vezi dacă splina sângerează chiar acum. Cel fără contrast nu ar arăta asta. După un traumatism se face imediat. La alți pacienți stabili, abia după ce vin ureea și creatinina." },
      { pacient: splina, viteza: "salt", pana: imagine(splina, "ct"), text: "Așteaptă rezultatul." },
      { pacient: splina, ordin: { tip: "opereaza", echipa: "completa" }, text: "Extravazarea de contrast înseamnă că splina sângerează, deci pacientul trebuie operat acum. Este o operație mare, pentru care ai nevoie de echipa completă. Pe telefon, ține butonul apăsat până se umple, ca o operație să nu pornească din greșeală." },
      { pacient: splina, tinta: "#cronologie", text: "Aici vezi până când este ocupată fiecare sală. După operație, pacientul ajunge singur la ATI sau pe secție." },
      { pacient: splina, tinta: "#ecran-joc .resurse", text: "Tot aici vezi ce mai are spitalul: echipa, aparatele, paturile și sângele. Tot ce s-a întâmplat rămâne scris în jurnal." },
      { pacient: splina, viteza: "salt", pana: sosit(apendicita), text: "Treci la următorul eveniment." },

      // ---------------------------------------------------------------- 5. Echipa ocupată, amânarea, echilibrarea, operația mică
      { pacient: apendicita, apasa: fisa(apendicita), text: "Deschide fișa ultimului pacient." },
      { pacient: apendicita, ordin: { tip: "investigheaza", aparat: "eco" }, text: "Îl doare în dreapta jos, așa că te gândești la apendicită. Cere ecografia." },
      { pacient: apendicita, viteza: "salt", pana: imagine(apendicita, "eco"), text: "Așteaptă rezultatul." },
      { pacient: apendicita, diagnostic: "apendicita", text: "Apendicele este inflamat. Alege diagnosticul de apendicită." },
      { pacient: apendicita, tinta: '#fisa [data-ordin*="partiala"]', text: "Pentru o operație mică ajunge echipa parțială, dar acum toată echipa este la splină. Ai putea să o împarți, însă splenectomia ar dura mai mult și ar fi mai riscantă. Împarte echipa doar când al doilea pacient nu poate aștepta." },
      { pacient: apendicita, ordin: { tip: "amana", minute: 60 }, text: "Pacientul este stabil și poate aștepta. În foaia Decizie, la „Amintește-mi în”, alege 60 de minute. Jocul te cheamă înapoi la el atunci, sau mai devreme, dacă starea i se schimbă." },
      { pacient: apendicita, viteza: "salt", pana: (s) => p(s, apendicita).stadiu > 0, text: "Treci la următorul eveniment." },
      { pacient: apendicita, ordin: { tip: "stabilizeaza" }, text: (r) => "Pacientul s-a agravat cât a așteptat; se poate întâmpla oricui nu este tratat. Echipa termină în curând, așa că îl echilibrezi până atunci. Echilibrarea scade riscul operației pentru " + r.efectStabilizare + " de minute, dar nu tratează boala." },
      { pacient: apendicita, viteza: "salt", pana: (s) => !p(s, splina).activitate && !p(s, apendicita).activitate, text: "Așteaptă până când echipa iese din sală." },
      { pacient: apendicita, ordin: { tip: "opereaza", echipa: "partiala" }, text: "Echipa este liberă. Operează cu echipa parțială. Cealaltă jumătate rămâne pregătită pentru altă urgență." },
      { pacient: apendicita, viteza: "salt", pana: (s) => s.incheiata, text: "Toți cei cinci pacienți au primit un tratament. Treci la sfârșitul gărzii, ca să vezi cum te-ai descurcat." }
    ]
  };
})();

if (typeof module !== "undefined") module.exports = TUTORIAL;
