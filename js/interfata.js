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
  let repede = false;        // ceasul merge acum în salt, cerut de jucător sau pornit singur peste orele goale
  let amanat = false;        // jucătorul a ales altă viteză într-o oră goală: timpul nu mai sare până la următorul eveniment
  let atins = 0;             // ultima atingere sau tastă; cât umblă jucătorul prin joc, timpul nu sare singur
  const SALT = "salt", SALT_MINUTE = 4, SALT_MS = 50;   // cam 80 de minute de gardă pe secundă; se poate opri cu Pauză
  let nivel = "mediu";       // cel ales la început; REGULI.niveluri
  let vazute = new Set();    // rezultatele care au stat pe ecran cât să fie citite; celelalte se anunță în listă și se țin minte la salvare
  let stinse = new Set();    // cele văzute mai demult: nu mai sunt evidențiate în fișă
  let locuri = {};           // unde a rămas fișa fiecărui pacient: { y, stadiu, fila }
  let vedere = "lista";      // pe telefon: lista, fisa, resurse (spitalul), jurnal
  let fila = "fisa";         // pe telefon, partea fișei care se vede: fisa sau rezultate
  let foaie = null;          // foaia deschisă peste fișă: investigatii, consulturi, diagnostic, decizie
  let regiuni = ["torace"];  // regiunile bifate la radiografii
  let dinDecizie = false;    // foaia de diagnostic a fost deschisă din cea de decizie
  let grupAles = null;       // grupul de diagnostice ales
  let prima = false;         // e prima dată când garda aceasta e începută pe acest dispozitiv?
  let tutorial = null;       // { pas, deLa }, cât merge tutorialul; garda lui nu se păstrează

  // ---------------------------------------------------------------- Pornire

  function erori() {
    if (typeof CAZURI === "undefined") return ["Fișierul nu poate fi citit. De obicei lipsește o virgulă, o ghilimea sau o acoladă."];
    if (typeof REGULI === "undefined") return ["Fișierul js/reguli.js nu poate fi citit."];
    return Motor.verificaCazuri(CAZURI, REGULI);
  }

  const cuMare = (text) => text.charAt(0).toUpperCase() + text.slice(1);
  const seedNou = (scurta) => (scurta ? REGULI.gardaScurta.cod : "") + String(10000 + Math.floor(Math.random() * 90000));
  const eScurta = (seed) => Motor.eScurta(REGULI, seed);

  // Garda zilei: seed-ul este data din România, deci toți cei care joacă în aceeași zi au aceiași pacienți.
  const seedulZilei = () => CLASAMENT.ziua();
  function numeGarda(seed) {
    const z = /^(\d{4})-(\d\d)-(\d\d)$/.exec(seed);
    return z ? "garda zilei, " + new Date(z[1], z[2] - 1, z[3]).toLocaleDateString("ro-RO", { day: "numeric", month: "long", year: "numeric" }) : (eScurta(seed) ? "garda scurtă, " : "") + "codul " + seed;
  }
  // Gărzile salvate înainte de niveluri erau toate de nivel obișnuit.
  const cuNivel = (salvare) => ", nivel " + peMic(Motor.nivelul(REGULI, salvare.nivel).nume);
  function deseneazaNivelurile() {
    $("niveluri").innerHTML = '<legend class="doar-auzit">Nivelul</legend>' + REGULI.niveluri.map((x) =>
      '<label><input type="radio" name="nivel" value="' + curat(x.id) + '"' + (x.id === nivel ? " checked" : "") + "><span>" + curat(x.nume) + "</span></label>").join("");
    descrieNivelul();
  }
  function descrieNivelul() {
    const deAcum = Motor.nivelul(REGULI, nivel);
    $("nivel-descriere").textContent = deAcum.descriere;
    $("ore-scurta").textContent = Motor.ora({ reguli: REGULI }, 0) + "–" + Motor.ora({ reguli: REGULI }, REGULI.gardaScurta.durataGarda) + ", nivel " + peMic(deAcum.nume);
    const g = REGULI.gardaScurta, x = g.niveluri[nivel], [min, max] = (x || g).pacientiPeGarda;
    $("despre-scurta").textContent = "Pentru când nu ai timp de o gardă întreagă: " + (min === max ? max : min + " sau " + max) + " pacienți" + (x ? ", dintre care " + Math.round(x.capcane * max) + " nu arată ca în carte" : "") +
      ", la nivelul ales, în cam " + Math.round(g.durataGarda * REGULI.secundePerMinut / 60) + " minute la viteza 1×. Regulile sunt aceleași, dar scorul nu intră în clasament.";
  }
  function deseneazaGardaZilei() {
    const azi = seedulZilei();
    const jucate = (citeste(GARZI) || []).filter((g) => g.salvare.seed === azi && Motor.nivelul(REGULI, g.salvare.nivel).id === nivel);
    const activ = !!CLASAMENT.adresa, salvata = citeste(PARTIDA);
    const inLucru = aceeasi(salvata, azi, nivel), inceputa = dejaInceputa(azi, nivel), veche = jucate[jucate.length - 1];
    $("data-zilei").textContent = numeGarda(azi).replace("garda zilei, ", "").replace(/ \d{4}$/, "") + ", nivel " + peMic(Motor.nivelul(REGULI, nivel).nume);
    $("garda-zilei").innerHTML = "<p>" +
      (veche ? "Scorul tău" + (veche.prima === false ? "" : " la prima încercare") + ", la acest nivel: <b>" + veche.scor + " din 100</b>."
        : inLucru ? "Ai început-o deja și o poți continua." + (activ && salvata.prima !== false ? " Dacă o iei de la capăt, nu mai intră în clasament." : "")
        : inceputa ? "Ai început-o deja o dată" + (activ ? ", deci o nouă încercare nu mai intră în clasament" : "") + ". O poți juca pentru tine."
        : "Toți cei care o joacă azi la același nivel primesc aceiași pacienți, la aceleași ore. " + (activ ? "Contează prima gardă începută, terminată până la 23:59." : "Puteți compara scorurile.")) + "</p>" +
      (activ && !inceputa ? campulNumelui("nume-zilei") : "") +
      '<button type="button" id="joaca-zilei" class="' + (inceputa ? "secundar" : "actiune") + ' mare">' + (inLucru ? "Ia-o de la capăt" : inceputa ? "Joac-o din nou" : "Începe garda zilei") + "</button>" + (activ ? '<div class="clasament" id="clasament-zilei" aria-live="polite"></div>' : "");
    $("joaca-zilei").onclick = inceputa || !activ ? () => porneste(seedulZilei()) : pornesteCuNume;
    if (activ) aducClasamentul("clasament-zilei", nivel, "azi");
  }

  // Tema: cea a telefonului, dacă jucătorul nu alege alta. Nu ține de ora din gardă, ca ecranul să nu se schimbe în timpul jocului.
  const TEMA = "garda.tema", TEME = [["auto", "auto", "Tema: automată"], ["zi", "soare", "Tema: luminoasă"], ["noapte", "luna", "Tema: întunecată"]];
  const intuneric = matchMedia("(prefers-color-scheme: dark)");
  function punTema() {
    const aleasa = TEME.find((x) => x[0] === citeste(TEMA)) || TEME[0], noapte = aleasa[0] === "noapte" || aleasa[0] === "auto" && intuneric.matches;
    if (noapte) document.documentElement.dataset.tema = "noapte"; else delete document.documentElement.dataset.tema;
    document.querySelector('meta[name="theme-color"]').content = noapte ? "#071613" : "#0f332d";
    $("tema").innerHTML = pictograma(aleasa[1], 21) + aleasa[2];
  }

  function pregatesteStart() {
    $("text-instructiuni").innerHTML = INSTRUCTIUNI(REGULI, CAZURI, !!CLASAMENT.adresa);
    [["la-tutorial", "porneste", "Tutorial"], ["la-instructiuni", "carte", "Instrucțiuni"], ["alta-garda", "cod", "Altă gardă"], ["garzile-tale", "istoric", "Gărzile tale"]].forEach(([id, semn, nume]) => { $(id).innerHTML = pictograma(semn, 23) + nume; });
    const pastrat = citeste(NIVEL);
    if (REGULI.niveluri.some((x) => x.id === pastrat)) nivel = pastrat;
    punTema();
    deseneazaNivelurile();
    deseneazaStartul();
  }

  // ---------------------------------------------------------------- Păstrarea partidei, în browser

  const SARE = "garda.sare", FACUT = "garda.tutorial", NIVEL = "garda.nivel", PARTIDA = "garda.partida", GARZI = "garda.garzi", GARZI_PASTRATE = 20;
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
    const ramase = sositi().flatMap((p) => p.final ? [] : cheileRezultatelor(p)).filter((x) => !vazute.has(x));
    const pastrata = pastreaza(PARTIDA, Object.assign(Motor.salveaza(stare), { prima: prima, necitite: ramase }));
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
    const salvata = citeste(PARTIDA), garzi = citeste(GARZI) || [];
    $("partida-salvata").hidden = !salvata;
    if (salvata) {
      const refacuta = reia(salvata);
      if (refacuta) {
        const asteapta = Motor.grupele(refacuta).asteapta, critici = asteapta.filter((p) => p.stadiu === 2).length;
        $("partida-salvata").innerHTML = '<button type="button" class="continua" id="continua"><span class="continua-ora">' + Motor.ora(refacuta, refacuta.minut) + "</span><span><b>Continuă garda</b><small>" +
          (asteapta.length ? cat(asteapta.length, "pacient te așteaptă", "pacienți te așteaptă") + (critici ? (critici === asteapta.length ? critici === 1 ? " și este critic" : ", toți critici" : critici === 1 ? ", unul este critic" : ", " + critici + " sunt critici") : "") : "Nu te așteaptă nimeni acum") +
          "</small><small>" + curat(cuMare(numeGarda(salvata.seed)) + cuNivel(salvata)) + "</small></span>" + pictograma("inainte") + "</button>";
        $("continua").onclick = () => incepe(reia(citeste(PARTIDA)) || refacuta, true, false, salvata.prima !== false, salvata.necitite);
      } else {
        $("partida-salvata").innerHTML = '<p class="card"><strong>Garda începută nu mai poate fi continuată.</strong> Cazurile sau regulile s-au schimbat de atunci. O poți relua de la început, cu codul ' + curat(salvata.seed) + ".</p>";
      }
    }
    deseneazaGardaZilei();
    $("invita-tutorial").hidden = !!(citeste(FACUT) || garzi.length || salvata);
    $("garzile-tale").hidden = !garzi.length;
    desface("garzile-tale", false);
    desface("alta-garda", false);
    $("garzi-jucate").innerHTML = "<h2>Gărzile tale</h2><ul>" + garzi.map((g, i) =>
      '<li><button type="button" data-garda="' + i + '"><b>' + g.scor + "</b><span>" + curat(/^\d{4}-/.test(g.salvare.seed) ? cuMare(numeGarda(g.salvare.seed)) : g.data + ", " + numeGarda(g.salvare.seed)) + "<small>" + curat(cuMare(cuNivel(g.salvare).slice(2))) + ". " +
      cat(g.pacienti, "pacient", "pacienți") + ", " + (g.decese === 1 ? "un deces" : cat(g.decese, "deces", "decese")) + "</small></span>" + pictograma("inainte", 20) + "</button></li>").join("") + '</ul><p class="nota" id="garda-veche" hidden></p>';
  }
  // „Altă gardă” și „Gărzile tale” se deschid sub scurtături.
  function desface(id, da) {
    const loc = $($(id).getAttribute("aria-controls"));
    $(id).setAttribute("aria-expanded", da);
    loc.hidden = !da;
    if (da) loc.scrollIntoView({ block: "nearest" });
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

  // Singura ieșire din gardă, de oriunde ar fi cerută: dacă browserul nu o poate păstra, se întreabă întâi.
  function iesi() {
    if (!salveazaPartida() && !confirm("Garda nu poate fi păstrată pe acest dispozitiv. Dacă ieși, se pierde. Ieși oricum?")) return;
    if ($("tura").open) $("tura").close();
    laStart();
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

  function incepe(noua, inPauza, cuTutorial, ePrima, ramase) {
    stare = noua;
    prima = !!ePrima;
    tutorial = cuTutorial ? { pas: 0, deLa: 0 } : null;
    $("ghid").hidden = !tutorial;
    $("ecran-joc").classList.toggle("in-tutorial", !!tutorial);
    $("iesire").textContent = tutorial ? "Ieși din tutorial" : "Salvează și ieși";
    ales = null;
    vedere = "lista";
    fila = "fisa";
    foaie = null;
    regiuni = ["torace"];
    vitezeDeschise = false;
    deschise.clear();
    $("ultimul").hidden = true;
    // La o gardă reluată, rămâne nou doar ce nu fusese citit.
    vazute = new Set(stare.pacienti.flatMap(cheileRezultatelor).filter((x) => !(ramase || []).includes(x)));
    stinse = new Set(vazute);
    locuri = {};
    partiVazute.clear();
    $("nesalvat").hidden = true;
    $("anunt").textContent = "";
    $("seed-curent").textContent = stare.seed;
    $("nivel-curent").textContent = Motor.nivelul(REGULI, stare.nivel).nume;
    arata("ecran-joc");
    tineInapoi();
    amanat = false;
    atins = Date.now();
    puneViteza(1);
    if (inPauza) puneP(true);
    salveazaPartida();
    if (laSchimb()) deschideTura();   // cine a ieșit la schimbul de tură găsește același bilanț
    else if (inPauza && !tutorial && sositi().length) deschideReluarea();
  }

  // Schimbul de tură: garda se oprește la un bilanț scurt. Închis cu Escape sau cu „înapoi”, timpul rămâne pe pauză.
  const laSchimb = () => !tutorial && Motor.tura(stare);
  function deschideTura() {
    const t = laSchimb(), rand = (nume, n, detalii) => n ? "<li><span>" + nume + (detalii ? " <small>" + detalii + "</small>" : "") + "</span><b>" + n + "</b></li>" : "";
    if (!pauza) puneP(true);
    inchideLamurirea();
    const pastrata = salveazaPartida();
    $("tura").innerHTML = '<h2 id="t-tura">' + (["Prima tură", "A doua tură"][t.numar - 1] || "Tura a " + t.numar + "-a") + ' <span class="intreg">s-a încheiat</span></h2><p>Este ora ' + t.ora + ". Mai sunt " + cat(t.ramase / 60, "oră", "ore") + " de gardă.</p>" +
      (t.scor === null ? '<p class="tura-scor"><span>Niciun caz încheiat până acum, deci nu ai încă un scor.</span></p>'
        : '<p class="tura-scor"><b>' + t.scor + "</b><span>din 100, " + (t.incheiate === 1 ? "la singurul caz încheiat" : "la cele " + cat(t.incheiate, "caz încheiat", "cazuri încheiate")) + " până acum</span></p>") +
      "<ul>" + rand("Cazuri încheiate", t.incheiate, t.decese ? "dintre care " + cat(t.decese, "deces", "decese") : "") + rand("Așteaptă decizia ta", t.asteapta, t.critici ? (t.critici === 1 ? "unul critic" : t.critici + " critici") : "") +
      rand("În lucru", t.lucru) + rand("Sub supraveghere", t.supraveghere) + "</ul>" +
      (pastrata ? "" : '<p class="nesalvat">' + $("nesalvat").textContent + "</p>") +
      (pastrata ? '<p class="nota">' + (t.incheiate && t.asteapta + t.lucru + t.supraveghere ? "Ceilalți pacienți vor intra și ei în scorul final. " : "") + "Poți face o pauză: garda se păstrează și o continui de aici când vrei.</p>" : "") +
      '<div class="tura-butoane"><button type="button" class="actiune mare" id="tura-continua">Continuă garda</button><button type="button" class="secundar mare" id="tura-iesi">Salvează și ieși</button></div>';
    $("tura-continua").onclick = () => { $("tura").close(); puneP(false); };
    $("tura-iesi").onclick = iesi;
    if (!$("tura").open) $("tura").showModal();
    $("tura").scrollTop = 0;
  }

  // La întoarcerea într-o gardă începută: cine așteaptă, ce se făcea și ce rezultate nu au fost citite. Folosește fereastra bilanțului.
  // Nu spune nimic în plus față de listă și de jurnal. Timpul stă până alege jucătorul; închisă altfel, rămâne pe pauză.
  function deschideReluarea() {
    const g = Motor.grupele(stare), ramase = stare.reguli.durataGarda - stare.minut, [h, min] = [Math.floor(ramase / 60), ramase % 60];
    const titlu = (text, n) => "<h3>" + text + " <span>" + n + "</span></h3>";
    const rand = (p, text, detalii) => '<li><button type="button" class="reia-rand' + (p.stadiu === 2 ? " critic" : "") + '" data-reia="' + curat(p.id) + '"><span><b>' + curat(p.nume) + "</b> " + (p.stadiu ? eticheta(p) : "") + (areNoutati(p) ? semnNou("Rezultat nou") : "") + "</span>" +
      "<span>" + curat(text) + "</span>" + (detalii ? "<small>" + curat(detalii) + "</small>" : "") + "</button></li>";
    // Ultima însemnare despre pacient, fără numele lui, care e deja deasupra.
    const ultima = (p) => {
      const e = stare.jurnal.filter((x) => x.pacient === p.id).pop();
      return e ? "Ultima însemnare, " + ora(e.minut) + ": " + peMic(e.text.replace(p.nume, "").replace(/^(?:, \d+ (?:de )?ani,|:)?\s*/, "")) : "";
    };
    const noi = g.supraveghere.filter(areNoutati), altii = g.supraveghere.filter((p) => !areNoutati(p));
    $("tura").innerHTML = '<h2 id="t-tura">Ai rămas la ora ' + ora(stare.minut) + "</h2><p>Mai " + (h === 1 || !h && min === 1 ? "este " : "sunt ") + (h ? cat(h, "oră", "ore") + (min ? " și " : "") : "") + (min ? cat(min, "minut", "minute") : "") + " de gardă. Timpul stă până îl pornești.</p>" +
      (g.asteapta.length ? titlu("Așteaptă decizia ta", g.asteapta.length) + "<ul>" + g.asteapta.map((p) => rand(p, p.motiv, ultima(p))).join("") + "</ul>" : "<p><strong>Nu te așteaptă nimeni acum.</strong> " + urmatorul() + "</p>") +
      (g.lucru.length ? titlu("În lucru", g.lucru.length) + "<ul>" + g.lucru.map((p) => rand(p, ceFace(p))).join("") + "</ul>" : "") +
      (g.supraveghere.length ? titlu("Sub supraveghere", g.supraveghere.length) + (noi.length ? "<ul>" + noi.map((p) => rand(p, ceFace(p))).join("") + "</ul>" : "") +
        (altii.length ? "<p>" + (noi.length ? "Ceilalți: " : "") + curat(altii.map((p) => p.nume).join(", ")) + "</p>" : "") : "") +
      '<div class="tura-butoane doua"><button type="button" class="actiune mare" id="reia-timpul">Pornește timpul</button><button type="button" class="secundar mare" id="reia-pauza">Rămân pe pauză</button></div>';
    $("tura").querySelectorAll("[data-reia]").forEach((b) => { b.onclick = () => { $("tura").close(); deschideFisa(b.dataset.reia); }; });
    $("reia-timpul").onclick = () => { $("tura").close(); puneP(false); };
    $("reia-pauza").onclick = () => $("tura").close();
    $("tura").showModal();
    $("tura").scrollTop = 0;
  }

  function alegeViteza(valoare) {
    amanat = valoare !== SALT && Motor.nimeniDeTratat(stare);
    puneViteza(valoare);
  }
  // Alegerea unei viteze pornește și timpul, dacă era pe pauză. Cât e deschisă o explicație, timpul nu merge, deci ea se închide.
  function puneViteza(valoare) {
    inchideLamurirea();
    vitezeDeschise = false;
    viteza = valoare;
    pornesteCeasul();
    puneP(false);
  }
  // Peste orele fără niciun pacient de tratat, timpul sare singur. Se oprește din panoul Spital, cu Pauză sau alegând o viteză.
  const LINISTE_MS = 2500;
  const sareSingur = () => !tutorial && !amanat && !foaie && citeste(SARE) !== false && Date.now() - atins > LINISTE_MS && Motor.nimeniDeTratat(stare) && !sositi().some(necitite);
  function pornesteCeasul() {
    clearInterval(ceas);
    repede = viteza === SALT || sareSingur();
    ceas = setInterval(bate, repede ? SALT_MS : REGULI.secundePerMinut * 1000 / viteza);
  }

  function bate() {
    if (pauza || !stare || stare.incheiata || (tutorial && !timpulCurge())) return;
    if (repede !== (viteza === SALT || sareSingur())) {
      pornesteCeasul();
      if (!repede) { deseneaza(); return; }
    }
    // Sângele dat la echilibrare se scrie în jurnal, dar nu oprește timpul: ține de un ordin deja dat.
    const evenimente = () => stare.jurnal.filter((e) => e.fel !== "ordin").length + stare.pacienti.filter((p) => p.atentie).length;
    // Un pacient nou sau un rezultat nou: imagini, analize, ECG.
    const noutati = () => stare.jurnal.filter((e) => e.fel === "sosire" || e.fel === "analize").length + stare.pacienti.reduce((t, p) => t + p.rezultate.length, 0);
    const inainte = evenimente(), noutatiInainte = noutati();
    const deschis = fisaDeschisa(), stiute = deschis ? cheileRezultatelor(deschis) : [], scrise = stare.jurnal.length;
    let ramase = repede ? SALT_MINUTE : 1;
    do Motor.avanseaza(stare); while (--ramase && !stare.incheiata && evenimente() === inainte && !laSchimb());
    if (stare.incheiata) {
      clearInterval(ceas);
      lasaEcranulTreaz(false);
      const intra = poateIntra();
      const pastrata = pastreazaGarda(Motor.debriefing(stare));
      deseneazaFinal(pastrata ? "" : "Garda nu a putut fi păstrată pe acest dispozitiv. Dacă vrei să o ai și mai târziu, descarcă raportul înainte să închizi jocul.");
      if (intra) laClasament(intra);
      else if (CLASAMENT.adresa && !tutorial && eGardaZilei(stare.seed)) {   // rejucată: se vede scorul de acum, dar contează cel inițial
        const intai = (citeste(GARZI) || []).slice(1).reverse().find((g) => aceeasi(g.salvare, stare.seed, stare.nivel) && g.prima !== false);
        document.querySelector("#ecran-final .final-cap").insertAdjacentHTML("beforeend", '<p class="nota">În clasament contează doar prima gardă începută' + (intai ? ", la care ai avut <b>" + intai.scor + " din 100</b>" : "") + ". Pe aceasta ai jucat-o pentru tine.</p>");
      }
      return;
    }
    // În fișa deschisă, rezultatele deja citite nu mai sunt evidențiate când vine altul.
    if (deschis && cheileRezultatelor(deschis).some((x) => !stiute.includes(x))) stingeVazutele();
    // Pentru cititoarele de ecran: doar ce s-a întâmplat acum, nu tot jurnalul.
    const scris = stare.jurnal.length > scrise;
    if (scris) $("anunt").textContent = stare.jurnal.slice(scrise).map((e) => e.text).join(" ");
    const nou = evenimente() !== inainte;
    const lenta = noutati() !== noutatiInainte ? REGULI.vitezaLaNoutati : 1;
    if (nou) amanat = false;
    if (repede ? nou : stare.minut % 10 === 0) salveazaPartida();
    if (tutorial) {
      deseneaza();
      urmatorulPas();   // în tutorial, timpul merge până se întâmplă ce așteaptă pasul
    } else if (nou && (viteza === SALT || viteza > lenta)) {
      puneViteza(lenta);   // s-a întâmplat ceva: încetinește, până când jucătorul alege altă viteză
    } else {
      deseneaza();
    }
    if (scris) anuntaUltimul();
    if (laSchimb()) deschideTura();
  }

  function puneP(valoare) {
    if (valoare && viteza === SALT) { viteza = 1; pornesteCeasul(); }   // după pauză, saltul nu continuă singur
    pauza = valoare;
    lasaEcranulTreaz(!pauza);
    $("ecran-joc").classList.toggle("in-pauza", pauza);
    pune($("pauza"), pictograma(pauza ? "porneste" : "pauza", 24) + "<span>" + (pauza ? "Continuă" : "Pauză") + "</span>");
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
  // Stadiul: trei trepte și cuvântul, ca să nu țină doar de culoare.
  const trepte = (n) => '<svg class="trepte" aria-hidden="true" width="15" height="13" viewBox="0 0 15 13">' + [0, 1, 2].map((i) =>
    '<rect x="' + i * 5.5 + '" y="' + (8 - i * 4) + '" width="4" height="' + (5 + i * 4) + '" rx="1.2"' + (i > n ? ' opacity=".35"' : "") + "/>").join("") + "</svg>";
  const eticheta = (p) => '<span class="stadiu s' + p.stadiu + '">' + (p.stadiu < 3 ? trepte(p.stadiu) : "") + Motor.STADII[p.stadiu] + "</span>";
  const progres = (de, la) => '<span class="progres"><i style="width:' + Math.round(100 * Math.max(0, Math.min(1, (stare.minut - de) / Math.max(1, la - de)))) + '%"></i></span>';

  // Fiecare rezultat sosit are o cheie; „nou” înseamnă că jucătorul nu l-a văzut încă în fișă.
  const cheieImagine = (p, i) => p.id + ":imagine:" + i;
  const cheieECG = (p, i) => p.id + ":ecg:" + i;
  const cheieAnalize = (p, a) => p.id + ":" + a.panou + ":" + a.gata;
  // Doar ultima recoltare a fiecărui panou este pe ecran; cea pe care a înlocuit-o nu mai poate fi citită, deci nu mai e nouă.
  const analizeleDeAcum = (p) => p.analize.filter((a, i) => a.sosite && !p.analize.some((b, k) => k > i && b.sosite && b.panou === a.panou));
  // Ce rezultate evidențiate are pacientul, pe nume: o linie în fișă, care duce la ele.
  function anuntaNoutatile(p) {
    const nume = p.rezultate.flatMap((x, i) => stinse.has(cheieImagine(p, i)) ? [] : [numeRezultat(x)])
      .concat(p.ecg.flatMap((x, i) => x.sosit && !stinse.has(cheieECG(p, i)) ? ["ECG"] : []), analizeleDeAcum(p).filter((a) => !stinse.has(cheieAnalize(p, a))).map((a) => a.panou));
    return nume.length && !p.final ? '<button type="button" class="noutati" data-noutati data-cheie="noutati">' + pictograma("investigatii") + "<span>" + (nume.length === 1 ? "Rezultat nou: " : "Rezultate noi: ") +
      curat(nume.map((x) => x === "ECG" || x.startsWith("CT") ? x : peMic(x)).join(", ")) + "</span>" + pictograma("inainte", 20) + "</button>" : "";
  }
  const cheileRezultatelor = (p) => p.rezultate.map((x, i) => cheieImagine(p, i))
    .concat(p.ecg.flatMap((x, i) => x.sosit ? [cheieECG(p, i)] : []), analizeleDeAcum(p).map((a) => cheieAnalize(p, a)));
  const necitite = (p) => p.final ? 0 : cheileRezultatelor(p).filter((x) => !vazute.has(x)).length;
  const areNoutati = (p) => necitite(p) > 0;
  // Pe telefon, fișa se vede doar după ce e deschisă din listă.
  const fisaDeschisa = () => (ales && $("fisa").offsetParent ? Motor.gaseste(stare, ales) : null);
  // Rezultatele citite rămân evidențiate până la următorul ordin, rezultat sau panou, ca pagina să nu se miște sub ochii cititorului.
  function stingeVazutele() {
    const p = fisaDeschisa();
    if (p) cheileRezultatelor(p).filter((x) => vazute.has(x)).forEach((x) => stinse.add(x));
  }
  // Un rezultat este citit după ce fiecare parte a lui a stat pe ecran la două verificări la rând, chiar dacă nu toate odată.
  const PRIVESTE_MS = 600, PARTI = 20;
  let peEcran = new Map();          // ce părți se vedeau la verificarea dinainte
  const partiVazute = new Map();    // ce părți s-au văzut destul, de când a sosit rezultatul
  function urmaresteCititul() {
    if (!stare || document.hidden || foaie || $("tura").open || !$("lamurire").hidden || !fisaDeschisa()) { peEcran = new Map(); return; }
    const { top: sus, bottom: jos } = $("f-corp").getBoundingClientRect();
    const acum = new Map(Array.from($("f-rezultate").querySelectorAll(".proaspat[data-rezultat]")).map((e) => {
      const r = e.getBoundingClientRect(), mijloc = (i) => r.top + (i + .5) * r.height / PARTI;
      return [e.dataset.rezultat, Array.from({ length: PARTI }, (_, i) => i).filter((i) => r.height && mijloc(i) >= sus && mijloc(i) <= jos)];
    }));
    const noi = Array.from(acum.keys()).filter((x) => {
      const stiute = partiVazute.get(x) || new Set(), inainte = peEcran.get(x) || [];
      acum.get(x).filter((i) => inainte.includes(i)).forEach((i) => stiute.add(i));
      partiVazute.set(x, stiute);
      return stiute.size === PARTI && !vazute.has(x);
    });
    peEcran = acum;
    if (!noi.length) return;
    noi.forEach((x) => vazute.add(x));
    deseneazaLista();
    deseneazaFilele(Motor.gaseste(stare, ales));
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
      const siLichide = p.paralel ? ", echilibrare până la " + ora(p.paralel.pana) : "";
      const pana = " până la " + ora(sfarsitul(p));
      return {
        stabilizeaza: "Echilibrare" + pana,
        consult: "Consult de " + peMic(REGULI.consulturi[p.activitate.specialitate] || " ") + pana,
        dreneaza: "Pleurostomă" + pana,
        sonda: (stare.reguli.sonde[p.activitate.fel] || {}).nume + pana,
        opereaza: "În sală" + pana,
        interneaza: "Spre " + (p.activitate.loc === "ati" ? "ATI" : "secție") + pana
      }[p.activitate.tip] + siLichide;
    }
    const loc = LOCURI[p.loc];
    if (p.operat) return loc + ", după operație";
    if (p.atentie) return loc + ": așteaptă decizia ta";
    if (Motor.eMonitorizat(p)) return loc + ", monitorizare până la " + ora(p.reevaluare);
    if (p.reevaluare !== null) return loc + ", reevaluare la " + ora(p.reevaluare);
    const vin = p.analize.filter((a) => !a.sosite).concat(p.ecg.filter((x) => !x.sosit)).map((x) => x.gata);
    if (p.loc === "upu" && vin.length) return loc + ", primul rezultat la " + ora(Math.min(...vin));
    return loc + ", fără operație";
  }
  const LOCURI = { upu: "UPU", pat: "Secție", ati: "ATI" };
  const sfarsitul = (p) => p.activitate.estimat || p.activitate.pana;
  const orelePeRand = (lista) => lista.map(sfarsitul).sort((a, b) => a - b).map(ora);   // după minute, nu după text: 23:50 este înainte de 00:20

  // ---------------------------------------------------------------- Lista

  const semnNou = (text) => ' <b class="nou">' + (text || "Nou") + "</b>";
  const deschise = new Set();   // grupurile desfăcute din listă
  const cat = (n, unu, multe) => n + " " + (n === 1 ? unu : (n % 100 > 19 || n && n % 100 === 0 ? "de " : "") + multe);

  const butonPacient = (p, clasa, continut) => '<button type="button" class="pacient ' + clasa + '" data-pacient="' + curat(p.id) + '" data-cheie="p:' + curat(p.id) + '" data-nume="' + curat(p.nume) + '" aria-pressed="' + (p.id === ales) + '">' + continut + "</button>";
  const numele = (p) => '<span class="pacient-nume">' + curat(p.nume) + " <small>" + p.varsta + " ani</small>" + "</span>";

  // Un pacient pe două rânduri: cine este și de ce a venit, cu tensiunea și pulsul la dreapta.
  function randPacient(p, text) {
    const s = Motor.tablou(stare, p).semne, cuSemne = !p.final && !p.operat;
    return butonPacient(p, p.atentie ? "atentie" : p.final ? "plecat" : "", numele(p) + (cuSemne ? '<span class="pacient-ta"><span class="doar-auzit">TA </span>' + s.TA + "</span>" : "") +
      '<span class="pacient-stare">' + curat(text) + "</span>" + (cuSemne ? '<span class="pacient-av">AV ' + s.AV + "</span>" : "") +
      (!p.final && (p.stadiu || areNoutati(p)) ? '<span class="pacient-semne">' + (p.stadiu ? eticheta(p) : "") + (areNoutati(p) ? semnNou("Rezultat nou") : "") + "</span>" : ""));
  }
  function randCritic(p) {
    const s = Motor.tablou(stare, p).semne, deCand = stare.minut - p.sosire;
    return butonPacient(p, "critic atentie", numele(p) + eticheta(p) + '<span class="pacient-motiv">' + curat(p.motiv) + "</span>" +
      '<span class="pacient-valori">' + [[s.TA, "TA"], [s.AV, "AV"], [s.SpO2 + "%", "SpO2"]].map(([a, b]) => "<span><b>" + a + "</b> " + b + "</span>").join("") + "</span>" +
      '<span class="pacient-stare">' + (p.loc === "upu" ? "În UPU de " + (deCand < 60 ? deCand + " min" : Math.floor(deCand / 60) + " h " + deCand % 60 + " min") + (p.atentie ? "" : ". " + curat(ceFace(p).replace(/^UPU, ./, (x) => x.slice(5).toUpperCase()))) : p.loc === "ati" ? "La ATI" : "Pe secție") + "</span>" + (areNoutati(p) ? semnNou("Rezultat nou") : ""));
  }
  function randLucru(p) {
    const laCoada = p.activitate.faza === "coada", text = ceFace(p);
    return butonPacient(p, "lucru", numele(p) + '<span class="pacient-ora">' + (laCoada ? "" : ora(sfarsitul(p))) + "</span>" +
      '<span class="pacient-stare">' + curat(p.paralel || laCoada ? text : text.replace(/ până la [\d:]+$/, "")) + (p.stadiu ? " " + eticheta(p) : "") + (areNoutati(p) ? semnNou("Rezultat nou") : "") + "</span>" +
      (laCoada ? "" : progres(p.activitate.start, sfarsitul(p))));
  }

  // Ce urmează să se termine, din ce știe jucătorul. Sosirile și agravările nu se spun.
  function urmatorul() {
    const ore = sositi().filter((p) => !p.final).flatMap((p) => [p.activitate && p.activitate.faza !== "coada" ? sfarsitul(p) : null, p.paralel && p.paralel.pana]
      .concat(p.analize.filter((a) => !a.sosite).map((a) => a.gata), p.ecg.filter((x) => !x.sosit).map((x) => x.gata))).filter((x) => x > stare.minut);
    const reevaluari = sositi().map((p) => p.reevaluare).filter((x) => x !== null && x > stare.minut);
    return ore.length ? "Primul răspuns vine la " + ora(Math.min(...ore)) + "." : reevaluari.length ? "Prima reevaluare este la " + ora(Math.min(...reevaluari)) + "." : "";
  }

  function deseneazaLista() {
    const toti = sositi().sort((a, b) => b.stadiu - a.stadiu || a.sosire - b.sosire);
    const asteapta = toti.filter(Motor.cereDecizie), restul = toti.filter((p) => !Motor.cereDecizie(p));
    const lucru = restul.filter((p) => !p.final && p.activitate).sort((a, b) => (a.activitate.faza === "coada") - (b.activitate.faza === "coada") || sfarsitul(a) - sfarsitul(b));
    const linistiti = restul.filter((p) => !p.final && !p.activitate), gata = restul.filter((p) => p.final).sort((a, b) => b.final.minut - a.final.minut);
    const titlu = (text, n) => '<div class="titlu"><h2>' + text + "</h2><span>" + n + "</span></div>";
    const grup = (id, nume, detalii, lista, rand) => lista.length ? '<details class="card grup" data-grup="' + id + '"' + (deschise.has(id) || tutorial ? " open" : "") + "><summary><span><b>" + nume + "</b>" + (lista.some(areNoutati) ? semnNou("Rezultat nou") : "") +
      "<small>" + curat(detalii) + "</small></span>" + pictograma("mai", 20) + "</summary>" + lista.map(rand).join("") + "</details>" : "";
    const inLoc = (loc) => linistiti.filter((p) => p.loc === loc);
    const sare = '<button type="button" class="principal treci" data-viteza="' + SALT + '" data-cheie="treci">' + pictograma("sari", 22) + "Treci la următorul eveniment</button>";
    const cati = (loc) => gata.filter((p) => p.loc === loc).length;
    const unde = [[cati("pat"), "pe secție", "pe secție"], [cati("ati"), "la ATI", "la ATI"], [cati("preluat"), "preluat", "preluați"], [cati("externat"), "externat", "externați"], [cati("decedat"), "deces", "decese"]]
      .filter(([n]) => n).map(([n, unu, multe]) => cat(n, unu, multe)).join(", ");

    pune($("lista-pacienti"),
      (asteapta.length ? titlu("Așteaptă decizia ta", asteapta.length) + asteapta.filter((p) => p.stadiu === 2).map(randCritic).join("") +
          (asteapta.some((p) => p.stadiu < 2) ? '<div class="card">' + asteapta.filter((p) => p.stadiu < 2).map((p) => randPacient(p, (p.loc === "upu" ? "" : LOCURI[p.loc] + ". ") + p.motiv)).join("") + "</div>" : "")
        : '<div class="card liniste"><h2>' + (toti.length ? "Nimeni nu te așteaptă" : "UPU este liber") + "</h2><p>" + (toti.length ? (lucru.length ? cat(lucru.length, "pacient este", "pacienți sunt") + " în lucru. " : "") + urmatorul() : "Primul pacient sosește în curând.") + "</p>" + sare + "</div>") +
      (lucru.length ? titlu("În lucru", lucru.length) + '<div class="card">' + lucru.map(randLucru).join("") + "</div>" : "") +
      (linistiti.length ? titlu("Sub supraveghere", linistiti.length) + (inLoc("upu").length ? '<div class="card">' + inLoc("upu").map((p) => randPacient(p, ceFace(p))).join("") + "</div>" : "") +
        grup("ati", "La ATI, " + inLoc("ati").length, inLoc("ati").map((p) => p.nume).join(", "), inLoc("ati"), (p) => randPacient(p, ceFace(p))) +
        grup("pat", "Pe secție, " + inLoc("pat").length, inLoc("pat").map((p) => p.nume).join(", "), inLoc("pat"), (p) => randPacient(p, ceFace(p))) : "") +
      grup("gata", cat(gata.length, "pacient rezolvat", "pacienți rezolvați"), unde, gata, (p) => randPacient(p, ceFace(p))));
  }

  // ---------------------------------------------------------------- Bara de sus și navigarea

  const numeViteza = (v) => String(v).replace(".", ",") + "×";
  let vitezeDeschise = false;   // pe telefon, vitezele stau într-un meniu
  function deseneazaVitezele() {
    const acum = viteza === SALT ? 1 : viteza;
    pune($("viteze"), '<button type="button" class="viteza-acum" id="alege-viteza" data-cheie="v:alege" aria-expanded="' + vitezeDeschise + '" aria-label="Viteza timpului: ' + numeViteza(acum) + '">' + numeViteza(acum) + "</button>" +
      '<span class="viteze-lista' + (vitezeDeschise ? " deschisa" : "") + '">' + REGULI.viteze.map((v) =>
      '<button type="button" data-viteza="' + v + '" data-cheie="v:' + v + '" aria-pressed="' + (v === viteza) + '">' + numeViteza(v) + "</button>").join("") + "</span>" +
      '<button type="button" class="salt" data-viteza="' + SALT + '" data-cheie="v:' + SALT + '" aria-pressed="' + (viteza === SALT) + '" aria-label="Până la următorul eveniment" title="Până la următorul eveniment">' + pictograma("sari", 22) + "</button>");
  }

  // Ziua de gardă, de la 08:00 la 08:00: ce a trecut, noaptea și sosirile. Cei care așteaptă o decizie au punctul galben.
  function deseneazaZiua() {
    const total = stare.reguli.durataGarda, loc = (m) => (100 * Math.min(m, total) / total).toFixed(2) + "%", ramase = total - stare.minut;
    $("ceas").textContent = ora(stare.minut);
    $("ramas").textContent = pauza ? "timpul stă" : repede ? "timpul sare înainte" : "mai sunt " + (ramase >= 60 ? Math.floor(ramase / 60) + " h" + (ramase % 60 ? " " + ramase % 60 + " min" : "") : ramase + " min");
    $("ziua").setAttribute("aria-label", "Progresul gărzii: " + Math.round(100 * stare.minut / total) + "%");
    pune($("ziua"), (total > 720 ? '<i class="noaptea" style="left:' + loc(720) + '"></i>' : "") + '<i class="trecut" style="width:' + loc(stare.minut) + '"></i>' +
      sositi().map((p) => '<i class="sosire' + (Motor.cereDecizie(p) ? " asteapta" : "") + '" style="left:' + loc(p.sosire) + '"></i>').join("") + '<i class="acum" style="left:' + loc(stare.minut) + '"></i>');
  }

  function deseneazaVederile() {
    const asteapta = stare.pacienti.filter(Motor.cereDecizie).length;
    const cati = asteapta ? '<b class="cati" aria-label="' + asteapta + ' așteaptă o decizie">' + asteapta + "</b>" : "";
    $("ecran-joc").dataset.vedere = vedere;
    pune($("vederi"), [["lista", "Pacienți", "pacienti"], ["resurse", "Spital", "spital"], ["jurnal", "Jurnal", "jurnal"]].map(([id, nume, semn]) =>
      '<button type="button" data-vedere="' + id + '" data-cheie="w:' + id + '" data-nume="' + nume + '"' + (id === vedere ? ' aria-current="page"' : "") + "><span>" + pictograma(semn, 25) + (id === "lista" ? cati : "") + "</span>" + nume + "</button>").join(""));
    pune($("inapoi"), pictograma("inapoi", 22) + "<span>" + pictograma("pacienti", 24) + cati + '</span><span class="doar-auzit">Înapoi la pacienți</span>');

    // Ultimul eveniment. Apare pentru câteva secunde când se întâmplă ceva la alt pacient (anuntaUltimul).
    const e = stare.jurnal[stare.jurnal.length - 1];
    if (e) {
      $("ultimul").dataset.pacient = e.pacient || "";
      $("ultimul").dataset.fel = e.fel;
      pune($("ultimul"), "<time>" + ora(e.minut) + "</time> <span>" + curat(e.text) + "</span>");
    }
    // Pacienții critici care așteaptă o decizie rămân anunțați, orice s-ar întâmpla între timp. În listă sunt deja primii, iar cel cu fișa deschisă are antetul lui.
    const critici = stare.pacienti.filter((p) => Motor.cereDecizie(p) && p.stadiu === 2 && !(vedere === "fisa" && p.id === ales));
    [["critici", vedere === "resurse" || vedere === "jurnal"], ["f-critici", vedere === "fisa"]].forEach(([id, aici]) => {
      $(id).hidden = !critici.length || !aici;
      if (!critici.length) return;
      $(id).dataset.pacient = critici[0].id;
      pune($(id), pictograma("alerta", 22) + "<span>" + curat(critici[0].nume) + (critici.length > 1 ? " și încă " + (critici.length === 2 ? "unul" : critici.length - 1) + " sunt critici" : " e critic și te așteaptă") + "</span>" + pictograma("inainte", 20));
    });
  }

  // Pe telefon, cât ești în altă parte decât în listă, un eveniment nou apare câteva secunde în josul ecranului.
  const ANUNT_MS = 6000;
  let ascundeAnuntul = null;
  function anuntaUltimul() {
    const e = stare.jurnal[stare.jurnal.length - 1];
    clearTimeout(ascundeAnuntul);
    $("ultimul").hidden = !e || tutorial || foaie || vedere === "lista" || vedere === "jurnal" || vedere === "fisa" && e.pacient === ales;
    ascundeAnuntul = setTimeout(() => { $("ultimul").hidden = true; }, ANUNT_MS);
  }

  // Fișa se redeschide unde a rămas. Dacă între timp pacientul s-a agravat sau are rezultate necitite, începe de sus.
  function tineMinteLocul() {
    const p = fisaDeschisa();
    if (p) locuri[p.id] = { y: $("f-corp").scrollTop, stadiu: p.stadiu, fila: fila };
  }
  function puneVedere(noua) {
    inchideLamurirea();
    tineMinteLocul();
    if (noua !== vedere) stingeVazutele();
    foaie = null;
    vedere = noua;
    $("ultimul").hidden = true;
    const p = noua === "fisa" && ales ? Motor.gaseste(stare, ales) : null, loc = p && locuri[p.id];
    const laLoc = !!loc && loc.stadiu === p.stadiu && !areNoutati(p);
    if (p) fila = laLoc ? loc.fila : "fisa";
    deseneaza();
    if (p) $("f-corp").scrollTop = laLoc ? loc.y : 0;
    if (tutorial) { tutorial.aratat = null; deseneazaGhidul(); }
  }
  function deschideFisa(id) {
    if (id !== ales) {
      tineMinteLocul();
      stingeVazutele();
      regiuni = ["torace"];
    }
    ales = id;
    puneVedere("fisa");
  }

  // ---------------------------------------------------------------- Fișa

  // Pe buton încape doar prima propoziție a unui refuz; restul se scrie sub el.
  const desparte = (motiv) => {
    const i = motiv.indexOf(". ");
    return i < 0 ? [motiv, ""] : [motiv.slice(0, i + 1), motiv.slice(i + 2)];
  };
  const refuzul = (p, ordin) => Motor.motivRefuz(stare, Object.assign({ pacient: p.id }, ordin));
  // „altele”: pictograma, ce stă la dreapta, clasa, dacă se ține apăsat.
  function buton(p, ordin, titlu, detaliu, altele) {
    const x = altele || {}, motiv = refuzul(p, ordin), date = curat(JSON.stringify(ordin));
    const [scurt, rest] = motiv ? desparte(motiv) : [detaliu, ""], lacat = motiv && x.lacat;
    return '<button type="button" class="ordin ' + (x.clasa || "") + (lacat ? " blocat" : "") + '" data-ordin="' + date + '" data-cheie="o:' + date + '"' + (x.tine ? " data-tine" : "") + (x.ascuns ? " hidden" : "") + (motiv ? " disabled" : "") + ">" +
      (x.semn ? pictograma(x.semn, 26) : "") + "<span><b>" + curat(titlu) + "</b>" + (scurt && !x.faraDetalii ? "<small>" + curat(scurt + (rest ? " " + rest : "")) + "</small>" : "") + "</span>" + (lacat ? "<em>" + pictograma("lacat", 18) + "Blocat</em>" : x.dreapta && !motiv ? "<em>" + curat(x.dreapta) + "</em>" : "") + "</button>";
  }

  const numeRezultat = (x) => x.tip === "rx" ? "Radiografii" : x.tip === "ctn" ? stare.reguli.aparate.ct.nativ : stare.reguli.aparate[x.tip].investigatie;

  // „cheia” există doar la investigații: rezultatul e nou până se stinge, iar după ea se știe dacă a stat pe ecran.
  const cuCheie = (cheia, fel) => cheia ? ' data-rezultat="' + curat(cheia) + '" data-fel="' + curat(fel) + '" tabindex="-1" data-cheie="z:' + curat(cheia) + '"' : "";
  const rezultat = (titlu, cand, continut, cheia, fel, lat) => {
    const nou = !stinse.has(cheia);
    return '<section class="card rezultat' + (lat ? " lat" : "") + (nou ? " proaspat" : "") + '"' + cuCheie(cheia, fel) + "><h3>" + curat(titlu) + (nou ? semnNou() : "") + "<time>" + ora(cand) + "</time></h3>" + continut + "</section>";
  };

  // „inainte” este recoltarea precedentă a aceluiași panou: valoarea ei și ora, fără nicio interpretare.
  const doarCifra = (v) => v.valoare.split(" ")[0];
  function valoare(v, inainte) {
    const x = EXPLICATII.analize[v.nume];
    const veche = inainte && inainte.valori.find((y) => y.nume === v.nume);
    const deDinainte = veche ? '<small class="inainte">' + curat(doarCifra(veche)) + " la " + ora(inainte.gata) + "</small>" : "";
    const zecimale = /,(\d+)/.exec(v.valoare);   // se compară ce se vede, nu valoarea dinainte de rotunjire
    const iesit = abaterea(x, Number(v.numar.toFixed(zecimale ? zecimale[1].length : 0)));
    const cifre = "<b>" + curat(doarCifra(v)) + "</b>" + curat(v.valoare.slice(doarCifra(v).length));
    // La orice nivel, ce iese din limite se vede dintr-o privire (cerut de autor); cuvintele și intervalele apar doar la Ușor.
    if (!explica()) return "<div><dt>" + curat(v.nume) + "</dt><dd" + (iesit ? ' class="iesit"' : "") + ">" + cifre + (iesit ? '<span class="doar-auzit">, în afara limitelor normale</span>' : "") + deDinainte + "</dd></div>";
    return "<div><dt>" + butonLamurire("analiza:" + v.nume, v.nume) + '<small><span class="doar-auzit">normal </span>' + normalul(x).replace("normal ", "") + "</small></dt><dd" + (iesit ? ' class="iesit"' : "") + ">" + cifre +
      (iesit && !x.negativ ? "<small>" + iesit + "</small>" : "") + deDinainte + "</dd></div>";
  }

  // Toate rezultatele, cele mai noi întâi. La analize se văd ultimele valori și, lângă ele, cele dinainte.
  function rezultatele(p) {
    const pe = p.rezultate.map((x, i) => ({ minut: x.minut, html: rezultat(numeRezultat(x), x.minut, "<p>" + cuTermeni(x.imagine) + "</p>", cheieImagine(p, i), x.tip, true) }))
      .concat(p.ecg.flatMap((x, i) => x.sosit ? [{ minut: x.gata, html: rezultat("ECG", x.cerut, "<p>" + cuTermeni(x.text) + "</p>", cheieECG(p, i), "ecg", true) }] : []));
    const peDrum = [];
    stare.reguli.panouri.forEach((panou) => {
      const toate = p.analize.filter((a) => a.panou === panou.nume), [sosite, inainte] = toate.filter((a) => a.sosite).reverse(), asteptate = toate.find((a) => !a.sosite);
      if (asteptate) peDrum.push([asteptate.gata, panou.nume]);
      if (sosite) pe.push({ minut: sosite.gata, html: rezultat(panou.nume, sosite.gata, "<dl>" + sosite.valori.map((v) => valoare(v, inainte)).join("") + "</dl>", cheieAnalize(p, sosite), panou.nume, panou.analize.length > 4) });
    });
    p.ecg.filter((x) => !x.sosit).forEach((x) => peDrum.push([x.gata, "ECG"]));
    return (peDrum.length && !p.final ? '<p class="card pe-drum">' + pictograma("istoric", 22) + "<span><b>Pe drum.</b> " + curat(peDrum.sort((a, b) => a[0] - b[0]).map(([m, nume]) => nume + " la " + ora(m)).join(", ")) + ".</span></p>" : "") +
      (explica() && p.analize.some((a) => a.sosite) ? '<p class="nota-mica">Atinge numele unei analize ca să afli ce înseamnă. Sub nume sunt valorile normale.</p>' : "") +
      (pe.length ? '<div class="rezultate">' + pe.sort((a, b) => b.minut - a.minut).map((x) => x.html).join("") + "</div>" : '<p class="gol">Aici apar ecografiile, radiografiile, analizele și ECG-ul, după ce le ceri.</p>');
  }

  // Ce s-a făcut până acum cu pacientul: diagnosticul prezumtiv, investigațiile, consulturile, tratamentul.
  function panaAcum(p) {
    const rand = (titlu, text, dreapta) => '<div class="fapt"><span><b>' + curat(titlu) + "</b>" + (text ? "<small>" + text + "</small>" : "") + "</span>" + (dreapta || "") + "</div>";
    const laOra = (m) => "<time>" + ora(m) + "</time>";
    const spre = (titlu, cheia, m) => '<button type="button" class="fapt" data-arata="' + curat(cheia) + '" data-cheie="a:' + curat(cheia) + '"><span><b>' + curat(titlu) + "</b></span>" + laOra(m) + pictograma("inainte", 18) + "</button>";
    const fapte = [];
    const sePoate = !p.operat && !p.final && p.loc !== "sala", dg = p.prezumtiv && Motor.diagnosticul(stare, p).nume;
    const agravat = p.prezumtiv && !p.activitate && p.agravari.some((a) => a.minut >= p.prezumtiv.minut);
    if (sePoate || dg) fapte.push(rand("Diagnostic prezumtiv", dg ? curat(dg) + ", la " + ora(p.prezumtiv.minut) + "." + (sePoate && agravat ? " De atunci s-a agravat: poți schimba diagnosticul, repeta investigațiile sau opera." : "") : "Nu l-ai ales încă",
      sePoate ? '<button type="button" class="legatura" data-rubrica="diagnostic" data-cheie="f:diagnostic">' + (dg ? "Schimbă" : "Alege") + "</button>" : ""));
    if (p.diagnosticat) fapte.push(rand("Diagnostic la operație: " + peMic(Motor.numeleBolii(p)), curat(p.operatie.op.nume) + "."));
    if (p.dren !== null) fapte.push(rand("Pleurostomă", cuTermeni(p.evacuat || "Nu se evacuează aer sau sânge în cantitate semnificativă."), laOra(p.dren)));
    Object.keys(p.sonde).forEach((fel) => fapte.push(rand(stare.reguli.sonde[fel].nume, cuTermeni(p.sonde[fel].rezultat), laOra(p.sonde[fel].minut))));
    if (p.stabilizatPana > stare.minut && !p.final) fapte.push(rand("Echilibrare", "Efectul ține până la " + ora(p.stabilizatPana) + (p.stabilizatFaraSange ? ", dar este mai slab: pacientul are nevoie de mai mult sânge." : ".")));
    consulturile(p).forEach(([titlu, text, m]) => fapte.push(rand(titlu, text, laOra(m))));
    const investigatii = p.rezultate.map((x, i) => [numeRezultat(x), cheieImagine(p, i), x.minut]).concat(p.ecg.flatMap((x, i) => x.sosit ? [["ECG", cheieECG(p, i), x.cerut]] : []));
    Object.values(stare.reguli.recoltari).forEach((x) => {
      const ultima = p.analize.filter((a) => a.sosite && x.panouri.includes(a.panou)).pop();
      if (ultima) investigatii.push([x.nume, cheieAnalize(p, ultima), ultima.gata]);
    });
    investigatii.sort((a, b) => b[2] - a[2]).forEach((x) => fapte.push(spre(...x)));
    return fapte.length ? '<div class="titlu"><h2>Până acum</h2></div><div class="card">' + fapte.join("") + "</div>" : "";
  }
  const consulturile = (p) => p.consulturi.slice().reverse().map((x) => ["Consult, " + peMic(REGULI.consulturi[x.specialitate]),
    curat(x.preluat ? "Pacient preluat. Diagnostic: " + peMic(Motor.numeleBolii(p)) + "." : x.raspuns || "Nu este un caz pentru această specialitate. Pacientul rămâne în grija ta."), x.minut]);

  // Cât pacientul e la o investigație, la consult sau în sală: ce se întâmplă și cât mai ține.
  // Fiecare ordin care se mai poate opri are butonul lui, și în foi, ca o apăsare greșită să se îndrepte pe loc. În tutorial lipsește.
  const renunta = (p) => tutorial ? "" : [p.activitate, p.paralel].filter(Boolean).map((a) => [{ tip: "anuleaza", ce: a.tip }, Motor.anularea(stare, p, a.tip)]).filter(([o]) => !refuzul(p, o)).map(([o, x]) => {
    const date = curat(JSON.stringify(o));
    return '<button type="button" class="secundar" data-ordin="' + date + '" data-cheie="o:' + date + '">Renunță la ' + curat(x.nume) + "</button>";
  }).join("");
  // Întrebarea dinainte spune ce se pierde.
  const intrebareaAnularii = (x) => "Renunți la " + x.nume + "? " + (x.coada ? "Pacientul își pierde locul la coadă. Nu scade puncte."
    : (x.minute ? (x.minute === 1 ? "Minutul trecut rămâne pierdut." : "Cele " + cat(x.minute, "minut", "minute") + " trecute rămân pierdute.") + " " : "") +
      (x.sange ? "Sângele dat (" + x.sange + " U) este pierdut. " : "") +
      (x.gratuit ? "Nu scade puncte." : "Scade " + Math.round(100 * REGULI.scor.anulare) + "% din punctele cazului."));
  const inCurs = (p) => '<div class="card in-curs"><b>' + curat(ceFace(p)) + "</b>" + (p.activitate.faza === "coada" ? "<p>Orice alt ordin, în afară de analize și ECG, îl scoate de la coadă.</p>" : progres(p.activitate.start, sfarsitul(p))) + renunta(p) + "</div>";

  function deseneazaFilele(p) {
    const noi = necitite(p);
    pune($("f-file"), [["fisa", "Fișa"], ["rezultate", "Rezultate"]].map(([id, nume]) => '<button type="button" data-fila="' + id + '" data-cheie="fila:' + id + '" data-nume="' + nume + '" aria-pressed="' + (fila === id) + '">' + nume +
      (id === "rezultate" && noi ? semnNou(noi === 1 ? "1 nou" : noi + " noi") : "") + "</button>").join(""));
    $("fisa").dataset.parte = fila;
  }

  function deseneazaFisa() {
    const p = ales && Motor.gaseste(stare, ales);
    $("f-file").hidden = !p;
    if (!p) {
      foaie = null;
      pune($("f-cap"), "");
      pune($("f-fisa"), '<p class="gol">Aici apare fișa pacientului, după sosire.</p>');
      ["f-rezultate", "f-actiuni"].forEach((id) => pune($(id), ""));
      $("f-actiuni").hidden = true;
      deseneazaFoile(null);
      return;
    }
    const acum = Motor.tablou(stare, p), cuSemne = !p.operat && p.stadiu < 3;
    const semne = { TA: [acum.semne.TA, ""], AV: [acum.semne.AV, ""], "Temp.": [String(acum.semne.temp).replace(".", ","), "°C"], SpO2: [acum.semne.SpO2, "%"] };
    pune($("f-cap"), '<div class="identitate s' + p.stadiu + '"><div class="cine"><div><h2>' + curat(p.nume) + "</h2><p>" + (p.sex === "F" ? "femeie" : "bărbat") + ", " + p.varsta + " ani, " + (p.sex === "F" ? "sosită" : "sosit") + " la " + ora(p.sosire) + "</p></div>" +
      (p.operat ? "" : explica() ? '<button type="button" class="fara" data-explica="stadii:" data-cheie="x:stadii:" aria-label="' + Motor.STADII[p.stadiu] + '. Ce înseamnă?">' + eticheta(p) + "</button>" : eticheta(p)) + "</div>" +
      (cuSemne ? '<dl class="semne">' + Object.keys(semne).map((k) => "<div><dt>" + (explica() ? butonLamurire("semn:" + k, k) : k) + "</dt><dd>" + semne[k][0] + (semne[k][1] ? "<small>" + semne[k][1] + "</small>" : "") + "</dd>" +
        (explica() ? '<span class="normal">' + normalul(EXPLICATII.semne[k]).replace("normal ", "") + "</span>" : "") + "</div>").join("") + "</dl>" : "") + "</div>");
    deseneazaFilele(p);
    pune($("f-fisa"), '<div class="card cazul"><p class="fisa-text">' + cuTermeni(p.motiv) + (p.triaj ? " " + cuTermeni(p.triaj) : "") + "</p>" + (cuSemne ? "<h3>Examen clinic</h3><p>" + cuTermeni(acum.examen) + "</p>" : "") + "</div>" +
      (p.operat ? '<div class="card in-curs"><b>' + (p.complicatii ? "Operație încheiată, cu complicații." : "Operație încheiată, fără complicații.") + "</b><p>" + curat(ceFace(p)) + ".</p></div>"
        : p.final ? '<div class="card in-curs"><b>' + curat(ceFace(p)) + ".</b></div>" : p.activitate ? inCurs(p) : "") +
      anuntaNoutatile(p) + indiciul(p) + panaAcum(p));
    pune($("f-rezultate"), rezultatele(p));
    const activ = !p.operat && !p.final && p.loc !== "sala";
    $("f-actiuni").hidden = !activ;
    pune($("f-actiuni"), RUBRICI.map(([id, nume, , semn]) => '<button type="button" data-rubrica="' + id + '" data-cheie="r:' + id + '" data-nume="' + nume + '" aria-haspopup="dialog">' + pictograma(semn, 25) + nume + "</button>").join(""));
    if (!activ) foaie = null;
    deseneazaFoile(activ ? p : null);
  }

  // ---------------------------------------------------------------- Foile: investigații, consult, diagnostic, manevre, decizie

  const RUBRICI = [["investigatii", "Investigații", "Investigații", "investigatii"], ["consulturi", "Consult", "Consult interdisciplinar", "consult"], ["diagnostic", "Diagnostic", "Diagnostic prezumtiv", "diagnostic"],
    ["manevre", "Manevre", "Manevre terapeutice în UPU", "manevre"], ["decizie", "Decizie", "Decizii", "decizie"]];
  RUBRICI.forEach(([id, , titlu]) => {
    $("r-" + id).innerHTML = '<div class="foaie-cap"><h2 id="t-' + id + '">' + titlu + '</h2><span class="ajutor"></span><button type="button" class="rotund" data-inchide aria-label="Închide">' + pictograma("inchide", 22) + "</button></div>" +
      (id === "diagnostic" ? '<label class="cauta">' + pictograma("lupa", 21) + '<input id="cauta" type="text" placeholder="Caută un diagnostic" aria-label="Caută un diagnostic" autocomplete="off" spellcheck="false"></label><div class="grupuri" id="grupuri" role="group" aria-label="Grupul"></div>' : "") +
      '<div class="foaie-corp" id="c-' + id + '"></div>';
  });

  function deseneazaFoile(p) {
    RUBRICI.forEach(([id, nume]) => {
      $("r-" + id).hidden = foaie !== id;
      pune($("c-" + id), p ? { investigatii: foaiaInvestigatii, consulturi: foaiaConsult, diagnostic: foaiaDiagnostic, manevre: foaiaManevre, decizie: foaiaDecizie }[id](p) : "");
      pune($("r-" + id).querySelector(".ajutor"), listaLamuriri(id, nume));
    });
    $("fundal").hidden = !foaie;
    ["f-file", "f-corp", "f-actiuni"].forEach((x) => { $(x).inert = !!foaie; });   // ce e sub foaie nu se atinge nici cu tasta Tab
    if (foaie) $("fisa").style.setProperty("--sub-semne", $("f-cap").offsetHeight + $("f-critici").offsetHeight + "px");   // foaia se oprește sub semnele vitale
    if (p) filtreazaDiagnosticele();
  }
  function deschideFoaia(id) {
    inchideLamurirea();
    dinDecizie = foaie === "decizie" && id === "diagnostic";
    foaie = id;
    $("ultimul").hidden = true;
    if (id === "diagnostic") { $("cauta").value = ""; grupAles = null; }
    $("r-" + id).hidden = false;
    $("c-" + id).scrollTop = 0;
    deseneaza();
    $("r-" + id).focus({ preventScroll: true });
  }
  function inchideFoaia() {
    if (!foaie) return;
    const id = foaie, avea = $("r-" + id).contains(document.activeElement);
    foaie = null;
    deseneaza();
    const inapoi = $("f-actiuni").querySelector('[data-rubrica="' + id + '"]');
    if (avea && inapoi) inapoi.focus({ preventScroll: true });
  }

  const liber = (p) => !p.activitate || p.activitate.faza === "coada";
  // Consultul și echilibrarea se pot face odată, deci butonul celeilalte rămâne.
  const inTimpul = (p, tip) => !!p.activitate && p.activitate.tip === tip && !p.paralel;
  const notita = (text) => '<p class="nota-mica">' + text + "</p>";
  const ocupat = (p, text) => p.activitate ? inCurs(p) + (liber(p) ? "" : notita(text)) : "";

  function foaiaInvestigatii(p) {
    const r = stare.reguli;
    const starea = (a) => {
      const libere = stare.aparate[a].some((x) => x <= stare.minut), coada = Motor.coada(stare, a).length;
      return coada ? coada + " la coadă" : libere ? (a === "rx" ? "Liberă" : "Liber") : "până la " + ora(Math.min(...stare.aparate[a]));
    };
    // „ctn” este CT-ul fără contrast: același aparat, aceeași coadă.
    const imagine = (tip) => {
      const nativ = tip === "ctn", a = nativ ? "ct" : tip, nume = nativ ? r.aparate.ct.nativ : r.aparate[a].investigatie;
      return buton(p, Object.assign({ tip: "investigheaza", aparat: a }, nativ ? { nativ: true } : {}), p.rezultate.some((x) => x.tip === tip) ? "Repetă: " + (a === "ct" ? nume : peMic(nume)) : nume,
        r.aparate[a].durata + " min" + (nativ ? ", fără să aștepți creatinina" : ""), { semn: a, dreapta: starea(a), clasa: "rand", lacat: tip === "ct" });   // cel cu contrast se vede bine și cât așteaptă creatinina (cerut de autor)
    };
    // Trei cereri separate (cerute de autor), aceleași la orice pacient.
    const analize = (ce, semn, detalii) => {
      const x = r.recoltari[ce];
      const panouri = r.panouri.filter((y) => x.panouri.includes(y.nume)), durate = panouri.map((y) => y.durata), [min, max] = [Math.min(...durate), Math.max(...durate)];
      return buton(p, { tip: "analize", ce: ce }, p.analize.some((a) => x.panouri.includes(a.panou)) ? "Repetă: " + peMic(x.nume) : x.nume, detalii(panouri), { semn: semn, dreapta: (min === max ? "" : min + "–") + max + " min", clasa: "rand" });
    };
    const radiografii = { tip: "radiografiaza", regiuni: regiuni }, rx = refuzul(p, radiografii);
    const minuteRx = r.aparate.rx.transport + regiuni.reduce((t, x) => t + r.aparate.rx.regiuni[x], 0);
    return ocupat(p, "Până termină, poți cere analize și ECG.") +
      (liber(p) ? '<div class="card">' + imagine("eco") + imagine("ct") + imagine("ctn") +
        '<div class="ordin rand radiografii">' + pictograma("rx", 26) + "<span><b>Radiografii</b><small>" + curat(rx || "Alege regiunile") + "</small></span><em>" + starea("rx") + "</em>" +
        '<div class="regiuni" role="group" aria-label="Regiunile">' + Object.keys(r.aparate.rx.regiuni).map((x) => '<button type="button" data-regiune="' + x + '" data-cheie="g:' + x + '" aria-pressed="' + regiuni.includes(x) + '">' + cuMare(x) + "</button>").join("") +
        buton(p, radiografii, "Cere, " + minuteRx + " min", "", { clasa: "actiune", faraDetalii: true }) + "</div></div></div>" : "") +
      '<h3 class="titlu-mic">La pat, fără să întrerupi altceva</h3><div class="card">' +
      analize("sange", "sange", (lista) => lista.map((x, i) => i ? peMic(x.nume) : x.nume).join(", ")) +
      analize("enzime", "inima", (lista) => lista[0].analize.map((x) => x.nume).join(", ").replace(/-/g, "\u2011")) +
      buton(p, { tip: "ecg" }, p.ecg.length ? "Repetă ECG" : "ECG", "", { semn: "ecg", dreapta: r.ecg.durata + " min", clasa: "rand" }) +
      analize("urina", "urina", () => "") + "</div>";
  }

  function foaiaConsult(p) {
    const r = stare.reguli;
    const dinainte = consulturile(p).map(([titlu, text, m]) => '<div class="fapt"><span><b>' + curat(titlu.replace("Consult, ", "").replace(/^./, (c) => c.toUpperCase())) + "</b><small>" + text + "</small></span><time>" + ora(m) + "</time></div>").join("");
    return ocupat(p, p.activitate && p.activitate.tip === "consult" ? "Cât ține consultul, poți cere analize, ECG și echilibrare. Celelalte investigații, internarea și operația așteaptă." : inTimpul(p, "stabilizeaza") ? "Cât ține echilibrarea, poți chema un consult." : "Consultul se poate cere după ce termină.") +
      (dinainte ? '<div class="card">' + dinainte + "</div>" : "") +
      (liber(p) || inTimpul(p, "stabilizeaza") ? '<div class="card">' + Object.keys(r.consulturi).filter((x) => p.sex === "F" || !r.consulturiDoarLaFemei.includes(x)).map((x) =>
        buton(p, { tip: "consult", specialitate: x }, r.consulturi[x], "Vine în UPU, " + r.durataConsult + " min", { semn: "consult", clasa: "rand" })).join("") + "</div>" +
        notita("Specialitatea potrivită preia pacientul. Primul consult de care pacientul nu avea nevoie nu scade puncte; următoarele scad tot mai mult.") : "");
  }

  // Lista se poate filtra după grup sau după nume. Diagnosticul se poate schimba oricând până la operație.
  function foaiaDiagnostic(p) {
    const ales = p.prezumtiv ? p.prezumtiv.id : "";
    pune($("grupuri"), stare.reguli.diagnostice.map((g) => '<button type="button" data-grup="' + curat(g.grup) + '" data-cheie="d:' + curat(g.grup) + '" aria-pressed="' + (g.grup === grupAles) + '">' + curat(g.grup) + "</button>").join(""));
    return stare.reguli.diagnostice.map((g) => '<section data-din="' + curat(g.grup) + '"><h3 class="titlu-mic">' + curat(g.grup) + '</h3><div class="card">' + g.lista.map((x) =>
      '<button type="button" class="optiune" data-diagnostic="' + curat(x.id) + '" data-cheie="dg:' + curat(x.id) + '" aria-pressed="' + (x.id === ales) + '"><span>' + curat(x.nume) + "</span>" + (x.id === ales ? pictograma("bifat", 22) : "") + "</button>").join("") + "</div></section>").join("") +
      '<p class="gol" hidden>Niciun diagnostic nu se potrivește.</p>';
  }
  const simplu = (text) => text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const prescurtarile = (id) => stare.reguli.diagnostice.flatMap((g) => g.lista).find((x) => x.id === id).cautare || [];
  function filtreazaDiagnosticele() {
    const cauta = simplu($("cauta").value.trim());
    let vazut = 0;
    $("c-diagnostic").querySelectorAll("[data-din]").forEach((g) => {
      let aici = 0;
      g.querySelectorAll("[data-diagnostic]").forEach((b) => { b.hidden = cauta ? !simplu(b.textContent).includes(cauta) && !prescurtarile(b.dataset.diagnostic).some((x) => (" " + simplu(x)).includes(" " + cauta)) : !!grupAles && g.dataset.din !== grupAles; if (!b.hidden) aici++; });
      g.hidden = !aici;
      vazut += aici;
    });
    const gol = $("c-diagnostic").querySelector(".gol");
    if (gol) gol.hidden = !!vazut;
  }

  // Ce înseamnă să începi cu echipa parțială acum. Spune doar ce se vede: diagnosticul prezumtiv și operația în curs.
  function detaliuPartiala(p) {
    if (p.prezumtiv && p.prezumtiv.id === "abdomen-acut") return "Pe riscul tău: dacă operația se dovedește mare, pierzi timp.";
    const [alta] = Motor.operatiiInCurs(stare);
    if (!alta) return "Doar pentru operații mici. Cealaltă jumătate rămâne pregătită pentru altă urgență.";
    const incetineste = alta.operatie.mod === "completa" ? "Echipa se împarte: " + alta.nume + " rămâne cu jumătate din ea." : "Operezi cu jumătatea liberă a echipei.";
    const dg = Motor.diagnosticul(stare, p);
    return incetineste + (dg && dg.echipa === "completa" ? " Operația durează mai mult, cu risc mai mare." : "");
  }

  // Manevrele din UPU (lista autorului), plus echilibrarea. Apar la orice pacient, ca să nu trădeze cazul.
  function foaiaManevre(p) {
    const r = stare.reguli, sonda = (fel, semn) => buton(p, { tip: "sonda", fel: fel }, r.sonde[fel].nume, r.sonde[fel].durata + " min", { semn: semn, clasa: "rand" });
    const echilibrare = buton(p, { tip: "stabilizeaza" }, "Echilibrare", r.durataStabilizare + " min, sânge la nevoie. Efectul ține " + r.efectStabilizare + " min", { semn: "perfuzie", clasa: "rand" });
    if (!liber(p)) return ocupat(p, inTimpul(p, "consult") ? "Cât ține consultul, poți începe echilibrarea." : "Manevrele se pot face după ce termină.") + (inTimpul(p, "consult") ? '<div class="card">' + echilibrare + "</div>" : "");
    return ocupat(p, "") + '<div class="card">' +
      buton(p, { tip: "dreneaza" }, "Pleurostomă", r.durataPleurostoma + " min", { semn: "dren", clasa: "rand" }) +
      sonda("nazogastrica", "sonda") + sonda("urinara", "sondaUrinara") + echilibrare + "</div>" +
      notita("Se fac la pat, fără sală și fără echipă.");
  }

  const dupaGarda = (minute) => stare.minut + minute >= stare.reguli.durataGarda;
  function foaiaDecizie(p) {
    const r = stare.reguli, res = Motor.resurse(stare), inSala = Motor.operatiiInCurs(stare);
    if (!liber(p)) return ocupat(p, "Decizia se poate lua după ce termină." + (inTimpul(p, "consult") ? " Până atunci, poți începe echilibrarea, din Manevre." : ""));
    const dg = Motor.diagnosticul(stare, p);
    const ocupata = orelePeRand(inSala);
    const echipa = inSala.length === 2 ? "Echipa: în sală, împărțită, până la " + ocupata[0] + " și " + ocupata[1] + "." : inSala.length ? "Echipa: în sală până la " + ocupata[0] + "." : "Echipa este liberă.";
    const operatie = (x, detaliu) => buton(p, { tip: "opereaza", echipa: x }, "Intervenție chirurgicală – echipa " + (x === "completa" ? "completă" : "parțială"), detaliu, { semn: "decizie", clasa: "rand", tine: true });
    const locuri = (n) => n ? cat(n, "loc liber", "locuri libere") : "niciun loc liber";
    return ocupat(p, "") +
      '<div class="card operatie"><div class="titlu"><div><h3>Diagnostic prezumtiv</h3><p>' + (dg ? curat(dg.nume) : "Fără diagnostic prezumtiv") + '</p></div><button type="button" class="legatura" data-rubrica="diagnostic" data-cheie="f:schimba">' + (dg ? "Schimbă" : "Alege") + "</button></div>" +
        '<p class="urmare">' + echipa + '</p><dl class="stoc"><div><dt>Săli libere</dt><dd>' + res.saliLibere + " din " + stare.sali.length + "</dd></div><div><dt>Sânge</dt><dd>" + res.sange + " din " + r.sange + "</dd></div><div><dt>Locuri ATI</dt><dd>" + res.atiLibere + " din " + r.ati + "</dd></div></dl>" +
        "</div>" +
      '<div class="card">' + operatie("completa", p.rezultate.length || p.stadiu > 0 ? "Poate face orice operație." : "Fără imagistică, riscul este mai mare, dacă nu e un caz evident clinic.") + operatie("partiala", detaliuPartiala(p)) +
        buton(p, { tip: "interneaza", loc: "ati" }, "Internare ATI", "Fără operație, " + r.durataInternare + " min. " + cuMare(locuri(res.atiLibere)), { semn: "ati", clasa: "rand" }) +
        buton(p, { tip: "interneaza", loc: "pat" }, "Internare secție", "Fără operație, " + r.durataInternare + " min. " + cuMare(locuri(res.paturiLibere)), { semn: "pat", clasa: "rand" }) +
        buton(p, { tip: "monitorizeaza" }, "Monitorizare " + r.monitorizare / 60 + " ore în UPU", dupaGarda(r.monitorizare) ? "Garda ta se termină la " + ora(r.durataGarda) + ", înainte de reevaluarea de la " + ora(stare.minut + r.monitorizare) + ". Dacă nu hotărăști altceva până atunci, pacientul rămâne în UPU"
          : "Te cheamă la " + ora(stare.minut + r.monitorizare) + " sau mai devreme, la un rezultat nou ori dacă starea se schimbă", { semn: "istoric", clasa: "rand" }) +
        buton(p, { tip: "externeaza" }, "Externare", "Pleacă acasă, fără internare și fără consult. Nu mai poate fi adus înapoi", { semn: "casa", clasa: "rand externare" }) + "</div>" +
      '<div class="amanari"><h3>Amintește-mi în</h3>' + r.amanari.map((m) => buton(p, { tip: "amana", minute: m }, m + " min", "", { clasa: "scurt", faraDetalii: true })).join("") + "</div>" +
      (r.amanari.some(dupaGarda) ? notita("Garda se termină la " + ora(r.durataGarda) + ". O amintire de după această oră nu mai ajunge la tine.") : "");
  }

  // ---------------------------------------------------------------- Spitalul și jurnalul

  function deseneazaResurse() {
    const r = stare.reguli, res = Motor.resurse(stare), inSala = Motor.operatiiInCurs(stare), sfarsit = (p) => ora(sfarsitul(p));
    $("echipa").textContent = {
      0: () => "Echipa este liberă",
      1: () => (inSala[0].operatie.mod === "completa" ? "Echipa: în sală până la " : "Jumătate din echipă: în sală până la ") + sfarsit(inSala[0]),
      2: () => "Echipa e împărțită, până la " + orelePeRand(inSala).join(" și ")
    }[inSala.length]();
    const semne = (plin, total, clasa) => '<span class="semne-stoc ' + clasa + '" aria-hidden="true">' + Array.from({ length: total }, (_, i) => "<i" + (i < plin ? ' class="plin"' : "") + "></i>").join("") + "</span>";
    const stoc = (nume, plin, total, clasa) => '<div class="stocul' + (plin ? "" : " epuizat") + '"><span>' + nume + "</span><span><b>" + plin + "</b> din " + total + "</span>" + semne(plin, total, clasa) + "</div>";
    pune($("resurse"), '<div class="aparate">' + Object.keys(r.aparate).map((a) => {
      const libere = stare.aparate[a].some((x) => x <= stare.minut), asteapta = Motor.coada(stare, a).length;
      return '<div class="card aparat' + (libere ? "" : " ocupat") + '">' + pictograma(a, 26) + "<b>" + { eco: "Ecograf", ct: "CT", rx: "Radiologie" }[a] + "</b><span>" + (libere ? (a === "rx" ? "Liberă" : "Liber") : "până la " + ora(Math.min(...stare.aparate[a]))) +
        (asteapta ? ", " + asteapta + " la coadă" : "") + "</span></div>";
    }).join("") + "</div>" +
      '<div class="card">' + stoc("Paturi libere", res.paturiLibere, r.paturi, "paturi") + stoc("Locuri ATI libere", res.atiLibere, r.ati, "ati") + stoc("Unități de sânge", res.sange, r.sange, "sange") + "</div>");
  }

  // Opt ore din programul sălilor, în jurul orei de acum.
  const FEREASTRA = 480;
  function deseneazaCronologia() {
    const total = stare.reguli.durataGarda, cat = Math.min(FEREASTRA, total);
    const de = Math.max(0, Math.min(total - cat, 120 * Math.floor((stare.minut - 240) / 120))), la = de + cat;
    const loc = (m) => (100 * Math.max(0, Math.min(cat, m - de)) / cat).toFixed(2) + "%";
    const bucata = (a, b) => 'style="left:' + loc(a) + ";width:" + (100 * (Math.min(b, la) - Math.max(a, de)) / cat).toFixed(2) + '%"';
    const numeP = (id) => curat(Motor.gaseste(stare, id).nume);
    const seVede = (a, b) => b > de && a < la;
    let ore = "";
    for (let m = de; m <= la; m += cat > 300 ? 120 : 60) ore += '<span style="left:' + loc(m) + '">' + ora(m).slice(0, 2) + "</span>";
    pune($("cronologie"), '<div class="cr-ore" aria-hidden="true">' + ore + "</div>" + stare.sali.map((s, i) => {
      const aici = stare.program.filter((o) => o.sala === i), acum = s.liberaLa > stare.minut;
      return '<div class="cr-rand"><span>Sala ' + (i + 1) + (acum ? ", până la " + ora(s.liberaLa) : ", liberă") + '</span><div class="cr-pista">' + aici.filter((o) => seVede(o.start, o.gata)).map((o) =>
        (seVede(o.pana, o.gata) ? '<div class="cr-gata" ' + bucata(o.pana, o.gata) + "></div>" : "") +
        (seVede(o.start, o.pana) ? '<div class="cr-bloc ' + o.echipa + '" ' + bucata(o.start, o.pana) + ' title="' + numeP(o.pacient) + ", " + ora(o.start) + "–" + ora(o.pana) + '">' + numeP(o.pacient) + "</div>" : "")).join("") + '<i class="cr-acum" style="left:' + loc(stare.minut) + '"></i></div></div>';
    }).join("") + (stare.program.length ? '<p class="cr-legenda">Plin: echipa completă. Contur: echipa parțială. Hașurat: pregătirea sălii.</p>' : ""));
  }

  function deseneazaJurnal() {
    pune($("jurnal"), stare.jurnal.slice().reverse().map((e) =>
      '<li data-fel="' + e.fel + '"><time>' + ora(e.minut) + "</time><span>" + curat(e.text) + "</span></li>").join("") ||
      '<li><span></span><span class="gol">Nimic încă.</span></li>');
  }

  function deseneaza() {
    if (!stare) return;
    if (!ales && sositi().length) ales = sositi().sort((a, b) => b.atentie - a.atentie || b.stadiu - a.stadiu || a.sosire - b.sosire)[0].id;   // primul din listă
    deseneazaVitezele();
    deseneazaZiua();
    deseneazaVederile();
    deseneazaCronologia();
    deseneazaLista();
    deseneazaFisa();
    deseneazaResurse();
    deseneazaJurnal();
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
    if (x.diagnostic) return $("fisa").querySelector('[data-diagnostic="' + x.diagnostic + '"]');
    if (x.ordin) return Array.from($("fisa").querySelectorAll("[data-ordin]")).find((b) => b.dataset.ordin === JSON.stringify(x.ordin)) || null;
    return document.querySelector(x.apasa || x.tinta || "#ghid");
  }
  // Drumul până la țintă: dacă ea stă în altă parte a ecranului, se arată întâi ce trebuie atins ca să ajungi acolo.
  function deAtins() {
    const tinta = tintaPasului(), seVede = (e) => !!e && e.getClientRects().length > 0;
    if (!tinta || tinta.id === "ghid" || tinta.closest(".lamurire")) return tinta;
    if (tinta.closest(".bara")) return seVede(tinta) ? tinta : $("alege-viteza");   // vitezele stau într-un meniu, pe telefon
    const inFisa = tinta.closest("#fisa"), inapoi = () => vedere === "fisa" ? $("inapoi") : $("vederi").querySelector('[data-vedere="lista"]');
    if (!inFisa) {
      if (seVede(tinta)) return tinta;
      if (tinta.closest(".lista")) return inapoi();
      return vedere === "fisa" ? $("inapoi") : $("vederi").querySelector('[data-vedere="' + (tinta.closest(".jurnal") ? "jurnal" : "resurse") + '"]');
    }
    if (!seVede($("fisa"))) return vedere === "lista" ? $("lista-pacienti").querySelector('[data-pacient="' + (pasul().pacient || ales) + '"]') : inapoi();
    const inFoaie = tinta.closest(".foaie");
    if (foaie && (!inFoaie || inFoaie.id !== "r-" + foaie)) return $("r-" + foaie).querySelector("[data-inchide]");
    if (inFoaie && !foaie) return $("f-actiuni").querySelector('[data-rubrica="' + inFoaie.id.slice(2) + '"]') || tinta;
    if (seVede(tinta)) return tinta;
    if (pasul().diagnostic) return $("grupuri").querySelector('[aria-pressed="true"]') || $("cauta");
    return $("f-file").querySelector('[data-fila="' + (tinta.closest("#f-rezultate") ? "rezultate" : "fisa") + '"]');
  }

  function deseneazaGhidul() {
    const x = pasul(), tinta = deAtins(), peDrum = tinta && tinta !== tintaPasului();
    const scris = lipseste(x) && x.lipsa || x.text;
    const text = typeof scris === "function" ? scris(stare.reguli) : scris;
    const cate = TUTORIAL.pacienti.length, al = TUTORIAL.pacienti.findIndex((y) => y.id === x.pacient) + 1;
    const intai = !peDrum ? "" : tinta.hasAttribute("data-inchide") ? "Întâi închide foaia deschisă." : tinta.id === "inapoi" ? "Întâi întoarce-te la lista de pacienți." : tinta.id === "alege-viteza" ? "Întâi atinge viteza de acum." :
      tinta.id === "cauta" ? "Șterge ce ai căutat, ca să vezi toată lista." : tinta.dataset.grup ? "Atinge din nou grupul ales, ca să vezi toată lista." : "Întâi atinge „" + (tinta.dataset.nume || tinta.textContent.trim()) + "”.";
    pune($("ghid"), '<p class="ghid-sus">Tutorial, pasul ' + (tutorial.pas + 1) + " din " + TUTORIAL.pasi.length + (al ? ". Pacientul " + al + " din " + cate : "") + "</p>" +
      "<p>" + curat(text) + (intai ? " <b>" + curat(intai) + "</b>" : "") + "</p>" +
      (tutorial.gresit ? '<p class="ghid-gresit">' + curat(tutorial.gresit) + "</p>" : "") +
      (seCiteste(x) && !peDrum ? '<button type="button" class="principal" data-mai-departe data-cheie="g:mai">Mai departe</button>' : ""));
    document.querySelectorAll(".tinta").forEach((e) => { if (e !== tinta) e.classList.remove("tinta"); });
    if (!tinta || tinta.id === "ghid") return;
    tinta.classList.add("tinta");
    const loc = tutorial.pas + (peDrum ? tinta.dataset.cheie || tinta.id : "");
    if (tutorial.aratat === loc) return;
    tutorial.aratat = loc;
    if (tinta.closest(".f-corp, .foaie-corp, .panou")) tinta.scrollIntoView({ block: tinta.offsetHeight > 260 ? "start" : "center" });
  }

  function treci() {
    tutorial.pas++;
    tutorial.deLa = stare.minut;
    tutorial.gresit = "";
    const tinta = tintaPasului();
    if (foaie && !(tinta && tinta.closest("#r-" + foaie))) foaie = null;   // foaia de la pasul dinainte nu mai e de folos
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

  // În tutorial merge doar ce cere pasul, plus drumul până acolo, foile, explicațiile și ieșirea.
  const MEREU = "#ghid, #vederi, #inapoi, #iesire, #lamurire, #alege-viteza, [data-fila], [data-inchide], [data-grup], [data-explica], [data-rubrica], [data-noutati], [data-arata]";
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
    const b = e.target.closest("button");
    if (!b) return;
    const x = pasul(), tinta = tintaPasului(), drum = deAtins();
    if (tinta && tinta.contains(b) && !seCiteste(x) && !b.disabled) {
      verificaDupa(() => {
        const ultimul = stare.istoric[stare.istoric.length - 1];
        return !!x.apasa || !!ultimul && ultimul.pacient === x.pacient && (x.ordin ? ultimul.tip === x.ordin.tip : !!x.diagnostic && ultimul.tip === "diagnostic" && ultimul.diagnostic === x.diagnostic);
      });
    } else if (!b.closest(MEREU) && !(drum && drum !== tinta && drum.contains(b))) {
      e.stopImmediatePropagation();
      gresit(b.dataset.diagnostic && x.diagnostic ? "Alege „" + REGULI.diagnostice.flatMap((g) => g.lista).find((d) => d.id === x.diagnostic).nume + "”." : "");
    }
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
      // Punctul sau virgula de după termen rămâne lângă el: altfel, pe telefon, poate ajunge singur pe rândul următor.
      const semn = (text.slice(x.la).match(/^[.,;:)]+/) || [""])[0];
      const buton = butonLamurire("termen:" + x.i + ":" + x.fel, text.slice(x.de, x.la));
      html += curat(text.slice(loc, x.de)) + (semn ? '<span class="lipit">' + buton + curat(semn) + "</span>" : buton);
      loc = x.la + semn.length;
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
    return '<section class="card indiciu" aria-label="Indiciu">' + (Motor.indiciuValabil(stare, p) ? '<p class="indiciu-text"><b>Indiciu.</b> ' + curat(p.indiciu.text) + "</p>" : "") +
      buton(p, { tip: "indiciu" }, "Cere un indiciu", ramase === 1 ? "Mai ai unul, din " + cate : "Mai ai " + ramase + " din " + cate + " pentru toată garda", { semn: "indiciu", clasa: "rand" }) + "</section>";
  }

  // Valoarea pacientului deschis, față de intervalul normal. Fără nicio interpretare în plus.
  function scara(nume) {
    const p = !$("ecran-joc").hidden && ales && Motor.gaseste(stare, ales), x = EXPLICATII.analize[nume];
    const v = p && p.analize.filter((a) => a.sosite).reverse().flatMap((a) => a.valori).find((y) => y.nume === nume);
    if (!v || !x.normal || x.negativ) return "";
    const [a, b] = x.normal, lat = b - a, de = Math.max(0, Math.min(a - lat, v.numar - lat * .4)), la = Math.max(b + lat, v.numar + lat * .4);
    const loc = (y) => (100 * (y - de) / (la - de)).toFixed(1) + "%", iesit = v.numar < a || v.numar > b;
    return '<div class="scara' + (iesit ? " iesit" : "") + '" role="img" aria-label="' + curat(nume + " " + v.valoare + ", " + normalul(x)) + '"><i class="normal" style="left:' + loc(a) + ";width:" + (100 * lat / (la - de)).toFixed(1) + '%"></i><i class="valoare" style="left:' + loc(v.numar) + '"></i><b>' + curat(v.valoare) + "</b></div>";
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
    if (fel === "analiza") {
      const x = una(id, E.analize[id]);
      return { titlu: x.titlu, html: scara(id) + x.html };
    }
    if (fel === "stadii") return una("Stadiile", { text: E.stadii });
    const lista = (titlu, randuri) => ({ titlu: titlu, html: "<dl>" + randuri.map(([nume, text]) => "<div><dt>" + curat(nume) + "</dt><dd>" + curat(text) + "</dd></div>").join("") + "</dl>" });
    return {
      investigatii: () => lista("Investigațiile", Object.values(E.investigatii).map((x) => [x.nume, x.text])),
      consulturi: () => lista("Specialitățile", Object.keys(REGULI.consulturi).map((x) => [REGULI.consulturi[x], E.consulturi[x]])),
      diagnostic: () => lista("Diagnosticele", REGULI.diagnostice.flatMap((g) => g.lista).map((x) => [x.nume, E.diagnostice[x.id]])),
      manevre: () => lista("Manevrele", E.manevre.map((x) => [x.nume, x.text])),
      decizie: () => lista("Deciziile", E.decizii.map((x) => [x.nume, x.text]))
    }[id]();
  }

  // Timpul se oprește cât se citește și pornește din nou la închidere, dacă mergea.
  let opritDeLamurire = false, deUnde = null;
  function deschideLamurirea(cheie, buton) {
    const x = lamurirea(cheie);
    $("lamurire").innerHTML = '<div class="lamurire-cap"><h2>' + curat(x.titlu) + '</h2><button type="button" class="rotund secundar" aria-label="Închide">' + pictograma("inchide", 22) + "</button></div>" + x.html;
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

    // O decizie se atinge ca să ajungi la lecția și la sursele pacientului ei.
    const deciziile = (lista) => '<div class="card">' + lista.map((x) => '<button type="button" class="decizie" data-surse="' + curat(x.pacient) + '" aria-describedby="spre-lectie"><span class="decizie-cap"><b>' + curat(x.nume) + '</b><span class="verdict ' + x.verdict + '">' + verdict[x.verdict] + "</span></span>" +
        "<strong>" + curat(x.titlu) + "</strong><span>" + curat(x.text) + "</span>" + (x.noroc ? '<span class="noroc">Rezultat: ' + curat(peMic(x.noroc)) + "</span>" : "") + pictograma("inainte", 20) + "</button>").join("") + "</div>";
    const restul = d.decizii.slice(10), riscante = restul.filter((x) => x.verdict === "riscanta").length;
    const numar = (n) => n + (n % 100 > 19 ? " de " : " ");
    const puncte = (p) => String(Math.round(p.puncte * p.gravitate * 100) / 100).replace(".", ",") + " din " + p.gravitate;

    // Unde a ajuns fiecare: o bară împărțită după numărul de pacienți.
    const parti = [["operat", ["operat", "operatCuComplicatii"], "operat", "operați"], ["internat", ["internatNeoperat"], "internat", "internați"], ["preluat", ["preluat"], "preluat", "preluați"],
      ["externat", ["externat"], "externat", "externați"], ["ramas", ["ramasInUPU"], "rămas în UPU", "rămași în UPU"], ["decedat", ["decedat"], "deces", "decese"]]
      .map(([clasa, fel, unu, multe]) => [clasa, d.pacienti.filter((p) => fel.includes(p.fel)).length, unu, multe]).filter((x) => x[1]);

    const pacientul = (p) => '<details class="card dosar" id="dosar-' + curat(p.id) + '"><summary><span><b>' + curat(p.nume) + "</b><small>" + curat(p.diagnostic) + '</small></span><span class="puncte-caz">' + puncte(p) + "</span>" + pictograma("mai", 20) + "</summary>" +
      '<div class="dosar-corp"><p><b>' + curat(p.rezultat) + "</b></p>" +
      '<ul class="judecata">' + p.judecata.map((x) => '<li class="' + x.fel + '"><b>' + curat(x.ce) + ":</b> " + curat(x.text) + ".</li>").join("") + "</ul>" +
      '<p><b>La sosire.</b> ' + cuTermeni(p.laSosire.motiv) + " " + cuTermeni(p.laSosire.examen) + " " + p.laSosire.semne + ".</p>" +
      (p.pereche ? '<p class="pereche"><b>Se putea confunda cu: ' + curat(peMic(p.pereche.nume)) + ".</b> " + cuTermeni(p.pereche.despart) + "</p>" : "") +
      '<p class="lectie">' + cuTermeni(p.lectie) + "</p>" + (explica() ? "<p>" + curat(EXPLICATII.diagnostice[p.id]) + "</p>" : "") + sursele(p) +
      "<dl><div><dt>Pacient</dt><dd>" + p.varsta + " ani, sosire la " + p.sosire + "</dd></div>" +
      "<div><dt>Diagnostic prezumtiv</dt><dd>" + (p.prezumtive.length ? p.prezumtive.map((x) => curat(x.nume) + " (" + x.ora + ")").join(", apoi ") +
          { corect: ", corect", incomplet: ", incomplet", gresit: ", greșit" }[p.nivelDiagnostic] : "nestabilit") + "</dd></div>" +
      (p.risc ? "<div><dt>Risc asumat</dt><dd>Deces " + p.risc.deces + ", complicații " + p.risc.complicatii + ". Minimul cazului: " + p.risc.decesMinim + ", " + p.risc.complicatiiMinim + ".</dd></div>" : "") +
      "<div><dt>Evoluție</dt><dd>" + (p.agravari.map((a) => a.ora + " " + a.stadiu.toLowerCase() + " (risc " + a.risc + " în " + REGULI.intervalEvolutie + " min)").join("; ") || "Fără agravare") + "</dd></div>" +
      p.consulturi.map((x) => "<div><dt>Consult " + peMic(x.nume) + ", " + x.ora + "</dt><dd>" + (x.preluat ? "Preluat" : "Nu preia") + "</dd></div>").join("") +
      p.rezultate.map((x) => "<div><dt>" + numeRezultat(x) + ", " + Motor.ora(stare, x.minut) + "</dt><dd>" + cuTermeni(x.imagine) + (x.concludent ? "" : " (neconcludent)") + "</dd></div>").join("") +
      p.ecg.map((x) => "<div><dt>ECG, " + Motor.ora(stare, x.cerut) + "</dt><dd>" + cuTermeni(x.text) + "</dd></div>").join("") + "</dl>" + recoltarile(p) + "</div></details>";

    $("ecran-final").innerHTML =
      '<header class="final-cap"><div class="final-scor">' + d.scor + "<small> din 100</small></div><h1>Garda s-a încheiat la " + d.ora + "</h1>" +
      "<p>Scorul judecă deciziile: la operație contează riscul asumat, nu norocul. După rezultatele reale ar fi fost " + d.scorRezultate + ".</p>" +
      '<p class="final-care">' + (tutorial ? "Tutorial." : curat(cuMare(numeGarda(d.seed)) + ", nivel " + peMic(d.nivel)) + ".") + (d.indicii ? " Indicii cerute: " + d.indicii + "." : "") + "</p></header>" +
      '<div class="final-corp">' +
      (nota ? '<p class="card nota" role="status">' + curat(nota) + "</p>" : "") +
      (tutorial ? '<div class="ghid ghid-final"><p><b>Ai terminat tutorialul.</b> Așa arată sfârșitul oricărei gărzi. Întâi vezi deciziile care au contat, apoi, la fiecare pacient, ce avea, câte puncte ai luat, lecția cazului și sursele ei.</p>' +
        "<p>Apendicita nu a luat toate punctele, pentru că pacientul s-a agravat cât a așteptat. O gardă adevărată ține 24 de ore, iar pacienții vin și câte doi odată. Acolo timpul nu se mai oprește singur: la o noutate doar încetinește, deci apasă Pauză când vrei să citești. Începe cu nivelul Ușor.</p></div>" : "") +
      '<section class="card bilant" id="bilant"><p>' + d.bilant + '</p><div class="bilant-bara" aria-hidden="true">' + parti.map(([clasa, n]) => '<i class="' + clasa + '" style="flex-grow:' + n + '"></i>').join("") + "</div>" +
        "<ul>" + parti.map(([clasa, n, unu, multe]) => '<li class="' + clasa + '"><b>' + n + "</b> " + (n === 1 ? unu : multe) + "</li>").join("") + "</ul></section>" +

      '<div class="titlu"><h2>Deciziile care au contat</h2></div>' +
      '<p class="nota-mica" id="spre-lectie">Verdictul judecă riscul pe care l-ai acceptat, nu rezultatul. O decizie riscantă poate ieși bine, iar una bună poate ieși prost. Atinge o decizie ca să vezi lecția și sursele.</p>' +
      deciziile(d.decizii.slice(0, 10)) + (restul.length ? '<details class="restul"><summary>Vezi și ' + (restul.length === 1 ? "ultima observație" : "celelalte " + numar(restul.length) + "observații") +
        (riscante ? ", dintre care " + (riscante === 1 ? "una riscantă" : riscante + " riscante") : "") + "</summary>" + deciziile(restul) + "</details>" : "") +

      '<div class="titlu"><h2 id="final-pacienti" tabindex="-1">Pacienții</h2></div>' +
      '<p class="nota-mica">La fiecare pacient găsești lecția cazului și sursele ei, cu linkuri. Sursele susțin partea medicală; punctele, șansele de agravare și riscurile la operație sunt reguli ale jocului. Riscul de complicații este pentru cei care supraviețuiesc operației.</p>' +
      d.pacienti.map(pacientul).join("") +
      '<div class="final-altele"><button type="button" class="secundar" id="aceeasi-garda">' + (tutorial ? "Reia tutorialul" : "Reia aceeași gardă") + '</button><button type="button" class="secundar" id="la-start">Înapoi la început</button></div></div>' +
      '<div class="final-butoane"><button type="button" class="actiune mare" id="garda-noua">' + (tutorial ? "Joacă prima gardă, nivel ușor" : "Altă gardă") + "</button>" +
      (tutorial ? "" : '<button type="button" class="raport" id="raport">' + pictograma("trimite") + "<span>" + (poateTrimite() ? "Trimite raportul" : "Descarcă raportul") + "</span></button>") + "</div>";

    $("ecran-final").querySelectorAll("[data-surse]").forEach((b) => { b.onclick = () => {
      const dosar = $("dosar-" + b.dataset.surse), surse = $("surse-" + b.dataset.surse);
      dosar.open = true;
      if (surse) surse.open = true;
      dosar.scrollIntoView({ block: "start" });
      dosar.querySelector("summary").focus({ preventScroll: true });
    }; });

    const acelasiNivel = stare.nivel;
    $("garda-noua").onclick = () => porneste(seedNou(!tutorial && eScurta(d.seed)), acelasiNivel);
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
    descrieNivelul();
    deseneazaGardaZilei();
  });
  $("formular-start").addEventListener("submit", (e) => {
    e.preventDefault();
    porneste($("seed").value.trim().replace(/^8h-/i, REGULI.gardaScurta.cod) || seedNou());
  });
  $("joaca-scurta").addEventListener("click", () => porneste(seedNou(true)));
  // Cu o explicație deschisă, butonul scrie „Continuă”, deci o închide și pornește timpul.
  function schimbaPauza() {
    const citea = !$("lamurire").hidden;
    inchideLamurirea();
    puneP(citea ? false : !pauza);
  }
  $("pauza").addEventListener("click", schimbaPauza);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !$("ecran-joc").hidden) inapoiCuUnPas(true);
    else if (e.key === "Escape") inchideLamurirea();
    if ($("ecran-joc").hidden || $("tura").open || e.repeat || e.target.tagName === "INPUT" || e.ctrlKey || e.altKey || e.metaKey) return;
    const v = [...REGULI.viteze, SALT][Number(e.key) - 1];
    if (tutorial) {   // ca apăsarea pe buton, ca să fie verificată la fel
      const b = e.key.toLowerCase() === "p" ? $("pauza") : v && $("viteze").querySelector('[data-viteza="' + v + '"]');
      if (b) b.click();
      return;
    }
    if (e.key.toLowerCase() === "p") schimbaPauza();
    if (v) alegeViteza(v);
  });
  ["pointerdown", "keydown", "wheel"].forEach((x) => document.addEventListener(x, () => { atins = Date.now(); }, { passive: true, capture: true }));
  $("sare").checked = citeste(SARE) !== false;
  $("sare").addEventListener("change", (e) => { pastreaza(SARE, e.target.checked); });
  $("ecran-joc").addEventListener("click", (e) => {
    const b = e.target.closest("[data-viteza]");
    if (b) alegeViteza(b.dataset.viteza === SALT ? SALT : Number(b.dataset.viteza));
    else if (e.target.closest("#alege-viteza")) { vitezeDeschise = !vitezeDeschise; deseneaza(); }
    else if (vitezeDeschise) { vitezeDeschise = false; deseneazaVitezele(); }
  });
  $("lista-pacienti").addEventListener("click", (e) => {
    const b = e.target.closest("[data-pacient]");
    if (b) deschideFisa(b.dataset.pacient);
  });
  $("lista-pacienti").addEventListener("toggle", (e) => {
    if (e.target.dataset.grup && !tutorial) deschise[e.target.open ? "add" : "delete"](e.target.dataset.grup);
  }, true);
  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-explica]");
    if (b) deschideLamurirea(b.dataset.explica, b);
  });

  // Ordinele date din foi. După analize, ECG și renunțarea la un ordin, foaia rămâne deschisă, ca să poți cere și altceva.
  function da(ordin) {
    stingeVazutele();
    const r = Motor.executa(stare, Object.assign({ pacient: ales }, ordin));
    if (r.ok && !["analize", "ecg", "anuleaza"].includes(ordin.tip)) {
      foaie = ordin.tip === "diagnostic" && dinDecizie ? "decizie" : null;   // diagnosticul schimbat din foaia de decizie se întoarce la ea
      if (ordin.tip !== "indiciu" && ordin.tip !== "diagnostic") { fila = "fisa"; $("f-corp").scrollTop = 0; }
    }
    salveazaPartida();
    deseneaza();
  }
  // Pe ecran tactil, operația pornește doar dacă butonul e ținut apăsat, ca o atingere din greșeală să nu trimită pe nimeni în sală.
  const TINE_MS = 550;
  let tinut = null, cuDegetul = false, tinutDestul = false;
  $("fisa").addEventListener("pointerdown", (e) => {
    const b = e.target.closest("[data-tine]");
    cuDegetul = e.pointerType !== "mouse";
    if (!b || b.disabled || !cuDegetul) return;
    b.classList.add("apasat");
    tinut = setTimeout(() => {
      const acum = Array.from($("fisa").querySelectorAll("[data-tine]")).find((x) => x.dataset.ordin === b.dataset.ordin);
      lasa();
      if (!acum || acum.disabled) return;
      tinutDestul = true;
      acum.click();
      tinutDestul = false;
    }, TINE_MS);
  });
  function lasa() {
    clearTimeout(tinut);
    tinut = null;
    $("fisa").querySelectorAll(".apasat").forEach((x) => x.classList.remove("apasat"));
  }
  ["pointerup", "pointercancel"].forEach((x) => document.addEventListener(x, lasa));
  $("fisa").addEventListener("contextmenu", (e) => { if (e.target.closest("[data-tine]")) e.preventDefault(); });

  $("fisa").addEventListener("click", (e) => {
    const cu = (nume) => e.target.closest("[data-" + nume + "]");
    let b;
    if (e.target.id === "fundal" || cu("inchide")) inchideFoaia();
    else if ((b = cu("rubrica"))) deschideFoaia(b.dataset.rubrica);
    else if ((b = cu("fila"))) { fila = b.dataset.fila; deseneaza(); $("f-corp").scrollTop = 0; }
    else if ((b = cu("noutati"))) arataRezultatul(() => $("f-rezultate").querySelector(".proaspat"));
    else if ((b = cu("arata"))) arataRezultatul(() => Array.from($("f-rezultate").querySelectorAll("[data-rezultat]")).find((x) => x.dataset.rezultat === b.dataset.arata));
    else if ((b = cu("grup"))) { grupAles = grupAles === b.dataset.grup ? null : b.dataset.grup; $("cauta").value = ""; deseneaza(); }
    else if ((b = cu("regiune"))) {
      const x = b.dataset.regiune, toate = Object.keys(stare.reguli.aparate.rx.regiuni);
      regiuni = toate.filter((y) => (y === x) !== regiuni.includes(y));
      deseneaza();
    }
    else if ((b = cu("diagnostic"))) da({ tip: "diagnostic", diagnostic: b.dataset.diagnostic });
    else if ((b = cu("ordin"))) {
      if (b.hasAttribute("data-tine") && cuDegetul && e.detail && !tinutDestul) { b.classList.add("indemn"); return; }   // atins, dar nu ținut apăsat
      const ordin = JSON.parse(b.dataset.ordin);
      if (ordin.tip === "externeaza" && !confirm("Externezi pacientul " + Motor.gaseste(stare, ales).nume + "? Nu mai poate fi adus înapoi.")) return;
      if (ordin.tip === "anuleaza" && !confirm(intrebareaAnularii(Motor.anularea(stare, Motor.gaseste(stare, ales), ordin.ce)))) return;
      da(ordin);
    }
  });
  // Duce la un rezultat, în fila lui, și tastatura odată cu el.
  function arataRezultatul(care) {
    fila = "rezultate";
    deseneaza();
    const e = care();
    if (!e) return;
    e.focus({ preventScroll: true });
    e.scrollIntoView({ block: "start", behavior: "auto" });
  }
  $("cauta").addEventListener("input", () => {
    if ($("cauta").value && grupAles) { grupAles = null; deseneaza(); }
    filtreazaDiagnosticele();
  });
  $("inapoi").addEventListener("click", () => puneVedere("lista"));

  // Butonul „înapoi” al telefonului: închide explicația, apoi foaia, apoi fișa, apoi iese la început, cu garda salvată.
  function inapoiCuUnPas(doarCeEDeschis) {
    if ($("tura").open) $("tura").close();
    else if (!$("lamurire").hidden) inchideLamurirea();
    else if (foaie) inchideFoaia();
    else if (doarCeEDeschis) return;
    else if (vedere !== "lista" && $("vederi").offsetParent !== null || vedere === "fisa" && $("inapoi").offsetParent) puneVedere("lista");
    else $("iesire").click();
  }
  const tineInapoi = () => { try { if (!(history.state && history.state.garda)) history.pushState({ garda: true }, ""); } catch (e) { /* fără istoric, butonul iese din joc, iar garda e salvată */ } };
  window.addEventListener("popstate", () => {
    if (!$("ecran-joc").hidden) { inapoiCuUnPas(); if (!$("ecran-joc").hidden) tineInapoi(); }
    else if (!$("ecran-final").hidden) laStart();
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
  ["critici", "f-critici"].forEach((id) => $(id).addEventListener("click", () => deschideFisa($(id).dataset.pacient)));
  window.addEventListener("resize", () => { if (stare && !$("ecran-joc").hidden) deseneaza(); });
  $("iesire").addEventListener("click", iesi);
  ["la-tutorial", "la-tutorial-intai"].forEach((id) => $(id).addEventListener("click", pornesteTutorialul));
  ["alta-garda", "garzile-tale"].forEach((id) => $(id).addEventListener("click", () => desface(id, $(id).getAttribute("aria-expanded") !== "true")));
  $("tema").addEventListener("click", () => {
    const i = TEME.findIndex((x) => x[0] === (citeste(TEMA) || "auto"));
    pastreaza(TEMA, TEME[(i + 1) % TEME.length][0]);
    punTema();
  });
  intuneric.addEventListener("change", punTema);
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
