/*
  MOTORUL JOCULUI: timp, resurse, evoluția pacienților, scor și debriefing.
  Nu știe nimic despre interfață. Merge la fel în browser și în Node.

    const stare = Motor.creeaza(seed, CAZURI, REGULI);
    Motor.executa(stare, { tip: "opereaza", pacient: "apendicita", echipa: "partiala" });
    Motor.avanseaza(stare, 30);
    Motor.debriefing(stare);
*/
const Motor = (function () {
  "use strict";

  const STADII = ["Stabil", "Agravat", "Critic", "Decedat"];
  const DECEDAT = 3;

  // ---------------------------------------------------------------- Hazard

  /*
    Fiecare aruncare are o etichetă (pacient + eveniment + numărul verificării)
    și depinde doar de seed și de etichetă. O decizie luată la un pacient nu
    schimbă deci norocul celorlalți. Întoarce un număr în [0, 1).
  */
  function zar(seed, eticheta) {
    const text = seed + "|" + eticheta;
    let h = 2166136261;
    for (let i = 0; i < text.length; i++) {
      h = Math.imul(h ^ text.charCodeAt(i), 16777619);
    }
    h = Math.imul(h ^ (h >>> 16), 2246822507);
    h = Math.imul(h ^ (h >>> 13), 3266489909);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // ---------------------------------------------------------------- Ajutoare

  function ora(stare, minut) {
    const total = (stare.reguli.oraStart * 60 + minut) % 1440;
    const doua = (n) => String(n).padStart(2, "0");
    return doua(Math.floor(total / 60)) + ":" + doua(total % 60);
  }

  const cuMare = (text) => text.charAt(0).toUpperCase() + text.slice(1);
  // „Analize” devine „analize”, dar „CT” și „eFAST” rămân neschimbate.
  function initialaMica(text) {
    return /^.[a-zăâîșț]/.test(text) ? text.charAt(0).toLowerCase() + text.slice(1) : text;
  }

  // Boala, cu numele ei de acum: unele devin altceva după agravare (diagnosticAgravat, în cazuri.js).
  const numeleBolii = (p) => (p.agravari.length && p.caz.diagnosticAgravat) || p.caz.diagnostic;

  function gaseste(stare, id) {
    return stare.pacienti.find((p) => p.id === id);
  }

  function eActiv(p) {
    return p.loc === "upu" || p.loc === "pat" || p.loc === "ati" || p.loc === "sala";
  }

  // Netratat = încă poate să se agraveze.
  function eNetratat(p) {
    return eActiv(p) && p.loc !== "sala" && !p.operat;
  }

  // Cât pacientul e mutat între ATI și secție, își păstrează și locul de unde pleacă: dacă mutarea se oprește, are unde rămâne.
  const ocupaLoc = (p, fel) => p.rezervat === fel || (p.loc === fel && !!p.activitate && p.activitate.tip === "interneaza");
  function locuriOcupate(stare, fel) {
    return stare.pacienti.filter((p) => ocupaLoc(p, fel)).length;
  }

  function resurse(stare) {
    const r = stare.reguli;
    return {
      paturiLibere: r.paturi - locuriOcupate(stare, "pat"),
      atiLibere: r.ati - locuriOcupate(stare, "ati"),
      sange: stare.sange,
      saliLibere: stare.sali.filter((s) => s.liberaLa <= stare.minut).length
    };
  }

  function noteaza(stare, p, fel, text) {
    stare.jurnal.push({ minut: stare.minut, pacient: p ? p.id : null, fel: fel, text: text });
  }

  // ---------------------------------------------------------------- Formele unei boli

  // Ce poate schimba o formă față de caz.
  const CHEI_FORMA = ["id", "sansa", "diagnostic", "lectie", "sansaAgravare", "analize", "ecografie", "ct", "tratament", "internare", "scor", "riscDecesStadiu", "stabilizare", "operatie", "motivOperatie", "motiv", "varsta", "stadii", "indiciu", "sonde", "ctNativ", "contrastNecesar", "contrastDoarStabil", "radiografii", "ctHotaraste", "diagnosticAgravat", "formaDinSemne"];

  // Stadiile cazului, cu ce diferă la o formă sau la o prezentare: pentru fiecare stadiu, examenul și semnele schimbate, sau null.
  const cuStadiile = (caz, schimbari) => caz.stadii.map((s, i) => {
    const nou = (schimbari || [])[i];
    return nou ? Object.assign({}, s, nou.examen && { examenAlte: undefined }, nou, { semne: Object.assign({}, s.semne, nou.semne) }) : s;
  });

  // Cazul complet pentru fiecare formă; un caz fără forme se întoarce neschimbat.
  function formele(caz) {
    if (!caz.forme) return [caz];
    return caz.forme.map((f) => {
      const c = Object.assign({}, caz, { forma: f.id });
      delete c.forme;
      ["diagnostic", "lectie", "tratament", "internare", "scor", "riscDecesStadiu", "stabilizare", "motiv", "varsta", "sonde", "contrastNecesar", "contrastDoarStabil", "radiografii", "ctHotaraste", "diagnosticAgravat", "formaDinSemne"].forEach((k) => { if (k in f) c[k] = f[k]; });
      if (f.operatie) c.operatie = Object.assign({}, caz.operatie, f.operatie);   // doar ce diferă
      if (f.indiciu) c.indiciu = Object.assign({}, caz.indiciu, f.indiciu);   // doar ce diferă
      // Motivul operației din indiciu, după ce CT-ul a arătat forma.
      if (f.motivOperatie) c.indiciu = Object.assign({}, c.indiciu, { tratament: Object.assign({}, c.indiciu.tratament, { operatie: f.motivOperatie }) });
      const sanse = [].concat("sansaAgravare" in f ? f.sansaAgravare : []);   // una, pentru pacientul stabil, sau trei
      c.stadii = cuStadiile(caz, f.stadii).map((s, i) => (i in sanse ? Object.assign({}, s, { sansaAgravare: sanse[i] }) : s));
      const inv = caz.investigatie;
      const noi = f.analize || [];
      c.investigatie = {
        ecg: inv.ecg,
        analize: (inv.analize || []).filter((a) => !noi.some((x) => x.nume === a.nume)).concat(noi),
        ecografie: (f.ecografie || []).concat(inv.ecografie || []),
        ct: (f.ct || []).concat(inv.ct || []),
        ctNativ: (f.ctNativ || []).concat(inv.ctNativ || [])
      };
      return c;
    });
  }

  // Forma se trage la sosire și nu se mai schimbă.
  function trageForma(seed, caz, cea) {
    const lista = formele(caz);
    if (!caz.forme) return caz;
    if (cea) return lista.find((c) => c.forma === cea);   // o prezentare poate fi doar a unei forme
    let z = zar(seed, caz.id + ":forma") * caz.forme.reduce((t, f) => t + f.sansa, 0);
    const i = caz.forme.findIndex((f) => (z -= f.sansa) < 0);
    return lista[i < 0 ? lista.length - 1 : i];
  }

  /*
    Prezentările: cum arată boala la sosire (motiv, examen, semne vitale, ECG). Boala, tratamentul, riscurile și punctele rămân ale cazului.
    Prima din listă este cea obișnuită; restul vin din „prezentari”, în cazuri.js. La perechile de boli care arată la fel la sosire
    se pot schimba și vârsta, sexul, partea corpului (în diagnostic și în imagini) și analizele care le-ar despărți prea ușor.
  */
  const CHEI_PREZENTARE = ["id", "motiv", "stadii", "ecg", "evidentClinic", "nota", "forma", "varsta", "sex", "diagnostic", "analize", "ecografie", "ct", "ctNativ", "radiografii", "operatie", "pereche"];
  function prezentarile(caz) {
    const { prezentari, ...obisnuit } = caz;
    if (!prezentari) return [caz];
    return [obisnuit].concat(prezentari.filter((x) => !x.forma || !caz.forma || x.forma === caz.forma).map((x) => {
      const c = Object.assign({}, obisnuit, {
        prezentare: x.id, nota: x.nota, motiv: x.motiv, evidentClinic: "evidentClinic" in x ? x.evidentClinic : caz.evidentClinic,
        stadii: cuStadiile(caz, x.stadii), investigatie: Object.assign({}, caz.investigatie)
      });
      ["varsta", "sex", "diagnostic", "radiografii", "pereche"].forEach((k) => { if (k in x) c[k] = x[k]; });
      if (x.operatie) c.operatie = Object.assign({}, caz.operatie, { nume: x.operatie.nume });   // doar numele: riscurile rămân ale bolii
      ["ecg", "ecografie", "ct", "ctNativ"].forEach((k) => { if (x[k]) c.investigatie[k] = x[k]; });
      if (x.analize) c.investigatie.analize = (caz.investigatie.analize || []).filter((a) => !x.analize.some((y) => y.nume === a.nume)).concat(x.analize);
      return c;
    }));
  }

  // Capcanele gărzii: ce parte din pacienți arată altfel decât de obicei ține de nivel. Restul au prezentarea obișnuită.
  const cateCapcane = (stare, pacienti) => Math.round(nivelul(stare.reguli, stare.nivel).capcane * pacienti);
  function alegeCapcanele(stare, cazuri) {
    const cate = cateCapcane(stare, cazuri.length);
    const zarul = (c) => zar(samanta(stare), c.id + ":capcana");
    return cazuri.filter((c) => c.prezentari).sort((a, b) => zarul(a) - zarul(b)).slice(0, cate).map((c) => c.id);
  }
  // Forma și prezentarea unui pacient. O prezentare poate cere o anumită formă; altfel, forma are zarul ei.
  function trageCazul(stare, dinFisier, capcana) {
    const lista = dinFisier.prezentari || [];
    const x = capcana ? lista[Math.floor(zar(samanta(stare), dinFisier.id + ":prezentare") * lista.length)] : null;
    const toate = prezentarile(trageForma(samanta(stare), dinFisier, x && x.forma));
    return x ? toate.find((c) => c.prezentare === x.id) : toate[0];
  }

  /*
    Fiecare boală are trei pacienți, cu aceleași semne, dar cu alt motiv și alte descrieri. Într-o gardă vine unul singur.
    Primul este textul din caz („examen”, „text”), iar ceilalți doi stau alături, în „examenAlte” și în „alte”. Dacă lipsesc, textul e același la toți.
  */
  const PACIENTI_PE_CAZ = 3;
  function pacientul(caz, care) {
    const text = (v) => care && v.alte ? Object.assign({}, v, { text: v.alte[care - 1] }) : v;
    const examen = (s) => s && Object.assign({}, s, care && s.examenAlte && { examen: s.examenAlte[care - 1] }, s.dupaDren && { dupaDren: examen(s.dupaDren) });
    const texte = (x) => Object.fromEntries(Object.entries(x).map(([k, v]) => [k, Array.isArray(v) && k !== "analize" ? v.map(text) : v]));
    return Object.assign({}, caz, { stadii: caz.stadii.map(examen), investigatie: texte(caz.investigatie) }, caz.radiografii && { radiografii: texte(caz.radiografii) });
  }

  // Nivelul de dificultate. Zarurile țin și de el, ca garda jucată la un nivel să nu dezvăluie pacienții celuilalt.
  const NIVEL_OBISNUIT = { id: "mediu", nume: "Mediu", capcane: 0 };
  const nivelul = (reguli, id) => (reguli.niveluri || []).find((x) => x.id === id) || NIVEL_OBISNUIT;
  const samanta = (stare) => stare.nivel === NIVEL_OBISNUIT.id ? stare.seed : stare.seed + ":" + stare.nivel;

  // Operația de acum: după dren sau după agravare, un caz poate cere altă operație.
  const operatia = (p) => Object.assign({}, p.caz.operatie, p.dren !== null && p.caz.operatie.dupaDren, p.caz.operatie[["stabil", "agravat", "critic"][p.stadiu]]);

  // O valoare pentru toate stadiile sau trei, câte una pe stadiu.
  const peStadiu = (x, stadiu) => Array.isArray(x) ? x[stadiu] : x;

  // ---------------------------------------------------------------- Verificarea cazurilor

  // Întoarce o listă de probleme în limbaj clar; listă goală = totul e în regulă.
  // Diagnosticele potrivite într-un stadiu: după agravare, boala poate deveni alta (prezumtiv.agravat).
  const potrivite = (p, stadiu) => stadiu > 0 && p.caz.prezumtiv.agravat || p.caz.prezumtiv;

  const toateDiagnosticele = (reguli) => reguli.diagnostice.reduce((t, g) => t.concat(g.lista), []);

  function verificaCazuri(cazuri, reguli) {
    const probleme = [];
    const iduri = {};
    cazuri.forEach((caz, i) => {
      const nume = caz.id || "cazul nr. " + (i + 1);
      if (!caz.id) probleme.push(nume + ": lipsește id");
      if (iduri[caz.id]) probleme.push(nume + ": id folosit de două ori");
      iduri[caz.id] = true;
      if ("forme" in caz) {
        const forme = Array.isArray(caz.forme) ? caz.forme : [];
        const gresite = forme.flatMap((f) => Object.keys(f).filter((k) => !CHEI_FORMA.includes(k)));
        if (gresite.length) probleme.push(nume + ": forme: nu se poate schimba „" + gresite.join("”, „") + "”");
        if (forme.length < 2 || !forme.every((f) => f.id && f.sansa > 0) || new Set(forme.map((f) => f.id)).size < forme.length || !caz.investigatie || !Array.isArray(caz.stadii)) {
          probleme.push(nume + ": forme: sunt necesare cel puțin două, fiecare cu id propriu și sansa");
          return;
        }
      }
      if (caz.prezentari !== undefined) {
        const lista = Array.isArray(caz.prezentari) ? caz.prezentari : [];
        const gresite = lista.flatMap((x) => Object.keys(x).filter((k) => !CHEI_PREZENTARE.includes(k)));
        if (gresite.length) probleme.push(nume + ": prezentari: nu se poate schimba „" + gresite.join("”, „") + "”");
        if (!lista.length || !lista.every((x) => x.id && x.motiv && x.nota && Array.isArray(x.stadii) && x.stadii.length <= 3) ||
          new Set(lista.map((x) => x.id)).size < lista.length || !Array.isArray(caz.stadii)) {
          probleme.push(nume + ": prezentari: sunt necesare id propriu, motiv, nota și stadii");
          return;
        }
        if (!lista.every((x) => !x.forma || (caz.forme || []).some((f) => f.id === x.forma))) {
          probleme.push(nume + ": prezentari: forma cerută nu există în caz");
          return;
        }
      }
      formele(caz).flatMap(prezentarile).forEach((c) =>
        verificaCaz(c, nume + (c.forma ? ", forma " + c.forma : "") + (c.prezentare ? ", prezentarea " + c.prezentare : "")));
    });
    return probleme;

    function verificaCaz(c, nume) {
      const cere = (conditie, text) => { if (!conditie) probleme.push(nume + ": " + text); };
      const proc = (x) => typeof x === "number" && x >= 0 && x <= 1;
      const timp = (x) => Number.isInteger(x) && x > 0;
      const sange = (x) => Number.isInteger(x) && x >= 0;
      const unaSauTrei = (x, bun) => Array.isArray(x) ? x.length === 3 && x.every(bun) : bun(x);

      const motive = [].concat(c.motiv || []);
      cere(motive.length && motive.every((m) => typeof m === "string" && m), "motiv trebuie să fie un text sau o listă de texte");
      const alte = (x) => x === undefined || (Array.isArray(x) && x.length === PACIENTI_PE_CAZ - 1 && x.every((m) => typeof m === "string" && m));
      const imaginile = Object.values(c.radiografii || {}).concat(["ecografie", "ct", "ctNativ"].map((k) => (c.investigatie || {})[k] || []));
      cere((c.stadii || []).every((s) => alte(s.examenAlte) && alte((s.dupaDren || {}).examenAlte)) && imaginile.flat().every((v) => alte(v.alte)),
        "alte și examenAlte: exact două texte, pentru al doilea și al treilea pacient");
      cere([undefined, "conservator", "pleurostoma", "consult", "externare"].includes(c.tratament), "tratament poate fi doar \"conservator\", \"pleurostoma\", \"consult\" sau \"externare\"");
      cere(c.tratament !== "consult" || (Array.isArray(c.consult) && c.consult.length && (!reguli || c.consult.every((x) => x in reguli.consulturi))), "consult: trebuie să conțină specialități din reguli.js");
      const dren = c.pleurostomie;
      cere(dren || c.tratament !== "pleurostoma", "tratament \"pleurostoma\" cere și pleurostomie");
      cere(!dren || (dren.rezultat && unaSauTrei(dren.factorRisc, proc)), "pleurostomie: sunt necesare rezultat și factorRisc între 0 și 1");
      cere(!dren || dren.riscComplicatii === undefined || unaSauTrei(dren.riscComplicatii, proc), "pleurostomie.riscComplicatii: o valoare sau trei, între 0 și 1");
      cere(!dren || unaSauTrei(dren.amelioreaza, (x) => x === undefined || typeof x === "boolean"), "pleurostomie: amelioreaza este true, false sau trei valori, pe stadii");
      cere(!dren || !Array.isArray(dren.rezultat) || (dren.rezultat.length === 3 && dren.rezultat.every((x) => typeof x === "string" && x)), "pleurostomie: rezultat este un text sau trei texte, pe stadii");
      Object.keys(c.sonde || {}).forEach((fel) => {
        const x = c.sonde[fel];
        cere(!reguli || fel in reguli.sonde, "sonde: „" + fel + "” nu există în reguli.js");
        cere(unaSauTrei(x.rezultat, (t) => typeof t === "string" && t), "sonde." + fel + ": rezultat este un text sau trei texte, pe stadii");
        cere(x.factor === undefined || unaSauTrei(x.factor, proc), "sonde." + fel + ": factor între 0 și 1, unul sau trei, pe stadii");
        cere(!x.indicata || typeof x.deCe === "string" && x.deCe, "sonde." + fel + ": unde e indicată, „deCe” spune motivul");
      });
      cere(!((c.indiciu || {}).intai || []).includes("sonda") || Object.values(c.sonde || {}).some((x) => x.indicata), "indiciu.intai: „sonda” cere o sondă indicată");
      cere([undefined, "F", "M"].includes(c.sex), "sex poate fi doar \"F\" sau \"M\"");
      cere(c.lamuritDe === undefined || !reguli || reguli.panouri.some((x) => x.nume === c.lamuritDe), "lamuritDe: panoul nu există în reguli.js");
      cere(c.motivClar === undefined || (Array.isArray(c.motivClar) && c.motivClar.every((i) => [].concat(c.motiv)[i])), "motivClar: numerele variantelor de motiv, de la 0");
      cere((c.consultAgravat || []).every((x) => !reguli || x in reguli.consulturi), "consultAgravat: trebuie să conțină specialități din reguli.js");
      const pz = c.prezumtiv || {};
      cere((c.consultUtil || []).every((x) => !reguli || x in reguli.consulturi), "consultUtil: trebuie să conțină specialități din reguli.js");
      const diagnostice = reguli && toateDiagnosticele(reguli).map((x) => x.id);
      const exista = (id) => typeof id === "string" && (!diagnostice || diagnostice.includes(id));
      [pz].concat(pz.agravat || []).forEach((x) => cere(exista(x.corect) && Array.isArray(x.acceptabil) && x.acceptabil.concat(x.suficient || []).every(exista),
        "prezumtiv: „corect”, „acceptabil” și „suficient” trebuie să fie diagnostice din reguli.js"));
      cere(c.pereche === undefined || (exista(c.pereche.cu) && typeof c.pereche.despart === "string" && c.pereche.despart), "pereche: „cu” este un diagnostic din reguli.js, iar „despart” spune ce investigație le deosebește");
      ["diagnostic", "lectie"].forEach((k) => cere(typeof c[k] === "string" && c[k], "lipsește " + k));
      const interval = (x) => Array.isArray(x) && x.length === 2 && x.every(Number.isFinite) && x[0] <= x[1];
      cere(interval(c.varsta), "varsta trebuie să fie [minim, maxim]");
      cere(c.sosire === undefined || (Array.isArray(c.sosire) && c.sosire.length === 2 && c.sosire.every(Number.isInteger) &&
        c.sosire[0] >= 0 && c.sosire[0] <= c.sosire[1]), "sosire trebuie să fie [minim, maxim]");
      cere([1, 2, 3].includes(c.gravitate), "gravitate trebuie să fie 1, 2 sau 3");
      cere(Array.isArray(c.stadii) && c.stadii.length === 3, "sunt necesare exact 3 stadii");
      (c.stadii || []).forEach((s, k) => {
        cere(s.semne && s.examen, "stadiul " + (k + 1) + ": lipsesc semnele vitale sau examenul");
        cere(!dren || (s.dupaDren && s.dupaDren.semne && s.dupaDren.examen), "stadiul " + (k + 1) + ": lipsește dupaDren (semne și examen)");
        cere(proc(s.sansaAgravare), "stadiul " + (k + 1) + ": sansaAgravare trebuie să fie între 0 și 1");
      });
      const inv = c.investigatie || {};
      const cunoscute = reguli && reguli.panouri.reduce((t, x) => t.concat(x.analize.map((a) => a.nume)), []);
      (inv.analize || []).forEach((a) => {
        cere(!cunoscute || cunoscute.includes(a.nume), "analiza „" + a.nume + "” nu există în panourile din reguli.js");
        cere(Array.isArray(a.valori) && a.valori.length === 3 && a.valori.every(interval), "analiza " + a.nume + ": sunt necesare 3 intervale [minim, maxim]");
        cere(a.lipsa === undefined || proc(a.lipsa), "analiza " + a.nume + ": lipsa trebuie să fie între 0 și 1");
      });
      Object.keys(c.radiografii || {}).forEach((regiune) => {
        cere(["torace", "abdomen", "membre"].includes(regiune), "radiografii: regiunea „" + regiune + "” nu există");
        c.radiografii[regiune].forEach((v, k) => cere(v.text && v.sansa > 0 && typeof v.concludent === "boolean" && Array.isArray(v.stadii),
          "radiografii " + regiune + ", varianta " + (k + 1) + ": sunt necesare text, sansa, concludent și stadii"));
      });
      cere(c.contrastNecesar === undefined || (typeof c.contrastNecesar === "string" && c.contrastNecesar), "contrastNecesar: un text, motivul pentru debriefing");
      ["ecografie", "ct", "ctNativ"].forEach((tip) => {
        const imagini = Array.isArray(inv[tip]) ? inv[tip] : [];
        imagini.forEach((v, k) => cere(v.text && v.sansa > 0 && typeof v.concludent === "boolean" && Array.isArray(v.stadii),
          tip + ", varianta " + (k + 1) + ": sunt necesare text, sansa, concludent și stadii"));
        (dren ? [false, true] : [false]).forEach((cuDren) => [0, 1, 2].forEach((k) =>
          cere(imagini.some((v) => Array.isArray(v.stadii) && v.stadii.includes(k) && !!v.dupaDren === cuDren && !v.dupaSonda),
            tip + ": nicio variantă pentru stadiul " + k + (cuDren ? " după dren" : ""))));
      });
      if (inv.ecg) {
        inv.ecg.forEach((v, k) => cere(v.text && v.sansa > 0 && Array.isArray(v.stadii), "ecg, varianta " + (k + 1) + ": sunt necesare text, sansa și stadii"));
        [0, 1, 2].forEach((k) => cere(inv.ecg.some((v) => Array.isArray(v.stadii) && v.stadii.includes(k)), "ecg: nicio variantă pentru stadiul " + k));
      }
      cere(c.stabilizare && unaSauTrei(c.stabilizare.sange, sange), "stabilizare.sange: un număr întreg sau trei, pe stadii");
      cere(!c.stabilizare || c.stabilizare.factor === undefined || unaSauTrei(c.stabilizare.factor, (x) => typeof x === "number" && x >= 0 && x <= 2), "stabilizare.factor: o valoare sau trei, între 0 și 2");
      cere(c.internare && proc(c.internare.pat) && proc(c.internare.ati), "internare: pat și ati trebuie să fie între 0 și 1");
      const baza = c.operatie || {};
      const variante = ["dupaDren", "stabil", "agravat", "critic"].filter((k) => baza[k]).map((k) => ["operatie." + k, Object.assign({}, baza, baza[k])]);
      [["operatie", baza]].concat(variante).forEach(([unde, op]) => {
        cere(op.nume && timp(op.durata) && sange(op.sange), unde + ": sunt necesare nume, durata și sange");
        cere(op.tip === "mica" || op.tip === "mare", unde + ".tip trebuie să fie \"mica\" sau \"mare\"");
        cere(op.postoperator === "pat" || op.postoperator === "ati", unde + ".postoperator trebuie să fie \"pat\" sau \"ati\"");
        cere(proc(op.riscComplicatii) && proc(op.riscDeces), unde + ": riscurile trebuie să fie între 0 și 1");
        riscuriPeStadii(op, unde + ".");
      });
      riscuriPeStadii(c, "");
      function riscuriPeStadii(x, unde) {
        ["riscDecesStadiu", "riscComplicatiiStadiu"].forEach((k) =>
          cere(x[k] === undefined || (Array.isArray(x[k]) && x[k].length === 3 && x[k].every(proc)), unde + k + ": sunt necesare 3 valori între 0 și 1"));
      }
    }
  }

  // ---------------------------------------------------------------- Începutul gărzii

  // Cine vine în garda aceasta. Fiecare caz are zarul lui.
  function alegeCazurile(stare, cazuri) {
    const [min, max] = nivelul(stare.reguli, stare.nivel).pacientiPeGarda || stare.reguli.pacientiPeGarda;
    const cati = min + Math.floor(zar(samanta(stare), "cati-pacienti") * (max - min + 1));
    const zarul = (c) => zar(samanta(stare), c.id + ":vine");
    const ordonate = cazuri.slice().sort((a, b) => zarul(a) - zarul(b));
    // Întâi atâtea cazuri cu capcană câte cere nivelul, apoi restul. Când oricum erau destule, garda iese aceeași.
    const alesi = ordonate.filter((c) => c.prezentari).slice(0, cateCapcane(stare, cati));
    alesi.push(...ordonate.filter((c) => !alesi.includes(c)).slice(0, cati - alesi.length));
    return cazuri.filter((c) => alesi.includes(c));
  }

  // Intervalul propriu cazului, dacă are unul; altfel, intervalele generale, cu ponderile lor.
  function trageSosirea(reguli, caz, z) {
    if (caz.sosire) return caz.sosire[0] + Math.floor(z * (caz.sosire[1] - caz.sosire[0] + 1));
    let rest = z * reguli.sosiri.reduce((t, x) => t + x.pondere, 0), de = 0;
    for (const x of reguli.sosiri) {
      if (rest < x.pondere) return de + Math.floor(rest / x.pondere * (x.pana - de));
      rest -= x.pondere;
      de = x.pana;
    }
    return de;
  }

  // Ce se vede la patul pacientului acum: semnele vitale, cu abaterea lui față de caz, și examenul.
  function tablou(stare, p) {
    const st = p.caz.stadii[Math.min(p.stadiu, 2)];
    const acum = p.dren !== null && st.dupaDren ? st.dupaDren : st;
    const v = stare.reguli.variatieSemne;
    const abatere = (semn) => (2 * zar(samanta(stare), p.id + ":semne:" + semn) - 1) * v[semn];
    const [sistolica, diastolica] = acum.semne.TA.split("/").map((x) => 5 * Math.round(x * (1 + abatere("TA")) / 5));
    let AV = Math.round(acum.semne.AV * (1 + abatere("AV")));
    // Dacă în caz pulsul e sub tensiunea sistolică (indice de șoc sub 1), rămâne așa la orice pacient.
    if (acum.semne.AV < Number(acum.semne.TA.split("/")[0])) AV = Math.min(AV, sistolica - 1);
    return {
      semne: {
        TA: sistolica + "/" + diastolica, AV: AV,
        temp: Math.round(10 * (acum.semne.temp + abatere("temp"))) / 10,
        SpO2: Math.min(100, acum.semne.SpO2 + Math.round(abatere("SpO2")))
      },
      examen: acum.examen
    };
  }

  // Unde boala ține de sex (cistita simplă), pacientul primește un nume potrivit: unul nefolosit sau, dacă nu mai e, al altui pacient căruia nu îi pasă.
  function potrivesteNumele(nume, alese) {
    alese.forEach((c, i) => {
      if (!c.sex || i >= nume.length || nume[i].sex === c.sex) return;
      const bun = (j) => nume[j].sex === c.sex && !(alese[j] && alese[j].sex);
      const libere = nume.map((_, j) => j);
      const j = libere.slice(alese.length).concat(libere.slice(0, alese.length)).find(bun);
      if (j !== undefined) [nume[i], nume[j]] = [nume[j], nume[i]];
    });
  }

  // Garda scurtă: regulile ei, după începutul codului. Un nivel poate avea alt număr de pacienți și de capcane.
  const eScurta = (reguli, seed) => !!reguli.gardaScurta && String(seed).startsWith(reguli.gardaScurta.cod);
  function reguliGarzii(reguli, seed) {
    if (!eScurta(reguli, seed)) return reguli;
    const { durataGarda, pacientiPeGarda, sosiri, niveluri } = reguli.gardaScurta;
    return Object.assign({}, reguli, { durataGarda, pacientiPeGarda, sosiri, niveluri: reguli.niveluri.map((x) => Object.assign({}, x, { pacientiPeGarda: undefined }, niveluri[x.id])) });
  }

  function creeaza(seed, cazuri, reguliGenerale, nivel) {
    const reguli = reguliGarzii(reguliGenerale, seed);
    const stare = {
      seed: String(seed),
      nivel: nivelul(reguli, nivel).id,
      reguli: reguli,
      minut: 0,
      incheiata: false,
      sange: reguli.sange,
      sali: [],
      aparate: {},   // pentru fiecare aparat, când se eliberează fiecare bucată
      program: [],   // operațiile, pentru cronologia sălilor
      jurnal: [],
      indicii: 0,    // câte s-au cerut; doar la nivelurile care le au
      istoric: [],   // ordinele date, ca o partidă să poată fi refăcută
      pacienti: []
    };
    Object.keys(reguli.aparate).forEach((a) => {
      stare.aparate[a] = Array.from({ length: reguli.aparate[a].bucati }, () => 0);
    });
    for (let i = 0; i < reguli.sali; i++) stare.sali.push({ liberaLa: 0, pacient: null });

    // Fiecare nume are zarul lui; ordinea zarurilor dă o listă amestecată, fără repetiții.
    const nume = reguli.numePacienti.slice().sort((a, b) => zar(samanta(stare), "nume:" + a.nume) - zar(samanta(stare), "nume:" + b.nume));

    const alese = alegeCazurile(stare, cazuri);
    const capcane = alegeCapcanele(stare, alese);
    const care = (caz) => Math.floor(zar(samanta(stare), caz.id + ":pacient") * PACIENTI_PE_CAZ);
    const cazurile = alese.map((c) => pacientul(trageCazul(stare, c, capcane.includes(c.id)), care(c)));
    potrivesteNumele(nume, cazurile);
    stare.pacienti = cazurile.map((caz, i) => {
      const motive = [].concat(caz.motiv).filter((m, k, toate) => k % PACIENTI_PE_CAZ === care(caz) % toate.length);   // un pacient poate avea și două motive
      return {
        id: caz.id,
        caz: caz,
        nume: nume[i % nume.length].nume,
        sex: nume[i % nume.length].sex,
        motiv: motive[Math.floor(zar(samanta(stare), caz.id + ":motiv") * motive.length)],
        varsta: caz.varsta[0] + Math.floor(zar(samanta(stare), caz.id + ":varsta") * (caz.varsta[1] - caz.varsta[0] + 1)),
        sosire: trageSosirea(reguli, caz, zar(samanta(stare), caz.id + ":sosire")),
        loc: "nesosit",       // nesosit, upu, pat, ati, sala, preluat, decedat
        rezervat: null,       // locul ocupat sau păstrat: null, "pat", "ati"
        stadiu: 0,
        rezultate: [],        // { tip: "eco", "ct" sau "rx", minut, imagine, concludent }, în ordine
        recoltat: -1,         // minutul ultimei recoltări
        recoltarePana: -1,    // cât durează recoltarea; ce începe între timp ține cu atât mai mult
        analize: [],          // { panou, gata, sosite, valori }, în ordinea recoltării
        ecg: [],              // { cerut, gata, sosit, text, concludent }, în ordine
        prezumtiv: null,      // { id, minut }, diagnosticul stabilit de jucător
        prezumtive: [],       // toate, în ordine
        diagnosticat: false,  // diagnosticul se află doar la operație
        operat: false,
        complicatii: false,
        activitate: null,     // { tip, start, pana, ... }
        paralel: null,        // echilibrarea, cât se face odată cu un consult
        imagini: {},          // rezultatele care se păstrează la repetare, pe aparat, stadiu și dren
        ctNeclar: null,       // { cheie, stadiu, minut }, CT-ul neconcludent care se păstrează la repetare
        stabilizatPana: -1,
        atiLiber: [],         // pe stadii: cât era pe secție, era loc la ATI?
        dren: null,           // minutul în care pleurostoma a fost gata
        evacuat: null,        // ce s-a evacuat pe dren, la montare
        sonde: {},            // pe fel: { minut, rezultat }, după ce s-a montat
        monitorizat: false,   // reevaluarea vine din monitorizare, nu din amânare
        riscDupaDren: null,   // dacă a decedat la pleurostomă: riscurile operației care ar fi urmat
        riscDren: null,       // { stadiu, complicatii }, riscul asumat la pleurostoma din UPU
        complicatiiDren: false,
        decesDren: false,
        decesConsult: null,   // { specialitate, cerut }, dacă a decedat cât venea specialitatea potrivită
        sangeDat: 0,          // la ultima echilibrare
        stabilizatFaraSange: false,   // sângele dat nu ajunge pentru stadiul de acum
        indiciu: null,        // { text, minut }, ultimul cerut
        reevaluare: null,
        atentie: false,       // așteaptă o decizie
        final: null,          // { fel, minut, stadiu }
        operatie: null,       // detaliile operației, pentru debriefing
        anulari: [],          // { nume, minut, minute, gratuit }, ordinele la care s-a renunțat
        consulturi: [],       // { specialitate, cerut, minut, preluat, util, risc }, în ordine
        // Contabilitatea așteptării, pentru debriefing
        interval: { evitabil: 0, blocat: {}, coada: 0, creatinina: 0 },
        asteptare: { minuteCreatinina: 0, faraRiscCreatinina: 1, minuteEvitabile: 0, faraRiscEvitabil: 1, blocat: {}, faraRiscDren: 1, minuteCoada: 0, faraRiscCoada: 1 },
        agravari: []
      };
    }).sort((a, b) => a.sosire - b.sosire);

    // Testul de sarcină făcut la triaj, la orice femeie de vârstă fertilă.
    const test = reguli.testSarcina;
    stare.pacienti.forEach((p) => { p.triaj = test && p.sex === "F" && p.varsta <= test.varstaMaxima ? test.text : null; });

    const primul = stare.pacienti[0];
    if (primul && primul.sosire > reguli.primaSosire) primul.sosire = Math.floor(zar(samanta(stare), "prima-sosire") * (reguli.primaSosire + 1));

    sosesc(stare);
    return stare;
  }

  function sosesc(stare) {
    stare.pacienti.forEach((p) => {
      if (p.loc === "nesosit" && p.sosire <= stare.minut) {
        p.loc = "upu";
        p.atentie = true;
        noteaza(stare, p, "sosire", p.nume + ", " + p.varsta + " ani, a sosit în UPU.");
      }
    });
  }

  // ---------------------------------------------------------------- Ordine

  function locPostoperator(stare, p) {
    const res = resurse(stare);
    const pat = res.paturiLibere + (p.rezervat === "pat" ? 1 : 0);
    const ati = res.atiLibere + (p.rezervat === "ati" ? 1 : 0);
    const vreaATI = operatia(p).postoperator === "ati" || p.stadiu === 2;
    if (vreaATI && ati > 0) return { loc: "ati", lipsaATI: false };
    if (pat > 0) return { loc: "pat", lipsaATI: vreaATI };
    if (ati > 0) return { loc: "ati", lipsaATI: false };
    return null;
  }

  // ---------------------------------------------------------------- Echipa

  /*
    O singură echipă, care operează întreagă sau împărțită în două echipe parțiale, deci cel mult două operații deodată.
    p.operatie.mod spune cine lucrează acum: "completa" sau "partiala".
  */
  const operatiiInCurs = (stare) => stare.pacienti.filter((p) => p.activitate && p.activitate.tip === "opereaza");
  const finalAfisat = (p) => p.activitate.estimat || p.activitate.pana;
  const cereToataEchipa = (o) => o.op.tip === "mare" && !o.op.pleurostoma;
  const viteza = (stare, o) => (o.mod === "partiala" && cereToataEchipa(o) ? 1 / stare.reguli.operatie.factorDurataPartiala : 1);

  // De ce nu poate intra în sală cu echipa cerută. null = poate.
  function refuzEchipa(stare, dg, echipa) {
    const inCurs = operatiiInCurs(stare);
    const mici = toateDiagnosticele(stare.reguli).filter((x) => x.echipa === "partiala").map((x) => initialaMica(x.nume)).join(", ");
    if (inCurs.length > 1) return "Echipa este împărțită între două operații până la " + ora(stare, Math.min(...inCurs.map(finalAfisat))) + ".";
    if (echipa === "completa") {
      if (!inCurs.length) return null;
      return "Echipa operează până la " + ora(stare, finalAfisat(inCurs[0])) + ". Se poate împărți: alege echipa parțială.";
    }
    if (dg.echipa === "partiala" || inCurs.length) return null;
    return "Pentru „" + initialaMica(dg.nume) + "” este nevoie de echipa completă, care este liberă. Singură, echipa parțială operează: " + mici + ".";
  }

  // Trece operația la altă echipă, din minutul „la”: se schimbă finalul și riscul.
  function schimbaEchipa(stare, p, mod, la) {
    const o = p.operatie;
    const lucrat = Math.min(o.ramas, (la - o.deLa) * viteza(stare, o));
    o.ramas -= lucrat;
    if (o.mod === "partiala") o.lucratPartial += lucrat;
    o.mod = mod;
    o.deLa = la;
    o.pana = la + Math.ceil(o.ramas / viteza(stare, o) - 1e-9);
    p.activitate.pana = o.pana;
    actualizeazaRiscul(stare, o);
    stare.sali[o.sala].liberaLa = o.pana + stare.reguli.pregatireSala;
    const bloc = stare.program.filter((x) => x.pacient === p.id).pop();
    if (bloc.start === la) Object.assign(bloc, { echipa: mod, pana: o.pana, gata: o.pana + stare.reguli.pregatireSala });
    else {
      bloc.pana = bloc.gata = la;
      stare.program.push({ sala: o.sala, pacient: p.id, echipa: mod, start: la, pana: o.pana, gata: o.pana + stare.reguli.pregatireSala });
    }
  }

  // Riscul de la începutul operației, plus cel adus de partea făcută cu jumătate din echipă, dacă echipa rămâne cum e acum.
  function actualizeazaRiscul(stare, o) {
    const parte = cereToataEchipa(o) ? (o.lucratPartial + (o.mod === "partiala" ? o.ramas : 0)) / o.durata : 0;
    const spor = stare.reguli.operatie.echipaNepotrivita;
    o.partePartiala = parte;
    o.risc = Object.assign({}, o.riscInitial);
    if (parte <= 0) return;
    const nume = "echipa parțială la o operație mare, " + Math.max(1, Math.round(100 * parte)) + "% din operație";
    o.risc.complicatii = Math.min(0.95, o.risc.complicatii + parte * spor.complicatii);
    o.risc.deces = Math.min(0.95, o.risc.deces + parte * spor.deces);
    o.risc.factori = o.risc.factori.concat(nume + (o.impartitPentru ? " (urgență în cealaltă sală)" : ""));
    // Împărțită pentru o urgență, echipa nu a făcut o greșeală.
    if (!o.impartitPentru) o.risc.evitabile = o.risc.evitabile.concat(nume);
  }

  // S-a eliberat jumătate din echipă: se alătură operației mari rămase, dacă se știe deja că este mare.
  function elibereazaEchipa(stare, la) {
    const [p] = operatiiInCurs(stare);
    if (!p || p.activitate.explorare || p.operatie.mod === "completa" || !cereToataEchipa(p.operatie) || p.operatie.pana <= la) return;
    schimbaEchipa(stare, p, "completa", la);
    noteaza(stare, p, "echipa", p.nume + ": operația continuă cu echipa completă, până la " + ora(stare, p.operatie.pana) + ".");
  }

  function salaLibera(stare) {
    return stare.sali.findIndex((s) => s.liberaLa <= stare.minut);
  }

  // ---------------------------------------------------------------- Ecograf, CT, radiologie

  const laCoada = (p) => !!p.activitate && p.activitate.faza === "coada";

  // Pacienții care așteaptă la un aparat, în ordinea în care au intrat la coadă.
  function coada(stare, aparat) {
    return stare.pacienti.filter((p) => laCoada(p) && p.activitate.aparat === aparat)
      .sort((a, b) => a.activitate.start - b.activitate.start || a.activitate.nr - b.activitate.nr);
  }

  // Radiologie: transportul, plus fiecare regiune. Celelalte aparate au o durată fixă.
  function durataLaAparat(stare, aparat, regiuni) {
    const a = stare.reguli.aparate[aparat];
    return regiuni ? regiuni.reduce((t, x) => t + a.regiuni[x], a.transport) : a.durata;
  }

  function intraLaCoada(stare, p, tip, aparat, regiuni) {
    stare.nrCoada = (stare.nrCoada || 0) + 1;
    p.activitate = {
      tip: tip, faza: "coada", aparat: aparat, regiuni: regiuni,
      start: stare.minut, pana: Infinity, nr: stare.nrCoada
    };
  }

  const restRecoltare = (stare, p) => Math.max(0, p.recoltarePana - stare.minut);

  // Aparatele libere cheamă primul pacient de la coada lor.
  function cheamaDinCoada(stare) {
    Object.keys(stare.aparate).forEach((aparat) => {
      stare.aparate[aparat].forEach((liberLa, i) => {
        if (liberLa > stare.minut) return;
        const p = coada(stare, aparat)[0];
        if (!p) return;
        const pana = stare.minut + durataLaAparat(stare, aparat, p.activitate.regiuni) + restRecoltare(stare, p);
        stare.aparate[aparat][i] = pana;
        p.activitate = {
          tip: p.activitate.tip, faza: "aparat", aparat: aparat, bucata: i,
          regiuni: p.activitate.regiuni, nativ: p.activitate.nativ, start: stare.minut, pana: pana
        };
        p.atentie = false;
      });
    });
  }

  /*
    CT cu contrast: la pacientul stabil trebuie să fi venit ureea și creatinina, iar creatinina să nu
    depășească limita. La cel instabil și la diagnosticele din faraCreatininaLa nu se așteaptă.
  */
  const suspectUrgent = (stare, p) => !!p.prezumtiv && (stare.reguli.aparate.ct.faraCreatininaLa || []).includes(p.prezumtiv.id);
  const asteaptaCreatinina = (stare, p) => {
    const panou = stare.reguli.aparate.ct.cerePanou;
    return !!panou && p.stadiu === 0 && !suspectUrgent(stare, p) && !p.analize.some((a) => a.panou === panou && a.sosite);
  };
  // Întoarce null sau motivul refuzului.
  function motivContrast(stare, p) {
    const { cerePanou, creatininaMaxima } = stare.reguli.aparate.ct;
    if (!cerePanou || p.stadiu > 0 || suspectUrgent(stare, p)) return null;
    const panouri = p.analize.filter((a) => a.panou === cerePanou);
    if (asteaptaCreatinina(stare, p)) {
      return panouri.length ? "Ureea și creatinina vin la " + ora(stare, panouri[0].gata) + "."
        : "Pacient stabil: cere întâi uree și creatinină. Excepție: suspiciunea de ischemie, de anevrism sau de traumatism abdominal.";
    }
    const ultima = panouri.filter((a) => a.sosite).pop().valori.find((v) => v.nume === "Creatinină");
    return ultima && ultima.numar > creatininaMaxima
      ? "Creatinină " + ultima.valoare + ": la pacientul stabil nu se face CT cu contrast peste " + creatininaMaxima + "." : null;
  }

  // Panourile unei cereri de analize. Fără „ce”, toate: așa erau ordinele înainte de 01.01.2027, iar gărzile salvate le au.
  const panourile = (r, ce) => ce ? r.recoltari[ce].panouri : r.panouri.map((x) => x.nume);

  // Consultul și echilibrarea nu se încurcă între ele: lichidele curg cât vine consultantul.
  const mergImpreuna = (p, tip) => !p.paralel && [["consult", "stabilizeaza"], ["stabilizeaza", "consult"]].some(([unul, altul]) => tip === unul && p.activitate.tip === altul);

  // Ordinul în curs de tipul cerut: activitatea pacientului sau echilibrarea care se face odată cu un consult.
  const ordinulInCurs = (p, ce) => [p.activitate, p.paralel].find((a) => a && a.tip === ce) || null;
  const numeleInvestigatiei = (reguli, a) => a.nativ ? reguli.aparate[a.aparat].nativ : reguli.aparate[a.aparat].investigatie;
  // Cum se numește în propoziția „ai renunțat la …”
  const numeleOrdinului = (stare, a) => ({
    consult: () => "consultul de " + initialaMica(stare.reguli.consulturi[a.specialitate]),
    investigheaza: () => initialaMica(numeleInvestigatiei(stare.reguli, a)),
    radiografiaza: () => "radiografii",
    stabilizeaza: () => "echilibrare",
    dreneaza: () => "pleurostomă",
    sonda: () => initialaMica(stare.reguli.sonde[a.fel].nume),
    interneaza: () => "internarea " + (a.loc === "ati" ? "la ATI" : "pe secție")
  }[a.tip] || (() => "operație"))();
  /*
    Ce înseamnă renunțarea la un ordin în curs: { nume, minute, coada, gratuit, sange, refuz } sau null, dacă nu e în curs.
    La coadă nu costă niciodată. „sange”: unitățile date deja la echilibrare, care se pierd. Cât renunțarea e gratuită, nu s-a dat niciuna.
  */
  function anularea(stare, p, ce) {
    const a = ordinulInCurs(p, ce), r = stare.reguli.anulare;
    if (!a) return null;
    const coada = a.faza === "coada", minute = stare.minut - a.start;
    return {
      nume: numeleOrdinului(stare, a), minute: minute, coada: coada, gratuit: coada || minute <= r.gratuit, sange: a.dat || 0,
      refuz: ce === "opereaza" ? "Operația începută nu se mai poate opri."
        : ce === "dreneaza" && minute >= r.pleurostoma ? "Drenul este deja montat." : null
    };
  }

  // Întoarce null dacă ordinul e posibil, altfel motivul pentru care nu e.
  function motivRefuz(stare, ordin) {
    const p = gaseste(stare, ordin.pacient);
    const r = stare.reguli;
    if (stare.incheiata) return "Garda s-a încheiat.";
    if (!p || p.loc === "nesosit") return "Pacientul nu a sosit.";
    if (!eActiv(p)) return "Pacientul nu mai este în grija ta.";
    if (p.operat) return "Pacientul a fost deja operat.";
    if (ordin.tip === "indiciu") {
      const cate = nivelul(r, stare.nivel).indicii || 0;
      if (!cate) return "Fără indicii la acest nivel.";
      const pas = pasul(stare, p);
      if (pas.asteapta) return pas.asteapta;
      if (indiciuValabil(stare, p)) return "Urmează indiciul de mai sus.";
      return stare.indicii >= cate ? "Ai folosit toate indiciile." : null;
    }
    if (ordin.tip === "diagnostic") {   // se poate stabili sau schimba oricând până la operație
      if (p.loc === "sala") return "Pacientul este deja în sală.";
      return toateDiagnosticele(r).some((x) => x.id === ordin.diagnostic) ? null : "Alege un diagnostic din listă.";
    }
    if (ordin.tip === "anuleaza") {
      const x = anularea(stare, p, ordin.ce);
      return x ? x.refuz : "Ordinul nu mai este în curs.";
    }
    if (laCoada(p)) {
      const cerut = ordin.tip === "radiografiaza" ? "rx" : ordin.aparat;
      if (cerut === p.activitate.aparat && !!ordin.nativ === !!p.activitate.nativ) return "Este deja la coadă la " + r.aparate[p.activitate.aparat].nume + ".";
    } else if (p.activitate && !mergImpreuna(p, ordin.tip) && (!["analize", "ecg"].includes(ordin.tip) || p.loc === "sala")) return "Pacientul este ocupat până la " + ora(stare, p.activitate.estimat || p.activitate.pana) + ".";
    const res = resurse(stare);

    switch (ordin.tip) {
      case "investigheaza":
        if (ordin.aparat !== "eco" && ordin.aparat !== "ct") return "Alege ecografia sau CT-ul.";
        if (ordin.nativ && ordin.aparat !== "ct") return "Doar CT-ul se poate face cu sau fără contrast.";
        return ordin.aparat === "ct" && !ordin.nativ ? motivContrast(stare, p) : null;

      case "analize": {
        if (ordin.ce && !r.recoltari[ordin.ce]) return "Alege ce analize ceri.";
        const inLucru = p.analize.filter((a) => !a.sosite && panourile(r, ordin.ce).includes(a.panou));
        return inLucru.length ? "În lucru până la " + ora(stare, Math.max(...inLucru.map((a) => a.gata))) + "." : null;
      }

      case "ecg": {
        const x = p.ecg.find((e) => !e.sosit);
        return x ? "În lucru până la " + ora(stare, x.gata) + "." : null;
      }

      case "radiografiaza": {
        const regiuni = ordin.regiuni || [];
        return regiuni.length && regiuni.every((x) => x in r.aparate.rx.regiuni) ? null : "Alege ce radiografiezi.";
      }

      case "consult":
        if (!(ordin.specialitate in r.consulturi)) return "Alege specialitatea.";
        if (p.sex !== "F" && r.consulturiDoarLaFemei.includes(ordin.specialitate)) return "Doar la femei.";
        return p.consulturi.some((x) => x.specialitate === ordin.specialitate) && !sePoateRechema(stare, p, ordin.specialitate) ? "Consultul s-a făcut deja." : null;

      case "stabilizeaza":
        return p.stabilizatPana - stare.minut > r.durataStabilizare && !sePoateCompleta(stare, p)
          ? "Efectul durează până la " + ora(stare, p.stabilizatPana) + "." : null;

      case "dreneaza":
        return p.dren !== null ? "Pleurostoma este deja făcută." : null;

      case "sonda":
        if (!(ordin.fel in r.sonde)) return "Alege sonda.";
        return p.sonde[ordin.fel] ? "Sonda este deja montată." : null;

      case "opereaza": {
        if (!["completa", "partiala"].includes(ordin.echipa)) return "Alege echipa.";
        if (!p.prezumtiv) return "Stabilește întâi diagnosticul prezumtiv.";
        const refuz = refuzEchipa(stare, diagnosticul(stare, p), ordin.echipa);
        if (refuz) return refuz;
        if (salaLibera(stare) < 0) {
          return "Nicio sală liberă până la " + ora(stare, Math.min(...stare.sali.map((s) => s.liberaLa))) + ".";
        }
        if (!locPostoperator(stare, p)) return "Niciun loc liber pentru după operație.";
        return null;
      }

      case "interneaza":
        if (ordin.loc !== "pat" && ordin.loc !== "ati") return "Alege pat sau ATI.";
        if (p.loc === ordin.loc) return "Pacientul este deja aici.";
        if (p.loc === "ati" && p.stadiu > 0) return "Pacientul nu este stabil, deci rămâne la ATI.";
        if ((ordin.loc === "pat" ? res.paturiLibere : res.atiLibere) < 1) return "Niciun loc liber.";
        return null;

      case "externeaza":
        if (p.loc !== "upu") return "Se externează doar din UPU.";
        return p.dren !== null ? "Are dren pleural montat." : null;

      case "monitorizeaza":
        if (p.loc !== "upu") return "Pacientul este deja internat și supravegheat.";
        return eMonitorizat(p) ? "Monitorizat până la " + ora(stare, p.reevaluare) + "." : null;

      case "amana":
        return r.amanari.includes(ordin.minute) ? null : "Durată de amânare nepermisă.";
    }
    return "Ordin necunoscut.";
  }

  // Urmărit în UPU, cu semnele vitale la vedere. Orice alt ordin sau o agravare o încheie, ca la amânare.
  const eMonitorizat = (p) => p.reevaluare !== null && p.monitorizat;
  // Un rezultat nou îl aduce din nou în atenție. Monitorizarea se încheie atunci, deci se poate cere iar; amânarea rămâne până la ora ei.
  function anuntaRezultatul(p) {
    if (p.activitate || p.loc !== "upu" || (p.reevaluare !== null && !eMonitorizat(p))) return;
    p.reevaluare = null;
    p.atentie = true;
  }

  // ---------------------------------------------------------------- Diagnosticul prezumtiv

  const diagnosticul = (stare, p) => p.prezumtiv && toateDiagnosticele(stare.reguli).find((x) => x.id === p.prezumtiv.id);

  // "corect", "incomplet" (generic sau apropiat, cu aceeași indicație), "gresit" sau "lipsa", după stadiul în care s-a hotărât tratamentul
  function nivelDiagnostic(p) {
    if (!p.prezumtiv) return "lipsa";
    const bune = potrivite(p, (p.operatie || p.final || p).stadiu);
    if (p.prezumtiv.id === bune.corect || (bune.suficient || []).includes(p.prezumtiv.id)) return "corect";
    return bune.acceptabil.includes(p.prezumtiv.id) ? "incomplet" : "gresit";
  }

  // ---------------------------------------------------------------- Riscul operator

  // O radiografie care nu lămurește cazul nu ține loc de investigații.
  const doarRadiografii = (p) => p.rezultate.every((x) => x.tip === "rx");

  /*
    Cât de lămurit este cazul înainte de operație: null = lămurit.
    Cu un diagnostic prezumtiv potrivit, fie și generic, investigațiile nu sunt necesare
    la pacientul instabil sau când examenul clinic este evident.
  */
  // Unele boli nu au nevoie de imagini: le arată un panou de analize (lamuritDe, în cazuri.js).
  // Un CT, cu sau fără contrast, care a arătat ce trebuia ca să se aleagă tratamentul.
  const ctLamuritor = (p) => p.rezultate.some((x) => (x.tip === "ct" || x.tip === "ctn") && x.concludent);
  // Un CT poate lămuri boala fără să arate forma ei: căile biliare dilatate, fără cauza văzută (arataForma: false, în cazuri.js).
  const ctArataForma = (p) => p.rezultate.some((x) => (x.tip === "ct" || x.tip === "ctn") && x.concludent && x.arataForma !== false);
  const bilantConcludent = (p) => p.rezultate.some((x) => x.concludent) || p.analize.some((a) => a.sosite && a.panou === p.caz.lamuritDe);
  // Un consult justificat exclude alte cauze, dar nu confirmă indicația: contează cât o imagine neconcludentă.
  const consultJustificat = (p) => p.consulturi.some((x) => x.util);
  function neclaritate(stare, p) {
    if (bilantConcludent(p)) return null;
    const potrivit = ["corect", "incomplet"].includes(nivelDiagnostic(p));
    if (potrivit && (p.stadiu > 0 || p.caz.evidentClinic)) return null;
    return doarRadiografii(p) && !consultJustificat(p) ? stare.reguli.operatie.faraInvestigatii : stare.reguli.operatie.neconcludent;
  }

  // La externare contează la fel: fără investigații, cu un rezultat neconcludent sau lămurit (null).
  // Unde motivul și examenul pun singure diagnosticul (motivClar), nu mai este nevoie de nicio investigație.
  const motivClar = (p) => (p.caz.motivClar || []).includes([].concat(p.caz.motiv).indexOf(p.motiv));
  function neclaritateExternare(stare, p) {
    if (!p.stadiu && motivClar(p)) return null;
    const x = neclaritate(stare, p);
    return x && (x === stare.reguli.operatie.faraInvestigatii ? "faraInvestigatii" : "neconcludent");
  }

  /*
    Partea adusă de echipa împărțită se adaugă separat, în actualizeazaRiscul.
    „evitabile” sunt factorii care țin de o alegere, nu de boală.
  */
  function riscOperator(stare, p, sangeLipsa, lipsaATI) {
    const o = stare.reguli.operatie;
    const op = operatia(p);
    const factori = [];
    const evitabile = [];
    let complicatii = op.riscComplicatii;
    let deces = op.riscDeces;
    const adauga = (nume, risc, ori, evitabil) => {
      complicatii += risc.complicatii * ori;
      deces += risc.deces * ori;
      factori.push(nume);
      if (evitabil) evitabile.push(nume);
    };
    // Stabilizarea scade doar riscul adus de instabilitate, nu pe cel al bolii. Unde lichidele nu ajută sau lipsește sângele de care era nevoie, nu scade nimic.
    const stabilizat = eEchilibrat(stare, p) && factorEchilibrare(stare, p) < 1;
    if (p.stadiu > 0) {
      adauga("stadiul „" + STADII[p.stadiu].toLowerCase() + "”", {
        complicatii: (op.riscComplicatiiStadiu || p.caz.riscComplicatiiStadiu || o.stadiu.complicatii)[p.stadiu],
        deces: (op.riscDecesStadiu || p.caz.riscDecesStadiu || o.stadiu.deces)[p.stadiu] * (stabilizat ? o.factorDecesStabilizat : 1)
      }, 1);
    }
    const neclar = neclaritate(stare, p);
    if (neclar) {
      const nume = !p.rezultate.length ? (consultJustificat(p) ? "doar consult, fără imagistică" : "fără imagistică") : doarRadiografii(p) ? "doar radiografii, neconcludente" : "investigații neconcludente";
      adauga(nume, neclar, 1, doarRadiografii(p) && !consultJustificat(p));
    }
    if (sangeLipsa > 0) adauga("sânge insuficient (au lipsit " + sangeLipsa + " U)", o.unitateSangeLipsa, sangeLipsa, true);
    if (lipsaATI) adauga("fără loc la ATI după operație", o.faraLocATI, 1, true);
    if (p.caz.pleurostomie && p.dren === null && !op.pleurostoma) adauga("fără pleurostomă înainte", o.faraPleurostoma, 1, true);
    return {
      complicatii: Math.min(complicatii, 0.95),
      deces: Math.min(deces, 0.95),
      factori: factori,
      evitabile: evitabile,
      stabilizat: stabilizat
    };
  }

  // ---------------------------------------------------------------- Indiciile, la nivelul Ușor

  // Cât timp sfatul ar fi același, indiciul cerut rămâne valabil și nu se mai cheltuiește altul.
  const indiciuValabil = (stare, p) => !!p.indiciu && pasul(stare, p).text === p.indiciu.text;

  /*
    Pasul următor potrivit la un pacient, după ce s-a făcut deja cu el:
    { text, ordine } sau { asteapta: motivul }, când nu e nimic de hotărât acum.
    Ține cont de caz (câmpul „indiciu” din cazuri.js) și de regulile obișnuite ale ordinelor.
  */
  function pasul(stare, p) {
    const r = stare.reguli;
    const x = Object.assign({ intai: ["eco", "ct"], context: "", tratament: "" }, p.caz.indiciu);
    const instabil = p.stadiu > 0;
    const pz = potrivite(p, p.stadiu);
    const panouSosit = (nume) => p.analize.some((a) => a.sosite && a.panou === nume);
    const analizeleArata = !!x.ajung && panouSosit(x.ajung);
    const lamurit = p.caz.evidentClinic || (p.caz.ctHotaraste && !instabil ? ctLamuritor(p) : bilantConcludent(p)) ||
      analizeleArata || p.ecg.some((e) => e.sosit && e.concludent);
    // Boala are mai multe forme, iar CT-ul nu a arătat care este: sfatul ține doar de ce se vede (lactatul), nu de forma reală.
    const nestiut = !instabil && !lamurit && x.ctNeclar;
    const lactat = () => lactatul(p) || 0;
    // La pacientul stabil, dacă supravegherea e la fel de bună, nu se operează (splina fără extravazare).
    const opereaza = nestiut ? lactat() > (nestiut.lactat || Infinity) + 1e-9
      : cereOperatie(r, p, p.stadiu) && (instabil || valoare(r, p, "internatNeoperat", 0) < valoare(r, p, "operat", 0));
    // Unde tratamentul se schimbă pe parcurs, motivul ține de stadiu și de ce urmează: operație sau supraveghere.
    const motive = nestiut || x.tratament;
    const tratament = typeof motive === "string" ? motive : opereaza ? motive[instabil ? "instabil" : "operatie"] : (p.stadiu === 2 && motive.critic) || (instabil && motive.agravat) || motive.supraveghere;
    const ordin = (tip, extra) => Object.assign({ tip: tip, pacient: p.id }, extra);
    const refuz = (o) => motivRefuz(stare, o);
    const propozitii = (...lista) => lista.filter(Boolean).join(" ");
    const sondaIndicata = () => Object.keys(p.caz.sonde || {}).find((fel) => p.caz.sonde[fel].indicata && !refuz(ordin("sonda", { fel: fel })));
    const sondaDe = (fel) => initialaMica(r.sonde[fel].nume).replace(/^sondă/, "sonda");
    const numele = (id) => "„" + toateDiagnosticele(r).find((d) => d.id === id).nume + "”";
    const pune = (id) => p.prezumtiv && p.prezumtiv.id === id ? [] : [ordin("diagnostic", { diagnostic: id })];
    const areAnalize = p.analize.length > 0;
    // Ce analize mai lipsesc: sângele și urina, la început, plus cererea care arată boala. Enzimele cardiace, doar unde bănuiala este la inimă.
    const recoltat = (nume) => p.analize.some((a) => a.panou === nume);
    const cerut = (ce) => r.recoltari[ce].panouri.some(recoltat);
    const deCerut = ["enzime", "sange", "urina"].filter((ce) => !cerut(ce) && ((ce === "enzime" ? x.enzime : !cerut("sange")) ||
      [x.ajung, x.inainteDeExternare, p.caz.lamuritDe].some((nume) => r.recoltari[ce].panouri.includes(nume))));
    const cateAnalize = (deCerut.includes("enzime") ? [r.recoltari.enzime.articulat] : []).concat(deCerut.includes("sange") && deCerut.includes("urina") ? "analizele de sânge și de urină" : deCerut.filter((ce) => ce !== "enzime").map((ce) => r.recoltari[ce].articulat));
    const analizele = cateAnalize.join(" și ");
    const are = (tip, regiuni) => p.rezultate.some((y) => y.tip === tip && (regiuni || []).every((z) => y.regiuni.includes(z)));

    if (p.operat || !eActiv(p) || p.loc === "sala") return { asteapta: "Nu este nimic de hotărât acum." };
    // Boala nu așteaptă la coada ecografului: chirurgul vascular se anunță și fără imagine.
    const faraImagine = x.urgent && !lamurit && !are("eco") && (coada(stare, "eco").some((q) => q !== p) || stare.aparate.eco.every((liberLa) => liberLa > stare.minut));
    const lichideleAjuta = instabil && !opereaza && factorEchilibrare(stare, p, lipsesteSange(stare, p)) <= 0.5 && trebuieEchilibrat(stare, p) && p.loc === "upu" && !refuz(ordin("stabilizeaza"));
    const consultul = p.caz.tratament === "consult" && lamurit ? ordin("consult", { specialitate: p.caz.consult[0] }) : null;
    const inParalel = p.activitate && ((p.activitate.tip === "stabilizeaza" && consultul && !refuz(consultul)) || (p.activitate.tip === "consult" && lichideleAjuta));
    if (p.activitate && !inParalel && !(laCoada(p) && (instabil || faraImagine))) return { asteapta: laCoada(p) ? "Așteaptă investigația cerută." : "Pacientul este ocupat până la " + ora(stare, p.activitate.pana) + "." };

    // Tubul din torace: imediat la pacientul instabil, altfel după prima imagine care arată toracele.
    if (p.caz.pleurostomie && p.dren === null && (instabil || are("eco") || are("ct") || are("ctn") || are("rx", ["torace"]))) {
      return { text: propozitii(instabil ? "Starea s-a agravat, iar plămânul nu se mai poate destinde." : "", x.dren || x.tratament.supraveghere || x.tratament, "Pasul următor: montează pleurostoma."), ordine: [ordin("dreneaza")] };
    }

    // Unde operația nu e tratamentul, iar lichidele ajută, pacientul agravat se echilibrează întâi.
    if (lichideleAjuta) {
      if (consultul && !refuz(consultul)) {
        return { text: "Starea s-a agravat. Pasul următor: echilibrează pacientul cu lichide și, în același timp, cere consultul de " + initialaMica(r.consulturi[p.caz.consult[0]]) + ". " + tratament,
          ordine: [ordin("stabilizeaza"), consultul] };
      }
      return { text: "Starea s-a agravat. Pasul următor: echilibrează pacientul cu lichide, apoi continuă investigațiile și tratamentul.", ordine: [ordin("stabilizeaza")] };
    }
    // Traumatismul instabil și orice pacient critic care trebuie operat nu mai așteaptă imagini.
    const directInSala = opereaza && (p.stadiu === 2 || (instabil && pz.acceptabil.some((d) => d.startsWith("traumatism"))));

    if (!lamurit && !directInSala && !faraImagine) {
      const neclar = p.rezultate.length && !p.rezultate[p.rezultate.length - 1].concludent ? "Ultima imagine nu a lămurit cazul." : "";
      const doarParte = !neclar && bilantConcludent(p) ? "Imaginea confirmă problema, dar nu arată cât este de gravă. Pentru asta este nevoie de CT cu contrast." : "";
      const inceput = doarParte ? doarParte : instabil ? "Starea s-a agravat, iar cauza trebuie aflată repede." : neclar ? "" : x.context;
      const cere = (ce, ordine) => ({ text: propozitii(neclar, inceput, "Pasul următor: cere " + ce + "."), ordine: ordine });
      const sange = deCerut.map((ce) => ordin("analize", { ce: ce }));
      const cuSange = cateAnalize.length ? (cateAnalize.length > 1 ? ", " : " și ") + analizele : "";
      for (const tip of x.intai.concat(x.doar ? [] : ["eco", "ct"].filter((t) => !x.intai.includes(t)))) {
        if (tip === "sonda") {
          const s = sondaIndicata();
          if (s) return { text: propozitii(inceput, p.caz.sonde[s].deCe, "Pasul următor: montează " + sondaDe(s) + (cateAnalize.length ? " și cere " + analizele : "") + "."), ordine: [ordin("sonda", { fel: s })].concat(sange) };
        } else if (tip === "analize") {
          if (x.ajung ? !recoltat(x.ajung) : !cerut("sange")) return cere(analizele, sange);
          const vine = p.analize.find((a) => a.panou === x.ajung && !a.sosite);
          if (vine) return { asteapta: "Așteaptă analizele: vin la " + ora(stare, vine.gata) + "." };
        } else if (tip === "ecg") {
          if (!p.ecg.length) return cere("ECG-ul" + cuSange, [ordin("ecg")].concat(sange));
          if (!p.ecg[p.ecg.length - 1].sosit) return { asteapta: "Așteaptă ECG-ul: vine la " + ora(stare, p.ecg[p.ecg.length - 1].gata) + "." };
          if (p.ecg.length === 1) return { text: "Primul ECG nu arată nimic clar, dar durerea poate veni totuși de la inimă, iar traseul se poate schimba în câteva minute. Pasul următor: repetă ECG-ul.", ordine: [ordin("ecg")] };
        } else if (tip === "rx") {
          const regiuni = x.rx || ["torace"];
          if (!are("rx", regiuni)) return cere("radiografia de " + regiuni.join(" și ") + cuSange, [ordin("radiografiaza", { regiuni: regiuni })].concat(sange));
        } else if (tip === "eco") {
          if (!are("eco")) return cere("ecografia" + cuSange, [ordin("investigheaza", { aparat: "eco" })].concat(sange));
        } else if (tip === "ctn") {
          if (!are("ctn") && p.stadiu < 2) return cere("CT-ul fără contrast" + cuSange + (recoltat(r.aparate.ct.cerePanou) ? "" : ". Nu trebuie să aștepte creatinina"), [ordin("investigheaza", { aparat: "ct", nativ: true })].concat(sange));
        } else if (!are("ct") && p.stadiu < 2) {
          const ct = ordin("investigheaza", { aparat: "ct" });
          if (laCoada(p) && refuz(ct)) return { asteapta: "Așteaptă investigația cerută." };
          if (!motivContrast(stare, p)) return cere("CT-ul cu contrast" + cuSange, [ct].concat(sange));
          const suspiciune = [pz.corect].concat(pz.acceptabil).find((d) => r.aparate.ct.faraCreatininaLa.includes(d));
          if (suspiciune) {
            const dg = pune(suspiciune);
            return { text: propozitii(neclar, inceput, "Pasul următor: " + (dg.length ? "pune diagnosticul prezumtiv " + numele(suspiciune) + " și " : "") + "cere CT-ul cu contrast" + cuSange +
              ". La această suspiciune, CT-ul se face pe loc, fără să aștepți creatinina."), ordine: dg.concat(ct, sange) };
          }
          if (!recoltat(r.aparate.ct.cerePanou)) return cere(analizele + ". CT-ul se face abia după ce vine creatinina, care arată dacă rinichii suportă substanța de contrast", sange);
          if (asteaptaCreatinina(stare, p)) return { asteapta: motivContrast(stare, p) };
        }
      }
    }

    if (nestiut && nestiut.lactat && !panouSosit("Gazometrie")) {
      const vine = p.analize.find((a) => a.panou === "Gazometrie");
      if (vine) return { asteapta: "Așteaptă analizele: vin la " + ora(stare, vine.gata) + "." };
      return { text: "CT-ul nu a lămurit cazul, dar analizele de sânge pot arăta dacă intestinul suferă. Pasul următor: cere " + analizele + ".", ordine: deCerut.map((ce) => ordin("analize", { ce: ce })) };
    }

    // Sonda de care are nevoie pacientul se montează înainte de internare. Cel care merge la operație nu o așteaptă aici.
    const sonda = opereaza ? undefined : sondaIndicata();
    if (sonda) return { text: propozitii(p.caz.sonde[sonda].deCe, "Pasul următor: montează " + sondaDe(sonda) + "."), ordine: [ordin("sonda", { fel: sonda })] };

    // De aici, tratamentul. La pacientul instabil fără nicio imagine, un diagnostic generic ajunge.
    const corect = instabil && !lamurit ? pz.acceptabil[0] : pz.corect;
    const diagnostic = nivelDiagnostic(p) === "corect" ? [] : pune(corect);
    const cuDiagnostic = (ce) => "Pasul următor: " + (diagnostic.length ? "pune diagnosticul prezumtiv " + numele(corect) + " și " : "") + ce + ".";
    const nesigur = faraImagine ? "Ecograful este ocupat, iar această bănuială nu poate aștepta." : lamurit || instabil || nestiut ? "" : x.neclar || "Imaginile nu au lămurit pe deplin cazul, dar semnele duc cel mai mult spre " + numele(corect) + ".";
    const deCe = propozitii(nesigur, p.rezultate.length || areAnalize || instabil ? "" : x.context, tratament);

    // Și boala care pleca acasă, dar după agravare este a altei specialități (cistita urcată la rinichi).
    const specialitati = p.caz.tratament === "consult" ? p.caz.consult : instabil ? p.caz.consultAgravat : null;
    if (specialitati) {
      const o = ordin("consult", { specialitate: specialitati[0] });
      const consultulDe = "consultul de " + initialaMica(r.consulturi[specialitati[0]]);
      // Analizele ridică bănuiala, iar ECG-ul completează diagnosticul. Pacientul instabil nu așteaptă traseul: consultul se cere odată cu el.
      if (x.cuECG && analizeleArata && !p.ecg.some((e) => e.sosit && e.concludent)) {
        const vine = p.ecg.find((e) => !e.sosit);
        if (p.ecg.some((e) => e.sosit)) return refuz(o) ? { asteapta: refuz(o) } : { text: x.cuECG.neclar + " Pasul următor: cere " + consultulDe + ".", ordine: [o] };
        if (instabil && !refuz(o)) {
          return { text: x.cuECG.instabil + " Pasul următor: cere " + (vine ? "" : "ECG-ul și, în același timp, ") + consultulDe + ".", ordine: (vine ? [] : [ordin("ecg")]).concat(o) };
        }
        return vine ? { asteapta: "Așteaptă ECG-ul: vine la " + ora(stare, vine.gata) + "." } : { text: x.cuECG.stabil + " Pasul următor: cere ECG-ul.", ordine: [ordin("ecg")] };
      }
      const dovada = analizeleArata && x.arata || (lamurit && !p.caz.evidentClinic ? "Rezultatele se potrivesc cu " + numele(pz.corect) + "." : "");
      return refuz(o) ? { asteapta: refuz(o) } : { text: propozitii(dovada, deCe, "Pasul următor: cere " + consultulDe + "."), ordine: [o] };
    }
    const areDren = poatePleca(p, p.stadiu) && p.dren !== null;   // un dren pus degeaba nu lasă pacientul să plece
    if (poatePleca(p, p.stadiu) && !areDren && p.loc === "upu" && x.inainteDeExternare && !panouSosit(x.inainteDeExternare)) {
      const vine = p.analize.find((a) => a.panou === x.inainteDeExternare);
      if (vine) return { asteapta: "Înainte de externare, așteaptă analizele: vin la " + ora(stare, vine.gata) + "." };
      return { text: "Pacientul pare să poată pleca acasă, dar analizele trebuie să arate întâi că ficatul, căile biliare și pancreasul nu sunt afectate. Pasul următor: cere " + analizele + ".", ordine: deCerut.map((ce) => ordin("analize", { ce: ce })) };
    }
    if (poatePleca(p, p.stadiu) && !areDren && p.loc === "upu") return { text: propozitii(deCe, cuDiagnostic("externează pacientul")), ordine: diagnostic.concat(ordin("externeaza")) };

    if (opereaza) {
      const dg = toateDiagnosticele(r).find((d) => d.id === (diagnostic.length ? corect : p.prezumtiv.id));
      const refuzSala = (echipa) => refuzEchipa(stare, dg, echipa) || (salaLibera(stare) < 0 ? "Nicio sală liberă acum." : locPostoperator(stare, p) ? null : "Niciun loc liber pentru după operație.");
      const mica = operatia(p).tip === "mica" && dg.echipa === "partiala";
      const echipa = mica || (instabil && refuzSala("completa") && !refuzSala("partiala")) ? "partiala" : "completa";
      if (!refuzSala(echipa)) {
        return { text: propozitii(deCe, cuDiagnostic("operează cu echipa " + (mica ? "parțială, suficientă pentru această intervenție" : echipa === "partiala" ? "parțială, pentru că restul echipei este deja în sală, iar pacientul nu mai poate aștepta" : "completă"))),
          ordine: diagnostic.concat(ordin("opereaza", { echipa: echipa })) };
      }
      const echilibrare = ordin("stabilizeaza");
      if (instabil && factorEchilibrare(stare, p, lipsesteSange(stare, p)) < 1 && trebuieEchilibrat(stare, p) && !refuz(echilibrare)) {
        return { text: "Pacientul trebuie operat, dar deocamdată nu se poate. Pasul următor: echilibrează-l, ca să câștigi timp, și operează imediat ce este posibil. Echilibrarea nu ține loc de operație.", ordine: [echilibrare] };
      }
      return { asteapta: refuzSala(echipa) };
    }

    // Supraveghere: la ATI pentru pacienții instabili și pentru bolile care o cer, altfel pe secție.
    if (nestiut && p.loc !== "upu" && ctDeRepetat(stare, p) && !refuz(ordin("investigheaza", { aparat: "ct" }))) {
      return { text: "Au trecut mai bine de " + r.aparate.ct.repetaNeclar / 60 + " ore de la CT-ul care nu a lămurit cazul, iar pacientul a rămas stabil. Un CT nou poate arăta ce nu se vedea atunci. Pasul următor: repetă CT-ul cu contrast.", ordine: [ordin("investigheaza", { aparat: "ct" })] };
    }
    const locuri = instabil || x.loc === "ati" ? ["ati", "pat"] : ["pat", "ati"];
    if (p.loc === locuri[0] || (p.loc !== "upu" && !instabil)) return { asteapta: "Nu este nimic nou de făcut acum." };
    const loc = locuri.find((l) => !refuz(ordin("interneaza", { loc: l })));
    if (!loc) return { asteapta: p.loc === "upu" ? "Niciun loc liber." : "Nu este nimic nou de făcut acum." };
    const motivul = p.caz.tratament === "pleurostoma" ? "Tubul este montat, iar pacientul are nevoie de supraveghere, ca să se vadă cât aer sau sânge se elimină și dacă plămânul se destinde." : areDren ? "Boala nu cere spital, dar pacientul are un dren în torace și nu poate pleca acasă cu el." : deCe;
    return { text: propozitii(motivul, cuDiagnostic("internează pacientul " + (loc === "ati" ? "la ATI" : "pe secție"))), ordine: diagnostic.concat(ordin("interneaza", { loc: loc })) };
  }

  function executa(stare, ordin) {
    const motiv = motivRefuz(stare, ordin);
    if (motiv) return { ok: false, motiv: motiv };

    const p = gaseste(stare, ordin.pacient);
    const r = stare.reguli;
    const nume = p.nume;
    const incepe = (tip, durata, extra) => {
      p.activitate = Object.assign({ tip: tip, start: stare.minut, pana: stare.minut + durata + restRecoltare(stare, p) }, extra);
    };
    stare.istoric.push(Object.assign({ minut: stare.minut }, ordin));
    if (ordin.tip === "indiciu") {   // doar un sfat: nu schimbă nimic la pacient și nici la scor
      stare.indicii++;
      p.indiciu = { text: pasul(stare, p).text, minut: stare.minut };
      noteaza(stare, p, "ordin", nume + ": indiciu. " + p.indiciu.text);
      return { ok: true };
    }
    if (ordin.tip === "diagnostic") {   // instantaneu; nu întrerupe ce se face cu pacientul
      if (p.prezumtiv && p.prezumtiv.id === ordin.diagnostic) return { ok: true };
      p.prezumtiv = { id: ordin.diagnostic, minut: stare.minut };
      p.prezumtive.push(p.prezumtiv);
      noteaza(stare, p, "ordin", nume + ": diagnostic prezumtiv, " + initialaMica(diagnosticul(stare, p).nume) + ".");
      return { ok: true };
    }
    if (ordin.tip === "analize") {   // oricând; lungește cu un minut ce se face cu pacientul și nu îl scoate de la coadă
      recolteaza(stare, p, ordin.ce);
      const a = p.activitate, impreuna = p.recoltat === stare.minut;   // cerute în același minut, se iau odată
      p.recoltat = stare.minut;
      if (a && !laCoada(p)) {
        if (!impreuna) [a, p.paralel].filter(Boolean).forEach((x) => { x.pana += r.durataRecoltare; });
        if (a.faza === "aparat") stare.aparate[a.aparat][a.bucata] = a.pana;
      }
      p.recoltarePana = stare.minut + r.durataRecoltare;   // și dacă ce se face acum se oprește: minutul rămâne pentru ce urmează
      p.atentie = false;
      noteaza(stare, p, "ordin", nume + ": " + (ordin.ce ? r.recoltari[ordin.ce].recoltat : "analize recoltate") + ".");
      return { ok: true };
    }
    if (ordin.tip === "ecg") {   // la pat, oricând; nu întrerupe și nu lungește nimic
      p.ecg.push(faECG(stare, p));
      p.atentie = false;
      noteaza(stare, p, "ordin", nume + ": ECG.");
      return { ok: true };
    }
    if (ordin.tip === "anuleaza") {
      renunta(stare, p, ordin.ce);
      return { ok: true };
    }
    p.atentie = false;
    p.reevaluare = null;
    if (laCoada(p)) p.activitate = null;   // orice alt ordin îl scoate de la coadă

    switch (ordin.tip) {
      case "investigheaza":
        intraLaCoada(stare, p, "investigheaza", ordin.aparat);
        if (ordin.nativ) p.activitate.nativ = true;
        cheamaDinCoada(stare);
        noteaza(stare, p, "ordin", nume + ": " + initialaMica(numeleInvestigatiei(r, ordin)) +
          (laCoada(p) ? ". La coadă la " + r.aparate[ordin.aparat].nume : "") + ".");
        break;

      case "radiografiaza":
        intraLaCoada(stare, p, "radiografiaza", "rx", ordin.regiuni.slice());
        cheamaDinCoada(stare);
        noteaza(stare, p, "ordin", nume + ": radiografie de " + ordin.regiuni.join(", ") + (laCoada(p) ? ". La coadă la radiologie" : "") + ".");
        break;

      case "stabilizeaza": {
        const primit = sePoateCompleta(stare, p) ? p.sangeDat : 0;   // după agravare se dă doar ce lipsește
        const consultul = p.activitate;   // în curs, dacă există
        incepe("stabilizeaza", r.durataStabilizare, { sange: primit });   // sângele, după minutele gratuite: daSangele
        const pana = p.activitate.pana;
        if (consultul) { p.paralel = p.activitate; p.activitate = consultul; }
        noteaza(stare, p, "ordin", nume + ": echilibrare până la " + ora(stare, pana) + ".");
        break;
      }

      case "consult":
        p.paralel = p.activitate;   // echilibrarea începută continuă
        incepe("consult", r.durataConsult, {
          specialitate: ordin.specialitate,
          faraRisc: 1                     // șansa să nu se agraveze cât ține consultul, adunată minut cu minut în evolueaza
        });
        noteaza(stare, p, "ordin", nume + ": consult de " + initialaMica(r.consulturi[ordin.specialitate]) + ", până la " + ora(stare, p.activitate.pana) + ".");
        break;

      case "dreneaza":
        incepe("dreneaza", r.durataPleurostoma);
        noteaza(stare, p, "ordin", nume + ": pleurostomă, gata la " + ora(stare, p.activitate.pana) + ".");
        break;

      case "sonda":
        incepe("sonda", r.sonde[ordin.fel].durata, { fel: ordin.fel });
        noteaza(stare, p, "ordin", nume + ": " + initialaMica(r.sonde[ordin.fel].nume) + ", gata la " + ora(stare, p.activitate.pana) + ".");
        break;

      case "opereaza": {
        const op = operatia(p);
        const dat = Math.min(op.sange, stare.sange);
        const loc = locPostoperator(stare, p);
        const neclar = neclaritate(stare, p);
        const durata = Math.round(op.durata * (neclar ? neclar.factorDurata : 1));
        const sala = salaLibera(stare);
        // Echipa parțială la o operație mare, cu un diagnostic de operație mică: nimeni nu știe încă, deci se afișează durata uneia mici.
        const ascunsa = ordin.echipa === "partiala" && op.tip === "mare" && diagnosticul(stare, p).echipa === "partiala";
        const [alta] = operatiiInCurs(stare);
        const recoltare = restRecoltare(stare, p);   // analizele luate chiar înainte lungesc și operația, și ocuparea sălii
        const lucru = durata + (ascunsa ? 0 : recoltare);
        const o = {
          op: op, start: stare.minut, sala: sala, echipa: ordin.echipa, mod: ordin.echipa, durata: lucru,
          ramas: lucru, lucratPartial: 0, deLa: stare.minut, descoperita: false,
          sangeLipsa: op.sange - dat, lipsaATI: loc.lipsaATI, stadiu: p.stadiu, faraBilant: !bilantConcludent(p), formaNestiuta: !!p.caz.ctHotaraste && !ctLamuritor(p),
          riscInitial: riscOperator(stare, p, op.sange - dat, loc.lipsaATI),
          impartitPentru: alta && !ascunsa && esteUrgenta(stare, p) ? p.id : null
        };
        p.operatie = o;
        o.pana = stare.minut + (ascunsa ? r.operatie.durataEstimataMica + recoltare : Math.ceil(lucru / viteza(stare, o) - 1e-9));
        if (ascunsa) o.risc = Object.assign({}, o.riscInitial);
        else actualizeazaRiscul(stare, o);
        stare.sange -= dat;
        stare.sali[sala] = { liberaLa: o.pana + r.pregatireSala, pacient: p.id };
        stare.program.push({ sala: sala, pacient: p.id, echipa: ordin.echipa, start: stare.minut, pana: o.pana, gata: o.pana + r.pregatireSala });
        if (ascunsa) incepe("opereaza", r.operatie.durataExplorare, { explorare: true, estimat: o.pana });
        else incepe("opereaza", o.pana - stare.minut - recoltare);
        const pana = o.pana;
        if (alta && alta.operatie.mod === "completa") {
          alta.operatie.impartitPentru = esteUrgenta(stare, p) ? p.id : null;
          schimbaEchipa(stare, alta, "partiala", stare.minut);
          noteaza(stare, alta, "echipa", "Echipa se împarte. " + alta.nume + ": operația continuă cu echipa parțială, până la " + ora(stare, alta.operatie.pana) + ".");
        }
        p.loc = "sala";
        p.rezervat = loc.loc;
        noteaza(stare, p, "ordin", nume + " intră în Sala " + (sala + 1) + " cu echipa " +
          (ordin.echipa === "completa" ? "completă" : "parțială") + ", până la " + ora(stare, pana) +
          (dat ? ". " + dat + " U sânge" : "") + (op.sange > dat ? ". Sânge insuficient" : "") + ".");
        break;
      }

      case "interneaza":
        p.rezervat = ordin.loc;
        incepe("interneaza", r.durataInternare, { loc: ordin.loc });
        noteaza(stare, p, "ordin", nume + ": internare " + (ordin.loc === "ati" ? "la ATI" : "pe secție") + ".");
        break;

      case "externeaza":   // definitiv
        p.externareNeclara = neclaritateExternare(stare, p);
        iese(stare, p, "externat");
        noteaza(stare, p, "ordin", nume + ": externare din UPU.");
        break;

      case "monitorizeaza":
        p.reevaluare = stare.minut + r.monitorizare;
        p.monitorizat = true;
        noteaza(stare, p, "ordin", nume + ": monitorizare în UPU, reevaluare la " + ora(stare, p.reevaluare) + ".");
        break;

      case "amana":
        p.reevaluare = stare.minut + ordin.minute;
        p.monitorizat = false;
        noteaza(stare, p, "ordin", nume + ": amânare, reevaluare la " + ora(stare, p.reevaluare) + ".");
        break;
    }
    return { ok: true };
  }

  // Ordinul se oprește fără rezultat; pacientul rămâne unde era, iar aparatul și locul se eliberează.
  function renunta(stare, p, ce) {
    const a = ordinulInCurs(p, ce), x = anularea(stare, p, ce);
    if (a === p.paralel) p.paralel = null;
    else {
      p.activitate = p.paralel;   // echilibrarea începută odată cu consultul continuă
      p.paralel = null;
    }
    if (a.faza === "aparat") stare.aparate[a.aparat][a.bucata] = stare.minut;
    if (ce === "interneaza") p.rezervat = p.loc === "upu" ? null : p.loc;
    p.atentie = !p.activitate;
    p.anulari.push({ nume: x.nume, minut: stare.minut, minute: x.minute, gratuit: x.gratuit });
    noteaza(stare, p, "ordin", p.nume + ": ai renunțat la " + x.nume + (x.coada ? ", cât era la coadă" : x.minute ? ", după " + x.minute + " min" : "") +
      (x.sange ? ". " + x.sange + " U sânge pierdute" : "") + ".");
    cheamaDinCoada(stare);
  }

  // ---------------------------------------------------------------- Trecerea timpului

  function iese(stare, p, fel) {
    p.final = { fel: fel, minut: stare.minut, stadiu: p.stadiu };
    if (p.activitate && p.activitate.faza === "aparat") stare.aparate[p.activitate.aparat][p.activitate.bucata] = stare.minut;
    p.activitate = null;
    p.paralel = null;
    p.reevaluare = null;
    p.atentie = false;
    if (fel === "decedat") {
      p.loc = "decedat";
      p.stadiu = DECEDAT;
      p.rezervat = null;
    } else if (fel === "preluat" || fel === "externat") {
      p.loc = fel;
      p.rezervat = null;
    }
  }

  function formatNumar(x, pas) {
    const zecimale = pas >= 1 ? 0 : String(pas).split(".")[1].length;
    const [intreg, rest] = x.toFixed(zecimale).split(".");
    return intreg.replace(/\B(?=(\d{3})+$)/g, ".") + (rest ? "," + rest : "");
  }

  // Locul valorii în interval ține de pacient și rămâne același toată garda; stadiul schimbă intervalul.
  // La repetare (nr peste 1), valoarea variază puțin, ca o diferență mare să însemne agravare.
  function trageAnaliza(stare, p, a, nr) {
    const propriu = (p.caz.investigatie.analize || []).find((x) => x.nume === a.nume);
    const obisnuit = !propriu || (propriu.lipsa && zar(samanta(stare), p.id + ":lipsa:" + a.nume) < propriu.lipsa);
    const [min, max] = (obisnuit ? a : propriu).valori[p.stadiu];
    const eticheta = p.id + ":analiza:" + (a.legat || a.nume) + ":";
    const abatere = nr > 1 && !a.trepte ? (2 * zar(samanta(stare), eticheta + nr) - 1) * stare.reguli.variatieAnalize : 0;
    const loc = Math.min(1, Math.max(0, zar(samanta(stare), eticheta + 1) + abatere));
    return min + (a.invers ? 1 - loc : loc) * (max - min);
  }

  // Analizele lente (peOra) nu ajung imediat la valorile stadiului nou: de la ultima recoltare se pot muta doar cu atât pe oră.
  function treptat(stare, p, panou, a, x) {
    const ultima = a.peOra && p.analize.filter((y) => y.panou === panou.nume).pop();
    if (!ultima) return { x: x, inDrum: false };
    const veche = ultima.valori.find((v) => v.nume === a.nume), cat = a.peOra * (stare.minut - ultima.cerut) / 60;
    if (ultima.stadiu === p.stadiu && !veche.inDrum) return { x: x, inDrum: false };
    const limitata = Math.min(veche.precis + cat, Math.max(veche.precis - cat, x));
    return { x: limitata, inDrum: limitata !== x };
  }

  const deCateOri = (p, panou) => p.analize.filter((a) => a.panou === panou.nume).length;
  // Cât ar fi acum o analiză nerecoltată sau ce a dat ultima recoltare; pentru ECG și pentru urina cerută fără sânge.
  function valoareaAcum(stare, p, nume) {
    const panou = stare.reguli.panouri.find((x) => x.analize.some((a) => a.nume === nume)), a = panou && panou.analize.find((y) => y.nume === nume);
    return a && Math.round(treptat(stare, p, panou, a, trageAnaliza(stare, p, a, Math.max(1, deCateOri(p, panou)))).x / a.pas) * a.pas;
  }

  // Valorile unui panou, la a câta recoltare este. Unele urmează o valoare din sânge („urmeaza”): cea de acum sau ultima știută.
  function valorilePanoului(stare, p, panou, nr) {
    const proprii = p.caz.investigatie.analize || [], numere = {};
    return panou.analize.map((a) => {
      const propriu = proprii.find((x) => x.nume === a.nume);
      const tras = trageAnaliza(stare, p, a, nr);
      const { x, inDrum } = treptat(stare, p, panou, a, a.sub && !propriu ? numere[a.sub] - tras : tras * (a.parteDin ? numere[a.parteDin] : 1));
      numere[a.nume] = Math.round(x / a.pas) * a.pas;
      if (a.urmeaza && valoareaAcum(stare, p, a.urmeaza.analiza) > a.urmeaza.peste) numere[a.nume] = Math.max(1, numere[a.nume]);
      return { nume: a.nume, numar: numere[a.nume], valoare: a.trepte ? a.trepte[numere[a.nume]] : (formatNumar(numere[a.nume], a.pas) + " " + a.unitate).trim(), precis: x, inDrum: inDrum };
    });
  }

  function recolteaza(stare, p, ce) {
    const cerute = panourile(stare.reguli, ce);
    stare.reguli.panouri.filter((panou) => cerute.includes(panou.nume)).forEach((panou) => {
      p.analize.push({ panou: panou.nume, cerut: stare.minut, stadiu: p.stadiu, gata: stare.minut + panou.durata, sosite: false, valori: valorilePanoului(stare, p, panou, deCateOri(p, panou) + 1) });
    });
    // Cerute în același minut, analizele sunt o singură recoltare, în orice ordine: urina urmează sângele luat odată cu ea.
    stare.reguli.panouri.filter((panou) => panou.analize.some((a) => a.urmeaza)).forEach((panou) => {
      const luat = p.analize.find((a) => a.panou === panou.nume && a.cerut === stare.minut);
      if (luat) luat.valori = valorilePanoului(stare, p, panou, deCateOri(p, panou));
    });
    p.ecg.filter((x) => !x.sosit && x.cerut === stare.minut).forEach((x) => { x.text = x.traseu + undele(stare, p); });   // același moment, același potasiu
  }

  function sosescAnalizele(stare) {
    stare.pacienti.forEach((p) => {
      const noi = p.analize.filter((a) => !a.sosite && a.gata <= stare.minut);
      noi.forEach((a) => { a.sosite = true; });
      if (!noi.length || !eNetratat(p)) return;
      anuntaRezultatul(p);
      noteaza(stare, p, "analize", p.nume + ": au sosit analizele (" + noi.map((a) => initialaMica(a.panou)).join(", ") + ").");
    });
  }

  // Undele date de potasiu, după ultima recoltare; fără analize, după valoarea pe care ar da-o prima.
  function undele(stare, p) {
    const r = stare.reguli.ecg;
    const potasiu = valoareaAcum(stare, p, "Potasiu");
    return potasiu > r.potasiu.peste + 1e-9 ? " " + r.potasiu.textPeste : potasiu < r.potasiu.sub - 1e-9 ? " " + r.potasiu.textSub : "";
  }

  /*
    ECG-ul din acest moment: ritmul cu frecvența din fișă, modificările cazului și cele date de potasiu.
    În același stadiu, modificările rămân aceleași; doar un traseu marcat „concludent: false” se trage din nou.
  */
  function faECG(stare, p) {
    const r = stare.reguli.ecg;
    const cheie = "ecg:" + p.stadiu;
    let v = p.imagini[cheie];
    if (!v) {
      const posibile = (p.caz.investigatie.ecg || r.variante).filter((x) => x.stadii.includes(p.stadiu));
      let z = zar(samanta(stare), p.id + ":ecg:" + (p.ecg.length + 1)) * posibile.reduce((t, x) => t + x.sansa, 0);
      v = posibile.find((x) => (z -= x.sansa) < 0) || posibile[posibile.length - 1];
      if (v.concludent !== false) p.imagini[cheie] = v;
    }
    const AV = tablou(stare, p).semne.AV;
    const ritm = v.ritm || (AV < r.bradicardie ? "Bradicardie sinusală" : AV > r.tahicardie ? "Tahicardie sinusală" : "Ritm sinusal");
    const traseu = ritm + ", " + AV + "/min. " + v.text;
    return { cerut: stare.minut, gata: stare.minut + r.durata, sosit: false, traseu: traseu, text: traseu + undele(stare, p), concludent: v.concludent === true };
  }

  function sosesteECG(stare) {
    stare.pacienti.forEach((p) => {
      const nou = p.ecg.find((x) => !x.sosit && x.gata <= stare.minut);
      if (!nou) return;
      nou.sosit = true;
      if (!eNetratat(p)) return;
      anuntaRezultatul(p);
      noteaza(stare, p, "analize", p.nume + ": a sosit ECG-ul.");
    });
  }

  /*
    Trage la sorți una dintre variantele potrivite stadiului de acum. Întoarce null dacă nu există.
    Un rezultat concludent se păstrează la repetare, cât timp pacientul nu și-a schimbat stadiul și nu a primit dren sau sonda care îi schimbă imaginile (dupaSonda).
    La radiografie se păstrează orice rezultat. O ecografie neconcludentă se trage din nou: a doua examinare poate lămuri cazul. Un CT neconcludent,
    abia după aparate.ct.repetaNeclar minute.
    La cazurile cu radiografiiLegate, radiografiile și primul CT folosesc același zar, ca să nu se contrazică.
  */
  const ZAR_LEGAT = "imagini";
  function alegeImaginea(stare, p, variante, eticheta, zarComun) {
    const cuDren = !!p.caz.pleurostomie && p.dren !== null;
    const cuSonda = !!p.sonde.nazogastrica && (variante || []).some((v) => v.dupaSonda && v.stadii.includes(p.stadiu));   // stomacul golit arată altfel
    const fel = eticheta.slice(0, eticheta.lastIndexOf(":"));
    const cheie = fel + ":" + p.stadiu + ":" + cuDren + (cuSonda ? ":sonda" : "");
    const neclar = { ct: "ctNeclar", ctn: "ctNativNeclar" }[fel];   // unde se ține minte CT-ul care nu a lămurit cazul
    if (p.imagini[cheie] && !(neclar && p[neclar] && p[neclar].cheie === cheie && ctDeRepetat(stare, p, neclar))) return p.imagini[cheie];
    let posibile = (variante || []).filter((v) => v.stadii.includes(p.stadiu) && !!v.dupaDren === cuDren && !!v.dupaSonda === cuSonda);
    // Gazul liber văzut la ecografie se vede și la CT.
    const ecografia = p.imagini["eco:" + p.stadiu + ":" + cuDren];
    if (neclar && ecografia && ecografia.gazLiber) posibile = posibile.filter((v) => !v.faraGaz);
    let z = zar(samanta(stare), p.id + ":" + (zarComun || eticheta)) * posibile.reduce((s, v) => s + v.sansa, 0);
    const aleasa = posibile.find((v) => (z -= v.sansa) < 0) || posibile[posibile.length - 1] || null;
    if (aleasa && (aleasa.concludent || neclar || fel.startsWith("rx:"))) p.imagini[cheie] = aleasa;
    if (neclar && aleasa) p[neclar] = aleasa.concludent ? null : { cheie: cheie, stadiu: p.stadiu, minut: stare.minut };
    return aleasa;
  }
  // A trecut destul de la CT-ul neconcludent ca altul să poată da un rezultat nou?
  const ctDeRepetat = (stare, p, care) => { const x = p[care || "ctNeclar"]; return !!x && x.stadiu === p.stadiu && stare.minut - x.minut >= stare.reguli.aparate.ct.repetaNeclar; };

  // Un CT cerut la un pacient prea instabil ocupă aparatul, dar nu s-a făcut: nu ține loc de CT.
  const nuSaPutut = (text) => /^CT-ul nu s-a putut face/.test(text);
  const areCT = (p) => ctFacute(p).length > 0;
  // Supravegherea hotărâtă fără CT (scor.internatFaraCT). Unde boala nu cere contrast, ajunge și CT-ul fără contrast.
  const faraCT = (p, stadiu) => "internatFaraCT" in (p.caz.scor || {}) && stadiu === 0 && !areCT(p) &&
    (!!p.caz.contrastNecesar || !p.rezultate.some((x) => x.tip === "ctn" && !nuSaPutut(x.imagine)));
  const ctFacute = (p) => p.rezultate.filter((x) => x.tip === "ct" && !nuSaPutut(x.imagine));   // cu contrast

  // Un CT fără contrast la un caz care cerea contrast. Nu se judecă dacă cel cu contrast era deja făcut, nu s-ar fi putut face sau nici el nu ar fi arătat boala.
  // Nici un CT fără contrast care a lămurit totuși cazul (gazul de la o perforație, sângele de la pacientul agravat) sau care nu s-a putut face.
  function contrastulLipsea(stare, p, imagine) {
    if (imagine.concludent || nuSaPutut(imagine.text)) return false;
    if (!p.caz.contrastNecesar || areCT(p)) return false;
    if (p.caz.contrastDoarStabil && p.stadiu > 0) return false;   // după agravare, operația de salvare nu mai cere contrast
    const creatinina = p.analize.filter((a) => a.sosite).flatMap((a) => a.valori).filter((v) => v.nume === "Creatinină").pop();
    if (p.stadiu === 0 && !suspectUrgent(stare, p) && creatinina && creatinina.numar > stare.reguli.aparate.ct.creatininaMaxima) return false;
    return p.caz.investigatie.ct.some((v) => v.concludent && v.stadii.includes(p.stadiu));
  }

  // A câta investigație de același fel este.
  const numarul = (p, tip) => p.rezultate.filter((x) => x.tip === tip).length + 1;

  // Echipa parțială descoperă o operație mare. Dacă restul echipei este liber, i se alătură; altfel continuă singură până se eliberează.
  function descopera(stare, p, la) {
    const o = p.operatie;
    const explorare = stare.reguli.operatie.durataExplorare;
    p.diagnosticat = true;
    p.atentie = false;
    o.descoperita = true;
    o.durata += explorare;           // explorarea este timp pierdut, lucrat cu jumătate din echipă
    o.lucratPartial = explorare;
    o.deLa = la;
    p.activitate = { tip: "opereaza", start: la, pana: la };
    const singura = operatiiInCurs(stare).length < 2;
    schimbaEchipa(stare, p, singura ? "completa" : "partiala", la);
    noteaza(stare, p, "agravare", p.nume + ": operație mare (" + initialaMica(numeleBolii(p)) + "). " +
      (singura ? "O preia echipa completă" : "Continuă cu echipa parțială cât durează cealaltă operație") + ", până la " + ora(stare, o.pana) + ".");
  }

  // Unele specialități răspund abia după o ecografie sau un CT care lămurește cazul (raspunsFaraImagine), la orice pacient.
  const areImagine = (p) => p.rezultate.some((x) => x.tip !== "rx" && x.concludent);
  const cereImagine = (stare, p, specialitate) => specialitate in stare.reguli.raspunsFaraImagine && !areImagine(p);
  // Orice specialitate se recheamă după ce pacientul s-a agravat, oricare ar fi boala. Cea care aștepta o imagine, și
  // după orice ecografie sau CT nou, fie și neconcludent: altfel, butonul ar trăda dacă imaginea lămurește cazul.
  const sePoateRechema = (stare, p, specialitate) => p.consulturi.filter((x) => x.specialitate === specialitate)
    .every((x) => p.stadiu > x.stadiu || (x.asteaptaImagine && p.rezultate.some((y) => y.tip !== "rx" && y.minut >= x.minut)));

  // null = răspunsul obișnuit. Răspunsul propriu cazului se dă doar după imagine sau, la celelalte
  // specialități, dacă jucătorul a pus deja diagnosticul, ca să nu îl trădeze.
  function raspunsul(stare, p, specialitate) {
    const r = stare.reguli;
    if (cereImagine(stare, p, specialitate)) return r.raspunsFaraImagine[specialitate];
    const propriu = (p.caz.raspunsConsult || {})[specialitate];
    if (propriu && (specialitate in r.raspunsFaraImagine || nivelDiagnostic(p) === "corect")) return propriu;
    const general = r.raspunsConsult[specialitate];
    if (!general) return null;
    return (specialitate === "ginecologie" && p.triaj ? r.testSarcina.laConsult + " " : "") + general;
  }

  /*
    Sângele pentru echilibrare se ia din stoc după minutele în care se poate renunța gratuit. Altfel, un ordin dat și oprit
    pe loc ar arăta fără niciun cost câte unități cere boala. Necesarul este cel din acel minut.
  */
  function daSangele(stare, p, a) {
    if (a.dat !== undefined) return;
    const cerut = Math.max(0, sangeCerut(p) - a.sange);
    a.dat = Math.min(cerut, stare.sange);
    a.sange += a.dat;
    stare.sange -= a.dat;
    if (cerut) noteaza(stare, p, cerut > a.dat ? "rezultat" : "ordin", p.nume + ": " + (a.dat ? a.dat + " U sânge la echilibrare" : "echilibrare fără sânge") + (cerut > a.dat ? ". Sânge insuficient" : "") + ".");
  }

  function incheieEchilibrarea(stare, p, a) {
    daSangele(stare, p, a);
    p.stabilizatPana = stare.minut + stare.reguli.efectStabilizare;
    p.sangeDat = a.sange;
    p.stabilizatFaraSange = a.sange < sangeCerut(p);   // putea să se agraveze între timp
    noteaza(stare, p, "rezultat", p.nume + ": echilibrare încheiată, efect până la " + ora(stare, p.stabilizatPana) + ".");
  }

  function terminaActivitatea(stare, p) {
    const a = p.activitate;
    const nume = p.nume;
    if (a.explorare) return descopera(stare, p, a.pana);
    p.activitate = null;
    p.atentie = true;

    switch (a.tip) {
      case "radiografiaza": {
        const filme = a.regiuni.map((x) => ({
          regiune: x,
          film: alegeImaginea(stare, p, (p.caz.radiografii || {})[x], "rx:" + x + ":film", p.caz.radiografiiLegate && ZAR_LEGAT) ||
            { concludent: false, text: stare.reguli.radiografiiNormale[x] }
        }));
        p.rezultate.push({
          tip: "rx", regiuni: a.regiuni, minut: stare.minut, concludent: filme.some((x) => x.film.concludent),
          imagine: filme.map((x) => x.regiune.charAt(0).toUpperCase() + x.regiune.slice(1) + ": " + initialaMica(x.film.text)).join(" ")
        });
        noteaza(stare, p, "rezultat", nume + ": radiografiile sunt gata.");
        break;
      }

      case "investigheaza": {
        // Cele două CT-uri folosesc același zar, ca să nu se contrazică.
        // Rezultatul CT-ului fără contrast are tipul „ctn”: „ct” rămâne cel cu contrast, singurul care arată forma bolii.
        const tip = a.nativ ? "ctn" : a.aparat;
        const variante = p.caz.investigatie[{ eco: "ecografie", ct: "ct", ctn: "ctNativ" }[tip]];
        const nr = numarul(p, tip);
        const imagine = alegeImaginea(stare, p, variante, tip + ":" + nr, p.caz.radiografiiLegate && a.aparat === "ct" && nr === 1 ? ZAR_LEGAT : "" + a.aparat + ":" + nr);
        const faraContrast = tip === "ctn" && contrastulLipsea(stare, p, imagine);
        p.rezultate.push(Object.assign({ tip: tip, minut: stare.minut, imagine: imagine.text, concludent: imagine.concludent }, "arataForma" in imagine ? { arataForma: imagine.arataForma } : {}, faraContrast ? { faraContrast: true } : {}));
        noteaza(stare, p, "rezultat", nume + ": rezultat la " + initialaMica(numeleInvestigatiei(stare.reguli, a)) + ".");
        break;
      }

      case "consult": {
        const specialitate = initialaMica(stare.reguli.consulturi[a.specialitate]);
        const preluat = preiaCazul(p, a.specialitate);
        const util = !preluat && (p.caz.consultUtil || []).includes(a.specialitate);
        p.consulturi.push({
          specialitate: a.specialitate, cerut: a.start, minut: stare.minut, preluat: preluat, util: util, risc: 1 - a.faraRisc, stadiu: p.stadiu,
          raspuns: preluat ? null : raspunsul(stare, p, a.specialitate),
          asteaptaImagine: !preluat && cereImagine(stare, p, a.specialitate)
        });
        if (preluat) {
          iese(stare, p, "preluat");
          noteaza(stare, p, "rezultat", nume + ": preluat de " + specialitate + " (" + initialaMica(numeleBolii(p)) + ").");
        } else {
          p.activitate = p.paralel;   // echilibrarea, dacă nu s-a terminat încă
          p.paralel = null;
          p.atentie = !p.activitate;
          noteaza(stare, p, "rezultat", nume + ": consultul de " + specialitate + " nu preia pacientul.");
        }
        break;
      }

      case "stabilizeaza":
        incheieEchilibrarea(stare, p, a);
        break;

      case "dreneaza": {
        const dren = p.caz.pleurostomie;
        p.dren = stare.minut;
        if (dren) p.evacuat = Array.isArray(dren.rezultat) ? dren.rezultat[p.stadiu] : dren.rezultat;
        const laMontare = p.stadiu;
        if (dren) amelioreaza(p);
        if (dren && dren.riscComplicatii !== undefined) {
          p.riscDren = { stadiu: laMontare, complicatii: peStadiu(dren.riscComplicatii, laMontare) };
          p.complicatiiDren = zar(samanta(stare), p.id + ":complicatii-dren") < p.riscDren.complicatii;
        }
        noteaza(stare, p, p.complicatiiDren ? "agravare" : "rezultat", nume + ": pleurostomă încheiată" + (p.complicatiiDren ? ", cu complicații." : "."));
        break;
      }

      case "sonda": {
        const x = Object.assign({}, stare.reguli.sonde[a.fel], (p.caz.sonde || {})[a.fel]);
        p.sonde[a.fel] = { minut: stare.minut, rezultat: peStadiu(x.rezultat, p.stadiu) };
        noteaza(stare, p, "rezultat", nume + ": " + initialaMica(x.nume) + " montată. " + p.sonde[a.fel].rezultat);
        break;
      }

      case "interneaza":
        p.loc = a.loc;
        vedeLoculATI(stare, p);   // și la 08:00, când internarea începută se duce la capăt
        p.atentie = p.agravari.some((x) => x.minut >= a.start);   // s-a agravat pe drum
        noteaza(stare, p, "rezultat", nume + " a ajuns " + (a.loc === "ati" ? "la ATI" : "pe secție") + ".");
        break;

      case "opereaza": {
        const risc = p.operatie.risc;
        elibereazaEchipa(stare, a.pana);
        p.diagnosticat = true;
        if (zar(samanta(stare), p.id + ":deces-operator") < risc.deces) {
          iese(stare, p, "decedat");
          p.operatie.deces = true;
          noteaza(stare, p, "deces", nume + " a decedat în timpul operației.");
          break;
        }
        p.operat = true;
        p.atentie = false;
        p.loc = p.rezervat;
        p.complicatii = zar(samanta(stare), p.id + ":complicatii") < risc.complicatii;
        p.final = { fel: p.complicatii ? "operatCuComplicatii" : "operat", minut: stare.minut, stadiu: p.stadiu };
        noteaza(stare, p, p.complicatii ? "agravare" : "rezultat",
          nume + ": operație încheiată (" + initialaMica(numeleBolii(p)) + ")" + (p.complicatii ? ", cu complicații" : "") + ". " +
          (p.loc === "ati" ? "Merge la ATI." : "Merge pe secție."));
        break;
      }
    }
  }

  // Efectul ține exact efectStabilizare minute.
  const eEchilibrat = (stare, p) => p.stabilizatPana > stare.minut;
  // Necesarul de sânge ține de stadiu, deci poate crește cât ține efectul.
  const sangeCerut = (p) => peStadiu(p.caz.stabilizare.sange, p.stadiu);
  const lipsesteSange = (stare, p) => stare.sange < sangeCerut(p) - (eEchilibrat(stare, p) ? p.sangeDat : 0);
  // Echilibrat, dar cu prea puțin sânge pentru stadiul de acum: se poate repeta, dacă sângele există.
  const sePoateCompleta = (stare, p) => eEchilibrat(stare, p) && p.stabilizatFaraSange && !lipsesteSange(stare, p);
  const trebuieEchilibrat = (stare, p) => !eEchilibrat(stare, p) || sePoateCompleta(stare, p);

  // Cu cât înmulțește echilibrarea șansa de agravare. Un caz poate avea factorul lui; fără sânge, acela nu mai ajută deloc.
  function factorEchilibrare(stare, p, faraSange = p.stabilizatFaraSange) {
    const propriu = peStadiu(p.caz.stabilizare.factor, p.stadiu);
    if (propriu === undefined) return faraSange ? stare.reguli.factorStabilizareFaraSange : stare.reguli.factorStabilizare;
    return faraSange ? Math.max(1, propriu) : propriu;
  }

  // Unde boala vine doar din aerul sub presiune, el iese la începutul pleurostomei, nu la sfârșitul ei.
  const aerulAIesit = (stare, p) => p.caz.pleurostomie.decompresie !== undefined && !!p.activitate && p.activitate.tip === "dreneaza" &&
    stare.minut - p.activitate.start >= p.caz.pleurostomie.decompresie;

  // Șansa de agravare la verificarea din acest minut.
  function sansaAgravare(stare, p) {
    let sansa = p.caz.stadii[p.stadiu].sansaAgravare;
    if (eEchilibrat(stare, p)) sansa *= factorEchilibrare(stare, p);
    if (p.loc === "pat" || p.loc === "ati") sansa *= p.caz.internare[p.loc];
    if (p.caz.pleurostomie && (p.dren !== null || aerulAIesit(stare, p))) sansa *= peStadiu(p.caz.pleurostomie.factorRisc, p.stadiu);
    Object.keys(p.sonde).forEach((fel) => {
      const factor = peStadiu(((p.caz.sonde || {})[fel] || {}).factor, p.stadiu);
      if (factor !== undefined) sansa *= factor;
    });
    return Math.min(1, sansa);
  }

  // Panoul s-a recoltat, dar nu a venit încă nicio dată.
  const asteaptaPanoul = (p, nume) => p.analize.some((a) => a.panou === nume) && !p.analize.some((a) => a.panou === nume && a.sosite);

  // Ține minte de ce așteaptă pacientul: resursele erau libere sau le ocupa altcineva?
  function noteazaAsteptarea(stare, p, eraOcupat) {
    if (laCoada(p) && !(p.caz.pleurostomie && p.dren === null)) {
      p.interval.coada++;
      p.asteptare.minuteCoada++;
    }
    if (p.activitate || eraOcupat) return;
    const evitabil = () => { p.interval.evitabil++; p.asteptare.minuteEvitabile++; };
    const dupa = (id) => { p.interval.blocat[id] = (p.interval.blocat[id] || 0) + 1; };

    if (p.caz.pleurostomie && p.dren === null) return;   // se judecă separat, la pleurostomă
    // Așteaptă ureea și creatinina pentru CT, iar cazul nu e încă lămurit: nu e timp pierdut.
    // Dacă boala permitea CT-ul imediat, debriefingul spune ce suspiciune lipsea.
    const lamurit = p.caz.ctHotaraste ? ctLamuritor(p) : bilantConcludent(p);
    if (asteaptaCreatinina(stare, p) && p.analize.some((a) => a.panou === stare.reguli.aparate.ct.cerePanou) && !lamurit && !p.caz.evidentClinic) {
      if (stare.reguli.aparate.ct.faraCreatininaLa.includes(p.caz.prezumtiv.corect)) { p.interval.creatinina++; p.asteptare.minuteCreatinina++; }
      return;
    }
    if (poatePleca(p, p.stadiu)) {
      if (p.loc === "upu" && !asteaptaPanoul(p, (p.caz.indiciu || {}).inainteDeExternare || p.caz.lamuritDe)) evitabil();
      return;
    }
    if (["conservator", "pleurostoma", "externare"].includes(p.caz.tratament) && !cereOperatie(stare.reguli, p, p.stadiu)) {
      const res = resurse(stare);
      if (p.loc === "upu" && res.paturiLibere + res.atiLibere > 0) evitabil();
      return;
    }
    if (p.caz.tratament === "consult") return evitabil();   // consultul se poate cere oricând
    // Internat și stabil, la un caz care poate aștepta sub tratament: nu e timp pierdut.
    if (p.loc !== "upu" && p.stadiu === 0 && valoare(stare.reguli, p, "internatNeoperat", 0) >= stare.reguli.pragInternareAcceptabila) return;
    const inCurs = operatiiInCurs(stare);
    if (poateIntra(stare, p, inCurs)) {
      if (salaLibera(stare) >= 0 && locPostoperator(stare, p)) evitabil();
    } else {
      dupa(inCurs[0].id);
    }
  }

  // Sângerarea și pacientul instabil nu așteaptă: pentru ei merită împărțită echipa.
  const diagnosticCorect = (stare, p) => toateDiagnosticele(stare.reguli).find((x) => x.id === potrivite(p, p.stadiu).corect) || {};
  const esteUrgenta = (stare, p) => p.stadiu > 0 || !!diagnosticCorect(stare, p).sangerare;
  // Putea intra în sală acum, fără să încetinească fără rost operația altcuiva?
  function poateIntra(stare, p, inCurs) {
    if (!inCurs.length) return true;
    if (inCurs.length > 1) return false;
    if (operatia(p).tip === "mica") return !cereToataEchipa(inCurs[0].operatie) || p.stadiu > 0;
    return p.stadiu > 0 && !!diagnosticCorect(stare, p).sangerare;
  }

  // Drenul readuce pacientul cu un stadiu, unde boala o permite.
  function amelioreaza(p) {
    if (p.stadiu > 0 && peStadiu(p.caz.pleurostomie.amelioreaza, p.stadiu)) p.stadiu--;
  }

  // Boala a fost mai rapidă decât drenul indicat, deja început: cazul se judecă la fel ca la pacientul care ajunge la capătul lui.
  function moareLaDren(stare, p) {
    p.dren = stare.minut;
    amelioreaza(p);
    p.riscDupaDren = riscOperator(stare, p, 0, false);   // al operației care ar fi urmat
    p.decesDren = true;
    iese(stare, p, "decedat");
    noteaza(stare, p, "deces", p.nume + " a decedat în timpul pleurostomei.");
  }

  // Specialitatea potrivită era pe drum: cazul se judecă la fel ca la pacientul preluat în acest stadiu.
  // consultAgravat: boala care pleca acasă cât era simplă devine, după agravare, a altei specialități.
  const preiaCazul = (p, specialitate) => p.caz.tratament === "consult" ? p.caz.consult.includes(specialitate) : p.stadiu > 0 && (p.caz.consultAgravat || []).includes(specialitate);
  function moareLaConsult(stare, p) {
    p.decesConsult = { specialitate: p.activitate.specialitate, cerut: p.activitate.start };
    iese(stare, p, "decedat");
    noteaza(stare, p, "deces", p.nume + " a decedat în timpul consultului.");
  }

  // Se verifică la fiecare minut, cu șansa care, în intervalEvolutie minute, dă valoarea din caz.
  function evolueaza(stare, p) {
    const trecut = stare.minut - p.sosire;
    if (trecut === 0) return;

    const sansaInterval = sansaAgravare(stare, p);
    const sansa = 1 - Math.pow(1 - sansaInterval, 1 / stare.reguli.intervalEvolutie);
    const parte = (minute) => Math.pow(1 - sansa, minute);
    if (p.activitate && p.activitate.tip === "consult") p.activitate.faraRisc *= 1 - sansa;
    if (p.caz.pleurostomie && p.dren === null) p.asteptare.faraRiscDren *= 1 - sansa;
    p.asteptare.faraRiscEvitabil *= parte(p.interval.evitabil);
    Object.keys(p.interval.blocat).forEach((id) => {
      const b = p.asteptare.blocat[id] || { minute: 0, faraRisc: 1 };
      b.minute += p.interval.blocat[id];
      b.faraRisc *= parte(p.interval.blocat[id]);
      p.asteptare.blocat[id] = b;
    });
    p.asteptare.faraRiscCoada *= parte(p.interval.coada);
    p.asteptare.faraRiscCreatinina *= parte(p.interval.creatinina);
    p.interval = { evitabil: 0, blocat: {}, coada: 0, creatinina: 0 };

    if (zar(samanta(stare), p.id + ":evolutie:" + trecut) >= sansa) return;
    p.agravari.push({ minut: stare.minut, din: p.stadiu, sansa: sansaInterval });
    p.atentie = !p.activitate || laCoada(p);   // dacă e ocupat, decizia vine la finalul activității
    p.reevaluare = null;
    if (p.stadiu + 1 === DECEDAT && p.caz.pleurostomie && p.activitate && p.activitate.tip === "dreneaza") {
      moareLaDren(stare, p);
    } else if (p.stadiu + 1 === DECEDAT && p.activitate && p.activitate.tip === "consult" && preiaCazul(p, p.activitate.specialitate)) {
      moareLaConsult(stare, p);
    } else if (p.stadiu + 1 === DECEDAT) {
      iese(stare, p, "decedat");
      noteaza(stare, p, "deces", p.nume + " a decedat înainte de tratament.");
    } else {
      p.stadiu++;
      if (eEchilibrat(stare, p)) p.stabilizatFaraSange = p.sangeDat < sangeCerut(p);
      const ramane = p.loc === "ati" && p.activitate && p.activitate.tip === "interneaza";   // pleca pe secție, unde pacientul instabil nu se mută
      if (ramane) {
        p.activitate = null;
        p.rezervat = "ati";
        p.atentie = true;
      }
      noteaza(stare, p, "agravare", p.nume + (p.stadiu === 2 ? " este în stare critică." : " s-a agravat.") + (ramane ? " Mutarea pe secție s-a oprit: rămâne la ATI." : ""));
    }
  }

  // Era pe secție, deși la ATI, unde îi era locul, se putea?
  function vedeLoculATI(stare, p) {
    if (p.loc === "pat" && p.caz.sectieDacaLipsesteATI && resurse(stare).atiLibere > 0) p.atiLiber[p.stadiu] = true;
  }

  function minutul(stare) {
    stare.minut++;
    sosesc(stare);
    const ocupati = stare.pacienti.filter((p) => p.activitate && !laCoada(p));   // în minutul care tocmai a trecut
    stare.pacienti.forEach((p) => {
      const lichide = ordinulInCurs(p, "stabilizeaza");
      if (lichide && stare.minut - lichide.start > stare.reguli.anulare.gratuit) daSangele(stare, p, lichide);
      if (p.paralel && p.paralel.pana <= stare.minut) {
        const a = p.paralel;
        p.paralel = null;
        incheieEchilibrarea(stare, p, a);
      }
      if (p.activitate && p.activitate.pana <= stare.minut) terminaActivitatea(stare, p);
    });
    sosescAnalizele(stare);
    sosesteECG(stare);
    stare.pacienti.forEach((p) => {
      if (!eNetratat(p)) return;
      if (stare.minut > p.sosire) noteazaAsteptarea(stare, p, ocupati.includes(p));
      vedeLoculATI(stare, p);
      evolueaza(stare, p);
    });
    cheamaDinCoada(stare);
    stare.pacienti.forEach((p) => {
      if (p.reevaluare !== null && p.reevaluare <= stare.minut) {
        p.reevaluare = null;
        p.atentie = true;
        noteaza(stare, p, "reevaluare", p.nume + ": este ora reevaluării.");
      }
    });
    if (stare.minut >= stare.reguli.durataGarda) incheie(stare);
  }

  // La 08:00, tratamentele și consulturile începute se duc la capăt.
  const SE_TERMINA = ["opereaza", "consult", "dreneaza", "interneaza"];
  function incheie(stare) {
    // În ordinea în care se termină, ca echipa eliberată să ajungă la operația rămasă.
    for (;;) {
      const [p] = stare.pacienti.filter((x) => x.activitate && SE_TERMINA.includes(x.activitate.tip)).sort((a, b) => a.activitate.pana - b.activitate.pana);
      if (!p) break;
      terminaActivitatea(stare, p);
    }
    stare.pacienti.forEach((p) => {
      if (p.final) return;
      p.final = { fel: p.loc === "upu" ? "ramasInUPU" : "internatNeoperat", minut: stare.minut, stadiu: p.stadiu };
      p.atentie = false;
      p.activitate = null;
      p.paralel = null;
    });
    stare.incheiata = true;
    noteaza(stare, null, "sfarsit", "Garda s-a încheiat.");
  }

  function avanseaza(stare, minute) {
    for (let i = 0; i < (minute || 1) && !stare.incheiata; i++) minutul(stare);
    return stare;
  }

  // ---------------------------------------------------------------- Scor și debriefing

  // Supraveghere după un CT care nu a arătat forma bolii: se judecă după ce se știa atunci, cu aceleași condiții ca indiciul (indiciu.ctNeclar).
  function supraveghereDupaCT(p) {
    const ct = ctFacute(p), sfat = (p.caz.indiciu || {}).ctNeclar;
    if (!sfat || !ct.length || ct.some((x) => x.concludent)) return false;
    if (p.caz.indiciu.loc === "ati" && p.loc !== "ati") return false;
    return !sfat.lactat || lactatul(p) <= sfat.lactat + 1e-9;
  }
  // Ultimul lactat sosit, sau undefined.
  const lactatul = (p) => p.analize.filter((a) => a.sosite).flatMap((a) => a.valori).filter((v) => v.nume === "Lactat").map((v) => v.numar).pop();

  // Valoarea unui final: a cazului, dacă are una proprie, altfel cea generală.
  function valoare(reguli, p, fel, stadiu) {
    let proprii = p.caz.scor || {};
    // Internarea fără dren nu este tratamentul corect, deci nu primește punctele cazului.
    if (p.caz.tratament === "pleurostoma" && p.dren === null && fel === "internatNeoperat") proprii = {};
    // Un caz poate avea alte puncte pe secție decât la ATI.
    const faraAlegere = p.caz.sectieDacaLipsesteATI && !p.atiLiber[stadiu];   // pe secție, pentru că la ATI nu era loc
    const cheie = fel !== "internatNeoperat" ? fel
      : "internatFaraCT" in proprii && faraCT(p, stadiu) ? "internatFaraCT"
      : p.loc === "pat" && "internatPeSectie" in proprii && !faraAlegere ? "internatPeSectie"
      : "internatDupaCTNeclar" in proprii && supraveghereDupaCT(p) ? "internatDupaCTNeclar" : fel;
    return peStadiu(cheie in proprii ? proprii[cheie] : reguli.scor[fel], stadiu);
  }

  // Este operația tratamentul potrivit în acest stadiu?
  const cereOperatie = (reguli, p, stadiu) => valoare(reguli, p, "operat", Math.min(stadiu, 2)) >= reguli.pragInternareAcceptabila;

  // Externarea e decizia potrivită doar cât pacientul e stabil. După agravare, cazul se internează sau se operează.
  const poatePleca = (p, stadiu) => p.caz.tratament === "externare" && stadiu === 0;
  // O boală care se internează, dar pe care ghidurile acceptă să o trateze și acasă, după un CT care a arătat forma ușoară (scor.externatDupaCT).
  const externatAcceptat = (p) => p.final.fel === "externat" && p.final.stadiu === 0 && "externatDupaCT" in (p.caz.scor || {}) && ctArataForma(p);
  const externatGresit = (p) => p.final.fel === "externat" && !poatePleca(p, p.final.stadiu) && !externatAcceptat(p);
  // Internarea este tratamentul potrivit în acest stadiu?
  const cereInternare = (reguli, p, stadiu) => (p.caz.tratament === "conservator" || (p.caz.tratament === "externare" && stadiu > 0)) && !cereOperatie(reguli, p, stadiu);

  // Stadiul în care s-a hotărât tratamentul.
  const stadiulDeciziei = (p) => (p.operatie || p.final).stadiu;

  const decedatNetratat = (p) => p.final.fel === "decedat" && !p.operatie;

  /*
    Operația primește puncte după riscul asumat, nu după cum a ieșit.
    Cu indicație: cât s-a păstrat din șansa de reușită pe care o dă cazul în cele mai bune condiții.
    Fără indicație, și riscul de bază era evitabil, deci se scade tot.
  */
  const valoareOperatie = (reguli, p) => valoareRisc(reguli, p, p.operatie);
  function valoareRisc(reguli, p, o) {
    const fara = valoare(reguli, p, "operat", o.stadiu);
    const cu = valoare(reguli, p, "operatCuComplicatii", o.stadiu);
    const asteptat = (complicatii, deces) => (1 - deces) * (fara * (1 - complicatii) + cu * complicatii);
    const v = asteptat(o.risc.complicatii, o.risc.deces);
    if (fara < reguli.pragInternareAcceptabila) return v;
    const minim = asteptat(p.caz.operatie.riscComplicatii, p.caz.operatie.riscDeces);
    return minim > 0 ? fara * Math.min(1, v / minim) : 0;
  }

  function penalizareDiagnostic(reguli, p) {
    if (decedatNetratat(p) || p.final.fel === "preluat") return 0;   // specialitatea cerută ține loc de diagnostic
    const nivel = nivelDiagnostic(p);
    if (nivel === "corect") return 0;
    if (nivel === "incomplet") return stadiulDeciziei(p) > 0 ? 0 : reguli.scor.diagnosticIncomplet;
    return reguli.scor.diagnosticGresit;
  }

  // Un singur consult, ca să excluzi altă patologie, nu costă puncte. De la al doilea nenecesar, se scade tot mai mult.
  // O specialitate rechemată cu rezultatul se numără o singură dată.
  const consulturiInutile = (p) => new Set(p.consulturi.filter((x) => !x.preluat && !x.util).map((x) => x.specialitate)
    .filter((de) => !p.consulturi.some((y) => y.preluat && y.specialitate === de))).size;   // rechemată după agravare, l-a preluat
  const penalizareConsulturi = (reguli, p) => {
    const lista = reguli.scor.consultInutil;
    let total = 0;
    for (let i = 0; i < consulturiInutile(p); i++) total += lista[Math.min(i, lista.length - 1)];
    return total;
  };

  // CT-ul fără contrast unde contrastul era necesar: se numără o dată, iar CT-ul cu contrast făcut după el înjumătățește ce se pierde.
  const contrastDupaNativ = (p) => ctFacute(p).some((x) => p.rezultate.indexOf(x) > p.rezultate.findIndex((y) => y.faraContrast));
  // Externarea după un rezultat neclar are deja punctele ei scăzute (externatNeclar): aceeași greșeală nu se plătește de două ori.
  const penalizareNativ = (reguli, p) => !p.externareNeclara && p.rezultate.some((x) => x.faraContrast) ? reguli.scor.ctFaraContrast * (contrastDupaNativ(p) ? reguli.scor.ctContrastDupa : 1) : 0;

  const anulariCuCost = (p) => p.anulari.filter((x) => !x.gratuit);
  const penalizareAnulari = (reguli, p) => anulariCuCost(p).length * reguli.scor.anulare;

  // Decesul în timpul unei pleurostome indicate ține de hazard: rămân punctele tratamentului început, ca la pacientul care supraviețuiește.
  function valoareDecesDren(reguli, p) {
    return cereOperatie(reguli, p, p.final.stadiu) ? valoareRisc(reguli, p, { stadiu: p.final.stadiu, risc: p.riscDupaDren })
      : valoare(reguli, p, "internatNeoperat", p.final.stadiu);
  }

  function valoareHotarare(reguli, p, real) {
    if (!real && p.decesDren) return valoareDecesDren(reguli, p);
    if (!real && p.decesConsult) return valoare(reguli, p, "preluat", p.final.stadiu);
    if (!real && p.operatie) return valoareOperatie(reguli, p);
    if (externatAcceptat(p)) return p.caz.scor.externatDupaCT;
    if (p.final.fel === "externat") return reguli.scor.externatCorect - (p.externareNeclara ? reguli.scor.externatNeclar[p.externareNeclara] : 0);
    const v = valoare(reguli, p, p.final.fel, p.final.stadiu);
    return real && p.complicatiiDren && !p.operatie ? v * reguli.scor.operatCuComplicatii : v;
  }

  // „real”: punctele după ce s-a întâmplat de fapt, nu după riscul asumat la operație sau la pleurostomă.
  function valoareFinal(reguli, p, real) {
    if (externatGresit(p)) return reguli.scor.externat;   // sub zero: costă mai mult decât un caz pierdut
    const v = valoareHotarare(reguli, p, real);
    const inutila = p.dren !== null && !p.caz.pleurostomie ? reguli.scor.pleurostomaInutila : 0;
    return Math.max(0, v - inutila - penalizareDiagnostic(reguli, p) - penalizareConsulturi(reguli, p) - penalizareAnulari(reguli, p) - penalizareNativ(reguli, p));
  }

  function scor(stare, real) {
    let obtinut = 0;
    let maxim = 0;
    stare.pacienti.forEach((p) => {
      maxim += p.caz.gravitate;
      if (p.final) obtinut += p.caz.gravitate * valoareFinal(stare.reguli, p, real);
    });
    return maxim ? Math.max(0, Math.round(100 * obtinut / maxim)) : 0;
  }

  const procent = (x) => (x > 0 && x < 0.01 ? "sub 1%" : Math.round(x * 100) + "%");

  function textFinal(stare, p) {
    const s = STADII[p.final.stadiu].toLowerCase();
    switch (p.final.fel) {
      case "operat": return "Operație fără complicații";
      case "operatCuComplicatii": return "Operație cu complicații";
      case "preluat": return "Preluat de " + initialaMica(stare.reguli.consulturi[p.consulturi[p.consulturi.length - 1].specialitate]) + " (" + s + ")";
      case "internatNeoperat":
        if (p.caz.tratament === "pleurostoma" && p.dren !== null) return "Pleurostomă și internare (" + s + ")";
        return (p.caz.tratament === "conservator" || (p.caz.tratament === "externare" && p.final.stadiu > 0) ? "Tratament conservator (" : "Internare fără operație (") + s + ")";
      case "externat": return "Externat din UPU (" + s + ")";
      case "ramasInUPU": return "Încă în UPU la final (" + s + ")";
      case "decedat":
        if (p.operatie && p.operatie.deces) return "Deces în timpul operației";
        if (p.decesDren) return "Deces în timpul pleurostomei";
        if (p.decesConsult) return "Deces în timpul consultului";
        return "Deces înainte de tratament";
    }
  }

  /*
    Fiecare decizie primește:
      verdict: "buna", "riscanta" sau "neutra", judecat după riscul asumat;
      noroc:   ce a ieșit, separat de verdict;
      impact:  cât a putut să conteze (risc × gravitate), pentru ordonare.
  */
  function deciziileUnuiPacient(stare, p) {
    const r = stare.reguli;
    const lista = [];
    const g = p.caz.gravitate;
    const nume = p.nume;
    const adauga = (verdict, impact, titlu, text, noroc) =>
      lista.push({ pacient: p.id, nume: nume, verdict: verdict, impact: impact * g, titlu: titlu, text: text, noroc: noroc || null });
    const sAAgravat = p.agravari.length > 0;

    // 1. A așteptat deși se putea opera
    const riscEvitabil = 1 - p.asteptare.faraRiscEvitabil;
    const aCerutOperatie = p.agravari.some((x) => x.din < 2 && cereOperatie(r, p, x.din + 1));
    if (riscEvitabil >= r.pragRiscNotabil) {
      const mare = riscEvitabil >= r.pragRiscMare;
      adauga(mare ? "riscanta" : "neutra", riscEvitabil,
        "A așteptat " + p.asteptare.minuteEvitabile + " min " + ({
          conservator: aCerutOperatie ? "fără tratamentul potrivit, deși era posibil" : "în UPU, deși era un loc liber",
          pleurostoma: aCerutOperatie ? "fără tratamentul potrivit, deși era posibil" : "în UPU după dren, deși era un loc liber",
          consult: "fără consult, deși se putea cere oricând",
          externare: sAAgravat ? "fără o decizie, deși era posibilă" : "în UPU, deși putea pleca acasă"
        }[p.caz.tratament] || "deși putea intra în sală"),
        "Riscul de agravare asumat în acest timp: " + procent(riscEvitabil) + ".",
        sAAgravat ? "S-a agravat pe parcursul gărzii."
          : (mare ? "Nu s-a agravat: ai avut noroc." : "Nu s-a agravat."));
    }

    // A așteptat creatinina, deși suspiciunea potrivită permitea CT-ul imediat
    const riscCreatinina = 1 - p.asteptare.faraRiscCreatinina;
    if (riscCreatinina >= r.pragRiscNotabil) {
      const suspiciune = toateDiagnosticele(r).find((x) => x.id === p.caz.prezumtiv.corect);
      adauga("neutra", riscCreatinina, "A așteptat " + p.asteptare.minuteCreatinina + " min creatinina pentru CT",
        "Cu suspiciunea de " + initialaMica(suspiciune.nume) + ", CT-ul se putea face imediat. Risc de agravare: " + procent(riscCreatinina) + ".",
        sAAgravat ? "S-a agravat pe parcursul gărzii." : "Nu s-a agravat.");
    }

    // Cozile la aparate
    const riscCoada = 1 - p.asteptare.faraRiscCoada;
    if (riscCoada >= r.pragRiscNotabil) {
      adauga("neutra", riscCoada, "A așteptat " + p.asteptare.minuteCoada + " min la coadă la ecograf, CT sau radiologie",
        "Risc de agravare: " + procent(riscCoada) + ". Un pacient mai puțin grav putea fi scos de la coadă.",
        sAAgravat ? "S-a agravat pe parcursul gărzii." : "Nu s-a agravat.");
    }

    // 2. A așteptat după alt pacient
    Object.keys(p.asteptare.blocat).forEach((id) => {
      const b = p.asteptare.blocat[id];
      const risc = 1 - b.faraRisc;
      const alt = gaseste(stare, id);
      if (!alt || risc < r.pragRiscNotabil) return;
      if (!alt.operatie) return;
      const prioritate = alt.operatie.start >= p.sosire && alt.caz.gravitate < g;
      let explicatie = "Echipa era la un caz cel puțin la fel de grav.";
      if (prioritate) explicatie = "Echipa a intrat la un caz mai puțin grav, deși " + nume + " era deja în UPU.";
      else if (alt.operatie.start < p.sosire) explicatie = "Operația începuse înainte să sosească " + nume + ".";
      adauga(prioritate ? "riscanta" : "neutra", risc,
        "A așteptat " + b.minute + " min după " + alt.nume,
        explicatie + " Risc de agravare: " + procent(risc) + ".",
        sAAgravat ? "S-a agravat pe parcursul gărzii." : "Nu s-a agravat.");
    });

    // Pleurostoma: riscul acumulat până la ea, indiferent ce s-a făcut între timp
    if (p.caz.pleurostomie) {
      const risc = 1 - p.asteptare.faraRiscDren;
      if (p.dren !== null) {
        adauga(risc >= r.pragRiscMare ? "riscanta" : "buna", Math.max(risc, 0.05),
          "Pleurostomă la " + (p.dren - p.sosire) + " min de la sosire",
          (risc > 0 ? "Riscul de agravare acumulat până atunci: " + procent(risc) + "." : "Făcută înainte să existe risc de agravare.") +
          (p.riscDren ? " Riscul de complicații al pleurostomei: " + procent(p.riscDren.complicatii) + "." : ""),
          p.decesDren ? "Boala a fost mai rapidă decât drenul: pacientul a decedat în timpul pleurostomei. Punctajul nu scade pentru asta."
            : (p.complicatiiDren ? "Au apărut complicații. " : "") + (sAAgravat ? "S-a agravat pe parcursul gărzii." : "Nu s-a agravat."));
      } else if (!p.operatie) {
        adauga("riscanta", Math.max(risc, 0.4), "Fără pleurostomă, deși era primul gest necesar",
          "Se putea face oricând în UPU, fără sală și fără echipă. Risc de agravare: " + procent(risc) + ".",
          p.final.fel === "decedat" ? "Pacientul a decedat." : sAAgravat ? "S-a agravat pe parcursul gărzii." : "Nu s-a agravat.");
      }
    } else if (p.dren !== null) {
      adauga("riscanta", r.scor.pleurostomaInutila, "Pleurostomă fără indicație", "Nu era aer sau sânge de evacuat. Scade punctajul cazului.");
    }

    // Sondele: doar unde erau de folos. Nu schimbă punctajul; cea montată la timp scade riscul la cazurile cu „factor”.
    Object.keys(p.caz.sonde || {}).filter((fel) => p.caz.sonde[fel].indicata).forEach((fel) => {
      const numele = r.sonde[fel].nume, x = p.sonde[fel];
      if (x) adauga("buna", 0.05, numele + " la " + (x.minut - p.sosire) + " min de la sosire", x.rezultat + " " + p.caz.sonde[fel].deCe);
      else if (p.final.fel !== "decedat") adauga("neutra", 0.05, "Fără " + initialaMica(numele), p.caz.sonde[fel].deCe + " Se montează în UPU, în " + r.sonde[fel].durata + " min. Nu scade puncte.");
    });

    // Consulturile
    const altaSpecialitate = p.caz.tratament === "consult";
    const specialitati = altaSpecialitate ? p.caz.consult.map((x) => initialaMica(r.consulturi[x])).join(" sau ") : "";
    // O specialitate rechemată cu rezultatul apare o singură dată, cu ultimul consult.
    p.consulturi.filter((x, i) => !p.consulturi.slice(i + 1).some((y) => y.specialitate === x.specialitate)).forEach((x) => {
      const de = initialaMica(r.consulturi[x.specialitate]);
      if (x.preluat) {
        adauga("buna", 0.1, "Caz al altei specialități recunoscut: consult de " + de + " la " + (x.cerut - p.sosire) + " min de la sosire",
          "Era: " + initialaMica(numeleBolii(p)) + ". Pacientul a fost preluat de specialitatea potrivită." + (p.final.stadiu === 2 && p.caz.preluatCritic ? " " + p.caz.preluatCritic : ""),
          sAAgravat ? "S-a agravat până la preluare." : "Nu s-a agravat.");
      } else if (x.util) {
        adauga("buna", 0.05, "Consult justificat de " + de, "Nu scade puncte, dar nu ține loc de imagistică.");
      } else {
        adauga(!altaSpecialitate && x.risc >= r.pragRiscNotabil ? "riscanta" : "neutra", Math.max(x.risc, 0.02), "Consult de " + de + " fără rezultat",
          (altaSpecialitate ? "Cazul ținea de altă specialitate: trebuia consult de " + specialitati + "." : "Era: " + initialaMica(numeleBolii(p)) + ", un caz al chirurgiei.") +
          " Risc de agravare în acest timp: " + procent(x.risc) + ".");
      }
    });

    if (p.decesConsult) {
      adauga("buna", 0.1, "Caz al altei specialități recunoscut: consult de " + initialaMica(r.consulturi[p.decesConsult.specialitate]) + " la " + (p.decesConsult.cerut - p.sosire) + " min de la sosire",
        "Era: " + initialaMica(numeleBolii(p)) + ". Specialitatea potrivită era pe drum.",
        "Boala a fost mai rapidă decât consultul: pacientul a decedat înainte să fie preluat. Punctajul nu scade pentru asta.");
    }

    // ECG-ul, doar la cazurile la care traseul arată boala. Nu schimbă punctajul.
    if ((p.caz.investigatie.ecg || []).some((x) => x.concludent)) {
      const primul = p.ecg.find((x) => x.sosit && x.concludent);
      const dupa = p.ecg.length ? p.ecg[0].cerut - p.sosire : 0;   // contează când s-a cerut primul
      if (p.ecg.some((x) => x.sosit) && dupa > r.ecg.termen) {
        adauga("neutra", 0.05, "ECG întârziat, la " + dupa + " min de la sosire", (primul ? primul.text + " " : "") + "La o durere în capul pieptului, primul ECG se face în cel mult " + r.ecg.termen + " minute. Nu scade puncte.");
      } else if (primul) adauga("buna", 0.05, "ECG care arată boala, la " + (primul.cerut - p.sosire) + " min de la sosire", primul.text);
      else if (!p.ecg.some((x) => x.sosit)) adauga("neutra", 0.05, "Fără ECG", "Se face la pat, în " + r.ecg.durata + " min, și putea arăta boala. Nu scade puncte.");
      else adauga("neutra", 0.05, "ECG fără modificări clare", "Repetat, putea arăta boala.");
    }

    const externat = externatGresit(p);
    if (penalizareConsulturi(r, p) > 0 && (!decedatNetratat(p) || p.decesDren || p.decesConsult) && !externat) {
      adauga("neutra", penalizareConsulturi(r, p), consulturiInutile(p) + " consulturi care nu erau necesare",
        "Unul singur, ca să excluzi altă patologie, nu costă puncte. Celelalte scad punctajul cazului.");
    }

    // CT fără contrast, la un caz care cerea contrast
    if (penalizareNativ(r, p) > 0 && !externat) {
      const scade = (!decedatNetratat(p) || p.decesDren || p.decesConsult);
      adauga(contrastDupaNativ(p) ? "neutra" : "riscanta", penalizareNativ(r, p), "CT fără contrast, deși era nevoie de contrast",
        p.caz.contrastNecesar + (contrastDupaNativ(p) ? " CT-ul cu contrast a venit abia după el." : "") +
        (scade ? " Punctajul cazului scade cu " + procent(penalizareNativ(r, p)) + (contrastDupaNativ(p) ? ", jumătate din cât ar fi scăzut fără el." : ".") : ""));
    }

    // Ordinele la care s-a renunțat după minutele gratuite
    const anulate = anulariCuCost(p);
    if (anulate.length && (!decedatNetratat(p) || p.decesDren || p.decesConsult) && !externat) {
      adauga("neutra", penalizareAnulari(r, p), "A renunțat la " + (anulate.length === 1 ? anulate[0].nume + ", după " + anulate[0].minute + " min" : numarat(anulate.length, "ordin", "ordine") + " în curs"),
        (anulate.length === 1 ? "" : cuMare(anulate.map((x) => x.nume + ", după " + x.minute + " min").join("; ")) + ". ") +
        "Timpul trecut a rămas pierdut, iar punctajul cazului scade cu " + procent(penalizareAnulari(r, p)) + ".");
    }

    // Diagnosticul prezumtiv
    const nivel = p.final.fel === "preluat" || externat ? "corect" : nivelDiagnostic(p);
    const cereaOperatie = cereOperatie(r, p, stadiulDeciziei(p));
    const era = "Era: " + initialaMica(numeleBolii(p)) + ". ";
    if (nivel === "lipsa") {
      if (p.final.fel !== "decedat") {
        adauga("neutra", r.scor.diagnosticGresit, "Fără diagnostic prezumtiv", era + "Un diagnostic generic era suficient pentru început.");
      }
    } else if (nivel === "gresit") {
      const spus = "„" + initialaMica(diagnosticul(stare, p).nume) + "”";
      if (cereaOperatie && !p.operatie && valoare(r, p, p.final.fel, p.final.stadiu) < r.pragInternareAcceptabila) {
        adauga("riscanta", 0.3, "Diagnostic prezumtiv greșit: " + spus, era + "Trebuia operat, iar indicația nu a mai fost pusă." +
          (sAAgravat ? " Agravarea era momentul să reiei analizele sau să îl duci în sală." : ""));
      } else {
        adauga("neutra", r.scor.diagnosticGresit, "Diagnostic prezumtiv greșit: " + spus,
          era + (cereaOperatie && p.operatie ? "Indicația de operație a fost totuși corectă, deci se scade puțin." : "Diagnosticul se putea schimba pe parcurs."));
      }
    } else if (nivel === "incomplet" && penalizareDiagnostic(r, p) > 0) {
      adauga("neutra", r.scor.diagnosticIncomplet, "Diagnostic prezumtiv incomplet: „" + initialaMica(diagnosticul(stare, p).nume) + "”",
        era + "Pacientul era stabil, deci era timp să îl precizezi.");
    }

    // 3. Operația
    if (p.operatie) {
      const o = p.operatie;
      const op = o.op;
      const rezultat = o.deces ? "Pacientul a decedat."
        : p.complicatii ? "Au apărut complicații." : "Fără complicații.";
      const riscuri = "Risc de complicații " + procent(o.risc.complicatii) + " (minimul cazului: " + procent(op.riscComplicatii) +
        "), risc de deces " + procent(o.risc.deces) + ".";
      const valoareOperat = valoare(r, p, "operat", o.stadiu);
      if (o.op.pleurostoma) {
        adauga("riscanta", 1 - valoareOperat, "Pleurostomă făcută în sală, deși se putea face în UPU",
          "Rezolvă cazul, dar ocupă sala și echipa completă. Risc de complicații " + procent(o.risc.complicatii) + ", risc de deces " + procent(o.risc.deces) + ".", rezultat);
      } else if (valoareOperat < r.pragInternareAcceptabila) {
        adauga("riscanta", 1 - valoareOperat + o.risc.deces, "Operație fără indicație",
          (altaSpecialitate ? "Cazul ținea de altă specialitate: trebuia consult de " + specialitati + "." : "Cazul nu avea nevoie de operație în acest stadiu.") + " Risc de complicații " + procent(o.risc.complicatii) + ", risc de deces " + procent(o.risc.deces) + ".", rezultat);
      } else if (o.risc.factori.length) {
        const pierdere = 1 - r.scor.operatCuComplicatii;
        const impact = Math.max(0, o.risc.complicatii - op.riscComplicatii) * pierdere + Math.max(0, o.risc.deces - op.riscDeces);
        // Stadiul avansat și un rezultat neconcludent nu sunt greșeli; întârzierea e judecată la punctele 1 și 2.
        const inevitabil = !o.risc.evitabile.length;
        const curat = !o.deces && !p.complicatii;
        const direct = inevitabil && o.stadiu > 0 && o.faraBilant && nivel !== "gresit";
        if (direct) {
          adauga("buna", Math.max(impact, 0.1), "Pacient instabil dus în sală fără să aștepte bilanțul complet", riscuri, rezultat);
        } else {
          adauga(inevitabil ? "neutra" : "riscanta", impact, "Operație cu risc crescut: " + o.risc.factori.join(", "), riscuri,
            rezultat + (curat && !inevitabil ? " Ai avut noroc." : ""));
        }
      } else {
        const ghinion = o.deces || p.complicatii;
        adauga("buna", 0.05, "Operație la " + (o.start - p.sosire) + " min de la sosire, în stadiu stabil, cu " + (o.faraBilant ? "diagnostic clinic evident" : o.formaNestiuta ? "boala văzută la imagini, dar fără un CT care să arate cât e de gravă" : "rezultate concludente"), riscuri,
          rezultat + (ghinion ? " Decizia a fost bună; rezultatul a ținut de hazard." : ""));
      }
    }

    if (externat) {
      adauga("riscanta", 1 - r.scor.externat, "Externat fără tratament", era +
        (altaSpecialitate ? "Nu ținea de chirurgia generală, dar trebuia consult de " + specialitati + " înainte să plece."
          : cereaOperatie ? "Trebuia operat." : p.caz.tratament === "pleurostoma" ? "Trebuia pleurostomă și internare." : "Trebuia internat."));
    }

    if (p.final.fel === "externat" && !externat) {
      const neclar = p.externareNeclara, pierdut = neclar ? r.scor.externatNeclar[neclar] : 0;
      const dupa = (p.final.minut - p.sosire) + " min de la sosire";
      if (externatAcceptat(p)) {
        adauga("neutra", 1 - p.caz.scor.externatDupaCT, "Externat după CT, la " + dupa, era + "Ghidurile acceptă tratamentul acasă la pacientul fără alte boli, cu reevaluare în câteva zile. În gardă, internarea era mai sigură, pentru că o agravare s-ar fi văzut la timp.");
      } else if (neclar === "faraInvestigatii") {
        adauga("riscanta", pierdut, "Externat fără " + (p.caz.lamuritDe ? initialaMica(p.caz.lamuritDe) : "ecografie sau CT") + ", la " + dupa, era + "Putea pleca acasă, dar " + (p.caz.lamuritDe ? "nimic nu confirma încă boala, deci nu se putea exclude una gravă." : "fără imagistică nu se putea exclude o boală gravă."), "Ai avut noroc: nu ascundea nimic grav.");
      } else if (neclar) {
        adauga("neutra", pierdut, "Externat după un rezultat neconcludent, la " + dupa, era + (p.caz.lamuritDe ? "Putea pleca acasă, dar imaginile nu confirmă boala. Pentru asta este nevoie de " + initialaMica(p.caz.lamuritDe) + "." : "Putea pleca acasă, dar cazul nu era încă lămurit."), "Nu ascundea nimic grav.");
      } else {
        adauga("buna", 0.1, "Externare corectă, la " + dupa, era + "Nu avea nevoie de internare, iar locul a rămas liber.");
        const panou = (p.caz.indiciu || {}).inainteDeExternare;
        if (panou && !p.analize.some((a) => a.panou === panou && a.sosite)) {
          adauga("neutra", 0.05, "Externat înainte să vină analizele", "Probele hepatice și lipaza arată dacă o piatră a blocat căile biliare sau a inflamat pancreasul. Nu scade puncte.");
        }
      }
    }

    // 4. Netratat până la sfârșit. Garda scurtă și tutorialul nu se termină dimineața.
    const sfarsit = ora(stare, r.durataGarda), panaCand = sfarsit === ora(stare, 0) ? "până dimineața" : "până la " + sfarsit;
    if (poatePleca(p, p.final.stadiu) && ["internatNeoperat", "ramasInUPU"].includes(p.final.fel)) {
      const inUPU = p.final.fel === "ramasInUPU";
      adauga("neutra", 1 - valoare(r, p, p.final.fel, 0), inUPU ? "Rămas în UPU până la " + sfarsit + ", deși putea pleca acasă" : "Internare care nu era necesară",
        era + (inUPU ? "Trebuia externat." : "Putea pleca acasă; a ocupat un loc " + (p.loc === "ati" ? "la ATI." : "pe secție.")));
    } else if (p.final.fel === "internatNeoperat" || p.final.fel === "ramasInUPU") {
      const inUPU = p.final.fel === "ramasInUPU";
      const faraLocuri = resurse(stare).paturiLibere + resurse(stare).atiLibere < 1;
      const v = valoare(r, p, p.final.fel, p.final.stadiu);
      if (altaSpecialitate) {
        adauga("riscanta", 1 - v, "Fără consult potrivit " + panaCand, "Trebuia consult de " + specialitati + ". Internarea pe chirurgie nu tratează boala.");
      } else if (!inUPU && p.final.stadiu > 0 && p.caz.consultAgravat) {
        const lista = p.caz.consultAgravat.map((x) => initialaMica(r.consulturi[x]));
        adauga("neutra", valoare(r, p, "preluat", p.final.stadiu) - v, "Internare pe chirurgie, deși după agravare cazul ținea de altă specialitate",
          era + "Internarea a permis supravegherea, dar trebuia cerut un consult de " + lista.slice(0, -1).join(", ") + " sau " + lista[lista.length - 1] + ", ca pacientul să fie preluat.", "S-a agravat pe parcursul gărzii.");
      } else if (!inUPU && cereInternare(r, p, p.final.stadiu)) {
        const laATI = valoare(r, Object.assign({}, p, { loc: "ati" }), p.final.fel, p.final.stadiu);
        if (faraCT(p, p.final.stadiu)) {
          adauga("neutra", 1 - v, "Supraveghere fără CT", p.caz.faraCT || "Tratamentul era potrivit, dar numai CT-ul arată cât de gravă este leziunea, dacă sângerează activ și dacă mai este rănit și alt organ.", "Nu s-a agravat.");
        } else if (laATI > v) adauga("neutra", laATI - v, "Tratament conservator pe secție" + (sAAgravat ? ", după agravare" : ", deși locul era la ATI"), "Tratamentul era potrivit, dar locul era la ATI, unde era loc.",
          sAAgravat ? "S-a agravat pe parcursul gărzii." : "Nu s-a agravat.");
        else adauga("buna", 0.05, "Tratament conservator, fără operație", "Era tratamentul potrivit la internare.",
          sAAgravat ? "S-a agravat pe parcursul gărzii." : "Nu s-a agravat.");
      } else if (!inUPU && p.caz.tratament === "pleurostoma" && p.dren !== null && !cereOperatie(r, p, p.final.stadiu)) {
        adauga("buna", 0.05, "Pleurostomă și internare, fără operație", "Era tratamentul potrivit.");
      } else if (!inUPU && p.final.stadiu === 0 && "internatDupaCTNeclar" in (p.caz.scor || {}) && supraveghereDupaCT(p)) {
        adauga("buna", 0.05, "Supraveghere după un CT care nu a arătat forma bolii", era + "Forma nu s-a văzut la CT, deci supravegherea a fost potrivită pentru ce se știa atunci.", "A rămas stabil " + panaCand + ".");
      } else if (!inUPU && v >= r.pragInternareAcceptabila) {
        adauga("neutra", 1 - v, "Internare " + panaCand + ", fără operație", "Alegere acceptabilă: cazul putea aștepta sub tratament.");
      } else {
        adauga("riscanta", 1 - v, "Predare turei " + (panaCand === "până dimineața" ? "de dimineață" : "următoare") + " fără tratament definitiv",
          inUPU ? "A rămas în UPU până la " + sfarsit + "." + (faraLocuri ? " La final nu mai era niciun loc liber." : "")
            : p.loc === "pat" && valoare(r, Object.assign({}, p, { loc: "ati" }), p.final.fel, p.final.stadiu) >= r.pragInternareAcceptabila
              ? "Supravegherea era acceptabilă la ATI, nu pe secție." : "Internarea nu a rezolvat cauza.");
      }
    }
    return lista;
  }

  // „1 deces”, „19 decese”, „20 de decese”
  const numarat = (n, unu, multe) => n + " " + (n === 1 ? unu : (n % 100 === 0 && n || n % 100 > 19 ? "de " : "") + multe);

  // Unde a ajuns fiecare pacient: fiecare este numărat o singură dată, deci părțile dau totalul.
  function bilantul(pacienti) {
    const cati = (...fel) => pacienti.filter((p) => fel.includes(p.fel)).length;
    const parti = [
      [cati("operat", "operatCuComplicatii"), "operat", "operați"],
      [cati("internatNeoperat"), "internat fără operație", "internați fără operație"],
      [cati("preluat"), "preluat de alte specialități", "preluați de alte specialități"],
      [cati("externat"), "externat", "externați"],
      [cati("ramasInUPU"), "rămas în UPU", "rămași în UPU"]
    ].filter((x) => x[0]).map(([n, unu, multi]) => n + " " + (n === 1 ? unu : multi));
    return numarat(pacienti.length, "pacient", "pacienți") + ": " + parti.concat(numarat(cati("decedat"), "deces", "decese")).join(", ") + ".";
  }

  // Cum arăta pacientul când a venit: fără asta, lecția despre o prezentare înșelătoare nu se poate verifica.
  function laSosire(stare, p) {
    const t = tablou(stare, Object.assign({}, p, { stadiu: 0, dren: null }));
    return { motiv: p.motiv + (p.triaj ? " " + p.triaj : ""), examen: t.examen,
      semne: "TA " + t.semne.TA + ", AV " + t.semne.AV + ", temperatură " + String(t.semne.temp).replace(".", ",") + " °C, SpO2 " + t.semne.SpO2 + "%" };
  }

  /*
    Debriefingul pe diagnostic, formă și conduită. Doar spune ce s-a întâmplat; punctele se socotesc în altă parte și nu depind de el.
    fel: "buna", "neutra" sau "riscanta", ca la decizii.
  */
  function judecata(stare, p) {
    const r = stare.reguli, lista = [], preluat = p.final.fel === "preluat";
    const adauga = (ce, fel, text) => lista.push({ ce, fel, text });

    const nivel = nivelDiagnostic(p);
    if (nivel === "corect") adauga("Diagnostic", "buna", "corect");
    else if (nivel === "incomplet") adauga("Diagnostic", "neutra", "incomplet, dar potrivit cu boala");
    else if (preluat) adauga("Diagnostic", "neutra", (nivel === "gresit" ? "greșit" : "nestabilit") + ", dar specialitatea chemată era cea potrivită");
    else adauga("Diagnostic", "riscanta", nivel === "gresit" ? "greșit" : "nestabilit");

    if (p.caz.forma) {
      if (ctArataForma(p)) adauga("Forma bolii", "buna", "s-a văzut la CT");
      else if (p.rezultate.some((x) => x.arataForma)) adauga("Forma bolii", "buna", "s-a văzut la ecografie");
      else if (p.caz.formaDinSemne) adauga("Forma bolii", "buna", "se putea recunoaște " + p.caz.formaDinSemne);
      else if (p.operatie) adauga("Forma bolii", "neutra", "s-a aflat abia la operație");
      else if (p.caz.formaDinAnalize && p.analize.some((a) => a.sosite)) adauga("Forma bolii", "buna", "se putea recunoaște din semne și din analize");
      else adauga("Forma bolii", "neutra", "nu s-a aflat în timpul gărzii");
    }

    adauga("Conduită", ...conduita(r, p));
    return lista;
  }

  // Ce s-a hotărât, față de cea mai bună hotărâre din stadiul acela. Întârzierea și norocul apar la decizii.
  function conduita(r, p) {
    const fel = p.final.fel, stadiu = Math.min(stadiulDeciziei(p), 2), tarziu = stadiu > 0 ? ", dar abia după agravare" : "";
    if (fel === "externat") {
      if (externatGresit(p)) return ["riscanta", "nepotrivită: nu putea pleca acasă"];
      if (externatAcceptat(p)) return ["neutra", "acceptabilă, dar nu cea mai sigură"];
      return p.externareNeclara ? ["neutra", "potrivită, dar înainte ca boala să fie lămurită"] : ["buna", "potrivită"];
    }
    if (fel === "decedat" && (p.decesDren || p.decesConsult)) return ["buna", "potrivită" + tarziu + "; boala a fost mai rapidă"];
    if (decedatNetratat(p)) return ["riscanta", "fără tratament până la deces"];
    if (fel === "ramasInUPU") return ["riscanta", "fără o hotărâre până la sfârșit"];
    if (fel === "preluat") return [tarziu ? "neutra" : "buna", "potrivită" + tarziu];
    if (p.operatie) {
      if (!cereOperatie(r, p, stadiu)) return ["riscanta", "nepotrivită: nu avea nevoie de operație"];
      const pastrat = valoareOperatie(r, p) / valoare(r, p, "operat", stadiu);
      return pastrat >= 0.9 && !tarziu ? ["buna", "potrivită"] : ["neutra", "potrivită" + (tarziu || ", dar cu un risc mai mare decât era nevoie")];
    }
    if (poatePleca(p, stadiu)) return ["neutra", "prudentă, dar internarea nu era necesară"];
    const cu = (loc) => valoare(r, Object.assign({}, p, { loc }), "internatNeoperat", stadiu);
    const altele = [valoare(r, p, "operat", stadiu), cu("ati"), cu("pat")];
    if (p.caz.tratament === "consult" || (stadiu > 0 && p.caz.consultAgravat)) altele.push(valoare(r, p, "preluat", stadiu));
    const v = valoare(r, p, fel, stadiu), parte = v / Math.max(...altele);
    if (v < 0.9 && faraCT(p, stadiu)) return ["neutra", "potrivită, dar fără CT-ul care arată gravitatea"];
    if (parte >= 0.9) return [tarziu ? "neutra" : "buna", "potrivită" + tarziu];
    return parte >= r.pragInternareAcceptabila ? ["neutra", "acceptabilă, dar nu cea mai bună"] : ["riscanta", "nepotrivită"];
  }

  function debriefing(stare) {
    const decizii = [];
    const pacienti = stare.pacienti.filter((p) => p.final).map((p) => {
      deciziileUnuiPacient(stare, p).forEach((d) => decizii.push(d));
      return {
        id: p.id,
        forma: p.caz.forma || null,              // pentru bibliografie; se află abia acum
        prezentare: p.caz.prezentare || null,
        nume: p.nume,
        varsta: p.varsta,
        rezultate: p.rezultate,
        ecg: p.ecg.filter((x) => x.sosit),
        // Toate recoltările, pe panouri: la final se vede cum s-au schimbat valorile.
        analize: stare.reguli.panouri.map((panou) => ({ panou: panou.nume, recoltari: p.analize.filter((a) => a.sosite && a.panou === panou.nume)
          .map((a) => ({ ora: ora(stare, a.gata), valori: a.valori })) })).filter((x) => x.recoltari.length),
        prezumtive: p.prezumtive.map((x) => ({ ora: ora(stare, x.minut), nume: toateDiagnosticele(stare.reguli).find((y) => y.id === x.id).nume })),
        nivelDiagnostic: nivelDiagnostic(p),
        judecata: judecata(stare, p),
        // Boala cu care se putea confunda la sosire și ce le desparte; se află abia acum.
        pereche: p.caz.pereche ? { nume: toateDiagnosticele(stare.reguli).find((x) => x.id === p.caz.pereche.cu).nume, despart: p.caz.pereche.despart } : null,
        consulturi: p.consulturi.map((x) => ({ ora: ora(stare, x.minut), nume: stare.reguli.consulturi[x.specialitate], preluat: x.preluat })),
        diagnostic: numeleBolii(p),
        gravitate: p.caz.gravitate,
        sosire: ora(stare, p.sosire),
        laSosire: laSosire(stare, p),
        rezultat: textFinal(stare, p),
        fel: p.final.fel,
        puncte: valoareFinal(stare.reguli, p),
        risc: p.operatie ? {
          deces: procent(p.operatie.risc.deces), decesMinim: procent(p.caz.operatie.riscDeces),
          complicatii: procent(p.operatie.risc.complicatii), complicatiiMinim: procent(p.caz.operatie.riscComplicatii)
        } : null,
        agravari: p.agravari.map((a) => ({ ora: ora(stare, a.minut), stadiu: STADII[a.din + 1], sansa: a.sansa, risc: procent(a.sansa) })),
        lectie: (p.caz.nota ? "Prezentare mai puțin tipică. " + p.caz.nota + " " : "") + p.caz.lectie
      };
    });
    decizii.sort((a, b) => b.impact - a.impact);
    return { seed: stare.seed, nivel: nivelul(stare.reguli, stare.nivel).nume, indicii: stare.indicii, scor: scor(stare), scorRezultate: scor(stare, true), ora: ora(stare, stare.minut), bilant: bilantul(pacienti), decizii: decizii, pacienti: pacienti };
  }

  // ---------------------------------------------------------------- Salvarea și raportul de partidă

  // O amprentă a jurnalului: dacă după reluare diferă, regulile sau cazurile s-au schimbat între timp.
  const control = (stare) => Math.floor(zar("control", JSON.stringify(stare.jurnal)
    .replace(/: echilibrare (până la|încheiată)/g, ": stabilizare $1")) * 4294967296);

  // Partida se reface din seed și din ordine, deci ajunge să fie păstrate ele.
  function salveaza(stare) {
    return { seed: stare.seed, nivel: stare.nivel, minut: stare.minut, ordine: stare.istoric, control: control(stare) };
  }

  // Dă starea de la salvare sau null, dacă partida nu mai poate fi refăcută la fel.
  function reia(salvare, cazuri, reguli) {
    if (!salvare || !Array.isArray(salvare.ordine)) return null;
    const stare = creeaza(salvare.seed, cazuri, reguli, salvare.nivel);
    let k = 0;
    for (;;) {
      for (; k < salvare.ordine.length && salvare.ordine[k].minut === stare.minut; k++) {
        const ordin = Object.assign({}, salvare.ordine[k]);
        delete ordin.minut;
        if (!gaseste(stare, ordin.pacient) || !executa(stare, ordin).ok) return null;
      }
      if (stare.minut >= salvare.minut || stare.incheiata) break;
      avanseaza(stare);
    }
    return k === salvare.ordine.length && stare.minut === salvare.minut && control(stare) === salvare.control ? stare : null;
  }

  // Un pacient critic din UPU de care nu se ocupă nimeni acum: cât vin analizele, cât e la coadă sau sub supraveghere, tot așteaptă o decizie.
  const criticLiber = (p) => p.stadiu === 2 && p.loc === "upu" && !p.final && !p.operat && (!p.activitate || laCoada(p));
  const cereDecizie = (p) => p.atentie || criticLiber(p);

  // Pacienții sosiți, după ce se întâmplă cu ei acum: pentru bilanț, pentru pagina de început și pentru ecranul de reluare. Criticii sunt primii.
  function grupele(stare) {
    const sositi = stare.pacienti.filter((p) => p.loc !== "nesosit").sort((a, b) => b.stadiu - a.stadiu || a.sosire - b.sosire), restul = sositi.filter((p) => !p.final);
    const asteapta = restul.filter(cereDecizie), lucru = restul.filter((p) => !cereDecizie(p) && (p.activitate || p.paralel));
    return { asteapta: asteapta, lucru: lucru, supraveghere: restul.filter((p) => !asteapta.includes(p) && !lucru.includes(p)), gata: sositi.filter((p) => p.final) };
  }

  // Bilanțul de la schimbul de tură; null în restul timpului. La sfârșitul gărzii este debriefingul, deci garda scurtă nu îl are.
  // Scorul ține doar de cazurile încheiate, iar despre celelalte nu spune nimic în plus față de listă.
  function tura(stare) {
    const la = stare.reguli.schimbDeTura;
    if (!la || !stare.minut || stare.minut % la || stare.minut >= stare.reguli.durataGarda) return null;
    const { asteapta, lucru, supraveghere, gata } = grupele(stare);
    return {
      numar: stare.minut / la, ora: ora(stare, stare.minut), ramase: stare.reguli.durataGarda - stare.minut,
      incheiate: gata.length, decese: gata.filter((p) => p.loc === "decedat").length, scor: gata.length ? scor({ reguli: stare.reguli, pacienti: gata }) : null,
      asteapta: asteapta.length, critici: asteapta.filter((p) => p.stadiu === 2).length, lucru: lucru.length, supraveghere: supraveghere.length
    };
  }

  // Nimeni de tratat: nimeni în UPU, nicio investigație sau operație în curs, nimeni care așteaptă o decizie.
  const nimeniDeTratat = (stare) => stare.pacienti.every((p) => p.loc === "nesosit" || p.final || (p.loc !== "upu" && !p.atentie && !p.activitate && !p.paralel));

  // Textul care se descarcă la final: ce s-a întâmplat cu fiecare pacient și deciziile care au contat.
  function raport(stare) {
    const d = debriefing(stare);
    const puncte = (x) => String(Math.round(x * 100) / 100).replace(".", ",");
    const nivel = { corect: "corect", incomplet: "incomplet", gresit: "greșit" };
    return [
      "GARDA: raport de partidă",
      (eScurta(stare.reguli, d.seed) ? "Gardă scurtă, nivel " : "Nivel ") + d.nivel.toLowerCase() + ", codul " + d.seed + ". Scor " + d.scor + " din 100; după rezultatele reale, " + d.scorRezultate + "." + (d.indicii ? " Indicii cerute: " + d.indicii + "." : ""),
      d.bilant,
      "Cazuri fictive. Jocul nu este un ghid clinic.",
      "",
      "PACIENȚII"
    ].concat(...d.pacienti.map((p) => [
      "",
      p.nume + ", " + p.varsta + " ani. " + p.diagnostic + ". Puncte: " + puncte(p.puncte * p.gravitate) + " din " + p.gravitate + ".",
      "Diagnostic prezumtiv: " + (p.prezumtive.length ? p.prezumtive[p.prezumtive.length - 1].nume + " (" + nivel[p.nivelDiagnostic] + ")" : "nestabilit") + ". Rezultat: " + p.rezultat + ".",
      p.judecata.map((x) => x.ce + ": " + x.text).join(". ") + ".",
      "La sosire: " + p.laSosire.motiv + " Examen clinic: " + p.laSosire.examen + " " + p.laSosire.semne + "."
    ].concat(p.pereche ? ["Se putea confunda cu: " + initialaMica(p.pereche.nume) + ". " + p.pereche.despart] : [], stare.jurnal.filter((e) => e.pacient === p.id).map((e) => "  " + ora(stare, e.minut) + "  " + e.text))),
      ["", "DECIZIILE CARE AU CONTAT"],
      ...d.decizii.map((x) => ["", { buna: "[Bună] ", riscanta: "[Riscantă] ", neutra: "[De știut] " }[x.verdict] + x.nume + ": " + x.titlu, "  " + x.text])
    ).join("\n") + "\n";
  }

  return { salveaza, reia, raport, tura, grupele, cereDecizie, nimeniDeTratat, eScurta, STADII, zar, ora, gaseste, tablou, resurse, coada, operatiiInCurs, diagnosticul, formele, prezentarile, pacientul, nivelul, verificaCazuri, creeaza, pasul, indiciuValabil, motivRefuz, anularea, eMonitorizat, numeleBolii, executa, avanseaza, scor, debriefing };
})();

if (typeof module !== "undefined") module.exports = Motor;
