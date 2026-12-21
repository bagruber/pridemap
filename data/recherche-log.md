# Recherche-Log

Nur anhaengen, nie aendern. Je Sitzung: Datum, Land, abgearbeitete Quellen,
Bilanz (neu / geaendert / offen) und Spuren fuer spaeter.

---

## 2026-10-19 — Migration des Grunddatensatzes (keine Recherche)

Kein Land bearbeitet. Phase C aus PLAN-2027.md: die flache Eventliste wurde zu
`data/prides/<cc>.json`. Bilanz der Migration: 639 Prides, 639 Ausgaben 2026,
alle 639 Daten, alle 335 Websites, alle 189 Instagram-Links und alle 171
Besucherzahlen wiedergefunden, keine ID doppelt.

Alle Ausgaben 2026 stehen auf `unverified`. Der Grunddatensatz ist ein
DeepSeek-Export vom 27.05.2026 ohne Quell-URLs; was damals bestaetigt war, ist
nicht mehr nachvollziehbar.

**Regel fuer Stadtnamen** (am 19.10.2026 entschieden, gilt fuer jede weitere
Welle): `city` traegt den Namen in Landessprache, immer in lateinischer
Schrift — er landet in der ID, im Dateinamen und im Pfad. Die native
Schreibung anderer Alphabete kommt nach `aka`, damit die Suche sie trotzdem
versteht (`ua-kyiv`: city "Kyiv", aka "Kиїв", cityNames.de "Kiew"). Deutsche
und englische Form stehen in `cityNames`, aber nur, wenn sie abweichen.

**Spuren fuer spaeter:**

- `gb-bradford` hat eine Besucherzahl (10.000) ohne Jahr.
- `de-papenburg` hatte keine Koordinaten. Am 19.10.2026 ueber Nominatim
  ergaenzt (53.077 / 7.411, Landkreis Emsland).
- `dk-torshavn` liegt auf den Faeroern, steht aber unter DK. Die Faeroer haben
  einen eigenen ISO-Code (FO) und keinen eigenen ILGA-Indexwert.
- Regionen stehen teils auf Deutsch, auch ausserhalb des deutschen
  Sprachraums (`ua-kyiv`: "Oblast Kiew"). Bereinigung gehoert in die
  jeweilige Landeswelle.
- 207 Prides haben weder Website noch Instagram, 171 Besucherzahlen haben
  kein `kind` und kein `quote`. Beides sind erwartete Warnungen des
  Validators, keine Fehler.

---

## 2026-10-19 — Erster Abgleich mit Uebersichtsseiten (keine Daten geaendert)

Neue Werkzeuge: `pnpm run data:abgleich <quelle>` (Quellen `csd-de`, `csd-europa`,
`uk-ie`), `pnpm run data:status` und `pnpm run data:links`. Je Quelle ein Abruf,
robots.txt geprueft. Die vollstaendigen Berichte liegen lokal unter
`data/abgleich/2026-10-19-*.md`, sie sind gitignored. Kein Land durchgesehen, `lastSweep`
bleibt leer, in `data/prides` wurde nichts geaendert.

| Quelle | Eintraege | neu | Termin 2027 fuer bekannte | weicht ab | unscharf | Neben-Events | schon so |
|---|---|---|---|---|---|---|---|
| csd-termine.de/deutschland | 323 | 40 | 26 | 9 | 4 | 0 | 244 |
| csd-termine.de/europa | 266 | 17 | 10 | 14 | 2 | 0 | 223 |
| gayprideshop.co.uk, Seite 2026 | 360 | 248 | – | 11 | 10 | 30 | 58 |

**Herkunft:** 467 unserer Termine 2026 stimmen exakt mit csd-termine.de ueberein, und
dort haben die Namen dasselbe Muster wie im Grunddatensatz („Tromso Pride 2026 / CSD
Tromso 2026“). Der DeepSeek-Export stammt also vermutlich zu grossen Teilen von dort.

**Spuren fuer die DE-Welle**

- Termine 2027 fuer bekannte CSDs, laut csd-termine.de, beim Veranstalter zu
  bestaetigen: de-angermunde 10.04., de-schwedt-oder 17.04., de-hannover 16.05.,
  de-norderstedt 22.05., de-witzenhausen 22.05., de-warendorf 23.05., de-dresden 29.05.,
  de-eschwege 29.05., de-karlsruhe 05.06., de-saarbrucken 06.06., de-pinneberg 12.06.,
  de-herne 19.06., de-neubrandenburg 19.06., de-rendsburg 19.06., de-julich 26.06.,
  de-koln 04.07., de-plauen 04.07., de-kiel 10.07., de-frankfurt-am-main 17.07.,
  de-berlin 24.07., de-stuttgart 24.07., de-bonn 24.07., de-hamburg 07.08.,
  de-lubeck 21.08., de-kaufbeuren 04.09., de-walsrode 25.09.
  Auffaellig weit vom Vorjahr: Eschwege (2026 im August), Plauen (2026 im August),
  Neubrandenburg (2026 im August).
- Neue CSDs mit Termin 2027: Templin 13.03., Burgstaedt 20.03., Niebuell 27.03.,
  Buehl 29.05., Cuxhaven 05.06., Freital 19.06., Iserlohn 27.06., Waltrop 10.07.
- **CSD Ansbach, 07.11.2026** fehlt bei uns und liegt noch in dieser Saison.
- **Northeim:** csd-termine.de nennt den 29.08.2026, bei uns steht der 07.11.2026, der
  derzeit einzige kommende Termin auf der Karte. Sieht nach einer Verwechslung mit
  Ansbach aus. Vor dem naechsten Deploy pruefen.
- 31 CSDs, die 2026 stattfanden und bei uns fehlen: Hueckelhoven (Kreis Heinsberg),
  Falkensee, Merzig, Bruchsal, Sonneberg, Tuttlingen, Bad Wildungen, Eichstaett,
  Lindenberg im Allgaeu, Ahaus, Korbach, Hann. Muenden, Uelzen, Wolfsburg, Bad Hersfeld,
  Hassberge, Hassfurt, Friedersdorf, Kulmbach, Altenburg, Kirchheimbolanden,
  Quakenbrueck, Schweinfurt, Eisenach (Thuer), Wismar, Nierstein, Offenbach, Gera,
  Strausberg, Verden, Fuerstenfeldbruck. Hassberge und Hassfurt koennten derselbe sein.
- 9 Termine 2026 weichen ab (Fuerth, Schongau, Berchtesgaden, Zwickau, Aachen, Northeim,
  Ilmenau, Bernau bei Berlin, Greifswald), Details im Bericht.

**Spuren Europa**

- Termine 2027 fuer bekannte Prides: gb-swansea 15.05., nl-alkmaar 22.05.,
  gb-birmingham 29.05., nl-utrecht 05.06., ch-zurich 12.06., lv-riga 17.06.,
  it-torino 26.06. (EuroPride 2027), at-innsbruck 31.07., gb-nottingham 31.07.,
  nl-amsterdam 07.08.
- Neu: Elche, „Zypern“ (gegen cy-nikosia pruefen), Manilva, Lillehammer,
  Weston-super-Mare, Bridlington, Newbury, Nottinghamshire, Mold, Bolton, Karlskrona,
  Alpbach, Tornio-Haparanda, Gravellona Toce, Neath, **Srem (24.10.2026)** und
  **Tromsoe (14.11.2026)**. Die letzten beiden liegen noch in dieser Saison.
- 14 Termine 2026 weichen ab. Darunter Paris: bei uns `rescheduled` auf den 03.10.,
  die Liste nennt weiter den 27.06. Pruefen.

**Spuren UK & Irland**

- Die Seite fuer 2027 gibt es noch nicht. Gegen 2026 haben 248 Eintraege kein
  Gegenstueck bei uns: Die Abdeckung von GB und IE ist die groesste Luecke im
  Datensatz (79 bei uns, ueber 270 laut Seite).
