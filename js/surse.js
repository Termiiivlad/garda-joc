/*
  Bibliografia din debriefing: de unde vine fiecare lecție. Se poate edita direct.

  lucrari: autorii, titlul, revista, anul și linkul. „liber: true” înseamnă că textul integral se citește fără abonament.
           Datele vin din PubMed. Claude a citit rezumatele și, la ghidurile cu acces liber, pasajele folosite, nu toate lucrările integral.
  cazuri:  ce surse are fiecare lecție și ce găsește cititorul în fiecare („pentru”).
           Cheia este id-ul cazului. La cazurile cu forme: „caz/forma”. Pentru capcane: „caz/prezentare”, care se adaugă la celelalte;
           pentru perechile de boli care arată la fel la sosire: „caz/pereche”.
  Alegerea surselor și frazele „pentru” sunt propuse de Claude și aprobate de autor (31.12.2026). Ce se adaugă de acum primește DE_VALIDAT.
*/
const SURSE = {
  lucrari: {
    "wses-apendicita": { autori: "Di Saverio S și colab.", titlu: "Diagnosis and treatment of acute appendicitis: 2020 update of the WSES Jerusalem guidelines", unde: "World J Emerg Surg", an: 2020, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7386163/", liber: true },
    "wses-apendicita-2025": { autori: "Podda M și colab.", titlu: "Diagnosis and Treatment of Acute Appendicitis: 2025 Edition of the World Society of Emergency Surgery Jerusalem Guidelines", unde: "JAMA Surg", an: 2026, link: "https://pubmed.ncbi.nlm.nih.gov/41604201/" },
    "perfect": { autori: "Jalava K și colab.", titlu: "Role of preoperative in-hospital delay on appendiceal perforation while awaiting appendicectomy (PERFECT): a Nordic, pragmatic, open-label, multicentre, non-inferiority, randomised controlled trial", unde: "Lancet", an: 2023, link: "https://pubmed.ncbi.nlm.nih.gov/37717589/" },
    "durere-pelvina": { autori: "Frasca DJ și colab.", titlu: "Evaluation of Acute Pelvic Pain in Women", unde: "Am Fam Physician", an: 2023, link: "https://pubmed.ncbi.nlm.nih.gov/37590858/" },
    "retrocecal-ct": { autori: "Kim S și colab.", titlu: "Ascending retrocecal appendicitis: clinical and computed tomographic findings", unde: "J Comput Assist Tomogr", an: 2006, link: "https://pubmed.ncbi.nlm.nih.gov/16954926/" },
    "wses-ulcer": { autori: "Tarasconi A și colab.", titlu: "Perforated and bleeding peptic ulcer: WSES guidelines", unde: "World J Emerg Surg", an: 2020, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6947898/", liber: true },
    "intarziere-ulcer": { autori: "Buck DL și colab.", titlu: "Surgical delay is a critical determinant of survival in perforated peptic ulcer", unde: "Br J Surg", an: 2013, link: "https://pubmed.ncbi.nlm.nih.gov/23754645/" },
    "lipaza": { autori: "Hameed AM și colab.", titlu: "Significant elevations of serum lipase not caused by pancreatitis: a systematic review", unde: "HPB (Oxford)", an: 2015, link: "https://pubmed.ncbi.nlm.nih.gov/24888393/" },
    "wses-splina": { autori: "Coccolini F și colab.", titlu: "Splenic trauma: WSES classification and guidelines for adult and pediatric patients", unde: "World J Emerg Surg", an: 2017, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5562999/", liber: true },
    "hematocrit": { autori: "Snyder HS", titlu: "Significance of the initial spun hematocrit in trauma patients", unde: "Am J Emerg Med", an: 1998, link: "https://pubmed.ncbi.nlm.nih.gov/9517690/" },
    "intestin-intarziere": { autori: "Fakhry SM și colab.", titlu: "Relatively short diagnostic delays (<8 hours) produce morbidity and mortality in blunt small bowel injury: an analysis of time to operative intervention in 198 patients from a multicenter experience", unde: "J Trauma", an: 2000, link: "https://pubmed.ncbi.nlm.nih.gov/10744277/" },
    "wses-intestin": { autori: "Smyth L și colab.", titlu: "WSES guidelines on blunt and penetrating bowel injury: diagnosis, investigations, and treatment", unde: "World J Emerg Surg", an: 2022, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8896237/", liber: true },
    "intestin-east": { autori: "Fakhry SM și colab.", titlu: "Blunt small bowel perforation (SBP): An Eastern Association for the Surgery of Trauma multicenter update 15 years later", unde: "J Trauma Acute Care Surg", an: 2019, link: "https://pubmed.ncbi.nlm.nih.gov/30633100/" },
    "wses-colecistita": { autori: "Pisano M și colab.", titlu: "2020 World Society of Emergency Surgery updated guidelines for the diagnosis and treatment of acute calculus cholecystitis", unde: "World J Emerg Surg", an: 2020, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7643471/", liber: true },
    "jama-colecistita": { autori: "Gallaher JR, Charles A", titlu: "Acute Cholecystitis: A Review", unde: "JAMA", an: 2022, link: "https://pubmed.ncbi.nlm.nih.gov/35258527/" },
    "colecistita-semne": { autori: "Singer AJ și colab.", titlu: "Correlation among clinical, laboratory, and hepatobiliary scanning findings in patients with suspected acute cholecystitis", unde: "Ann Emerg Med", an: 1996, link: "https://pubmed.ncbi.nlm.nih.gov/8780468/" },
    "wses-hernie": { autori: "Birindelli A și colab.", titlu: "2017 update of the WSES guidelines for emergency repair of complicated abdominal wall hernias", unde: "World J Emerg Surg", an: 2017, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5545868/", liber: true },
    "hernie-femurala": { autori: "Dahlstrand U și colab.", titlu: "Emergency femoral hernia repair: a study based on a national register", unde: "Ann Surg", an: 2009, link: "https://pubmed.ncbi.nlm.nih.gov/19300219/" },
    "taxis": { autori: "Pawlak M și colab.", titlu: "Algorithm for management of an incarcerated inguinal hernia in the emergency settings with manual reduction. Taxis, the technique and its safety", unde: "Hernia", an: 2021, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8147903/", liber: true },
    "herniasurge": { autori: "HerniaSurge Group", titlu: "International guidelines for groin hernia management", unde: "Hernia", an: 2018, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5809582/", liber: true },
    "herniasurge-2023": { autori: "Stabilini C și colab.", titlu: "Update of the international HerniaSurge guidelines for groin hernia management", unde: "BJS Open", an: 2023, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC10588975/", liber: true },
    "bologna": { autori: "Ten Broek RPG și colab.", titlu: "Bologna guidelines for diagnosis and management of adhesive small bowel obstruction (ASBO): 2017 update of the evidence-based guidelines from the world society of emergency surgery ASBO working group", unde: "World J Emerg Surg", an: 2018, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6006983/", liber: true },
    "wses-anorectal": { autori: "Tarasconi A și colab.", titlu: "Anorectal emergencies: WSES-AAST guidelines", unde: "World J Emerg Surg", an: 2021, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8447593/", liber: true },
    "wses-tesuturi-moi": { autori: "Sartelli M și colab.", titlu: "WSES/GAIS/WSIS/SIS-E/AAST global clinical pathways for patients with skin and soft tissue infections", unde: "World J Emerg Surg", an: 2022, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8761341/", liber: true },
    "wses-pancreatita": { autori: "Leppäniemi A și colab.", titlu: "2019 WSES guidelines for the management of severe acute pancreatitis", unde: "World J Emerg Surg", an: 2019, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6567462/", liber: true },
    "atlanta": { autori: "Banks PA și colab.", titlu: "Classification of acute pancreatitis--2012: revision of the Atlanta classification and definitions by international consensus", unde: "Gut", an: 2013, link: "https://pubmed.ncbi.nlm.nih.gov/23100216/" },
    "lipaza": { autori: "Lankisch PG și colab.", titlu: "Underestimation of acute pancreatitis: patients with only a small increase in amylase/lipase levels can also have or develop severe acute pancreatitis", unde: "Gut", an: 1999, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC1727444/", liber: true },
    "acg-pancreatita": { autori: "Tenner S și colab.", titlu: "American College of Gastroenterology Guidelines: Management of Acute Pancreatitis", unde: "Am J Gastroenterol", an: 2024, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13221274/", liber: true },
    "compartiment": { autori: "van Brunschot S și colab.", titlu: "Abdominal compartment syndrome in acute pancreatitis: a systematic review", unde: "Pancreas", an: 2014, link: "https://pubmed.ncbi.nlm.nih.gov/24921201/" },
    "ocluzie-bride": { autori: "Tong JWV și colab.", titlu: "Adhesive small bowel obstruction - an update", unde: "Acute Med Surg", an: 2020, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7642618/", liber: true },
    "wses-ischemie": { autori: "Bala M și colab.", titlu: "Acute mesenteric ischemia: updated guidelines of the World Society of Emergency Surgery", unde: "World J Emerg Surg", an: 2022, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC9580452/", liber: true },
    "lactat-ischemie": { autori: "Nuzzo A și colab.", titlu: "Normal Lactate and Unenhanced CT-Scan Result in Delayed Diagnosis of Acute Mesenteric Ischemia", unde: "Am J Gastroenterol", an: 2020, link: "https://pubmed.ncbi.nlm.nih.gov/33156109/" },
    "esc-fa": { autori: "Van Gelder IC și colab.", titlu: "2024 ESC Guidelines for the management of atrial fibrillation developed in collaboration with the European Association for Cardio-Thoracic Surgery (EACTS)", unde: "Eur Heart J", an: 2024, link: "https://pubmed.ncbi.nlm.nih.gov/39210723/" },
    "anevrism-litiaza": { autori: "Borrero E, Queral LA", titlu: "Symptomatic abdominal aortic aneurysm misdiagnosed as nephroureterolithiasis", unde: "Ann Vasc Surg", an: 1988, link: "https://pubmed.ncbi.nlm.nih.gov/3196649/" },  // aprobat de autor
    "anevrism-hematurie": { autori: "Pomper SR și colab.", titlu: "Hematuria associated with ruptured abdominal aortic aneurysms", unde: "Int Surg", an: 1995, link: "https://pubmed.ncbi.nlm.nih.gov/8775616/" },  // aprobat de autor
    "retrocecal-sus": { autori: "Ong EM, Venkatesh SK", titlu: "Ascending retrocecal appendicitis presenting with right upper abdominal pain: utility of computed tomography", unde: "World J Gastroenterol", an: 2009, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC2715990/", liber: true },  // aprobat de autor
    "ulcer-sau-pancreatita": { autori: "Shikata J și colab.", titlu: "Statistical analysis in the differentiation between cases of serious acute pancreatitis and generalized peritonitis due to a perforated peptic ulcer", unde: "Int Surg", an: 1981, link: "https://pubmed.ncbi.nlm.nih.gov/7345042/" },  // aprobat de autor
    "ecg-abdomen": { autori: "Oguzturk H și colab.", titlu: "The evaluation of electrocardiogram findings in acute abdominal pain patients admitted to the emergency department", unde: "J Prim Care Community Health", an: 2011, link: "https://pubmed.ncbi.nlm.nih.gov/23804796/" },  // aprobat de autor
    "ischemie-gastroenterita": { autori: "Morbi AH, Nordon IM", titlu: "Emergency revascularisation in a patient with acute mesenteric ischaemia: the role of open revascularisation and compensatory blood flow", unde: "Acta Chir Belg", an: 2016, link: "https://pubmed.ncbi.nlm.nih.gov/27426671/" },  // aprobat de autor
    "crp-diaree": { autori: "Cho H și colab.", titlu: "Procalcitonin and C-Reactive Protein as Diagnostic Biomarkers for Bacterial Gastroenteritis: A Retrospective Analysis", unde: "J Clin Med", an: 2025, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11989930/", liber: true },  // aprobat de autor
    "anevrism-confundat": { autori: "Azhar B și colab.", titlu: "Misdiagnosis of ruptured abdominal aortic aneurysm: systematic review and meta-analysis", unde: "J Endovasc Ther", an: 2014, link: "https://pubmed.ncbi.nlm.nih.gov/25101588/" },
    "anevrism-examen": { autori: "Fink HA și colab.", titlu: "The accuracy of physical examination to detect abdominal aortic aneurysm", unde: "Arch Intern Med", an: 2000, link: "https://pubmed.ncbi.nlm.nih.gov/10737283/" },
    "anevrism-lichide": { autori: "Moreno DH și colab.", titlu: "Controlled hypotension versus normotensive resuscitation strategy for people with ruptured abdominal aortic aneurysm", unde: "Cochrane Database Syst Rev", an: 2018, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6513606/", liber: true },
    "toracotomie-debit": { autori: "Karmy-Jones R și colab.", titlu: "Timing of urgent thoracotomy for hemorrhage after trauma: a multicenter study", unde: "Arch Surg", an: 2001, link: "https://pubmed.ncbi.nlm.nih.gov/11343541/" },
    "east-hemotorax": { autori: "Patel NJ și colab.", titlu: "Management of simple and retained hemothorax: A practice management guideline from the Eastern Association for the Surgery of Trauma", unde: "Am J Surg", an: 2021, link: "https://pubmed.ncbi.nlm.nih.gov/33487403/" },
    "wses-coaste": { autori: "Sermonesi G și colab.", titlu: "Surgical stabilization of rib fractures (SSRF): the WSES and CWIS position paper", unde: "World J Emerg Surg", an: 2024, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11487890/", liber: true },
    "east-analgezie": { autori: "Galvagno SM Jr și colab.", titlu: "Pain management for blunt thoracic trauma: A joint practice management guideline from the Eastern Association for the Surgery of Trauma and Trauma Anesthesiology Society", unde: "J Trauma Acute Care Surg", an: 2016, link: "https://pubmed.ncbi.nlm.nih.gov/27533913/" },
    "wses-torace": { autori: "Coccolini F și colab.", titlu: "Thoracic trauma WSES-AAST guidelines", unde: "World J Emerg Surg", an: 2025, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12522690/", liber: true },
    "wses-ficat": { autori: "Coccolini F și colab.", titlu: "Liver trauma: WSES 2020 guidelines", unde: "World J Emerg Surg", an: 2020, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7106618/", liber: true },
    "dubla-cavitate": { autori: "Asensio JA și colab.", titlu: "Penetrating thoracoabdominal injuries: ongoing dilemma-which cavity and when?", unde: "World J Surg", an: 2002, link: "https://pubmed.ncbi.nlm.nih.gov/12098041/" },
    "toraco-abdominal": { autori: "Hirshberg A și colab.", titlu: "Double jeopardy: thoracoabdominal injuries requiring surgical intervention in both chest and abdomen", unde: "J Trauma", an: 1995, link: "https://pubmed.ncbi.nlm.nih.gov/7674389/" },
    "east-diafragm": { autori: "McDonald AA și colab.", titlu: "Evaluation and management of traumatic diaphragmatic injuries: A Practice Management Guideline from the Eastern Association for the Surgery of Trauma", unde: "J Trauma Acute Care Surg", an: 2018, link: "https://pubmed.ncbi.nlm.nih.gov/29613959/" },
    "esc-sca": { autori: "Byrne RA și colab.", titlu: "2023 ESC Guidelines for the management of acute coronary syndromes", unde: "Eur Heart J", an: 2023, link: "https://pubmed.ncbi.nlm.nih.gov/37622654/" },
    "acc-sca": { autori: "Rao SV și colab.", titlu: "2025 ACC/AHA/ACEP/NAEMSP/SCAI Guideline for the Management of Patients With Acute Coronary Syndromes: A Report of the American College of Cardiology/American Heart Association Joint Committee on Clinical Practice Guidelines", unde: "Circulation", an: 2025, link: "https://pubmed.ncbi.nlm.nih.gov/40014670/" },
    "infarct-fara-durere": { autori: "Pong JZ și colab.", titlu: "ST-segment elevation myocardial infarction with non-chest pain presentation at the Emergency Department: Insights from the Singapore Myocardial Infarction Registry", unde: "Intern Emerg Med", an: 2019, link: "https://pubmed.ncbi.nlm.nih.gov/31165979/" },
    "nitrati-vd": { autori: "Wilkinson-Stokes M și colab.", titlu: "Adverse events from nitrate administration during right ventricular myocardial infarction: a systematic review and meta-analysis", unde: "Emerg Med J", an: 2023, link: "https://pubmed.ncbi.nlm.nih.gov/36180168/" },
    "colecist-perete": { autori: "Wegener M și colab.", titlu: "Gallbladder wall thickening: a frequent finding in various nonbiliary disorders--a prospective ultrasonographic study", unde: "J Clin Ultrasound", an: 1987, link: "https://pubmed.ncbi.nlm.nih.gov/3149957/" },
    "colecist-ajr": { autori: "van Breda Vriesman AC și colab.", titlu: "Diffuse gallbladder wall thickening: differential diagnosis", unde: "AJR Am J Roentgenol", an: 2007, link: "https://pubmed.ncbi.nlm.nih.gov/17242260/" },
    "lichide-ic": { autori: "Bikdeli B și colab.", titlu: "Intravenous fluids in acute decompensated heart failure", unde: "JACC Heart Fail", an: 2015, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC4438991/", liber: true },
    "cetoacidoza-durere": { autori: "Umpierrez G, Freire AX", titlu: "Abdominal pain in patients with hyperglycemic crises", unde: "J Crit Care", an: 2002, link: "https://pubmed.ncbi.nlm.nih.gov/12040551/" },
    "consens-cetoacidoza": { autori: "Umpierrez GE și colab.", titlu: "Hyperglycemic Crises in Adults With Diabetes: A Consensus Report", unde: "Diabetes Care", an: 2024, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11272983/", liber: true },
    "torace-abdomen": { autori: "van Breda Vriesman AC și colab.", titlu: "Thoracic causes of acute abdominal pain", unde: "Eur Radiol", an: 2010, link: "https://pubmed.ncbi.nlm.nih.gov/20016901/" },
    "radiografie-pneumonie": { autori: "Self WH și colab.", titlu: "High discordance of chest x-ray and computed tomography for detection of pulmonary opacities in ED patients: implications for diagnosing pneumonia", unde: "Am J Emerg Med", an: 2013, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC3556231/", liber: true },
    "ileocecita": { autori: "Puylaert JB și colab.", titlu: "Infectious ileocecitis caused by Yersinia, Campylobacter, and Salmonella: clinical, radiological and US findings", unde: "Eur Radiol", an: 1997, link: "https://pubmed.ncbi.nlm.nih.gov/9000386/" },
    "yersinia": { autori: "Fernandes S și colab.", titlu: "Yersinia Enterocolitis May Mimic Appendicitis: 12 Years of Experience in a Single Tertiary Center", unde: "GE Port J Gastroenterol", an: 2020, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7316665/", liber: true },
    "idsa-diaree": { autori: "Shane AL și colab.", titlu: "2017 Infectious Diseases Society of America Clinical Practice Guidelines for the Diagnosis and Management of Infectious Diarrhea", unde: "Clin Infect Dis", an: 2017, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC5850553/", liber: true },
    "acg-ficat": { autori: "Kwo PY și colab.", titlu: "ACG Clinical Guideline: Evaluation of Abnormal Liver Chemistries", unde: "Am J Gastroenterol", an: 2017, link: "https://pubmed.ncbi.nlm.nih.gov/27995906/" },
    "coledoc-transaminaze": { autori: "Mohamed MFH și colab.", titlu: "Choledocholithiasis Can Present with Marked Transaminases Elevation: Systematic Review and Meta-Analysis", unde: "Dig Dis Sci", an: 2023, link: "https://pubmed.ncbi.nlm.nih.gov/37269372/" },
    "coledoc-ecografie": { autori: "Gurusamy KS și colab.", titlu: "Ultrasound versus liver function tests for diagnosis of common bile duct stones", unde: "Cochrane Database Syst Rev", an: 2015, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6464762/", liber: true },
    "easl-ficat": { autori: "European Association for the Study of the Liver", titlu: "EASL Clinical Practical Guidelines on the management of acute (fulminant) liver failure", unde: "J Hepatol", an: 2017, link: "https://pubmed.ncbi.nlm.nih.gov/28417882/" },
    // Aprobate de autor (02.01.2027): lucrările despre ischemia prin tromboză, eventrație, diverticulită, icter obstructiv și angiocolită (până la „angiocolita-tumora”). Citite doar rezumatele, în afară de ghidul WSES.
    "eventratie-urgenta": { autori: "Quiroga-Centeno AC și colab.", titlu: "Mapping the therapeutic landscape in emergency incisional hernia: a scoping review", unde: "Hernia", an: 2025, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11836210/", liber: true },
    "eventratie-registru": { autori: "Helgstrand F și colab.", titlu: "Outcomes after emergency versus elective ventral hernia repair: a prospective nationwide study", unde: "World J Surg", an: 2013, link: "https://pubmed.ncbi.nlm.nih.gov/23756775/" },
    "eventratie-asteptare": { autori: "Verhelst J și colab.", titlu: "Watchful waiting in incisional hernia: is it safe?", unde: "Surgery", an: 2015, link: "https://pubmed.ncbi.nlm.nih.gov/25616943/" },
    "eventratie-ct": { autori: "Hrebinko KA și colab.", titlu: "Predictors of acute incisional hernia incarceration at initial hernia diagnosis on computed tomography", unde: "J Trauma Acute Care Surg", an: 2024, link: "https://pubmed.ncbi.nlm.nih.gov/37335920/" },
    // aprobate de autor (REVIEW-MEDICAL-3, punctele 4, 6 și 7): următoarele patru, citite ca rezumate
    "eventratie-asteptare-sua": { autori: "Dadashzadeh ER și colab.", titlu: "The Risk of Incarceration During Nonoperative Management of Incisional Hernias: A Population-based Analysis of 30,998 Patients", unde: "Ann Surg", an: 2022, link: "https://pubmed.ncbi.nlm.nih.gov/32773624/" },
    "eventratie-asteptare-danemarca": { autori: "Kokotovic D și colab.", titlu: "Watchful waiting as a treatment strategy for patients with a ventral hernia appears to be safe", unde: "Hernia", an: 2016, link: "https://pubmed.ncbi.nlm.nih.gov/26838293/" },
    "charcot": { autori: "Rumsey S și colab.", titlu: "Diagnostic accuracy of Charcot's triad: a systematic review", unde: "ANZ J Surg", an: 2017, link: "https://pubmed.ncbi.nlm.nih.gov/28213923/" },
    "pancreas-olanda": { autori: "Mackay TM și colab.", titlu: "Nationwide compliance with a multidisciplinary guideline on pancreatic cancer during 6-year follow-up", unde: "Pancreatology", an: 2020, link: "https://pubmed.ncbi.nlm.nih.gov/33069583/" },
    "ischemie-tromboza": { autori: "Peter D și colab.", titlu: "Embolic and Atherosclerosis-Associated Acute Mesenteric Ischemia: Distinct Clinical Entities with Different Outcomes", unde: "Ann Vasc Surg", an: 2026, link: "https://pubmed.ncbi.nlm.nih.gov/42874857/" },
    "ischemie-biomarkeri": { autori: "Berikkhanov Z și colab.", titlu: "Biomarkers in Acute Mesenteric Ischemia: A Systematic Review of Diagnostic Performance and Injury-Related Signals", unde: "Diagnostics (Basel)", an: 2026, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13703922/", liber: true },
    "wses-diverticulita": { autori: "Sartelli M și colab.", titlu: "2020 update of the WSES guidelines for the management of acute colonic diverticulitis in the emergency setting", unde: "World J Emerg Surg", an: 2020, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC7206757/", liber: true },
    "dinamo": { autori: "Mora-López L și colab.", titlu: "Efficacy and Safety of Nonantibiotic Outpatient Treatment in Mild Acute Diverticulitis (DINAMO-study): A Multicentre, Randomised, Open-label, Noninferiority Trial", unde: "Ann Surg", an: 2021, link: "https://pubmed.ncbi.nlm.nih.gov/34183510/" },
    "crp-diverticulita": { autori: "Mäkelä JT și colab.", titlu: "The role of C-reactive protein in prediction of the severity of acute diverticulitis in an emergency unit", unde: "Scand J Gastroenterol", an: 2015, link: "https://pubmed.ncbi.nlm.nih.gov/25665622/" },
    "diverticulita-ecografie": { autori: "Shokoohi H și colab.", titlu: "Ultrasound accuracy in acute diverticulitis: A systematic review and Meta-analysis", unde: "Am J Emerg Med", an: 2025, link: "https://pubmed.ncbi.nlm.nih.gov/40088707/" },
    "diverticulita-abces": { autori: "Lambrichts DPV și colab.", titlu: "Multicentre study of non-surgical management of diverticulitis with abscess formation", unde: "Br J Surg", an: 2019, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6593757/", liber: true },
    "ladies": { autori: "Lambrichts DPV și colab.", titlu: "Hartmann's procedure versus sigmoidectomy with primary anastomosis for perforated diverticulitis with purulent or faecal peritonitis (LADIES): a multicentre, parallel-group, randomised, open-label, superiority trial", unde: "Lancet Gastroenterol Hepatol", an: 2019, link: "https://pubmed.ncbi.nlm.nih.gov/31178342/" },
    "icter-adult": { autori: "Nelson M și colab.", titlu: "Evaluation of Jaundice in Adults", unde: "Am Fam Physician", an: 2025, link: "https://pubmed.ncbi.nlm.nih.gov/39823630/" },
    "asge-coledoc": { autori: "ASGE Standards of Practice Committee și colab.", titlu: "ASGE guideline on the role of endoscopy in the evaluation and management of choledocholithiasis", unde: "Gastrointest Endosc", an: 2019, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC8594622/", liber: true },
    "coledoc-operatie": { autori: "Dasari BV și colab.", titlu: "Surgical versus endoscopic treatment of bile duct stones", unde: "Cochrane Database Syst Rev", an: 2013, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6464772/", liber: true },
    "drenaj-pancreas": { autori: "van der Gaag NA și colab.", titlu: "Preoperative biliary drainage for cancer of the head of the pancreas", unde: "N Engl J Med", an: 2010, link: "https://pubmed.ncbi.nlm.nih.gov/20071702/" },
    "drenaj-stent-metalic": { autori: "Costamagna G și colab.", titlu: "Preoperative Biliary Drainage with Metal Stent Versus Early Surgery in Patients with Pancreatic Cancer: A Randomized Clinical Trial", unde: "Ann Surg Oncol", an: 2026, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC13242453/", liber: true },
    "easl-cale-biliara": { autori: "European Association for the Study of the Liver", titlu: "EASL Clinical Practice Guidelines on the management of extrahepatic cholangiocarcinoma", unde: "J Hepatol", an: 2025, link: "https://pubmed.ncbi.nlm.nih.gov/40348685/" },
    "tokyo-angiocolita": { autori: "Miura F și colab.", titlu: "Tokyo Guidelines 2018: initial management of acute biliary infection and flowchart for acute cholangitis", unde: "J Hepatobiliary Pancreat Sci", an: 2018, link: "https://pubmed.ncbi.nlm.nih.gov/28941329/" },
    "angiocolita-operatie": { autori: "Lai EC și colab.", titlu: "Endoscopic biliary drainage for severe acute cholangitis", unde: "N Engl J Med", an: 1992, link: "https://pubmed.ncbi.nlm.nih.gov/1584258/" },
    "angiocolita-tumora": { autori: "Kumar R și colab.", titlu: "Endoscopic biliary drainage for severe acute cholangitis in biliary obstruction as a result of malignant and benign diseases", unde: "J Gastroenterol Hepatol", an: 2004, link: "https://pubmed.ncbi.nlm.nih.gov/15304115/" },
    "cochrane-colica": { autori: "Gurusamy KS și colab.", titlu: "Early versus delayed laparoscopic cholecystectomy for uncomplicated biliary colic", unde: "Cochrane Database Syst Rev", an: 2013, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC11473020/", liber: true },
    "colica-10-ani": { autori: "Altieri MS și colab.", titlu: "What happens to biliary colic patients in New York State? 10-year follow-up from emergency department visits", unde: "Surg Endosc", an: 2018, link: "https://pubmed.ncbi.nlm.nih.gov/29063306/" },
    "asteptare-hernie": { autori: "Fitzgibbons RJ Jr și colab.", titlu: "Watchful waiting vs repair of inguinal hernia in minimally symptomatic men: a randomized clinical trial", unde: "JAMA", an: 2006, link: "https://pubmed.ncbi.nlm.nih.gov/16418463/" },
    "asteptare-hernie-lung": { autori: "Fitzgibbons RJ Jr și colab.", titlu: "Long-term results of a randomized controlled trial of a nonoperative strategy (watchful waiting) for men with minimally symptomatic inguinal hernias", unde: "Ann Surg", an: 2013, link: "https://pubmed.ncbi.nlm.nih.gov/24022443/" },
    "cochrane-ecografie": { autori: "Stengel D și colab.", titlu: "Point-of-care ultrasonography for diagnosing thoracoabdominal injuries in patients with blunt trauma", unde: "Cochrane Database Syst Rev", an: 2018, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6517180/", liber: true },
    "ct-negativ": { autori: "Livingston DH și colab.", titlu: "Admission or observation is not necessary after a negative abdominal computed tomographic scan in patients with suspected blunt abdominal trauma: results of a prospective, multi-institutional trial", unde: "J Trauma", an: 1998, link: "https://pubmed.ncbi.nlm.nih.gov/9498497/" },
    "acep-abdomen": { autori: "Diercks DB și colab.", titlu: "Clinical policy: critical issues in the evaluation of adult patients presenting to the emergency department with acute blunt abdominal trauma", unde: "Ann Emerg Med", an: 2011, link: "https://pubmed.ncbi.nlm.nih.gov/21453818/" },
    "nice-aorta": { autori: "NICE", titlu: "Abdominal aortic aneurysm: diagnosis and management (NG156)", unde: "Ghid NICE", an: 2020, link: "https://www.nice.org.uk/guidance/ng156/chapter/Recommendations", liber: true },
    "nice-litiaza": { autori: "NICE", titlu: "Gallstone disease: diagnosis and management (CG188)", unde: "Ghid NICE", an: 2014, link: "https://www.nice.org.uk/guidance/cg188/chapter/Recommendations", liber: true },
    "nice-trauma": { autori: "NICE", titlu: "Major trauma: assessment and initial management (NG39)", unde: "Ghid NICE", an: 2016, link: "https://www.nice.org.uk/guidance/ng39/chapter/Recommendations", liber: true },
    "msd-hemotorax": { autori: "MSD Manual, ediția pentru medici", titlu: "Hemothorax", unde: "Merck & Co.", link: "https://www.merckmanuals.com/professional/injuries-poisoning/thoracic-trauma/hemothorax", liber: true },
    "statpearls-splina": { autori: "Wang CF, Launico MV", titlu: "Splenic Rupture", unde: "StatPearls", an: 2025, link: "https://www.ncbi.nlm.nih.gov/books/NBK525951/", liber: true },
    "statpearls-vd": { autori: "StatPearls", titlu: "Right Ventricular Myocardial Infarction", unde: "StatPearls", link: "https://www.ncbi.nlm.nih.gov/books/NBK431048/", liber: true },
    "statpearls-litiaza": { autori: "StatPearls", titlu: "Gallstones (Cholelithiasis)", unde: "StatPearls", link: "https://www.ncbi.nlm.nih.gov/books/NBK459370/", liber: true },
    // Lucrările pentru cazurile cerute de autor la 01.01.2027. Claude a citit doar rezumatele. Alegerea și frazele „pentru”: aprobate de autor
    "statpearls-stenoza": { autori: "Goosenberg E, Annamaraju P", titlu: "Gastric Outlet Obstruction", unde: "StatPearls", an: 2025, link: "https://www.ncbi.nlm.nih.gov/books/NBK557826/", liber: true },
    "potasiu-stenoza": { autori: "Aduroja A, Kejeh KT", titlu: "Profound Hypokalaemia and Functional Weakness Secondary to Gastric Outlet Obstruction: A Rare Case", unde: "Cureus", an: 2025, link: "https://pubmed.ncbi.nlm.nih.gov/41209920/", liber: true },
    "esge-hemoragie": { autori: "Gralnek IM și colab.", titlu: "Endoscopic diagnosis and management of peptic ulcer bleeding: ESGE Guideline – Update 2026", unde: "Endoscopy", an: 2026, link: "https://pubmed.ncbi.nlm.nih.gov/42127996/" },
    "ecg-normal": { autori: "Welch RD și colab.", titlu: "Prognostic value of a normal or nonspecific initial electrocardiogram in acute myocardial infarction", unde: "JAMA", an: 2001, link: "https://pubmed.ncbi.nlm.nih.gov/11667934/" },
    "jama-ulcer": { autori: "Vakil N", titlu: "Peptic Ulcer Disease: A Review", unde: "JAMA", an: 2024, link: "https://pubmed.ncbi.nlm.nih.gov/39466269/" },
    "statpearls-duodenal": { autori: "Ocasio Quinones GA, Woolf A", titlu: "Duodenal Ulcer", unde: "StatPearls", an: 2023, link: "https://www.ncbi.nlm.nih.gov/books/NBK557390/", liber: true },
    "afp-cistita": { autori: "Kurotschka PK și colab.", titlu: "Acute Uncomplicated UTIs in Adults: Rapid Evidence Review", unde: "Am Fam Physician", an: 2024, link: "https://pubmed.ncbi.nlm.nih.gov/38393801/" },
    "afp-pielonefrita": { autori: "Herness J și colab.", titlu: "Acute Pyelonephritis in Adults: Rapid Evidence Review", unde: "Am Fam Physician", an: 2020, link: "https://pubmed.ncbi.nlm.nih.gov/32735433/" },
    "urina-apendicita": { autori: "Avci MA și colab.", titlu: "The relationship between abnormal urinalysis findings and appendicitis location", unde: "Int J Colorectal Dis", an: 2023, link: "https://pubmed.ncbi.nlm.nih.gov/37713118/" },
    "eau-litiaza": { autori: "Türk C și colab.", titlu: "EAU Guidelines on Diagnosis and Conservative Management of Urolithiasis", unde: "Eur Urol", an: 2016, link: "https://pubmed.ncbi.nlm.nih.gov/26318710/" },
    "drenaj-rinichi": { autori: "Benea A și colab.", titlu: "Time to Decompression in Obstructive Urosepsis from Ureteral Calculi: Thresholds, Initial Diversion, and Early Biomarkers: A Systematic Review", unde: "J Clin Med", an: 2025, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC12693273/", liber: true },
    // Lucrările despre CT-ul cu și fără contrast (01.01.2027). Claude a citit rezumatele. Alegerea și frazele „pentru”: aprobate de autor
    "nativ-apendicita": { autori: "Rud B și colab.", titlu: "Computed tomography for diagnosis of acute appendicitis in adults", unde: "Cochrane Database Syst Rev", an: 2019, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6953397/", liber: true },
    "nativ-abdomen": { autori: "Li PH și colab.", titlu: "The Role of Noncontrast CT in the Evaluation of Surgical Abdomen Patients", unde: "Am Surg", an: 2018, link: "https://pubmed.ncbi.nlm.nih.gov/29981641/" },
    "acr-ocluzie": { autori: "Chang KJ și colab.", titlu: "ACR Appropriateness Criteria® Suspected Small-Bowel Obstruction", unde: "J Am Coll Radiol", an: 2020, link: "https://pubmed.ncbi.nlm.nih.gov/32370974/" },
    "nativ-trauma": { autori: "Kelly J și colab.", titlu: "The value of non-contrast-enhanced CT in blunt abdominal trauma", unde: "AJR Am J Roentgenol", an: 1989, link: "https://pubmed.ncbi.nlm.nih.gov/2783289/" },
    "acr-plaga": { autori: "Lee JT și colab.", titlu: "ACR Appropriateness Criteria® Penetrating Torso Trauma", unde: "J Am Coll Radiol", an: 2024, link: "https://pubmed.ncbi.nlm.nih.gov/39488354/" },
    "acr-flanc": { autori: "Gupta RT și colab.", titlu: "ACR Appropriateness Criteria® Acute Onset Flank Pain-Suspicion of Stone Disease (Urolithiasis)", unde: "J Am Coll Radiol", an: 2023, link: "https://pubmed.ncbi.nlm.nih.gov/38040458/" },
    "nativ-pielonefrita": { autori: "Lee A și colab.", titlu: "Clinical Usefulness of Unenhanced Computed Tomography in Patients with Acute Pyelonephritis", unde: "J Korean Med Sci", an: 2018, link: "https://pmc.ncbi.nlm.nih.gov/articles/PMC6137028/", liber: true }
  },

  cazuri: {
    // Cele cinci cazuri de la 01.01.2027: aprobate de autor
    "stenoza": [
      { lucrare: "statpearls-stenoza", pentru: "Vărsături după masă, sațietate precoce și scădere în greutate. Cauza poate fi benignă sau malignă, iar obstacolul, la stomac, la pilor sau în duoden." },
      { lucrare: "jama-ulcer", pentru: "Stenoza pilorică este una dintre complicațiile ulcerului, mai rară decât sângerarea și perforația." },
      { lucrare: "potasiu-stenoza", pentru: "Un caz în care vărsăturile au scăzut atât de mult potasiul, încât brațele și picioarele pacientului au slăbit mult. S-a tratat întâi la terapie intensivă, apoi a fost trimis la chirurgie." }
    ],
    "ulcer-duodenal": [
      { lucrare: "jama-ulcer", pentru: "Medicamentele care scad acidul vindecă 80–100% dintre ulcere în 4 săptămâni. Helicobacter pylori și antiinflamatoarele sunt cauzele principale, iar endoscopia pune diagnosticul." },
      { lucrare: "statpearls-duodenal", pentru: "Conduita depinde de prezentare: de la dispepsie la sângerare, stenoză sau perforație. Orice pacient se testează pentru Helicobacter pylori." },
      // aprobat de autor: cele două surse de mai jos, citite în rezumat
      { lucrare: "esge-hemoragie", pentru: "Dacă ulcerul sângerează, se oprește sângerarea prin endoscopie. Endoscopia în primele 12 ore se face doar dacă pacientul rămâne instabil după resuscitare. Când nu reușește, urmează embolizarea, iar unde ea nu se poate face, operația." },
      { lucrare: "ecg-normal", pentru: "Din aproape 400.000 de infarcte, primul ECG a fost normal la 8% și nespecific la 35%." }
    ],
    "pielonefrita": [
      { lucrare: "afp-pielonefrita", pentru: "Se suspectează la durere în flanc, cu semne de infecție în urină. Cei internați primesc antibiotic în venă, iar blocajul căilor urinare cere drenaj de urgență. Formele ușoare se pot trata și acasă." },
      { lucrare: "urina-apendicita", pentru: "Leucocitele și hematiile în urină apar și în apendicită, mai ales când apendicele este retrocecal." },
      { lucrare: "nativ-pielonefrita", pentru: "La 149 de pacienți examinați în ambele feluri, CT-ul fără contrast a fost normal la o treime, iar cel cu contrast, la aproape un sfert." }   // aprobat de autor
    ],
    "pielonefrita/pereche": [
      { lucrare: "retrocecal-sus", pentru: "Patru apendicite retrocecale cu durere în dreapta sus: una a fost luată întâi drept pielonefrită. CT-ul a lămurit cazurile." }  // aprobat de autor
    ],
    "colica-renala": [
      { lucrare: "eau-litiaza", pentru: "Ecografia este prima investigație, iar CT-ul cu doză mică, cea de ales în colica acută. Calculii sub 6 mm se pot elimina singuri. Durerea se tratează imediat." },
      { lucrare: "drenaj-rinichi", pentru: "La infecția deasupra unui calcul, întârzierea drenajului crește mortalitatea, oricare ar fi metoda." },
      { lucrare: "acr-flanc", pentru: "CT-ul fără contrast este prima alegere la durerea bruscă de flanc, când se bănuiește un calcul." }   // aprobat de autor
    ],
    "colica-renala/pereche": [
      { lucrare: "anevrism-litiaza", pentru: "Din 134 de pacienți cu anevrism dureros, 24 au primit întâi diagnosticul de pietre la rinichi, de aceea se privește și aorta." }  // aprobat de autor
    ],
    "cistita": [
      { lucrare: "afp-cistita", pentru: "La o femeie cu simptome tipice, fără semne de boală generală, diagnosticul este clinic, chiar și fără sumar de urină. Se tratează acasă, cu un antibiotic de scurtă durată." },
      { lucrare: "urina-apendicita", pentru: "O urină modificată nu exclude apendicita." }
    ],
    "apendicita": [
      { lucrare: "wses-apendicita", pentru: "Apendicita necomplicată se poate opera în primele 24 de ore. Dacă primele investigații nu lămuresc cazul, ghidul recomandă o imagistică mai precisă înainte de operație." },
      { lucrare: "wses-apendicita-2025", pentru: "Ediția nouă: antibioticele sunt o alternativă acceptată la adulții cu apendicită necomplicată, sub supraveghere. Abcesul din jurul apendicelui se operează devreme sub 35 de ani; peste această vârstă, ghidul sugerează întâi tratamentul fără operație." },  // aprobat de autor
      { lucrare: "perfect", pentru: "Operația în primele 24 de ore nu a adus mai multe perforații decât operația în primele 8 ore." },
      { lucrare: "durere-pelvina", pentru: "Ce boli ginecologice intră în discuție la o femeie cu durere acută în abdomenul inferior și de ce se începe cu testul de sarcină." },
      { lucrare: "nativ-apendicita", pentru: "CT-ul găsește apendicita la 96 din 100 de bolnavi cu contrast și la 91 din 100 fără." }   // aprobat de autor
    ],
    "apendicita/pereche": [
      { lucrare: "retrocecal-ct", pentru: "Peste jumătate dintre pacienții cu apendice retrocecal ascendent au avut semne atipice; cum arată la CT." },
      { lucrare: "retrocecal-sus", pentru: "Patru apendicite retrocecale cu durere în dreapta sus: una a fost luată întâi drept pielonefrită, alta drept colică renală. CT-ul le-a lămurit." },  // aprobat de autor
      { lucrare: "urina-apendicita", pentru: "Leucocitele și hematiile în urină apar și în apendicită, mai ales când apendicele este retrocecal." }  // aprobat de autor
    ],
    "ulcer-perforat": [
      { lucrare: "intarziere-ulcer", pentru: "Fiecare oră de întârziere până la operație a scăzut șansa de supraviețuire cu 2,4%." },
      { lucrare: "wses-ulcer", pentru: "Până la 12% dintre perforații pot avea un CT normal. Operația se face cât mai repede." },
      { lucrare: "lipaza", pentru: "Lipaza poate trece de trei ori valoarea normală și în alte boli decât pancreatita, inclusiv ale stomacului și ale duodenului." },  // aprobat de autor
      { lucrare: "nativ-abdomen", pentru: "La bolnavii operați, semnele de perforație s-au văzut și fără contrast la 97 din 100." }   // aprobat de autor
    ],
    "ulcer-perforat/prezentare": [
      { lucrare: "wses-ulcer", pentru: "La o perforație acoperită, semnele de peritonită pot fi slabe sau pot lipsi." }
    ],
    "ulcer-perforat/pereche": [
      { lucrare: "ulcer-sau-pancreatita", pentru: "Autorii au căutat semne care să deosebească pancreatita gravă de perforație și fără gaz liber sau amilază, pentru că cele două se confundă." }  // aprobat de autor
    ],
    "splina/fara-extravazare": [
      { lucrare: "wses-splina", pentru: "Tratamentul conservator este contraindicat la pacientul instabil, cu peritonită sau cu alte leziuni care cer operație. Fără embolizare la îndemână, leziunile moderate și severe se operează și la pacientul stabil." },
      { lucrare: "nativ-trauma", pentru: "Fără contrast se văd hematoame, uneori chiar mai bine decât cu el, dar autorii nu recomandă CT-ul fără contrast singur." }   // aprobat de autor
    ],
    "splina/cu-extravazare": [
      { lucrare: "wses-splina", pentru: "Fără embolizare la îndemână, leziunile moderate și severe se operează și la pacientul stabil." },
      { lucrare: "hematocrit", pentru: "Un hematocrit inițial scăzut a recunoscut doar jumătate dintre traumatizații care au avut nevoie de operație." },
      { lucrare: "nativ-trauma", pentru: "Fără contrast se văd hematoame, uneori chiar mai bine decât cu el, dar autorii nu recomandă CT-ul fără contrast singur." }   // aprobat de autor
    ],
    "splina/leziune-intestin": [
      { lucrare: "wses-splina", pentru: "Leziunea unui organ cavitar contraindică tratamentul conservator al splinei." },
      { lucrare: "intestin-intarziere", pentru: "Operația întârziată cu mai mult de 8 ore a crescut decesele și complicațiile la perforația intestinală prin traumă închisă." },
      { lucrare: "wses-intestin", pentru: "După un CT neclar, pacientul rămâne sub supraveghere, iar CT-ul se repetă după 6 ore." },  // aprobat de autor
      { lucrare: "intestin-east", pentru: "Primul CT poate rata perforația intestinală; orice modificare din abdomen trebuie să ridice suspiciunea." }
    ],
    "splina/prezentare": [
      { lucrare: "statpearls-splina", pentru: "Durerea din umărul stâng (semnul Kehr) și ruptura întârziată, la zile după traumatism." },
      { lucrare: "wses-splina", pentru: "Cele mai multe rupturi întârziate apar la 4–10 zile după traumatism." }
    ],
    "colecistita": [
      { lucrare: "wses-colecistita", pentru: "Colecistectomia laparoscopică precoce este tratamentul de elecție." },
      { lucrare: "jama-colecistita", pentru: "La cei mai mulți pacienți, prima alegere este operația în primele 3 zile de la diagnostic." }
    ],
    "colecistita/prezentare": [
      { lucrare: "colecistita-semne", pentru: "Nicio combinație de semne și analize nu a recunoscut toți pacienții, iar cei mai mulți nu aveau febră la sosire. De aceea se cere ecografia." }
    ],
    "hernie": [
      { lucrare: "wses-hernie", pentru: "La suspiciunea de strangulare se operează imediat; recunoașterea devreme poate scădea mortalitatea." },
      { lucrare: "hernie-femurala", pentru: "Hernia femurală, mai frecventă la femei, ajunge des la operație de urgență, cu risc mai mare de rezecție intestinală și de deces." },
      { lucrare: "herniasurge-2023", pentru: "Hernia care nu se mai reduce nu este mereu strangulată. Dacă reducerea nu reușește sau există bănuiala de strangulare, se operează de urgență." },  // aprobat de autor
      { lucrare: "taxis", pentru: "Reducerea manuală este potrivită doar când necroza intestinului este puțin probabilă." }
    ],
    "hernie/prezentare": [
      { lucrare: "herniasurge", pentru: "Examenul clinic poate rata herniile mici, mai ales pe cele femurale la pacienții obezi; ecografia le găsește." },
      { lucrare: "bologna", pentru: "La orice ocluzie se caută herniile la examenul clinic." }
    ],
    "abces": [
      { lucrare: "wses-anorectal", pentru: "Urgența drenajului ține de sepsis; imagistica se cere doar la cazurile atipice. În gangrena Fournier, imagistica nu amână operația, iar debridarea se repetă până nu mai rămâne țesut necrozat." },
      { lucrare: "wses-tesuturi-moi", pentru: "Semnele infecțiilor necrozante, între care crepitațiile, și nevoia de operație imediată." }
    ],
    "pancreatita/edematoasa": [
      { lucrare: "lipaza", pentru: "O lipază de peste trei ori normalul nu înseamnă mereu pancreatită: lista celorlalte cauze." },  // aprobat de autor
      { lucrare: "wses-pancreatita", pentru: "80–85% dintre pancreatite au o formă ușoară, care se vindecă singură." },
      { lucrare: "lipaza", pentru: "Gravitatea nu depinde de cât de mult cresc amilaza și lipaza la internare." },
      { lucrare: "acg-pancreatita", pentru: "Cum se dau lichidele și cum se reevaluează pacientul în primele ore." }
    ],
    "pancreatita/pereche": [
      { lucrare: "ulcer-sau-pancreatita", pentru: "Autorii au căutat semne care să deosebească pancreatita gravă de perforație și fără gaz liber sau amilază, pentru că cele două se confundă." }  // aprobat de autor
    ],
    "pancreatita/severa": [
      { lucrare: "atlanta", pentru: "Forma severă este definită de insuficiența de organ care persistă peste 48 de ore." },
      { lucrare: "wses-pancreatita", pentru: "Indicațiile de operație: sindromul de compartiment abdominal, sângerarea care nu se oprește endovascular, ischemia intestinală. La sindromul de compartiment se încearcă întâi măsurile fără operație." },  // aprobat de autor
      { lucrare: "compartiment", pentru: "Mortalitatea a fost de 49% la pacienții cu sindrom de compartiment, față de 11% la ceilalți." }
    ],
    "pancreatita/boli-decompensate": [
      { lucrare: "atlanta", pentru: "Agravarea bolilor pe care pacientul le avea deja face parte din criteriile de gravitate." },
      { lucrare: "acg-pancreatita", pentru: "La pacienții cu boli de inimă sau de rinichi, lichidele se dau cu prudență, urmărind supraîncărcarea." },
      { lucrare: "wses-pancreatita", pentru: "Indicațiile de operație; decompensarea bolilor vechi nu este printre ele." }
    ],
    "ocluzie/simpla": [
      { lucrare: "bologna", pentru: "Tratamentul conservator se încearcă la toți pacienții, în afară de cei cu semne de peritonită, strangulare sau ischemie." },
      { lucrare: "ocluzie-bride", pentru: "Stomacul se golește cu o sondă nazogastrică groasă. Lichidul poate fi bilios sau cu aspect fecaloid, după locul și gravitatea ocluziei." },   // aprobat de autor
      { lucrare: "acr-ocluzie", pentru: "Fără contrast, CT-ul arată blocajul la fel de bine. Contrastul este preferat pentru că arată dacă sângele mai ajunge la intestin." }   // aprobat de autor
    ],
    "ocluzie/ansa-inchisa": [
      { lucrare: "bologna", pentru: "Ansa închisă la CT cere operație fără întârziere. Radiografia simplă nu arată semnele timpurii de strangulare." },
      { lucrare: "ocluzie-bride", pentru: "Ansa închisă are un risc mai mare de strangulare și de necroză." },
      { lucrare: "acr-ocluzie", pentru: "Fără contrast, CT-ul arată blocajul la fel de bine. Contrastul este preferat pentru că arată dacă sângele mai ajunge la intestin." }   // aprobat de autor
    ],
    "ocluzie/prezentare": [
      { lucrare: "ocluzie-bride", pentru: "Pacientul poate avea scaun sau gaze și la 12–24 de ore de la debut, cât se golește intestinul de sub obstacol." }
    ],
    "ischemie": [
      { lucrare: "wses-ischemie", pentru: "Durerea disproporționată față de examen este ischemie până la proba contrarie. Angio-CT-ul se face fără întârziere, chiar și cu rinichii afectați. Heparina, revascularizarea și reevaluarea intestinului. Unde există experiență, prima alegere la artera astupată este tratamentul endovascular." },  // aprobat de autor
      { lucrare: "lactat-ischemie", pentru: "Un lactat normal nu exclude ischemia: a întârziat diagnosticul." }
    ],
    // Aprobate de autor (02.01.2027): sursele capcanei cu eventrația.
    "ischemie/prezentare": [
      { lucrare: "ischemie-tromboza", pentru: "La 43% dintre cei 190 de pacienți, artera s-a astupat pe ateroscleroză, nu printr-un cheag venit din inimă; la ei, tratamentul a început mai târziu și au murit în spital mai mulți (76% față de 60%)." },
      { lucrare: "ischemie-biomarkeri", pentru: "Lactatul și D-dimerii pot crește și din alte cauze, deci nicio analiză nu ajunge singură: diagnosticul îl pune CT-ul cu contrast." }
    ],
    "ischemie/pereche": [
      { lucrare: "wses-ischemie", pentru: "Jumătate dintre ischemiile acute sunt date de embolii, de multe ori din fibrilația atrială." },
      { lucrare: "esc-fa", pentru: "Fibrilația atrială poate fi paroxistică, adică apare și dispare." },
      { lucrare: "ischemie-gastroenterita", pentru: "O pacientă tratată întâi pentru gastroenterită virală; CT-ul, făcut mai târziu, a arătat artera astupată." }  // aprobat de autor
    ],
    "anevrism": [
      { lucrare: "anevrism-confundat", pentru: "Cele mai frecvente confuzii sunt colica renală și infarctul. Masa pulsatilă a apărut la 45% dintre pacienți." },
      { lucrare: "nice-aorta", pentru: "Ecografie imediată la pat. Chirurgul vascular se anunță imediat dacă se vede anevrismul, dar și dacă ecografia nu este clară și suspiciunea rămâne. Lichidele se dau cu reținere." },
      { lucrare: "anevrism-lichide", pentru: "Nu există studii randomizate despre hipotensiunea permisivă în anevrismul rupt, deci recomandarea se bazează pe consensul experților." }
    ],
    "anevrism/pereche": [
      { lucrare: "anevrism-examen", pentru: "Palparea a găsit 91% dintre anevrisme la o talie sub 100 cm, dar doar 53% la o talie mai mare." },
      { lucrare: "nice-aorta", pentru: "Ruptura este mai probabilă după 60 de ani, la fumători și la hipertensivi." },
      { lucrare: "anevrism-litiaza", pentru: "Din 134 de pacienți cu anevrism dureros, 24 au primit întâi diagnosticul de pietre la rinichi. Cei 14 la care investigațiile au durat peste 5 ore au murit." },  // aprobat de autor
      { lucrare: "anevrism-hematurie", pentru: "Sângele în urină a apărut la 87% din 30 de pacienți cu anevrism rupt; când se vedea cu ochiul liber, a întârziat diagnosticul." }  // aprobat de autor
    ],
    "pneumotorax": [
      { lucrare: "nice-trauma", pentru: "Pneumotoraxul sufocant se decomprimă înainte de imagistică dacă pacientul este instabil sau respiră foarte greu; urmează drenul. La ceilalți, imagistica se face de urgență." }
    ],
    "hemotorax": [
      { lucrare: "toracotomie-debit", pentru: "Riscul de deces crește cu sângele pierdut; toracotomia este indicată la peste 1.500 ml." },
      { lucrare: "wses-torace", pentru: "Operația este indicată la instabilitate prin sângerare toracică, la peste 1.500 ml în 24 de ore sau la peste 200 ml pe oră, trei ore la rând, fără altă sursă de sângerare." },  // aprobat de autor
      { lucrare: "msd-hemotorax", pentru: "Un prag apropiat: peste 200 ml pe oră, timp de 2–4 ore, și instabilitatea." },  // aprobat de autor
      { lucrare: "dubla-cavitate", pentru: "Debitul de pe dren a indus în eroare la unii pacienți cu leziuni și în torace, și în abdomen." },
      { lucrare: "east-hemotorax", pentru: "Ghidul pentru drenajul hemotoraxului." }
    ],
    "fracturi-costale": [
      { lucrare: "east-analgezie", pentru: "Analgezia la traumatismul toracic închis: combinată sau epidurală." },
      { lucrare: "wses-coaste", pentru: "Când se discută fixarea chirurgicală: volet costal sau cel puțin 3 fracturi mult deplasate." }
    ],
    "contuzie-hepatica": [
      { lucrare: "wses-ficat", pentru: "Înainte de tratamentul fără operație se face mereu un CT cu contrast. Pacientul stabil se supraveghează, la nevoie la ATI; cel instabil, care nu răspunde la tratament, se operează." }  // aprobat de autor
    ],
    "toraco-abdominal": [
      { lucrare: "nice-trauma", pentru: "Decompresia și drenajul toracelui, apoi alegerea dintre CT și operație, după starea pacientului." },
      { lucrare: "wses-splina", pentru: "La pacientul instabil sau cu alte leziuni care cer operație, ruptura de splină se operează." }
    ],
    "plaga-toraco-abdominala": [
      { lucrare: "east-diafragm", pentru: "Pentru leziunea de diafragm, ghidul preferă laparoscopia în locul CT-ului." },
      { lucrare: "dubla-cavitate", pentru: "Ce cavitate se operează întâi și de ce hipotensiunea care persistă arată că sângerarea este în cealaltă." },
      { lucrare: "toraco-abdominal", pentru: "Debitul de pe dren și examenul abdomenului pot induce în eroare la plăgile toraco-abdominale." },
      { lucrare: "acr-plaga", pentru: "La o plagă doar a toracelui, CT-ul fără contrast poate ajunge. Dacă traiectul nu se știe, se preferă cel cu contrast." }   // aprobat de autor
    ],
    "infarct": [
      { lucrare: "esc-sca", pentru: "ECG în primele 10 minute de la primul contact medical; durerea epigastrică este echivalent de durere toracică." },
      { lucrare: "infarct-fara-durere", pentru: "Infarctele fără durere toracică au o mortalitate mai mare; se poate face ECG de rutină la triaj, la pacienții cu risc." },
      { lucrare: "statpearls-vd", pentru: "Infarctul de ventricul drept: hipotensiune, jugulare pline, plămâni curați, prudență la nitrați și la lichide." },
      { lucrare: "nitrati-vd", pentru: "O părere diferită: o meta-analiză nu a găsit mai multe reacții adverse la nitrați, cu dovezi de calitate foarte slabă." }
    ],
    "infarct/pereche": [
      { lucrare: "acc-sca", pentru: "Un prim ECG fără modificări nu exclude infarctul: se repetă, mai ales dacă simptomele continuă." },
      { lucrare: "infarct-fara-durere", pentru: "Din 4.667 de infarcte cu supradenivelare, 13% au venit fără durere în piept. Dintre aceștia, unul din zece avea durere în epigastru." }  // aprobat de autor
    ],
    "insuficienta-cardiaca": [
      { lucrare: "colecist-perete", pentru: "Peretele vezicular se îngroașă și în insuficiența cardiacă, ciroză sau hepatită, fără colecistită." },
      { lucrare: "colecist-ajr", pentru: "Cum deosebești cauzele de perete vezicular îngroșat la imagistică." },
      { lucrare: "lichide-ic", pentru: "Lichidele intravenoase au fost asociate cu evoluție mai proastă în insuficiența cardiacă decompensată (studiu observațional)." }
    ],
    "cetoacidoza": [
      { lucrare: "cetoacidoza-durere", pentru: "Durerea abdominală este frecventă și ține de severitatea acidozei. Dacă acidoza nu este severă sau durerea persistă după corectarea ei, se caută altă cauză." },
      { lucrare: "consens-cetoacidoza", pentru: "Criteriile de diagnostic și de severitate (glicemie, cetone, pH, bicarbonat, starea de conștiență), locul potrivit și tratamentul." }  // aprobat de autor
    ],
    "cetoacidoza/prezentare": [
      { lucrare: "cetoacidoza-durere", pentru: "Cetoacidoza poate imita un abdomen acut." }
    ],
    "pneumonie": [
      { lucrare: "torace-abdomen", pentru: "Pneumonia de bază poate imita colecistita sau apendicita, prin iritația pleurei și a diafragmului." },
      { lucrare: "radiografie-pneumonie", pentru: "Radiografia toracică a găsit mai puțin de jumătate dintre opacitățile văzute la CT." }
    ],
    "pneumonie/prezentare": [
      { lucrare: "torace-abdomen", pentru: "Un caz de pneumonie luată drept colecistită, cu vezica biliară normală la ecografie." }
    ],
    "enterocolita": [
      { lucrare: "yersinia", pentru: "Enterocolita cu Yersinia poate imita apendicita." },
      { lucrare: "idsa-diaree", pentru: "Ghidul pentru diareea infecțioasă: investigații, rehidratare și antibiotice." }
    ],
    "enterocolita/prezentare": [
      { lucrare: "ileocecita", pentru: "Ileocecita infecțioasă doare în fosa iliacă dreaptă, cu diaree puțină sau deloc; ecografia o deosebește de apendicită." }
    ],
    "enterocolita/pereche": [
      { lucrare: "crp-diaree", pentru: "CRP-ul crescut a recunoscut 79% dintre diareile bacteriene, deci o valoare mică nu exclude infecția." },  // aprobat de autor
      { lucrare: "wses-ischemie", pentru: "Durerea disproporționată față de examen este ischemie până la proba contrarie." }  // aprobat de autor
    ],
    "hepatita": [
      { lucrare: "acg-ficat", pentru: "Cum se interpretează transaminazele și bilirubina crescute." },
      { lucrare: "coledoc-transaminaze", pentru: "Transaminaze peste 500 au apărut la cam o treime dintre pacienții cu calculi în coledoc." },
      { lucrare: "coledoc-ecografie", pentru: "O ecografie negativă nu exclude calculii din coledoc." },
      { lucrare: "easl-ficat", pentru: "Insuficiența hepatică acută: tulburările de coagulare și de conștiență, primele măsuri, legătura cu un centru de transplant." }
    ],
    "colica-biliara": [
      { lucrare: "statpearls-litiaza", pentru: "Colica biliară: durere care cedează, fără febră, cu analize normale; de obicei nu cere internare." },
      { lucrare: "nice-litiaza", pentru: "La bănuiala de pietre în vezica biliară se fac și ecografia, și probele hepatice." },  // aprobat de autor
      { lucrare: "cochrane-colica", pentru: "Operația precoce a scăzut complicațiile din perioada de așteptare, dar dovada vine dintr-un singur studiu." },
      { lucrare: "colica-10-ani", pentru: "Aproape jumătate dintre pacienții veniți la urgență cu o colică nu au revenit și nu s-au operat în 5 ani." }
    ],
    "colica-biliara/pereche": [
      { lucrare: "ecg-abdomen", pentru: "Din 120 de pacienți veniți la urgență cu o durere abdominală nelămurită, 3 aveau supradenivelare de ST pe ECG." }  // aprobat de autor
    ],
    // Aprobate de autor (02.01.2027): alegerea surselor și frazele despre ele, la eventrație, diverticulită, icter obstructiv și angiocolită.
    "eventratie": [
      { lucrare: "wses-hernie", pentru: "Ghidul pentru herniile complicate ale peretelui abdominal, cu tot cu eventrațiile: la suspiciunea de strangulare se operează imediat." },
      { lucrare: "eventratie-urgenta", pentru: "O trecere în revistă a 73 de studii despre eventrația operată de urgență: decese la cam 4% (12 studii), reintervenții la 8% și complicații la 31% (câte 5 studii)." },
      { lucrare: "eventratie-registru", pentru: "În registrul danez al herniilor peretelui abdominal (ombilicale, epigastrice și eventrații), riscul de deces, de reintervenție și de reinternare a fost de 2 până la 15 ori mai mare la operația de urgență decât la cea programată." }
    ],
    "eventratie-reductibila": [
      { lucrare: "eventratie-asteptare", pentru: "Din 104 pacienți care au așteptat, 34 au ajuns la operație, 8 dintre ei de urgență, pentru că eventrația s-a blocat." },
      { lucrare: "eventratie-asteptare-sua", pentru: "Din 23.022 de pacienți neoperați, 1,2% au ajuns la operație de urgență în primul an și 2,6% în cinci ani." },
      { lucrare: "eventratie-asteptare-danemarca", pentru: "Dintre pacienții cu eventrație care au așteptat, 4% au avut nevoie de operație de urgență în cinci ani." },
      { lucrare: "eventratie-ct", pentru: "Riscul ca eventrația să se blocheze a fost mai mare când în sac era intestin subțire și când deschizătura era mai îngustă." }
    ],
    "diverticulita/simpla": [
      { lucrare: "wses-diverticulita", pentru: "Ghidul pentru urgențe: CT la bănuiala de diverticulită; la forma necomplicată, antibioticele nu sunt obligatorii la pacientul cu imunitate bună și fără semne de infecție generală, iar cel fără alte boli se poate trata acasă." },
      { lucrare: "dinamo", pentru: "Din 480 de pacienți cu o formă ușoară, tratați acasă, 3,3% dintre cei fără antibiotic au ajuns la internare, față de 5,8% dintre cei cu antibiotic." },
      { lucrare: "crp-diverticulita", pentru: "Un CRP de peste 150 mg/L a despărțit forma complicată de cea simplă, cu sensibilitate de 85% și specificitate de 65%." }
    ],
    "diverticulita/abces": [
      { lucrare: "wses-diverticulita", pentru: "Un abces de cel mult 4–5 cm se tratează întâi doar cu antibiotice; tratamentul nu reușește la cam 20% dintre pacienți. La cei cu abces, colonoscopia de mai târziu a găsit mai des un cancer." },
      { lucrare: "diverticulita-abces", pentru: "La 447 de pacienți cu abces, rezultatele au fost asemănătoare cu drenaj sau doar cu antibiotice. De la 3 cm, tratamentul a eșuat mai des, iar de la 5 cm a fost nevoie mai des de operație." },
      { lucrare: "diverticulita-ecografie", pentru: "Ecografia recunoaște diverticulita la 92,5% dintre pacienți, dar complicațiile doar la 58%, deci abcesul se caută la CT." }
    ],
    "diverticulita/peritonita": [
      { lucrare: "wses-diverticulita", pentru: "Peritonita generalizată se operează: Hartmann la pacientul instabil sau cu multe boli, rezecție cu anastomoză la cel stabil." },
      { lucrare: "ladies", pentru: "La pacienții stabili, sub 85 de ani și cu imunitate normală, rezecția cu anastomoză a fost preferabilă operației Hartmann: mai mulți au rămas fără stomă după un an." }
    ],
    "icter-obstructiv/litiaza": [
      { lucrare: "icter-adult", pentru: "Cum se caută cauza unui icter: bilirubina totală și directă, enzimele ficatului, INR-ul, apoi ecografia, CT-ul sau colangiografia prin rezonanță magnetică." },
      { lucrare: "coledoc-ecografie", pentru: "O ecografie negativă nu exclude calculii din coledoc." },
      { lucrare: "coledoc-transaminaze", pentru: "Transaminaze peste 500 au apărut la cam o treime dintre pacienții cu calculi în coledoc, deci singure nu înseamnă hepatită." },
      { lucrare: "asge-coledoc", pentru: "Ghidul pentru calculii din coledoc: când se bănuiesc și cum se extrag endoscopic." },
      { lucrare: "coledoc-operatie", pentru: "Operația deschisă și extragerea endoscopică au avut decese și complicații asemănătoare; după operație au rămas mai puțini calculi." }
    ],
    "icter-obstructiv/pancreas": [
      { lucrare: "icter-adult", pentru: "Cum se caută cauza unui icter, de la analize la imagini." },
      { lucrare: "drenaj-pancreas", pentru: "Drenajul de rutină înaintea operației a adus complicații grave la 74% dintre pacienți, față de 39% la operația făcută devreme. Studiul a cuprins doar pacienți cu bilirubina de cel mult 14,6 mg/dL." },
      { lucrare: "pancreas-olanda", pentru: "Ghidul olandez cere drenaj înaintea operației când bilirubina trece de 250 µmol/L, adică de 14,6 mg/dL." },
      { lucrare: "drenaj-stent-metalic", pentru: "Cu stent metalic, drenajul nu a mai fost mai riscant decât operația făcută devreme." }
    ],
    "icter-obstructiv/cale-biliara": [
      { lucrare: "easl-cale-biliara", pentru: "Ghidul european pentru colangiocarcinomul extrahepatic: diagnostic, clasificare și tratament." },
      { lucrare: "icter-adult", pentru: "Cum se caută cauza unui icter, de la analize la imagini." }
    ],
    "angiocolita/litiaza": [
      { lucrare: "tokyo-angiocolita", pentru: "Forma ușoară răspunde de obicei la antibiotice; cea medie cere drenaj precoce, iar cea severă, cât mai repede după primele măsuri." },
      { lucrare: "angiocolita-operatie", pentru: "La angiocolita severă, au murit 13 din 41 de pacienți operați de urgență și 4 din 41 cu drenaj endoscopic." },
      { lucrare: "charcot", pentru: "Triada febră, icter și durere apare doar la 36% dintre pacienții cu angiocolită: când există, ajută mult, dar lipsa ei nu exclude boala." }
    ],
    "angiocolita/tumora": [
      { lucrare: "angiocolita-tumora", pentru: "Drenajul endoscopic a funcționat la fel de bine la blocajul printr-o tumoră și la cel benign: 94% și 96% dintre pacienți s-au ameliorat." },
      { lucrare: "tokyo-angiocolita", pentru: "Cauza se tratează după ce starea generală s-a îmbunătățit; întâi se golește bila." }
    ],
    "hernie-reductibila": [
      { lucrare: "herniasurge", pentru: "Herniile cu simptome se operează programat; la bărbații cu simptome minime, supravegherea este acceptabilă." },
      { lucrare: "asteptare-hernie", pentru: "Încarcerarea a fost rară la bărbații supravegheați: 1,8 la 1.000 de pacienți pe an." },
      { lucrare: "asteptare-hernie-lung", pentru: "Cei mai mulți ajung totuși la operație, de obicei din cauza durerii." }
    ],
    "contuzie-perete": [
      { lucrare: "cochrane-ecografie", pentru: "O ecografie negativă nu exclude o leziune abdominală și trebuie verificată, de exemplu prin CT." },
      { lucrare: "ct-negativ", pentru: "După un CT abdominal normal, valoarea predictivă negativă a fost de 99,63%, deci internarea pentru supraveghere nu a adus beneficii." },
      { lucrare: "acep-abdomen", pentru: "Ghid pentru urgențe, care discută și externarea după un CT negativ." },
      { lucrare: "nativ-trauma", pentru: "Fără contrast se văd hematoame, uneori chiar mai bine decât cu el, dar autorii nu recomandă CT-ul fără contrast singur." }   // aprobat de autor
    ]
  },

  // Sursele unui pacient din debriefing: cele ale prezentării mai puțin tipice, apoi cele ale lecției. O lucrare apare o singură dată.
  ale(id, forma, prezentare) {
    const lista = (prezentare ? this.cazuri[id + (prezentare === "pereche" ? "/pereche" : "/prezentare")] || [] : []).concat(this.cazuri[forma ? id + "/" + forma : id] || []);
    const dupaLucrare = new Map();
    lista.forEach((x) => {
      const y = dupaLucrare.get(x.lucrare);
      dupaLucrare.set(x.lucrare, { lucrare: x.lucrare, pentru: y ? y.pentru + " " + x.pentru : x.pentru });
    });
    return [...dupaLucrare.values()].map((x) => Object.assign({ pentru: x.pentru }, this.lucrari[x.lucrare]));
  }
};

if (typeof module !== "undefined") module.exports = SURSE;
