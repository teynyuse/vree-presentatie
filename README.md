# Vree — tussentijdse pitch

Webpresentatie voor het afstudeeronderzoek naar hoe jongvolwassenen sociale afspraken met vrienden organiseren.

## Structuur

- `docs/index.html` — presentatie
- `docs/spraak/` — bewerkbare spreekpagina en afstandsbediening
- `docs/css/` — stijlen voor presentatie en spreekpagina
- `docs/js/` — navigatie, synchronisatie en spreektekst
- `docs/assets/fonts/` — lokale lettertypes
- `docs/assets/images/` — sfeerbeelden
- `content/` — export van de volledige spreektekst

## Lokaal openen

```bash
python3 -m http.server 4173 --directory docs
```

Open daarna:

- Presentatie: `http://localhost:4173/`
- Spreekpagina: `http://localhost:4173/spraak/`

Open beide pagina’s in dezelfde browser. De spreekpagina bedient de actieve slide via `BroadcastChannel` en `localStorage`. Bewerkingen aan de spreektekst worden lokaal in die browser opgeslagen.

## Hosting

De site wordt automatisch vanuit `docs/` op GitHub Pages gepubliceerd bij elke push naar `main`. Dezelfde repository kan ook rechtstreeks op Vercel worden geïmporteerd; `vercel.json` wijst daar eveneens naar `docs/`.

## Inhoud

De presentatie bevat twintig secties: aanleiding, onderzoeksvraag, deskresearch, deelnemers, aanpak, bevindingen, probleem, productdefinitie, doelgroep, werking, voorbeeld, meerwaarde en volgende test.

De Friends-beelden zijn sfeerbeelden en stellen de geïnterviewde deelnemers niet voor.

De productwerking is een voorstel en geen bewezen effect. Vervoersproblemen bewijzen bijvoorbeeld niet dat kleinere gemeenten algemeen moeilijker zijn om in af te spreken.

## Onderzoeksbronnen

- [GOV.UK — Sharing user research findings](https://www.gov.uk/service-manual/user-research/sharing-user-research-findings)
- [Nielsen Norman Group — Turning Complex Data into Compelling Stories](https://www.nngroup.com/articles/complex-data-compelling-stories/)
- [WHO — Social connection linked to improved health and reduced risk of early death](https://www.who.int/news/item/30-06-2025-social-connection-linked-to-improved-heath-and-reduced-risk-of-early-death)
- [Langheit & Poulin (2024)](https://doi.org/10.1177/21676968241248877)