- 30 Neben-Events nach Namen, davon 25 Trans Prides. **Offene Frage an Benedict (E9):**
  Zaehlen Trans Prides als eigener Pride eines Ortes? Bisher sortiert das Werkzeug sie
  aus.
- 11 Termine 2026 weichen ab, darunter Brighton (31.07. statt 01.08.) und Liverpool
  (25.07. statt 01.08.).
- Websites aus der Liste fuer Prides ohne eine bei uns: gb-shetland-inseln
  shetlandpride.uk, gb-torquay torbaypride.co.uk, gb-silloth sillothpride.com,
  gb-macclesfield maccpride.org, gb-congleton congletonpride.co.uk, gb-hebden-bridge
  happyvalleypride.com, gb-livingston westlothianpride.org, gb-chester
  chesterpride.co.uk.

**Links:** siehe den folgenden Eintrag. 61 Websites im Datensatz zeigen auf Domains,
die es nicht gibt, vermutlich geratene Adressen aus dem Grunddatensatz (etwa
sevillapride.com, malagapride.es, steyrpride.at). In der App fuehren sie ins Leere.
In der jeweiligen Landeswelle entfernen oder ersetzen. `de-berlin` (csd-berlin.de)
antwortet mit 404, von Hand pruefen.

---

## 2026-10-19 — Link-Pruefung (data:links)

335 Websites geprueft: 206 ok, 36 umgezogen, 7 kaputt, 77 unerreichbar, 9 sperren Bots aus (kein Befund).

**Kaputt:**

- `be-bruxelles` https://www.brusselspride.eu/en — HTTP 404
- `de-berlin` https://csd-berlin.de/ — HTTP 404
- `de-minden` https://csd-minden.de — HTTP 404
- `es-alicante` https://alicantepride.com — HTTP 500
- `es-benidorm` https://benidormpride.com — HTTP 404
- `fr-agen` https://www.agen.fr/en-ce-moment/agenda/evenement/4-eme-marche-des-fiertes-du-lot-et-garonne — HTTP 404
- `gb-lancaster` https://lancasterpride.org — HTTP 526

**Unerreichbar:**

- `at-kufstein` https://www.perlenpride.at — TimeoutError
- `at-steyr` https://www.steyrpride.at — ENOTFOUND
- `ba-sarajevo` https://sarajevopride.ba — ENOTFOUND
- `be-sankt-vith` https://stvithpride.be — ENOTFOUND
- `ch-lugano` https://www.pride2018.ch — ECONNRESET
- `de-duisburg` https://csd-duisburg.de — ERR_SSL_TLSV1_UNRECOGNIZED_NAME
- `de-frankenberg-eder` https://csd-frankenberg.de — ERR_TLS_CERT_ALTNAME_INVALID
- `de-schwabach` https://csd-schwabach.de — TimeoutError
- `es-bilbao` https://bilbaopride.org — ENOTFOUND
- `es-cordoba` https://www.cordobapride.es — ENOTFOUND
- `es-eivissa` https://www.ibizapride.com — TimeoutError
- `es-gijon` https://gijonpride.com — ENOTFOUND
- `es-malaga` https://malagapride.es — ENOTFOUND
- `es-murcia` https://murciaorgullosa.es — ENOTFOUND
- `es-palma-de-mallorca` https://www.palmapride.es — ENOTFOUND
- `es-sevilla` https://sevillapride.com — ENOTFOUND
- `es-zaragoza` https://zaragozapride.es — ENOTFOUND
- `fi-helsinki` https://helsinkipride.fi — CERT_HAS_EXPIRED
- `fi-tampere` https://tampereenpride.fi — ENOTFOUND
- `fr-arras` https://www.arraspride.fr — ENOTFOUND
- `fr-le-mans` https://www.lemanspride.fr — ENOTFOUND
- `fr-marseille` https://www.marseillepride.fr — ENOTFOUND
- `fr-montpellier` https://montpellier-pride.com — ENOTFOUND
- `fr-nantes` https://www.nantespride.com — ENOTFOUND
- `fr-poitiers` https://www.gaypride.fr — ECONNRESET
- `fr-rennes` https://www.iskis-rbx.fr/ — ENOTFOUND
- `fr-rouen` https://www.rouenpride.fr — ENOTFOUND
- `fr-strasbourg` https://www.marche-des-fiertes-strasbourg.fr — ENOTFOUND
- `gb-bath` https://bathpride.co.uk — ENOTFOUND
- `gb-belfast` https://belfastpride.org.uk — ENOTFOUND
- `gb-blackpool` https://www.prideblackpool.co.uk — ERR_TLS_CERT_ALTNAME_INVALID
- `gb-bradford` https://www.bradfordpride.org.uk — ENOTFOUND
- `gb-cardiff` https://www.cardiffpride.co.uk — ENOTFOUND
- `gb-chelmsford` https://chelmsfordpride.co.uk — ENOTFOUND
- `gb-derry` https://derrypride.org.uk — ENOTFOUND
- `gb-doncaster` https://doncasterpride.org.uk — ENOTFOUND
- `gb-edinburgh` https://www.edinburghpride.org.uk — ENOTFOUND
- `gb-glasgow` https://glasgowpride.org.uk — ENOTFOUND
- `gb-gloucester` https://gloucesterpride.org.uk — ENOTFOUND
- `gb-hull` https://hullpride.co.uk — ENOTFOUND
- `gb-kirkcaldy` https://kirkcaldypride.com — ENOTFOUND
- `gb-leicester` https://leicesterpride.org.uk — ENOTFOUND
- `gb-newcastle-upon-tyne` https://newcastlepride.org.uk — ENOTFOUND
- `gb-newquay` https://newquaypride.co.uk — ENOTFOUND
- `gb-newry` https://newrypride.com — ENOTFOUND
- `gb-northampton` https://northamptonpride.com — ENOTFOUND
- `gb-nottingham` https://nottinghampride.co.uk — ENOTFOUND
- `gb-plymouth` https://plymouthpride.org.uk — ENOTFOUND
- `gb-portsmouth` https://www.portsmouthpride.org.uk/ — ENOTFOUND
- `gb-royal-leamington-spa` https://leamingtonpride.org.uk — ENOTFOUND
- `gb-saltash` https://saltashpride.org.uk — ENOTFOUND
- `gb-stoke-on-trent` https://www.stokepride.org.uk — ENOTFOUND
- `gb-wakefield` https://wakefieldpride.org.uk — ENOTFOUND
- `gb-worthing` https://worthingpride.org — ENOTFOUND
- `gr-thessaloniki` https://www.thessalonikipride.gr — ERR_TLS_CERT_ALTNAME_INVALID
- `ie-cork` https://corkpride.ie — CERT_HAS_EXPIRED
- `ie-drogheda` https://droghedapride.ie — ENOTFOUND
- `is-reykjavik` https://reykjavikpride.is — TimeoutError
- `it-arco` https://arcopride.it — ENOTFOUND
- `it-bologna` https://www.bolognapride.it — EAI_AGAIN
- `it-pavia` https://www.paviacsd.it — ENOTFOUND
- `it-salerno` https://salernopride.it — ENOTFOUND
- `lu-esch-sur-alzette` https://eschpride.lu — ENOTFOUND
- `md-chisinau` https://www.chisinaupride.md — ENOTFOUND
- `mt-valletta` https://vallettapride.org — ENOTFOUND
- `nl-gouda` https://goudapride.nl — ENOTFOUND
- `nl-maastricht` https://maastrichtpride.nl — ENOTFOUND
- `nl-rotterdam` https://rotterdampride.nl — DEPTH_ZERO_SELF_SIGNED_CERT
- `pl-katowice` https://katowicepride.eu — ENOTFOUND
- `pl-krakow` https://www.queerowymaj.pl — ENOTFOUND
- `pl-poznan` https://www.poznanpride.eu — ENOTFOUND
- `pt-lisboa` https://www.marchalxbt.pt — ENOTFOUND
- `ro-brasov` https://brasovpride.ro — ENOTFOUND
- `se-falun` https://falunpride.se — ENOTFOUND
- `se-gavle` https://gavlepride.se — EAI_AGAIN
- `se-lund` https://lundpride.se — ENOTFOUND
- `sk-bratislava` https://bratislavapride.sk — ERR_TLS_CERT_ALTNAME_INVALID

