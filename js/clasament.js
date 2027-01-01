/*
  CLASAMENTUL GĂRZII ZILEI, partea din joc: vorbește cu serverul din server/. Nu desenează nimic.
  Cât „adresa” este goală, jocul nu arată clasamentul și nu trimite nimic nicăieri.
*/
const CLASAMENT = {
  adresa: "https://bbzfrjexavgzqvgfqneq.supabase.co/functions/v1/clasament",

  // Ziua din România, ca toți să aibă aceeași gardă a zilei, oriunde ar fi.
  ziua(d) {
    return new Intl.DateTimeFormat("en-CA", { timeZone: "Europe/Bucharest", year: "numeric", month: "2-digit", day: "2-digit" }).format(d || new Date());
  },
  // Un cod aleatoriu, păstrat în browser: leagă numele de acest dispozitiv, fără cont și fără parolă.
  codNou() {
    return Array.from(crypto.getRandomValues(new Uint8Array(16)), (x) => x.toString(16).padStart(2, "0")).join("");
  },
  // Răspunsul serverului, sau { eroare: "retea" } când nu se ajunge la el. Refuzurile au „eroare” și „text”.
  async cere(corp, secunde) {
    const oprire = new AbortController(), ceas = setTimeout(() => oprire.abort(), 1000 * (secunde || 20));
    try {
      const r = await fetch(this.adresa, { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(corp), signal: oprire.signal });
      const x = await r.json();
      return r.ok || (x.eroare && x.eroare !== "server") ? x : { eroare: "retea" };
    } catch (e) {
      return { eroare: "retea" };
    } finally { clearTimeout(ceas); }
  }
};

if (typeof module !== "undefined") module.exports = CLASAMENT;
