import type { DiseaseInfo } from './plantVillageData';

/**
 * Official 38-Class Leaf Disease Taxonomy (exact Colab training order from class_names_16925c0c.json)
 */
export const OFFICIAL_LEAF_CLASSES_38: string[] = [
  'Apple___Apple_scab',
  'Apple___Black_rot',
  'Apple___Cedar_apple_rust',
  'Apple___healthy',
  'Blueberry___healthy',
  'Cherry_(including_sour)___Powdery_mildew',
  'Cherry_(including_sour)___healthy',
  'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot',
  'Corn_(maize)___Common_rust_',
  'Corn_(maize)___Northern_Leaf_Blight',
  'Corn_(maize)___healthy',
  'Grape___Black_rot',
  'Grape___Esca_(Black_Measles)',
  'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)',
  'Grape___healthy',
  'Orange___Haunglongbing_(Citrus_greening)',
  'Peach___Bacterial_spot',
  'Peach___healthy',
  'Pepper,_bell___Bacterial_spot',
  'Pepper,_bell___healthy',
  'Potato___Early_blight',
  'Potato___Late_blight',
  'Potato___healthy',
  'Raspberry___healthy',
  'Soybean___healthy',
  'Squash___Powdery_mildew',
  'Strawberry___Leaf_scorch',
  'Strawberry___healthy',
  'Tomato___Bacterial_spot',
  'Tomato___Early_blight',
  'Tomato___Late_blight',
  'Tomato___Leaf_Mold',
  'Tomato___Septoria_leaf_spot',
  'Tomato___Spider_mites Two-spotted_spider_mite',
  'Tomato___Target_Spot',
  'Tomato___Tomato_Yellow_Leaf_Curl_Virus',
  'Tomato___Tomato_mosaic_virus',
  'Tomato___healthy',
];

/**
 * Official 28-Class Fruit & Vegetable Fresh/Rotten Taxonomy
 * Exact Colab MobileNetV2 training order from class_names_003506d6.json
 */
export const OFFICIAL_FRUIT_VEG_CLASSES_28: string[] = [
  'Apple__Healthy',
  'Apple__Rotten',
  'Banana__Healthy',
  'Banana__Rotten',
  'Bellpepper__Healthy',
  'Bellpepper__Rotten',
  'Carrot__Healthy',
  'Carrot__Rotten',
  'Cucumber__Healthy',
  'Cucumber__Rotten',
  'Grape__Healthy',
  'Grape__Rotten',
  'Guava__Healthy',
  'Guava__Rotten',
  'Jujube__Healthy',
  'Jujube__Rotten',
  'Mango__Healthy',
  'Mango__Rotten',
  'Orange__Healthy',
  'Orange__Rotten',
  'Pomegranate__Healthy',
  'Pomegranate__Rotten',
  'Potato__Healthy',
  'Potato__Rotten',
  'Strawberry__Healthy',
  'Strawberry__Rotten',
  'Tomato__Healthy',
  'Tomato__Rotten',
];

interface ProduceGuidance {
  displayCrop: string;
  hindiCrop: string;
  kind: 'Fruit' | 'Vegetable';
  rottenPathogen: DiseaseInfo['pathogen'];
  rottenScientific: string;
  rottenSymptoms: string[];
  healthySymptoms: string[];
  chemicalPostHarvest: string[];
  organicPostHarvest: string[];
  storageAdvice: string;
  wateringAdvice: string;
  spreadConditions: string;
}

