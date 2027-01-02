/*
  Pagina „Instrucțiuni și reguli”. Textele se pot schimba aici; cifrele vin din reguli.js, ca să fie mereu cele din joc.
  Primește regulile și cazurile, dă HTML.
*/
const INSTRUCTIUNI = (r, cazuri, cuClasament) => {
  const la100 = (x) => String(Math.round(x * 1000) / 10).replace(".", ",").replace("-", "−") + "%";
  const celule = (v) => [0, 1, 2].map((i) => "<td>" + la100(Array.isArray(v) ? v[i] : v) + "</td>").join("");
  const lista = (texte) => "<ul>" + texte.map((t) => "<li>" + t + "</li>").join("") + "</ul>";
  const risc = (nume, x) => "<tr><th scope=\"row\">" + nume + "</th><td>+" + la100(x.complicatii) + "</td><td>+" + la100(x.deces) + "</td></tr>";
  const s = r.scor, o = r.operatie;
  const acasa = cazuri.find((c) => c.tratament === "externare");
  const greutati = cazuri.map((c) => c.gravitate);
  const stadiu = (i) => ({ complicatii: o.stadiu.complicatii[i], deces: o.stadiu.deces[i] });

  return `
<h1>Instrucțiuni și reguli</h1>
<p class="start-intro">Conduci o gardă de chirurgie de ${r.durataGarda / 60} de ore sau una scurtă, de ${r.gardaScurta.durataGarda / 60} ore. Fiecare pacient trebuie să ajungă la tratamentul potrivit înainte să se agraveze.</p>

<h2>Prima gardă, pas cu pas</h2>
<p>Cel mai repede înveți din tutorial: îl găsești pe pagina de început și te trece prin principalele instrumente, cu cinci pacienți simpli. Pe scurt, o gardă arată așa:</p>
<ol class="pasi">
  <li><b>Citește fișa.</b> Pacienții care au nevoie de tine stau primii în listă, iar cei critici au un card roșu. Fișa începe cu semnele vitale, motivul prezentării și examenul clinic. Dacă vrei timp de gândire, apasă Pauză; poți da ordine și atunci.</li>
  <li><b>Investighează.</b> Ceri ecografie, CT cu sau fără contrast, radiografii, analize de sânge, enzime cardiace, sumar de urină sau ECG. Primești rezultatul, nu diagnosticul. Rezultatele se strâng separat în fișă, cele mai noi întâi, iar analizele ieșite din limitele normale sunt evidențiate. Tu decizi ce înseamnă.</li>
  <li><b>Cere consult, dacă nu e un caz chirurgical.</b> Specialitatea potrivită preia pacientul, iar cazul e rezolvat. Cât vine consultantul, poți începe echilibrarea.</li>
  <li><b>Îndreaptă o apăsare greșită.</b> Un consult, o investigație, o echilibrare sau o internare în curs se poate opri din fișă, cu butonul „Renunță”.</li>
  <li><b>Pune diagnosticul prezumtiv.</b> Fără el nu poți opera. Îl poți schimba oricând până la operație.</li>
  <li><b>Fă manevrele necesare.</b> Pleurostoma, sonda nazogastrică, sonda urinară și echilibrarea se fac în UPU, înainte de decizie. Ce iese pe sondă te poate ajuta și la diagnostic.</li>
  <li><b>Ia decizia.</b> Operație cu echipa completă sau parțială, internare la ATI sau pe secție, monitorizare ${r.monitorizare / 60} ore în UPU ori externare. Pe telefon, butonul care trimite pacientul în sală se ține apăsat până se umple.</li>
  <li><b>Lasă timpul să sară.</b> Când nu ai pe nimeni de tratat, ceasul sare singur până la următorul eveniment. Poți opri asta din panoul Spital. Dacă doar aștepți un rezultat, folosește butonul cu două săgeți, de lângă viteze. La orice noutate, timpul încetinește singur: la un pacient nou sau la un rezultat nou, merge la ${String(r.vitezaLaNoutati).replace(".", ",")}×, până alegi altă viteză. Rezultatul nou este evidențiat cu albastru în fișă și rămâne anunțat până îl citești.</li>
  <li><b>La sfârșitul gărzii vezi scorul.</b> Debriefingul îți arată deciziile care au contat, ce avea fiecare pacient și sursele medicale ale fiecărei lecții, cu linkuri.</li>
</ol>
<div class="start-card">
  <p><strong>Un exemplu.</strong> Un pacient stabil are durere în fosa iliacă dreaptă. Ceri analize și ecografie. Ecografia arată un apendice inflamat, așa că pui diagnosticul de apendicită și operezi cu echipa parțială. Fiind o operație mică, cealaltă jumătate a echipei rămâne liberă pentru o altă urgență.</p>
</div>

<h2>Nivelurile</h2>
${lista(r.niveluri.map((x) => "<b>" + x.nume + ".</b> " + x.descriere))}
<p class="nota">Bolile, riscurile și punctajul sunt aceleași la toate nivelurile. La Dificil și la Foarte dificil, unii pacienți arată altfel decât de obicei, iar alții seamănă atât de bine cu o altă boală încât doar investigațiile le deosebesc. Jocul nu îți spune care sunt; afli în debriefing, împreună cu boala cu care se puteau confunda. La Ușor, atinge un cuvânt subliniat cu puncte ca să vezi ce înseamnă; timpul se oprește cât citești. Tot la Ușor, poți cere ${r.niveluri[0].indicii} indicii pe gardă: fiecare îți spune care ar fi pasul următor la pacientul deschis și de ce. Indiciile nu scad punctajul.</p>

${cuClasament ? `<h2>Clasamentul zilei</h2>
<p>În fiecare zi, toți cei care joacă garda zilei la același nivel primesc aceiași pacienți. Fiecare nivel are clasamentul lui.</p>
${lista([
    "Ca să intri în clasament, alege un nume, înainte de gardă sau la sfârșitul ei. Poate fi un pseudonim.",
    "Garda trebuie terminată până la 23:59, ora României. La viteza 1×, durează cam " + Math.round(r.durataGarda * r.secundePerMinut / 60) + " de minute.",
    "Contează doar prima gardă începută. Dacă o întrerupi, o poți continua mai târziu. O poți rejuca oricând, dar punctajul din clasament rămâne cel inițial.",
    "Scorul se calculează din nou pe server, din deciziile tale. Numele, scorul și deciziile se șterg după 30 de zile."
  ])}

` : ""}<h2>Cum se punctează</h2>
<p>Fiecare caz are o greutate de la ${Math.min(...greutati)} la ${Math.max(...greutati)}, după gravitate. Scorul gărzii, de la 0 la 100, arată cât ai obținut din punctele tuturor cazurilor.</p>

<h3>Cât primești din punctele unui caz</h3>
<div class="tabel"><table>
  <thead><tr><th scope="col">Ce s-a întâmplat</th><th scope="col">Stabil</th><th scope="col">Agravat</th><th scope="col">Critic</th></tr></thead>
  <tbody>
    <tr><th scope="row">Operație, când era indicată</th><td colspan="3">până la 100%, după riscul asumat</td></tr>
    <tr><th scope="row">Preluat de specialitatea potrivită</th>${celule(s.preluat)}</tr>
    <tr><th scope="row">Internare sau pleurostomă, când era tratamentul potrivit</th><td>100%</td><td colspan="2">mai puțin, după caz</td></tr>
    <tr><th scope="row">Externare, când pacientul putea pleca acasă</th><td>${la100(s.externatCorect)}</td><td colspan="2">nu mai poate pleca</td></tr>
    <tr><th scope="row">Internat, deși putea pleca acasă</th><td colspan="3">${la100(acasa.scor.internatPeSectie[0])} pe secție, ${la100(acasa.scor.internatNeoperat[0])} la ATI</td></tr>
    <tr><th scope="row">Internat, deși trebuia operat</th>${celule(s.internatNeoperat)}</tr>
    <tr><th scope="row">Rămas în UPU la sfârșitul gărzii</th>${celule(s.ramasInUPU)}</tr>
    <tr><th scope="row">Deces înainte de tratament</th>${celule(s.decedat)}</tr>
    <tr class="rau"><th scope="row">Externat, deși avea nevoie de tratament sau de consult</th>${celule(s.externat)}</tr>
  </tbody>
</table></div>
<p class="nota">La operație și la consult contează stadiul de atunci. La cei internați sau rămași în UPU, contează cel de la sfârșitul gărzii. Dacă pacientul moare cât venea specialitatea potrivită sau în timpul unei pleurostome de care avea nevoie, punctele rămân cele ale unui pacient tratat.</p>

<h3>Ce mai scade din punctele cazului</h3>
${lista([
    "Diagnostic prezumtiv greșit sau lipsă: −" + la100(s.diagnosticGresit) + ".",
    "Diagnostic generic, de exemplu „abdomen acut”, la un pacient stabil: −" + la100(s.diagnosticIncomplet) + ". La unul instabil nu scade nimic.",
    "Consulturi nenecesare: primul nu costă, al doilea −" + la100(s.consultInutil[1]) + ", al treilea −" + la100(s.consultInutil[2]) + ", apoi câte −" + la100(s.consultInutil[3]) + ".",
    "Externare bună, dar la un caz neclar: −" + la100(s.externatNeclar.faraInvestigatii) + " fără ecografie sau CT, −" + la100(s.externatNeclar.neconcludent) + " după un rezultat neconcludent.",
    "Pleurostomă fără indicație: −" + la100(s.pleurostomaInutila) + ".",
    "Fiecare ordin la care renunți după primele " + r.anulare.gratuit + " minute: −" + la100(s.anulare) + ". Mai devreme sau la coadă, nu scade nimic."
  ])}

<h3>Ce crește riscul la operație</h3>
<div class="tabel"><table>
  <thead><tr><th scope="col">Situația</th><th scope="col">Complicații</th><th scope="col">Deces</th></tr></thead>
  <tbody>
    ${risc("Pacient agravat, de obicei", stadiu(1))}
    ${risc("Pacient critic, de obicei", stadiu(2))}
    ${risc("Caz neclar, fără ecografie sau CT", o.faraInvestigatii)}
    ${risc("Caz neclar, cu investigații neconcludente", o.neconcludent)}
    ${risc("Operație mare făcută toată cu echipa parțială", o.echipaNepotrivita)}
    ${risc("Fără pleurostomă înainte, când era nevoie de ea", o.faraPleurostoma)}
    ${risc("Fără loc la ATI după operație, când era nevoie", o.faraLocATI)}
    ${risc("Fiecare unitate de sânge care lipsește", o.unitateSangeLipsa)}
  </tbody>
</table></div>
<p>Riscul de complicații este pentru pacienții care supraviețuiesc operației. Procentele sunt reguli ale jocului, nu cifre pentru un pacient real.</p>
<p>Scorul judecă riscul pe care l-ai acceptat, nu norocul. O decizie bună își păstrează punctele și dacă apare o complicație. În general, investigațiile în plus nu scad puncte, dar costă timp. Excepția este un CT fără contrast făcut acolo unde era nevoie de contrast.</p>

<h2>Regulile spitalului</h2>
${lista([
    r.paturi + " paturi pe secție, " + r.ati + " locuri la ATI, " + r.sange + " unități de sânge, " + r.sali + " săli de operație.",
    "Vin între " + r.pacientiPeGarda[0] + " și " + r.pacientiPeGarda[1] + " pacienți, și noaptea" + r.niveluri.filter((x) => x.pacientiPeGarda).map((x) => "; la " + x.nume + ", între " + x.pacientiPeGarda.join(" și ")).join("") + ". Un pacient netratat se poate agrava în orice minut.",
    "Garda scurtă ține " + r.gardaScurta.durataGarda / 60 + " ore, cu " + r.gardaScurta.pacientiPeGarda.join(" sau ") + " pacienți" + r.niveluri.filter((x) => r.gardaScurta.niveluri[x.id]).map((x) => { const g = r.gardaScurta.niveluri[x.id]; return "; la " + x.nume + ", " + g.pacientiPeGarda[1] + ", dintre care " + Math.round(g.capcane * g.pacientiPeGarda[1]) + " nu arată ca în carte"; }).join("") + ". Regulile și punctajul sunt aceleași, dar nu intră în clasament. Fiind puțini pacienți, o greșeală cântărește mai mult în scor.",
    "Ai o singură echipă chirurgicală. Întreagă, face orice operație. Echipa parțială începe singură doar operații mici.",
    "Dacă echipa e deja în sală, o poți împărți pentru încă o operație. O operație mare făcută cu jumătate din echipă durează mai mult și are riscuri mai mari.",
    "Există un ecograf, un CT și o sală de radiologie. Pacienții așteaptă la coadă în ordinea în care îi trimiți; orice alt ordin, în afară de analize și ECG, îi scoate de la coadă.",
    "CT-ul se poate face cu contrast sau fără. Cel fără contrast nu așteaptă nicio analiză și arată bine aerul, sângele adunat, pietrele, fracturile și intestinul umflat. Nu arată dacă un vas este astupat, dacă un organ este rupt sau dacă sângerează chiar acum.",  // aprobat de autor
    "Analizele de sânge, enzimele cardiace și sumarul de urină se cer separat. Recoltarea ține pacientul " + (r.durataRecoltare === 1 ? "un minut" : r.durataRecoltare + " minute") + ", o singură dată dacă le ceri în același minut.",
    "Un CT fără contrast, la un caz care cerea contrast, scade punctajul cazului cu " + la100(r.scor.ctFaraContrast) + ". Dacă după el faci și CT-ul cu contrast, scade doar cu " + la100(r.scor.ctFaraContrast * r.scor.ctContrastDupa) + ".",
    "La un pacient stabil, CT-ul cu contrast se face după ce vin ureea și creatinina, iar peste " + r.aparate.ct.creatininaMaxima + " mg/dL creatinină nu se face. Nu le aștepți la un pacient instabil sau dacă suspectezi ischemie mezenterică, anevrism rupt ori traumatism abdominal.",
    "Un CT neclar, repetat curând, arată același lucru. După " + r.aparate.ct.repetaNeclar / 60 + " ore, un CT nou poate lămuri cazul.",
    "La un pacient foarte instabil, CT-ul poate să nu se poată face. Ocupă totuși aparatul " + r.aparate.ct.durata + " minute și nu primești niciun rezultat.",
    "Analizele se pot recolta oricând. Prelungesc cu " + r.durataRecoltare + " minut ce se face cu pacientul și nu blochează nimic.",
    "ECG-ul se face la pat, oricând în afară de sală, și vine în " + r.ecg.durata + " minute. Nu ține loc de imagistică.",
    "Pleurostoma și sondele se montează în UPU, fără sală și fără echipă. O sondă care nu era necesară nu scade puncte, dar ocupă pacientul " + r.sonde.nazogastrica.durata + " minute la stomac și " + r.sonde.urinara.durata + " la vezică.",
    "Un pacient monitorizat rămâne în UPU, netratat. Jocul te cheamă înapoi la el după " + r.monitorizare / 60 + " ore sau mai devreme, la un rezultat nou ori dacă starea i se schimbă.",
    "Un ordin în curs se poate opri, dar timpul trecut rămâne pierdut. Sângele pentru echilibrare se ia din stoc abia după primele " + r.anulare.gratuit + " minute; dacă renunți mai târziu, este pierdut. La pleurostomă poți renunța în primele " + r.anulare.pleurostoma + " minute, cât drenul nu e montat; la o operație începută, deloc.",
    "Externarea se face doar din UPU și e definitivă. Unii pacienți chiar pot pleca acasă; la ceilalți, e cea mai scumpă greșeală.",
    "Un minut de joc înseamnă cam " + Math.round(60 / r.secundePerMinut) + " de minute de gardă, la viteza 1×.",
    "La fiecare " + r.schimbDeTura / 60 + " ore din garda întreagă, timpul se oprește la un bilanț scurt: câte cazuri ai încheiat, ce scor ai la ele și câți pacienți te așteaptă. E un loc bun de pauză.",
    "Garda se păstrează singură pe acest dispozitiv: dacă închizi jocul, o continui de unde ai rămas. La întoarcere vezi cine te așteaptă și ce rezultate nu ai citit încă, iar timpul stă până îl pornești."
  ])}
<p class="nota">Cazuri fictive. Valorile medicale sunt orientative, iar jocul nu este un ghid clinic.</p>`;
};

if (typeof module !== "undefined") module.exports = INSTRUCTIUNI;
