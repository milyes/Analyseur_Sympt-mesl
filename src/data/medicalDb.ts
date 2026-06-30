import { SymptomEntry } from '../types';

export const MEDICAL_DATABASE: SymptomEntry[] = [
  {
    id: 'influenza',
    nameFr: 'Grippe / État grippal',
    nameEn: 'Flu / Influenza-like Illness',
    keywords: [
      'fièvre', 'fievre', 'courbatures', 'frissons', 'toux', 'fatigue', 'grippe', 'gripe',
      'fever', 'chills', 'cough', 'ache', 'flu', 'shivering', 'exhaustion'
    ],
    causesFr: 'Infection virale due aux virus influenza, affectant les voies respiratoires.',
    causesEn: 'Viral infection caused by influenza viruses, affecting the respiratory tract.',
    adviceFr: 'Reposez-vous, hydratez-vous abondamment (eau, bouillons). Prenez du paracétamol en cas de fièvre si toléré. Surveillez la température.',
    adviceEn: 'Rest, hydrate abundantly (water, broths). Take acetaminophen (paracetamol) for fever if tolerated. Monitor body temperature.',
    severity: 'medium',
    categoryFr: 'Respiratoire / Infectieux',
    categoryEn: 'Respiratory / Infectious'
  },
  {
    id: 'migraine',
    nameFr: 'Migraine / Céphalée de tension',
    nameEn: 'Migraine / Tension Headache',
    keywords: [
      'tête', 'tete', 'mal de crane', 'migraine', 'céphalée', 'tempe', 'front',
      'headache', 'head', 'migraine', 'throbbing', 'temple', 'forehead'
    ],
    causesFr: 'Dilatation des vaisseaux sanguins cérébraux, fatigue, stress, déshydratation, ou stimuli visuels/sensoriels.',
    causesEn: 'Brain blood vessel dilation, fatigue, stress, dehydration, or visual/sensory triggers.',
    adviceFr: 'Installez-vous dans une pièce calme et sombre. Hydratez-vous. Appliquez une compresse froide sur le front. Prenez un antalgique léger.',
    adviceEn: 'Rest in a quiet, dark room. Hydrate. Apply a cold compress to your forehead. Take a mild pain reliever if suitable.',
    severity: 'low',
    categoryFr: 'Neurologique',
    categoryEn: 'Neurological'
  },
  {
    id: 'cardiac_emergency',
    nameFr: 'Alerte Cardiovasculaire / Infarctus suspecté',
    nameEn: 'Cardiovascular Alert / Suspected Heart Attack',
    keywords: [
      'poitrine', 'douleur poitrine', 'bras gauche', 'machoire', 'bras', 'serrer', 'oppression', 'essoufflement',
      'chest', 'chest pain', 'left arm', 'jaw', 'tightness', 'crushing pain', 'breathlessness', 'shortness of breath'
    ],
    causesFr: 'Obstruction d\'une artère coronaire (Infarctus du myocarde), nécessitant une prise en charge médicale immédiate.',
    causesEn: 'Obstruction of a coronary artery (Myocardial Infarction), requiring immediate emergency medical care.',
    adviceFr: '⚠️ URGENCE ABSOLUE. Appelez immédiatement le SAMU (15 ou 112) ou les urgences (911). Ne faites aucun effort physique. Asseyez-vous bien droit.',
    adviceEn: '⚠️ CRITICAL EMERGENCY. Call emergency services (911, 112, or 15) immediately. Do not perform any physical activity. Sit upright and wait for help.',
    severity: 'critical',
    categoryFr: 'Cardiovasculaire (Urgent)',
    categoryEn: 'Cardiovascular (Urgent)'
  },
  {
    id: 'stroke_emergency',
    nameFr: 'Alerte AVC (Accident Vasculaire Cérébral) suspecté',
    nameEn: 'Suspected Stroke / Cerebrovascular Accident Alert',
    keywords: [
      'paralysie', 'paralysé', 'visage', 'bouche', 'engourdi', 'mots', 'parler', 'vision', 'faiblesse d\'un côté',
      'numbness', 'face droop', 'slurred speech', 'arm weakness', 'stroke', 'paralysis', 'half body', 'avc'
    ],
    causesFr: 'Interruption de la circulation sanguine dans une partie du cerveau, par caillot ou saignement.',
    causesEn: 'Interruption of blood flow to a part of the brain, caused by a blood clot or bleeding.',
    adviceFr: '⚠️ URGENCE VITALE. Appliquez la méthode FAST (Visage, Bras, Parole, Temps). Appelez immédiatement le SAMU (15/112) ou le 911. Notez l\'heure des premiers symptômes.',
    adviceEn: '⚠️ CRITICAL EMERGENCY. Apply the FAST protocol (Face drooping, Arm weakness, Speech difficulty, Time to call). Call emergency services (911 or 112) immediately. Note the time symptoms started.',
    severity: 'critical',
    categoryFr: 'Neurologique (Urgent)',
    categoryEn: 'Neurological (Urgent)'
  },
  {
    id: 'gastroenteritis',
    nameFr: 'Gastro-entérite',
    nameEn: 'Gastroenteritis (Stomach Flu)',
    keywords: [
      'ventre', 'vomir', 'diarrhée', 'diarrhee', 'nausea', 'nausée', 'nausee', 'vomissement', 'estomac', 'crampes ventre',
      'stomach', 'vomit', 'diarrhea', 'nausea', 'stomach ache', 'cramps', 'belly', 'gut'
    ],
    causesFr: 'Infection virale ou bactérienne de l\'estomac et des intestins (généralement bénigne mais contagieuse).',
    causesEn: 'Viral or bacterial infection of the stomach and intestines (usually self-limiting but highly contagious).',
    adviceFr: 'Hydratez-vous régulièrement avec des solutions de réhydratation ou de l\'eau salée/sucrée en petites gorgées. Alimentation légère (riz, bananes, compotes). Lavez-vous les mains régulièrement.',
    adviceEn: 'Hydrate frequently with rehydration solutions or salted/sweetened water in small sips. Stick to a bland diet (rice, bananas, applesauce). Wash hands thoroughly.',
    severity: 'medium',
    categoryFr: 'Gastro-intestinal',
    categoryEn: 'Gastrointestinal'
  },
  {
    id: 'angina',
    nameFr: 'Angine / Pharyngite (Maux de gorge)',
    nameEn: 'Sore Throat / Tonsillitis',
    keywords: [
      'gorge', 'avaler', 'déglutition', 'amygdales', 'maux de gorge', 'voix enrouée',
      'throat', 'swallow', 'sore throat', 'tonsils', 'hoarse'
    ],
    causesFr: 'Infection des amygdales ou du pharynx, d\'origine virale (80% des cas) ou bactérienne (streptocoque).',
    causesEn: 'Infection of the tonsils or pharynx, mostly viral (80% of cases) or bacterial (streptococcus).',
    adviceFr: 'Buvez des boissons chaudes avec du miel. Faites des gargarismes à l\'eau salée. Évitez les atmosphères sèches ou enfumées. Consultez un médecin pour un test rapide d\'angine (TROD).',
    adviceEn: 'Drink warm beverages with honey. Gargle with warm salt water. Avoid dry or smoky environments. Consider seeing a doctor for a rapid strep test.',
    severity: 'low',
    categoryFr: 'ORL / Respiratoire',
    categoryEn: 'ENT / Respiratory'
  },
  {
    id: 'allergy',
    nameFr: 'Allergie saisonnière / Rhume des foins',
    nameEn: 'Seasonal Allergy / Hay Fever',
    keywords: [
      'éternuer', 'eternuer', 'yeux qui piquent', 'pollen', 'nez qui coule', 'rhinite', 'allergie',
      'sneeze', 'sneezing', 'itchy eyes', 'pollen', 'runny nose', 'allergy', 'allergies'
    ],
    causesFr: 'Réaction immunitaire excessive au pollen de plantes, d\'arbres ou d\'herbacées.',
    causesEn: 'Overactive immune reaction to environmental pollens from grasses, trees, or weeds.',
    adviceFr: 'Rincez-vous le nez à l\'eau de mer ou sérum physiologique. Évitez d\'ouvrir les fenêtres en milieu de journée. Prenez un antihistaminique sur avis médical.',
    adviceEn: 'Rinse nasal passages with saline solution. Avoid opening windows during high pollen count periods. Consider antihistamines under medical advice.',
    severity: 'low',
    categoryFr: 'Immunitaire',
    categoryEn: 'Immune'
  },
  {
    id: 'urinary_infection',
    nameFr: 'Infection urinaire / Cystite',
    nameEn: 'Urinary Tract Infection (UTI) / Cystitis',
    keywords: [
      'brûlure pipi', 'brulure uriner', 'uriner', 'pipi fréquent', 'vessie', 'cystite',
      'burning urination', 'urinary', 'frequent urination', 'bladder', 'uti', 'cystitis'
    ],
    causesFr: 'Colonisation de la vessie par des bactéries (généralement Escherichia coli) remontant l\'urètre.',
    causesEn: 'Colonization of the bladder by bacteria (usually Escherichia coli) travelling up the urethra.',
    adviceFr: 'Buvez énormément d\'eau pour éliminer les bactéries. N\'attendez pas pour aller uriner. Consultez un médecin rapidement pour obtenir une prescription d\'antibiotiques appropriés.',
    adviceEn: 'Drink plenty of water to flush out bacteria. Do not delay urination. See a physician promptly for a urinalysis and appropriate antibiotics.',
    severity: 'medium',
    categoryFr: 'Urologique',
    categoryEn: 'Urological'
  },
  {
    id: 'sprain',
    nameFr: 'Entorse / Foulure',
    nameEn: 'Sprain / Strain',
    keywords: [
      'cheville', 'poignet', 'foulure', 'entorse', 'gonflé', 'articulation', 'tombé',
      'ankle', 'wrist', 'sprain', 'strain', 'swollen joint', 'ligament'
    ],
    causesFr: 'Étirement ou déchirure d\'un ligament suite à un faux mouvement ou un traumatisme.',
    causesEn: 'Stretching or tearing of a ligament due to a sudden twist, fall, or impact.',
    adviceFr: 'Appliquez le protocole RICE : Repos (Rest), Glace (Ice), Compression, Élévation. Évitez de prendre appui sur l\'articulation douloureuse.',
    adviceEn: 'Follow the RICE protocol: Rest, Ice, Compression, Elevation. Avoid putting weight on the injured joint.',
    severity: 'low',
    categoryFr: 'Traumatologie',
    categoryEn: 'Traumatology'
  },
  {
    id: 'heatstroke',
    nameFr: 'Insolation / Coup de chaleur',
    nameEn: 'Heatstroke / Heat Exhaustion',
    keywords: [
      'soleil', 'chaleur', 'insolation', 'deshydratation', 'soif', 'vertige chaud', 'peau seche',
      'sunstroke', 'heatstroke', 'dehydration', 'heat exhaustion', 'thirst', 'dizzy heat', 'dry skin'
    ],
    causesFr: 'Exposition prolongée au soleil ou à une forte chaleur, épuisant les capacités de thermorégulation du corps.',
    causesEn: 'Prolonged exposure to direct sunlight or high temperatures, exceeding the body\'s thermoregulation capacity.',
    adviceFr: 'Placez la personne à l\'ombre et au frais. Donnez-lui de l\'eau fraîche à boire en petites gorgées. Humidifiez sa peau et ventilez-la. Appelez les secours si confusion.',
    adviceEn: 'Move the person to a cool, shaded area. Give them cool water to sip in small quantities. Spray skin with water and fan them. Call emergency services if confused.',
    severity: 'high',
    categoryFr: 'Environnemental',
    categoryEn: 'Environmental'
  }
];

export const DEFAULT_FALLBACK: SymptomEntry = {
  id: 'unknown',
  nameFr: 'Symptômes non identifiés spécifiquement',
  nameEn: 'Unidentified Symptoms',
  keywords: [],
  causesFr: 'Les détails saisis ne correspondent pas à une entrée spécifique de notre base de données locale.',
  causesEn: 'The details provided do not match a specific entry in our local database.',
  adviceFr: 'Veuillez décrire vos symptômes plus précisément ou avec d\'autres mots clés. En cas de doute ou de persistance, consultez un professionnel de santé.',
  adviceEn: 'Please describe your symptoms more precisely or use other keywords. If in doubt or symptoms persist, consult a healthcare professional.',
  severity: 'low',
  categoryFr: 'Inconnu',
  categoryEn: 'Unknown'
};
