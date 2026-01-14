# Familieoppskrifter

En nettbasert oppskriftsapp for familien, optimalisert for bruk på nettbrett i kjøkkenet.

## Funksjoner

- **2x2 rutenett** med fire oppskriftsforslag på forsiden
- **Gi meg nye forslag** – randomiser oppskriftene med ett klikk
- **Filtrering** etter måltidstype og proteinkilde
- **Søk** i titler og ingredienser
- **Vurderinger** per familiemedlem (Carl Erik, Vilde, Lotte, Tobias)
- **Import fra URL** – hent oppskrifter fra nettsider automatisk
- **Import fra bilde (OCR)** – ta bilde av oppskrift fra kokebok
- **Automatisk enhetskonvertering** – imperial til metrisk
- **Responsivt design** – fungerer godt på iPad/nettbrett

## Teknisk stack

- Next.js 14 (App Router)
- TypeScript
- Tailwind CSS
- SQLite + Prisma
- Tesseract.js for OCR

## Komme i gang

### Forutsetninger

- Node.js 18 eller nyere
- npm

### Installasjon

```bash
# Klon eller last ned prosjektet
cd familieoppskrifter

# Installer avhengigheter
npm install

# Opprett databasen
npm run db:push

# (Valgfritt) Legg til eksempeloppskrifter
npm run db:seed

# Start utviklingsserver
npm run dev
```

Åpne [http://localhost:3000](http://localhost:3000) i nettleseren.

### Produksjon

```bash
# Bygg appen
npm run build

# Start produksjonsserveren
npm start
```

## Brukerveiledning

### Legge til oppskrifter

Det er tre måter å legge til oppskrifter på:

#### 1. Manuell registrering

1. Klikk på «Legg til oppskrift» i menyen
2. Fyll inn tittel, måltidstype, proteinkilde
3. Legg til ingredienser med mengde og enhet
4. Skriv inn fremgangsmåte steg for steg
5. Last opp bilde (valgfritt)
6. Klikk «Lagre»

#### 2. Import fra URL

1. Gå til «Legg til oppskrift» → «Importer fra lenke»
2. Lim inn URL til en oppskriftsside
3. Appen henter automatisk tittel, ingredienser og fremgangsmåte
4. Imperial-mål konverteres til metrisk automatisk
5. Gjennomgå og rediger om nødvendig
6. Klikk «Lagre»

**Tips:** Fungerer best med sider som bruker Schema.org-format, som MatPrat, Tine, og mange internasjonale oppskriftssider.

#### 3. Import fra bilde (OCR)

1. Gå til «Legg til oppskrift» → «Importer fra bilde»
2. Ta et bilde eller last opp et bilde av en oppskrift
3. Vent mens teksten blir lest (kan ta 10-30 sekunder)
4. Gjennomgå og korriger den utleste teksten
5. Klikk «Lagre»

**Tips for bedre OCR-resultat:**
- God belysning uten skygger
- Hold siden flat og rett
- Unngå refleksjoner fra blankt papir
- Fokuser på oppskriftteksten

### Filtrering og søk

- Bruk hurtigfiltrene øverst for å velge måltidstype eller proteinkilde
- Klikk «Filtrer» for flere alternativer og sortering
- Skriv i søkefeltet for å finne oppskrifter etter navn eller ingredienser

### Vurderinger

- Åpne en oppskrift for å se detaljer
- Under «Vurderinger» kan hvert familiemedlem gi 1-5 stjerner
- Bruk sorteringen «Høyest snitt» eller «Best for valgt person» for å finne familiens favoritter

## Datalagring

- **Database:** `prisma/dev.db` (SQLite-fil)
- **Bilder:** `public/uploads/` (opplastede bilder)

### Sikkerhetskopi

For å ta sikkerhetskopi av oppskriftene dine, kopier:
- `prisma/dev.db`
- `public/uploads/`

## Enhetskonvertering

Ved import konverteres automatisk:

| Imperial | Metrisk |
|----------|---------|
| 1 cup | 237 ml |
| 1 tbsp | 15 ml |
| 1 tsp | 5 ml |
| 1 oz | 28 g |
| 1 lb | 454 g |
| 350°F | 175°C |

Konverterte verdier rundes av for praktisk bruk i kjøkkenet.

## Norske enheter

Appen bruker norske kjøkkenmål:
- **ts** – teskje
- **ss** – spiseskje
- **dl** – desiliter
- **stk** – stykk
- **klype** – klype

## Docker (valgfritt)

```bash
# Bygg Docker-image
docker build -t familieoppskrifter .

# Kjør container
docker run -p 3000:3000 -v $(pwd)/data:/app/data familieoppskrifter
```

Eller med docker-compose:

```bash
docker-compose up -d
```

## Utvikling

```bash
# Start utviklingsserver
npm run dev

# Åpne Prisma Studio (database-GUI)
npm run db:studio

# Kjør seed på nytt
npm run db:seed
```

## Lisens

Privat familieprosjekt.