**Umgezogen (pruefen, ob es noch der Pride ist):**

- `at-velden-am-worthersee` https://www.pinklake.at — → https://www.woerthersee.com/pinklake
- `be-antwerpen` https://antwerppride.be — → https://antwerppride.com/
- `ch-basel` https://baselpride.ch — → https://baselticktbunt.ch/
- `cz-praha` https://www.praguepride.cz — → https://www.praguepride.com/
- `de-dessau-rosslau` https://www.csd-dessau-rosslau.de — → https://csd-sachsenanhalt.de/csd-dessau-rosslau
- `de-erfurt` https://csd-erfurt.de — → https://csderfurt.de/
- `de-esslingen-am-neckar` https://csd-esslingen.de — → https://queeres.eu/
- `de-fulda` https://csd-fulda.de — → https://foll-bunt.de/csd/
- `de-furth` https://csd-fuerth.de — → https://frankenpride.de/csd-fuerth/
- `de-hanau` https://csd-hanau.de — → https://www.queerartikel.de/pages/csd-termine/hanau
- `de-husum` https://csd-husum.de — → https://slfl.de.tl/CSD-Husum.htm
- `de-kothen` https://csd-koethen.de — → https://csd-sachsenanhalt.de/csd-koethen
- `de-landsberg-am-lech` https://csd-landsberg.de — → https://vida-landsberg.de/
- `de-leer` https://csd-leer.de — → https://queerinleer.de/index.php/csd-leer
- `de-magdeburg` https://csd-magdeburg.de — → https://csdmagdeburg.de/
- `de-merseburg` https://www.csd-merseburg.de — → https://csd-sachsenanhalt.de/
- `de-munchen` https://www.csd-muenchen.de — → https://www.csdmuenchen.de/de/
- `de-plauen` https://csd-plauen.de — → https://demokratie-vogtland.de/projekt-db/csd-vogtland/
- `de-regensburg` https://csd-regensburg.de — → https://www.queeresregensburg.de/csd/
- `de-rostock` https://csd-rostock.de — → https://www.csd-hro.de/
- `de-schleswig` https://csd-schleswig.de — → https://slfl.de.tl/CSD-Schleswig.htm
- `de-schonebeck` https://www.csd-schoenebeck.de — → https://csd-sachsenanhalt.de/csd-schoenebeck
- `de-schwandorf` https://www.csd-schwandorf.de — → https://csd-amberg.de/
- `de-stendal` https://csd-stendal.de — → https://csd-sachsenanhalt.de/csd-stendal
- `de-stuttgart` https://www.csd-stuttgart.de — → https://www.stuttgart-pride.de/
- `de-trier` https://csd-trier.de — → https://www.schmit-z.de/verein/csd
- `de-tubingen` https://www.csd-tuebingen.de — → https://csdtuebingen.de/
- `de-wernigerode` https://csd-harz.de — → https://csd-sachsenanhalt.de/csd-harz
- `de-wetzlar` https://csd-lahn.de — → https://csdlahn.de/
- `de-zittau` https://csd-zittau.de — → https://csdzittau.de/
- `gb-derby` https://derbypride.org.uk — → https://www.derbypride.co.uk/
- `gb-liverpool` https://liverpoolpride.co.uk — → https://www.lcrpride.co.uk/
- `gb-salford` https://salfordpride.com — → https://salfordpride.org.uk/
- `nl-utrecht` https://www.utrechtcanalpride.nl — → https://utrechtpride.nl/
- `no-kristiansand` https://kristiansandpride.no — → https://www.skeivesorlandsdager.no/
- `se-malmo` https://malmopride.se — → https://www.malmopride.com/


---

## 2026-10-19 — Erfundene Websites entfernt, kommende Termine 2026 nachgetragen

**Websites:** 61 Websites zeigten auf Domains, die es nicht gibt. Vor dem Loeschen
wurde jede ein zweites Mal per DNS geprueft, mit und ohne `www`. Alle 61 sind raus
(`website: null`). Jeder betroffene Pride traegt jetzt `todo: [{ task: "link" }]` mit
der alten Adresse in der Notiz: Website oder Instagram muss gesucht oder neu zugeordnet
werden. 5 von ihnen haben wenigstens Instagram. `data:status` zaehlt sie in der Spalte
„Link suchen“, in der App erscheint das Feld nicht.

**Termine 2026, die noch bevorstehen** (Benedict am 19.10.2026: kein Schnitt zwischen
2026 und 2027; was dieses Jahr noch stattfindet, bleibt auf der Karte, und ein neuer
Termin 2027 erscheint einfach weit in der Zukunft):

- `pl-srem` neu: Śrem Pride, 24.10.2026, Treffpunkt Plac 20 Października. Quellen:
  csd-termine.de und das Facebook-Event der Gruppe. Ob es derselbe „Karnawał dla
  Równości“ ist, den polishprides.org fuer 2025 nennt, ist offen.
- `de-ansbach` neu: CSD Ansbach, 07.11.2026, laut csd-termine.de vom Jugendrat Ansbach
  und dem Bunten Buendnis Ansbach. Keine eigene Seite gefunden, deshalb `todo: link`.
- `no-tromso` neu: Arctic Pride, Festival 09.–16.11.2026 laut arcticpride.no. Den
  Paradetag 14.11. nennt nur csd-termine.de, er ist noch zu bestaetigen.
- `de-northeim` korrigiert: Der CSD war am 29.08.2026 (Bahnhofsvorplatz), nicht am
  07.11.2026. Das alte Datum war vermutlich eine Verwechslung mit Ansbach. Instagram
  ergaenzt. Northeim ist damit fuer 2027 offen.

Alle vier tragen `announced`, weil die Termine nur aus Uebersichten stammen. Die Websuche
fand zu keinem eine Veranstalter-Seite mit Datum.

---

## 2026-10-19 — Bestaetigungen von Benedict

- `de-ansbach` **confirmed**: frankenpride.de/csd-ansbach nennt den 07.11.2026, Kundgebung
  ab 14:00 am Martin-Luther-Platz, danach Demonstrationszug durch die Innenstadt.
  Veranstalter Franken Pride e.V. (Instagram @frankenpride). `todo: link` erledigt.
- `de-northeim` **confirmed**: 29.08.2026, von Benedict auf Instagram (@csdnortheim)
  bestaetigt.
- `no-tromso`: Website www.arcticpride.no und Instagram @arcticpride_ ergaenzt. Die Seite
  zeigt Veranstaltungen ueber die ganze Festivalwoche, aber keinen Paradetag. Benedict
  uebernimmt den 14.11. von csd-termine.de, der Status bleibt `announced`.
- `pl-srem`: Weder Benedict noch die Websuche auf Polnisch haben etwas gefunden
  (Sprachbarriere). Der Status bleibt `announced` auf Basis von csd-termine.de und dem
  Facebook-Event.

---

## 2026-10-20 — Termine 2027 aus csd-termine.de uebernommen

Beide Seiten heute noch einmal abgerufen (`/deutschland`, `/europa`), jeder Termin mit
seiner Detailseite als Quelle und Status `announced`. Bestaetigt ist davon noch keiner;
das ist die Arbeit der Landeswellen.

