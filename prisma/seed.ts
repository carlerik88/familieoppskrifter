import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

const recipes = [
  {
    title: 'Laksefillet med sitronsmør',
    description: 'Saftig laksefillet med smør, sitron og friske urter. En klassiker som alltid faller i smak.',
    mealType: 'middag',
    protein: 'fisk',
    servings: 4,
    mainImagePath: '/images/placeholder-salmon.svg',
    ingredients: [
      { name: 'laksefillet', quantity: 600, unit: 'g', orderIndex: 0 },
      { name: 'smør', quantity: 50, unit: 'g', orderIndex: 1 },
      { name: 'sitron', quantity: 1, unit: 'stk', orderIndex: 2 },
      { name: 'dill', quantity: 2, unit: 'ss', notes: 'hakket', orderIndex: 3 },
      { name: 'salt og pepper', quantity: null, unit: 'etterSmak', orderIndex: 4 },
    ],
    steps: [
      { stepNumber: 1, text: 'Forvarm ovnen til 200°C.' },
      { stepNumber: 2, text: 'Legg laksefileten i en ildfast form. Krydre med salt og pepper.' },
      { stepNumber: 3, text: 'Smelt smøret og bland inn sitronsaft og hakket dill.' },
      { stepNumber: 4, text: 'Hell smørblandingen over laksen.' },
      { stepNumber: 5, text: 'Stek i ovnen i 15-20 minutter til laksen er gjennomstekt.' },
    ],
    ratings: [
      { person: 'CarlErik', value: 5 },
      { person: 'Vilde', value: 4 },
      { person: 'Lotte', value: 4 },
      { person: 'Tobias', value: 3 },
    ],
  },
  {
    title: 'Kyllingfilet med kremet pastasaus',
    description: 'Enkel og god hverdagsmiddag med saftig kylling og kremet saus.',
    mealType: 'middag',
    protein: 'kylling',
    servings: 4,
    mainImagePath: '/images/placeholder-chicken.svg',
    ingredients: [
      { name: 'kyllingfilet', quantity: 500, unit: 'g', orderIndex: 0 },
      { name: 'pasta (penne)', quantity: 400, unit: 'g', orderIndex: 1 },
      { name: 'fløte', quantity: 3, unit: 'dl', orderIndex: 2 },
      { name: 'løk', quantity: 1, unit: 'stk', orderIndex: 3 },
      { name: 'hvitløk', quantity: 2, unit: 'stk', notes: 'fedd', orderIndex: 4 },
      { name: 'paprikapulver', quantity: 1, unit: 'ts', orderIndex: 5 },
      { name: 'olivenolje', quantity: 2, unit: 'ss', orderIndex: 6 },
    ],
    steps: [
      { stepNumber: 1, text: 'Kok pastaen etter anvisning på pakken.' },
      { stepNumber: 2, text: 'Skjær kyllingen i biter og stek i olivenolje til den er gjennomstekt.' },
      { stepNumber: 3, text: 'Tilsett hakket løk og hvitløk, stek videre i 2-3 minutter.' },
      { stepNumber: 4, text: 'Hell i fløten og tilsett paprikapulver. La småkoke i 5 minutter.' },
      { stepNumber: 5, text: 'Bland inn pastaen og server.' },
    ],
    ratings: [
      { person: 'CarlErik', value: 4 },
      { person: 'Vilde', value: 5 },
      { person: 'Lotte', value: 5 },
      { person: 'Tobias', value: 5 },
    ],
  },
  {
    title: 'Tacos med kjøttdeig',
    description: 'Fredagstaco som hele familien elsker! Med hjemmelaget krydder.',
    mealType: 'middag',
    protein: 'kjott',
    servings: 4,
    mainImagePath: '/images/placeholder-taco.svg',
    ingredients: [
      { name: 'kjøttdeig', quantity: 500, unit: 'g', orderIndex: 0 },
      { name: 'tacoskjell', quantity: 12, unit: 'stk', orderIndex: 1 },
      { name: 'rømme', quantity: 2, unit: 'dl', orderIndex: 2 },
      { name: 'salat', quantity: 1, unit: 'stk', orderIndex: 3 },
      { name: 'tomat', quantity: 3, unit: 'stk', orderIndex: 4 },
      { name: 'ost', quantity: 150, unit: 'g', notes: 'revet', orderIndex: 5 },
      { name: 'tacokrydder', quantity: 1, unit: 'stk', notes: 'pose', orderIndex: 6 },
    ],
    steps: [
      { stepNumber: 1, text: 'Stek kjøttdeigen i en stekepanne til den er gjennomstekt.' },
      { stepNumber: 2, text: 'Tilsett tacokrydder og vann etter anvisning på posen.' },
      { stepNumber: 3, text: 'Varm tacoskjellene i ovnen ved 180°C i 2-3 minutter.' },
      { stepNumber: 4, text: 'Kutt salat og tomat i små biter.' },
      { stepNumber: 5, text: 'Server kjøttet med tilbehør, og la alle bygge sine egne tacos.' },
    ],
    ratings: [
      { person: 'CarlErik', value: 5 },
      { person: 'Vilde', value: 5 },
      { person: 'Lotte', value: 5 },
      { person: 'Tobias', value: 5 },
    ],
  },
  {
    title: 'Vegetar-lasagne med spinat',
    description: 'Fyldig og smakfull lasagne uten kjøtt. Perfekt for kjøttfrie mandager.',
    mealType: 'middag',
    protein: 'vegetar',
    servings: 6,
    mainImagePath: '/images/placeholder-lasagne.svg',
    ingredients: [
      { name: 'lasagneplater', quantity: 250, unit: 'g', orderIndex: 0 },
      { name: 'spinat', quantity: 400, unit: 'g', notes: 'frisk eller frossen', orderIndex: 1 },
      { name: 'ricotta', quantity: 500, unit: 'g', orderIndex: 2 },
      { name: 'mozzarella', quantity: 200, unit: 'g', orderIndex: 3 },
      { name: 'parmesan', quantity: 100, unit: 'g', orderIndex: 4 },
      { name: 'hvit saus', quantity: 5, unit: 'dl', orderIndex: 5 },
      { name: 'muskatnøtt', quantity: 1, unit: 'klype', orderIndex: 6 },
    ],
    steps: [
      { stepNumber: 1, text: 'Forvarm ovnen til 180°C.' },
      { stepNumber: 2, text: 'Bland ricotta med spinat og muskatnøtt.' },
      { stepNumber: 3, text: 'Legg et lag hvit saus i bunnen av en ildfast form.' },
      { stepNumber: 4, text: 'Bygg lasagnen med plater, spinatblanding og saus. Gjenta til formen er full.' },
      { stepNumber: 5, text: 'Topp med mozzarella og parmesan.' },
      { stepNumber: 6, text: 'Stek i ovnen i 40-45 minutter til toppen er gyllen.' },
    ],
    ratings: [
      { person: 'CarlErik', value: 4 },
      { person: 'Vilde', value: 4 },
      { person: 'Lotte', value: 3 },
    ],
  },
  {
    title: 'Pannekaker med syltetøy',
    description: 'Klassiske pannekaker som barna elsker til frokost eller kveldsmat.',
    mealType: 'frokost',
    protein: 'egg',
    servings: 4,
    mainImagePath: '/images/placeholder-pancake.svg',
    ingredients: [
      { name: 'hvetemel', quantity: 3, unit: 'dl', orderIndex: 0 },
      { name: 'melk', quantity: 5, unit: 'dl', orderIndex: 1 },
      { name: 'egg', quantity: 2, unit: 'stk', orderIndex: 2 },
      { name: 'sukker', quantity: 1, unit: 'ss', orderIndex: 3 },
      { name: 'salt', quantity: 1, unit: 'klype', orderIndex: 4 },
      { name: 'smør', quantity: null, unit: '', notes: 'til steking', orderIndex: 5 },
    ],
    steps: [
      { stepNumber: 1, text: 'Bland mel, sukker og salt i en bolle.' },
      { stepNumber: 2, text: 'Pisk inn melken litt etter litt for å unngå klumper.' },
      { stepNumber: 3, text: 'Tilsett eggene og pisk til røren er glatt.' },
      { stepNumber: 4, text: 'La røren hvile i 15-30 minutter.' },
      { stepNumber: 5, text: 'Stek tynne pannekaker i en smurt stekepanne på middels varme.' },
      { stepNumber: 6, text: 'Server med syltetøy, sukker eller andre toppinger.' },
    ],
    ratings: [
      { person: 'CarlErik', value: 4 },
      { person: 'Vilde', value: 4 },
      { person: 'Lotte', value: 5 },
      { person: 'Tobias', value: 5 },
    ],
  },
  {
    title: 'Fiskegrateng',
    description: 'Tradisjonell norsk fiskegrateng med makaroni. Ukens enkleste middag.',
    mealType: 'middag',
    protein: 'fisk',
    servings: 4,
    mainImagePath: '/images/placeholder-fish.svg',
    ingredients: [
      { name: 'torskefillet', quantity: 500, unit: 'g', orderIndex: 0 },
      { name: 'makaroni', quantity: 300, unit: 'g', orderIndex: 1 },
      { name: 'hvit saus', quantity: 5, unit: 'dl', orderIndex: 2 },
      { name: 'ost', quantity: 100, unit: 'g', notes: 'revet', orderIndex: 3 },
      { name: 'ströbröd', quantity: 50, unit: 'g', orderIndex: 4 },
      { name: 'smør', quantity: 25, unit: 'g', orderIndex: 5 },
    ],
    steps: [
      { stepNumber: 1, text: 'Forvarm ovnen til 200°C.' },
      { stepNumber: 2, text: 'Kok makaronien etter anvisning på pakken, avkjøl.' },
      { stepNumber: 3, text: 'Skjær fisken i terninger.' },
      { stepNumber: 4, text: 'Bland makaroni, fisk og hvit saus i en ildfast form.' },
      { stepNumber: 5, text: 'Topp med ost og strøbrød, legg smørklatter på toppen.' },
      { stepNumber: 6, text: 'Stek i ovnen i ca. 30 minutter til gratinert.' },
    ],
    ratings: [
      { person: 'CarlErik', value: 3 },
      { person: 'Vilde', value: 4 },
      { person: 'Lotte', value: 3 },
      { person: 'Tobias', value: 4 },
    ],
  },
  {
    title: 'Sjokoladekake',
    description: 'Klassisk norsk sjokoladekake som smelter i munnen. Perfekt til bursdag!',
    mealType: 'dessert',
    protein: 'annet',
    servings: 12,
    mainImagePath: '/images/placeholder-cake.svg',
    ingredients: [
      { name: 'smør', quantity: 150, unit: 'g', orderIndex: 0 },
      { name: 'sukker', quantity: 2, unit: 'dl', orderIndex: 1 },
      { name: 'egg', quantity: 3, unit: 'stk', orderIndex: 2 },
      { name: 'hvetemel', quantity: 2, unit: 'dl', orderIndex: 3 },
      { name: 'kakao', quantity: 4, unit: 'ss', orderIndex: 4 },
      { name: 'bakepulver', quantity: 1, unit: 'ts', orderIndex: 5 },
      { name: 'melk', quantity: 1, unit: 'dl', orderIndex: 6 },
    ],
    steps: [
      { stepNumber: 1, text: 'Forvarm ovnen til 175°C. Smør og mel en springform.' },
      { stepNumber: 2, text: 'Smelt smøret og avkjøl litt.' },
      { stepNumber: 3, text: 'Pisk sammen sukker og egg til eggedosis.' },
      { stepNumber: 4, text: 'Bland mel, kakao og bakepulver.' },
      { stepNumber: 5, text: 'Rør tørre ingredienser og melk inn i eggedosisen, vekslevis.' },
      { stepNumber: 6, text: 'Tilsett det smeltede smøret og rør godt.' },
      { stepNumber: 7, text: 'Hell røren i formen og stek i 35-40 minutter.' },
    ],
    ratings: [
      { person: 'CarlErik', value: 5 },
      { person: 'Vilde', value: 5 },
      { person: 'Lotte', value: 5 },
      { person: 'Tobias', value: 5 },
    ],
  },
  {
    title: 'Risotto med sopp',
    description: 'Kremete risotto med champignon og parmesan. En italiensk klassiker.',
    mealType: 'middag',
    protein: 'vegetar',
    servings: 4,
    mainImagePath: '/images/placeholder-risotto.svg',
    ingredients: [
      { name: 'arborio-ris', quantity: 3, unit: 'dl', orderIndex: 0 },
      { name: 'champignon', quantity: 300, unit: 'g', orderIndex: 1 },
      { name: 'grønnsaksbuljong', quantity: 8, unit: 'dl', orderIndex: 2 },
      { name: 'parmesan', quantity: 100, unit: 'g', notes: 'revet', orderIndex: 3 },
      { name: 'hvitvin', quantity: 1, unit: 'dl', orderIndex: 4 },
      { name: 'løk', quantity: 1, unit: 'stk', orderIndex: 5 },
      { name: 'smør', quantity: 50, unit: 'g', orderIndex: 6 },
      { name: 'persille', quantity: 2, unit: 'ss', notes: 'hakket', orderIndex: 7 },
    ],
    steps: [
      { stepNumber: 1, text: 'Ha buljongen i en kjele og hold den varm.' },
      { stepNumber: 2, text: 'Fres løk i smør til den er blank. Tilsett sopp og stek til væsken er fordampet.' },
      { stepNumber: 3, text: 'Tilsett risen og la den bli gjennomskinnelig.' },
      { stepNumber: 4, text: 'Hell i hvitvin og rør til den er absorbert.' },
      { stepNumber: 5, text: 'Tilsett buljong, én øse om gangen. Rør kontinuerlig og la væsken absorberes før du tilsetter mer.' },
      { stepNumber: 6, text: 'Når risen er al dente (ca. 18-20 min), rør inn parmesan og persille.' },
    ],
    ratings: [
      { person: 'CarlErik', value: 4 },
      { person: 'Vilde', value: 4 },
    ],
  },
  {
    title: 'Eggerøre',
    description: 'Enkel og næringsrik frokost som er klar på få minutter.',
    mealType: 'frokost',
    protein: 'egg',
    servings: 2,
    mainImagePath: '/images/placeholder-eggs.svg',
    ingredients: [
      { name: 'egg', quantity: 4, unit: 'stk', orderIndex: 0 },
      { name: 'melk', quantity: 2, unit: 'ss', orderIndex: 1 },
      { name: 'smør', quantity: 20, unit: 'g', orderIndex: 2 },
      { name: 'salt', quantity: null, unit: 'etterSmak', orderIndex: 3 },
      { name: 'pepper', quantity: null, unit: 'etterSmak', orderIndex: 4 },
      { name: 'gressløk', quantity: 1, unit: 'ss', notes: 'klippet, valgfritt', orderIndex: 5 },
    ],
    steps: [
      { stepNumber: 1, text: 'Pisk sammen egg og melk i en bolle. Krydre med salt og pepper.' },
      { stepNumber: 2, text: 'Smelt smøret i en stekepanne på lav varme.' },
      { stepNumber: 3, text: 'Hell i eggeblandingen og rør forsiktig med en slikkepott.' },
      { stepNumber: 4, text: 'Fortsett å røre til eggene er kremmete men fortsatt litt fuktige.' },
      { stepNumber: 5, text: 'Ta av varmen (eggene fortsetter å stivne) og server straks med gressløk.' },
    ],
    ratings: [
      { person: 'CarlErik', value: 4 },
      { person: 'Vilde', value: 3 },
      { person: 'Lotte', value: 4 },
      { person: 'Tobias', value: 4 },
    ],
  },
  {
    title: 'Grillede reker med hvitløkssmør',
    description: 'Festlig sjømat som er enkel å lage. Perfekt som forrett eller hovedrett.',
    mealType: 'middag',
    protein: 'sjomat',
    servings: 4,
    mainImagePath: '/images/placeholder-shrimp.svg',
    ingredients: [
      { name: 'store reker', quantity: 500, unit: 'g', notes: 'med skall', orderIndex: 0 },
      { name: 'smør', quantity: 100, unit: 'g', orderIndex: 1 },
      { name: 'hvitløk', quantity: 4, unit: 'stk', notes: 'fedd, finhakket', orderIndex: 2 },
      { name: 'persille', quantity: 3, unit: 'ss', notes: 'hakket', orderIndex: 3 },
      { name: 'sitron', quantity: 1, unit: 'stk', orderIndex: 4 },
      { name: 'chiliflak', quantity: 1, unit: 'klype', notes: 'valgfritt', orderIndex: 5 },
    ],
    steps: [
      { stepNumber: 1, text: 'Forvarm stekepannen eller grillen til høy varme.' },
      { stepNumber: 2, text: 'Smelt smøret i en liten kjele og tilsett hvitløk. Stek i 1-2 minutter.' },
      { stepNumber: 3, text: 'Tilsett chiliflak og persille i smøret.' },
      { stepNumber: 4, text: 'Grill rekene i 2-3 minutter på hver side til de er rosa og gjennomstekte.' },
      { stepNumber: 5, text: 'Server rekene med hvitløkssmør og sitronbåter.' },
    ],
    ratings: [
      { person: 'CarlErik', value: 5 },
      { person: 'Vilde', value: 5 },
    ],
  },
  {
    title: 'Wok med kylling og grønnsaker',
    description: 'Rask og sunn middag inspirert av asiatisk matlaging.',
    mealType: 'middag',
    protein: 'kylling',
    servings: 4,
    mainImagePath: '/images/placeholder-wok.svg',
    ingredients: [
      { name: 'kyllingbryst', quantity: 400, unit: 'g', orderIndex: 0 },
      { name: 'brokkoli', quantity: 200, unit: 'g', orderIndex: 1 },
      { name: 'paprika', quantity: 1, unit: 'stk', orderIndex: 2 },
      { name: 'gulrot', quantity: 2, unit: 'stk', orderIndex: 3 },
      { name: 'soyasaus', quantity: 3, unit: 'ss', orderIndex: 4 },
      { name: 'sesamolje', quantity: 1, unit: 'ss', orderIndex: 5 },
      { name: 'hvitløk', quantity: 2, unit: 'stk', notes: 'fedd', orderIndex: 6 },
      { name: 'ingefær', quantity: 1, unit: 'ss', notes: 'revet', orderIndex: 7 },
    ],
    steps: [
      { stepNumber: 1, text: 'Skjær kyllingen i strimler og grønnsakene i passende biter.' },
      { stepNumber: 2, text: 'Varm opp olje i en wok eller stor stekepanne på høy varme.' },
      { stepNumber: 3, text: 'Stek kyllingen i 3-4 minutter til den er gjennomstekt. Ta den ut av pannen.' },
      { stepNumber: 4, text: 'Tilsett grønnsakene, hvitløk og ingefær. Woker i 3-4 minutter.' },
      { stepNumber: 5, text: 'Ha kyllingen tilbake i pannen sammen med soyasaus og sesamolje.' },
      { stepNumber: 6, text: 'Server med ris eller nudler.' },
    ],
    ratings: [
      { person: 'CarlErik', value: 4 },
      { person: 'Vilde', value: 4 },
      { person: 'Lotte', value: 3 },
      { person: 'Tobias', value: 4 },
    ],
  },
  {
    title: 'Brunost-smørbrød',
    description: 'Klassisk norsk frokost eller mellommåltid med brunost.',
    mealType: 'frokost',
    protein: 'annet',
    servings: 2,
    mainImagePath: '/images/placeholder-bread.svg',
    ingredients: [
      { name: 'grovbrød', quantity: 4, unit: 'stk', notes: 'skiver', orderIndex: 0 },
      { name: 'brunost', quantity: 100, unit: 'g', orderIndex: 1 },
      { name: 'smør', quantity: null, unit: '', notes: 'til smøring', orderIndex: 2 },
    ],
    steps: [
      { stepNumber: 1, text: 'Smør brødskivene med et tynt lag smør.' },
      { stepNumber: 2, text: 'Skjær tynne skiver av brunost med en ostehøvel.' },
      { stepNumber: 3, text: 'Legg brunostskivene på brødet og server.' },
    ],
    ratings: [
      { person: 'Lotte', value: 5 },
      { person: 'Tobias', value: 4 },
    ],
  },
  {
    title: 'Biff med bearnaisesaus',
    description: 'Saftig biff med hjemmelaget bearnaise. Klassisk helgemiddag.',
    mealType: 'middag',
    protein: 'kjott',
    servings: 4,
    mainImagePath: '/images/placeholder-steak.svg',
    ingredients: [
      { name: 'entrecôte', quantity: 600, unit: 'g', orderIndex: 0 },
      { name: 'smør', quantity: 150, unit: 'g', orderIndex: 1 },
      { name: 'eggeplommer', quantity: 3, unit: 'stk', orderIndex: 2 },
      { name: 'estragon', quantity: 2, unit: 'ss', notes: 'hakket', orderIndex: 3 },
      { name: 'hvitvinseddik', quantity: 2, unit: 'ss', orderIndex: 4 },
      { name: 'sjalottløk', quantity: 1, unit: 'stk', orderIndex: 5 },
    ],
    steps: [
      { stepNumber: 1, text: 'Ta biffen ut av kjøleskapet 30 minutter før steking.' },
      { stepNumber: 2, text: 'Lag bearnaise: Reduser eddik med hakket sjalottløk til halvparten.' },
      { stepNumber: 3, text: 'Visp eggeplommer over vannbad, tilsett smeltet smør dråpevis under kontinuerlig pisking.' },
      { stepNumber: 4, text: 'Tilsett estragon og smak til med salt og pepper.' },
      { stepNumber: 5, text: 'Krydre biffen med salt og pepper. Stek på høy varme 2-3 minutter per side.' },
      { stepNumber: 6, text: 'La biffen hvile i 5 minutter før servering med bearnaise.' },
    ],
    ratings: [
      { person: 'CarlErik', value: 5 },
      { person: 'Vilde', value: 5 },
    ],
  },
  {
    title: 'Pasta Bolognese',
    description: 'Ekte italiensk kjøttsaus som har kokt i lang tid. Verdt ventetiden!',
    mealType: 'middag',
    protein: 'kjott',
    servings: 6,
    mainImagePath: '/images/placeholder-pasta.svg',
    ingredients: [
      { name: 'kjøttdeig', quantity: 500, unit: 'g', orderIndex: 0 },
      { name: 'hermetiske tomater', quantity: 400, unit: 'g', orderIndex: 1 },
      { name: 'tomatpuré', quantity: 2, unit: 'ss', orderIndex: 2 },
      { name: 'løk', quantity: 1, unit: 'stk', orderIndex: 3 },
      { name: 'gulrot', quantity: 1, unit: 'stk', orderIndex: 4 },
      { name: 'selleri', quantity: 1, unit: 'stk', notes: 'stilk', orderIndex: 5 },
      { name: 'rødvin', quantity: 1, unit: 'dl', orderIndex: 6 },
      { name: 'spaghetti', quantity: 500, unit: 'g', orderIndex: 7 },
    ],
    steps: [
      { stepNumber: 1, text: 'Hakk løk, gulrot og selleri fint (soffritto).' },
      { stepNumber: 2, text: 'Fres grønnsakene i olivenolje i 5-7 minutter.' },
      { stepNumber: 3, text: 'Tilsett kjøttdeigen og brun godt.' },
      { stepNumber: 4, text: 'Hell i rødvin og la det koke inn.' },
      { stepNumber: 5, text: 'Tilsett tomater og tomatpuré. La småkoke i minst 1 time.' },
      { stepNumber: 6, text: 'Kok spaghetti og server med sausen og parmesan.' },
    ],
    ratings: [
      { person: 'CarlErik', value: 5 },
      { person: 'Vilde', value: 4 },
      { person: 'Lotte', value: 4 },
      { person: 'Tobias', value: 5 },
    ],
  },
  {
    title: 'Smoothie bowl',
    description: 'Fargerik og næringsrik frokost full av frukt og bær.',
    mealType: 'frokost',
    protein: 'annet',
    servings: 2,
    mainImagePath: '/images/placeholder-smoothie.svg',
    ingredients: [
      { name: 'frosne bær', quantity: 200, unit: 'g', orderIndex: 0 },
      { name: 'banan', quantity: 1, unit: 'stk', notes: 'frossen', orderIndex: 1 },
      { name: 'yoghurt', quantity: 2, unit: 'dl', orderIndex: 2 },
      { name: 'granola', quantity: 1, unit: 'dl', orderIndex: 3 },
      { name: 'friske bær', quantity: 50, unit: 'g', notes: 'til topping', orderIndex: 4 },
      { name: 'honning', quantity: 1, unit: 'ss', orderIndex: 5 },
    ],
    steps: [
      { stepNumber: 1, text: 'Blend frosne bær, banan og yoghurt til en tykk, kremete masse.' },
      { stepNumber: 2, text: 'Hell smoothien i en bolle.' },
      { stepNumber: 3, text: 'Topp med granola, friske bær og en dryss honning.' },
      { stepNumber: 4, text: 'Server umiddelbart.' },
    ],
    ratings: [
      { person: 'Vilde', value: 5 },
      { person: 'Lotte', value: 5 },
    ],
  },
]

async function main() {
  console.log('Sletter eksisterende data...')

  // Delete all existing data
  await prisma.rating.deleteMany()
  await prisma.ingredient.deleteMany()
  await prisma.step.deleteMany()
  await prisma.recipeImage.deleteMany()
  await prisma.recipe.deleteMany()

  console.log('Legger til eksempeloppskrifter...')

  for (const recipeData of recipes) {
    const { ingredients, steps, ratings, ...recipe } = recipeData

    await prisma.recipe.create({
      data: {
        ...recipe,
        ingredients: {
          create: ingredients,
        },
        steps: {
          create: steps,
        },
        ratings: {
          create: ratings,
        },
      },
    })

    console.log(`  ✓ ${recipe.title}`)
  }

  console.log(`\nFerdig! ${recipes.length} oppskrifter lagt til.`)
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })
