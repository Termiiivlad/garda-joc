/*
  PICTOGRAMELE: desenate cu linie, pe un pătrat de 24×24. Culoarea vine din text („currentColor”).
  Stau în cod, ca jocul să meargă fără internet și prin dublu-click.
*/
const PICTOGRAME = {
  inapoi: '<path d="M15 5l-7 7 7 7"/>',
  inainte: '<path d="M9 5l7 7-7 7"/>',
  inchide: '<path d="M6 6l12 12M18 6L6 18"/>',
  pauza: '<path d="M8.5 5.5v13M15.5 5.5v13" stroke-width="3.4"/>',
  sari: '<path d="M5 6l7 6-7 6zM12.5 6l7 6-7 6z" fill="currentColor" stroke-linejoin="round"/>',
  pacienti: '<circle cx="9" cy="8" r="3.4"/><path d="M2.8 19.5c.5-3.8 3-5.8 6.2-5.8s5.7 2 6.2 5.8"/><path d="M15.8 5a3.2 3.2 0 010 6.1M18 14.3c1.8.8 2.9 2.5 3.2 5.2"/>',
  spital: '<path d="M4 20V6.5L12 3l8 3.5V20zM12 8.5v6M9 11.5h6M9.5 20v-2.5h5V20"/>',
  jurnal: '<path d="M6 3.5h12v17H6zM9 8h6M9 12h6M9 16h3.5"/>',
  lupa: '<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5.5 5.5"/>',
  investigatii: '<path d="M9 3.5h6M10 3.5v6L5 18.3c-.6 1.2.1 2.2 1.3 2.2h11.4c1.2 0 1.9-1 1.3-2.2L14 9.5v-6M7.8 14.5h8.4"/>',
  consult: '<path d="M6 3.5v5a4.5 4.5 0 009 0v-5M10.5 13v2.5a4.7 4.7 0 009.4 0V13"/><circle cx="19.9" cy="11" r="1.9"/>',
  diagnostic: '<path d="M4 5h16M4 10h9M4 15h6M14 16.5l2.6 2.6 4.6-5.2"/>',
  decizie: '<path d="M20.5 3.5L9 15l-2.5 5.5L12 18 20.5 9.5z"/><path d="M4 20.5h2"/>',
  eco: '<path d="M8.5 3.5h7l-1 7h-5zM7 14.5c3-2 7-2 10 0M5 18c4.3-3 9.7-3 14 0"/>',
  ct: '<circle cx="12" cy="11" r="7.5"/><circle cx="12" cy="11" r="3.3"/><path d="M3 21h18"/>',
  rx: '<rect x="4.5" y="3.5" width="15" height="17" rx="2"/><path d="M12 7v10M8.5 9.5c2-.8 5-.8 7 0M8 13c2.3-.9 5.7-.9 8 0"/>',
  sange: '<path d="M12 3.5c3.5 4.3 5.5 7.3 5.5 10.2a5.5 5.5 0 01-11 0c0-2.9 2-5.9 5.5-10.2z"/>',
  ecg: '<path d="M2.5 12.5H7l2-6 3.5 12 2.5-8 1.5 2h5"/>',
  pat: '<path d="M3 6v13M3 15.5h18V19M21 15.5v-2c0-1.7-1-2.7-2.7-2.7H10v4.7"/><circle cx="6.5" cy="11.8" r="1.7"/>',
  ati: '<rect x="3.5" y="4" width="17" height="12" rx="2"/><path d="M6.5 10.5H9l1.5-3 2.5 5 1.5-2h3M12 16v4M8.5 20h7"/>',
  perfuzie: '<path d="M8.5 3.5h7v7.5l-2 2.5h-3l-2-2.5zM12 13.5v3.5c0 2 1.5 3.5 4 3.5M8.5 7.5h7"/>',
  dren: '<path d="M5 4c-1 5-1 10 0 16M19 4c1 5 1 10 0 16M19 12h-6c-2 0-3 1-3 3v2"/><circle cx="10" cy="18.5" r="1.2"/>',
  manevre: '<path d="M14.5 3.5l6 6M17.5 6.5l-9 9-4 1 1-4 9-9M10 10l2.5 2.5M4.5 19.5l-1 1"/>',
  sonda: '<path d="M12 3.5v6c0 2.5-3.5 3-3.5 6.5a4 4 0 008 0c0-2-1-3-2.5-3"/><path d="M9 3.5h6"/>',
  sondaUrinara: '<path d="M12 3v6"/><path d="M6.5 9h11v8a3.5 3.5 0 01-3.5 3.5h-4A3.5 3.5 0 016.5 17zM6.5 14h3M6.5 17h2"/>',
  casa: '<path d="M4 11.5L12 4.5l8 7M6.5 10v9.5h11V10M10.5 19.5v-5h3v5"/>',
  carte: '<path d="M12 6c-2.3-1.7-5-2-8-1.5V18c3-.5 5.7-.2 8 1.5 2.3-1.7 5-2 8-1.5V4.5C17 4 14.3 4.3 12 6zM12 6v13.5"/>',
  cod: '<path d="M9.5 4L7 20M17 4l-2.5 16M4.5 9h16M3.5 15h16"/>',
  istoric: '<circle cx="12" cy="12" r="8.5"/><path d="M12 7v5.3l3.5 2"/>',
  trimite: '<path d="M12 15V4M8 7.5L12 3.5l4 4M5 13v7h14v-7"/>',
  indiciu: '<path d="M9 17.5h6M10 20.5h4M8.2 14.5a6 6 0 1 1 7.6 0c-.6.5-.8 1.1-.8 1.7v1.3H9v-1.3c0-.6-.2-1.2-.8-1.7z"/>',
  alerta: '<path d="M12 4L2.8 20h18.4zM12 10.5v4.2M12 17.3v.1"/>',
  luna: '<path d="M19.5 14.5A8 8 0 019.5 4.5a8 8 0 1010 10z"/>',
  porneste: '<path d="M7.5 5v14l11-7z"/>',
  mai: '<path d="M6 9.5l6 6 6-6"/>',
  bifat: '<path d="M4.5 12.5l5 5 10-11" stroke-width="3"/>',
  soare: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4"/>',
  auto: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 010 17z" fill="currentColor"/>',
  ies: '<path d="M14 4H5v16h9M10 12h11M17.5 8l4 4-4 4"/>'
};

const pictograma = (nume, marime) => '<svg class="pic" aria-hidden="true" width="' + (marime || 24) + '" height="' + (marime || 24) + '" viewBox="0 0 24 24">' + PICTOGRAME[nume] + "</svg>";