- **36 Ausgaben 2027 fuer bekannte Prides:** 26 in DE (Angermuende bis Walsrode, darunter
  Koeln 04.07., Berlin 24.07., Hamburg 07.08.), dazu gb-swansea, nl-alkmaar,
  gb-birmingham, nl-utrecht, ch-zurich, lv-riga, it-torino (EuroPride, 26.06.),
  at-innsbruck, gb-nottingham und nl-amsterdam.
- **8 neue CSDs mit Termin 2027:** de-templin, de-burgstadt, de-niebull, de-buhl,
  de-cuxhaven, de-freital, de-iserlohn, de-waltrop. Koordinaten und Bundesland per
  Nominatim, Groesse geschaetzt, je `todo: link`. Die IDs folgen der bestehenden
  Konvention (Umlaut weggelassen, nicht ausgeschrieben).
- Auffaellig weit vom Vorjahr und deshalb beim Veranstalter zuerst zu bestaetigen:
  de-eschwege (2026 im August, 2027 am 29.05.), de-plauen (August → 04.07.),
  de-neubrandenburg (August → 19.06.).
- Stand danach: 44 von 650 Prides haben einen Termin fuer 2027.

Noch offen aus dem ersten Abgleich: die 31 deutschen CSDs, die 2026 liefen und bei uns
fehlen, die neuen Prides aus /europa und der UK-Liste, und die Frage nach den Trans
Prides (E9).

---

## 2026-11-29 — Zweiter Abgleich, Termine 2027 uebernommen

`data:abgleich` gegen csd-termine.de (/deutschland, /europa). Die Seiten zeigen inzwischen
nur noch die Saison 2027: 66 Eintraege fuer DE, 14 fuer Europa. Alle 43 Termine aus dem
ersten Durchgang stehen unveraendert dort. Die UK-Seite fuer 2027 gibt es weiterhin nicht
(404).

- **35 neue Ausgaben 2027** als `announced`: 31 in DE (Schoenebeck bis Prenzlau, darunter
  Muenchen 26.06., Leipzig 17.07., Bremen 28.08., Duesseldorf 29.05.), dazu gb-cardiff
  12.06., at-linz 19.06., at-graz 26.06. und at-salzburg 04.09.
- **Neu:** `de-salzwedel`, CSD Salzwedel, 04.09.2027, per Nominatim verortet, `todo: link`.
- **de-nurnberg confirmed 07.08.2027:** csd-termine.de nannte den Donnerstag 08.07.2027.
  csd-nuernberg.de: „DEMO + PARTY 7.8.27“, Prideweeks 22.7.–7.8.27. In der Liste sind Tag
  und Monat vertauscht.
- **de-hannover 16.05. → 15.05.2027:** Die Liste nennt jetzt den Samstag, und hannovercsd.de
  schreibt, die Demonstration finde „wie gewohnt samstags“ statt. Ein eigenes Datum fuer
  2027 steht dort noch nicht, deshalb weiter `announced`.
- Stand danach: 80 von 651 Prides haben einen Termin fuer 2027, einer davon bestaetigt.

---

## 2026-12-07 — PinkUk als Hinweisliste, 81 grosse Prides beim Veranstalter geprueft

Benedict nannte https://pinkuk.com/events/gay-pride-2027/europe/uk und hatte Termine fuer
Turin, Mailand, Paris und andere gelesen. Dafuer gibt es jetzt den Parser
`pinkuk-<land>` (21 Laender mit Seite fuer 2027). Ausserdem lief `data:abgleich` noch einmal
gegen csd-termine.de (/deutschland 70 Eintraege, /europa 15). Die UK-Seite von
gayprideshop fuer 2027 gibt es weiterhin nicht (404). Berichte in `data/abgleich/2026-12-07-*`.

**PinkUk taugt nur als Hinweisliste.** Die Seite nennt keine Quellen, und bei mehrtaegigen
Prides steht der Beginn der Festwoche statt des Umzugs: Koeln 11.06. statt 04.07., Stockholm
02.08., Helsinki 28.06., Prag 02.08., Turin 18.06. Daraus wurde kein Datum direkt
uebernommen. Stattdessen wurden 81 Prides beim Veranstalter nachgeschlagen: alle grossen
ausserhalb DE ohne Termin 2027 und alle bekannten mit einem PinkUk-Hinweis, dazu Turin.
Stichproben von Hand (London, Leeds, Birmingham, Torbay, Helsinki, Oslo, Prag, Paris,
Bruessel, Dublin, Amsterdam) stimmten wortgleich.

- **30 Ausgaben 2027 neu oder hochgestuft.**
  - **Bestaetigt beim Veranstalter (24):**
    - GB: London 03.07., Birmingham 29.05. (Parade 12:00 ab Victoria Square), Bristol 10.07.
      („Pride Day“), Canterbury 12.06., Croydon 17.07., Exeter 08.05., Exmouth 26.06.,
      Leeds 18.07. (Parade am Sonntag), Newcastle 24.07., Torbay 12.06. (12:00 ab Princess
      Gardens), York 05.06.
    - Uebriges Europa: Paris 26.06. (wieder im Juni nach dem 03.10.2026), Turin/EuroPride
      26.06., Dublin 26.06., Bruessel 15.05., Amsterdam 07.08. (Canal Parade 12:00 ab
      Oosterdok), CSD Vorarlberg 26.06., Prag 07.08., Aalborg 10.07., Aarhus 29.05.,
      Helsinki 03.07., Oslo 26.06., West Pride Goeteborg 12.06., Sundsvall 10.07.
  - **Nur angekuendigt (6):**
    - Chesterfield 12.06. und Portsmouth 12.06. (Tourismus-Kalender)
    - Madrid 03.07. (madridcitytourism.com)
    - Budapest 22.05. (HVG zitiert die Veranstalter; budapestpride.com sperrt Abrufe mit 403)
    - Aus csd-termine.de: Wesel 10.07., Rathenow 28.08.
- **Neu:** `de-gardelegen`, CSD Gardelegen, 22.05.2027, per Nominatim verortet,
  `todo: link`.
- **Umbenannt:** `at-bregenz` heisst nach dem Veranstalter CSD Vorarlberg, vorher CSD
  Bregenz (jetzt in `aka`). Fuer 2027 nennt csd-vlbg.at keinen Ort.
- **Websites ergaenzt, wo leer:** Torbay, Newcastle, Hebden Bridge, Worthing, Chester, Hull,
  Glasgow, Belfast, Poznan, Chisinau, CSD Vorarlberg.
- **Helsinki:** Die finnische Seite nennt Samstag 3.7.2027, die englische „Saturday, July
  4“, aber der 4.7. ist ein Sonntag. Uebernommen ist der 3.7.
- **Stand danach:** 108 von 652 Prides haben einen Termin fuer 2027, 25 davon bestaetigt.

**Nur Festwoche, kein Umzugstag:**
- Brighton (30.07.–02.08.), Manchester (27.–30.08.), Hebden Bridge (17.–25.07.), Worthing
  (16.–17.07.)
- Kopenhagen (14.–22.08.), Stockholm (02.–08.08.), Bergen (28.05.–05.06.)
- Sitges (09.–13.06.), Antwerpen („August 2027“), Rotterdam (16.–26.09.)
- Wien: nur „Juni 2027“, die 31. Regenbogenparade.

Im monatlichen Lauf wieder schauen.

**Spuren, von einem Menschen zu entscheiden:**
- **Ort oder Identitaet zweifelhaft:**
  - `gb-bourne` „Bourne Pride“ in Bourne (Lincs): Das Datum 2026 passt zu Bourne Free in
    Bournemouth, ein Pride in Bourne wurde nicht gefunden.
  - `gb-hertford` „Herts Pride“: findet im Cassiobury Park in Watford statt.
  - `gb-sheffield`: Die Website sheffieldpride.org gehoert zu Sheffield, Massachusetts. Das
    Datum 2026 passt zu Kelham Pride (kelhampride.com, 2027 am 19.06.).
  - „CSD Burgenlandkreis“ (csd-termine.de, 07.08.2027, Instagram csd_blk) ist vielleicht der
    bisherige `de-naumburg-saale`.