const PRODUCE_GUIDANCE: Record<string, ProduceGuidance> = {
  Apple: {
    displayCrop: 'Apple',
    hindiCrop: 'सेब',
    kind: 'Fruit',
    rottenPathogen: 'Fungus',
    rottenScientific: 'Penicillium expansum / Botryosphaeria obtusa',
    rottenSymptoms: [
      'Soft sunken brown to black bruised rot patches on apple skin',
      'Blue-green or white powdery mold sporulation near stem or bruised tissue',
      'Sour musty odor and watery internal flesh breakdown',
    ],
    healthySymptoms: [
      'Firm, glossy apple skin free of sunken rot, bruising, or mold colonies',
      'Crisp uniform color and intact calyx and stem basin',
    ],
    chemicalPostHarvest: [
      'Pre-harvest protective spray of Captan 50 WP @ 2g/L or Carbendazim 50 WP @ 1g/L (observe 14-day PHI)',
      'Discard decayed fruits immediately and sanitize cold-store crates with 1% sodium hypochlorite',
    ],
    organicPostHarvest: [
      'Post-harvest warm water wash (45°C for 2 min) followed by thorough air drying',
      'Store in ventilated crates at 0–2°C and 90% RH away from ethylene-damaged fruit',
    ],
    storageAdvice: 'Sort out bruised apples before grading; store healthy lots at 0–2°C with steady airflow.',
    wateringAdvice: 'Avoid heavy irrigation right before harvest to prevent fruit cracking and storage rot.',
    spreadConditions: 'Mechanical bruising during picking combined with warm humid storage (>15°C)',
  },
  Banana: {
    displayCrop: 'Banana',
    hindiCrop: 'केला',
    kind: 'Fruit',
    rottenPathogen: 'Fungus',
    rottenScientific: 'Colletotrichum musae (Anthracnose / Crown Rot)',
    rottenSymptoms: [
      'Sunken dark brown to black spreading spots across banana peel and crown',
      'Soft, mushy pulp with salmon-pink or greyish fungal growth at finger tips',
      'Rapid premature blackening and splitting of ripe fingers',
    ],
    healthySymptoms: [
      'Clean, blemish-free green or golden-yellow banana fingers with firm crown',
      'No sunken dark Anthracnose patches or soft tip decay',
    ],
    chemicalPostHarvest: [
      'Pre-harvest bunch spray of Propiconazole 25 EC @ 1ml/L or Azoxystrobin 23 SC @ 1ml/L before sleeving',
      'Post-harvest crown dip in Thiabendazole or alum solution (1%) per ICAR-NRCB norms',
    ],
    organicPostHarvest: [
      'Wash cut crowns in clean chlorinated water (100 ppm) and air-dry completely before packing',
      'Use perforated polythene bunch covers during field development to prevent peel scarring',
    ],
    storageAdvice: 'Store bananas at 13–14°C; never refrigerate below 12°C to avoid chilling blackening.',
    wateringAdvice: 'Maintain steady drip irrigation; stop excess irrigation 7 days prior to bunch harvest.',
    spreadConditions: 'High humidity (>85%), warm storage (>25°C), and latex/bruise injury during transport',
  },
  Bellpepper: {
    displayCrop: 'Bell Pepper',
    hindiCrop: 'शिमला मिर्च',
    kind: 'Vegetable',
    rottenPathogen: 'Bacteria',
    rottenScientific: 'Pectobacterium carotovorum / Colletotrichum capsici',
    rottenSymptoms: [
      'Water-soaked sunken soft rot lesions on fruit walls with collapsed skin',
      'Dark concentric Anthracnose rings or foul-smelling bacterial ooze',
      'Tissue softening around calyx and blossom end',
    ],
    healthySymptoms: [
      'Glossy, firm bell pepper skin with bright uniform color and crisp walls',
      'Clean green calyx with no water-soaked patches or blossom-end decay',
    ],
    chemicalPostHarvest: [
      'Field spray of Copper Oxychloride 50 WP @ 2.5g/L + Streptocycline @ 0.1g/L during wet spells',
      'Apply foliar Calcium Nitrate @ 5g/L to prevent blossom-end rot weakening',
    ],
    organicPostHarvest: [
      'Harvest dry fruits using clean shears; avoid washing in stagnant water tanks',
      'Apply Pseudomonas fluorescens @ 5g/L in field to suppress soft-rot bacteria',
    ],
    storageAdvice: 'Keep harvested capsicum dry in ventilated crates at 7–10°C and 90% RH.',
    wateringAdvice: 'Use uniform drip irrigation to avoid moisture swings that trigger blossom-end rot.',
    spreadConditions: 'Warm wet harvest conditions (>24°C), insect punctures, and wet packing crates',
  },
  Carrot: {
    displayCrop: 'Carrot',
    hindiCrop: 'गाजर',
    kind: 'Vegetable',
    rottenPathogen: 'Fungus',
    rottenScientific: 'Sclerotinia sclerotiorum / Pectobacterium soft rot',
    rottenSymptoms: [
      'Watery soft mushy decay on carrot roots with white cottony mold or black sclerotia',
      'Dark sunken black rot rings at crown or root tips',
      'Slippery skin breakdown and pungent fermented odor',
    ],
    healthySymptoms: [
      'Firm, crisp bright-orange roots with smooth skin and intact shoulder',
      'Zero soft watery patches, white mold mycelium, or dark crown rot',
    ],
    chemicalPostHarvest: [
      'Ensure clean pre-harvest drainage; drench field beds with Carbendazim @ 1g/L only if Sclerotinia history exists',
      'Cull cracked or bruised roots immediately before washing and cold storage',
    ],
    organicPostHarvest: [
      'Apply Trichoderma viride @ 2.5 kg/acre mixed with FYM into raised seedbeds before sowing',
      'Hydro-cool freshly washed carrots rapidly to 1–2°C and keep surface free of standing water',
    ],
    storageAdvice: 'Trim leafy tops close to the crown and store at 0–2°C with high humidity and clean airflow.',
    wateringAdvice: 'Avoid waterlogging and stop irrigation 4–5 days before lifting carrots from sandy-loam beds.',
    spreadConditions: 'Wet compacted soils, mechanical harvest bruises, and warm unventilated sacks',
  },
  Cucumber: {
    displayCrop: 'Cucumber',
    hindiCrop: 'खीरा',
    kind: 'Vegetable',
    rottenPathogen: 'Oomycete',
    rottenScientific: 'Pythium aphanidermatum (Cottony Leak) / Bacterial Soft Rot',
    rottenSymptoms: [
      'Water-soaked dark green mushy patches rapidly expanding on fruit skin',
      'Fluffy white cottony mold growth on wet fruit surface',
      'Collapsed watery flesh with sour decay smell',
    ],
    healthySymptoms: [
      'Firm, crisp dark-green cucumber skin with even texture and turgid ends',
      'No watery spots, yellowing, shriveling, or fungal mycelium',
    ],
    chemicalPostHarvest: [
      'Keep fruits off wet soil using trellises or straw mulch; apply Mancozeb 75 WP @ 2g/L in rainy weather',
      'Separate any bruised or soft fruit immediately to protect healthy crates',
    ],
    organicPostHarvest: [
      'Spray Trichoderma harzianum @ 5g/L on vine base and mulch beds to block soil-borne Pythium splash',
      'Handle gently during harvest and cool promptly to 10–12°C',
    ],
    storageAdvice: 'Store cucumbers at 10–12°C (avoid below 8°C chilling injury) in clean perforated trays.',
    wateringAdvice: 'Irrigate via morning drip only so vines and resting fruits stay dry.',
    spreadConditions: 'Soil contact on wet beds, warm humid packing rooms (>22°C), and skin abrasion',
  },
  Grape: {
    displayCrop: 'Grape',
    hindiCrop: 'अंगूर',
    kind: 'Fruit',
    rottenPathogen: 'Fungus',
    rottenScientific: 'Botrytis cinerea (Gray Mold) / Aspergillus Berry Rot',
    rottenSymptoms: [
      'Soft split or shriveled berries covered in gray-brown velvety mold',
      'Leaky sticky juice attracting fruit flies and spreading rot across tight clusters',
      'Dark sunken berry blemishes and stem browning',
    ],
    healthySymptoms: [
      'Plump, firm grape berries firmly attached to fresh green rachis stems',
      'Natural waxy bloom intact with zero cracking, mold, or juice leakage',
    ],
    chemicalPostHarvest: [
      'Pre-harvest canopy spray of Azoxystrobin 23 SC @ 1ml/L or Iprodione per ICAR-NRCG schedule (respect PHI)',
      'Use standard SO2 dual-release pads inside export cartons during cold storage',
    ],
    organicPostHarvest: [
      'Thin overcrowded clusters and remove basal leaves around bunches for airflow',
      'Trim decayed berries with sanitized scissors before packing and pre-cool to 0–1°C within 6 hours',
    ],
    storageAdvice: 'Pre-cool immediately after harvest and store at 0°C and 90–95% RH.',
    wateringAdvice: 'Cut irrigation gradually during veraison/ripening to prevent berry cracking.',
    spreadConditions: 'Unseasonal rain near maturity, compact clusters, and warm delayed cooling',
  },
  Guava: {
    displayCrop: 'Guava',
    hindiCrop: 'अमरूद',
    kind: 'Fruit',
    rottenPathogen: 'Fungus',
    rottenScientific: 'Colletotrichum gloeosporioides (Anthracnose / Fruit Rot)',
    rottenSymptoms: [
      'Dark brown to black circular sunken spots with concentric rings on guava skin',
      'Soft watery breakdown of underlying pulp and pink spore masses in humid air',
      'Premature fruit drop and mummified dark patches',
    ],
    healthySymptoms: [
      'Smooth, firm light-green to pale-yellow guava skin with fresh aroma',
      'No sunken dark Anthracnose rings, fruit-fly punctures, or soft rot spots',
    ],
    chemicalPostHarvest: [
      'Pre-harvest spray of Carbendazim 50 WP @ 1g/L or Copper Oxychloride @ 2.5g/L at 15-day intervals before ripening',
      'Install methyl-eugenol fruit fly traps @ 10/acre to block entry wounds',
    ],
    organicPostHarvest: [
      'Bag developing fruits with perforated newspaper/non-woven bags 30 days before harvest',
      'Collect and bury fallen rotten fruits away from the orchard floor',
    ],
    storageAdvice: 'Harvest at color-break stage in cushioned crates and store at 8–10°C.',
    wateringAdvice: 'Maintain light regular irrigation during fruit sizing; avoid standing water around trunk.',
    spreadConditions: 'Monsoon humidity (>80% RH), fruit fly stings, and overcrowded tree canopies',
  },
  Jujube: {
    displayCrop: 'Jujube (Ber)',
    hindiCrop: 'बेर',
    kind: 'Fruit',
    rottenPathogen: 'Fungus',
    rottenScientific: 'Alternaria / Phoma Fruit Rot & Powdery Mildew',
    rottenSymptoms: [
      'Dark brown to black sunken lesions starting near stem end or skin punctures',
      'Wrinkled, soft rotting flesh with whitish-gray fungal coating',
      'Internal larval tunneling or brown decay spots from fruit fly damage',
    ],
    healthySymptoms: [
      'Crisp, glossy green-yellow to golden-brown ber skin free of spots or shriveling',
      'Firm juicy pulp without fungal blemishes or insect punctures',
    ],
    chemicalPostHarvest: [
      'Pre-harvest protective spray of Mancozeb 75 WP @ 2g/L or Wettable Sulphur @ 2g/L (stop 14 days before picking)',
      'Control ber fruit fly during pea-sized fruit stage using pheromone traps and bait sprays',
    ],
    organicPostHarvest: [
      'Spray Neem Oil 1500 ppm @ 3ml/L during early fruiting and remove mummified fruits from branches',
      'Sort out punctured fruits immediately and pack healthy ber in ventilated corrugated boxes',
    ],
    storageAdvice: 'Store harvested jujube (ber) at 5–7°C in dry perforated liners for up to 2 weeks.',
    wateringAdvice: 'Provide light irrigation at fruit development; stop watering 10 days before harvest for better sweetness.',
    spreadConditions: 'Winter dew/fog humidity, fruit fly oviposition wounds, and warm heaped storage',
  },
  Mango: {
    displayCrop: 'Mango',
    hindiCrop: 'आम',
    kind: 'Fruit',
    rottenPathogen: 'Fungus',
    rottenScientific: 'Colletotrichum gloeosporioides (Anthracnose) / Stem-End Rot',
    rottenSymptoms: [
      'Expanding black sunken blotches across ripening mango skin',
      'Dark soft rot advancing downward from the stem attachment (Stem-End Rot)',
      'Sour watery flesh degradation beneath dark peel patches',
    ],
    healthySymptoms: [
      'Clean, firm mango skin with vibrant green-yellow blush and intact 1 cm pedicel',
      'No black Anthracnose tear-streaks, sap burn, or stem-end softening',
    ],
    chemicalPostHarvest: [
      'Pre-harvest spray of Carbendazim 50 WP @ 1g/L or Azoxystrobin 23 SC @ 1ml/L 15 days before harvest',
      'Harvest with 1–2 cm stalk attached to prevent sap burn and stem-end pathogen entry',
    ],
    organicPostHarvest: [
      'ICAR hot-water dip treatment (52°C for 5 minutes) immediately after harvest, then shade-dry',
      'Use fruit bagging on high-value orchards and ripen in clean ethylene-controlled ventilated chambers',
    ],
    storageAdvice: 'Store mature green mangoes at 12–13°C; avoid chilling below 10°C.',
    wateringAdvice: 'Stop orchard irrigation 10–15 days prior to harvesting to extend shelf life.',
    spreadConditions: 'Pre-harvest showers, warm ripening heat (>28°C), and stem-less picking wounds',
  },
  Orange: {
    displayCrop: 'Orange',
    hindiCrop: 'संतरा',
    kind: 'Fruit',
    rottenPathogen: 'Fungus',
    rottenScientific: 'Penicillium digitatum (Green Mold) / P. italicum (Blue Mold)',
    rottenSymptoms: [
      'Soft water-soaked pale area on citrus rind rapidly turning white then dusty green or blue',
      'Powdery mold spores easily transferring to neighboring fruits in crates',
      'Collapsed sour-smelling fruit with wrinkled rind',
    ],
    healthySymptoms: [
      'Firm, bright-orange dimpled citrus rind with intact green button calyx',
      'Zero soft watery spots, white/green spore colonies, or rind splits',
    ],
    chemicalPostHarvest: [
      'Clip fruits cleanly with blunt citrus clippers (never pull) to prevent rind tearing',
      'Sanitize packhouse wash lines and apply ICAR-CCRI approved wax coating with food-grade fungicide where required',
    ],
    organicPostHarvest: [
      'Dip harvested fruits in 2–3% food-grade sodium bicarbonate (baking soda) solution for 2 minutes and air-dry',
      'Discard any punctured or moldy fruit immediately before it contaminates the whole lot',
    ],
    storageAdvice: 'Store oranges at 5–8°C with 85–90% RH and strong air circulation.',
    wateringAdvice: 'Avoid sudden heavy irrigation after dry spells to prevent rind splitting.',
    spreadConditions: 'Rind scratches during picking, high humidity, and spore dust in reused wooden crates',
  },
  Pomegranate: {
    displayCrop: 'Pomegranate',
    hindiCrop: 'अनार',
    kind: 'Fruit',
    rottenPathogen: 'Bacteria',
    rottenScientific: 'Xanthomonas axonopodis (Bacterial Blight) / Alternaria Heart Rot',
    rottenSymptoms: [
      'Dark oily cracked lesions or blackened leathery patches on pomegranate rind',
      'Internal aril browning and dry/soft rot inside the crown cavity',
      'Fruit splitting with secondary fungal mold along cracks',
    ],
    healthySymptoms: [
      'Glossy, crack-free red-pink leathery rind with clean dry calyx crown',
      'No oily dark blight spots, splits, or soft sunken decay patches',
    ],
    chemicalPostHarvest: [
      'Field schedule of Copper Oxychloride 50 WP @ 2.5g/L + Bronopol/Streptocycline per ICAR-NRCP guidelines',
      'Cull cracked or blighted fruits strictly before grading and cold storage',
    ],
    organicPostHarvest: [
      'Prune and burn infected twigs; keep orchard floor clean and apply Bordeaux paste on pruned cuts',
      'Store dry graded fruits in ventilated cartons at 5–7°C to prevent crown mold',
    ],
    storageAdvice: 'Keep harvested pomegranates dry at 5–7°C and 90% RH; avoid wet surface condensation.',
    wateringAdvice: 'Maintain even drip moisture with foliar Boron/Calcium to prevent fruit cracking.',
    spreadConditions: 'Rain splash during fruit development, high humidity, and fruit cracking',
  },
  Potato: {
    displayCrop: 'Potato',
    hindiCrop: 'आलू',
    kind: 'Vegetable',
    rottenPathogen: 'Bacteria',
    rottenScientific: 'Pectobacterium (Soft Rot) / Phytophthora Tuber Blight',
    rottenSymptoms: [
      'Dark sunken purplish-brown blotches on tuber skin with reddish-brown granular flesh beneath',
      'Mushy cream-colored oozing bacterial soft rot with strong foul odor',
      'Dry wrinkled fungal rot pockets during storage',
    ],
    healthySymptoms: [
      'Firm, smooth skin-set potato tubers free of soft wet rot, dark sunken lesions, or greening',
      'Clean intact eyes with dry dirt-free surface ready for curing or storage',
    ],
    chemicalPostHarvest: [
      'De-haulm crop 10–14 days before digging for strong skin set; avoid harvesting from wet fields',
      'Sort out cut, bruised, or blighted tubers completely before cold-store loading',
    ],
    organicPostHarvest: [
      'Cure tubers in cool shaded ventilated heaps (15°C) for 10 days so minor skin scuffs heal naturally',
      'Use Trichoderma viride seed-tuber treatment @ 10g/kg before next planting cycle',
    ],
    storageAdvice: 'Store cured dry table potatoes at 4–8°C in ventilated dark storage; never store wet tubers.',
    wateringAdvice: 'Stop field irrigation 10–15 days prior to harvesting to prevent lenticel enlargement and rot.',
    spreadConditions: 'Waterlogged harvest soils, skin cuts during digging, and wet unventilated gunny bags',
  },
  Strawberry: {
    displayCrop: 'Strawberry',
    hindiCrop: 'स्ट्रॉबेरी',
    kind: 'Fruit',
    rottenPathogen: 'Fungus',
    rottenScientific: 'Botrytis cinerea (Gray Mold) / Rhizopus Leak',
    rottenSymptoms: [
      'Soft water-soaked brownish berries coated in fuzzy gray mold spores',
      'Rapid juice leakage staining adjacent berries in punnets',
      'Collapsed translucent mushy tissue within 24 hours at room temperature',
    ],
    healthySymptoms: [
      'Bright glossy red firm berries with fresh green leafy calyx intact',
      'Dry unbruised surface free of gray fuzz, soft pale spots, or leaking juice',
    ],
    chemicalPostHarvest: [
      'Field preventive spray of Captan or Azoxystrobin during flowering/early fruit set (strictly follow PHI)',
      'Use plastic/straw bed mulch so berries never touch damp soil',
    ],
    organicPostHarvest: [
      'Pick dry berries early morning directly into shallow single-layer vented punnets',
      'Remove any moldy berry from plants immediately and forced-air cool to 0–2°C within 2 hours',
    ],
    storageAdvice: 'Never wash strawberries before storage; keep dry at 0–2°C and 90% RH.',
    wateringAdvice: 'Irrigate exclusively via subsurface/under-mulch drip lines to keep berries 100% dry.',
    spreadConditions: 'Morning dew, overhead irrigation, finger bruising during picking, and delayed cooling',
  },
  Tomato: {
    displayCrop: 'Tomato',
    hindiCrop: 'टमाटर',
    kind: 'Vegetable',
    rottenPathogen: 'Fungus',
    rottenScientific: 'Alternaria / Rhizopus Fruit Rot & Bacterial Soft Rot',
    rottenSymptoms: [
      'Sunken dark leathery or watery rotting spots on ripe tomato skin',
      'Black velvety Alternaria mold or white Rhizopus fuzz on cracked fruit shoulders',
      'Leaking sour juice and rapid collapse of harvested crates',
    ],
    healthySymptoms: [
      'Firm, glossy uniform red/breaker-stage tomato skin without cracks, dark rings, or soft spots',
      'Clean intact green stem scar with crisp flesh firmness',
    ],
    chemicalPostHarvest: [
      'Pre-harvest protective spray of Mancozeb 75 WP @ 2g/L or Azoxystrobin @ 1ml/L during humid spells (observe PHI)',
      'Provide foliar Calcium sprays during fruit set to prevent blossom-end weakening',
    ],
    organicPostHarvest: [
      'Harvest at breaker/pink stage in smooth plastic crates (avoid rough bamboo baskets that puncture skin)',
      'Sanitize sorting tables and separate cracked/overripe tomatoes immediately',
    ],
    storageAdvice: 'Store breaker/ripe tomatoes at 12–15°C in shallow ventilated crates; avoid chilling below 10°C.',
    wateringAdvice: 'Keep drip soil moisture uniform so fruit skins do not split after sudden watering.',
    spreadConditions: 'Rain-induced radial skin cracks, warm transit (>28°C), and stacked crushing in crates',
  },
};

