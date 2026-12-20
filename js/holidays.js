/* Latvijas svētku, atceres un atzīmējamās dienas
 * Pamats: likums "Par svētku, atceres un atzīmējamām dienām" + Darba likums.
 * kind: holiday  – svētku diena (brīvdiena)
 *       national – valsts svētki (brīvdiena, karoga dizains)
 *       feast    – svētku diena, kas vienmēr ir svētdiena (Lieldienas, Vasarsvētki, Mātes diena)
 *       transfer – pārcelta brīvdiena (4. maijs / 18. novembris iekrīt brīvdienā)
 *       memorial – atceres / atzīmējamā diena (nav brīvdiena)
 */
(function (global) {
  'use strict';

  // Lieldienas (Gregora kalendārs, anonīmais algoritms)
  function easterSunday(y) {
    const a = y % 19, b = Math.floor(y / 100), c = y % 100;
    const d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25);
    const g = Math.floor((b - f + 1) / 3);
    const h = (19 * a + b - d - g + 15) % 30;
    const i = Math.floor(c / 4), k = c % 4;
    const l = (32 + 2 * e + 2 * i - h - k) % 7;
    const m = Math.floor((a + 11 * h + 22 * l) / 451);
    const month = Math.floor((h + l - 7 * m + 114) / 31) - 1; // 0-based
    const day = ((h + l - 7 * m + 114) % 31) + 1;
    return new Date(y, month, day);
  }

  function addDays(date, n) {
    const d = new Date(date);
    d.setDate(d.getDate() + n);
    return d;
  }

  function nthWeekday(y, m, weekday, n) {
    const first = new Date(y, m, 1);
    const shift = (weekday - first.getDay() + 7) % 7;
    return new Date(y, m, 1 + shift + 7 * (n - 1));
  }

  const FIXED = [
    { m: 0, d: 1, key: 'newyear', kind: 'holiday', icon: '🎆',
      names: { lv: 'Jaungada diena', ru: 'Новый год', en: "New Year's Day" } },
    { m: 4, d: 1, key: 'may1', kind: 'holiday', icon: '🌷',
      names: { lv: 'Darba svētki; Satversmes sapulces sasaukšanas diena', ru: 'Праздник труда; день созыва Учредительного собрания', en: 'Labour Day; Constituent Assembly Day' } },
    { m: 4, d: 4, key: 'may4', kind: 'national', icon: '', transfer: true,
      names: { lv: 'Latvijas Republikas Neatkarības atjaunošanas diena', ru: 'День восстановления независимости Латвии', en: 'Restoration of Independence Day' } },
    { m: 5, d: 23, key: 'ligo', kind: 'holiday', icon: '🌿',
      names: { lv: 'Līgo diena', ru: 'Лиго', en: 'Midsummer Eve (Līgo)' } },
    { m: 5, d: 24, key: 'jani', kind: 'holiday', icon: '🌿',
      names: { lv: 'Jāņu diena', ru: 'Яновы', en: 'Midsummer Day (Jāņi)' } },
    { m: 10, d: 18, key: 'nov18', kind: 'national', icon: '', transfer: true,
      names: { lv: 'Latvijas Republikas Proklamēšanas diena', ru: 'День провозглашения Латвийской Республики', en: 'Proclamation Day of Latvia' } },
    { m: 11, d: 24, key: 'xmaseve', kind: 'holiday', icon: '🎄',
      names: { lv: 'Ziemassvētku vakars', ru: 'Сочельник', en: 'Christmas Eve' } },
    { m: 11, d: 25, key: 'xmas1', kind: 'holiday', icon: '🎄',
      names: { lv: 'Pirmie Ziemassvētki', ru: 'Рождество', en: 'Christmas Day' } },
    { m: 11, d: 26, key: 'xmas2', kind: 'holiday', icon: '🎄',
      names: { lv: 'Otrie Ziemassvētki', ru: 'Второй день Рождества', en: 'Second Day of Christmas' } },
    { m: 11, d: 31, key: 'nye', kind: 'holiday', icon: '🥂',
      names: { lv: 'Vecgada diena', ru: 'Канун Нового года', en: "New Year's Eve" } },
  ];

  const MEMORIAL = [
    { m: 0, d: 20, key: 'barricades', names: { lv: 'Barikāžu aizstāvju atceres diena', ru: 'День памяти защитников баррикад', en: 'Barricade Defenders Day' } },
    { m: 0, d: 26, key: 'dejure', names: { lv: 'Latvijas starptautiskās (de iure) atzīšanas diena', ru: 'День признания Латвии де-юре', en: 'De jure Recognition Day' } },
    { m: 2, d: 25, key: 'deport49', names: { lv: 'Komunistiskā genocīda upuru piemiņas diena', ru: 'День памяти жертв коммунистического геноцида', en: 'Victims of Communist Genocide Day' } },
    { m: 4, d: 8, key: 'ww2', names: { lv: 'Nacisma sagrāves un Otrā pasaules kara upuru piemiņas diena', ru: 'День разгрома нацизма и памяти жертв Второй мировой', en: 'Defeat of Nazism & WWII Victims Day' } },
    { m: 4, d: 9, key: 'europe', names: { lv: 'Eiropas diena', ru: 'День Европы', en: 'Europe Day' } },
    { m: 5, d: 14, key: 'deport41', names: { lv: 'Komunistiskā genocīda upuru piemiņas diena', ru: 'День памяти жертв коммунистического геноцида', en: 'Victims of Communist Genocide Day' } },
    { m: 5, d: 17, key: 'occupation', names: { lv: 'Latvijas Republikas okupācijas diena', ru: 'День оккупации Латвийской Республики', en: 'Occupation Day' } },
    { m: 5, d: 22, key: 'heroes', names: { lv: 'Varoņu piemiņas diena', ru: 'День памяти героев', en: 'Heroes Remembrance Day' } },
    { m: 6, d: 4, key: 'holocaust', names: { lv: 'Ebreju tautas genocīda upuru piemiņas diena', ru: 'День памяти жертв геноцида еврейского народа', en: 'Jewish Genocide Victims Day' } },
    { m: 7, d: 11, key: 'freedomfighters', names: { lv: 'Latvijas brīvības cīnītāju piemiņas diena', ru: 'День памяти борцов за свободу Латвии', en: 'Freedom Fighters Remembrance Day' } },
    { m: 7, d: 21, key: 'aug21', names: { lv: 'Konstitucionālā likuma pieņemšanas diena', ru: 'День принятия Конституционного закона', en: 'Constitutional Law Day' } },
    { m: 7, d: 23, key: 'balticway', names: { lv: 'Baltijas ceļa diena', ru: 'День Балтийского пути', en: 'Baltic Way Day' } },
    { m: 8, d: 22, key: 'baltunity', names: { lv: 'Baltu vienības diena', ru: 'День единства балтов', en: 'Baltic Unity Day' } },
    { m: 10, d: 11, key: 'lacplesis', names: { lv: 'Lāčplēša diena', ru: 'День Лачплесиса', en: "Lāčplēsis Day" } },
  ];

  /**
   * Atgriež visas gada svētku/atceres dienas.
   * @returns {Array<{y,m,d,key,kind,icon,names,dayOff}>}
   */
  function getLatvianDays(y) {
    const list = [];
    const push = (date, obj) => list.push(Object.assign({ y: date.getFullYear(), m: date.getMonth(), d: date.getDate() }, obj));

    FIXED.forEach(h => {
      const date = new Date(y, h.m, h.d);
      push(date, { key: h.key, kind: h.kind, icon: h.icon, names: h.names, dayOff: true });
      // Darba likums: ja 4. maijs vai 18. novembris iekrīt sestdienā vai svētdienā – nākamā darba diena ir brīvdiena
      if (h.transfer) {
        const wd = date.getDay();
        if (wd === 6 || wd === 0) {
          const mon = addDays(date, wd === 6 ? 2 : 1);
          push(mon, {
            key: h.key + '_tr', kind: 'transfer', icon: '',
            names: { lv: 'Pārceltā brīvdiena', ru: 'Перенесённый выходной', en: 'Day off (moved)' },
            dayOff: true,
          });
        }
      }
    });

    const easter = easterSunday(y);
    push(addDays(easter, -2), { key: 'goodfri', kind: 'holiday', icon: '✝', dayOff: true,
      names: { lv: 'Lielā Piektdiena', ru: 'Страстная пятница', en: 'Good Friday' } });
    push(easter, { key: 'easter1', kind: 'feast', icon: '🥚', dayOff: true,
      names: { lv: 'Pirmās Lieldienas', ru: 'Пасха', en: 'Easter Sunday' } });
    push(addDays(easter, 1), { key: 'easter2', kind: 'holiday', icon: '🥚', dayOff: true,
      names: { lv: 'Otrās Lieldienas', ru: 'Второй день Пасхи', en: 'Easter Monday' } });
    push(addDays(easter, 49), { key: 'pentecost', kind: 'feast', icon: '🕊', dayOff: true,
      names: { lv: 'Vasarsvētki', ru: 'Троица', en: 'Pentecost' } });
    push(nthWeekday(y, 4, 0, 2), { key: 'mothers', kind: 'feast', icon: '💐', dayOff: true,
      names: { lv: 'Mātes diena', ru: 'День матери', en: "Mother's Day" } });

    MEMORIAL.forEach(h => push(new Date(y, h.m, h.d), {
      key: h.key, kind: 'memorial', icon: '', names: h.names, dayOff: false,
    }));

    list.sort((a, b) => a.m - b.m || a.d - b.d);
    return list;
  }

  global.LVHolidays = { getLatvianDays, easterSunday };
})(window);