- **Veranstalter gewechselt:**
  - Manchester: jetzt Manchester Village Pride CIC (manchestervillagepride.org).
  - Liverpool: lcrpride.co.uk und prideinliverpool.co.uk.
  - Newcastle: Curious Arts.
  - Cork: Cork Community Pride (corkcommunitypride.ie).
  - Mailand: Nach Il Giorno koennte der Termin 2027 vom Ende Juni wegruecken.
- **Datum 2026 bei uns vermutlich falsch** (sichtbar als „2026 war am …“):
  - Bukarest 13.06. statt 27.06., Chisinau 21.06. statt 14.06., Kyjiw 21.06. statt 28.06.
  - Belgrad 05.09. statt 19.09., Barcelona 18.07. statt 28.06., Valencia 20.06. statt
    27.06., Lissabon 06.06. statt 20.06.
  - Portsmouth 2026 wurde wegen Sturms abgesagt.
- **Website kaputt oder falsch:**
  - Nicht erreichbar: Blackpool und Herts Pride (TLS), West Lothian (DNS), helsinkipride.fi
    (Zertifikat abgelaufen, aktuell pride.fi), corkpride.ie (TLS), Benidorm (HTTP 500).
  - Falsche Seite: Bruessel /en (404, /en/home geht), Palermo (Stand 2022), Tirana
    (gayout.com statt pinkembassy.al), Belgrad (belgradepride.rs; Veranstalter prajd.rs).

**Nachtrag, am selben Tag entschieden** (Benedict bestaetigte Ort und Identitaet und
nannte die Daten 2026; jedes Datum hier mit eigener Quelle nachgelesen):
- `gb-bourne` heisst jetzt Bourne Free und liegt in Bournemouth (Dorset), alter Name in `aka`,
  Website bournefree.co.uk. 2026: 11.07. (Parade), `announced` ueber gaybournemouth.net.
- `gb-hertford` liegt jetzt in Watford. 2026: 22.08. im Cassiobury Park, `announced` ueber
  watford.gov.uk.
- `gb-sheffield` heisst jetzt Kelham Pride, „Sheffield Pride“ in `aka`, Website
  kelhampride.com statt der Seite aus Massachusetts. 2027: 19.06., `confirmed`. Daneben gibt
  es Sheffield Radical Pride, einen Protestzug durch die Innenstadt; nicht angelegt, sondern in
  `data/neben-events.md` notiert, der neuen Liste fuer Neben-Events.
- `de-naumburg-saale` heisst jetzt CSD Burgenlandkreis, alter Name in `aka`, Instagram
  csd_blk. 2027: 07.08., **confirmed**, von Benedict auf Instagram (@csd_blk) gesehen; auch
  csd-termine.de, das keinen Ort nennt.
- Daten 2026 korrigiert:
  - `confirmed` beim Veranstalter: Bukarest 13.06. (Pressemitteilung von ACCEPT ueber
    Agerpres), Kyjiw 21.06. (kyivpride.org), Belgrad 05.09. (prajd.rs), Chisinau 21.06.
    (gdm.md).
  - `announced`: Barcelona 18.07. (Nacio Digital), Valencia 20.06. (Stadt Valencia und
    VilaWeb; Lambda zog den Zug vor, um sich von den Gay Games abzugrenzen), Lissabon
    06.06. (esqrever.com).

## 2026-12-07 — Prishtina Pride nachgetragen, erster Pride im Kosovo

Benedict nannte Prishtina Pride, den einzigen Pride im Kosovo, mit Termin und Quellen.
Bis dahin hatte die Karte kein Land XK, obwohl Laendername, Flagge und Rainbow-Map-Wert
schon angelegt waren.

- **Neu:** `xk-prishtina`, Prishtina Pride, Veranstalter CEL Kosova. Ort per Nominatim
  (Prishtinë, Rajoni i Prishtinës), Name der Stadt wie bei Tirana in der bestimmten Form
  „Prishtina“, deutsch und englisch „Pristina“. Website prishtinapride.org, Instagram
  @prishtina_pride. Groesse geschaetzt: klein.
- **2026 confirmed:** 05.06.2026, Beginn 11:30 (Aufstellung), Treffpunkt Skanderbeg
  Square, laut prishtinapride.org und cel-ks.org. Die Parade selbst startet um 12:00.
- **2027:** noch kein Termin. prishtinapride.org zeigt noch die Pride Week 2026.

---

## 2026-12-10 — Dritter Abgleich und nationale Uebersichten, 16 neue Termine 2027

Benedict bat um eine neue Suche nach Terminen und um nationale Uebersichten in den
Landessprachen (Marche des Fiertés, Orgullo, Marsz Równości, Pridetog usw.). Zuerst lief
`data:abgleich` gegen csd-termine.de (/deutschland, /europa) und PinkUk (alle 33
Laenderseiten); die UK-Seite von gayprideshop fuer 2027 gibt es weiterhin nicht (404).
Berichte in `data/abgleich/2026-12-10-*`. Gegen den 07.12. waren nur wenige Eintraege neu.
Danach wurden je Region Uebersichtsseiten und Veranstalter gesucht. Jeder Termin unten ist
an der genannten Quelle nachgelesen; aus PinkUk ist wieder nichts direkt uebernommen.

- **16 neue Ausgaben 2027.**
  - **Bestaetigt beim Veranstalter (13):**
    - Crefelder CSD (`de-krefeld`) 14.08., Bourne Free 10.07. (Parade, Festival 09.-11.07.)
    - Warschau 12.06. (nur die polnische Startseite nennt ihn, siehe Notiz am Pride),
      Bratislava 17.07. (Namestie slobody), Toulon 12.06.
    - Basel 26.06., BernPride 31.07.
    - Kristiansand 28.08. (Pridewoche 22.-28.08.; PinkUks 22.08. war der Wochenbeginn),
      Eskilstuna 08.05. (Springpride, 20. Ausgabe), Mistelbach 22.05.
    - Neu angelegt: Vinterpride Lillehammer 27.02. (14:00 ab Prideparken), Eindhoven Pride
      12.06., Odense Pride 15.05.
  - **Nur angekuendigt (3):** Offenburg 26.06. (csd-termine.de), neu angelegt Crawley Pride
    21.08. (Ents24 und Visit Brighton, beim Veranstalter noch nichts) und Limburg Pride in
    Hasselt, Sonntag 04.07. (tripbytrip; Ort fuer 2027 nicht genannt, 2026 Hasselt am 12.07.).
- **Hochgestuft auf confirmed:** Zuerich 12.06. (zurichpridefestival.ch: Demonstration am
  Samstag), Linz 19.06., Alkmaar 22.05. (Pride Walk).
- **Umbenannt:** `de-krefeld` heisst nach dem Verein Crefelder CSD. `ch-bern` heisst BernPride,
  Website bernpride.ch. Unter „CSD Bern“ und csd-bern.ch laeuft ein eigener,
  antikapitalistischer CSD (16.05.2026), jetzt in `data/neben-events.md`.
- **Websites:** Krefeld (crefelder-csd.de), Bratislava (duhovypride.sk; bratislavapride.sk
  scheitert am Zertifikat), Basel (baselticktbunt.ch), Sarajevo (povorkaponosa.ba),
  Kristiansand (skeivesorlandsdager.no).
- **Daten 2026 korrigiert:**
  - Zagreb 06.06. (tportal am selben Tag), Tallinn 06.06. (Baltic Pride, Via Baltica nach
    ERR), Sarajevo 20.06. (`confirmed`, Veranstalter und RSE).
  - Bilbao 27.06. und Las Palmas 27.06. (planomato; bei Las Palmas stand der Tag von
    Maspalomas).
  - Udine 03.10. und Portici 05.09. (Onda Pride).
  - Béziers 06.06., Vesoul 06.06., Calais Sonntag 07.06. (Amnesty France).
  - Kristiansand: Parade 29.08.2026 abgesagt wegen des Todes von Koenig Harald (FRI).
