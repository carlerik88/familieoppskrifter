// Norwegian (Bokmål) UI strings for Familieoppskrifter
export const nb = {
  // App
  appName: 'Familieoppskrifter',
  appDescription: 'Vår samling av familieoppskrifter',

  // Navigation
  home: 'Hjem',
  allRecipes: 'Alle oppskrifter',
  addRecipe: 'Legg til oppskrift',
  back: 'Tilbake',

  // Main page actions
  randomize: 'Gi meg nye forslag',
  search: 'Søk',
  searchPlaceholder: 'Søk etter oppskrift...',
  filters: 'Filtrer',
  clearFilters: 'Fjern filter',

  // Filters
  mealType: 'Måltid',
  protein: 'Proteinkilde',
  all: 'Alle',

  // Meal types
  mealTypes: {
    middag: 'Middag',
    lunsj: 'Lunsj',
    frokost: 'Frokost',
    dessert: 'Dessert',
    snacks: 'Snacks',
    annet: 'Annet',
  } as Record<string, string>,

  // Protein types
  proteinTypes: {
    fisk: 'Fisk',
    kylling: 'Kylling',
    kjott: 'Kjøtt',
    vegetar: 'Vegetar',
    vegansk: 'Vegansk',
    egg: 'Egg',
    sjomat: 'Sjømat',
    annet: 'Annet',
  } as Record<string, string>,

  // Recipe form
  title: 'Tittel',
  titlePlaceholder: 'Skriv inn oppskriftens navn',
  description: 'Beskrivelse',
  descriptionPlaceholder: 'Kort beskrivelse av oppskriften (valgfritt)',
  servings: 'Porsjoner',
  servingsPlaceholder: 'Antall porsjoner',
  ingredients: 'Ingredienser',
  addIngredient: 'Legg til ingrediens',
  ingredientName: 'Ingrediens',
  ingredientQuantity: 'Mengde',
  ingredientUnit: 'Enhet',
  ingredientNotes: 'Notater',
  steps: 'Fremgangsmåte',
  addStep: 'Legg til steg',
  stepPlaceholder: 'Beskriv dette steget...',
  mainImage: 'Hovedbilde',
  additionalImages: 'Flere bilder',
  uploadImage: 'Last opp bilde',
  notes: 'Notater/tips',
  notesPlaceholder: 'Ekstra tips eller notater (valgfritt)',
  save: 'Lagre',
  cancel: 'Avbryt',
  delete: 'Slett',
  edit: 'Rediger',

  // Import
  importFromUrl: 'Importer fra lenke',
  importFromPhoto: 'Importer fra bilde (OCR)',
  urlPlaceholder: 'https://...',
  importAndReview: 'Importer og gjennomgå',
  importing: 'Importerer...',
  ocrProcessing: 'Behandler bilde...',
  ocrReview: 'Gjennomgå importert tekst',
  pasteUrl: 'Lim inn URL til oppskrift',
  takePhotoOrUpload: 'Ta bilde eller last opp',

  // Ratings
  rating: 'Vurdering',
  ratings: 'Vurderinger',
  averageRating: 'Gjennomsnitt',
  noRating: 'Ikke vurdert',

  // Family members
  familyMembers: {
    CarlErik: 'Carl Erik',
    Vilde: 'Vilde',
    Lotte: 'Lotte',
    Tobias: 'Tobias',
  } as Record<string, string>,

  // Sorting
  sortBy: 'Sorter etter',
  sortOptions: {
    highestAverage: 'Høyest snitt',
    bestForPerson: 'Best for valgt person',
    newest: 'Sist lagt til',
    random: 'Tilfeldig',
    alphabetical: 'Alfabetisk',
  },

  // List view
  listView: 'Listevisning',
  gridView: 'Rutenett',
  showingResults: 'Viser {count} oppskrifter',
  showingResultsFiltered: 'Viser {count} av {total} oppskrifter',

  // Empty states
  noResults: 'Ingen treff. Prøv å endre filter eller søk.',
  noRecipes: 'Ingen oppskrifter ennå. Legg til din første oppskrift!',
  noIngredients: 'Ingen ingredienser lagt til',
  noSteps: 'Ingen steg lagt til',

  // Recipe detail
  source: 'Kilde',
  servingsLabel: '{count} porsjoner',
  convertedFrom: 'Konvertert fra',

  // Units
  units: {
    g: 'g',
    kg: 'kg',
    ml: 'ml',
    dl: 'dl',
    l: 'l',
    ts: 'ts',
    ss: 'ss',
    stk: 'stk',
    klype: 'klype',
    cm: 'cm',
    etterSmak: 'etter smak',
    none: '',
  } as Record<string, string>,

  unitLabels: {
    g: 'gram',
    kg: 'kilogram',
    ml: 'milliliter',
    dl: 'desiliter',
    l: 'liter',
    ts: 'teskje',
    ss: 'spiseskje',
    stk: 'stykk',
    klype: 'klype',
    cm: 'centimeter',
    etterSmak: 'etter smak',
    none: 'ingen enhet',
  } as Record<string, string>,

  // Validation messages
  validation: {
    titleRequired: 'Tittel er påkrevd',
    atLeastOneIngredient: 'Legg til minst én ingrediens',
    atLeastOneStep: 'Legg til minst ett steg',
    invalidUrl: 'Ugyldig URL',
    uploadFailed: 'Opplasting feilet',
    importFailed: 'Import feilet',
    ocrFailed: 'OCR-behandling feilet',
    saveFailed: 'Lagring feilet',
    deleteFailed: 'Sletting feilet',
  },

  // Success messages
  success: {
    recipeSaved: 'Oppskrift lagret!',
    recipeDeleted: 'Oppskrift slettet',
    ratingUpdated: 'Vurdering oppdatert',
    importSuccess: 'Import vellykket!',
  },

  // Confirmation dialogs
  confirm: {
    deleteRecipe: 'Er du sikker på at du vil slette denne oppskriften?',
    unsavedChanges: 'Du har ulagrede endringer. Vil du forkaste dem?',
  },

  // Misc
  loading: 'Laster...',
  error: 'Noe gikk galt',
  retry: 'Prøv igjen',
  close: 'Lukk',
  or: 'eller',
  optional: '(valgfritt)',
} as const

export type StringKeys = keyof typeof nb
