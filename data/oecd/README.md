# OECD – internasjonal statistikk til R og Power BI

OECD-fanen bruker OECD Data Explorer sitt offentlige SDMX 2.1 API.
Kilde og dokumentasjon: [OECD data via API](https://www.oecd.org/en/data/insights/data-explainers/2024/09/api.html).
OECDs bruksvilkår gjelder; krediter OECD og datasettet ved videre bruk.

## Omfang

- 26 søkbare oppstartsvalg: 22 regionale datasettvalg og fire generelle valg
  (konjunkturindikatorer, BNP, historisk befolkning og månedlig arbeidsledighet).
  Det regionale prosjektutvalget vises først. OECD-ID-er og engelske navn beholdes;
  regionale kort har i tillegg norske titler og beskrivelser. Norske søkeord
  som BNP, befolkning og arbeidsledighet utvides til tilsvarende engelske søkeord.
- Konjunkturindikatorer har en lokal kopi av OECDs faktiske SDMX-struktur for
  `OECD.SDD.STES:DSD_STES@DF_CLI(4.1)`. De øvrige valgene trenger metadataoppslag
  eller import av en ekte strukturfil. Regionale strukturer er ikke konstruert lokalt.
- [Regionalt utvalg for Norden](./REGIONAL-DATA.md): 16 valg vises som standard.
  Seks tillegg med TL2 som anbefalt utgangspunkt vises ved å velge større regioner:
  utdanningsnivå, bolig, bredbånd, inntektsulikhet, FoU-personale og samlet innovasjon.
  For bolig og bredbånd er TL2 et forsiktig startvalg, ikke en påstand om at TL3
  aldri finnes. De regionale valgkortene lenker til OECDs egne beskrivelser.
- Når strukturen inneholder `REF_AREA` og `TERRITORIAL_LEVEL`, kan en snarvei
  velge metadataenes regionkoder for Norge, Sverige, Finland, Danmark eller Island
  og sette ønsket TL2/TL3-nivå samtidig. Hele-land-koder legges ikke til av snarveien.
- **Hent hele hovedkatalogen fra OECD** henter datasettoversikten i `public`.
  Dette er et eksplisitt valg, ikke et kall ved hver filtrering eller sideåpning.
  Katalogen og innlastede strukturer gjenbrukes i minnet under besøket.
- Data query-lenker støttes for `public`, `sti-public` og `dcd-public`. Bare
  hovedområdet inngår i den innebygde kataloginnhentingen.
- En lenke kan åpnes med metadata for variabelvalg, eller brukes direkte til
  kodegenerering. Ved direkte bruk kontrolleres URL, koder og periodeformat,
  men kombinasjonene verifiseres ikke mot datasettets metadata.
- Lokale SDMX-XML-strukturfiler med kodeverk kan importeres (maksimalt 25 MB).

Utvalget er ikke en lokalt lagret kopi av hele OECD-katalogen.
Den henter ikke observasjoner i nettleseren og har ingen datavisning/CSV-forhåndsvisning.

## Bruk

1. Velg **OECD · Internasjonalt** i kildemenyen. På mobil bruker du **Velg datakilde** øverst.
2. Åpne et datasett eller hent hovedkatalogen og søk etter navn/ID.
3. Velg land og andre variabler. Norge og tilgjengelige nordiske land har egne knapper.
4. Angi periode som år, måned, dato, kvartal eller halvår. Tom periodegrense betyr
   ingen avgrensning i den enden av tidsserien.
5. Kopier R eller Power Query, eller last ned koden. Ingen forespørsel om data
   sendes til OECD før koden kjøres i R/Power BI eller API-lenken åpnes.

R krever pakken `httr2` installert. Koden foretar ett CSV-kall og leser resultatet
til `data` uten installasjonssjekker, hjelpefunksjoner eller automatiske retries.
Power Query bruker `Web.Contents` med fast vert, `RelativePath` og `Query`.
Velg **Anonym** tilkobling til `https://sdmx.oecd.org`.

Begge formatene beholder kolonnenavn, koder, enheter, multiplikatorer, statusfelt
og originalverdier som tekst. `OBS_VALUE` er uendret; tolk den sammen med
datasettets enhetsopplysninger. Kodegeneratorene kontrollerer at `OBS_VALUE`
finnes, slik at en HTML-side fra tilgangsbeskyttelsen ikke blir brukt som data.

## SDMX og variabelrekkefølge

SDMX-nøkkelen bygges i datastrukturens `position`-rekkefølge. Tidsdimensjonen
sendes som `startPeriod`/`endPeriod`, ikke som en del av nøkkelen. Flere verdier
skilles med `+`, dimensjoner med `.`, og tom dimensjonsposisjon betyr alle verdier.

Variabelnavn og kodeverk slås opp med organisasjon, ID og versjon. En enkelt
inkluderende tilgjengelighetskube (Actual, ellers Allowed) kan avgrense verdiene
i listen. Mer komplekse constraints løses ikke; da beholdes kodeverket. Listen
er ikke en garanti for at alle kombinasjoner eller perioder har observasjoner.
OECDs DEFAULT-annotasjoner brukes når verdiene finnes i den lastede strukturen.

Strukturbaserte spørringer får den konkrete datasettversjonen fra metadata.
En innlimt datalenke uten fast versjon bruker siste versjon ved kjøring og får
egen informasjon om at OECD kan endre dimensjonene. Import støtter bare vanlige
data-URL-er med periode, CSV-format og `dimensionAtObservation`. Andre parametre
avvises med beskjed; de fjernes ikke i stillhet. For eksempel støttes ikke
`lastNObservations` eller `firstNObservations` i denne versjonen.

## Tilgang og verifikasjon

OECD oppgir [60 datanedlastinger per time](https://www.oecd.org/en/data/insights/data-explainers/2024/11/Api-best-practices-and-recommendations.html).
IP-/botbeskyttelse kan også blokkere metadataoppslag. Fanen gjør ingen automatiske
forsøk på å omgå dette og ingen automatiske retries. Feil vises med mulighet
for å bruke en lagret struktur eller en Data query-lenke fra Data Explorer.
OECD har egne begrensninger for store datasett i `sti-public` og `dcd-public`.

Testmiljøet kunne hente den lagrede konjunkturstrukturen, men fikk senere HTTP
403 ved katalog-, struktur- og datakall. Et tidligere Norge-uttrekk svarte 404.
Fullstendig innhenting av ekte observasjoner er **ikke** bekreftet. Kontrollene
omfatter parsing av reell OECD-metadata, nettleserflyt, URL-er, generert R/M-kode,
og syntetiske CSV-svar med nullverdier, manglende observasjoner og statuskoder.
Oppstartsvalgene er katalogreferanser, ikke ferdig verifiserte datauttrekk.
Nordisk land-/indikatordekning i de nye regionale datasettene er ikke bekreftet
med ekte observasjoner på grunn av samme 403-blokkering.

## Oppdatere lokale metadata

```powershell
python scripts/update_oecd_metadata.py --catalog
python scripts/update_oecd_metadata.py --flow 'OECD.SDD.STES,DSD_STES@DF_CLI,4.1'
```

Bruk `--space sti-public` eller `--space dcd-public` ved behov. Hver uttrykkelig
forespurt katalog/struktur krever ett API-kall. Strukturer hentes bare for oppgitte
datasett; skriptet laster ikke ned alle strukturer eller observasjoner.
En avvist nedlasting erstatter ikke den eksisterende katalogen.

Katalogen ligger i `catalog.json`, lokale strukturer i `structures/`. Disse er
metadata fra OECD, ikke observasjonsdata. Selve byggeren og generatoren ligger i
`js/components/OECDBuilder.mjs` og `js/lib/oecd.mjs`.
