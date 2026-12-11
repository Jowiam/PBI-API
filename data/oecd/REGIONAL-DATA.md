# OECD – regionale datasett for Norden

Regionale datasett kan brukes til å sammenligne fylker og tilsvarende områder. 22 regionale
datasettvalg er lagt til under OECD. 16 vises som standard; seks tillegg med TL2
som utgangspunkt blir synlige med **Ta også med datasett for større regioner (TL2)**.
Fjern **Vis bare regionale datasett** for å se nasjonale og andre OECD-datasettvalg.

## Nivåguide

| Land | Anbefalt utgangspunkt | Område | Andre OECD-nivåer |
| --- | --- | --- | --- |
| Norge | TL3 | Fylker etter OECDs regioninndeling | TL2: landsdeler |
| Sverige | TL3 | Län | TL2: riksområden |
| Finland | TL3 | Maakunnat / landskap | TL2: suuralueet / storområder |
| Danmark | TL2 | Administrative regioner | TL3: landsdele |
| Island | TL3 | Landshlutar | TL2: hovedstadsområdet og øvrige Island |

Kilde: [OECD Regions and Cities at a Glance 2026, tabell A.1](https://www.oecd.org/en/publications/oecd-regions-and-cities-at-a-glance-2026_1fc64125-en/full-report/description-of-regions-and-functional-geographies_b6a41752.html).

**TL3 betyr ikke dagens norske fylkesgrenser.** OECD bruker egne geografiversjoner.
Tabell A.1 i 2026-rapporten refererer til TL-2024 og oppgir for eksempel 17 norske
TL3-områder; dette er ikke en liste over dagens 15 fylker. Regionen må identifiseres
med OECD-koden, datasettversjonen og tidsperioden. Byggeren omkoder ikke grenser,
fordeler ikke verdier og slår ikke sammen historiske fylker automatisk.

Et felles TL3-utvalg for alle fem land gir danske **landsdele**, ikke de fem
administrative regionene. For å sammenligne administrative områder kan Danmark
derfor måtte hentes separat på TL2. TL2-utvalget kan også brukes eksplisitt til
sammenligning av større regioner på tvers av land.

## Datasett lagt til

Alle datasettene nedenfor publiseres av `OECD.CFE.EDS` i området `public`.
Katalogreferansene bruker `latest`; etter innlasting av struktur lagres den
konkrete versjonen i spørringen. Lenker går til OECD Data Explorer og følger
tilgjengelig versjon der.

| Tema og datasett | ID | Innhold og geografisk nivå |
| --- | --- | --- |
| [Befolkning etter brede aldersgrupper](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bid%5D=DSD_REG_DEMO%40DF_POP_BROAD) | `DSD_REG_DEMO@DF_POP_BROAD` | Barn, yrkesaktiv alder og eldre; TL2 og TL3. |
| [Befolkningstetthet og areal](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bid%5D=DSD_REG_DEMO%40DF_DENSITY) | `DSD_REG_DEMO@DF_DENSITY` | Regional bosetting og areal; TL2 og TL3. |
| [Demografi, samlet API-datasett](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bid%5D=DSD_REG_DEMO%40DF_DEMO) | `DSD_REG_DEMO@DF_DEMO` | Befolkning, alder, dødelighet, fruktbarhet og mobilitet. Stort uttrekk; velg indikatorer. |
| [Regionalt BNP og BNP per innbygger](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bid%5D=DSD_REG_ECO%40DF_GDP) | `DSD_REG_ECO@DF_GDP` | Regional økonomi på TL2/TL3. Se merknad om sammenslåtte storbyregioner. |
| [Bruttoprodukt etter næring](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bid%5D=DSD_REG_ECO%40DF_GVA) | `DSD_REG_ECO@DF_GVA` | Verdiskaping og næringsstruktur på TL2/TL3. |
| [Regionaløkonomi, samlet API-datasett](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bid%5D=DSD_REG_ECO%40DF_ECO) | `DSD_REG_ECO@DF_ECO` | Økonomi, sysselsetting, produktivitet og inntektsmål. Dekning varierer mellom indikatorer. |
| [Arbeidsstyrke, sysselsatte og arbeidsledige](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bid%5D=DSD_REG_LAB%40DF_LEVELS) | `DSD_REG_LAB@DF_LEVELS` | Antall personer etter kjønn/alder; TL3 der data finnes, ellers TL2. |
| [Sysselsettings- og arbeidsledighetsrater](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bid%5D=DSD_REG_LAB%40DF_RATES) | `DSD_REG_LAB@DF_RATES` | Arbeidsmarkedsandeler; TL3 der data finnes, ellers TL2. |
| [Levealder og dødelighet](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bid%5D=DSD_REG_HEALTH%40DF_STATUS) | `DSD_REG_HEALTH@DF_STATUS` | TL2 og TL3 der data finnes. Kontroller perioder og små populasjoner. |
| [Utdanningsnivå](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bid%5D=DSD_REG_EDU%40DF_ATTAIN) | `DSD_REG_EDU@DF_ATTAIN` | **Tillegg, TL2.** OECDs beskrivelse gjelder større regioner, som ikke er fylker/län i Norge/Sverige. |

Økonomiske indikatorer kan benytte TL3C: flere TL3-områder i samme storbyregion
slås sammen for å redusere pendlingsskjevhet. Sammenligning med demografidata må
bruke samme geografiske grunnlag. Byggeren foretar ikke en automatisk slik kobling.
Se [OECDs geografiske definisjoner](https://www.oecd.org/en/publications/oecd-regions-and-cities-at-a-glance-2026_1fc64125-en/full-report/reader-s-guide_8338ef0b.html).

## Utvidelse med 12 flere datasettvalg

| Tema og datasett | ID | Innhold og nivå |
| --- | --- | --- |
| [Regional helse – samlet API-datasett](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bds%5D=dsDisseminateFinalDMZ&df%5Bid%5D=DSD_REG_HEALTH%40DF_HEALTH&df%5Bvs%5D=&lc=en) | `DSD_REG_HEALTH@DF_HEALTH` | Leger, sykepleiere, sykehussenger, helseutfall og helserisiko. TL2 og TL3 der data finnes. Avgrens indikatorene. |
| [Helserisiko og luftforurensning](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bds%5D=dsDisseminateFinalDMZ&df%5Bid%5D=DSD_REG_HEALTH%40DF_RISK&df%5Bvs%5D=&lc=en) | `DSD_REG_HEALTH@DF_RISK` | Fedme, eksponering for PM2.5 og dødelighet ved hjerte-, kar- og luftveissykdommer. TL2; TL3 der data finnes. |
| [Bolig og bokostnader](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bds%5D=dsDisseminateFinalDMZ&df%5Bid%5D=DSD_REG_SOC%40DF_HOUSING&df%5Bvs%5D=&lc=en) | `DSD_REG_SOC@DF_HOUSING` | Rom per innbygger og bokostnader. TL2 anbefales som utgangspunkt; kontroller faktisk nivå og indikatordekning i metadata. |
| [Bredbånd i husholdninger](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bds%5D=dsDisseminateFinalDMZ&df%5Bid%5D=DSD_REG_SOC%40DF_BROADBAND&df%5Bvs%5D=&lc=en) | `DSD_REG_SOC@DF_BROADBAND` | Andel husholdninger med bredbånd. TL2 anbefales som utgangspunkt; kontroller tilgjengelige regionale nivåer. |
| [Inntektsulikhet og relativ fattigdom – TL2](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bds%5D=dsDisseminateFinalDMZ&df%5Bid%5D=DSD_REG_SOC%40DF_INCOME_INEQ&df%5Bvs%5D=&lc=en) | `DSD_REG_SOC@DF_INCOME_INEQ` | Relativ fattigdom og inntektsforholdet mellom øverste og nederste femdel (S80/S20). OECD beskriver større regioner (TL2). |
| [Trygghet og transportdødelighet](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bds%5D=dsDisseminateFinalDMZ&df%5Bid%5D=DSD_REG_SOC%40DF_SAFETY&df%5Bvs%5D=&lc=en) | `DSD_REG_SOC@DF_SAFETY` | Drap, kjøretøytyveri og dødsfall knyttet til transport. Kontroller indikator, regionalt nivå og årgang. |
| [Valgdeltakelse i regionene](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bds%5D=dsDisseminateFinalDMZ&df%5Bid%5D=DSD_REG_SOC%40DF_VOTER&df%5Bvs%5D=&lc=en) | `DSD_REG_SOC@DF_VOTER` | Deltakelse ved nasjonale valg som andel registrerte velgere. Dette er ikke valgdeltakelse ved fylkestingsvalg. |
| [Samfunn og levekår – samlet API-datasett](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bds%5D=dsDisseminateFinalDMZ&df%5Bid%5D=DSD_REG_SOC%40DF_SOC&df%5Bvs%5D=&lc=en) | `DSD_REG_SOC@DF_SOC` | Trygghet, valgdeltakelse, private kjøretøy, bolig og inntektsulikhet. Nivå og dekning varierer mellom indikatorene. |
| [Patentsøknader og teknologi](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bds%5D=dsDisseminateFinalDMZ&df%5Bid%5D=DSD_REG_INNOV%40DF_PAT&df%5Bvs%5D=&lc=en) | `DSD_REG_INNOV@DF_PAT` | Internasjonale PCT-patentsøknader etter teknologiområde. TL2 og TL3. Kontroller eventuell storbyaggregering. |
| [FoU-personale etter sektor – TL2](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bds%5D=dsDisseminateFinalDMZ&df%5Bid%5D=DSD_REG_INNOV%40DF_RD_PERS&df%5Bvs%5D=&lc=en) | `DSD_REG_INNOV@DF_RD_PERS` | Personer og årsverk i forskning og utvikling etter kjønn og utførende sektor. Større regioner (TL2). |
| [Innovasjon og FoU – samlet API-datasett](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bds%5D=dsDisseminateFinalDMZ&df%5Bid%5D=DSD_REG_INNOV%40DF_INNOV&df%5Bvs%5D=&lc=en) | `DSD_REG_INNOV@DF_INNOV` | Patentsøknader, FoU-personale og FoU-utgifter. FoU beskrives på TL2; patentdata kan også finnes på TL3. |
| [Oppvarmings- og kjølegraddager](https://data-explorer.oecd.org/vis?df%5Bag%5D=OECD.CFE.EDS&df%5Bds%5D=dsDisseminateFinalDMZ&df%5Bid%5D=DSD_REG_CLIM%40DF_DEGREE_DAYS&df%5Bvs%5D=&lc=en) | `DSD_REG_CLIM@DF_DEGREE_DAYS` | Modellbaserte klimaindikatorer for oppvarmings- og kjølebehov fra ERA5-Land. TL2 og TL3; ikke faktisk energiforbruk. |

Bolig og bredbånd har TL2 som forsiktig startvalg, ikke som en bekreftet
avgrensning av alle tilgjengelige nivåer. Samlet innovasjon kombinerer FoU
på TL2 med patentdata som også kan ha TL3. Bytt nivå etter indikator.
Samlede API-datasett overlapper de tematiske tabellene: 22 valg er ikke
22 uavhengige datakilder. Nordisk indikator- og årgangsdekning er ikke bekreftet.
Graddager er modellberegnet fra ERA5-Land og er ikke målt energiforbruk.

## Hva regionsnarveien gjør

Etter at en ekte struktur er lastet eller importert:

1. Velg land under **Snarvei til nordiske regioner**. Nivåforslaget følger tabellen over.
2. Velg TL2 eller TL3 og trykk **Velg regionene på …**.
3. Snarveien velger regionkoder som faktisk finnes i datasettets `REF_AREA`-kodeverk,
   med regionale NO/SE/FI/DK/IS-koder eller deres ISO-3-varianter. Landstotalene
   NOR/SWE/FIN/DNK/ISL og andre land legges ikke til.
4. `TERRITORIAL_LEVEL` settes samtidig til akkurat det valgte nivået. Andre filtre
   beholdes, og koden bruker samme generator som øvrige OECD-spørringer.

Kodeverket kan inneholde flere TL-nivåer. Derfor inneholder regionkodeutvalget
også koder uten observasjoner på akkurat det valgte nivået; selve SDMX-nivåfilteret
avgrenser resultatet. Antallet i panelet er **antall regionkoder i kodeverket**,
ikke et bekreftet antall fylker med data. Vi utleder ikke TL-nivå fra kodelengden.
Indikator, kjønn, alder, år og region kan begrense hverandre.

Når et anbefalt nivå eller norske regionkoder mangler i metadataene, blir ikke
landstotal eller større regionnivå valgt som en automatisk erstatning. Velg et
tilgjengelig land/nivå eksplisitt eller bruk variabelvelgeren manuelt.
Ved import av en ferdig Data query-lenke beholdes det innlimte utvalget.

## Tilgang og hva som er verifisert

Datasett-ID-er, emner og nivåbeskrivelser er undersøkt i OECDs egne beskrivelser.
Katalogen lagrer beskrivelser og lenker, ikke konstruerte regionale observasjoner
eller regionale SDMX-strukturer. Den nordiske indikator-/årgangen-dekningen er
**ikke bekreftet med observasjonsdata**: OECD svarte HTTP 403 ved nye strukturkall
for både regionalt BNP og demografi fra testmiljøet. Den offisielle
korrespondansefilen på webfs-cfe.oecd.org svarte også 403.

Regionsnarveien er verifisert med syntetiske SDMX-teststrukturer. R/M-generatorer
og øvrig kode testes separat. Å velge en nordisk kode fra et globalt kodeverk er
ikke dokumentasjon på at en bestemt nordisk region har den valgte indikatoren.