- **Riga:** Der 17.06.2027 aus csd-termine.de ist ein Donnerstag. Bleibt `announced`, mit
  Notiz; rigapride.lv nennt noch nichts.
- **Geprueft und unveraendert:** Turin 26.06. bleibt `confirmed`. europride2027.eu/programma
  schreibt „a sabato 26 giugno, con la marcia dell'EuroPride“; andere Seiten nennen nur die
  Woche 18.-26.06. Madrid 03.07. bleibt `announced` (nur der Tourismuskalender, madridorgullo.com
  antwortete mit HTTP 500).
- **Neue Uebersichten in `data/sources.json`:** Amnesty France (113 Maersche 2026, 23 Orte
  fehlen bei uns), queer.pl und Homokomando (PL, 12 Maersche 2026 fehlen bei uns), FRI
  Pridekalender (NO, mit schema.org-Events), Roze Zaterdag und Couple of Men (NL),
  Queeramnesty (CH, noch leer), Foerderliste Flandern (BE). Onda Pride: 71 Eintraege, alle
  2026, 8 Orte fehlen bei uns. Fuer ES, PT, AT, SE, FI und DK wurde keine Gesamtliste
  gefunden.
- **Stand danach:** 658 Prides, 126 mit Termin 2027, 43 davon bestaetigt.

**Von einem Menschen zu entscheiden:**
- **Kreis-CSD Saale-Orla:** csd-termine.de fuehrt CSD Bad Lobenstein am 15.05.2027, Veranstalter
  „CSD SOK“, und mit demselben Instagram (csd.sok) unseren `de-neustadt-an-der-orla`
  („voraussichtlich Mai 2027“). Wohl ein Kreis-CSD, der den Ort wechselt, wie der
  Burgenlandkreis. Ein Pin in Neustadt laege 2027 rund 40 km daneben.
- **Wandernde Prides:** Roze Zaterdag (NL, 2027 in Arnhem am 19.06.), Pride Romande (2027
  Geneva Pride, 05.-11.07., Umzugstag offen; Genf fehlt bei uns), Luxembourg Pride (bei uns
  doppelt als `lu-luxembourg` und `lu-esch-sur-alzette`, beide 11.07.2026; 2027 in Esch).
- **Lyon 2026:** zwei Maersche, einer am 11.07. (Centre LGBTI+, auch bei Amnesty), einer
  wegen der Hitze auf den 10.10. verschoben (Collectif Fiertés en Lutte). Bei uns steht 27.06.
- **Prides ohne Termin 2027, die bei uns fehlen:** 23 Orte bei Amnesty (FR), 12 Maersche
  (PL), 8 Orte bei Onda Pride (IT), viele in NL. Anlegen auch ohne Termin 2027?

**Hinweise, nicht einzeln nachgelesen:**
- Nur Festwoche, kein Umzugstag 2027: Sitges 09.-13.06., Maspalomas 03.-09.05., Tampere
  07.-13.06., Limerick 05.-10.07., Gävle 20.-21.08., Stockholm 02.-08.08., Kopenhagen
  14.-22.08., Bergen 28.05.-05.06. (Parade am letzten Tag), Luxembourg 02.-11.07., Antwerpen
  „zweite Augustwoche“, Groningen 25.-27.06.
- Vorlaeufig: Galway 07.08.2027 (tbc), Steyr 03.07.2027 (Tourismuskalender, Text noch 2026),
  Roze Woensdag Nijmegen 21.07.2027.
- Daten 2026, die nach Wochenbeginn statt Umzug aussehen: Lahti, Tampere, Joensuu,
  Norrköping, Borås, Östersund, Katrineholm, Falun. Ausserdem Brașov (06.09., ein Sonntag,
  kein Beleg), Udine/Arco und Portici/Pompei (vielleicht vertauscht oder doppelt), Lugano
  (Website von 2018), Cork (neuer Veranstalter Cork Community Pride).
- Ohne Treffer ausser PinkUk: Barnsley, Lincoln (Website sperrt mit 403), Esbjerg.

---

## 2026-12-11 — Saale-Orla, Lyon, Lausanne

Benedict entschied drei der offenen Punkte vom 10.12.

- **`de-neustadt-an-der-orla` heisst jetzt CSD Saale-Orla-Kreis**, Instagram csd.sok (von
  Benedict bestaetigt), alte Namen und CSD Bad Lobenstein in `aka`. 2027: 15.05., 13:00,
  `announced` ueber csd-termine.de, das ihn den "dritten CSD im Saale-Orla-Kreis" nennt, in
  Bad Lobenstein ab Busbahnhof. Der Pin bleibt vorerst in Neustadt; wie wandernde Prides
  auf die Karte kommen, ist noch offen.
- **Lyon 2026 ist der 11.07.** Laut LyonMag gab es 2026 zwei Maersche: der Centre LGBTI+
  rief zum 11.07. auf, das Collectif Fiertés en Lutte hielt an seinem 27.06. fest (unser
  bisheriges Datum, von dessen Instagram) und verschob ihn wegen der Hitze auf den 10.10.
  Benedict nannte den 11.07. als den Hauptmarsch und @fierteslyon ("Pride de Lyon") als
  dessen Instagram. Der Marsch des Kollektivs steht jetzt in `data/neben-events.md`.
