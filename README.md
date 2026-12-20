# Kalendāru konstruktors 🇱🇻

Pārlūkā strādājošs sienas kalendāra konstruktors ar foto, saviem svētku datumiem un Latvijas oficiālajām svētku dienām. Bez servera un bez reģistrācijas — viss glabājas pārlūkā (IndexedDB) vai JSON failā.

Конструктор настенного календаря прямо в браузере: фото, свои праздничные даты с подписями и декором, официальные праздники Латвии со своим дизайном. Печать или сохранение в PDF.

**Demo:** https://keziksdmitrijs-byte.github.io/kalendars/

## Iespējas / Возможности

- **7 šabloni / шаблонов:** Classic, Latvija (Lielvārdes jostas motīvs), Ziema, Botānika, Minimal, Bērnu, Nakts
- **Foto:** 8 izkārtojumi (1–5 foto vai bez foto), vilkt-un-nomest, kadra nobīde, automātiska saspiešana
- **Savi datumi:** datums + paraksts + dekors (plankums, aplis, gredzens, sirds, zvaigzne, zieds) + uzlīme 🎂🎈🎁 + krāsa; vienreizēji vai katru gadu. Klikšķis uz dienas lapā atver formu
- **Latvijas svētki:**
  - visas svētku dienas pēc likuma "Par svētku, atceres un atzīmējamām dienām", ieskaitot Lieldienas, Vasarsvētkus un Mātes dienu (aprēķina automātiski jebkuram gadam)
  - pārceltā brīvdiena, ja 4. maijs vai 18. novembris iekrīt sestdienā/svētdienā
  - atceres un atzīmējamās dienas (pēc izvēles)
  - dizains: tikai krāsa / ikona / aplis / karoga lente, Latvijas karogs valsts svētkos, katru dienu var paslēpt
- **Valodas:** kalendārs LV / RU / EN, saskarne LV / RU
- Nedēļa no pirmdienas vai svētdienas, jebkurš sākuma mēnesis (piem., sept.–aug.)
- **Drukāt / PDF** formātā A3 vai A4, pārskats ar visām 13 lapām
- Projekta saglabāšana un atvēršana JSON failā

## Palaišana

Statiska lapa — vienkārši atver `index.html` vai publicē ar GitHub Pages
(Settings → Pages → Deploy from branch → `main` / root).

```
kalendars/
├── index.html
├── css/
│   ├── app.css          # redaktora saskarne
│   └── templates.css    # kalendāra lapas un šabloni
└── js/
    ├── holidays.js      # Latvijas svētku dienas, Lieldienu aprēķins
    ├── i18n.js          # mēneši, nedēļas dienas, UI teksti
    └── app.js           # redaktors, renderēšana, krātuve, druka
```

## Jauns šablons

Pievieno ierakstu `TEMPLATES` masīvā (`js/app.js`) un CSS klasi `.tpl-<id>` failā `css/templates.css`, pārdefinējot mainīgos `--bg`, `--ink`, `--muted`, `--line`, `--cell-line`, `--title-font`, `--title-ink`.

## Licence

MIT
