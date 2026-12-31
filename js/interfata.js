/*
  INTERFAȚA: desenează starea și trimite ordinele la motor.
  Nicio regulă de joc nu se decide aici.
*/
(function () {
  "use strict";

  const $ = (id) => document.getElementById(id);
  const arata = (id) => ["ecran-start", "ecran-instructiuni", "ecran-eroare", "ecran-joc", "ecran-final"].forEach((e) => { $(e).hidden = e !== id; });
  const curat = (text) => String(text).replace(/[&<>"']/g, (c) => "&#" + c.charCodeAt(0) + ";");

  let stare = null;
  let ales = null;       // id-ul pacientului din fișă
  let pauza = false;
  let viteza = 1;            // una din REGULI.viteze sau SALT: repede, până la următorul eveniment
  let ceas = null;
  const SALT = "salt", SALT_MINUTE = 4, SALT_MS = 50;   // cam 80 de minute de gardă pe secundă; se poate opri cu Pauză
  let nivel = "mediu";       // cel ales la început; REGULI.niveluri
  let vazute = new Set();    // rezultatele care au stat pe ecran cât să fie citite; celelalte se anunță în listă și se țin minte la salvare
  let stinse = new Set();    // cele văzute mai demult: nu mai sunt evidențiate în fișă
  let locuri = {};           // unde a rămas fișa fiecărui pacient: { y, stadiu }
  let vedere = "lista";      // pe telefon: lista, fisa, resurse, jurnal
  let prima = false;         // e prima dată când garda aceasta e începută pe acest dispozitiv?
  let tutorial = null;       // { pas, deLa }, cât merge tutorialul; garda lui nu se păstrează

  // ---------------------------------------------------------------- Pornire

  function erori() {
    if (typeof CAZURI === "undefined") return ["Fișierul nu poate fi citit. De obicei lipsește o virgulă, o ghilimea sau o acoladă."];
    if (typeof REGULI === "undefined") return ["Fișierul js/reguli.js nu poate fi citit."];
    return Motor.verificaCazuri(CAZURI, REGULI);
  }

  const cuMare = (text) => text.charAt(0).toUpperCase() + text.slice(1);
  const seedNou = () => String(10000 + Math.floor(Math.random() * 90000));

  // Garda zilei: seed-ul este data din România, deci toți cei care joacă în aceeași zi au aceiași pacienți.
  const seedulZilei = () => CLASAMENT.ziua();
  function numeGarda(seed) {
    const z = /^(\d{4})-(\d\d)-(\d\d)$/.exec(seed);
    return z ? "garda zilei, " + new Date(z[1], z[2] - 1, z[3]).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" }) : "codul " + seed;
  }
  // Gărzile salvate înainte de niveluri erau toate de nivel obișnuit.
  const cuNivel = (salvare) => ", nivel " + peMic(Motor.nivelul(REGULI, salvare.nivel).nume);
  function deseneazaNivelurile() {
    $("niveluri").innerHTML = "<legend>Nivelul</legend>" + REGULI.niveluri.map((x) =>
      '<label><input type="radio" name="nivel" value="' + curat(x.id) + '"' + (x.id === nivel ? " checked" : "") + "><span><b>" + curat(x.nume) + "</b><small>" + curat(x.descriere) + "</small></span></label>").join("");
  }
  function deseneazaGardaZilei() {
    const azi = seedulZilei();
    const jucate = (citeste(GARZI) || []).filter((g) => g.salvare.seed === azi && Motor.nivelul(REGULI, g.salvare.nivel).id === nivel);
    const activ = !!CLASAMENT.adresa, salvata = citeste(PARTIDA);
    const inLucru = aceeasi(salvata, azi, nivel), inceputa = dejaInceputa(azi, nivel), veche = jucate[jucate.length - 1];
    $("garda-zilei").innerHTML = "<p><strong>" + curat(cuMare(numeGarda(azi))) + ".</strong> " +
      (veche ? "Scorul tău" + (veche.prima === false ? "" : " la prima încercare") + ", la acest nivel: " + veche.scor + " din 100."
        : inLucru ? "Ai început-o deja și o poți continua." + (activ && salvata.prima !== false ? " Dacă o iei de la capăt, nu mai intră în clasament." : "")
        : inceputa ? "Ai început-o deja o dată" + (activ ? ", deci o nouă încercare nu mai intră în clasament" : "") + ". O poți juca pentru tine."
        : "Toți cei care o joacă azi la același nivel primesc aceiași pacienți, la aceleași ore. " + (activ ? "Contează prima gardă începută, terminată până la 23:59." : "Puteți compara scorurile.")) + "</p>" +
      (activ && !inceputa ? campulNumelui("nume-zilei") : "") +
      '<button type="button" id="joaca-zilei" class="' + (inceputa ? "secundar" : "principal") + '">' + (inLucru ? "Ia-o de la capăt" : inceputa ? "Joac-o din nou" : "Joacă garda zilei") + "</button>" + (activ ? '<div class="clasament" id="clasament-zilei" aria-live="polite"></div>' : "");
    $("joaca-zilei").onclick = inceputa || !activ ? () => porneste(seedulZilei()) : pornesteCuNume;
    if (activ) aducClasamentul("clasament-zilei", nivel, "azi");
  }

  function pregatesteStart() {
    $("text-instructiuni").innerHTML = INSTRUCTIUNI(REGULI, CAZURI, !!CLASAMENT.adresa);
    const pastrat = citeste(NIVEL);
    if (REGULI.niveluri.some((x) => x.id === pastrat)) nivel = pastrat;
    deseneazaNivelurile();
    deseneazaStartul();
  }

  // ---------------------------------------------------------------- Păstrarea partidei, în browser

  const FACUT = "garda.tutorial", NIVEL = "garda.nivel", PARTIDA = "garda.partida", GARZI = "garda.garzi", GARZI_PASTRATE = 20;
  const INCEPUTE = "garda.incepute", INCEPUTE_PASTRATE = 60;   // gărzile zilei începute, „seed|nivel”: doar prima intră în clasament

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
  // false doar dacă era ceva de păstrat și browserul a refuzat; atunci avertismentul rămâne pe ecran cât ține problema.
  function salveazaPartida() {
    if (!stare || tutorial || stare.incheiata || $("ecran-joc").hidden) return true;
    const necitite = sositi().flatMap((p) => p.final ? [] : cheileRezultatelor(p)).filter((x) => !vazute.has(x));
    const pastrata = pastreaza(PARTIDA, Object.assign(Motor.salveaza(stare), { prima: prima, necitite: necitite }));
    $("nesalvat").hidden = pastrata;
    return pastrata;
  }
  const reia = (salvare) => {
    try { return Motor.reia(salvare, CAZURI, REGULI); } catch (e) { return null; }
  };

  // Garda zilei, la un nivel: s-a mai început o dată pe acest dispozitiv?
  const eGardaZilei = (seed) => /^\d{4}-\d\d-\d\d$/.test(seed);
  const aceeasi = (salvare, seed, laNivelul) => !!salvare && salvare.seed === seed && Motor.nivelul(REGULI, salvare.nivel).id === laNivelul;
  const dejaInceputa = (seed, laNivelul) => (citeste(INCEPUTE) || []).includes(seed + "|" + laNivelul) ||
    aceeasi(citeste(PARTIDA), seed, laNivelul) || (citeste(GARZI) || []).some((g) => aceeasi(g.salvare, seed, laNivelul));

  // Debriefingul se poate revedea cât timp cazurile și regulile nu s-au schimbat.
  function pastreazaGarda(d) {
    if (tutorial) { pastreaza(FACUT, true); return true; }
    const garzi = citeste(GARZI) || [];
    garzi.unshift({ data: new Date().toLocaleDateString("ro-RO"), scor: d.scor, pacienti: d.pacienti.length,
      decese: d.pacienti.filter((p) => p.fel === "decedat").length, prima: prima, salvare: Motor.salveaza(stare) });
    if (!pastreaza(GARZI, garzi.slice(0, GARZI_PASTRATE))) return false;   // ultima salvare rămâne
    return pastreaza(PARTIDA, null);
  }

  function deseneazaStartul() {
    retrimite();
    $("seed").value = seedNou();
    const salvata = citeste(PARTIDA);
    $("partida-salvata").hidden = !salvata;
    if (salvata) {
      const refacuta = reia(salvata);
      $("partida-salvata").innerHTML = refacuta
        ? "<p><strong>Ai o gardă începută, la ora " + Motor.ora(refacuta, refacuta.minut) + ".</strong> " + curat(cuMare(numeGarda(salvata.seed)) + cuNivel(salvata)) + ". Dacă începi alta, aceasta se pierde" + (CLASAMENT.adresa && salvata.seed === seedulZilei() && salvata.prima !== false ? " și nu mai poate intra în clasament" : "") + ".</p>" +
          '<button type="button" class="principal" id="continua">Continuă garda</button>'
        : "<p><strong>Garda începută nu mai poate fi continuată.</strong> Cazurile sau regulile s-au schimbat de atunci. O poți relua de la început, cu codul " + curat(salvata.seed) + ".</p>";
      if (refacuta) $("continua").onclick = () => incepe(reia(citeste(PARTIDA)) || refacuta, true, false, salvata.prima !== false, salvata.necitite);
    }
    deseneazaGardaZilei();
    const garzi = citeste(GARZI) || [];
    $("invita-tutorial").hidden = !!(citeste(FACUT) || garzi.length || salvata);
    $("la-tutorial").className = $("invita-tutorial").hidden ? "secundar" : "principal";
    $("garzi-jucate").hidden = !garzi.length;
    $("garzi-jucate").innerHTML = "<h2>Gărzile tale</h2><ul>" + garzi.map((g, i) =>
      '<li><button type="button" data-garda="' + i + '"><b>' + g.scor + " din 100</b><span>" + curat(/^\d{4}-/.test(g.salvare.seed) ? cuMare(numeGarda(g.salvare.seed)) : g.data + ", " + numeGarda(g.salvare.seed)) + curat(cuNivel(g.salvare)) + ". " +
      g.pacienti + " pacienți, " + (g.decese === 1 ? "un deces" : g.decese + " decese") + "</span></button></li>").join("") + '</ul><p class="nota" id="garda-veche" hidden></p>';
  }

  function laStart() {
    inchideLamurirea();
    clearInterval(ceas);
    salveazaPartida();
    stare = null;
    tutorial = null;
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

  // O gardă nouă o înlocuiește pe cea neterminată, de oriunde ar fi pornită: se întreabă întâi.
  function renuntaLaCeaInceputa() {
    const salvata = citeste(PARTIDA), refacuta = salvata && reia(salvata);
    return !refacuta || confirm("Ai o gardă neterminată, la ora " + Motor.ora(refacuta, refacuta.minut) + cuNivel(salvata) +
      ". Dacă începi alta, o pierzi. Ca să o continui, apasă „Anulează” și mergi la pagina de început.\n\nÎncepi alta?");
  }

  function porneste(seed, laNivelul) {
    if (!renuntaLaCeaInceputa()) return;
    const noua = Motor.creeaza(seed, CAZURI, REGULI, laNivelul || nivel);
    const ePrima = !dejaInceputa(noua.seed, noua.nivel);
    if (ePrima && eGardaZilei(noua.seed)) pastreaza(INCEPUTE, [noua.seed + "|" + noua.nivel].concat(citeste(INCEPUTE) || []).slice(0, INCEPUTE_PASTRATE));
    incepe(noua, false, false, ePrima);
  }

  function incepe(noua, inPauza, cuTutorial, ePrima, necitite) {
    stare = noua;
    prima = !!ePrima;
    tutorial = cuTutorial ? { pas: 0, deLa: 0 } : null;
    $("ghid").hidden = !tutorial;
    $("ecran-joc").classList.toggle("in-tutorial", !!tutorial);
    $("iesire").textContent = tutorial ? "Ieși din tutorial" : "Salvează și ieși";
    ales = null;
    vedere = "lista";
    // La o gardă reluată, rămâne nou doar ce nu fusese citit.
    vazute = new Set(stare.pacienti.flatMap(cheileRezultatelor).filter((x) => !(necitite || []).includes(x)));
    stinse = new Set(vazute);
    locuri = {};
    $("nesalvat").hidden = true;
    $("anunt").textContent = "";
    $("seed-curent").textContent = stare.seed;
    $("nivel-curent").textContent = Motor.nivelul(REGULI, stare.nivel).nume;
    arata("ecran-joc");
    window.scrollTo(0, 0);
    puneViteza(1);
    if (inPauza) puneP(true);
    salveazaPartida();
  }

  // Alegerea unei viteze pornește și timpul, dacă era pe pauză. Cât e deschisă o explicație, timpul nu merge, deci ea se închide.
  function puneViteza(valoare) {
    inchideLamurirea();
    viteza = valoare;
    pornesteCeasul();
    puneP(false);
  }
  function pornesteCeasul() {
    clearInterval(ceas);
    ceas = setInterval(bate, viteza === SALT ? SALT_MS : REGULI.secundePerMinut * 1000 / viteza);
  }

  const numeViteza = (v) => String(v).replace(".", ",") + "×";
  function deseneazaVitezele() {
    pune($("viteze"), REGULI.viteze.map((v) =>
      '<button type="button" data-viteza="' + v + '" data-cheie="v:' + v + '" aria-pressed="' + (v === viteza) + '">' + numeViteza(v) + "</button>").join("") +
      '<button type="button" data-viteza="' + SALT + '" data-cheie="v:' + SALT + '" aria-pressed="' + (viteza === SALT) + '" aria-label="Până la următorul eveniment" title="Până la următorul eveniment">' +
      '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M3 5l8 7-8 7zM11 5l8 7-8 7zM19 5h2.5v14H19z" fill="currentColor"/></svg><span>Următorul eveniment</span></button>');
  }

  function bate() {
    if (pauza || !stare || stare.incheiata || (tutorial && !timpulCurge())) return;
    const evenimente = () => stare.jurnal.length + stare.pacienti.filter((p) => p.atentie).length;
    // Un pacient nou sau un rezultat nou: imagini, analize, ECG.
    const noutati = () => stare.jurnal.filter((e) => e.fel === "sosire" || e.fel === "analize").length + stare.pacienti.reduce((t, p) => t + p.rezultate.length, 0);
    const inainte = evenimente(), noutatiInainte = noutati();
    const deschis = fisaDeschisa(), stiute = deschis ? cheileRezultatelor(deschis) : [], scrise = stare.jurnal.length;
    let ramase = viteza === SALT ? SALT_MINUTE : 1;
    do Motor.avanseaza(stare); while (--ramase && !stare.incheiata && evenimente() === inainte);
    if (stare.incheiata) {
      clearInterval(ceas);
      lasaEcranulTreaz(false);
      const intra = poateIntra();
      const pastrata = pastreazaGarda(Motor.debriefing(stare));
      deseneazaFinal(pastrata ? "" : "Garda nu a putut fi păstrată pe acest dispozitiv. Dacă vrei să o ai și mai târziu, descarcă raportul înainte să închizi jocul.");
      if (intra) laClasament(intra);
      return;
    }
    // În fișa deschisă, rezultatele deja citite nu mai sunt evidențiate când vine altul.
    if (deschis && cheileRezultatelor(deschis).some((x) => !stiute.includes(x))) stingeVazutele();
    // Pentru cititoarele de ecran: doar ce s-a întâmplat acum, nu tot jurnalul.
    if (stare.jurnal.length > scrise) $("anunt").textContent = stare.jurnal.slice(scrise).map((e) => e.text).join(" ");
    const nou = evenimente() !== inainte;
    const lenta = noutati() !== noutatiInainte ? REGULI.vitezaLaNoutati : 1;
    if (viteza === SALT ? nou : stare.minut % 10 === 0) salveazaPartida();
    if (tutorial) {
      deseneaza();
      urmatorulPas();   // în tutorial, timpul merge până se întâmplă ce așteaptă pasul
    } else if (nou && (viteza === SALT || viteza > lenta)) {
      puneViteza(lenta);   // s-a întâmplat ceva: încetinește, până când jucătorul alege altă viteză
    } else {
      deseneaza();
    }
  }

  function puneP(valoare) {
    if (valoare && viteza === SALT) { viteza = 1; pornesteCeasul(); }   // după pauză, saltul nu continuă singur
    pauza = valoare;
    lasaEcranulTreaz(!pauza);
    $("ecran-joc").classList.toggle("in-pauza", pauza);
    $("pauza").textContent = pauza ? "Continuă" : "Pauză";
    $("bara-nota").textContent = pauza ? "Timpul stă. Poți citi și da ordine."
      : "Taste: P pauză, " + REGULI.viteze.map((v, i) => (i + 1) + " pentru " + numeViteza(v)).join(", ") + ", " + (REGULI.viteze.length + 1) + " până la următorul eveniment. La un eveniment, timpul revine la 1×, iar la un pacient sau un rezultat nou, la " + numeViteza(REGULI.vitezaLaNoutati) + ".";
    deseneaza();
  }

  // ---------------------------------------------------------------- Clasamentul gărzii zilei (js/clasament.js)

  const JUCATOR = "garda.jucator", DE_TRIMIS = "garda.detrimis";   // { cod, nume }; { "seed|nivel": partida }, cele care nu au ajuns la server

  function jucatorul() {
    const j = citeste(JUCATOR) || { cod: CLASAMENT.codNou(), nume: "" };
    pastreaza(JUCATOR, j);
    return j;
  }
  const campulNumelui = (id) => '<label for="' + id + '">Numele tău în clasament</label><input id="' + id + '" autocomplete="off" spellcheck="false" maxlength="20" value="' + curat(jucatorul().nume) + '" aria-describedby="' + id + '-nota">' +
    '<p class="nota" id="' + id + '-nota">Alege un pseudonim. Ceilalți văd numele și scorul; pe server se păstrează și deciziile din gardă, 30 de zile.' + (id === "nume-zilei" ? " Dacă îl lași gol, poți alege un nume și la sfârșitul gărzii." : "") + '</p><p class="refuz" id="' + id + '-refuz" role="alert" hidden></p>';
  const aratRefuzul = (id, text) => { $(id + "-refuz").textContent = text; $(id + "-refuz").hidden = !text; };

  // Numele se verifică înainte de gardă, ca să nu afli la sfârșit că e luat. Fără internet, garda începe oricum.
  async function pornesteCuNume() {
    const nume = $("nume-zilei").value.trim(), j = jucatorul();
    if (nume && nume !== j.nume) {
      $("joaca-zilei").disabled = true;
      const r = await CLASAMENT.cere({ cere: "nume", nume: nume, jucator: j.cod }, 6);
      if (!$("joaca-zilei")) return;
      $("joaca-zilei").disabled = false;
      if (r.eroare && r.eroare !== "retea") { aratRefuzul("nume-zilei", r.text); $("nume-zilei").focus(); return; }
      j.nume = r.nume || nume;
    } else if (!nume) j.nume = "";
    pastreaza(JUCATOR, j);
    if (!$("ecran-start").hidden) porneste(seedulZilei());
  }

  // Garda abia încheiată intră în clasament doar dacă e garda zilei și prima începută la nivelul ei.
  function poateIntra() {
    if (!CLASAMENT.adresa || tutorial || !prima || !eGardaZilei(stare.seed) || stare.seed > seedulZilei()) return null;
    return (citeste(GARZI) || []).some((g) => aceeasi(g.salvare, stare.seed, stare.nivel)) ? null : Motor.salveaza(stare);
  }

  function randuri(x) {
    return x.lista.length ? "<ol>" + x.lista.map((r, i) => (i && r.loc > x.lista[i - 1].loc && i === x.lista.length - 1 && x.total > x.lista.length ? '<li class="puncte" aria-hidden="true">…</li>' : "") +
      '<li' + (r.eu ? ' class="eu"' : "") + "><span>" + r.loc + "</span><b>" + curat(r.nume) + (r.eu ? " <small>tu</small>" : "") + "</b><span>" + r.scor + "</span></li>").join("") + "</ol>" +
      (x.total > x.lista.length ? '<p class="nota">' + x.total + " jucători în total.</p>" : "") : "";
  }
  async function aducClasamentul(unde, laNivelul, zi) {
    const loc = $(unde), semn = {};
    loc._cerere = semn;   // un răspuns întârziat nu înlocuiește nivelul ales între timp
    const x = await CLASAMENT.cere({ cere: "lista", nivel: laNivelul, zi: zi, jucator: jucatorul().cod });
    if ($(unde) !== loc || loc._cerere !== semn) return;
    const alta = zi === "azi" ? "ieri" : "azi";
    loc.innerHTML = "<h3>Clasamentul de " + zi + ", nivel " + curat(peMic(Motor.nivelul(REGULI, laNivelul).nume)) + "</h3>" +
      (x.eroare ? '<p class="nota">Clasamentul nu se poate încărca acum. Poți juca și fără el.</p>'
        : randuri(x) || '<p class="nota">' + (zi === "azi" ? "Nu a terminat nimeni încă garda de azi. Poți fi primul nume din listă." : "Ieri nu a terminat nimeni la acest nivel.") + "</p>") +
      '<button type="button" class="alta-zi">Vezi clasamentul de ' + alta + "</button>";
    loc.querySelector("button").onclick = () => aducClasamentul(unde, laNivelul, alta);
  }

  // Pe ecranul final: trimite garda, apoi arată locul.
  function laClasament(partida) {
    const loc = document.createElement("section");
    loc.className = "clasament";
    loc.setAttribute("aria-live", "polite");
    document.querySelector("#ecran-final .final-cap").after(loc);
    const titlu = "<h2>Clasamentul zilei, nivel " + curat(peMic(Motor.nivelul(REGULI, partida.nivel).nume)) + "</h2>";
    const cereNumele = (refuz) => {
      loc.innerHTML = titlu + '<form class="intra">' + campulNumelui("nume-final") + '<button type="submit" class="principal">Intră în clasament</button></form>';
      if (refuz) aratRefuzul("nume-final", refuz);
      loc.querySelector("form").onsubmit = (e) => {
        e.preventDefault();
        const nume = $("nume-final").value.trim();
        if (!nume) { aratRefuzul("nume-final", "Scrie un nume."); return; }
        pastreaza(JUCATOR, Object.assign(jucatorul(), { nume: nume }));
        trimite();
      };
    };
    const trimite = async () => {
      loc.innerHTML = titlu + "<p>Se trimite garda…</p>";
      const r = await trimiteGarda(partida);
      if (!loc.isConnected) return;
      if (r.eroare === "nume" || r.eroare === "nume-luat") cereNumele(r.text);
      else if (r.eroare === "retea") {
        loc.innerHTML = titlu + '<p>Garda nu a putut fi trimisă. Se încearcă din nou când deschizi jocul, până azi la 23:59.</p><button type="button" class="secundar">Trimite acum</button>';
        loc.querySelector("button").onclick = trimite;
      } else if (r.eroare) loc.innerHTML = titlu + "<p>" + curat(r.text) + "</p>";
      else {
        const eu = r.lista.find((x) => x.eu);
        loc.innerHTML = titlu + "<p>" + (r.deja ? "Ai deja un scor în clasamentul de azi: " + r.scor + ". " : "") + "Ești pe locul " + eu.loc + " din " + r.total + ". Lista se schimbă până la 23:59.</p>" + randuri(r);
      }
    };
    if (jucatorul().nume) trimite(); else cereNumele();
  }
  // Până răspunde serverul, garda rămâne păstrată, ca să poată fi trimisă mai târziu.
  const cheiaGarzii = (partida) => partida.seed + "|" + partida.nivel;
  function deTrimis() {
    const x = citeste(DE_TRIMIS) || {};
    return x.seed ? { [cheiaGarzii(x)]: x } : x;   // înainte se păstra o singură gardă
  }
  function uitaTrimisa(cheie) {
    const x = deTrimis();
    delete x[cheie];
    pastreaza(DE_TRIMIS, Object.keys(x).length ? x : null);
  }
  async function trimiteGarda(partida) {
    const j = jucatorul();
    pastreaza(DE_TRIMIS, Object.assign(deTrimis(), { [cheiaGarzii(partida)]: partida }));
    const r = await CLASAMENT.cere({ cere: "trimite", nume: j.nume, jucator: j.cod, partida: partida });
    if (r.eroare !== "retea" && r.eroare !== "nume" && r.eroare !== "nume-luat") uitaTrimisa(cheiaGarzii(partida));
    return r;
  }
  let seRetrimite = false;
  async function retrimite() {
    if (!CLASAMENT.adresa || seRetrimite || !citeste(DE_TRIMIS)) return;
    const garzi = Object.values(deTrimis());
    garzi.filter((x) => x.seed !== seedulZilei()).forEach((x) => uitaTrimisa(cheiaGarzii(x)));
    if (!jucatorul().nume) return;
    let trimise = 0;
    seRetrimite = true;
    for (const x of garzi.filter((x) => x.seed === seedulZilei())) if (!(await trimiteGarda(x)).eroare) trimise++;
    seRetrimite = false;
    if (trimise && $("clasament-zilei") && !$("ecran-start").hidden) aducClasamentul("clasament-zilei", nivel, "azi");
  }
  window.addEventListener("online", retrimite);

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

  // Fiecare rezultat sosit are o cheie; „nou” înseamnă că jucătorul nu l-a văzut încă în fișă.
  const cheieImagine = (p, i) => p.id + ":imagine:" + i;
  const cheieECG = (p, i) => p.id + ":ecg:" + i;
  const cheieAnalize = (p, a) => p.id + ":" + a.panou + ":" + a.gata;
  // Ce rezultate evidențiate are pacientul, pe nume: o linie sub semnele vitale, care duce la ele.
  function anuntaNoutatile(p) {
    const nume = p.rezultate.flatMap((x, i) => stinse.has(cheieImagine(p, i)) ? [] : [numeRezultat(x)])
      .concat(p.ecg.flatMap((x, i) => x.sosit && !stinse.has(cheieECG(p, i)) ? ["ECG"] : []), p.analize.filter((a) => a.sosite && !stinse.has(cheieAnalize(p, a))).map((a) => a.panou));
    return nume.length && !p.final ? '<button type="button" class="noutati" data-noutati data-cheie="noutati"><b class="nou">Nou</b> ' + curat(nume.map((x, i) => i ? peMic(x) : x).join(", ")) + "</button>" : "";
  }
  const cheileRezultatelor = (p) => p.rezultate.map((x, i) => cheieImagine(p, i))
    .concat(p.ecg.flatMap((x, i) => x.sosit ? [cheieECG(p, i)] : []), p.analize.filter((a) => a.sosite).map((a) => cheieAnalize(p, a)));
  const areNoutati = (p) => !p.final && cheileRezultatelor(p).some((x) => !vazute.has(x));
  // Pe telefon, fișa se vede doar când e aleasă din bara de jos.
  const fisaDeschisa = () => (ales && $("fisa").offsetParent ? Motor.gaseste(stare, ales) : null);
  // Rezultatele citite rămân evidențiate până la următorul ordin, rezultat sau panou, ca pagina să nu se miște sub ochii cititorului.
  function stingeVazutele() {
    const p = fisaDeschisa();
    if (p) cheileRezultatelor(p).filter((x) => vazute.has(x)).forEach((x) => stinse.add(x));
  }
  // Un rezultat este citit după ce a stat pe ecran, între bara de sus și cea de jos, la două verificări la rând.
  const PRIVESTE_MS = 600;
  let peEcran = new Set();
  function urmaresteCititul() {
    if (!stare || document.hidden || !$("lamurire").hidden || !fisaDeschisa()) { peEcran = new Set(); return; }
    const sus = document.querySelector(".bara").getBoundingClientRect().bottom;
    const jos = Math.min(innerHeight, ...[$("vederi"), $("fisa").querySelector(".cuprins")].filter((e) => e && e.offsetHeight).map((e) => e.getBoundingClientRect().top));
    const acum = new Set(Array.from($("fisa").querySelectorAll(".proaspat[data-rezultat]")).filter((e) => {
      const r = e.getBoundingClientRect(), seVede = Math.min(r.bottom, jos) - Math.max(r.top, sus);
      return seVede >= Math.min(r.height, jos - sus) * .6;
    }).map((e) => e.dataset.rezultat));
    const noi = Array.from(acum).filter((x) => peEcran.has(x) && !vazute.has(x));
    peEcran = acum;
    if (!noi.length) return;
    noi.forEach((x) => vazute.add(x));
    deseneazaLista();
    deseneazaVederile();
    salveazaPartida();
  }
  setInterval(urmaresteCititul, PRIVESTE_MS);

  const peMic = (text) => text.charAt(0).toLowerCase() + text.slice(1);

  function ceFace(p) {
    if (p.loc === "decedat") return "Deces la " + ora(p.final.minut);
    if (p.loc === "externat") return "Externare la " + ora(p.final.minut);
    if (p.loc === "preluat") return "Preluat de " + peMic(REGULI.consulturi[p.consulturi[p.consulturi.length - 1].specialitate]);
    if (p.activitate && p.activitate.faza) {
      const nume = REGULI.aparate[p.activitate.aparat].nume;
      if (p.activitate.faza === "aparat") return "La " + nume + " până la " + ora(p.activitate.pana);
      return "La coadă la " + nume + ", locul " + (Motor.coada(stare, p.activitate.aparat).indexOf(p) + 1);
    }
    if (p.activitate) {
      const siLichide = p.paralel ? ", stabilizare până la " + ora(p.paralel.pana) : "";
      const pana = " până la " + ora(p.activitate.estimat || p.activitate.pana);
      return {
        stabilizeaza: "Stabilizare" + pana,
        consult: "Consult de " + peMic(REGULI.consulturi[p.activitate.specialitate] || " ") + pana,
        dreneaza: "Pleurostomă" + pana,
        opereaza: "În sală" + pana,
        interneaza: "Spre " + (p.activitate.loc === "ati" ? "ATI" : "secție") + pana
      }[p.activitate.tip] + siLichide;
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
      '<span class="pacient-stare">' + curat(ceFace(p)) + (areNoutati(p) ? ' <b class="nou">Rezultat nou</b>' : "") + "</span></button>").join("")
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
    // Pacienții critici care așteaptă o decizie rămân anunțați, orice s-ar întâmpla între timp. Cel cu fișa deschisă are antetul lui.
    const critici = stare.pacienti.filter((p) => p.atentie && p.stadiu === 2 && !(vedere === "fisa" && p.id === ales));
    $("critici").hidden = !critici.length;
    if (critici.length) {
      $("critici").dataset.pacient = critici[0].id;
      pune($("critici"), (critici.length > 1 ? critici.length + " critici: " : "Critic: ") + curat(critici[0].nume));
    }
  }

  // Fișa se redeschide unde a rămas. Din listă, începe de sus dacă între timp pacientul s-a agravat sau are rezultate necitite.
  function tineMinteLocul() {
    const p = fisaDeschisa();
    if (p) locuri[p.id] = { y: window.scrollY, stadiu: p.stadiu };
  }
  function puneVedere(noua, dinLista) {
    inchideLamurirea();
    if (!dinLista) tineMinteLocul();
    if (noua !== vedere) stingeVazutele();
    vedere = noua;
    deseneaza();
    const p = noua === "fisa" ? fisaDeschisa() : null, loc = p && locuri[p.id];
    window.scrollTo(0, loc && (!dinLista || loc.stadiu === p.stadiu && !areNoutati(p)) ? loc.y : 0);
    arataAntetul();
    if (tutorial) { tutorial.aratat = null; deseneazaGhidul(); }
  }

  function deschideFisa(id) {
    tineMinteLocul();
    if (id !== ales) stingeVazutele();
    ales = id;
    puneVedere("fisa", true);
  }

  // Numele, stadiul și semnele vitale rămân sus, sub bară, după ce începutul fișei a ieșit din ecran.
  function antetul(p) {
    const s = Motor.tablou(stare, p).semne;
    return '<div class="antet" aria-hidden="true"><div><b>' + curat(p.nume) + ", " + p.varsta + " ani</b> " + (p.operat ? "" : eticheta(p)) +
      "<span>" + (p.operat || p.final || p.stadiu > 2 ? curat(ceFace(p)) : "TA " + s.TA + " · AV " + s.AV + " · SpO2 " + s.SpO2 + "%") + "</span></div></div>";
  }
  function arataAntetul() {
    const cap = $("fisa").querySelector(".semne") || $("fisa").querySelector(".fisa-cap");
    $("ecran-joc").classList.toggle("cu-antet", !!cap && !!cap.getClientRects().length &&
      cap.getBoundingClientRect().bottom < document.querySelector(".bara").getBoundingClientRect().bottom);
  }

  const butonAnalize = (p) => buton(p, { tip: "analize" }, p.analize.length ? "Repetă analizele" : "Analize de sânge",
    "Oricând, " + stare.reguli.durataRecoltare + " min");

  const butonECG = (p) => buton(p, { tip: "ecg" }, p.ecg.length ? "Repetă ECG" : "ECG", "La pat, oricând, " + stare.reguli.ecg.durata + " min");
  const ecguri = (p) => p.ecg.map((x, i) => [x, i]).reverse().filter(([x]) => x.sosit || !p.final).map(([x, i]) =>
    rezultat("ECG" + (x.sosit ? ", " + ora(x.cerut) : ""), x.sosit ? x.text : "Vine la " + ora(x.gata) + ".", x.sosit && cheieECG(p, i), "ecg")).join("");

  // Rubricile fișei, în ordinea lucrului: ce se știe deja, apoi ce se poate cere. Ordinele lipsesc cât pacientul e ocupat.
  const RUBRICI = [["investigatii", "Investigații"], ["consulturi", "Consulturi interdisciplinare", "Consulturi"], ["diagnostic", "Diagnostic prezumtiv", "Diagnostic"], ["decizie", "Decizie terapeutică", "Decizie"]];
  const semnNou = ' <b class="nou">Nou</b>';
  // „cheia” există doar la investigații: rezultatul e nou până se stinge, iar după ea se știe dacă a stat pe ecran.
  const cuCheie = (cheia, fel) => cheia ? '" data-rezultat="' + curat(cheia) + '" data-fel="' + curat(fel) + '" tabindex="-1" data-cheie="z:' + curat(cheia) : "";
  const rezultat = (titlu, text, cheia, fel) => {
    const nou = cheia && !stinse.has(cheia);
    return '<div class="rezultat' + (nou ? " proaspat" : "") + cuCheie(cheia, fel) + '"><h4>' + curat(titlu) + (nou ? semnNou : "") + "</h4><p>" + cuTermeni(text) + "</p></div>";
  };
  const butoane = (lista, titlu, clasa) => (titlu ? '<h4 class="ordine-titlu">' + titlu + "</h4>" : "") + '<div class="ordine ' + (clasa || "") + '">' + lista.join("") + "</div>";

  function rubrici(p) {
    const r = stare.reguli;
    const liber = !p.operat && !p.final && (!p.activitate || p.activitate.faza === "coada");
    // Consultul și echilibrarea se pot face odată, deci butonul celeilalte rămâne.
    const inTimpul = (tip) => !p.final && p.activitate && p.activitate.tip === tip && !p.paralel;
    const echilibrare = buton(p, { tip: "stabilizeaza" }, "Echilibrare", r.durataStabilizare + " min, sânge la nevoie. Efect " + r.efectStabilizare + " min");
    const continut = {
      investigatii: p.rezultate.map((x, i) => rezultat(numeRezultat(x) + ", " + ora(x.minut), x.imagine, cheieImagine(p, i), x.tip)).reverse().join("") + ecguri(p) + analize(p) +
        (liber ? butoane(["eco", "ct"].map((a) => buton(p, { tip: "investigheaza", aparat: a },
          (p.rezultate.some((x) => x.tip === a) ? "Repetă: " : "") + r.aparate[a].investigatie, r.aparate[a].durata + " min + coada"))
          .concat(butonAnalize(p), butonECG(p), restulRefuzului(p, { tip: "investigheaza", aparat: "ct" }))) +
          butoane([["torace"], ["abdomen"], ["membre"], ["torace", "abdomen"], ["torace", "abdomen", "membre"]].map((x) =>
            buton(p, { tip: "radiografiaza", regiuni: x }, x.length === 3 ? "Toate" : x.map((y, i) => i ? y : cuMare(y)).join(" + "),
              (r.aparate.rx.transport + x.reduce((t, y) => t + r.aparate.rx.regiuni[y], 0)) + " min", true)), "Radiografii")
        : !p.operat && !p.final && p.loc !== "sala" ? butoane([butonAnalize(p), butonECG(p)]) : ""),

      consulturi: p.consulturi.slice().reverse().map((x) => rezultat(cuMare(REGULI.consulturi[x.specialitate]) + ", " + ora(x.minut),
        x.preluat ? "Pacient preluat. Diagnostic: " + peMic(p.caz.diagnostic) + "." : x.raspuns || "Nu este un caz pentru această specialitate. Pacientul rămâne în grija ta.")).join("") +
        (liber || inTimpul("stabilizeaza") ? butoane(Object.keys(r.consulturi).filter((x) => p.sex === "F" || !r.consulturiDoarLaFemei.includes(x)).map((x) =>
          buton(p, { tip: "consult", specialitate: x }, r.consulturi[x], r.durataConsult + " min", true))) : ""),

      diagnostic: diagnosticPrezumtiv(p),

      decizie: (p.dren !== null ? rezultat("Pleurostomă, " + ora(p.dren), p.evacuat || "Nu se evacuează aer sau sânge în cantitate semnificativă.") : "") +
        (p.diagnosticat ? rezultat("Diagnostic la operație: " + p.caz.diagnostic, p.operatie.op.nume + ".") : "") +
        (p.stabilizatPana > stare.minut && !p.final ? '<p class="fisa-text">Efectul echilibrării ține până la ' + ora(p.stabilizatPana) + (p.stabilizatFaraSange ? ", dar este mai slab: pacientul are nevoie de mai mult sânge" : "") + ".</p>" : "") +
        (inTimpul("consult") ? butoane([echilibrare]) : "") +
        (liber ? butoane([
          echilibrare,
          buton(p, { tip: "interneaza", loc: "pat" }, "Internare fără operație", "Pe secție, " + r.durataInternare + " min"),
          buton(p, { tip: "interneaza", loc: "ati" }, "Internare la ATI, fără operație", r.durataInternare + " min"),
          buton(p, { tip: "dreneaza" }, "Pleurostomă", r.durataPleurostoma + " min, fără sală și fără echipă"),
          buton(p, { tip: "opereaza", echipa: "completa" }, "Operație, echipa completă", p.rezultate.length || p.stadiu > 0 ? "Orice operație, dacă echipa e liberă" : "Fără imagistică: risc mai mare, dacă nu e evident clinic"),
          buton(p, { tip: "opereaza", echipa: "partiala" }, "Operație, echipa parțială",
            p.prezumtiv && p.prezumtiv.id === "abdomen-acut" ? "Pe riscul tău: dacă operația se dovedește mare, pierzi timp" : detaliuPartiala(p)),
          buton(p, { tip: "externeaza" }, "Externare", "Pleacă acasă, fără internare și fără consult")
        ], "", "decizii") + butoane(r.amanari.map((m) => buton(p, { tip: "amana", minute: m }, m + " min", "", true)), "Amână decizia") : "")
    };
    const pline = RUBRICI.filter(([id]) => continut[id]);
    return pline.map(([id, nume]) => '<section class="rubrica" id="r-' + id + '"><h3 tabindex="-1" data-cheie="t:' + id + '">' + nume + listaLamuriri(id, nume) + "</h3>" + continut[id] + "</section>").join("") +
      (liber ? '<nav class="cuprins" aria-label="Rubricile fișei">' + pline.map(([id, nume, scurt]) =>
        '<button type="button" data-rubrica="' + id + '" data-cheie="r:' + id + '">' + (scurt || nume) + "</button>").join("") + "</nav>" : "");
  }

  // Se poate stabili sau schimba oricând până la operație, și cât pacientul e la o investigație.
  function diagnosticPrezumtiv(p) {
    if (p.operat || p.final || p.loc === "sala") {
      return p.prezumtiv ? '<p class="fisa-text"><strong>' + curat(Motor.diagnosticul(stare, p).nume) + "</strong>, " + ora(p.prezumtiv.minut) + ".</p>" : "";
    }
    const agravat = p.prezumtiv && p.agravari.some((a) => a.minut >= p.prezumtiv.minut);
    return alegeDiagnosticul(p) + (p.prezumtiv ? '<p class="fisa-nota">Stabilit la ' + ora(p.prezumtiv.minut) + "." +
      (agravat && !p.activitate ? " De atunci s-a agravat: poți schimba diagnosticul, repeta investigațiile sau opera." : "") + "</p>" : "");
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

  // „inainte” este recoltarea precedentă a aceluiași panou: valoarea ei și ora, fără nicio interpretare.
  const doarCifra = (v) => v.valoare.split(" ")[0];
  function valoare(v, inainte) {
    const x = explica() && EXPLICATII.analize[v.nume];
    const veche = inainte && inainte.valori.find((y) => y.nume === v.nume);
    const deDinainte = veche ? '<small class="inainte">' + curat(doarCifra(veche)) + " la " + ora(inainte.gata) + "</small>" : "";
    if (!x) return "<div><dt>" + curat(v.nume) + "</dt><dd>" + curat(v.valoare) + deDinainte + "</dd></div>";
    const zecimale = /,(\d+)/.exec(v.valoare);   // se compară ce se vede, nu valoarea dinainte de rotunjire
    const iesit = abaterea(x, Number(v.numar.toFixed(zecimale ? zecimale[1].length : 0)));
    return "<div><dt>" + butonLamurire("analiza:" + v.nume, v.nume) + "<small>" + normalul(x) + "</small></dt><dd" + (iesit ? ' class="iesit"' : "") + ">" + curat(v.valoare) +
      (iesit ? "<small>" + iesit + "</small>" : "") + deDinainte + "</dd></div>";
  }

  // O rubrică pentru fiecare panou: ultimele valori sosite, cele dinaintea lor și, dacă e cazul, ora la care vin cele noi.
  function analize(p) {
    if (!p.analize.length) return "";
    return '<div class="analize">' + stare.reguli.panouri.map((panou) => {
      const toate = p.analize.filter((a) => a.panou === panou.nume);
      const [sosite, inainte] = toate.filter((a) => a.sosite).reverse();
      const asteptate = !p.final && toate.find((a) => !a.sosite);
      const cheia = sosite && cheieAnalize(p, sosite), nou = cheia && !stinse.has(cheia);
      return '<section class="rezultat' + (panou.analize.length > 4 ? " lat" : "") + (nou ? " proaspat" : "") + cuCheie(cheia, panou.nume) + '"><h4>' + curat(panou.nume) + (sosite ? ", " + ora(sosite.gata) : "") + (nou ? semnNou : "") + "</h4>" +
        (sosite ? "<dl>" + sosite.valori.map((v) => valoare(v, inainte)).join("") + "</dl>" : "") +
        (asteptate ? '<p class="gol">' + (sosite ? "Cele noi vin" : "Vine") + " la " + ora(asteptate.gata) + "</p>" : "") + "</section>";
    }).join("") + "</div>";
  }

  function deseneazaFisa() {
    const p = ales && Motor.gaseste(stare, ales);
    if (!p) {
      pune($("fisa"), '<p class="gol">' + (sositi().length ? "Alege un pacient din listă." : "Aici apare fișa pacientului, după sosire.") + "</p>");
      return;
    }
    const acum = Motor.tablou(stare, p);
    const semne = { TA: acum.semne.TA + " mmHg", AV: acum.semne.AV + "/min", "Temp.": String(acum.semne.temp).replace(".", ",") + " °C", SpO2: acum.semne.SpO2 + "%" };
    let html = antetul(p) + '<div class="fisa-cap"><h2>' + curat(p.nume) + ", " + (p.sex === "F" ? "femeie" : "bărbat") + ", " + p.varsta + " ani</h2>" + (p.operat ? "" : eticheta(p) + (explica() ? butonLamurire("stadii:", "Ce înseamnă?") : "")) + "</div>" +
      '<p class="fisa-sub">Sosire la ' + ora(p.sosire) + ". " + curat(ceFace(p)) + ".</p>" +
      '<p class="fisa-text">' + cuTermeni(p.motiv) + (p.triaj ? " " + cuTermeni(p.triaj) : "") + "</p>";
    if (!p.operat && p.stadiu < 3) {
      html += '<dl class="semne s' + p.stadiu + '">' + Object.keys(semne).map((k) => "<div><dt>" + (explica() ? butonLamurire("semn:" + k, k) : k) + "</dt><dd>" + curat(semne[k]) + "</dd>" +
          (explica() ? "<small>" + normalul(EXPLICATII.semne[k]) + "</small>" : "") + "</div>").join("") + "</dl>" +
        '<p class="fisa-text">' + cuTermeni(acum.examen) + "</p>";
    }
    if (p.operat) html += '<p class="stare-acum">' + (p.complicatii ? "Operație încheiată, cu complicații." : "Operație încheiată, fără complicații.") + "</p>";
    else if (p.final || p.activitate) {
      html += '<p class="stare-acum">' + curat(ceFace(p)) + "." + (p.activitate && p.activitate.faza === "coada" ? " Orice alt ordin, în afară de analize și ECG, îl scoate de la coadă." : "") + "</p>";
    }
    html += anuntaNoutatile(p) + indiciul(p) + rubrici(p);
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

  // Titlurile și antetul se așază sub bara de sus, oricât de înaltă ar fi.
  function masoaraBara() {
    const antet = $("fisa").querySelector(".antet > div");
    $("ecran-joc").style.setProperty("--bara", document.querySelector(".bara").offsetHeight + "px");
    if (antet && antet.offsetHeight) $("ecran-joc").style.setProperty("--antet", antet.offsetHeight + "px");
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
    masoaraBara();
    arataAntetul();
    if (tutorial) deseneazaGhidul();
  }

  // ---------------------------------------------------------------- Tutorialul (js/tutorial.js)

  function pornesteTutorialul() {
    incepe(Motor.creeaza(TUTORIAL.seed, TUTORIAL.cazuri(CAZURI, Motor.formele), TUTORIAL.reguli(REGULI), TUTORIAL.nivel), true, true);
  }

  const pasul = () => TUTORIAL.pasi[tutorial.pas];
  // Un pas care cere o apăsare devine de citit dacă elementul lui nu mai există, ca tutorialul să nu se blocheze.
  const lipseste = (x) => !!x.apasa && !document.querySelector(x.apasa);
  const seCiteste = (x) => (!x.apasa || lipseste(x)) && !x.ordin && !x.diagnostic && !x.viteza && !x.pauza;
  // La pasul despre pauză, ceasul merge cel mult câteva minute, ca povestea să nu o ia înainte.
  const timpulCurge = () => !!pasul().viteza || (!!pasul().pauza && stare.minut - tutorial.deLa < 3);

  // Elementul la care se referă pasul, sau null dacă nu e desenat.
  function tintaPasului() {
    const x = pasul();
    if (x.pauza) return $("pauza");
    if (x.viteza) return $("viteze").querySelector('[data-viteza="' + x.viteza + '"]');
    if (x.diagnostic) return $("fisa").querySelector("[data-diagnostic]");
    if (x.ordin) return Array.from($("fisa").querySelectorAll("[data-ordin]")).find((b) => b.dataset.ordin === JSON.stringify(x.ordin)) || null;
    return document.querySelector(x.apasa || x.tinta || "#ghid");
  }
  // Pe telefon, ținta poate sta într-un panou ascuns: atunci se arată întâi butonul panoului.
  function deAtins() {
    const tinta = tintaPasului();
    if (!tinta || tinta.getClientRects().length) return tinta;
    const panou = ["fisa", "resurse", "jurnal"].find((x) => tinta.closest("." + x)) || (tinta.id === "cronologie" ? "resurse" : "lista");
    return $("vederi").querySelector('[data-vedere="' + panou + '"]');
  }

  function deseneazaGhidul() {
    const x = pasul(), tinta = deAtins();
    const laPanou = tinta && tinta.dataset.vedere;
    const scris = lipseste(x) && x.lipsa || x.text;
    const text = typeof scris === "function" ? scris(stare.reguli) : scris;
    const cate = TUTORIAL.pacienti.length, al = TUTORIAL.pacienti.findIndex((y) => y.id === x.pacient) + 1;
    pune($("ghid"), '<p class="ghid-sus">Tutorial, pasul ' + (tutorial.pas + 1) + " din " + TUTORIAL.pasi.length + (al ? ". Pacientul " + al + " din " + cate : "") + "</p>" +
      "<p>" + curat(text) + (laPanou ? " <b>Întâi atinge „" + curat(tinta.firstChild.textContent.trim()) + "”, în bara de jos.</b>" : "") + "</p>" +
      (tutorial.gresit ? '<p class="ghid-gresit">' + curat(tutorial.gresit) + "</p>" : "") +
      (seCiteste(x) && !laPanou ? '<button type="button" class="principal" data-mai-departe data-cheie="g:mai">Mai departe</button>' : ""));
    masoaraBara();
    document.querySelectorAll(".tinta").forEach((e) => { if (e !== tinta) e.classList.remove("tinta"); });
    if (!tinta || tinta.id === "ghid") return;
    tinta.classList.add("tinta");
    const loc = tutorial.pas + (laPanou || "");
    if (tutorial.aratat === loc) return;
    tutorial.aratat = loc;
    if (!tinta.closest(".bara, .vederi, .lamurire, .cuprins")) aduLaVedere(tinta);
  }
  // Sub bara de sus, care în tutorial este mai înaltă și acoperă începutul paginii.
  function aduLaVedere(tinta) {
    const sus = document.querySelector(".bara").getBoundingClientRect().bottom + 12;
    const jos = innerHeight - 110, r = tinta.getBoundingClientRect();
    if (r.top < sus || r.bottom > jos) window.scrollBy(0, r.top - Math.max(sus, Math.min(sus + 80, jos - r.height)));
  }

  function treci() {
    tutorial.pas++;
    tutorial.deLa = stare.minut;
    tutorial.gresit = "";
    if (pasul().pauza) puneViteza(1);
    else if (!pauza) puneP(true);
    else deseneaza();
    const buton = $("ghid").querySelector("button");
    if (buton) buton.focus({ preventScroll: true });
  }
  function urmatorulPas() {
    const x = pasul();
    if (x.pana ? x.pana(stare) : x.pauza ? pauza : false) treci();
  }

  // În tutorial merge doar ce cere pasul, plus panourile, explicațiile și ieșirea.
  const MEREU = "#ghid, #vederi, #iesire, #lamurire, [data-explica], [data-rubrica], [data-noutati], [data-diagnostic]";
  const inTutorial = () => !!tutorial && !!stare && !$("ecran-joc").hidden;
  function gresit(text) {
    tutorial.gresit = text || (seCiteste(pasul()) ? "Citește, apoi apasă „Mai departe”." : "Acum folosește ce este conturat cu galben.");
    deseneaza();
  }
  // Verificarea vine după ce apăsarea și-a făcut efectul, de aceea așteaptă o clipă.
  function verificaDupa(facut) {
    const inceput = tutorial, pas = tutorial.pas;
    setTimeout(() => {
      if (tutorial !== inceput || !inTutorial() || tutorial.pas !== pas) return;
      if (facut()) treci(); else urmatorulPas();
    }, 0);
  }
  document.addEventListener("click", (e) => {
    if (!inTutorial()) return;
    if (e.target.closest("[data-mai-departe]")) { treci(); return; }
    const b = e.target.closest("button, select");
    if (!b) return;
    const x = pasul(), tinta = tintaPasului();
    if (tinta && tinta.contains(b) && !seCiteste(x) && !b.disabled) {
      verificaDupa(() => {
        const ultimul = stare.istoric[stare.istoric.length - 1];
        return !!x.apasa || (!!x.ordin && !!ultimul && ultimul.pacient === x.pacient && ultimul.tip === x.ordin.tip);
      });
    } else if (!b.closest(MEREU)) {
      e.stopImmediatePropagation();
      gresit();
    }
  }, true);
  document.addEventListener("change", (e) => {
    if (!inTutorial() || !e.target.matches("[data-diagnostic]")) return;
    const cerut = pasul().diagnostic;
    if (e.target.value === cerut) { verificaDupa(() => true); return; }
    e.stopImmediatePropagation();
    $("fisa")._html = null;   // lista revine la ce era ales înainte
    gresit(cerut ? "Alege „" + REGULI.diagnostice.flatMap((g) => g.lista).find((d) => d.id === cerut).nume + "”." : "");
  }, true);

  // ---------------------------------------------------------------- Explicațiile, doar la nivelul Ușor

  const explica = () => stare && Motor.nivelul(REGULI, stare.nivel).explicatii;
  const FORME = EXPLICATII.termeni.map((x) => new RegExp("(?<!\\p{L})(?:" + x.cauta + ")(?!\\p{L})", "giu"));
  const butonLamurire = (cheie, text) => '<button type="button" class="termen" data-explica="' + curat(cheie) + '" data-cheie="x:' + curat(cheie) + '">' + curat(text) + "</button>";

  // Textul, cu termenii care se pot atinge. Fiecare o singură dată; unde se suprapun doi, rămâne cel mai lung.
  function cuTermeni(text) {
    if (!explica()) return curat(text);
    text = String(text);
    const gasite = FORME.flatMap((f, i) => Array.from(text.matchAll(f), (m) => ({ i: i, de: m.index, la: m.index + m[0].length, fel: EXPLICATII.felul(EXPLICATII.termeni[i], text, m.index, m.index + m[0].length) })))
      .sort((a, b) => (b.la - b.de) - (a.la - a.de) || a.de - b.de);
    const alese = [];
    gasite.forEach((x) => { if (alese.every((y) => x.la <= y.de || x.de >= y.la)) alese.push(x); });
    let html = "", loc = 0;
    const puse = new Set();
    alese.sort((a, b) => a.de - b.de).forEach((x) => {
      if (puse.has(x.i + x.fel)) return;
      puse.add(x.i + x.fel);
      html += curat(text.slice(loc, x.de)) + butonLamurire("termen:" + x.i + ":" + x.fel, text.slice(x.de, x.la));
      loc = x.la;
    });
    return html + curat(text.slice(loc));
  }

  // Intervalul normal și, dacă e cazul, în ce parte s-a ieșit din el.
  const cifra = (x) => x.toLocaleString("ro-RO");
  const normalul = (x) => "normal " + (x.arata || cifra(x.normal[0]) + "–" + cifra(x.normal[1]));
  const abaterea = (x, valoare) => valoare > x.normal[1] ? "crescut" : valoare < x.normal[0] ? "scăzut" : "";

  const listaLamuriri = (id, nume) => explica() ? '<button type="button" class="ce-inseamna" data-explica="lista:' + id + '" data-cheie="l:' + id + '" aria-label="Ce înseamnă? ' + nume + '">Ce înseamnă?</button>' : "";

  // Ce spun semnele pacientului deschis, fără să numească boala.
  function laAcestPacient() {
    const p = !$("ecran-joc").hidden && ales && Motor.gaseste(stare, ales);
    if (!p || p.final || p.operat || !p.caz.indiciu) return "";
    return '<h3>La acest pacient</h3><p>' + curat(p.stadiu ? "Starea s-a agravat, așa că nu mai aștepta toate investigațiile, ci hotărăște de ce are nevoie pacientul acum. Dacă, după o lovitură sau o plagă, respirația nu se aude pe o parte, montează întâi pleurostoma. Echilibrarea îți dă un răgaz, dar nu tratează boala. Dacă bănuiești o problemă la inimă sau la aortă, cheamă imediat specialistul și evită lichidele în cantitate mare, pentru că pot face rău." : p.caz.indiciu.context) + "</p>";
  }

  // Indiciul: un sfat despre pasul următor. Rămâne pe fișă cât e valabil.
  function indiciul(p) {
    const cate = Motor.nivelul(REGULI, stare.nivel).indicii;
    if (!cate || p.operat || p.final) return "";
    const ramase = cate - stare.indicii;
    return '<section class="indiciu" aria-label="Indiciu">' + (Motor.indiciuValabil(stare, p) ? '<p class="indiciu-text"><b>Indiciu.</b> ' + curat(p.indiciu.text) + "</p>" : "") +
      buton(p, { tip: "indiciu" }, "Cere un indiciu", ramase === 1 ? "Mai ai unul, din " + cate : "Mai ai " + ramase + " din " + cate + " pentru toată garda", true) + "</section>";
  }

  function lamurirea(cheie) {
    const [fel, id, aici] = cheie.split(":");
    const E = EXPLICATII;
    const cauze = (titlu, lista) => lista ? "<h3>" + titlu + "</h3><ul>" + lista.map((c) => "<li>" + curat(cuMare(c)) + "</li>").join("") + "</ul>" : "";
    const una = (nume, x) => ({ titlu: nume, html: "<p>" + curat(x.text) + "</p>" + (x.normal ? "<p>" + cuMare(normalul(x)) + ".</p>" : "") +
      cauze(x.loc ? "Ce poate durea aici" : "Poate apărea în", x.cauze) + cauze("Poate crește în", x.crescut) + cauze("Poate scădea în", x.scazut) +
      (x.pas ? "<h3>Ce urmează de obicei</h3><p>" + curat(x.pas) + "</p>" : "") + (x.cauze || x.pas ? laAcestPacient() : "") });
    if (fel === "termen" && aici) {   // „Fără gaz liber”, „de calibru normal”: nu e nimic de tratat aici
      const x = E.termeni[id];
      return { titlu: x.nume, html: "<p>" + curat(x.text) + "</p><h3>Aici</h3><p>" +
        (aici === "normal" ? "Rezultatul este normal." : aici === "neclar" ? "Imaginea nu este clară, dar asta nu înseamnă că totul este normal. Poate fi nevoie de altă investigație." : "Semnul lipsește. De obicei este o veste bună, dar nu exclude singură o boală.") + "</p>" + laAcestPacient() };
    }
    if (fel === "termen") return una(E.termeni[id].nume, E.termeni[id]);
    if (fel === "semn") return una(E.semne[id].nume, E.semne[id]);
    if (fel === "analiza") return una(id, E.analize[id]);
    if (fel === "stadii") return una("Stadiile", { text: E.stadii });
    const lista = (titlu, randuri) => ({ titlu: titlu, html: "<dl>" + randuri.map(([nume, text]) => "<div><dt>" + curat(nume) + "</dt><dd>" + curat(text) + "</dd></div>").join("") + "</dl>" });
    return {
      investigatii: () => lista("Investigațiile", Object.values(E.investigatii).map((x) => [x.nume, x.text])),
      consulturi: () => lista("Specialitățile", Object.keys(REGULI.consulturi).map((x) => [REGULI.consulturi[x], E.consulturi[x]])),
      diagnostic: () => lista("Diagnosticele", REGULI.diagnostice.flatMap((g) => g.lista).map((x) => [x.nume, E.diagnostice[x.id]])),
      decizie: () => lista("Deciziile", E.decizii.map((x) => [x.nume, x.text]))
    }[id]();
  }

  // Timpul se oprește cât se citește și pornește din nou la închidere, dacă mergea.
  let opritDeLamurire = false, deUnde = null;
  function deschideLamurirea(cheie, buton) {
    const x = lamurirea(cheie);
    $("lamurire").innerHTML = '<div class="lamurire-cap"><h2>' + curat(x.titlu) + '</h2><button type="button" class="secundar">Închide</button></div>' + x.html;
    $("lamurire").hidden = false;
    $("lamurire").scrollTop = 0;
    $("lamurire").querySelector("button").onclick = inchideLamurirea;
    deUnde = buton.dataset.cheie;
    $("lamurire").focus({ preventScroll: true });
    if (!$("ecran-joc").hidden && !pauza) { opritDeLamurire = true; puneP(true); }
  }
  function inchideLamurirea() {
    if ($("lamurire").hidden) return;
    const avea = $("lamurire").contains(document.activeElement);
    $("lamurire").hidden = true;
    const porneste = opritDeLamurire && pauza && stare && !$("ecran-joc").hidden;
    opritDeLamurire = false;
    if (porneste) puneP(false);
    const inapoi = avea && Array.from(document.querySelectorAll("[data-explica]")).find((b) => b.dataset.cheie === deUnde);
    if (inapoi) inapoi.focus({ preventScroll: true });
    if (inTutorial() && (pasul().apasa || "").startsWith("#lamurire")) verificaDupa(() => true);   // și cu tasta Escape
  }

  // ---------------------------------------------------------------- Final

  // Bibliografia unui pacient (js/surse.js). Linkurile cer internet și se deschid separat, ca debriefingul să rămână pe ecran.
  function sursele(p) {
    const lista = SURSE.ale(p.id, p.forma, p.prezentare);
    return lista.length ? '<details class="surse" id="surse-' + curat(p.id) + '"><summary>Surse (' + lista.length + ')</summary><ul>' + lista.map((x) =>
      "<li>" + curat(x.pentru) + ' <a href="' + curat(x.link) + '" target="_blank" rel="noopener noreferrer">' + curat(x.autori.replace(/\.$/, "") + ". " + x.titlu.replace(/\.$/, "") + (/\?$/.test(x.titlu) ? " " : ". ") + x.unde + (x.an ? ", " + x.an : "")) + "</a>" +
        (x.liber ? " <span>Text integral gratuit.</span>" : "") + "</li>").join("") + "</ul></details>" : "";
  }

  // Toate recoltările unui pacient, în ordine, ca să se vadă cum s-au schimbat valorile.
  function recoltarile(p) {
    if (!p.analize.length) return "";
    const cate = Math.max(...p.analize.map((x) => x.recoltari.length));
    return '<details class="surse"><summary>Analize (' + (cate === 1 ? "o recoltare" : cate + " recoltări") + ")</summary><ul>" + p.analize.map((x) =>
      "<li><b>" + curat(x.panou) + ", " + x.recoltari.map((r) => r.ora).join(", apoi ") + ".</b> " + curat(x.recoltari[0].valori.map((v, i) =>
        v.nume + " " + x.recoltari.map((r, k) => k === x.recoltari.length - 1 ? r.valori[i].valoare : doarCifra(r.valori[i])).join(", apoi ")).join("; ")) + ".</li>").join("") + "</ul></details>";
  }

  function deseneazaFinal(nota) {
    inchideLamurirea();
    const d = Motor.debriefing(stare);
    const verdict = { buna: "Decizie bună", riscanta: "Decizie riscantă", neutra: "De știut" };

    const deciziile = (lista) => lista.map((x) => '<article class="decizie"><span class="verdict ' + x.verdict + '">' + verdict[x.verdict] + "</span><div>" +
        "<h3>" + curat(x.nume + ": " + x.titlu.charAt(0).toLowerCase() + x.titlu.slice(1)) + "</h3><p>" + curat(x.text) + "</p>" +
        (x.noroc ? '<p class="noroc">Rezultat: ' + curat(x.noroc.charAt(0).toLowerCase() + x.noroc.slice(1)) + "</p>" : "") +
        '<button type="button" class="la-surse" data-surse="' + curat(x.pacient) + '" aria-label="Lecția și sursele, ' + curat(x.nume) + '">Lecția și sursele</button></div></article>').join("");
    const restul = d.decizii.slice(10), riscante = restul.filter((x) => x.verdict === "riscanta").length;
    const numar = (n) => n + (n % 100 > 19 ? " de " : " ");

    $("ecran-final").innerHTML =
      '<div class="final-cap"><div class="final-scor">' + d.scor + "<small> din 100</small></div><div>" +
      "<h1>Garda s-a încheiat la " + d.ora + "</h1>" +
      "<p>" + d.bilant + " " + (tutorial ? "Tutorial." : curat(cuMare(numeGarda(d.seed)) + ", nivel " + peMic(d.nivel)) + ".") + (d.indicii ? " Indicii cerute: " + d.indicii + "." : "") + "</p>" +
      "<p>Scorul judecă deciziile: la operație contează riscul asumat, nu norocul. După rezultatele reale ar fi fost " + d.scorRezultate + ".</p>" +
      '<p class="final-sari"><button type="button" class="la-surse" data-sari="final-pacienti">Vezi pacienții</button> <button type="button" class="la-surse" data-sari="garda-noua">' + (tutorial ? "Mergi mai departe" : "Raportul și altă gardă") + "</button></p></div></div>" +
      (nota ? '<p class="nota" role="status">' + curat(nota) + "</p>" : "") +
      (tutorial ? '<div class="ghid ghid-final"><p><b>Ai terminat tutorialul.</b> Așa arată sfârșitul oricărei gărzi. Întâi vezi deciziile care au contat, apoi, la fiecare pacient, ce avea, câte puncte ai luat, lecția cazului și sursele ei.</p>' +
        "<p>Apendicita nu a luat toate punctele, pentru că pacientul s-a agravat cât a așteptat. O gardă adevărată ține 24 de ore, iar pacienții vin și câte doi odată. Acolo timpul nu se mai oprește singur: la o noutate doar încetinește, deci apasă Pauză când vrei să citești. Începe cu nivelul Ușor.</p></div>" : "") +

      "<h2>Deciziile care au contat</h2>" +
      '<p class="explicatie">Verdictul judecă riscul pe care l-ai acceptat, nu rezultatul. O decizie riscantă poate ieși bine, iar una bună poate ieși prost.</p>' +
      deciziile(d.decizii.slice(0, 10)) + (restul.length ? '<details class="restul"><summary>Vezi și ' + (restul.length === 1 ? "ultima observație" : "celelalte " + numar(restul.length) + "observații") +
        (riscante ? ", dintre care " + (riscante === 1 ? "una riscantă" : riscante + " riscante") : "") + "</summary>" + deciziile(restul) + "</details>" : "") +

      '<h2 id="final-pacienti" tabindex="-1">Pacienții</h2>' +
      '<p class="explicatie">La fiecare pacient găsești lecția cazului și sursele ei, cu linkuri. Sursele susțin partea medicală; punctele, șansele de agravare și riscurile la operație sunt reguli ale jocului. Riscul de complicații este pentru cei care supraviețuiesc operației.</p>' +
      '<div class="tabel" tabindex="0" role="region" aria-label="Rezultatele pacienților"><table><thead><tr><th scope="col">Pacient</th><th scope="col">Rezultat</th><th scope="col">Evoluție</th><th scope="col">Puncte</th></tr></thead><tbody>' +
      d.pacienti.map((p) => "<tr><td><strong>" + curat(p.nume) + "</strong><small>" + curat(p.diagnostic) + ", " + p.varsta + " ani, sosire " + p.sosire + "</small>" +
        "<small>Prezumtiv: " + (p.prezumtive.length ? p.prezumtive.map((x) => curat(x.nume) + " (" + x.ora + ")").join(", apoi ") +
          { corect: ", corect", incomplet: ", incomplet", gresit: ", greșit" }[p.nivelDiagnostic] : "nestabilit") + "</small>" +
        p.consulturi.map((x) => "<small>Consult " + peMic(x.nume) + " " + x.ora + ": " + (x.preluat ? "preluat" : "nu preia") + "</small>").join("") +
        p.rezultate.map((x) => "<small>" + numeRezultat(x) + " " + Motor.ora(stare, x.minut) + ": " + cuTermeni(x.imagine) + (x.concludent ? "" : " (neconcludent)") + "</small>").join("") +
        p.ecg.map((x) => "<small>ECG " + Motor.ora(stare, x.cerut) + ": " + cuTermeni(x.text) + "</small>").join("") + recoltarile(p) + "</td>" +
        "<td>" + curat(p.rezultat) +
          (p.risc ? "<small>Risc asumat: deces " + p.risc.deces + ", complicații " + p.risc.complicatii + ". Minimul cazului: " + p.risc.decesMinim + ", " + p.risc.complicatiiMinim + ".</small>" : "") + (explica() ? "<small>" + curat(EXPLICATII.diagnostice[p.id]) + "</small>" : "") + "<small>" + cuTermeni(p.lectie) + "</small>" + sursele(p) + "</td>" +
        "<td>" + (p.agravari.map((a) => a.ora + " " + a.stadiu.toLowerCase() + " (risc " + Math.round(a.sansa * 100) + "% în " + REGULI.intervalEvolutie + " min)").join("<br>") || "Fără agravare") + "</td>" +
        '<td class="cifra">' + String(Math.round(p.puncte * p.gravitate * 100) / 100).replace(".", ",") + " din " + p.gravitate + "</td></tr>").join("") +
      "</tbody></table></div>" +
      '<div class="final-butoane"><button type="button" class="principal" id="garda-noua">' + (tutorial ? "Joacă prima gardă, nivel ușor" : "Gardă nouă") + "</button>" +
      '<button type="button" class="secundar" id="aceeasi-garda">' + (tutorial ? "Reia tutorialul" : "Reia aceeași gardă") + "</button>" +
      (tutorial ? "" : '<button type="button" class="secundar" id="raport">' + (poateTrimite() ? "Trimite raportul" : "Descarcă raportul") + "</button>") +
      '<button type="button" class="secundar" id="la-start">Înapoi la început</button></div>';

    $("ecran-final").querySelectorAll("[data-sari]").forEach((b) => { b.onclick = () => {
      $(b.dataset.sari).scrollIntoView({ block: "start" });
      $(b.dataset.sari).focus({ preventScroll: true });
    }; });
    $("ecran-final").querySelectorAll("[data-surse]").forEach((b) => { b.onclick = () => {
      const s = $("surse-" + b.dataset.surse);
      s.open = true;
      s.closest("tr").scrollIntoView({ block: "start" });
      s.querySelector("summary").focus({ preventScroll: true });
    }; });

    const acelasiNivel = stare.nivel;
    $("garda-noua").onclick = () => porneste(seedNou(), acelasiNivel);
    $("aceeasi-garda").onclick = tutorial ? pornesteTutorialul : () => porneste(d.seed, acelasiNivel);
    if (!tutorial) $("raport").onclick = () => daRaportul(d);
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

  // Instrucțiunile au adresa lor (#instructiuni), ca butonul „înapoi” al telefonului să le închidă.
  const INSTRUCTIUNI_LA = "#instructiuni";
  function urmeazaAdresa() {
    const cere = location.hash === INSTRUCTIUNI_LA;
    if ($(cere ? "ecran-start" : "ecran-instructiuni").hidden) return;
    arata(cere ? "ecran-instructiuni" : "ecran-start");
    window.scrollTo(0, 0);
  }
  window.addEventListener("hashchange", urmeazaAdresa);
  $("la-instructiuni").addEventListener("click", () => { if (location.hash === INSTRUCTIUNI_LA) urmeazaAdresa(); });
  urmeazaAdresa();

  $("niveluri").addEventListener("change", (e) => {
    nivel = e.target.value;
    pastreaza(NIVEL, nivel);
    deseneazaGardaZilei();
  });
  $("formular-start").addEventListener("submit", (e) => {
    e.preventDefault();
    porneste($("seed").value.trim() || seedNou());
  });
  // Cu o explicație deschisă, butonul scrie „Continuă”, deci o închide și pornește timpul.
  function schimbaPauza() {
    const citea = !$("lamurire").hidden;
    inchideLamurirea();
    puneP(citea ? false : !pauza);
  }
  $("pauza").addEventListener("click", schimbaPauza);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") inchideLamurirea();
    if ($("ecran-joc").hidden || e.repeat || e.target.tagName === "SELECT" || e.ctrlKey || e.altKey || e.metaKey) return;
    const v = [...REGULI.viteze, SALT][Number(e.key) - 1];
    if (tutorial) {   // ca apăsarea pe buton, ca să fie verificată la fel
      const b = e.key.toLowerCase() === "p" ? $("pauza") : v && $("viteze").querySelector('[data-viteza="' + v + '"]');
      if (b) b.click();
      return;
    }
    if (e.key.toLowerCase() === "p") schimbaPauza();
    if (v) puneViteza(v);
  });
  $("viteze").addEventListener("click", (e) => {
    const b = e.target.closest("[data-viteza]");
    if (b) puneViteza(b.dataset.viteza === SALT ? SALT : Number(b.dataset.viteza));
  });
  $("lista-pacienti").addEventListener("click", (e) => {
    const b = e.target.closest("[data-pacient]");
    if (!b) return;
    deschideFisa(b.dataset.pacient);
  });
  $("fisa").addEventListener("change", (e) => {
    if (!e.target.matches("[data-diagnostic]")) return;
    stingeVazutele();
    Motor.executa(stare, { tip: "diagnostic", pacient: ales, diagnostic: e.target.value });
    salveazaPartida();
    deseneaza();
  });
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-explica]");
    if (b) deschideLamurirea(b.dataset.explica, b);
  });
  $("fisa").addEventListener("click", (e) => {
    const r = e.target.closest("[data-rubrica], [data-noutati]");
    if (r) {
      const tinta = r.dataset.rubrica ? $("r-" + r.dataset.rubrica) : $("fisa").querySelector(".proaspat");
      (r.dataset.rubrica ? tinta.querySelector("h3") : tinta).focus({ preventScroll: true });   // și tastatura ajunge acolo
      tinta.scrollIntoView({ behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });
      return;
    }
    const b = e.target.closest("[data-ordin]");
    if (!b) return;
    const ordin = Object.assign({ pacient: ales }, JSON.parse(b.dataset.ordin));
    if (ordin.tip === "externeaza" && !confirm("Externezi pacientul " + Motor.gaseste(stare, ales).nume + "? Nu mai poate fi adus înapoi.")) return;
    stingeVazutele();
    Motor.executa(stare, ordin);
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
  $("critici").addEventListener("click", () => deschideFisa($("critici").dataset.pacient));
  window.addEventListener("scroll", () => { if (stare && !$("ecran-joc").hidden) arataAntetul(); }, { passive: true });
  window.addEventListener("resize", () => { if (stare && !$("ecran-joc").hidden) { masoaraBara(); arataAntetul(); } });
  $("iesire").addEventListener("click", () => {
    if (salveazaPartida() || confirm("Garda nu poate fi păstrată pe acest dispozitiv. Dacă ieși, se pierde. Ieși oricum?")) laStart();
  });
  $("la-tutorial").addEventListener("click", pornesteTutorialul);
  $("garzi-jucate").addEventListener("click", (e) => {
    const b = e.target.closest("[data-garda]");
    if (!b) return;
    const garda = (citeste(GARZI) || [])[Number(b.dataset.garda)];
    const refacuta = garda && reia(garda.salvare);
    if (refacuta) {
      stare = refacuta;
      deseneazaFinal(Motor.scor(stare) === garda.scor ? "" : "La sfârșitul gărzii, scorul a fost " + garda.scor + " din 100. Regulile jocului s-au schimbat de atunci, iar ce vezi aici este socotit după cele de acum.");
    } else {
      $("garda-veche").hidden = false;
      $("garda-veche").textContent = "Debriefingul acestei gărzi nu mai poate fi refăcut: cazurile sau regulile s-au schimbat de atunci.";
    }
  });
  // Dacă jocul nu mai e pe ecran, garda intră în pauză și se păstrează.
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && !$("ecran-start").hidden) deseneazaGardaZilei();   // poate a trecut de miezul nopții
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