- **`ch-lausanne` heisst Lausanne Pride**, wie auf lausannepride.ch. 2026 war Lausanne
  Gastgeberin der wandernden Pride Romande; 27.06.2026 jetzt `confirmed` ("toutes ces
  personnes ont pris leur place a la Pride le 27 juin 2026"), nach Angabe des Veranstalters
  23'000 Teilnehmende. 2027 zieht die Pride Romande nach Genf (Geneva Pride, 05.-11.07.).
- **Nachgelesen fuer den Vorschlag zu wandernden Prides:** Roze Zaterdag 2026 war in
  Noordwijk, 2027 Arnhem (19.06.), 2028 Zwolle (rozezaterdagen.nl). Gouda war 2018
  Gastgeberin; unser `nl-gouda` ("Roze Zaterdag Gouda", 20.06.2026) ist deshalb fraglich.
  Luxembourg Pride wechselt laut Stadt Luxemburg ab 2026 jaehrlich zwischen Esch und
  Luxemburg-Stadt; 2026 war die Parade am 11.07. in Luxemburg-Stadt (vdl.lu,
  Suchergebnis; die Seite selbst antwortet Bots mit 403, luxembourgpride.lu war nicht
  erreichbar).

### Wandernde Prides, nach Benedicts Entscheidung

Benedict nahm den Vorschlag an: ein Eintrag je Veranstalter, der Pin steht in der Stadt der
naechsten Ausgabe. Ein wechselnder Titel wie Pride Romande bleibt eine Notiz an
eigenstaendigen Stadt-Eintraegen.

- `de-neustadt-an-der-orla` (CSD Saale-Orla-Kreis) steht jetzt in Bad Lobenstein, dem Ort
  der Ausgabe 2027. Der alte Seiten-Slug ist in `legacyIds`.
- `lu-esch-sur-alzette` ist in `lu-luxembourg` aufgegangen, jetzt "Luxembourg Pride". Die
  alten Ids und Slugs leiten weiter. Der Pin wandert nach Esch, sobald der Veranstalter 2027
  bestaetigt.
- Neu `nl-roze-zaterdag` (Pin Arnhem fuer 2027, 2026 Noordwijk am 27.06. laut
  noordwijk.info) und `ch-geneve` (Geneva Pride, Gastgeberin der Pride Romande 2027).

### Fehlende Orte aus den nationalen Uebersichten

Benedict wollte die fehlenden Orte nachgetragen haben, mit Termin 2026, wo es einen gibt,
und mit Website oder Instagram. Jeder Termin und jedes Profil wurde selbst nachgelesen,
Instagram ueber den Profilnamen der Seite.

- **Italien, 8 neu** aus Onda Pride, alle 2026 `announced`: Imola, Catanzaro, Potenza
  (Basilicata Pride), Agrigento, Legnano, Bacoli (Pride Campi Flegrei), Giugliano, Gravellona
  Toce (VCO Pride). Taranto HumanPride steht in `data/neben-events.md`.
- **Polen, 14 neu** aus queer.pl, Homokomando und Lokalpresse: Bielsko-Biala, Lodz, Slupsk,
  Koszalin, Kolobrzeg, Olsztyn, Szczecin, Kielce, Rzeszow, Torun, Gorzow Wielkopolski, Opole,
  Lublin, Milicz. Krakow, Gdansk, Katowice, Warszawa und Poznan 2026 von `unverified` auf
  `announced` (queer.pl), Instagram neu bei Krakow, Gdansk und Poznan. Wroclaw: Website jetzt Kultura Rownosci statt eines
  Reisefuehrers, 2026 `confirmed`, 2027 am 05.06. `announced` (queer.pl 2027). Den 27.06.2027
  fuer Poznan nennt queer.pl ebenfalls, er ist ein Sonntag und wurde nicht uebernommen.
- **Frankreich, 22 neu** aus der Liste von Amnesty France. Nicht angelegt: Tinqueux, weil
  sich die gemeldete Absage auf gaypride.fr nicht laden liess. info.fr kennzeichnet seine
  Texte als KI-geschrieben und dient deshalb nirgends als Quelle; Faches-Thumesnil und
  Fecamp stuetzen sich auf Amnesty. Albi 2026 `cancelled` (Hitze). Redon: Absage wegen Hitze
  nur aus einem Suchergebnis, deshalb nur als Notiz. Die Pride radicale in Paris (14.06.)
  steht in `data/neben-events.md`.
- **Niederlande, 20 neu**, Termine beim Veranstalter, in der Lokalpresse, im Gemeenteblad oder
  in der Ziggo-Uebersicht: ZaanPride (2027 am 12.06. `confirmed`), Haarlem, Pride at the Beach
  (Zandvoort), Purmerend, Pride The Hague, Dordrecht, Leiden (2027 am 04.09. `confirmed`),
  Gorinchem, Geldrop, Ede, Zutphen, Achterhoek Pride (Doetinchem), Roze Woensdag (Nijmegen),
  Groningen, Roermond, Zwolle, Deventer, Enschede, Leeuwarden, Amersfoort.
  - Achterhoek: genehmigt fuer den 26.06.2026 (Gemeenteblad), wegen Hitze abgesagt, am 09.10.
    nachgeholt; deshalb `rescheduled` mit `movedFrom`.
  - Geldrop: 12.09.2026 abgesagt, verschoben auf den 10.04.2027.
  - Dordrecht 22.08.2026 nur aus der Ziggo-Uebersicht; die Veranstalterseite nennt die
    Sperrzeiten des Walks, aber kein Datum.
  - Gorinchem und Zwolle ohne Termin 2026: Gorinchem zuletzt 20.09.2025 (Gemeenteblad),
    Zwolle hat eine Pride Week 24.-30.08.2026 ohne erkennbaren Marschtag.
  - Pride The Hague: die Website verlinkt @pridedenhaag, das kein Profil liefert; eingetragen
    ist @pridethehague.
  - Nicht angelegt: Sittard (nichts gefunden), das Be Proud Weekend in Breda (Programm ohne
    Marsch).
- **Offen:** `nl-gouda` ("Gouda Pride", 20.06.2026 `unverified`). Eine eigene Pride in Gouda
  liess sich nicht finden; die Regenboog Alliantie Gouda macht im Oktober einen
  Regenboogmaand, und 2018 war Gouda Gastgeberin von Roze Zaterdag. Ob der Eintrag bleibt,
  entscheidet Benedict.

Stand danach: 723 Prides, 132 mit Termin 2027, davon 46 `confirmed`.

## 2026-12-12 — Gouda geloescht

`nl-gouda` ("Gouda Pride", aka "Roze Zaterdag Gouda", 20.06.2026 `unverified`) auf
Benedicts Entscheidung entfernt. Der Eintrag stammte aus dem Grunddatensatz und hatte
keine Quelle, goudapride.nl existiert nicht. Gouda war 2018 Gastgeberin von Roze Zaterdag,
2026 fand Roze Zaterdag am 27.06. in Noordwijk statt. Eine eigene Pride in Gouda liess
sich nicht finden: die Regenboog Alliantie Gouda macht im Oktober einen Regenboogmaand, im
Maerz gab es eine historische Regenboogwandeling fuer hoechstens 20 Personen.

## 2026-12-20 — Vierter Lauf, beim Veranstalter: 40 Termine 2027 bestaetigt

Benedict bat um einen weiteren Lauf nach Bestaetigungen und legte das Vorgehen fest:
Uebersichtsseiten (csd-termine.de, PinkUk, misterb&b, gayout) sind nur Hinweise, das Ziel sind
Primaerquellen, also Website, Instagram oder zur Not Facebook des Veranstalters. Zuerst lief
`data:abgleich` gegen alle Quellen (Berichte in `data/abgleich/2026-12-20-*`, gayprideshop UK
2027 weiter 404). Danach wurden 172 Prides und 5 neue Hinweise beim Veranstalter gesucht. Jeder
unten uebernommene Termin wurde am 20.12. auf der Veranstalterseite noch einmal selbst
nachgelesen; Quelle ist jeweils diese Seite, die alte Quelle steht dahinter.

- **Bestaetigt beim Veranstalter (40).**
  - **Hochgestuft von `announced` (35):** Berlin, Hamburg („geplant“), Koeln (Sonntag 04.07.),
    Duesseldorf, Stuttgart, Leipzig, Bremen (Sammelplatz Altenwall), Essen (ruhrPRIDE),
    Hannover, Karlsruhe, Darmstadt (12:00 Karolinenplatz), Bielefeld („ohne Gewähr“),
    Magdeburg, Halle (Form haengt an Spenden), Bocholt, Cuxhaven (erster CSD), Neubrandenburg,
    Norderstedt, Pinneberg, Peine, Rendsburg, Salzwedel, Wesel, Wernigerode (CSD Harz),
    Wilhelmshaven (Datum nur im Ankuendigungsbild), Plauen (CSD Vogtland, Sonntag 04.07.,
    2026 noch ein Samstag); Graz, Innsbruck (Parade 13:00, Sammeln ab 12:00 am Bahnhof Messe);
    Hasselt (Sonntag 04.07.); Cardiff, Chesterfield, Crawley, Nottingham (Instagram-Feed auf
    der eigenen Seite), Portsmouth, Swansea.
  - **Neu fuer 2027 (5):** Bremerhaven 10.07. (Queerhaven e.V.), Koblenz 21.08. (Festival
    20.-22.08.), Reutlingen 19.06., Toulouse 05.06. (Village und Marche, Place du Capitole),
    Tilburg Montag 19.07. (Roze Maandag, rozemaandag.nl).
- **Angekuendigt (1):** Rostock 17.07. (Nordkurier, 28.07.2026: „25 Jahre CSD Rostock“);
  csd-hro.de nennt noch 2026.
- **Websites:** 17 neu, 35 auf die aktuelle Adresse des Veranstalters umgestellt (umgezogene
  Domains wie csderfurt.de, csdmagdeburg.de, csd-hro.de, stuttgart-pride.de, csdmuenchen.de;
  die CSDs in Sachsen-Anhalt auf csd-sachsenanhalt.de; Potsdam auf csd-potsdam.de statt des
  Bundesverbands; Wiesbaden auf Warmes Wiesbaden statt der Stadt; Bordeaux auf Le Girofard
  statt des Tourismusbueros; Norrkoeping auf East Pride statt des Magazins QX; Cork auf Cork
  Community Pride, der alte Veranstalter ist in Liquidation).
- **Websites entfernt (11)**, Grund jeweils am Pride: Hanau (leitet auf einen Merch-Shop um),
  Angermuende (landesweites Aktionsbuendnis), Warendorf, Klagenfurt und Las Palmas (Seiten
  der Stadt), Clermont-Ferrand (Veranstaltungskalender), Orléans (landesweite Uebersicht),
  Besançon (Presseartikel), Lugano (Seite von 2018), Lille (zuletzt 2020, neuer Veranstalter),
  Ulm (zuletzt 2018, Veranstalter jetzt Pride Ulm.Neu-Ulm e.V.). Wo kein Instagram da ist,
  steht ein `todo: link`.
- **Instagram:** 69 neu, 4 ersetzt, weil die Veranstalterseite ein anderes Profil verlinkt
  (Hannover hannovercsd, Duesseldorf csd.duesseldorf, Hamburg hamburg_pride, Innsbruck
  pride_tirol). Profile, die nur csd-termine.de nennt, sind nicht uebernommen (Braunschweig,
  Eschwege, Witzenhausen; Freiberg buntesfreiberg statt junges_netzwerk_fg).
- **Facebook:** Die Agenten haben viele Seiten gefunden, das Datenmodell hat kein Feld dafuer.
- **Stand danach:** 722 Prides, 138 mit Termin 2027, 86 davon bestaetigt.

**Geprueft, Termin bleibt `announced`:**
- Der Veranstalter nennt nur einen Zeitraum, unser Samstag liegt darin: Frankfurt 15.-18.07.,
  Muenchen PrideWeeks 10.-27.06., Luebeck 20.-21.08. (Countdown auf Samstag 13 Uhr),
  Braunschweig 13.-14.08., Wiesbaden 21.-23.05., Dresden Aktionstage 27.-29.05.
- Muenster 28.08.: „voraussichtlich“, und das Menue der Seite nennt den 29.08.
- Beim Veranstalter noch nichts: Kiel (Kalender 2027 „im Aufbau“, Mottowahl bis 23.12.),
  Salzburg 04.09. (pridefestival.at nur 2026), Riga 17.06. (Donnerstag), Utrecht 05.06.,
  Herne, Schoenebeck, Stendal. Budapest 22.05. (HVG mit Verweis auf die Mitteilung der
  Veranstalter, budapestpride.com antwortet mit 403), Madrid, Wroclaw und Geldrop wie gehabt.

**Von einem Menschen zu entscheiden:**
- **Saarbruecken:** bei uns Sonntag 06.06. (csd-termine.de). LSVD⁺ Saar nennt „5. und 6. Juni
  2027“, sein Termineintrag steht auf Samstag, 05.06.; 2026 war die Parade am Samstag.
- **Augsburg:** „Save the Date – CSD am 12. Juni“ ohne Jahr. Der 12.06.2027 ist ein Samstag,
  die Termine der Seite nennen ein „Planungstreffen Staffel 2027“. Nicht uebernommen.
- **Giessen:** csdmittelhessen.de gehoert zum CSD Mittelhessen, der zwischen Giessen, Wetzlar
  und Marburg wechselt (2026 Wetzlar). Daneben gibt es csd.giessen mit eigenem Linktree
  („Infos zum CSD 2027 folgen“). Welcher ist unser Eintrag?
- **Buehl:** keine Spur eines CSD in Buehl (Baden); die Suche liefert nur CSD Bruehl (NRW,
  pride-bruehl.de). Verwechselt csd-termine.de die Orte?
- **Tilburg:** tilburgpride.nl (Stichting Tilburg Pride) zeigt nichts zu Roze Maandag. Website
  und Instagram bleiben, bis klar ist, wer den Pride Walk ausrichtet.
- **Neue Hinweise, nicht angelegt:** Scunthorpe Pride (Samstag 28.08.2027, Fest auf dem Church
  Square 12-19 Uhr, kein Umzug erwaehnt), Nerike Pride in Oerebro (Festwoche 16.-22.08., keine
  Parade erkennbar), Teignmouth und Great Yarmouth & Waveney (kein Termin 2027), Salfords Pink
  Picnic am 19.06.2027 (nur Ticketseite). Coast is Queer ist ein Literaturfestival in Brighton.

**Am selben Abend entschieden:**
- Saarbruecken: Samstag 05.06.2027, confirmed (lsvdsaar.de/termine/csd-saarlorlux-2027/).
- Augsburg: 12.06.2027 eingetragen, aber announced, bis der Veranstalter das Jahr nennt.
- Giessen und CSD Mittelhessen sind zwei Prides. csdmittelhessen.de und csd_mittelhessen gehen an
  de-wetzlar (bisher csd-lahn.de, die Vereinsseite), de-giessen bekommt csd.giessen und keine
  Website mehr (csdgiessen.de leitet auf csd-deutschland.de um).
- Buehl: Instagram csdbuehl von Hand ergaenzt; den CSD gibt es also.
- Scunthorpe Pride neu (gb-scunthorpe), 28.08.2027 confirmed, Instagram scunnypride von Hand.
  Die Seite „On the day“ (Stand 2026) zeigt doch eine Parade: Sammeln 11 Uhr bei der NatWest,
  dann zum Church Square. Beginn 2027 deshalb offen gelassen.
- Facebook nur, wenn weder Website noch Instagram zu finden sind. Unter den 260 Prides ohne
  beides hat der Lauf nur fuer Eschwege eine Facebook-Seite gefunden.
- de-wetzlar heisst jetzt CSD Mittelhessen, wie beim Veranstalter; „CSD Wetzlar“ steht in aka.
  Neue URL /csd-mittelhessen/, die alte gehoert beim naechsten Deploy in legacy-urls.txt.
- Tilburg: Website rozemaandag.nl, Instagram rozemaandag (Stichting Roze Maandag Tilburg);
  tilburgpride.nl ist raus.
- Teignmouth, Great Yarmouth & Waveney, Salfords Pink Picnic und Nerike vorerst nicht angelegt.
  Sie zaehlen wie Black Prides und Trans Prides zu den anderen Events (E9), die vielleicht
  spaeter eine eigene Ebene bekommen.

Stand danach: 723 Prides, 140 mit Termin 2027, 88 davon bestaetigt.

**Hinweise, nicht einzeln nachgelesen:**
- Nur Festwoche oder -wochenende 2027: Genf 05.-11.07. (Pride Romande; lausannepride.ch
  verweist nur darauf, eine Absage fuer Lausanne steht nirgends), Kopenhagen 14.-22.08.
  (VisitCopenhagen), Limerick 05.-10.07. (Stadt), Malta 03.-12.09., Luxembourg 02.-11.07. (die
  Seite widerspricht sich), Bergen 28.05.-05.06. (Parade am letzten Tag), Worthing 16.-17.07.
  (Fest ohne Umzug), Southampton als UK Pride 28.-29.08. (Attitude).
- Antwerpen 2027 in der zweiten Augustwoche, 02.-08. oder 09.-15.08. (tripbytrip).
- Daten 2026 wohl falsch: Bonn (bonn.de: 01.08. statt 18.07.), Blackpool (Parade Samstag
  06.06., bei uns 07.06.), Lahti (18.05. ist der Wochenbeginn), Norrkoeping (24.05. ist der
  Festivalbeginn), Eastbourne (Quellen nennen 13.06. oder 18.07.).
- Instagram-Profile stehen hinter einer Anmeldung; die Agenten konnten sie nicht lesen.
