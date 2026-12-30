/*
  INTERFAȚA: desenează starea și trimite ordinele la motor.
  Nicio regulă de joc nu se decide aici.
*/
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const arata = (id) => ["ecran-start", "ecran-eroare", "ecran-joc", "ecran-final"].forEach((e) => { $(e).hidden = e !== id; });
  const curat = (text) => String(text).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");

  let stare = null;
  let ales = null;       // id-ul pacientului din fișă
  let pauza = false;
  let viteza = 1;
  let ceas = null;
  let vedere = "lista";      // pe telefon: lista, fisa, resurse, jurnal
  let grup = "investigatii";  // ordinele deschise în fișă; null = strânse

  // ---------------------------------------------------------------- Pornire

  function erori() {
    if (typeof CAZURI === "undefined") return ["Fișierul nu poate fi citit. De obicei lipsește o virgulă, o ghilimea sau o acoladă."];
    if (typeof REGULI === "undefined") return ["Fișierul js/reguli.js nu poate fi citit."];
    return Motor.verificaCazuri(CAZURI, REGULI);
  }

  const seedNou = () => String(10000 + Math.floor(Math.random() * 90000));

  function pregatesteStart() {
    const r = REGULI;
    $("start-reguli").innerHTML = [
      r.sali + " săli și o singură echipă. Întreagă, operează orice. Echipa parțială începe singură doar operații mici; dacă echipa e deja în sală, se poate împărți pentru orice altă operație. O operație mare făcută cu echipa parțială durează mai mult și are riscuri mai mari, până se eliberează restul echipei.",
      "Înainte de operație stabilești un diagnostic prezumtiv. Poate fi și generic, de exemplu „abdomen acut”; la un pacient instabil nu pierzi puncte pentru asta. Îl poți schimba oricând până la operație.",
      "Nu orice caz ține de chirurgia generală. Pentru celelalte ceri consult: specialitatea potrivită preia pacientul, cea nepotrivită te costă timp. Un consult nenecesar nu scade punctajul; de la al doilea, scade tot mai mult.",
      "Investigațiile îți dau rezultate, nu diagnosticul. Pot fi și neconcludente. Tu decizi ce înseamnă.",
      "Există un singur ecograf, un singur CT și o singură sală de radiologie. Pacienții intră în ordinea în care îi trimiți; orice alt ordin, în afară de analize, îi scoate de la coadă.",
      "La un pacient stabil, CT-ul se poate face abia după ce vin ureea și creatinina. Peste " + r.aparate.ct.creatininaMaxima + " mg/dL creatinină nu se face. La unul instabil sau cu diagnosticul prezumtiv de ischemie mezenterică, de anevrism rupt sau de traumatism abdominal, nu trebuie să le aștepți.",
      "Analizele de sânge se pot recolta oricând, și în timpul altei investigații, pe care o lungesc cu " + r.durataRecoltare + " minut. Nimic nu este blocat până vin.",
      "Pleurostoma se face în UPU, oricând, fără sală și fără echipă. Montată degeaba, scade punctajul.",
      r.paturi + " paturi, " + r.ati + " locuri la ATI, " + r.sange + " unități de sânge.",
      "Vin între " + r.pacientiPeGarda[0] + " și " + r.pacientiPeGarda[1] + " pacienți, și noaptea, alții de la o gardă la alta. Un pacient netratat se poate agrava în orice minut.",
      "Un minut de joc înseamnă cam " + Math.round(60 / r.secundePerMinut) + " de minute de gardă. Poți pune pauză și da ordine în pauză.",
      "Garda se păstrează singură: dacă închizi jocul, o continui de unde ai rămas. În fișă, apasă pe Investigații, Tratament, Consult, Operație sau Internare ca să vezi ordinele; apasă din nou ca să le strângi."
    ].map((t) => "<li>" + curat(t) + "</li>").join("");
    deseneazaStartul();
  }

  // ---------------------------------------------------------------- Păstrarea partidei, în browser

  const PARTIDA = "garda.partida", GARZI = "garda.garzi", GARZI_PASTRATE = 20;

  // Browserul poate refuza păstrarea (mod privat, spațiu plin); jocul merge și fără ea.
  function citeste(cheie) {
    try { return JSON.parse(localStorage.getItem(cheie)); } catch (e) { return null; }
  }
  function pastreaza(cheie, valoare) {
    try {
      if (valoare === null) localStorage.removeItem(cheie);
      else localStorage.setItem(cheie, JSON.stringify(valoare));
      return true;
    } catch (e) { return false; }
  }
  function salveazaPartida() {
    if (stare && !stare.incheiata && !$("ecran-joc").hidden) pastreaza(PARTIDA, Motor.salveaza(stare));
  }
  const reia = (salvare) => {
    try { return Motor.reia(salvare, CAZURI, REGULI); } catch (e) { return null; }
  };

  // Debriefingul se poate revedea cât timp cazurile și regulile nu s-au schimbat.
  function pastreazaGarda(d) {
    const garzi = citeste(GARZI) || [];
    garzi.unshift({ data: new Date().toLocaleDateString("ro-RO"), scor: d.scor, pacienti: d.pacienti.length,
      decese: d.pacienti.filter((p) => p.fel === "decedat").length, salvare: Motor.salveaza(stare) });
    pastreaza(GARZI, garzi.slice(0, GARZI_PASTRATE));
    pastreaza(PARTIDA, null);
  }

  function deseneazaStartul() {
    $("seed").value = seedNou();
    const salvata = citeste(PARTIDA);
    $("partida-salvata").hidden = !salvata;
    if (salvata) {
      const refacuta = reia(salvata);
      $("partida-salvata").innerHTML = refacuta
        ? "<p><strong>Ai o gardă începută, la ora " + Motor.ora(refacuta, refacuta.minut) + ".</strong> Seed " + curat(salvata.seed) + ". Dacă începi alta, aceasta se pierde.</p>" +
          '<button type="button" class="principal" id="continua">Continuă garda</button>'
        : "<p><strong>Garda începută nu mai poate fi continuată.</strong> Cazurile sau regulile s-au schimbat de atunci. O poți relua de la început, cu seed " + curat(salvata.seed) + ".</p>";
      if (refacuta) $("continua").onclick = () => incepe(reia(citeste(PARTIDA)) || refacuta, true);
    }
    const garzi = citeste(GARZI) || [];
    $("garzi-jucate").hidden = !garzi.length;
    $("garzi-jucate").innerHTML = "<h2>Gărzile tale</h2><ul>" + garzi.map((g, i) =>
      '<li><button type="button" data-garda="' + i + '"><b>' + g.scor + " din 100</b><span>" + curat(g.data) + ", seed " + curat(g.salvare.seed) + ". " +
      g.pacienti + " pacienți, " + (g.decese === 1 ? "un deces" : g.decese + " decese") + "</span></button></li>").join("") + '</ul><p class="nota" id="garda-veche" hidden></p>';
  }

  function laStart() {
    clearInterval(ceas);
    salveazaPartida();
    stare = null;
    lasaEcranulTreaz(false);
    arata("ecran-start");
    window.scrollTo(0, 0);
    deseneazaStartul();
  }

  // Ecranul telefonului nu se stinge cât merge garda. Nu orice browser permite asta.
  let treaz = null;
  function lasaEcranulTreaz(da) {
    if (treaz) { treaz.then((x) => x && x.release()).catch(() => {}); treaz = null; }
    if (da && navigator.wakeLock && !document.hidden) treaz = navigator.wakeLock.request("screen").catch(() => null);
  }

  function porneste(seed) {
    incepe(Motor.creeaza(seed, CAZURI, REGULI), false);
  }

  function incepe(noua, inPauza) {
    stare = noua;
    ales = null;
    vedere = "lista";
    grup = "investigatii";
    $("seed-curent").textContent = stare.seed;
    arata("ecran-joc");
    window.scrollTo(0, 0);
    puneViteza(1);
    if (inPauza) puneP(true);
    salveazaPartida();
  }

  // Alegerea unei viteze pornește și timpul, dacă era pe pauză.
  function puneViteza(valoare) {
    viteza = valoare;
    clearInterval(ceas);
    ceas = setInterval(bate, REGULI.secundePerMinut * 1000 / viteza);
    puneP(false);
  }

  function deseneazaVitezele() {
    pune($("viteze"), REGULI.viteze.map((v) =>
      '<button type="button" data-viteza="' + v + '" data-cheie="v:' + v + '" aria-pressed="' + (v === viteza) + '">' + v + "×</button>").join(""));
  }

  function bate() {
    if (pauza || !stare || stare.incheiata) return;
    // Analizele sosite încetinesc timpul doar dacă pacientul așteaptă o decizie.
    const evenimente = () => stare.jurnal.filter((e) => e.fel !== "analize").length + stare.pacienti.filter((p) => p.atentie).length;
    const inainte = evenimente();
    Motor.avanseaza(stare);
    if (stare.incheiata) {
      clearInterval(ceas);
      lasaEcranulTreaz(false);
      pastreazaGarda(Motor.debriefing(stare));
      deseneazaFinal();
      return;
    }
    if (stare.minut % 10 === 0) salveazaPartida();
    if (viteza > 1 && evenimente() > inainte) {
      puneViteza(1);   // s-a întâmplat ceva: revine la viteza normală
    } else {
      deseneaza();
    }
  }

  function puneP(valoare) {
    pauza = valoare;
    lasaEcranulTreaz(!pauza);
    $("ecran-joc").classList.toggle("in-pauza", pauza);
    $("pauza").textContent = pauza ? "Continuă" : "Pauză";
    $("bara-nota").textContent = pauza ? "Timpul stă. Poți citi și da ordine."
      : "Taste: P pauză, " + REGULI.viteze.map((v, i) => (i + 1) + " pentru " + v + "×").join(", ") + ". La un eveniment, timpul revine la 1×.";
    deseneaza();
  }

  // ---------------------------------------------------------------- Desenare

  // Înlocuiește conținutul doar dacă s-a schimbat, ca să nu piardă clicul sau focusul.
  function pune(element, html) {
    if (element._html === html) return;
    const activ = document.activeElement;
    const cheie = element.contains(activ) ? activ.dataset.cheie : null;
    element.innerHTML = html;
    element._html = html;
    if (cheie) {
      const nou = Array.from(element.querySelectorAll("[data-cheie]")).find((e) => e.dataset.cheie === cheie);
      if (nou && !nou.disabled) nou.focus({ preventScroll: true });
    }
  }

  const sositi = () => stare.pacienti.filter((p) => p.loc !== "nesosit");
  const ora = (minut) => Motor.ora(stare, minut);
  const eticheta = (p) => '<span class="stadiu s' + p.stadiu + '">' + Motor.STADII[p.stadiu] + "</span>";

  const peMic = (text) => text.charAt(0).toLowerCase() + text.slice(1);

  function ceFace(p) {
    if (p.loc === "decedat") return "Deces la " + ora(p.final.minut);
    if (p.loc === "preluat") return "Preluat de " + peMic(REGULI.consulturi[p.consulturi[p.consulturi.length - 1].specialitate]);
    if (p.activitate && p.activitate.faza) {
      const nume = REGULI.aparate[p.activitate.aparat].nume;
      if (p.activitate.faza === "aparat") return "La " + nume + " până la " + ora(p.activitate.pana);
      return "La coadă la " + nume + ", locul " + (Motor.coada(stare, p.activitate.aparat).indexOf(p) + 1);
    }
    if (p.activitate) {
      const pana = " până la " + ora(p.activitate.estimat || p.activitate.pana);
      return {
        stabilizeaza: "Stabilizare" + pana,
        consult: "Consult de " + peMic(REGULI.consulturi[p.activitate.specialitate] || " ") + pana,
        dreneaza: "Pleurostomă" + pana,
        opereaza: "În sală" + pana,
        interneaza: "Spre " + (p.activitate.loc === "ati" ? "ATI" : "secție") + pana
      }[p.activitate.tip];
    }
    const loc = { upu: "UPU", pat: "Secție", ati: "ATI" }[p.loc];
    if (p.operat) return loc + ", după operație";
    if (p.atentie) return loc + ": așteaptă decizia ta";
    if (p.reevaluare !== null) return loc + ", reevaluare la " + ora(p.reevaluare);
    return loc + ", fără operație";
  }

  function deseneazaLista() {
    const rang = (p) => (p.atentie ? 0 : p.final ? 2 : 1);
    const lista = sositi().sort((a, b) => rang(a) - rang(b) || b.stadiu - a.stadiu || a.sosire - b.sosire);
    pune($("lista-pacienti"), lista.length ? lista.map((p) =>
      '<button type="button" class="pacient' + (p.atentie ? " atentie" : "") + (p.final ? " plecat" : "") +
      '" data-pacient="' + curat(p.id) + '" data-cheie="p:' + curat(p.id) + '" aria-pressed="' + (p.id === ales) + '">' +
      '<span class="pacient-sus"><span class="pacient-nume">' + curat(p.nume) + ", " + p.varsta + "</span>" +
      (p.operat ? "" : eticheta(p)) + "</span>" +
      '<span class="pacient-stare">' + curat(ceFace(p)) + "</span></button>").join("")
      : '<p class="gol">UPU este liber. Primul pacient sosește în curând.</p>');
  }

  function buton(p, ordin, titlu, detaliu, scurt) {
    const motiv = Motor.motivRefuz(stare, Object.assign({ pacient: p.id }, ordin));
    const date = curat(JSON.stringify(ordin));
    return '<button type="button" class="ordin' + (scurt ? " scurt" : "") + '" data-ordin="' + date + '" data-cheie="o:' + date + '"' +
      (motiv ? " disabled" : "") + "><b>" + curat(titlu) + "</b>" +
      (motiv || detaliu ? "<small>" + curat(motiv ? desparte(motiv)[0] : detaliu) + "</small>" : "") + "</button>";
  }

  // Pe buton încape doar prima propoziție a unui refuz; restul se scrie sub rând.
  const desparte = (motiv) => {
    const i = motiv.indexOf(". ");
    return i < 0 ? [motiv, ""] : [motiv.slice(0, i + 1), motiv.slice(i + 2)];
  };
  const restulRefuzului = (p, ordin) => {
    const rest = desparte(Motor.motivRefuz(stare, Object.assign({ pacient: p.id }, ordin)) || "")[1];
    return rest ? '<p class="ordin-nota">' + curat(rest) + "</p>" : "";
  };

  function deseneazaVederile() {
    const asteapta = stare.pacienti.filter((p) => p.atentie).length;
    $("ecran-joc").dataset.vedere = vedere;
    pune($("vederi"), [["lista", "Pacienți"], ["fisa", "Fișa"], ["resurse", "Resurse"], ["jurnal", "Jurnal"]].map(([id, nume]) =>
      '<button type="button" data-vedere="' + id + '" data-cheie="w:' + id + '" aria-pressed="' + (id === vedere) + '">' + nume +
      (id === "lista" && asteapta ? ' <b aria-label="' + asteapta + ' așteaptă o decizie">' + asteapta + "</b>" : "") + "</button>").join(""));
    // Pe telefon jurnalul e ascuns, deci ultimul eveniment stă sub ceas.
    const e = stare.jurnal[stare.jurnal.length - 1];
    $("ultimul").hidden = !e;
    if (e) {
      $("ultimul").dataset.pacient = e.pacient || "";
      $("ultimul").dataset.fel = e.fel;
      pune($("ultimul"), "<time>" + ora(e.minut) + "</time> " + curat(e.text));
    }
  }

  function puneVedere(noua) {
    vedere = noua;
    deseneaza();
    window.scrollTo(0, 0);
  }

  // Pe telefon, fișa altui pacient se deschide cu ordinele strânse, ca să poată fi citită.
  function deschideFisa(id) {
    if (id !== ales || vedere !== "fisa") grup = matchMedia("(max-width: 720px)").matches ? null : grup || "investigatii";
    ales = id;
    puneVedere("fisa");
  }

  const butonAnalize = (p) => buton(p, { tip: "analize" }, p.analize.length ? "Repetă analizele" : "Analize de sânge",
    "Oricând, " + stare.reguli.durataRecoltare + " min");

  function ordine(p) {
    const r = stare.reguli;
    const c = p.caz;
    const repetare = p.rezultate.length > 0;
    const rand = (titlu, butoane) =>
      '<div class="ordine-grup"><h3>' + titlu + '</h3><div class="ordine-butoane">' + butoane.join("") + "</div></div>";
    const locuri = [["pat", "Pe secție"], ["ati", "La ATI"]];

    const file = [["investigatii", "Investigații",
      rand("Investighează", [
        ...["eco", "ct"].map((a) => buton(p, { tip: "investigheaza", aparat: a },
          (p.rezultate.some((x) => x.tip === a) ? "Repetă: " : "") + r.aparate[a].investigatie, r.aparate[a].durata + " min + coada")),
        butonAnalize(p), restulRefuzului(p, { tip: "investigheaza", aparat: "ct" })
      ]) +
      rand("Radiografii", [["torace"], ["abdomen"], ["membre"], ["torace", "abdomen"], ["torace", "abdomen", "membre"]].map((x) =>
        buton(p, { tip: "radiografiaza", regiuni: x }, x.length === 3 ? "Toate" : x.map((y, i) => i ? y : y.charAt(0).toUpperCase() + y.slice(1)).join(" + "),
          (r.aparate.rx.transport + x.reduce((t, y) => t + r.aparate.rx.regiuni[y], 0)) + " min", true)))], ["tratament", "Tratament",
      rand("Stabilizează", [
        buton(p, { tip: "stabilizeaza" }, "Echilibrare", r.durataStabilizare + " min, sânge la nevoie. Efect " + r.efectStabilizare + " min"),
        buton(p, { tip: "dreneaza" }, "Pleurostomă", r.durataPleurostoma + " min, fără sală și fără echipă")
      ])], ["consult", "Consult",
      rand("Cere consult", Object.keys(r.consulturi).filter((x) => p.sex === "F" || !r.consulturiDoarLaFemei.includes(x)).map((x) =>
        buton(p, { tip: "consult", specialitate: x }, r.consulturi[x], r.durataConsult + " min", true)))], ["operatie", "Operație",
      rand("Operează", [
        buton(p, { tip: "opereaza", echipa: "completa" }, "Echipa completă", repetare || p.stadiu > 0 ? "Orice operație, dacă echipa e liberă" : "Fără imagistică: risc mai mare, dacă nu e evident clinic"),
        buton(p, { tip: "opereaza", echipa: "partiala" }, "Echipa parțială",
          p.prezumtiv && p.prezumtiv.id === "abdomen-acut" ? "Pe riscul tău: dacă operația se dovedește mare, pierzi timp" : detaliuPartiala(p))
      ])], ["internare", "Internare",
      rand("Internează", locuri.map(([loc, titlu]) => buton(p, { tip: "interneaza", loc: loc }, titlu, "Tratament fără operație, " + r.durataInternare + " min"))) +
      rand("Amână", r.amanari.map((m) => buton(p, { tip: "amana", minute: m }, m + " min", "", true)))]];

    // Diagnosticul și filele stau mereu la vedere, în josul fișei; filele se pot strânge.
    return '<div class="ordine fixe">' + rand("Diagnostic prezumtiv", [alegeDiagnosticul(p)]) +
      '<div class="file">' + file.map(([id, nume]) => '<button type="button" data-grup="' + id + '" data-cheie="g:' + id + '" aria-expanded="' + (id === grup) + '">' + nume + "</button>").join("") + "</div>" +
      file.map(([id, , continut]) => '<div class="fila"' + (id === grup ? "" : " hidden") + ">" + continut + "</div>").join("") + "</div>";
  }

  // Ce înseamnă să începi cu echipa parțială acum. Spune doar ce se vede: diagnosticul prezumtiv și operația în curs.
  function detaliuPartiala(p) {
    const [alta] = Motor.operatiiInCurs(stare);
    if (!alta) return "Doar operații mici";
    const incetineste = alta.operatie.mod === "completa" ? "Se împarte: " + alta.nume + " rămâne cu jumătate din echipă" : "Cu jumătatea liberă a echipei";
    const dg = Motor.diagnosticul(stare, p);
    return incetineste + (dg && dg.echipa === "completa" ? ". Durează mai mult, cu risc mai mare" : "");
  }

  function alegeDiagnosticul(p) {
    const ales = p.prezumtiv ? p.prezumtiv.id : "";
    return '<select class="diagnostic" data-diagnostic data-cheie="diagnostic" aria-label="Diagnostic prezumtiv">' +
      (ales ? "" : '<option value="" selected disabled>Alege diagnosticul, înainte de operație</option>') +
      stare.reguli.diagnostice.map((g) => '<optgroup label="' + curat(g.grup) + '">' + g.lista.map((x) =>
        '<option value="' + curat(x.id) + '"' + (x.id === ales ? " selected" : "") + ">" + curat(x.nume) + "</option>").join("") + "</optgroup>").join("") +
      "</select>";
  }

  const numeRezultat = (x) => x.tip === "rx" ? "Radiografii" : stare.reguli.aparate[x.tip].investigatie;

  // O rubrică pentru fiecare panou: ultimele valori sosite și, dacă e cazul, ora la care vin cele noi.
  function analize(p) {
    if (!p.analize.length) return "";
    return '<div class="analize">' + stare.reguli.panouri.map((panou) => {
      const toate = p.analize.filter((a) => a.panou === panou.nume);
      const sosite = toate.filter((a) => a.sosite).pop();
      const asteptate = !p.final && toate.find((a) => !a.sosite);
      return '<section class="rezultat' + (panou.analize.length > 4 ? " lat" : "") + '"><h3>' + curat(panou.nume) + (sosite ? ", " + ora(sosite.gata) : "") + "</h3>" +
        (sosite ? "<dl>" + sosite.valori.map((v) => "<div><dt>" + curat(v.nume) + "</dt><dd>" + curat(v.valoare) + "</dd></div>").join("") + "</dl>" : "") +
        (asteptate ? '<p class="gol">' + (sosite ? "Cele noi vin" : "Vine") + " la " + ora(asteptate.gata) + "</p>" : "") + "</section>";
    }).join("") + "</div>";
  }

  function deseneazaFisa() {
    const p = ales && Motor.gaseste(stare, ales);
    if (!p) {
      pune($("fisa"), '<p class="gol">' + (sositi().length ? "Alege un pacient din listă." : "Aici apare fișa pacientului, după sosire.") + "</p>");
      return;
    }
    const c = p.caz;
    const acum = Motor.tablou(stare, p);
    const semne = { TA: acum.semne.TA + " mmHg", AV: acum.semne.AV + "/min", "Temp.": String(acum.semne.temp).replace(".", ",") + " °C", SpO2: acum.semne.SpO2 + "%" };
    let html = '<div class="fisa-cap"><h2>' + curat(p.nume) + ", " + (p.sex === "F" ? "femeie" : "bărbat") + ", " + p.varsta + " ani</h2>" + (p.operat ? "" : eticheta(p)) + "</div>" +
      '<p class="fisa-sub">Sosire la ' + ora(p.sosire) + ". " + curat(ceFace(p)) + ".</p>" +
      '<p class="fisa-text">' + curat(p.motiv) + (p.triaj ? " " + curat(p.triaj) : "") + "</p>";
    if (!p.operat && p.stadiu < 3) {
      html += '<dl class="semne s' + p.stadiu + '">' + Object.keys(semne).map((k) => "<div><dt>" + k + "</dt><dd>" + curat(semne[k]) + "</dd></div>").join("") + "</dl>" +
        '<p class="fisa-text">' + curat(acum.examen) + "</p>";
    }
    if (p.dren !== null) {
      html += '<div class="rezultat"><h3>Pleurostomă, ' + ora(p.dren) + "</h3><p>" +
        curat(p.evacuat || "Nu se evacuează aer sau sânge în cantitate semnificativă.") + "</p></div>";
    }
    html += p.consulturi.slice().reverse().map((x) => '<div class="rezultat"><h3>Consult de ' + curat(peMic(REGULI.consulturi[x.specialitate])) + ", " + ora(x.minut) + "</h3><p>" +
      (x.preluat ? "Pacient preluat. Diagnostic: " + curat(peMic(c.diagnostic)) + "." : curat(x.raspuns || "Nu este un caz pentru această specialitate. Pacientul rămâne în grija ta.")) + "</p></div>").join("");
    html += p.rezultate.slice().reverse().map((x) => '<div class="rezultat"><h3>' + numeRezultat(x) + ", " + ora(x.minut) + "</h3>" +
      "<p>" + curat(x.imagine) + "</p></div>").join("");
    html += analize(p);
    if (p.diagnosticat) {
      html += '<div class="rezultat"><h3>Diagnostic la operație: ' + curat(c.diagnostic) + "</h3><p>" + curat(p.operatie.op.nume) + ".</p></div>";
    }
    if (p.prezumtiv && !p.operat && !p.final) {
      const agravat = p.agravari.some((a) => a.minut >= p.prezumtiv.minut);
      html += '<p class="fisa-text">Diagnostic prezumtiv: <strong>' + curat(Motor.diagnosticul(stare, p).nume) + "</strong>, " + ora(p.prezumtiv.minut) + "." +
        (agravat && !p.activitate ? " De atunci s-a agravat: poți schimba diagnosticul, repeta investigațiile sau opera." : "") + "</p>";
    }
    if (p.stabilizatPana >= stare.minut && !p.final) {
      html += '<p class="fisa-text">Efectul stabilizării ține până la ' + ora(p.stabilizatPana) + ".</p>";
    }
    if (p.operat) html += '<p class="stare-acum">' + (p.complicatii ? "Operație încheiată, cu complicații." : "Operație încheiată, fără complicații.") + "</p>";
    else if (p.activitate && p.activitate.faza === "coada") {
      html += '<p class="stare-acum">' + curat(ceFace(p)) + ". Orice alt ordin, în afară de analize, îl scoate de la coadă.</p>" + ordine(p);
    } else if (p.final || p.activitate) {
      html += '<p class="stare-acum">' + curat(ceFace(p)) + ".</p>";
      if (!p.final && p.loc !== "sala") html += '<div class="ordine"><div class="ordine-grup"><h3>Între timp</h3><div class="ordine-butoane">' + butonAnalize(p) + "</div></div></div>";
    }
    else html += ordine(p);
    pune($("fisa"), html);
  }

  function deseneazaResurse() {
    const r = stare.reguli;
    const res = Motor.resurse(stare);
    const rand = (nume, text, clasa) => '<div class="resursa"><dt>' + nume + '</dt><dd class="' + (clasa || "") + '">' + curat(text) + "</dd></div>";
    const pana = (nume, x, verb) => x.liberaLa <= stare.minut ? rand(nume, "liberă") : rand(nume, verb + " " + ora(x.liberaLa), "ocupat");
    const inSala = Motor.operatiiInCurs(stare);
    const sfarsit = (p) => ora(p.activitate.estimat || p.activitate.pana);
    const numar = (nume, liber, total) => rand(nume, liber + " din " + total, liber ? "" : "epuizat");
    pune($("resurse"), "<dl>" +
      rand("Echipa", {
        0: () => "liberă",
        1: () => (inSala[0].operatie.mod === "completa" ? "în sală până la " : "jumătate în sală până la ") + sfarsit(inSala[0]),
        2: () => "împărțită, până la " + inSala.map(sfarsit).sort().join(" și ")
      }[inSala.length](), inSala.length ? "ocupat" : "") +
      stare.sali.map((s, i) => pana("Sala " + (i + 1), s, "ocupată până la")).join("") +
      Object.keys(r.aparate).map((a) => {
        const nume = { eco: "Ecograf", ct: "CT", rx: "Radiologie" }[a];
        const libere = stare.aparate[a].some((x) => x <= stare.minut);
        const asteapta = Motor.coada(stare, a).length;
        return rand(nume, (libere ? (a === "rx" ? "liberă" : "liber") : "până la " + ora(Math.min(...stare.aparate[a]))) +
          (asteapta ? ", " + asteapta + " la coadă" : ""), libere ? "" : "ocupat");
      }).join("") +
      numar("Paturi libere", res.paturiLibere, r.paturi) +
      numar("Locuri ATI libere", res.atiLibere, r.ati) +
      numar("Sânge (unități)", res.sange, r.sange) + "</dl>");
  }

  function deseneazaCronologia() {
    const total = stare.reguli.durataGarda;
    const loc = (m) => (100 * Math.min(m, total) / total).toFixed(2) + "%";
    const trecut = '<div class="cr-trecut" style="width:' + loc(stare.minut) + '"></div>';
    const rand = (nume, continut, clasa) => '<div class="cr-rand ' + (clasa || "") + '"><span>' + nume + '</span><div class="cr-pista">' + continut + "</div></div>";
    let ore = "";
    for (let m = 0; m <= total; m += 60) ore += '<span style="left:' + loc(m) + '">' + ora(m).slice(0, 2) + "</span>";
    const latime = (a, b) => 'style="left:' + loc(a) + ";width:" + (100 * (Math.min(b, total) - Math.min(a, total)) / total).toFixed(2) + '%"';
    const numeP = (id) => curat(Motor.gaseste(stare, id).nume);

    pune($("cronologie"),
      rand("", ore, "cr-ore") +
      rand("Sosiri", trecut + sositi().map((p) => '<i class="cr-sosire" style="left:' + loc(p.sosire) + '" title="' + numeP(p.id) + ", " + ora(p.sosire) + '"></i>').join("")) +
      stare.sali.map((s, i) => rand("Sala " + (i + 1), trecut + stare.program.filter((o) => o.sala === i).map((o) =>
        '<div class="cr-gata" ' + latime(o.pana, o.gata) + "></div>" +
        '<div class="cr-bloc ' + o.echipa + '" ' + latime(o.start, o.pana) + ' title="' + numeP(o.pacient) + ", " + ora(o.start) + "–" + ora(o.pana) + '">' + numeP(o.pacient) + "</div>"
      ).join(""))).join("") +
      '<p class="cr-legenda">Plin: echipa completă. Contur: echipa parțială. Hașurat: pregătirea sălii.</p>');
  }

  function deseneazaJurnal() {
    pune($("jurnal"), stare.jurnal.slice().reverse().map((e) =>
      '<li class="' + e.fel + '"><time>' + ora(e.minut) + "</time><span>" + curat(e.text) + "</span></li>").join("") ||
      '<li><span></span><span class="gol">Nimic încă.</span></li>');
  }

  function deseneaza() {
    if (!stare) return;
    if (!ales && sositi().length) ales = sositi()[0].id;
    $("ceas").textContent = ora(stare.minut);
    deseneazaVitezele();
    deseneazaVederile();
    deseneazaCronologia();
    deseneazaLista();
    deseneazaFisa();
    deseneazaResurse();
    deseneazaJurnal();
  }

  // ---------------------------------------------------------------- Final

  function deseneazaFinal() {
    const d = Motor.debriefing(stare);
    const decese = d.pacienti.filter((p) => p.fel === "decedat").length;
    const operati = d.pacienti.filter((p) => p.fel.startsWith("operat")).length;
    const preluati = d.pacienti.filter((p) => p.fel === "preluat").length;
    const verdict = { buna: "Decizie bună", riscanta: "Decizie riscantă", neutra: "De știut" };

    $("ecran-final").innerHTML =
      '<div class="final-cap"><div class="final-scor">' + d.scor + "<small> din 100</small></div><div>" +
      "<h1>Garda s-a încheiat la " + d.ora + "</h1>" +
      "<p>" + d.pacienti.length + " pacienți: " + operati + (operati === 1 ? " operat, " : " operați, ") + preluati + (preluati === 1 ? " preluat" : " preluați") + " de alte specialități, " + decese + (decese === 1 ? " deces" : " decese") + ". Seed " + curat(d.seed) + ".</p>" +
      "<p>Scorul judecă deciziile: la operație contează riscul asumat, nu norocul. După rezultatele reale ar fi fost " + d.scorRezultate + ".</p></div></div>" +

      "<h2>Deciziile care au contat</h2>" +
      '<p class="explicatie">Verdictul judecă riscul pe care l-ai acceptat, nu rezultatul. O decizie riscantă poate ieși bine, iar una bună poate ieși prost.</p>' +
      d.decizii.slice(0, 10).map((x) => '<article class="decizie"><span class="verdict ' + x.verdict + '">' + verdict[x.verdict] + "</span><div>" +
        "<h3>" + curat(x.nume + ": " + x.titlu.charAt(0).toLowerCase() + x.titlu.slice(1)) + "</h3><p>" + curat(x.text) + "</p>" +
        (x.noroc ? '<p class="noroc">Rezultat: ' + curat(x.noroc.charAt(0).toLowerCase() + x.noroc.slice(1)) + "</p>" : "") + "</div></article>").join("") +

      "<h2>Pacienții</h2>" +
      '<div class="tabel" tabindex="0" role="region" aria-label="Rezultatele pacienților"><table><thead><tr><th scope="col">Pacient</th><th scope="col">Rezultat</th><th scope="col">Evoluție</th><th scope="col">Puncte</th></tr></thead><tbody>' +
      d.pacienti.map((p) => "<tr><td><strong>" + curat(p.nume) + "</strong><small>" + curat(p.diagnostic) + ", " + p.varsta + " ani, sosire " + p.sosire + "</small>" +
        "<small>Prezumtiv: " + (p.prezumtive.length ? p.prezumtive.map((x) => curat(x.nume) + " (" + x.ora + ")").join(", apoi ") +
          { corect: ", corect", incomplet: ", incomplet", gresit: ", greșit" }[p.nivelDiagnostic] : "nestabilit") + "</small>" +
        p.consulturi.map((x) => "<small>Consult " + peMic(x.nume) + " " + x.ora + ": " + (x.preluat ? "preluat" : "nu preia") + "</small>").join("") +
        p.rezultate.map((x) => "<small>" + numeRezultat(x) + " " + Motor.ora(stare, x.minut) + ": " + curat(x.imagine) + (x.concludent ? "" : " (neconcludent)") + "</small>").join("") + "</td>" +
        "<td>" + curat(p.rezultat) +
          (p.risc ? "<small>Risc asumat: deces " + p.risc.deces + ", complicații " + p.risc.complicatii + ". Minimul cazului: " + p.risc.decesMinim + ", " + p.risc.complicatiiMinim + ".</small>" : "") + "<small>" + curat(p.lectie) + "</small></td>" +
        "<td>" + (p.agravari.map((a) => a.ora + " " + a.stadiu.toLowerCase() + " (șansă " + Math.round(a.sansa * 100) + "%)").join("<br>") || "Fără agravare") + "</td>" +
        '<td class="cifra">' + String(Math.round(p.puncte * p.gravitate * 100) / 100).replace(".", ",") + " din " + p.gravitate + "</td></tr>").join("") +
      "</tbody></table></div>" +
      '<div class="final-butoane"><button type="button" class="principal" id="garda-noua">Gardă nouă</button>' +
      '<button type="button" class="secundar" id="aceeasi-garda">Reia aceeași gardă</button>' +
      '<button type="button" class="secundar" id="raport">' + (poateTrimite() ? "Trimite raportul" : "Descarcă raportul") + "</button>" +
      '<button type="button" class="secundar" id="la-start">Înapoi la început</button></div>';

    $("garda-noua").onclick = () => porneste(seedNou());
    $("aceeasi-garda").onclick = () => porneste(d.seed);
    $("raport").onclick = () => daRaportul(d);
    $("la-start").onclick = laStart;
    arata("ecran-final");
    window.scrollTo(0, 0);
  }

  // Pe telefon, raportul se trimite ca fișier; altfel, se descarcă.
  const fisierRaport = (nume, text) => new File([text], nume, { type: "text/plain" });
  const poateTrimite = () => {
    try { return matchMedia("(pointer: coarse)").matches && navigator.canShare({ files: [fisierRaport("garda.txt", "x")] }); } catch (e) { return false; }
  };
  function daRaportul(d) {
    const nume = "garda-" + d.seed.replace(/[^\p{L}\p{N}]+/gu, "-") + "-scor-" + d.scor + ".txt";
    const text = Motor.raport(stare);
    if (poateTrimite()) {
      navigator.share({ files: [fisierRaport(nume, text)], title: "Garda, scor " + d.scor }).catch(() => {});
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/plain;charset=utf-8" }));
    a.download = nume;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  // ---------------------------------------------------------------- Evenimente

  const probleme = erori();
  if (probleme.length) {
    $("lista-erori").innerHTML = probleme.map((e) => "<li>" + curat(e) + "</li>").join("");
    arata("ecran-eroare");
    return;
  }
  pregatesteStart();

  $("formular-start").addEventListener("submit", (e) => {
    e.preventDefault();
    porneste($("seed").value.trim() || seedNou());
  });
  $("pauza").addEventListener("click", () => puneP(!pauza));
  document.addEventListener("keydown", (e) => {
    if ($("ecran-joc").hidden || e.repeat || e.target.tagName === "SELECT" || e.ctrlKey || e.altKey || e.metaKey) return;
    if (e.key.toLowerCase() === "p") puneP(!pauza);
    const v = REGULI.viteze[Number(e.key) - 1];
    if (v) puneViteza(v);
  });
  $("viteze").addEventListener("click", (e) => {
    const b = e.target.closest("[data-viteza]");
    if (b) puneViteza(Number(b.dataset.viteza));
  });
  $("lista-pacienti").addEventListener("click", (e) => {
    const b = e.target.closest("[data-pacient]");
    if (!b) return;
    deschideFisa(b.dataset.pacient);
  });
  $("fisa").addEventListener("change", (e) => {
    if (!e.target.matches("[data-diagnostic]")) return;
    Motor.executa(stare, { tip: "diagnostic", pacient: ales, diagnostic: e.target.value });
    salveazaPartida();
    deseneaza();
  });
  $("fisa").addEventListener("click", (e) => {
    const fila = e.target.closest("[data-grup]");
    if (fila) {
      grup = grup === fila.dataset.grup ? null : fila.dataset.grup;
      deseneaza();
      return;
    }
    const b = e.target.closest("[data-ordin]");
    if (!b) return;
    Motor.executa(stare, Object.assign({ pacient: ales }, JSON.parse(b.dataset.ordin)));
    salveazaPartida();
    deseneaza();
  });
  $("vederi").addEventListener("click", (e) => {
    const b = e.target.closest("[data-vedere]");
    if (b) puneVedere(b.dataset.vedere);
  });
  $("ultimul").addEventListener("click", () => {
    const id = $("ultimul").dataset.pacient;
    if (id) deschideFisa(id);
    else puneVedere("jurnal");
  });
  $("iesire").addEventListener("click", laStart);
  $("garzi-jucate").addEventListener("click", (e) => {
    const b = e.target.closest("[data-garda]");
    if (!b) return;
    const garda = (citeste(GARZI) || [])[Number(b.dataset.garda)];
    const refacuta = garda && reia(garda.salvare);
    if (refacuta) {
      stare = refacuta;
      deseneazaFinal();
    } else {
      $("garda-veche").hidden = false;
      $("garda-veche").textContent = "Debriefingul acestei gărzi nu mai poate fi refăcut: cazurile sau regulile s-au schimbat de atunci.";
    }
  });
  // Dacă jocul nu mai e pe ecran, garda intră în pauză și se păstrează.
  document.addEventListener("visibilitychange", () => {
    if (document.hidden && stare && !stare.incheiata && !$("ecran-joc").hidden) {
      if (!pauza) puneP(true);
      salveazaPartida();
    }
  });
  window.addEventListener("pagehide", salveazaPartida);

  // ---------------------------------------------------------------- Instalarea, doar când jocul e deschis de la o adresă web

  if (/^https?:$/.test(location.protocol) && "serviceWorker" in navigator) {
    const manifest = document.createElement("link");
    manifest.rel = "manifest";
    manifest.href = "manifest.webmanifest";
    document.head.append(manifest);
    navigator.serviceWorker.register("sw.js").catch(() => {});

    const instalat = matchMedia("(display-mode: standalone)").matches || navigator.standalone;
    if (!instalat && /iPhone|iPad/.test(navigator.userAgent)) {
      $("instalare").hidden = false;
      $("instalare").textContent = "Ca să îl ai ca aplicație: în Safari, apasă Partajează, apoi „Adaugă la ecranul principal”.";
    }
    window.addEventListener("beforeinstallprompt", (e) => {
      e.preventDefault();
      $("instalare").hidden = false;
      $("instalare").innerHTML = '<button type="button" class="secundar">Instalează jocul</button>';
      $("instalare").firstChild.onclick = () => { $("instalare").hidden = true; e.prompt(); };
    });
  }
})();
