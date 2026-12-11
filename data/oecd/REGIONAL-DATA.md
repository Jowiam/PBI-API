# OECD – regionale datasett for Norden

Prosjektet prioriterer fylker og tilsvarende områder. Ti dokumenterte regionale
datasettvalg er lagt til under OECD. Ni vises som standard; utdanningsnivå på
større regioner blir synlig med **Ta også med datasett for større regioner (TL2)**.
Fjern **Vis bare regionale datasett for prosjektet** for å se generelle OECD-valg.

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

| Tema og datasett | ID | Vurdering for prosjektet |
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