export function resolveFruitVegClassInfo(className: string): DiseaseInfo {
  const parts = className.split('__');
  const rawCrop = parts[0] || 'Produce';
  const rawState = (parts[1] || '').toLowerCase();
  const isHealthy = rawState === 'healthy';

  const guide = PRODUCE_GUIDANCE[rawCrop] || {
    displayCrop: rawCrop,
    hindiCrop: rawCrop,
    kind: 'Fruit' as const,
    rottenPathogen: 'Fungus' as const,
    rottenScientific: 'Post-harvest Fungal / Bacterial Decay Complex',
    rottenSymptoms: [
      'Soft sunken discoloration, surface mold growth, or watery flesh breakdown on produce skin',
      'Visible spoilage blemishes that can spread quickly to adjacent healthy produce in crates',
    ],
    healthySymptoms: [
      'Firm, blemish-free skin with vibrant natural color and fresh stem attachment',
      'No fungal lesions, soft rot patches, or post-harvest bruising detected',
    ],
    chemicalPostHarvest: [
      'Separate rotten produce immediately from healthy stock and sanitize harvest crates',
      'Follow ICAR crop-specific pre-harvest fungicide schedule with strict pre-harvest interval (PHI)',
    ],
    organicPostHarvest: [
      'Wash healthy produce in clean water, air-dry thoroughly, and store in cool ventilated crates',
      'Avoid mechanical bruising during picking, grading, and transport',
    ],
    storageAdvice: 'Grade out damaged produce before storage and maintain cool, dry, ventilated crates.',
    wateringAdvice: 'Avoid excess irrigation right before harvest to improve firmness and shelf life.',
    spreadConditions: 'High humidity, warm unventilated storage, and handling bruises',
  };

  if (isHealthy) {
    return {
      id: `fv-${rawCrop.toLowerCase()}-healthy`,
      plantVillageClass: className,
      crop: guide.displayCrop,
      diseaseName: `Healthy Fresh ${guide.displayCrop}`,
      commonName: `Healthy ${guide.displayCrop} (${guide.hindiCrop})`,
      isHealthy: true,
      pathogen: 'None',
      severity: 'Healthy',
      confidence: 0.97,
      symptoms: guide.healthySymptoms,
      chemicalTreatment: ['No treatment required. Produce is fresh, market-ready, and free of visible rot.'],
      organicTreatment: guide.organicPostHarvest,
      preventativeMeasures: [
        guide.storageAdvice,
        'Pack in clean, smooth-walled ventilated crates to prevent transport bruising',
      ],
      wateringAdvice: guide.wateringAdvice,
      affectedParts: `${guide.kind} (Healthy & Market-Ready)`,
      spreadConditions: 'Optimal freshness — keep cool and dry during storage and transport',
      accentColor: '#10b981',
    };
  }

  return {
    id: `fv-${rawCrop.toLowerCase()}-rotten`,
    plantVillageClass: className,
    crop: guide.displayCrop,
    diseaseName: `${guide.displayCrop} Rot / Spoilage`,
    commonName: `${guide.displayCrop} Rotten / Spoiled (${guide.hindiCrop} सड़न)`,
    isHealthy: false,
    pathogen: guide.rottenPathogen,
    pathogenScientific: guide.rottenScientific,
    severity: 'Severe',
    confidence: 0.96,
    symptoms: guide.rottenSymptoms,
    chemicalTreatment: guide.chemicalPostHarvest,
    organicTreatment: guide.organicPostHarvest,
    preventativeMeasures: [
      'Immediately isolate rotten produce so spores/juice do not contaminate healthy crates',
      guide.storageAdvice,
    ],
    wateringAdvice: guide.wateringAdvice,
    affectedParts: `${guide.kind} surface & internal pulp`,
    spreadConditions: guide.spreadConditions,
    accentColor: '#dc2626',
  };
}
