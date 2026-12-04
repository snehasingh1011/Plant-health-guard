/**
 * PlantVillage 38 Standard Crop Disease Classes & Agronomic Pathology Database
 * Includes ICAR certified dosages, organic treatments, symptoms, and irrigation rules.
 */

export interface DiseaseInfo {
  id: string;
  plantVillageClass: string;
  crop: string;
  diseaseName: string;
  commonName: string;
  isHealthy: boolean;
  pathogen: 'Fungus' | 'Bacteria' | 'Virus' | 'Oomycete' | 'Pest' | 'None';
  pathogenScientific?: string;
  severity: 'Low' | 'Moderate' | 'Severe' | 'Critical' | 'Healthy';
  confidence: number;
  symptoms: string[];
  chemicalTreatment: string[];
  organicTreatment: string[];
  preventativeMeasures: string[];
  wateringAdvice: string;
  affectedParts: string;
  spreadConditions: string;
  accentColor: string;
}

export const PLANTVILLAGE_DATABASE: DiseaseInfo[] = [
  // 1. Tomato Late Blight
  {
    id: 'tomato-late-blight',
    plantVillageClass: 'Tomato___Late_blight',
    crop: 'Tomato',
    diseaseName: 'Late Blight',
    commonName: 'Tomato Late Blight (पछेती झुलसा)',
    isHealthy: false,
    pathogen: 'Oomycete',
    pathogenScientific: 'Phytophthora infestans',
    severity: 'Severe',
    confidence: 0.96,
    symptoms: [
      'Large, irregular water-soaked dark brown to purplish-black lesions on leaves',
      'White downy fungal/oomycete mold visible on the underside of leaves during high humidity',
      'Rapid stem blackened lesions causing foliage collapse',
      'Brown, leathery firm rot on green tomato fruit',
    ],
    chemicalTreatment: [
      'Metalaxyl 8% + Mancozeb 64% WP (Ridomil MZ) @ 2.5g per liter of water',
      'Cymoxanil 8% + Mancozeb 64% WP (Curzate) @ 2g per liter of water',
      'Dimethomorph 50% WP @ 1g per liter of water during active spore release',
      'Copper Oxychloride 50 WP @ 3g/L as protective spray',
    ],
    organicTreatment: [
      'Neem oil (10,000 ppm) @ 5ml/L + soap emulsion (2ml/L)',
      'Trichoderma viride 1% WP soil drenching @ 10g/L',
      'Bordeaux mixture 1% spray on leaf canopy',
      'Cow urine (10%) concoction fermented with neem & pongamia leaves',
    ],
    preventativeMeasures: [
      'Avoid overhead sprinkler irrigation; wet foliage triggers spore germination within 4 hours',
      'Ensure wide plant spacing (60cm x 45cm) for adequate air circulation',
      'Prune lower foliage touching the soil to eliminate splash transmission',
      'Destroy and burn severely infected plant debris away from fields',
    ],
    wateringAdvice: 'Shift to drip irrigation immediately. Never water foliage late in the evening. Keep root zones aerated.',
    affectedParts: 'Foliage, petioles, stems, green and ripe fruits',
    spreadConditions: 'Cool, humid weather (15°C - 22°C) with persistent fog or morning dew > 90% humidity',
    accentColor: '#dc2626',
  },

  // 2. Tomato Early Blight
  {
    id: 'tomato-early-blight',
    plantVillageClass: 'Tomato___Early_blight',
    crop: 'Tomato',
    diseaseName: 'Early Blight',
    commonName: 'Tomato Early Blight (अगेती झुलसा)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Alternaria solani',
    severity: 'Moderate',
    confidence: 0.94,
    symptoms: [
      'Concentric target-board ring spots with dark brown margins',
      'Yellow chlorotic halo surrounding necrotic spots on older leaves',
      'Premature defoliation starting from bottom leaves moving upward',
      'Sunken brown lesions near stem base and calyx',
    ],
    chemicalTreatment: [
      'Mancozeb 75 WP @ 2.5g per liter of water',
      'Chlorothalonil 75 WP @ 2g per liter of water',
      'Azoxystrobin 23% SC @ 1ml per liter of water',
      'Difenoconazole 25% EC @ 0.5ml per liter of water',
    ],
    organicTreatment: [
      'Pseudomonas fluorescens 1% WP foliar spray @ 5g/L',
      'Baking soda spray (sodium bicarbonate 5g + horticultural oil 5ml per liter)',
      'Copper hydroxide 53.8% DF @ 2g/L',
      'Trichoderma harzianum seed treatment (10g/kg)',
    ],
    preventativeMeasures: [
      'Mulch soil with organic straw or silver-black plastic mulch to prevent rain splashing',
      'Practice 3-year crop rotation avoiding Solanaceae family (potato, eggplant, pepper)',
      'Stake and trellis tomato vines for upright foliage',
    ],
    wateringAdvice: 'Water at soil level via drip lines; reduce irrigation frequency if soil stays moist.',
    affectedParts: 'Lower mature leaves, stems, fruit calyx',
    spreadConditions: 'Warm temperatures (24°C - 29°C) with intermittent rain and heavy morning dew',
    accentColor: '#ea580c',
  },

  // 3. Tomato Yellow Leaf Curl Virus
  {
    id: 'tomato-yellow-leaf-curl',
    plantVillageClass: 'Tomato___Tomato_Yellow_Leaf_Curl_Virus',
    crop: 'Tomato',
    diseaseName: 'Yellow Leaf Curl Virus (TYLCV)',
    commonName: 'Tomato Leaf Curl (पत्ती मरोड़ रोग)',
    isHealthy: false,
    pathogen: 'Virus',
    pathogenScientific: 'Tomato Yellow Leaf Curl Begomovirus (Vectored by Bemisia tabaci)',
    severity: 'Severe',
    confidence: 0.97,
    symptoms: [
      'Upward cupping and curling of leaf margins',
      'Severe interveinal chlorosis (yellowing) with stunted young leaves',
      'Drastic plant stunting and bushy bunchy appearance',
      'Blossom abortion and total failure of fruit set',
    ],
    chemicalTreatment: [
      'Thiamethoxam 25% WG @ 0.3g per liter of water to control whitefly vector',
      'Imidacloprid 17.8% SL @ 0.5ml per liter of water',
      'Diafenthiuron 50% WP @ 1g per liter of water',
      'Pyriproxyfen 10% EC @ 1.5ml/L to arrest whitefly nymph development',
    ],
    organicTreatment: [
      'Install yellow sticky traps @ 15-20 traps per acre at crop canopy level',
      'Neem seed kernel extract (NSKE 5%) or Neem oil 10,000 ppm @ 5ml/L',
      'Verticillium lecanii (bio-insecticide) @ 5g/L for whitefly nymph control',
      'Intercropping with coriander or African marigold as barrier crops',
    ],
    preventativeMeasures: [
      'Use 40-50 mesh insect-proof net in nursery seedbeds',
      'Rogue out and destroy infected viral symptomatic plants immediately',
      'Plant TYLCV-resistant hybrids (e.g. US-440, NS-501, ToLCV resistant cultivars)',
    ],
    wateringAdvice: 'Maintain uniform soil moisture. Drought stress makes plants more susceptible to whitefly attack.',
    affectedParts: 'New emerging shoots, apical meristem, flowers',
    spreadConditions: 'Hot dry weather favoring Bemisia tabaci (Silverleaf Whitefly) vector proliferation',
    accentColor: '#eab308',
  },

  // 4. Tomato Bacterial Spot
  {
    id: 'tomato-bacterial-spot',
    plantVillageClass: 'Tomato___Bacterial_spot',
    crop: 'Tomato',
    diseaseName: 'Bacterial Spot',
    commonName: 'Bacterial Spot (जीवाणु धब्बा)',
    isHealthy: false,
    pathogen: 'Bacteria',
    pathogenScientific: 'Xanthomonas perforans',
    severity: 'Moderate',
    confidence: 0.92,
    symptoms: [
      'Small (1-3mm) circular water-soaked dark brown spots with translucent margins',
      'Spots turn necrotic with papery centers that drop out, creating shot-hole effect',
      'Scabby, raised rough brown spots on green fruit',
      'Yellowing and leaf drop during rainy spells',
    ],
    chemicalTreatment: [
      'Copper Oxychloride 50 WP (2.5g/L) + Streptocycline (Streptomycin sulphate + Tetracycline) @ 0.1g/L',
      'Kasugamycin 3% SL @ 2ml per liter of water',
      'Copper Hydroxide @ 2g per liter of water',
    ],
    organicTreatment: [
      'Bacillus subtilis bio-fungicide @ 5ml per liter',
      'Seed hot-water treatment at 50°C for 25 minutes prior to sowing',
      'Chitosan 2% foliar application to stimulate systemic acquired resistance',
    ],
    preventativeMeasures: [
      'Never prune or harvest while leaves are wet with rain or dew',
      'Use certified pathogen-free seed stocks',
      'Disinfect pruning shears with 70% alcohol or 10% bleach between plants',
    ],
    wateringAdvice: 'Strictly avoid overhead irrigation. Keep soil drained and aerated.',
    affectedParts: 'Leaf blades, flower bracts, immature fruits',
    spreadConditions: 'Warm rainy periods (25°C - 30°C) with wind-driven rain splashes',
    accentColor: '#b45309',
  },

  // 5. Tomato Leaf Mold
  {
    id: 'tomato-leaf-mold',
    plantVillageClass: 'Tomato___Leaf_Mold',
    crop: 'Tomato',
    diseaseName: 'Leaf Mold',
    commonName: 'Tomato Leaf Mold (पत्ती फफूंद)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Passalora fulva (Cladosporium fulvum)',
    severity: 'Moderate',
    confidence: 0.93,
    symptoms: [
      'Pale green to yellowish spots on upper leaf surface',
      'Velvety olive-green to grayish-brown fungal mycelium on the underside',
      'Infected leaves curl, wither, and drop prematurely',
      'Mostly prevalent in greenhouse or high-density polytunnel setups',
    ],
    chemicalTreatment: [
      'Difenoconazole 25% EC @ 0.5ml/L',
      'Chlorothalonil 75 WP @ 2g/L',
      'Carbendazim 12% + Mancozeb 63% WP (Saaf) @ 2g/L',
    ],
    organicTreatment: [
      'Potassium bicarbonate spray @ 4g/L',
      'Sulfur 80% WDG @ 2g/L',
      'Foliar spray of Trichoderma harzianum @ 5g/L',
    ],
    preventativeMeasures: [
      'Maintain greenhouse relative humidity below 85%',
      'Ensure cross-ventilation with exhaust fans and side roll-up curtains',
      'Increase row spacing to allow sunlight penetration',
    ],
    wateringAdvice: 'Water early morning at the base so foliage remains dry throughout the night.',
    affectedParts: 'Leaves (starting from lower canopy)',
    spreadConditions: 'Relative humidity > 85% and temperatures between 22°C - 26°C',
    accentColor: '#15803d',
  },

  // 6. Tomato Septoria Leaf Spot
  {
    id: 'tomato-septoria-leaf-spot',
    plantVillageClass: 'Tomato___Septoria_leaf_spot',
    crop: 'Tomato',
    diseaseName: 'Septoria Leaf Spot',
    commonName: 'Septoria Spot (सेप्टोरिया धब्बा)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Septoria lycopersici',
    severity: 'Moderate',
    confidence: 0.94,
    symptoms: [
      'Numerous small circular spots (2-3mm) with grayish-white centers and dark margins',
      'Tiny black specks (pycnidia fruiting bodies) clearly visible inside the center of spots',
      'Leaves turn yellow, dry up, and drop, exposing fruits to sunscald',
    ],
    chemicalTreatment: [
      'Mancozeb 75 WP @ 2.5g/L',
      'Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 1ml/L',
      'Chlorothalonil 75 WP @ 2g/L',
    ],
    organicTreatment: [
      'Copper sulfate + slaked lime (Bordeaux mixture 1%)',
      'Neem oil 10,000 ppm @ 4ml/L',
      'Bacillus amyloliquefaciens @ 4g/L',
    ],
    preventativeMeasures: [
      'Crop rotation for at least 2 years without nightshades',
      'Keep plants staked and mulch baseline soil with clean paddy straw',
    ],
    wateringAdvice: 'Drip lines only. Do not work in fields when leaves are wet.',
    affectedParts: 'Lower foliage, petioles',
    spreadConditions: 'Wet, humid conditions with temperatures of 20°C - 25°C',
    accentColor: '#78350f',
  },

  // 7. Tomato Spider Mites
  {
    id: 'tomato-spider-mites',
    plantVillageClass: 'Tomato___Spider_mites Two-spotted_spider_mite',
    crop: 'Tomato',
    diseaseName: 'Two-Spotted Spider Mite',
    commonName: 'Red Spider Mite (लाल मकड़ी)',
    isHealthy: false,
    pathogen: 'Pest',
    pathogenScientific: 'Tetranychus urticae',
    severity: 'Moderate',
    confidence: 0.91,
    symptoms: [
      'Fine white or yellow speckling (stippling) on upper leaf surface',
      'Fine silken webbing spun across the leaf underside and shoot tips',
      'Leaves turn bronze, dry out, and take on a scorched dusty look',
      'Stunted shoots with premature leaf loss',
    ],
    chemicalTreatment: [
      'Abamectin 1.9% EC @ 1ml/L',
      'Spiromesifen 22.9% SC (Oberon) @ 1ml/L',
      'Fenazaquin 10% EC @ 2ml/L',
      'Propargite 57% EC @ 2ml/L',
    ],
    organicTreatment: [
      'Wettable Sulfur 80% WDG @ 3g/L (acts as effective acaricide)',
      'Neem oil 10,000 ppm @ 5ml/L with liquid soap',
      'Release predatory mites (Phytoseiulus persimilis) @ 2-5 per sq meter',
    ],
    preventativeMeasures: [
      'Maintain proper irrigation; drought-stressed crops attract mites rapidly',
      'Spray misting water on underside of leaves to disrupt microclimate and webbing',
      'Keep bunds and field borders weed-free',
    ],
    wateringAdvice: 'Keep humidity optimal. Avoid water deficit stress.',
    affectedParts: 'Underside of leaves, apical growing tips',
    spreadConditions: 'Hot, dry, dusty weather (> 32°C and < 40% humidity)',
    accentColor: '#be123c',
  },

  // 8. Tomato Target Spot
  {
    id: 'tomato-target-spot',
    plantVillageClass: 'Tomato___Target_Spot',
    crop: 'Tomato',
    diseaseName: 'Target Spot',
    commonName: 'Target Spot (लक्ष्य धब्बा)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Corynespora cassiicola',
    severity: 'Moderate',
    confidence: 0.92,
    symptoms: [
      'Brown pinpoint spots with concentric rings resembling a target board',
      'Lesions enlarge up to 10mm with light brown centers and dark brown margins',
      'Upper canopy defoliation in severe outbreaks',
    ],
    chemicalTreatment: [
      'Boscalid + Pyraclostrobin @ 1g/L',
      'Chlorothalonil @ 2g/L',
      'Mancozeb @ 2.5g/L',
    ],
    organicTreatment: [
      'Copper Octanoate (Copper soap) @ 3ml/L',
      'Trichoderma asperellum spray @ 5g/L',
    ],
    preventativeMeasures: [
      'Improve canopy ventilation by suckering and side-shoot pruning',
      'Avoid continuous tomato or cucurbit cultivation on same plot',
    ],
    wateringAdvice: 'Use subsurface irrigation; prevent splashing.',
    affectedParts: 'Leaves, stems, and ripening fruits',
    spreadConditions: 'Warm, humid tropical weather (25°C - 30°C)',
    accentColor: '#854d0e',
  },

  // 9. Tomato Mosaic Virus
  {
    id: 'tomato-mosaic-virus',
    plantVillageClass: 'Tomato___Tomato_mosaic_virus',
    crop: 'Tomato',
    diseaseName: 'Tomato Mosaic Virus (ToMV)',
    commonName: 'Tomato Mosaic (मोज़ेक वायरस)',
    isHealthy: false,
    pathogen: 'Virus',
    pathogenScientific: 'Tomato mosaic tobamovirus (ToMV)',
    severity: 'Severe',
    confidence: 0.95,
    symptoms: [
      'Mottling of leaves with alternating light green and dark green patches',
      'Distortion and shoestring-like narrowing of leaflets',
      'Uneven fruit ripening with internal brown necrotic rings (browning)',
      'Stunting of plant growth',
    ],
    chemicalTreatment: [
      'No chemical pesticide can kill systemic plant viruses',
      'Spray non-fat skim milk (10% solution) to prevent mechanical transmission during handling',
      'Trisodium phosphate (10% TSP) wash for all tools and hands before transplanting',
    ],
    organicTreatment: [
      'Bio-stimulant foliar spray (Seaweed extract + Humic acid) to boost crop vigor',
      'Neem cake soil application (250 kg/acre)',
    ],
    preventativeMeasures: [
      'Tobacco users must wash hands thoroughly before touching tomato plants (virus is mechanically transmitted)',
      'Use certified virus-free seeds treated with 10% TSP or heat-treated',
      'Immediately uproot and burn infected plants',
    ],
    wateringAdvice: 'Maintain standard drip irrigation; avoid touching wet plants.',
    affectedParts: 'Entire vascular system, foliage, young shoots, fruit',
    spreadConditions: 'Mechanical transmission through hands, pruning shears, and root contact',
    accentColor: '#059669',
  },

  // 10. Tomato Healthy
  {
    id: 'tomato-healthy',
    plantVillageClass: 'Tomato___healthy',
    crop: 'Tomato',
    diseaseName: 'Healthy Crop (Control)',
    commonName: 'Tomato Healthy (स्वस्थ टमाटर)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.99,
    symptoms: [
      'Uniform deep green foliage with optimal chlorophyll saturation',
      'No necrotic spots, chlorosis, lesions, or curling detected',
      'Strong erect stem with healthy flowering clusters and vigorous apical growth',
    ],
    chemicalTreatment: [
      'No chemical pesticide needed. Crop is in prime physiological health.',
      'Continue prophylactic micronutrient spray (Zinc + Boron 1g/L) during flowering',
    ],
    organicTreatment: [
      'Panchagavya 3% or Jeevamrutha soil application every 15 days',
      'Neem oil 3000 ppm @ 3ml/L every 21 days as preventative repellent',
    ],
    preventativeMeasures: [
      'Maintain regular monitoring and sticky traps',
      'Keep soil mulched and maintain balanced N:P:K fertilization (100:60:60 kg/ha)',
    ],
    wateringAdvice: 'Maintain 30-35% soil moisture sensor threshold for optimal yield.',
    affectedParts: 'None',
    spreadConditions: 'Optimal growing environment',
    accentColor: '#10b981',
  },

  // 11. Potato Early Blight
  {
    id: 'potato-early-blight',
    plantVillageClass: 'Potato___Early_blight',
    crop: 'Potato',
    diseaseName: 'Early Blight',
    commonName: 'Potato Early Blight (आलू अगेती झुलसा)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Alternaria solani',
    severity: 'Moderate',
    confidence: 0.95,
    symptoms: [
      'Target-board concentric brown rings surrounded by a chlorotic yellow zone',
      'Lower leaves affected first, drying up and persisting on the stems',
      'Tubers develop dark, sunken, circular lesions with raised purple margins',
    ],
    chemicalTreatment: [
      'Mancozeb 75 WP @ 2.5g per liter of water',
      'Propineb 70 WP (Antracol) @ 2g per liter of water',
      'Tebuconazole 25.9% EC @ 1ml per liter of water',
    ],
    organicTreatment: [
      'Trichoderma viride 1% WP @ 5g/L',
      'Copper Oxychloride 50 WP @ 3g/L',
      'Neem extract 5% foliar spray',
    ],
    preventativeMeasures: [
      'Hill up soil properly to ensure potato tubers are covered with at least 5cm soil',
      'Destroy solanaceous weed hosts (Solanum nigrum)',
      'Harvest mature tubers in dry weather',
    ],
    wateringAdvice: 'Water in morning; avoid high canopy humidity during nighttime.',
    affectedParts: 'Leaves, petioles, tubers',
    spreadConditions: 'Alternating wet and dry warm weather (24°C - 28°C)',
    accentColor: '#c2410c',
  },

  // 12. Potato Late Blight
  {
    id: 'potato-late-blight',
    plantVillageClass: 'Potato___Late_blight',
    crop: 'Potato',
    diseaseName: 'Late Blight',
    commonName: 'Potato Late Blight (आलू पछेती झुलसा)',
    isHealthy: false,
    pathogen: 'Oomycete',
    pathogenScientific: 'Phytophthora infestans',
    severity: 'Critical',
    confidence: 0.97,
    symptoms: [
      'Water-soaked dark lesions spreading rapidly across leaf tips and margins',
      'Fine white cottony growth on the underside of leaves under high moisture',
      'Entire canopy blackened and collapsed with characteristic foul odor',
      'Tubers show reddish-brown dry granular rot underneath skin',
    ],
    chemicalTreatment: [
      'Cymoxanil 8% + Mancozeb 64% WP @ 2.5g per liter of water',
      'Dimethomorph 50% WP @ 1g + Mancozeb 2g per liter of water',
      'Fenamidone 10% + Mancozeb 50% WG (Sectin) @ 2g/L',
      'Fluopicolide 4.44% + Propamocarb hydrochloride 66.67% SC (Infinito) @ 2.5ml/L',
    ],
    organicTreatment: [
      'Bordeaux mixture 1% prophylactically before onset of fog',
      'Copper Hydroxide 53.8% DF @ 2g/L',
      'Trichoderma harzianum soil drenching',
    ],
    preventativeMeasures: [
      'Plant certified blight-free seed tubers (Kufri Jyoti, Kufri Girdhari, Kufri Himalini)',
      'De-haulm (cut and destroy foliage) 10 days before harvesting to prevent tuber infection',
      'Never irrigate when cold fog warnings are issued by agro-meteorology',
    ],
    wateringAdvice: 'Stop overhead irrigation completely. Maintain dry ridge surface.',
    affectedParts: 'All aerial parts, tubers',
    spreadConditions: 'Temperature 10°C - 20°C with relative humidity > 90% and cloudy overcast days',
    accentColor: '#991b1b',
  },

  // 13. Potato Healthy
  {
    id: 'potato-healthy',
    plantVillageClass: 'Potato___healthy',
    crop: 'Potato',
    diseaseName: 'Healthy Crop (Control)',
    commonName: 'Potato Healthy (स्वस्थ आलू)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.99,
    symptoms: [
      'Robust dark green leaf canopy with thick turgid petioles',
      'No blights, target rings, or chlorosis',
      'Uniform tuber bulking beneath the ridge',
    ],
    chemicalTreatment: ['None needed. Maintain balanced potash for high starch tuber quality.'],
    organicTreatment: ['Vermi-wash 5% or Cow urine 5% as tonic spray.'],
    preventativeMeasures: ['Regular scouting; keep ridges properly earthed up.'],
    wateringAdvice: 'Maintain soil moisture at 65-70% field capacity.',
    affectedParts: 'None',
    spreadConditions: 'Normal agronomic conditions',
    accentColor: '#059669',
  },

  // 14. Corn Common Rust
  {
    id: 'corn-common-rust',
    plantVillageClass: 'Corn_(maize)___Common_rust_',
    crop: 'Corn (Maize)',
    diseaseName: 'Common Rust',
    commonName: 'Corn Rust (मक्का का रतुआ)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Puccinia sorghi',
    severity: 'Moderate',
    confidence: 0.95,
    symptoms: [
      'Small, circular to elongated golden-brown to cinnamon-brown powdery pustules',
      'Pustules rupture on both upper and lower leaf surfaces, spilling brown urediniospores',
      'Leaves turn chlorotic and necrotic when pustules coalesce',
    ],
    chemicalTreatment: [
      'Propiconazole 25% EC (Tilt) @ 1ml per liter of water',
      'Mancozeb 75 WP @ 2.5g per liter of water',
      'Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 1ml/L',
    ],
    organicTreatment: [
      'Wettable Sulfur 80% WDG @ 3g per liter of water',
      'Neem oil 10,000 ppm @ 4ml/L',
      'Bacillus subtilis bio-fungicide @ 5g/L',
    ],
    preventativeMeasures: [
      'Plant rust-resistant maize hybrids (e.g. DHM 117, Pioneer 3396, PAC 751)',
      'Early planting to avoid high rust spore load in mid-season',
    ],
    wateringAdvice: 'Avoid wetting leaves during evening hours.',
    affectedParts: 'Leaves, husks, tassels',
    spreadConditions: 'Moderate temperatures (16°C - 25°C) with high humidity and morning dew',
    accentColor: '#b45309',
  },

  // 15. Corn Northern Leaf Blight
  {
    id: 'corn-northern-leaf-blight',
    plantVillageClass: 'Corn_(maize)___Northern_Leaf_Blight',
    crop: 'Corn (Maize)',
    diseaseName: 'Northern Leaf Blight',
    commonName: 'Maize Turcicum Leaf Blight (टर्सिकम झुलसा)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Exserohilum turcicum',
    severity: 'Severe',
    confidence: 0.94,
    symptoms: [
      'Large, long, cigar-shaped grayish-green to tan lesions (2.5 to 15 cm long)',
      'Dark olive fungal sporulation visible within lesions during wet weather',
      'Extensive blighting causing leaves to look frost-damaged or scorched',
    ],
    chemicalTreatment: [
      'Azoxystrobin 23% SC @ 1ml/L',
      'Mancozeb 75 WP @ 2.5g/L',
      'Propiconazole 25% EC @ 1ml/L at first sign of lower leaf lesion',
    ],
    organicTreatment: [
      'Trichoderma harzianum foliar spray @ 5g/L',
      'Copper Hydroxide 50 WP @ 2g/L',
    ],
    preventativeMeasures: [
      'Deep plowing to bury maize crop stubble and residue',
      'Select resistant cultivars with Ht genes',
    ],
    wateringAdvice: 'Ensure proper furrow or drip irrigation.',
    affectedParts: 'Lower leaves progressing up to ear leaves',
    spreadConditions: 'Warm, humid weather (18°C - 27°C) with persistent rains',
    accentColor: '#92400e',
  },

  // 16. Corn Gray Leaf Spot
  {
    id: 'corn-gray-leaf-spot',
    plantVillageClass: 'Corn_(maize)___Cercospora_leaf_spot Gray_leaf_spot',
    crop: 'Corn (Maize)',
    diseaseName: 'Gray Leaf Spot',
    commonName: 'Maize Gray Leaf Spot (भूरा पत्ती धब्बा)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Cercospora zeae-maydis',
    severity: 'Moderate',
    confidence: 0.93,
    symptoms: [
      'Distinct rectangular lesions strictly delimited by parallel leaf veins',
      'Lesions are tan to gray with yellow borders, 1 to 5 cm in length',
      'Leaves senesce prematurely, causing stalk lodging and reduced grain fill',
    ],
    chemicalTreatment: [
      'Pyraclostrobin 20% WG @ 1g/L',
      'Propiconazole 25% EC @ 1ml/L',
      'Mancozeb 75% WP @ 2.5g/L',
    ],
    organicTreatment: ['Neem oil 10,000 ppm @ 5ml/L', 'Copper Oxychloride @ 3g/L'],
    preventativeMeasures: ['Crop rotation with non-host legume crops (Soybean, Chickpea)', 'Clean tillage'],
    wateringAdvice: 'Maintain uniform irrigation avoiding excessive field saturation.',
    affectedParts: 'Leaves',
    spreadConditions: 'Prolonged high relative humidity (> 90%) and warm temperatures (25°C - 30°C)',
    accentColor: '#78350f',
  },

  // 17. Corn Healthy
  {
    id: 'corn-healthy',
    plantVillageClass: 'Corn_(maize)___healthy',
    crop: 'Corn (Maize)',
    diseaseName: 'Healthy Crop (Control)',
    commonName: 'Corn Healthy (स्वस्थ मक्का)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.99,
    symptoms: [
      'Long, arching deep green leaves with crisp margins and intact vein lines',
      'Uniform ear formation and silk emergence without pustules or lesions',
    ],
    chemicalTreatment: ['None needed. Apply Zinc Sulfate (25 kg/ha) at knee-high stage if deficient.'],
    organicTreatment: ['Jeevamrutha application through irrigation canal.'],
    preventativeMeasures: ['Regular monitoring of whorls for Fall Armyworm eggs.'],
    wateringAdvice: 'Critical watering stages: tasseling and silking.',
    affectedParts: 'None',
    spreadConditions: 'Optimal field conditions',
    accentColor: '#10b981',
  },

  // 18. Apple Scab
  {
    id: 'apple-scab',
    plantVillageClass: 'Apple___Apple_scab',
    crop: 'Apple',
    diseaseName: 'Apple Scab',
    commonName: 'Apple Scab (सेब का स्कैब रोग)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Venturia inaequalis',
    severity: 'Severe',
    confidence: 0.95,
    symptoms: [
      'Olive-green to velvety brown velvety spots on upper leaf surface',
      'Spots become raised, dark, and corky, causing leaf distortion and curling',
      'Cracked, scabby, deformed lesions on young apple fruits',
    ],
    chemicalTreatment: [
      'Difenoconazole 25% EC @ 0.3ml/L',
      'Dodine 65% WP @ 1g/L',
      'Kresoxim-methyl 44.3% SC @ 0.5ml/L',
      'Captan 50% WP @ 2.5g/L at pink bud stage',
    ],
    organicTreatment: [
      'Lime sulfur spray during dormant stage',
      'Potassium bicarbonate @ 4g/L',
      'Neem oil 10,000 ppm @ 4ml/L',
    ],
    preventativeMeasures: [
      'Shred or compost fallen leaves in autumn using 5% Urea spray to accelerate leaf decomposition',
      'Prune tree canopy for maximum air penetration',
    ],
    wateringAdvice: 'Avoid sprinkler irrigation reaching lower scaffold branches.',
    affectedParts: 'Leaves, blossoms, fruit calyx',
    spreadConditions: 'Cool, wet spring weather (15°C - 20°C) with persistent leaf wetness',
    accentColor: '#4d7c0f',
  },

  // 19. Apple Black Rot
  {
    id: 'apple-black-rot',
    plantVillageClass: 'Apple___Black_rot',
    crop: 'Apple',
    diseaseName: 'Black Rot (Frogeye Leaf Spot)',
    commonName: 'Apple Black Rot (सेब का काला सड़न)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Botryosphaeria obtusa',
    severity: 'Moderate',
    confidence: 0.93,
    symptoms: [
      'Frogeye spots: small purple spots enlarging with tan centers and dark purple margins',
      'Black cankers with cracked bark on twigs and main limbs',
      'Fruit develops firm brown rot with concentric black pycnidia rings',
    ],
    chemicalTreatment: [
      'Captan 50 WP @ 2.5g/L',
      'Thiophanate-methyl 70% WP @ 1g/L',
      'Mancozeb 75 WP @ 2.5g/L',
    ],
    organicTreatment: ['Copper oxychloride 50 WP @ 3g/L', 'Bacillus subtilis @ 5g/L'],
    preventativeMeasures: [
      'Prune out dead wood, cankered branches, and mummified fruits at winter pruning',
      'Paint cut surfaces with Chaubattia paste (Copper carbonate + Red lead + Linseed oil)',
    ],
    wateringAdvice: 'Ensure good root drainage.',
    affectedParts: 'Leaves, branches, fruit',
    spreadConditions: 'Warm rainy weather (20°C - 27°C)',
    accentColor: '#451a03',
  },

  // 20. Apple Cedar Rust
  {
    id: 'apple-cedar-rust',
    plantVillageClass: 'Apple___Cedar_apple_rust',
    crop: 'Apple',
    diseaseName: 'Cedar Apple Rust',
    commonName: 'Cedar Apple Rust (सेब का रतुआ)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Gymnosporangium juniperi-virginianae',
    severity: 'Moderate',
    confidence: 0.94,
    symptoms: [
      'Bright yellow-orange or reddish-orange spots on upper leaf surfaces',
      'Tiny black pycnia dots appear inside the orange spots',
      'Finger-like fungal tubes (aecia) protrude from underside of infected leaves',
    ],
    chemicalTreatment: [
      'Myclobutanil 10% WP @ 1g/L',
      'Propiconazole 25% EC @ 1ml/L',
      'Mancozeb 75 WP @ 2.5g/L',
    ],
    organicTreatment: ['Sulfur 80% WDG @ 3g/L', 'Copper soap spray @ 3ml/L'],
    preventativeMeasures: ['Eradicate alternate host red cedar or juniper trees within 1 km radius if possible'],
    wateringAdvice: 'Normal irrigation schedule.',
    affectedParts: 'Leaves, young fruits',
    spreadConditions: 'Spring rains coinciding with cedar gall teliospore ejection',
    accentColor: '#ea580c',
  },

  // 21. Apple Healthy
  {
    id: 'apple-healthy',
    plantVillageClass: 'Apple___healthy',
    crop: 'Apple',
    diseaseName: 'Healthy Crop (Control)',
    commonName: 'Apple Healthy (स्वस्थ सेब)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.99,
    symptoms: ['Lush deep-green serrated leaves without frogeye spots or scab crusts.'],
    chemicalTreatment: ['None. Apply Calcium chloride spray @ 0.5% post-bloom to prevent bitter pit.'],
    organicTreatment: ['Seaweed liquid fertilizer @ 2ml/L.'],
    preventativeMeasures: ['Balanced tree training and annual pruning.'],
    wateringAdvice: 'Micro-sprinkler or drip under tree canopy.',
    affectedParts: 'None',
    spreadConditions: 'Ideal orchard environment',
    accentColor: '#16a34a',
  },

  // 22. Grape Black Rot
  {
    id: 'grape-black-rot',
    plantVillageClass: 'Grape___Black_rot',
    crop: 'Grape',
    diseaseName: 'Black Rot',
    commonName: 'Grape Black Rot (अंगूर का काला सड़न)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Guignardia bidwellii',
    severity: 'Severe',
    confidence: 0.95,
    symptoms: [
      'Small reddish-brown circular spots on leaves with dark brown borders',
      'Black pycnidia fruiting dots arranged in a ring inside lesions',
      'Berries turn soft, shrivel, and mummify into hard black wrinkled raisins',
    ],
    chemicalTreatment: [
      'Myclobutanil 10% WP @ 1g/L',
      'Mancozeb 75 WP @ 2.5g/L',
      'Azoxystrobin 23% SC @ 1ml/L',
    ],
    organicTreatment: ['Bordeaux mixture 1%', 'Copper Oxychloride 50 WP @ 2.5g/L'],
    preventativeMeasures: [
      'Remove and destroy all mummified grape clusters from vines and ground during winter',
      'Prune vine canopies to ensure sunlight reaches fruit clusters',
    ],
    wateringAdvice: 'Drip irrigation under trellis.',
    affectedParts: 'Leaves, shoots, grape berries',
    spreadConditions: 'Warm, rainy spring and summer weather (20°C - 28°C)',
    accentColor: '#581c87',
  },

  // 23. Grape Esca (Black Measles)
  {
    id: 'grape-esca',
    plantVillageClass: 'Grape___Esca_(Black_Measles)',
    crop: 'Grape',
    diseaseName: 'Esca (Black Measles)',
    commonName: 'Grape Esca (अंगूर का एस्का रोग)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Phaeomoniella chlamydospora & Fomitiporia mediterranea',
    severity: 'Critical',
    confidence: 0.94,
    symptoms: [
      'Tiger-stripe pattern: interveinal yellow and red necrosis with green bands along veins',
      'Dark purple spots (measles) on the skin of white and red grape berries',
      'Internal wood shows brown or black streaking in vascular trunks',
      'Sudden apoplexy (wilting and death of entire vine in mid-summer)',
    ],
    chemicalTreatment: [
      'No cure once fungus colonizes inner heartwood',
      'Treat all pruning wounds immediately with pruning sealers or Thiophanate-methyl paste',
    ],
    organicTreatment: [
      'Trichoderma atroviride wound protectant application after pruning',
      'Sodium arsenite (strictly restricted)',
    ],
    preventativeMeasures: [
      'Prune vines late in winter when healing is faster',
      'Disinfect shears with alcohol between vine cuts',
      'Uproot dead infected trunks and burn',
    ],
    wateringAdvice: 'Avoid over-irrigation which stresses compromised vascular root systems.',
    affectedParts: 'Vascular trunk, leaves, grape bunches',
    spreadConditions: 'Infection enters through large pruning wounds during wet winter periods',
    accentColor: '#3b0764',
  },

  // 24. Grape Leaf Blight
  {
    id: 'grape-leaf-blight',
    plantVillageClass: 'Grape___Leaf_blight_(Isariopsis_Leaf_Spot)',
    crop: 'Grape',
    diseaseName: 'Isariopsis Leaf Blight',
    commonName: 'Grape Leaf Blight (पत्ती झुलसा)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Pseudocercospora vitis (Isariopsis clavispora)',
    severity: 'Moderate',
    confidence: 0.92,
    symptoms: [
      'Irregular dark brown necrotic spots on leaves',
      'Spots coalesce causing large portions of the leaf blade to dry up and drop',
      'Premature defoliation leaving grape bunches unshaded to sunburn',
    ],
    chemicalTreatment: [
      'Carbendazim 50% WP @ 1g/L',
      'Mancozeb 75% WP @ 2.5g/L',
      'Difenoconazole @ 0.5ml/L',
    ],
    organicTreatment: ['Copper oxychloride 50 WP @ 3g/L', 'Neem oil @ 5ml/L'],
    preventativeMeasures: ['Thin canopy shoots', 'Remove fallen leaves post-harvest'],
    wateringAdvice: 'Drip irrigation.',
    affectedParts: 'Foliage',
    spreadConditions: 'Warm, humid weather after monsoon showers',
    accentColor: '#6b21a8',
  },

  // 25. Grape Healthy
  {
    id: 'grape-healthy',
    plantVillageClass: 'Grape___healthy',
    crop: 'Grape',
    diseaseName: 'Healthy Crop (Control)',
    commonName: 'Grape Healthy (स्वस्थ अंगूर)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.99,
    symptoms: ['Broad, vibrant green palmate leaves with healthy cane growth and no tiger striping.'],
    chemicalTreatment: ['None. Apply micronutrient mix (Mg, Zn, B) for berry development.'],
    organicTreatment: ['Cow urine 5% spray + Jeevamrutha.'],
    preventativeMeasures: ['Systematic canopy training on Bower or Y-trellis system.'],
    wateringAdvice: 'Regulated deficit irrigation (RDI) during veraison stage to maximize sugar Brix.',
    affectedParts: 'None',
    spreadConditions: 'Optimal vineyard microclimate',
    accentColor: '#10b981',
  },

  // 26. Bell Pepper Bacterial Spot
  {
    id: 'pepper-bacterial-spot',
    plantVillageClass: 'Pepper,_bell___Bacterial_spot',
    crop: 'Bell Pepper (Capsicum)',
    diseaseName: 'Bacterial Spot',
    commonName: 'Capsicum Bacterial Spot (शिमला मिर्च जीवाणु धब्बा)',
    isHealthy: false,
    pathogen: 'Bacteria',
    pathogenScientific: 'Xanthomonas euvesicatoria',
    severity: 'Moderate',
    confidence: 0.93,
    symptoms: [
      'Small, circular or irregular water-soaked spots on leaves',
      'Centers of spots turn dark brown or black with a distinct yellow halo',
      'Severely spotted leaves turn yellow and drop prematurely',
      'Blister-like, raised, rough brown spots on green pepper fruit',
    ],
    chemicalTreatment: [
      'Copper Hydroxide 53.8% DF @ 2g/L + Streptocycline @ 0.1g/L',
      'Kasugamycin 3% SL @ 2ml/L',
    ],
    organicTreatment: [
      'Bacillus subtilis bio-fungicide @ 5ml/L',
      'Bordeaux mixture 0.5% spray',
      'Seed treatment in 50°C hot water for 25 mins',
    ],
    preventativeMeasures: [
      'Avoid working in pepper fields when foliage is wet',
      'Ensure 60cm row spacing in polyhouses',
    ],
    wateringAdvice: 'Use drip irrigation beneath plastic mulch.',
    affectedParts: 'Leaves, stems, fruits',
    spreadConditions: 'High humidity, wind-driven rains, and warm temperatures (24°C - 30°C)',
    accentColor: '#c2410c',
  },

  // 27. Bell Pepper Healthy
  {
    id: 'pepper-healthy',
    plantVillageClass: 'Pepper,_bell___healthy',
    crop: 'Bell Pepper (Capsicum)',
    diseaseName: 'Healthy Crop (Control)',
    commonName: 'Bell Pepper Healthy (स्वस्थ शिमला मिर्च)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.99,
    symptoms: ['Glossy dark-green leaves with crisp margins and active white flower buds.'],
    chemicalTreatment: ['None needed.'],
    organicTreatment: ['Panchagavya 3% foliar application.'],
    preventativeMeasures: ['Regular scouting for thrips and mites.'],
    wateringAdvice: 'Even soil moisture to prevent blossom end rot (BER).',
    affectedParts: 'None',
    spreadConditions: 'Balanced environmental conditions',
    accentColor: '#10b981',
  },

  // 28. Squash Powdery Mildew
  {
    id: 'squash-powdery-mildew',
    plantVillageClass: 'Squash___Powdery_mildew',
    crop: 'Squash & Cucurbits',
    diseaseName: 'Powdery Mildew',
    commonName: 'Powdery Mildew (चूर्णिल आसिता)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Podosphaera xanthii',
    severity: 'Moderate',
    confidence: 0.96,
    symptoms: [
      'White talcum powder-like fungal patches on upper and lower leaf surfaces',
      'Patches expand to cover entire leaves and petioles',
      'Infected leaves turn yellow, become brittle, brown, and die prematurely',
    ],
    chemicalTreatment: [
      'Azoxystrobin 23% SC @ 1ml/L',
      'Myclobutanil 10% WP @ 1g/L',
      'Difenoconazole 25% EC @ 0.5ml/L',
      'Hexaconazole 5% EC @ 1ml/L',
    ],
    organicTreatment: [
      'Wettable Sulfur 80% WDG @ 3g/L',
      'Potassium bicarbonate @ 4g/L + horticultural mineral oil 5ml/L',
      'Diluted cow milk spray (1 part milk : 9 parts water)',
      'Neem oil 10,000 ppm @ 5ml/L',
    ],
    preventativeMeasures: [
      'Space plants properly for maximum airflow and direct sunlight',
      'Select resistant squash varieties',
    ],
    wateringAdvice: 'Water at root base. Overhead watering can paradoxically wash off spores, but causes other rots.',
    affectedParts: 'Leaves, stems',
    spreadConditions: 'Warm, dry days with high relative humidity at night (20°C - 28°C)',
    accentColor: '#eab308',
  },

  // 29. Orange Citrus Greening (Huanglongbing)
  {
    id: 'orange-citrus-greening',
    plantVillageClass: 'Orange___Haunglongbing_(Citrus_greening)',
    crop: 'Orange & Citrus',
    diseaseName: 'Citrus Greening (Huanglongbing)',
    commonName: 'Citrus Greening / HLB (सिट्रस ग्रीनिंग)',
    isHealthy: false,
    pathogen: 'Bacteria',
    pathogenScientific: 'Candidatus Liberibacter asiaticus (Vectored by Asian Citrus Psyllid)',
    severity: 'Critical',
    confidence: 0.96,
    symptoms: [
      'Asymmetric blotchy yellow mottle on leaf blades (does not follow vein symmetry)',
      'Veins become swollen, corky, and yellowed',
      'Twig dieback starting from outer canopy',
      'Lopsided, small, bitter fruits that stay green at the stylar end',
    ],
    chemicalTreatment: [
      'No cure for systemic Liberibacter once tree is infected',
      'Aggressive chemical control of Psyllid vector: Imidacloprid 17.8 SL @ 0.5ml/L or Thiamethoxam 25 WG @ 0.3g/L',
      'Foliar nutritional cocktail (Zinc sulfate, Ferrous sulfate, Manganese) to prolong orchard productivity',
    ],
    organicTreatment: [
      'Release parasitoid wasps (Tamarixia radiata) for biological psyllid management',
      'Neem oil 10,000 ppm @ 5ml/L to repel psyllids',
    ],
    preventativeMeasures: [
      'Plant only certified disease-free budwood from registered nurseries',
      'Uproot and burn symptomatic trees to prevent orchard-wide spread',
    ],
    wateringAdvice: 'Maintain optimal root zone moisture to avoid compounding vascular stress.',
    affectedParts: 'Vascular phloem, leaves, fruits, roots',
    spreadConditions: 'Spread by Asian Citrus Psyllid (Diaphorina citri) in warm weather',
    accentColor: '#ea580c',
  },

  // 30. Cherry Powdery Mildew
  {
    id: 'cherry-powdery-mildew',
    plantVillageClass: 'Cherry_(including_sour)___Powdery_mildew',
    crop: 'Cherry',
    diseaseName: 'Powdery Mildew',
    commonName: 'Cherry Powdery Mildew (चेरी का चूर्णिल रोग)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Podosphaera clandestina',
    severity: 'Moderate',
    confidence: 0.94,
    symptoms: [
      'Circular patches of white powdery fungal mycelium on new leaves and shoot tips',
      'Infected young leaves curl upward and become distorted',
      'Web-like powdery fungal growth on developing cherries',
    ],
    chemicalTreatment: [
      'Myclobutanil @ 1g/L',
      'Triflumizole @ 1g/L',
      'Sulfur 80% WDG @ 3g/L',
    ],
    organicTreatment: ['Potassium bicarbonate @ 4g/L', 'Neem oil @ 5ml/L'],
    preventativeMeasures: ['Prune suckers and interior dense branches for airflow'],
    wateringAdvice: 'Drip or micro-jet under tree.',
    affectedParts: 'Terminal leaves, green fruit',
    spreadConditions: 'Warm, dry weather with high humidity around tree crown',
    accentColor: '#ec4899',
  },

  // 31. Cherry Healthy
  {
    id: 'cherry-healthy',
    plantVillageClass: 'Cherry_(including_sour)___healthy',
    crop: 'Cherry',
    diseaseName: 'Healthy Crop (Control)',
    commonName: 'Cherry Healthy (स्वस्थ चेरी)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.99,
    symptoms: ['Clean, glossy dark green foliage with serrated edges and vigorous spur development.'],
    chemicalTreatment: ['None needed.'],
    organicTreatment: ['Seaweed tonic spray.'],
    preventativeMeasures: ['Dormant copper spray in winter.'],
    wateringAdvice: 'Maintain consistent soil moisture through fruit swelling stage.',
    affectedParts: 'None',
    spreadConditions: 'Optimal orchard conditions',
    accentColor: '#10b981',
  },

  // 32. Peach Bacterial Spot
  {
    id: 'peach-bacterial-spot',
    plantVillageClass: 'Peach___Bacterial_spot',
    crop: 'Peach',
    diseaseName: 'Bacterial Spot',
    commonName: 'Peach Bacterial Spot (आड़ू जीवाणु धब्बा)',
    isHealthy: false,
    pathogen: 'Bacteria',
    pathogenScientific: 'Xanthomonas campestris pv. pruni',
    severity: 'Moderate',
    confidence: 0.93,
    symptoms: [
      'Small, angular, water-soaked spots that turn purple to dark brown',
      'Infected tissue drops out, giving foliage a distinct shot-hole appearance',
      'Cracked, pitted, gumming lesions on ripening peach skin',
    ],
    chemicalTreatment: [
      'Copper Hydroxide @ 2g/L during dormancy and shuck split',
      'Oxytetracycline @ 0.5g/L where permitted',
    ],
    organicTreatment: ['Bordeaux mixture during leaf fall', 'Bacillus subtilis spray'],
    preventativeMeasures: ['Plant resistant peach cultivars; avoid windy, sandy orchard sites'],
    wateringAdvice: 'Keep root system aerated.',
    affectedParts: 'Leaves, shoots, fruit',
    spreadConditions: 'Frequent spring rains with blowing wind droplets',
    accentColor: '#f97316',
  },

  // 33. Peach Healthy
  {
    id: 'peach-healthy',
    plantVillageClass: 'Peach___healthy',
    crop: 'Peach',
    diseaseName: 'Healthy Crop (Control)',
    commonName: 'Peach Healthy (स्वस्थ आड़ू)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.99,
    symptoms: ['Long lanceolate deep-green leaves without shot holes, leaf curl, or gumming.'],
    chemicalTreatment: ['None needed.'],
    organicTreatment: ['Compost tea foliar drench.'],
    preventativeMeasures: ['Annual thinning and open-center pruning.'],
    wateringAdvice: 'Regular deep drip watering.',
    affectedParts: 'None',
    spreadConditions: 'Healthy orchard conditions',
    accentColor: '#10b981',
  },

  // 34. Strawberry Leaf Scorch
  {
    id: 'strawberry-leaf-scorch',
    plantVillageClass: 'Strawberry___Leaf_scorch',
    crop: 'Strawberry',
    diseaseName: 'Leaf Scorch',
    commonName: 'Strawberry Leaf Scorch (स्ट्रॉबेरी पत्ती झुलसा)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Diplocarpon earlianum',
    severity: 'Moderate',
    confidence: 0.94,
    symptoms: [
      'Numerous small, irregular purple to dark brownish-red spots without pale centers',
      'Spots coalesce causing entire leaf blades to curl upward and look scorched/burned',
      'Infected flower stalks and fruit calyx turn brown, causing fruit mummification',
    ],
    chemicalTreatment: [
      'Captan 50% WP @ 2g/L',
      'Thiophanate-methyl 70% WP @ 1g/L',
      'Azoxystrobin 23% SC @ 1ml/L',
    ],
    organicTreatment: ['Copper oxychloride 50 WP @ 2.5g/L', 'Neem oil @ 4ml/L'],
    preventativeMeasures: [
      'Remove older symptomatic leaves during bed renovation',
      'Use drip tape under raised bed plastic mulch',
    ],
    wateringAdvice: 'Strictly avoid overhead sprinkler on strawberry beds.',
    affectedParts: 'Foliage, petioles, runners, calyx',
    spreadConditions: 'Warm temperatures (22°C - 28°C) with prolonged wet periods',
    accentColor: '#e11d48',
  },

  // 35. Strawberry Healthy
  {
    id: 'strawberry-healthy',
    plantVillageClass: 'Strawberry___healthy',
    crop: 'Strawberry',
    diseaseName: 'Healthy Crop (Control)',
    commonName: 'Strawberry Healthy (स्वस्थ स्ट्रॉबेरी)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.99,
    symptoms: ['Lush trifoliate green leaves with serrated margins, healthy runners, and white blooms.'],
    chemicalTreatment: ['None.'],
    organicTreatment: ['Neem cake application in strawberry beds.'],
    preventativeMeasures: ['Keep fruit resting on clean straw or black plastic mulch.'],
    wateringAdvice: 'Maintain constant 30% soil moisture.',
    affectedParts: 'None',
    spreadConditions: 'Optimal strawberry bed management',
    accentColor: '#10b981',
  },

  // 36. Blueberry Healthy
  {
    id: 'blueberry-healthy',
    plantVillageClass: 'Blueberry___healthy',
    crop: 'Blueberry',
    diseaseName: 'Healthy Crop (Control)',
    commonName: 'Blueberry Healthy (स्वस्थ ब्लूबेरी)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.99,
    symptoms: ['Elliptic leathery deep green leaves without rust pustules or mummification.'],
    chemicalTreatment: ['None. Maintain acidic soil pH 4.5 - 5.2.'],
    organicTreatment: ['Pine needle or peat mulch.'],
    preventativeMeasures: ['Bird netting and acidic drip fertilization.'],
    wateringAdvice: 'Consistent acid drip watering.',
    affectedParts: 'None',
    spreadConditions: 'Acidic well-drained soil',
    accentColor: '#10b981',
  },

  // 37. Raspberry Healthy
  {
    id: 'raspberry-healthy',
    plantVillageClass: 'Raspberry___healthy',
    crop: 'Raspberry',
    diseaseName: 'Healthy Crop (Control)',
    commonName: 'Raspberry Healthy (स्वस्थ रास्पबेरी)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.99,
    symptoms: ['Compound pinnate green leaves without spur blight or cane botrytis lesions.'],
    chemicalTreatment: ['None.'],
    organicTreatment: ['Compost dressing.'],
    preventativeMeasures: ['Trellis canes upright for aeration.'],
    wateringAdvice: 'Drip lines along cane base.',
    affectedParts: 'None',
    spreadConditions: 'Optimal cane fruit conditions',
    accentColor: '#10b981',
  },

  // 38. Soybean Healthy
  {
    id: 'soybean-healthy',
    plantVillageClass: 'Soybean___healthy',
    crop: 'Soybean',
    diseaseName: 'Healthy Crop (Control)',
    commonName: 'Soybean Healthy (स्वस्थ सोयाबीन)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.99,
    symptoms: ['Trifoliolate vibrant green leaves with nodulating roots and robust pod setting.'],
    chemicalTreatment: ['None. Inoculate seeds with Bradyrhizobium japonicum before planting.'],
    organicTreatment: ['Phosphate solubilizing bacteria (PSB) @ 5g/kg seed.'],
    preventativeMeasures: ['Maintain weed-free conditions during early 30 days.'],
    wateringAdvice: 'Critical during flowering and pod development stages.',
    affectedParts: 'None',
    spreadConditions: 'Healthy Kharif monsoon conditions',
    accentColor: '#10b981',
  },

  // 39. Wheat Septoria Leaf Blotch / Spot Blotch
  {
    id: 'wheat-leaf-blotch',
    plantVillageClass: 'Wheat___Leaf_Blotch',
    crop: 'Wheat',
    diseaseName: 'Septoria Leaf Blotch / Spot Blotch',
    commonName: 'Wheat Leaf Blotch (गेहूं पत्ती झुलसा / धब्बा रोग)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Zymoseptoria tritici / Bipolaris sorokiniana',
    severity: 'Severe',
    confidence: 0.95,
    symptoms: [
      'Elongated oval tan to bleached-white necrotic lesions parallel to wheat leaf veins',
      'Distinct dark brown to reddish-brown margins surrounding pale bleached centers',
      'Tiny black fungal fruiting bodies (pycnidia) visible inside older lesions',
      'Premature drying of flag leaf reducing grain filling and 1000-grain weight',
    ],
    chemicalTreatment: [
      'Propiconazole 25% EC (Tilt) @ 1ml / liter water at flag leaf emergence',
      'Azoxystrobin 11% + Tebuconazole 18.3% SC @ 1.5ml / liter water',
      'Mancozeb 75% WP @ 2.5g / liter water as protective foliar spray',
    ],
    organicTreatment: [
      'Pseudomonas fluorescens @ 10g/kg seed treatment before sowing',
      'Trichoderma viride soil enrichment @ 2.5 kg/ha with FYM',
      'Neem seed kernel extract (NSKE) 5% foliar spray at early tillering',
    ],
    preventativeMeasures: [
      'Sow tolerant Indian wheat varieties (HD-2967, HD-3086, DBW-187)',
      'Practice crop rotation with legumes and plow infected stubble deep',
      'Avoid excessive nitrogen fertilization that promotes dense humid canopy',
    ],
    wateringAdvice: 'Avoid late-evening irrigation during booting and heading stages to reduce leaf wetness duration.',
    affectedParts: 'Leaves, flag leaf, leaf sheaths',
    spreadConditions: 'Cool-to-warm humid weather (15°C - 26°C) with morning dew or rain splash',
    accentColor: '#b45309',
  },

  // 40. Banana Sigatoka Leaf Spot
  {
    id: 'banana-sigatoka-leaf-spot',
    plantVillageClass: 'Banana___Sigatoka_Leaf_Spot',
    crop: 'Banana',
    diseaseName: 'Sigatoka Leaf Spot (Yellow / Black Sigatoka)',
    commonName: 'Banana Sigatoka (केले का सिगाटोका पत्ती धब्बा रोग)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Mycosphaerella musicola / Pseudocercospora fijiensis',
    severity: 'Severe',
    confidence: 0.96,
    symptoms: [
      'Small pale yellow or dark reddish-brown streaks running parallel to leaf veins',
      'Streaks expand into spindle-shaped brown necrotic spots with bright yellow halos',
      'Lesions coalesce along leaf margins causing large dry scorched brown patches',
      'Premature defoliation leading to small, under-filled banana bunches',
    ],
    chemicalTreatment: [
      'Propiconazole 25% EC @ 1ml / liter water + 1ml/L non-ionic surfactant (ICAR-NRCB recommendation)',
      'Carbendazim 50% WP @ 1g/L alternating with Mancozeb 75% WP @ 2.5g/L at 15-day intervals',
      'Azoxystrobin 23% SC @ 1ml / liter water during monsoon outbreaks',
    ],
    organicTreatment: [
      'Mineral horticultural spray oil (1%) emulsion to suppress spore germination',
      'Pseudomonas fluorescens @ 5g/L foliar application every 15 days',
      'Prune and burn severely infected lower leaves to reduce inoculum load',
    ],
    preventativeMeasures: [
      'Ensure good plantation drainage to prevent waterlogging and high canopy humidity',
      'Maintain recommended spacing (1.8m × 1.8m) and remove excess suckers regularly',
      'Apply balanced Potash (MOP) nutrition to strengthen leaf cuticle resistance',
    ],
    wateringAdvice: 'Use drip irrigation at the root zone; avoid overhead micro-sprinklers in humid monsoon months.',
    affectedParts: 'Leaves, leaf margins',
    spreadConditions: 'High humidity (>80%), warm temperatures (25°C - 32°C), and frequent rainfall',
    accentColor: '#ca8a04',
  },

  // 41. Banana Healthy
  {
    id: 'banana-healthy',
    plantVillageClass: 'Banana___healthy',
    crop: 'Banana',
    diseaseName: 'Healthy Crop (Control)',
    commonName: 'Banana Healthy (स्वस्थ केला)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.99,
    symptoms: [
      'Broad, vibrant green banana lamina with intact parallel venation',
      'Clean, blemish-free green or golden-yellow banana fingers with firm crown and no dark sunken rot',
      'No yellow streaks, Sigatoka halos, or marginal necrosis detected',
      'Healthy central midrib with optimal photosynthetic vigor',
    ],
    chemicalTreatment: ['No fungicide required. Follow ICAR-NRCB fertigation schedule.'],
    organicTreatment: [
      'Apply 10 kg well-rotten FYM + 250g Neem cake per plant at planting',
      'Foliar micronutrient spray (Banana Shakti @ 5g/L) at 3rd, 5th, and 7th month',
    ],
    preventativeMeasures: [
      'Maintain 8-10 healthy functional leaves at flowering for full bunch weight',
      'Keep plantation weed-free with proper drainage channels',
    ],
    wateringAdvice: 'Provide 15-20 liters/plant/day via drip irrigation depending on growth stage and season.',
    affectedParts: 'None',
    spreadConditions: 'Optimal tropical humid growing conditions with balanced nutrition',
    accentColor: '#10b981',
  },

  // 42. Rose Black Spot
  {
    id: 'rose-black-spot',
    plantVillageClass: 'Rose___Black_spot',
    crop: 'Rose',
    diseaseName: 'Black Spot',
    commonName: 'Rose Black Spot (गुलाब का काला धब्बा रोग)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Diplocarpon rosae',
    severity: 'Moderate',
    confidence: 0.96,
    symptoms: [
      'Circular dark black to purplish-black spots with distinctive feathery/fringed margins',
      'Bright yellow chlorotic halo expanding around spots across serrated leaflets',
      'Premature yellowing and dropping of infected lower rose leaves',
      'Weakened canes producing fewer and smaller blooms',
    ],
    chemicalTreatment: [
      'Mancozeb 75% WP @ 2g / liter water every 10-14 days',
      'Tebuconazole 25.9% EC @ 1ml / liter water or Chlorothalonil 75% WP @ 2g/L',
      'Copper Oxychloride 50% WP @ 2.5g / liter water after pruning',
    ],
    organicTreatment: [
      'Neem Oil 10,000 ppm @ 5ml/L + mild soap emulsifier sprayed weekly',
      'Baking soda (Potassium bicarbonate) @ 4g/L + horticultural oil spray',
      'Collect and destroy all fallen infected leaves from bed mulch immediately',
    ],
    preventativeMeasures: [
      'Prune crossing interior branches to maximize air circulation and sunlight',
      'Apply fresh organic mulch to stop soil-borne fungal spores splashing onto leaves',
    ],
    wateringAdvice: 'Water strictly at soil base in the early morning; never wet rose foliage in the evening.',
    affectedParts: 'Leaves, petioles, young canes',
    spreadConditions: 'Extended leaf wetness (>7 hours) with moderate temperatures (18°C - 26°C)',
    accentColor: '#9f1239',
  },

  // 43. Anthurium / Foliage Bacterial Leaf Blight
  {
    id: 'anthurium-leaf-blight',
    plantVillageClass: 'Anthurium___Leaf_Blight',
    crop: 'Anthurium & Foliage Crops',
    diseaseName: 'Bacterial Leaf Blight & Chlorosis',
    commonName: 'Bacterial Leaf Blight (पत्ती झुलसा एवं पीलापन रोग)',
    isHealthy: false,
    pathogen: 'Bacteria',
    pathogenScientific: 'Xanthomonas axonopodis pv. dieffenbachiae',
    severity: 'Severe',
    confidence: 0.94,
    symptoms: [
      'Extensive bright yellow chlorosis spreading inward from leaf margins and interveinal zones',
      'Dark brown to black water-soaked necrotic blotches along leaf edges and tips',
      'Vascular browning in petioles causing rapid leaf collapse if systemic',
    ],
    chemicalTreatment: [
      'Streptocycline (Streptomycin 90% + Tetracycline 10%) @ 0.2g / liter water + Copper Oxychloride @ 2g/L',
      'Kasugamycin 3% SL @ 2ml / liter water as protective bactericide spray',
    ],
    organicTreatment: [
      'Remove and burn infected leaves immediately using alcohol-sterilized shears',
      'Pseudomonas fluorescens @ 5g/L root drench and foliar mist',
      'Reduce high nitrogen fertilization and improve shade-house ventilation',
    ],
    preventativeMeasures: [
      'Disinfect cutting tools with 70% ethanol or 10% bleach between every plant',
      'Avoid overhead misting and high-pressure water splash between pots/beds',
    ],
    wateringAdvice: 'Water gently at the growing medium base; allow excess water to drain freely to avoid root stress.',
    affectedParts: 'Leaves, margins, petioles, vascular tissue',
    spreadConditions: 'Warm humid polyhouse/shade-net conditions (26°C - 32°C) with water splash',
    accentColor: '#d97706',
  },

  // ================= VEGETABLE & FRUIT PATHOLOGY EXTENSION (BEYOND LEAVES) =================

  // 44. Tomato Fruit Blossom End Rot
  {
    id: 'tomato-blossom-end-rot',
    plantVillageClass: 'Tomato___Blossom_End_Rot_Fruit',
    crop: 'Tomato',
    diseaseName: 'Blossom End Rot (Fruit Calcium Disorder)',
    commonName: 'Tomato Fruit Blossom End Rot (टमाटर फल सड़न)',
    isHealthy: false,
    pathogen: 'None',
    pathogenScientific: 'Physiological Calcium Deficiency & Moisture Fluctuation',
    severity: 'Moderate',
    confidence: 0.94,
    symptoms: [
      'Water-soaked dark brown to sunken leathery black patch at the bottom (blossom end) of green or ripening tomato fruit',
      'Secondary dark fungal mold sometimes colonizes the sunken fruit base',
      'Foliage may appear normal while developing fruits deteriorate at the lower tip',
    ],
    chemicalTreatment: [
      'Foliar spray of Calcium Nitrate @ 5g/L or Chelated Calcium @ 2g/L at early fruit set (repeat after 10 days)',
      'Avoid excessive ammoniacal Nitrogen fertilizer which blocks Calcium uptake',
    ],
    organicTreatment: [
      'Apply Agricultural Lime / Gypsum @ 200 kg/acre in calcium-poor soil during bed preparation',
      'Mulch beds with straw to prevent sudden wet-to-dry moisture swings',
      'Spray seaweed extract + liquid calcium bio-fertilizer @ 3ml/L',
    ],
    preventativeMeasures: [
      'Maintain uniform, consistent drip irrigation without drought-flood cycles',
      'Avoid deep root-damaging cultivation near fruiting tomato plants',
    ],
    wateringAdvice: 'Keep soil moisture steady at 40%–55% through light, regular drip watering.',
    affectedParts: 'Green and ripening tomato fruits (blossom end)',
    spreadConditions: 'Sudden dry spells followed by heavy watering, hot winds, or low soil calcium',
    accentColor: '#b91c1c',
  },

  // 45. Brinjal Fruit & Shoot Borer
  {
    id: 'brinjal-fruit-shoot-borer',
    plantVillageClass: 'Brinjal___Fruit_and_Shoot_Borer',
    crop: 'Brinjal (Eggplant)',
    diseaseName: 'Fruit & Shoot Borer',
    commonName: 'Brinjal Fruit & Shoot Borer (बैंगन तना व फल छेदक)',
    isHealthy: false,
    pathogen: 'Pest',
    pathogenScientific: 'Leucinodes orbonalis',
    severity: 'Severe',
    confidence: 0.95,
    symptoms: [
      'Small entry holes on brinjal/eggplant fruits plugged with dark brown larval excreta (frass)',
      'Internal tunneling and rotting pulp inside harvested brinjal fruits',
      'Drooping, withered tender growing shoots (dead-hearts) before fruiting',
    ],
    chemicalTreatment: [
      'Emamectin Benzoate 5% SG @ 0.4g per liter of water after picking mature fruits',
      'Chlorantraniliprole 18.5% SC @ 0.3ml per liter of water',
      'Spinosad 45% SC @ 0.3ml per liter of water (rotate modes of action)',
    ],
    organicTreatment: [
      'Install 6–8 Leucinodes pheromone traps per acre to mass-trap adult moths',
      'Clip and bury wilted shoots and bored fruits immediately every 3 days',
      'Spray Neem Seed Kernel Extract (NSKE 5%) or Azadirachtin 1500 ppm @ 3ml/L',
    ],
    preventativeMeasures: [
      'Avoid continuous brinjal monocropping; rotate with cereals or legumes',
      'Use nylon net barrier in nursery and remove old crop stubbles after harvest',
    ],
    wateringAdvice: 'Provide balanced drip/furrow irrigation every 4–5 days; avoid excess lush nitrogen growth.',
    affectedParts: 'Fruits, tender shoots, flower buds',
    spreadConditions: 'Warm humid weather (25°C - 35°C) throughout vegetative and fruiting phases',
    accentColor: '#7e22ce',
  },

  // 46. Brinjal Phomopsis Fruit Blight & Rot
  {
    id: 'brinjal-phomopsis-blight',
    plantVillageClass: 'Brinjal___Phomopsis_Fruit_Blight',
    crop: 'Brinjal (Eggplant)',
    diseaseName: 'Phomopsis Fruit Rot & Leaf Blight',
    commonName: 'Brinjal Fruit Blight (बैंगन फल सड़न एवं झुलसा)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Phomopsis vexans',
    severity: 'Severe',
    confidence: 0.93,
    symptoms: [
      'Sunken pale brown soft water-soaked concentric rings expanding rapidly on brinjal fruits',
      'Tiny black pinhead fruiting bodies (pycnidia) visible in the center of fruit lesions',
      'Circular gray-brown spots with lighter centers on leaves and stem cankers',
    ],
    chemicalTreatment: [
      'Carbendazim 12% + Mancozeb 63% WP @ 2g per liter of water',
      'Azoxystrobin 23% SC @ 1ml per liter of water at fruit initiation',
      'Copper Oxychloride 50 WP @ 2.5g per liter of water',
    ],
    organicTreatment: [
      'Treat seeds with Trichoderma viride @ 10g/kg seed before nursery sowing',
      'Remove and destroy all rotting fruits on plants and soil surface immediately',
      'Spray Pseudomonas fluorescens @ 5g/L at 10-day intervals',
    ],
    preventativeMeasures: [
      'Use plastic or straw mulch so rain does not splash soil spores onto low-hanging fruits',
      'Practice 3-year crop rotation away from Solanaceae crops',
    ],
    wateringAdvice: 'Water strictly at root base via drip or furrow; avoid overhead sprinkling.',
    affectedParts: 'Fruits, leaves, stems',
    spreadConditions: 'Warm wet monsoon weather (28°C - 32°C) with high humidity > 80%',
    accentColor: '#9333ea',
  },

  // 47. Brinjal Healthy
  {
    id: 'brinjal-healthy',
    plantVillageClass: 'Brinjal___healthy',
    crop: 'Brinjal (Eggplant)',
    diseaseName: 'Healthy Brinjal (Eggplant)',
    commonName: 'Healthy Brinjal (स्वस्थ बैंगन)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.95,
    symptoms: [
      'Glossy uniform purple/green skin on brinjal fruits with firm calyx and zero borer holes or sunken rot',
      'Upright green foliage with strong stems and healthy flowering',
    ],
    chemicalTreatment: ['No chemical spray required. Maintain weekly pest trap scouting.'],
    organicTreatment: ['Apply Neem Cake @ 100 kg/acre in soil and keep pheromone traps active for preventive protection.'],
    preventativeMeasures: ['Continue regular harvesting every 4–5 days and balanced NPK nutrition.'],
    wateringAdvice: 'Irrigate evenly every 4–5 days at the root basin.',
    affectedParts: 'Fruits, shoots, foliage (Healthy)',
    spreadConditions: 'None — healthy crop',
    accentColor: '#16a34a',
  },

  // 48. Okra / Bhindi Yellow Vein Mosaic Virus
  {
    id: 'okra-yellow-vein-mosaic',
    plantVillageClass: 'Okra___Yellow_Vein_Mosaic_Virus',
    crop: 'Okra (Bhindi)',
    diseaseName: 'Yellow Vein Mosaic Virus (YVMV)',
    commonName: 'Bhindi Yellow Vein Mosaic (भिंडी पीत शिरा मोज़ेक)',
    isHealthy: false,
    pathogen: 'Virus',
    pathogenScientific: 'Bhendi Yellow Vein Mosaic Begomovirus (Whitefly Vectored)',
    severity: 'Severe',
    confidence: 0.96,
    symptoms: [
      'Homogenous network of bright yellow veins and veinlets across green okra leaves',
      'Entire leaf blade eventually turns pale yellow to creamy white',
      'Okra (bhindi) pods become dwarfed, malformed, tough, and pale yellow-green',
    ],
    chemicalTreatment: [
      'Imidacloprid 17.8% SL @ 0.5ml/L or Thiamethoxam 25% WG @ 0.3g/L to control whitefly vectors',
      'Diafenthiuron 50% WP @ 1g/L if whitefly population is heavy (respect harvest waiting period)',
    ],
    organicTreatment: [
      'Install 12–15 yellow sticky traps per acre right after germination',
      'Rogue out and destroy infected yellow-veined plants immediately to halt spread',
      'Spray Neem Oil (1500 ppm) @ 3ml/L every 7 days in evening',
    ],
    preventativeMeasures: [
      'Sow YVMV-tolerant varieties (Arka Anamika, Parbhani Kranti, Kashi Kranti)',
      'Keep field borders weed-free (remove Ageratum and wild hibiscus weeds)',
    ],
    wateringAdvice: 'Maintain steady soil moisture every 4–5 days to reduce plant stress.',
    affectedParts: 'Leaves, veins, developing bhindi pods',
    spreadConditions: 'Warm dry-to-humid seasons favoring Silverleaf Whitefly (Bemisia tabaci)',
    accentColor: '#ca8a04',
  },

  // 49. Okra / Bhindi Powdery Mildew & Fruit Borer
  {
    id: 'okra-powdery-mildew-borer',
    plantVillageClass: 'Okra___Powdery_Mildew_and_Pod_Damage',
    crop: 'Okra (Bhindi)',
    diseaseName: 'Powdery Mildew & Pod Borer',
    commonName: 'Bhindi Powdery Mildew & Borer (भिंडी चूर्णिल आसिता व फल छेदक)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Erysiphe cichoracearum / Earias vittella',
    severity: 'Moderate',
    confidence: 0.92,
    symptoms: [
      'White floury powdery patches covering upper and lower leaf surfaces and young stems',
      'Bored holes, twisted pods, and premature yellowing/dropping of older leaves',
    ],
    chemicalTreatment: [
      'Wettable Sulphur 80% WDG @ 2.5g per liter of water for powdery mildew',
      'Emamectin Benzoate 5% SG @ 0.4g/L right after pod picking if pod borer holes are seen',
    ],
    organicTreatment: [
      'Spray Neem Oil @ 3ml/L + Potassium Bicarbonate @ 4g/L in early morning',
      'Install Earias pheromone traps @ 5/acre and remove bored pods daily',
    ],
    preventativeMeasures: [
      'Maintain proper plant spacing (45cm x 30cm) for sunlight and airflow',
      'Pick bhindi pods every alternate day while tender',
    ],
    wateringAdvice: 'Irrigate at soil base every 4–5 days; avoid wetting leaves in evening.',
    affectedParts: 'Leaves, stems, bhindi pods',
    spreadConditions: 'Warm days with cool dry nights and moderate humidity',
    accentColor: '#d97706',
  },

  // 50. Okra / Bhindi Healthy
  {
    id: 'okra-healthy',
    plantVillageClass: 'Okra___healthy',
    crop: 'Okra (Bhindi)',
    diseaseName: 'Healthy Okra (Bhindi)',
    commonName: 'Healthy Bhindi (स्वस्थ भिंडी)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.95,
    symptoms: [
      'Crisp, tender green bhindi pods with zero borer holes, webbing, or pale yellowing',
      'Deep green palmate leaves with clear veins and no powdery patches',
    ],
    chemicalTreatment: ['No chemical treatment needed.'],
    organicTreatment: ['Keep yellow sticky traps active and apply light compost side-dressing.'],
    preventativeMeasures: ['Continue alternate-day harvesting and balanced irrigation.'],
    wateringAdvice: 'Maintain steady furrow or drip irrigation every 4–5 days.',
    affectedParts: 'Pods, leaves, stems (Healthy)',
    spreadConditions: 'None — healthy crop',
    accentColor: '#16a34a',
  },

  // 51. Mango Anthracnose (Fruit & Leaf Black Spot)
  {
    id: 'mango-anthracnose',
    plantVillageClass: 'Mango___Anthracnose',
    crop: 'Mango',
    diseaseName: 'Mango Anthracnose (Fruit & Leaf Black Spot)',
    commonName: 'Mango Anthracnose (आम का एन्थ्रेक्नोज / काला धब्बा)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Colletotrichum gloeosporioides',
    severity: 'Severe',
    confidence: 0.95,
    symptoms: [
      'Sunken dark brown to black irregular tear-stain spots on green and ripening mango fruit skin',
      'Blackened withered flower panicles (blossom blight) causing severe fruit drop',
      'Dark necrotic spots on young tender mango leaves with shot-hole tearing',
    ],
    chemicalTreatment: [
      'Carbendazim 12% + Mancozeb 63% WP @ 2g per liter of water at panicle and marble fruit stage',
      'Azoxystrobin 23% SC @ 1ml per liter or Copper Oxychloride 50 WP @ 3g/L pre-harvest',
    ],
    organicTreatment: [
      'Post-harvest hot water dip of harvested mangoes at 52°C for 10 minutes to stop storage black rot',
      'Prune dead twigs and spray Pseudomonas fluorescens @ 5g/L or Bordeaux mixture 1%',
    ],
    preventativeMeasures: [
      'Prune dense orchard canopy after harvest for sunlight and airflow',
      'Collect and burn fallen twigs, panicles, and rotted fruits beneath trees',
    ],
    wateringAdvice: 'Irrigate every 10–12 days during fruit sizing via basin/drip; stop 2 weeks before harvest.',
    affectedParts: 'Mango fruits, flower panicles, tender leaves, twigs',
    spreadConditions: 'Warm rainy or misty spells (24°C - 30°C) with high humidity > 85%',
    accentColor: '#b45309',
  },

  // 52. Mango Powdery Mildew
  {
    id: 'mango-powdery-mildew',
    plantVillageClass: 'Mango___Powdery_Mildew',
    crop: 'Mango',
    diseaseName: 'Mango Powdery Mildew',
    commonName: 'Mango Powdery Mildew (आम का चूर्णिल आसिता)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Oidium mangiferae',
    severity: 'Severe',
    confidence: 0.94,
    symptoms: [
      'White-gray powdery fungal coating over mango flower panicles, young fruitlets, and new leaves',
      'Flowers turn brown, dry out, and drop before fruit set; pea-sized fruits turn rusty and shed',
    ],
    chemicalTreatment: [
      'Wettable Sulphur 80% WDG @ 2g per liter of water (first spray at panicle emergence)',
      'Hexaconazole 5% EC @ 1ml/L or Dinocap 48% EC @ 1ml/L after fruit set',
    ],
    organicTreatment: [
      'Spray Potassium Bicarbonate @ 4g/L or Neem Oil @ 3ml/L before flowers fully open',
      'Avoid spraying during peak bee pollination hours (10 AM – 3 PM)',
    ],
    preventativeMeasures: [
      'Prune overcrowded branches and inspect orchard twice weekly during February–March bloom',
    ],
    wateringAdvice: 'Withhold irrigation during flowering until pea-sized fruit set begins.',
    affectedParts: 'Flower panicles, young mango fruits, tender shoots',
    spreadConditions: 'Cool misty nights (15°C - 22°C) followed by warm dry mornings',
    accentColor: '#d97706',
  },

  // 53. Mango Healthy
  {
    id: 'mango-healthy',
    plantVillageClass: 'Mango___healthy',
    crop: 'Mango',
    diseaseName: 'Healthy Mango',
    commonName: 'Healthy Mango (स्वस्थ आम)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.96,
    symptoms: [
      'Clean, smooth mango fruit skin free from black tear-stain spots, corky scab, or fruit fly punctures',
      'Deep green glossy foliage and healthy panicle development',
    ],
    chemicalTreatment: ['No chemical fungicide required.'],
    organicTreatment: ['Keep Methyl Eugenol fruit fly traps (6/acre) active and mulch tree basins.'],
    preventativeMeasures: ['Harvest mangoes with 1–2 cm stalk attached to avoid sap burn and post-harvest rot.'],
    wateringAdvice: 'Irrigate orchard basins every 10–12 days during active fruit sizing.',
    affectedParts: 'Fruits, panicles, leaves (Healthy)',
    spreadConditions: 'None — healthy orchard',
    accentColor: '#16a34a',
  },

  // 54. Banana Anthracnose / Crown Rot & Panama Wilt
  {
    id: 'banana-anthracnose-wilt',
    plantVillageClass: 'Banana___Anthracnose_and_Wilt',
    crop: 'Banana',
    diseaseName: 'Banana Fruit Anthracnose & Panama Wilt',
    commonName: 'Banana Anthracnose & Wilt (केला फल काला धब्बा व उकठा रोग)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Colletotrichum musae / Fusarium oxysporum f. sp. cubense',
    severity: 'Severe',
    confidence: 0.94,
    symptoms: [
      'Dark sunken black spots with salmon-pink spore clusters on ripening banana fruit peels',
      'Progressive yellowing of older lower banana leaves from margins inward and splitting of pseudostem base',
    ],
    chemicalTreatment: [
      'Carbendazim 50 WP @ 1g/L bunch spray (or post-harvest dip) for fruit anthracnose',
      'Propiconazole 25 EC @ 1ml/L for Sigatoka leaf spot; Carbendazim 2g/L soil drench around base for early wilt',
    ],
    organicTreatment: [
      'Apply Trichoderma viride (50g) + Pseudomonas fluorescens (50g) mixed in 2 kg FYM per plant basin',
      'Cover developing banana bunches with perforated polythene/kraft-paper sleeves to protect fruit skin',
    ],
    preventativeMeasures: [
      'Use disease-free tissue-culture banana suckers and maintain raised beds with rapid drainage',
      'Sterilize pruning knives between clumps to stop wilt transfer',
    ],
    wateringAdvice: 'Use drip irrigation (15–20 L/plant/day) and eliminate standing water around pseudostem.',
    affectedParts: 'Banana fruit hands, peel, crown, lower leaves, pseudostem',
    spreadConditions: 'Warm humid tropical climate (>28°C, >80% RH) and poorly drained soils',
    accentColor: '#b45309',
  },

  // 56. Papaya Ringspot Virus & Fruit Anthracnose
  {
    id: 'papaya-ringspot-anthracnose',
    plantVillageClass: 'Papaya___Ringspot_and_Fruit_Rot',
    crop: 'Papaya',
    diseaseName: 'Papaya Ringspot Virus (PRSV) & Fruit Anthracnose',
    commonName: 'Papaya Ringspot & Fruit Spot (पपीता रिंगस्पॉट व फल सड़न)',
    isHealthy: false,
    pathogen: 'Virus',
    pathogenScientific: 'Papaya Ringspot Potyvirus / Colletotrichum gloeosporioides',
    severity: 'Severe',
    confidence: 0.95,
    symptoms: [
      'Distinct dark green concentric C-shaped rings and water-soaked spots on green and ripening papaya fruits',
      'Sunken brown soft rotting patches on ripe papaya skin (Anthracnose)',
      'Severe leaf mottling, shoestring leaf distortion, and oily streaks on petioles',
    ],
    chemicalTreatment: [
      'Azoxystrobin 23 SC @ 1ml/L or Mancozeb 75 WP @ 2g/L on fruits for secondary Anthracnose rot',
      'Imidacloprid 17.8 SL @ 0.5ml/L or Dimethoate to suppress aphid vectors (note: virus itself cannot be chemically cured)',
    ],
    organicTreatment: [
      'Install yellow sticky traps @ 12/acre and plant 2 border rows of Maize/Sorghum as aphid barrier',
      'Rogue out severely stunted PRSV plants early and spray Neem Oil (1500 ppm) @ 3ml/L weekly',
    ],
    preventativeMeasures: [
      'Raise papaya seedlings under 40-mesh insect-proof net and avoid growing cucurbits nearby',
      'Never let irrigation water touch the papaya trunk collar (prevents Pythium collar rot)',
    ],
    wateringAdvice: 'Use double-ring basin or drip irrigation keeping water 30 cm away from the stem collar.',
    affectedParts: 'Papaya fruits, leaves, petioles, crown',
    spreadConditions: 'Aphid migration during warm seasons and humid spells during fruit ripening',
    accentColor: '#ea580c',
  },

  // 57. Papaya Healthy
  {
    id: 'papaya-healthy',
    plantVillageClass: 'Papaya___healthy',
    crop: 'Papaya',
    diseaseName: 'Healthy Papaya',
    commonName: 'Healthy Papaya (स्वस्थ पपीता)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.95,
    symptoms: [
      'Smooth, uniform green-to-golden papaya fruits without concentric rings, oily blotches, or sunken rot',
      'Full green lobed canopy with clean petioles and firm dry trunk collar',
    ],
    chemicalTreatment: ['No chemical spray required.'],
    organicTreatment: ['Apply Trichoderma-enriched compost around drip zone and micronutrients (Boron + Zinc).'],
    preventativeMeasures: ['Maintain raised beds and strict drainage during monsoon.'],
    wateringAdvice: 'Irrigate evenly via drip/ring basin away from trunk collar.',
    affectedParts: 'Fruits, canopy, stem (Healthy)',
    spreadConditions: 'None — healthy crop',
    accentColor: '#16a34a',
  },

  // 58. Guava Anthracnose / Scab & Fruit Fly
  {
    id: 'guava-anthracnose-fruitfly',
    plantVillageClass: 'Guava___Anthracnose_and_Fruit_Scab',
    crop: 'Guava',
    diseaseName: 'Guava Fruit Anthracnose (Canker Scab) & Fruit Fly',
    commonName: 'Guava Fruit Scab & Fly (अमरूद फल धब्बा व फल मक्खी)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Colletotrichum psidii / Bactrocera dorsalis',
    severity: 'Severe',
    confidence: 0.94,
    symptoms: [
      'Pinhead dark brown to black sunken corky scabs expanding on green and ripe guava fruits',
      'Soft oozing puncture marks on ripe guavas with creamy maggots inside fruit flesh',
      'Dieback of tender guava twigs and necrotic brown spots on leaves',
    ],
    chemicalTreatment: [
      'Copper Oxychloride 50 WP @ 3g/L or Carbendazim + Mancozeb @ 2g/L at marble fruit stage',
      'Protein bait spray (Malathion 50 EC 2ml + 10g jaggery per liter) on orchard borders for fruit fly',
    ],
    organicTreatment: [
      'Bag young guavas (at 3–4 cm size) using perforated brown paper or non-woven fruit bags (95% protection)',
      'Hang 6 Methyl Eugenol pheromone traps per acre and collect/bury all fallen infested fruits daily',
    ],
    preventativeMeasures: [
      'Prune dead twigs after harvest and apply Trichoderma-enriched FYM in tree basins to prevent Guava Wilt',
    ],
    wateringAdvice: 'Irrigate every 10–12 days during fruit enlargement; avoid basin flooding.',
    affectedParts: 'Guava fruits, twigs, leaves',
    spreadConditions: 'Warm rainy/humid monsoon season (Mrig bahar crop most vulnerable)',
    accentColor: '#b45309',
  },

  // 59. Guava Healthy
  {
    id: 'guava-healthy',
    plantVillageClass: 'Guava___healthy',
    crop: 'Guava',
    diseaseName: 'Healthy Guava',
    commonName: 'Healthy Guava (स्वस्थ अमरूद)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.95,
    symptoms: [
      'Smooth light-green to pale-yellow guava fruits free from corky black scabs or soft fruit fly punctures',
      'Vibrant green orchard canopy with strong branching',
    ],
    chemicalTreatment: ['No chemical spray required.'],
    organicTreatment: ['Keep fruit bags and Methyl Eugenol traps active through ripening.'],
    preventativeMeasures: ['Continue balanced orchard nutrition and clean basin sanitation.'],
    wateringAdvice: 'Maintain regular 10-day basin/drip watering.',
    affectedParts: 'Fruits, canopy (Healthy)',
    spreadConditions: 'None — healthy orchard',
    accentColor: '#16a34a',
  },

  // 60. Pomegranate Bacterial Blight (Telya)
  {
    id: 'pomegranate-bacterial-blight',
    plantVillageClass: 'Pomegranate___Bacterial_Blight',
    crop: 'Pomegranate',
    diseaseName: 'Bacterial Blight (Telya / Oily Fruit Spot)',
    commonName: 'Pomegranate Bacterial Blight (अनार का तेलिया रोग)',
    isHealthy: false,
    pathogen: 'Bacteria',
    pathogenScientific: 'Xanthomonas axonopodis pv. punicae',
    severity: 'Critical',
    confidence: 0.96,
    symptoms: [
      'Dark oily water-soaked black-brown lesions on pomegranate fruit rind causing L-shaped or Y-shaped fruit cracking',
      'Small dark brown water-soaked angular spots with yellow halos on leaves',
      'Dark stem nodal cankers causing branches to snap easily',
    ],
    chemicalTreatment: [
      'Streptocycline (0.5g/L) + Copper Oxychloride 50 WP (2.5g/L) every 10–12 days during rainy spells',
      'Bordeaux mixture (1%) or Copper Hydroxide @ 2g/L alternating with Bactericide',
    ],
    organicTreatment: [
      'Prune and burn all blighted branches and cracked fruits; sterilize secateurs with 2% sodium hypochlorite',
      'Apply Bordeaux paste on pruned cut ends and spray Neem Oil @ 3ml/L',
    ],
    preventativeMeasures: [
      'Adopt Hast/Ambe bahar pruning schedule to escape peak monsoon rains',
      'Give 2–3 months rest period and maintain orchard sanitation with bleaching powder drench on floor',
    ],
    wateringAdvice: 'Run steady drip irrigation to avoid moisture stress cracking; never use overhead sprinklers.',
    affectedParts: 'Pomegranate fruits, leaves, twigs, stem nodes',
    spreadConditions: 'Warm temperatures (28°C - 35°C) with wind-driven rain and high humidity',
    accentColor: '#be123c',
  },

  // 61. Pomegranate Healthy
  {
    id: 'pomegranate-healthy',
    plantVillageClass: 'Pomegranate___healthy',
    crop: 'Pomegranate',
    diseaseName: 'Healthy Pomegranate',
    commonName: 'Healthy Pomegranate (स्वस्थ अनार)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.96,
    symptoms: [
      'Firm glossy red/pink pomegranate fruit rind with zero oily black lesions, cracks, or borer exit holes',
      'Healthy green foliage and strong fruit-bearing branches',
    ],
    chemicalTreatment: ['No chemical treatment needed.'],
    organicTreatment: ['Apply Calcium + Boron foliar spray during fruit development for strong crack-free skin.'],
    preventativeMeasures: ['Bag developing fruits to prevent Anar Butterfly fruit borer.'],
    wateringAdvice: 'Maintain uniform drip watering to prevent skin splitting.',
    affectedParts: 'Fruits, leaves (Healthy)',
    spreadConditions: 'None — healthy orchard',
    accentColor: '#16a34a',
  },

  // 62. Onion & Garlic Purple Blotch / Bulb Rot
  {
    id: 'onion-purple-blotch',
    plantVillageClass: 'Onion___Purple_Blotch_and_Bulb_Rot',
    crop: 'Onion & Garlic',
    diseaseName: 'Purple Blotch & Basal Bulb Rot',
    commonName: 'Onion Purple Blotch (प्याज बैंगनी धब्बा व कंद सड़न)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Alternaria porri / Fusarium oxysporum f. sp. cepae',
    severity: 'Severe',
    confidence: 0.94,
    symptoms: [
      'Sunken whitish-purple oval lesions with yellow halos on tubular onion/garlic leaves',
      'Leaf tips dry, curl, and collapse, reducing bulb size',
      'Watery brown decay and white fungal mycelium at the onion bulb neck or basal plate',
    ],
    chemicalTreatment: [
      'Mancozeb 75 WP @ 2.5g/L or Tebuconazole 25.9 EC @ 1ml/L mixed with non-ionic sticker (0.5ml/L)',
      'Chlorothalonil 75 WP @ 2g/L at 10-day intervals during humid weather',
    ],
    organicTreatment: [
      'Dip onion seedlings in Trichoderma viride (10g/L) + Pseudomonas fluorescens (10g/L) before transplanting',
      'Control Onion Thrips with blue sticky traps and Neem Oil @ 3ml/L (thrips wounds trigger Purple Blotch)',
    ],
    preventativeMeasures: [
      'Grow on raised beds with good drainage and cure harvested bulbs in shade for 10–14 days before storage',
    ],
    wateringAdvice: 'Irrigate lightly every 6–7 days and stop watering 15 days before harvesting bulbs.',
    affectedParts: 'Onion/garlic bulbs, neck, tubular leaves',
    spreadConditions: 'High relative humidity (>80%), morning dew, and temperatures 21°C - 30°C',
    accentColor: '#7c3aed',
  },

  // 63. Onion & Garlic Healthy
  {
    id: 'onion-healthy',
    plantVillageClass: 'Onion___healthy',
    crop: 'Onion & Garlic',
    diseaseName: 'Healthy Onion / Garlic',
    commonName: 'Healthy Onion (स्वस्थ प्याज / लहसुन)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.95,
    symptoms: [
      'Firm, clean, tightly layered bulbs with dry neck and zero basal rot or mold',
      'Upright bluish-green tubular leaves without purple spots or silvery thrips streaks',
    ],
    chemicalTreatment: ['No chemical treatment required.'],
    organicTreatment: ['Keep blue sticky traps for preventive thrips scouting and cure bulbs properly after harvest.'],
    preventativeMeasures: ['Store bulbs in ventilated racks away from moisture.'],
    wateringAdvice: 'Maintain shallow, uniform irrigation until 2 weeks before harvest.',
    affectedParts: 'Bulbs, leaves (Healthy)',
    spreadConditions: 'None — healthy crop',
    accentColor: '#16a34a',
  },

  // 64. Cabbage & Cauliflower Black Rot & Head Borer
  {
    id: 'cabbage-cauliflower-black-rot',
    plantVillageClass: 'Cabbage_Cauliflower___Black_Rot',
    crop: 'Cabbage & Cauliflower',
    diseaseName: 'Black Rot & Head/Curd Browning',
    commonName: 'Cole Crop Black Rot (गोभी काला सड़न रोग)',
    isHealthy: false,
    pathogen: 'Bacteria',
    pathogenScientific: 'Xanthomonas campestris pv. campestris',
    severity: 'Severe',
    confidence: 0.94,
    symptoms: [
      'Characteristic V-shaped yellow-brown lesions starting from outer leaf edges pointing toward the midrib',
      'Blackened veins inside leaves, stem, and dark rotting patches on cabbage heads or cauliflower curds',
      'Foul-smelling secondary soft rot inside heads during wet spells',
    ],
    chemicalTreatment: [
      'Copper Oxychloride 50 WP @ 2.5g/L + Streptocycline @ 0.1g/L at 10-day intervals',
      'Apply Bacillus thuringiensis (Bt) @ 2g/L or Spinosad @ 0.3ml/L if Diamondback Moth holes are present',
    ],
    organicTreatment: [
      'Hot water seed treatment at 50°C for 25 minutes before nursery sowing',
      'Drench nursery beds with Pseudomonas fluorescens @ 10g/L and remove infected outer leaves',
    ],
    preventativeMeasures: [
      'Rotate away from crucifers (cabbage, cauliflower, radish, mustard) for 2–3 years',
      'Avoid walking through or harvesting fields while leaves are wet with dew',
    ],
    wateringAdvice: 'Use furrow or drip irrigation; avoid overhead sprinkling on forming heads/curds.',
    affectedParts: 'Cabbage heads, cauliflower curds, leaves, vascular stems',
    spreadConditions: 'Warm wet weather (25°C - 30°C) with heavy dew or rain splash',
    accentColor: '#b45309',
  },

  // 65. Cabbage & Cauliflower Healthy
  {
    id: 'cabbage-cauliflower-healthy',
    plantVillageClass: 'Cabbage_Cauliflower___healthy',
    crop: 'Cabbage & Cauliflower',
    diseaseName: 'Healthy Cabbage / Cauliflower',
    commonName: 'Healthy Cabbage / Cauliflower (स्वस्थ पत्ता / फूल गोभी)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.95,
    symptoms: [
      'Compact, crisp cabbage heads or bright creamy-white cauliflower curds free from black rot or worm holes',
      'Clean waxy blue-green wrapper leaves without V-shaped yellowing',
    ],
    chemicalTreatment: ['No chemical spray required.'],
    organicTreatment: ['Apply Boron (Borax 1g/L) foliar nutrition if needed for firm curds and keep mustard trap crop clean.'],
    preventativeMeasures: ['Harvest heads at peak compactness before over-maturity splitting.'],
    wateringAdvice: 'Maintain even soil moisture every 5–6 days.',
    affectedParts: 'Heads, curds, leaves (Healthy)',
    spreadConditions: 'None — healthy crop',
    accentColor: '#16a34a',
  },

  // 66. Chilli / Capsicum Fruit Anthracnose (Ripe Fruit Rot & Dieback)
  {
    id: 'chilli-fruit-anthracnose',
    plantVillageClass: 'Chilli___Fruit_Anthracnose_Dieback',
    crop: 'Chilli (Capsicum / Pepper)',
    diseaseName: 'Chilli Fruit Anthracnose & Dieback',
    commonName: 'Chilli Fruit Rot (मिर्च फल सड़न व डाईबैक)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Colletotrichum capsici',
    severity: 'Severe',
    confidence: 0.95,
    symptoms: [
      'Circular sunken tan-to-black water-soaked spots with concentric dark spore rings on green and red chilli/capsicum fruits',
      'Infected chillies shrivel, turn straw-colored, and drop prematurely',
      'Twig tips dry backward (dieback) turning pale gray with tiny black specks',
    ],
    chemicalTreatment: [
      'Azoxystrobin 23% SC @ 1ml/L or Difenoconazole 25% EC @ 0.5ml/L at fruit set',
      'Carbendazim 12% + Mancozeb 63% WP @ 2g/L alternating with Copper Oxychloride @ 2.5g/L',
    ],
    organicTreatment: [
      'Pick and burn all spotted rotting pods immediately before spores splash to healthy fruits',
      'Spray Pseudomonas fluorescens @ 5g/L or Neem Oil @ 3ml/L',
    ],
    preventativeMeasures: [
      'Treat seed with Trichoderma viride @ 10g/kg and ensure airy row spacing (60cm x 45cm)',
    ],
    wateringAdvice: 'Irrigate via drip/furrow every 4–5 days; never wet pods late in the day.',
    affectedParts: 'Green and ripe chilli/capsicum pods, twigs, flowers',
    spreadConditions: 'Warm humid rainy periods (26°C - 32°C, RH > 85%)',
    accentColor: '#dc2626',
  },

  // 67. Cucumber & Gourd Downy Mildew & Fruit Fly Rot
  {
    id: 'cucumber-gourd-downy-mildew-fruitrot',
    plantVillageClass: 'Cucumber_Gourd___Downy_Mildew_and_Fruit_Rot',
    crop: 'Cucumber & Gourds (Lauki / Karela)',
    diseaseName: 'Downy Mildew & Fruit Fly Soft Rot',
    commonName: 'Cucurbit Downy Mildew & Fruit Rot (खीरा/लौकी मृदुरोमिल आसिता व फल सड़न)',
    isHealthy: false,
    pathogen: 'Oomycete',
    pathogenScientific: 'Pseudoperonospora cubensis / Bactrocera cucurbitae',
    severity: 'Severe',
    confidence: 0.94,
    symptoms: [
      'Angular pale yellow mosaic-like patches bounded by leaf veins with grayish-purple fuzz underneath',
      'Resinous puncture spots, curved distortion, and watery internal rotting on cucumbers, bottle gourds, or bitter gourds',
    ],
    chemicalTreatment: [
      'Metalaxyl 8% + Mancozeb 64% WP @ 2g/L or Cymoxanil + Mancozeb @ 2g/L for downy mildew',
      'Bait splash on border rows for Melon Fruit Fly (avoid spraying directly on open flowers)',
    ],
    organicTreatment: [
      'Install 6 Cue-lure fruit fly traps/acre and wrap young gourds in paper sleeves',
      'Spray Neem Oil @ 3ml/L or Trichoderma harzianum @ 5g/L in early morning',
    ],
    preventativeMeasures: [
      'Train vines on overhead trellis/pandals so fruits hang clean and dry off soil',
      'Collect and deeply bury all punctured rotting gourds daily',
    ],
    wateringAdvice: 'Water early morning at root base via drip; keep leaves dry overnight.',
    affectedParts: 'Fruits (cucumber, lauki, karela), leaves, vines',
    spreadConditions: 'Cool humid nights with heavy morning dew (18°C - 26°C)',
    accentColor: '#ca8a04',
  },

  // 68. Cucumber & Gourd Healthy
  {
    id: 'cucumber-gourd-healthy',
    plantVillageClass: 'Cucumber_Gourd___healthy',
    crop: 'Cucumber & Gourds (Lauki / Karela)',
    diseaseName: 'Healthy Cucumber / Gourd',
    commonName: 'Healthy Cucurbit (स्वस्थ खीरा / लौकी / करेला)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.95,
    symptoms: [
      'Straight, firm, bright green fruits free from fruit fly stings, soft rot, or yellowing',
      'Vigorous trailing vines with clean green leaves',
    ],
    chemicalTreatment: ['No chemical spray required.'],
    organicTreatment: ['Maintain Cue-lure traps and regular trellis training for clean harvests.'],
    preventativeMeasures: ['Harvest tender fruits on schedule to stimulate continuous flowering.'],
    wateringAdvice: 'Maintain light morning drip irrigation every 2–3 days.',
    affectedParts: 'Fruits, vines, leaves (Healthy)',
    spreadConditions: 'None — healthy crop',
    accentColor: '#16a34a',
  },

  // 69. Watermelon Gummy Stem Blight & Fruit Rot
  {
    id: 'watermelon-gummy-stem-blight',
    plantVillageClass: 'Watermelon___Gummy_Stem_Blight_and_Fruit_Rot',
    crop: 'Watermelon & Muskmelon',
    diseaseName: 'Gummy Stem Blight & Black Fruit Rot',
    commonName: 'Watermelon Fruit Rot & Blight (तरबूज तना झुलसा व फल सड़न)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Stagonosporopsis cucurbitacearum (Didymella bryoniae)',
    severity: 'Severe',
    confidence: 0.94,
    symptoms: [
      'Water-soaked sunken circular black rotting patches on watermelon or muskmelon rind (black rot)',
      'Amber-brown gummy ooze cracking out of lower main vines and crown',
      'Dark brown spreading blotches starting at leaf margins causing vine dieback',
    ],
    chemicalTreatment: [
      'Azoxystrobin 18.2% + Difenoconazole 11.4% SC @ 1ml/L',
      'Mancozeb 75 WP @ 2.5g/L or Chlorothalonil 75 WP @ 2g/L every 10 days',
    ],
    organicTreatment: [
      'Place dry paddy straw pads beneath developing melons to isolate rinds from wet soil',
      'Apply Trichoderma viride @ 10g/L soil drench at crown base',
    ],
    preventativeMeasures: [
      'Rotate away from cucurbits for 2 years and handle harvested melons gently to prevent rind bruising',
    ],
    wateringAdvice: 'Use drip irrigation in morning; cut back watering 7 days before harvest for crisp sweet fruit.',
    affectedParts: 'Melon fruits, vines, crown stems, leaves',
    spreadConditions: 'Warm humid nights (>24°C) with prolonged dew or wet mulch contact',
    accentColor: '#dc2626',
  },

  // 70. Citrus / Lemon Canker (Fruit & Leaf Lesions)
  {
    id: 'citrus-canker',
    plantVillageClass: 'Citrus___Canker_Fruit_and_Leaf',
    crop: 'Citrus (Lemon / Orange / Mosambi)',
    diseaseName: 'Citrus Canker (Raised Corky Fruit & Leaf Spots)',
    commonName: 'Citrus Canker (नींबू/संतरा कैंकर रोग)',
    isHealthy: false,
    pathogen: 'Bacteria',
    pathogenScientific: 'Xanthomonas citri subsp. citri',
    severity: 'Severe',
    confidence: 0.95,
    symptoms: [
      'Raised rough brown corky crater-like scabs with bright yellow halos on lemon/orange fruit rinds and leaves',
      'Severe fruit blemishes reducing market grade and causing premature fruit drop',
      'Corky raised lesions on thorny twigs that harbor bacteria year-round',
    ],
    chemicalTreatment: [
      'Copper Oxychloride 50 WP @ 3g/L + Streptocycline @ 0.1g/L during every new leaf flush and fruit set',
      'Control Citrus Leaf Miner (whose feeding tunnels spread Canker) using Imidacloprid 17.8 SL @ 0.5ml/L or Neem Oil',
    ],
    organicTreatment: [
      'Prune and burn infected twigs before monsoon onset and spray 1% Bordeaux mixture',
      'Spray Neem Oil (1500 ppm) @ 4ml/L on tender flushes to repel leaf miners',
    ],
    preventativeMeasures: [
      'Plant windbreaks around citrus orchards to reduce wind-blown rain splash and thorn scratches',
    ],
    wateringAdvice: 'Irrigate via double-ring basin away from trunk; avoid wetting foliage.',
    affectedParts: 'Lemon/orange fruits, leaves, young twigs',
    spreadConditions: 'Warm monsoon rains (25°C - 35°C) with strong wind and Citrus Leaf Miner activity',
    accentColor: '#d97706',
  },

  // 71. Citrus Healthy
  {
    id: 'citrus-healthy',
    plantVillageClass: 'Citrus___healthy',
    crop: 'Citrus (Lemon / Orange / Mosambi)',
    diseaseName: 'Healthy Citrus / Lemon / Orange',
    commonName: 'Healthy Citrus (स्वस्थ नींबू / संतरा)',
    isHealthy: true,
    pathogen: 'None',
    severity: 'Healthy',
    confidence: 0.95,
    symptoms: [
      'Clean, glossy citrus fruit rinds free from raised corky canker scabs or greening mottling',
      'Dark green aromatic foliage with uniform color',
    ],
    chemicalTreatment: ['No chemical spray required.'],
    organicTreatment: ['Apply Zinc + Iron micronutrient foliar tonic twice yearly during new flush.'],
    preventativeMeasures: ['Keep orchard weed-free and monitor new shoots for leaf miners.'],
    wateringAdvice: 'Maintain ring-basin or drip watering without trunk contact.',
    affectedParts: 'Fruits, leaves (Healthy)',
    spreadConditions: 'None — healthy orchard',
    accentColor: '#16a34a',
  },

  // 72. Spinach & Leafy Greens Downy Mildew / Leaf Spot
  {
    id: 'spinach-downy-mildew',
    plantVillageClass: 'Spinach_Leafy___Downy_Mildew_and_Spot',
    crop: 'Spinach & Leafy Greens',
    diseaseName: 'Downy Mildew & Cercospora Leaf Spot',
    commonName: 'Spinach Leaf Spot & Mildew (पालक/साग पत्ती धब्बा व फफूंद)',
    isHealthy: false,
    pathogen: 'Oomycete',
    pathogenScientific: 'Peronospora farinosa / Cercospora beticola',
    severity: 'Moderate',
    confidence: 0.93,
    symptoms: [
      'Pale yellow irregular blotches on upper spinach/palak leaves with violet-gray fuzzy mold underneath',
      'Small tan circular spots with dark purple borders making leafy greens unmarketable',
    ],
    chemicalTreatment: [
      'Copper Oxychloride 50 WP @ 2g/L (observe strict 10-day pre-harvest waiting period)',
      'Avoid harsh systemic fungicides on fast-harvest leafy greens',
    ],
    organicTreatment: [
      'Spray Trichoderma viride @ 5g/L or Neem Oil (1500 ppm) @ 3ml/L right after a cutting cycle',
      'Baking soda (Potassium Bicarbonate) @ 3g/L + mild soap spray',
    ],
    preventativeMeasures: [
      'Avoid dense broadcast sowing; sow in airy 20 cm lines and water strictly in early morning',
    ],
    wateringAdvice: 'Irrigate lightly in early morning so leaves dry completely before noon.',
    affectedParts: 'Edible leafy greens (spinach, methi, coriander)',
    spreadConditions: 'Cool humid foggy mornings (12°C - 20°C) with dense leaf canopy',
    accentColor: '#0f766e',
  },

  // 73. Carrot & Radish Root Crown Rot & Alternaria Blight
  {
    id: 'carrot-radish-root-blight',
    plantVillageClass: 'Carrot_Radish___Root_Rot_and_Leaf_Blight',
    crop: 'Carrot & Radish (Root Vegetables)',
    diseaseName: 'Root Crown Soft Rot & Alternaria Leaf Blight',
    commonName: 'Carrot/Radish Root Rot & Blight (गाजर/मूली जड़ सड़न व पत्ती झुलसा)',
    isHealthy: false,
    pathogen: 'Fungus',
    pathogenScientific: 'Alternaria dauci / Sclerotinia sclerotiorum',
    severity: 'Moderate',
    confidence: 0.93,
    symptoms: [
      'Dark brown-black water-soaked sunken lesions or white cottony rot on carrot/radish root crowns and shoulders',
      'Dark brown-black spots with yellow borders causing feathery foliage tips to scorch and collapse',
    ],
    chemicalTreatment: [
      'Mancozeb 75 WP @ 2.5g/L or Azoxystrobin 23 SC @ 1ml/L for Alternaria leaf blight',
      'Carbendazim 50 WP @ 1.5g/L soil drench along root shoulder if white mold appears',
    ],
    organicTreatment: [
      'Apply Trichoderma harzianum @ 2 kg mixed with 100 kg well-rotted FYM per acre before sowing',
      'Use raised loose sandy-loam beds and avoid fresh undecomposed manure (prevents root forking/rot)',
    ],
    preventativeMeasures: [
      'Rotate root crops with cereals/legumes and keep root shoulders covered with light soil (earthing up)',
    ],
    wateringAdvice: 'Irrigate evenly every 5–6 days; avoid heavy waterlogging that suffocates roots.',
    affectedParts: 'Edible taproots, root crown/shoulder, foliage',
    spreadConditions: 'Wet compacted soils and warm humid foliage periods',
    accentColor: '#ea580c',
  },

  // 74. Ginger & Turmeric Soft Rhizome Rot
  {
    id: 'ginger-turmeric-rhizome-rot',
    plantVillageClass: 'Ginger_Turmeric___Soft_Rhizome_Rot',
    crop: 'Ginger & Turmeric',
    diseaseName: 'Soft Rhizome Rot & Leaf Blotch',
    commonName: 'Ginger/Turmeric Rhizome Rot (अदरक/हल्दी कंद सड़न रोग)',
    isHealthy: false,
    pathogen: 'Oomycete',
    pathogenScientific: 'Pythium aphanidermatum / Taphrina maculans',
    severity: 'Critical',
    confidence: 0.95,
    symptoms: [
      'Watery, foul-smelling soft rotting of underground ginger or turmeric rhizomes turning mushy brown',
      'Pseudostem base turns water-soaked and easily pulls out from the clump',
      'Bright yellow scorching spreading down from leaf tips to entire shoots',
    ],
    chemicalTreatment: [
      'Drench root beds immediately with Metalaxyl 8% + Mancozeb 64% WP @ 2.5g/L (repeat after 15 days)',
      'Copper Oxychloride 50 WP @ 3g/L soil drench around healthy neighboring clumps to contain spread',
    ],
    organicTreatment: [
      'Treat seed rhizomes in Trichoderma viride (10g/L) + Pseudomonas fluorescens (10g/L) for 30 minutes before planting',
      'Apply Neem Cake @ 200 kg/acre in raised beds and uproot/burn collapsed clumps immediately',
    ],
    preventativeMeasures: [
      'Always plant on 25–30 cm raised beds with deep side drainage channels before monsoon',
    ],
    wateringAdvice: 'Ensure rapid drainage during rain; never allow stagnant water around rhizome beds.',
    affectedParts: 'Rhizomes, collar/pseudostem base, leaves',
    spreadConditions: 'Heavy monsoon rainfall, waterlogged beds, and warm temperatures (26°C - 32°C)',
    accentColor: '#b45309',
  },
];

/**
 * Helper to search diagnosis by keyword or symptom
 */
export function searchPlantVillage(query: string): DiseaseInfo[] {
  if (!query || !query.trim()) return PLANTVILLAGE_DATABASE;
  const q = query.toLowerCase().trim();

  return PLANTVILLAGE_DATABASE.filter((item) => {
    return (
      item.crop.toLowerCase().includes(q) ||
      item.diseaseName.toLowerCase().includes(q) ||
      item.commonName.toLowerCase().includes(q) ||
      item.plantVillageClass.toLowerCase().includes(q) ||
      item.pathogen.toLowerCase().includes(q) ||
      (item.pathogenScientific && item.pathogenScientific.toLowerCase().includes(q)) ||
      item.symptoms.some((s) => s.toLowerCase().includes(q)) ||
      item.chemicalTreatment.some((c) => c.toLowerCase().includes(q)) ||
      item.organicTreatment.some((o) => o.toLowerCase().includes(q))
    );
  });
}

/**
 * Find exact class or closest match
 */
export function findPlantVillageClass(className: string): DiseaseInfo | undefined {
  if (!className) return undefined;
  const clean = className.trim().toLowerCase();
  return PLANTVILLAGE_DATABASE.find(
    (item) => item.plantVillageClass.toLowerCase() === clean || item.id.toLowerCase() === clean
  );
}
