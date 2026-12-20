(function (global) {
  'use strict';

  const CAL = {
    months: {
      lv: ['Janvāris', 'Februāris', 'Marts', 'Aprīlis', 'Maijs', 'Jūnijs', 'Jūlijs', 'Augusts', 'Septembris', 'Oktobris', 'Novembris', 'Decembris'],
      ru: ['Январь', 'Февраль', 'Март', 'Апрель', 'Май', 'Июнь', 'Июль', 'Август', 'Сентябрь', 'Октябрь', 'Ноябрь', 'Декабрь'],
      en: ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
    },
    // svētdiena = 0
    weekdays: {
      lv: ['Svētdiena', 'Pirmdiena', 'Otrdiena', 'Trešdiena', 'Ceturtdiena', 'Piektdiena', 'Sestdiena'],
      ru: ['Воскресенье', 'Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота'],
      en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    },
    weekdaysShort: {
      lv: ['Sv', 'P', 'O', 'T', 'C', 'Pk', 'S'],
      ru: ['Вс', 'Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб'],
      en: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'],
    },
  };

  const UI = {
    lv: {
      designer: 'konstruktors', previewAll: 'Visas lapas', saveFile: 'Saglabāt failu', openFile: 'Atvērt failu', print: 'Drukāt / PDF',
      tabSettings: 'Iestatījumi', tabTemplates: 'Šabloni', tabPhotos: 'Foto', tabDates: 'Datumi', tabHolidays: 'Svētki',
      title: 'Virsraksts uz vāka', year: 'Gads', startMonth: 'Sākuma mēnesis', calLang: 'Kalendāra valoda', weekStart: 'Nedēļa sākas',
      monday: 'pirmdienā', sunday: 'svētdienā', format: 'Formāts', accent: 'Svētku krāsa',
      weekendRed: 'Brīvdienas (S, Sv) svētku krāsā', adjacent: 'Rādīt blakus mēnešu dienas', footer: 'Lapas apakšā – mēneša datumu saraksts',
      pageText: 'Lapas teksts', pageTextHint: 'Teksts aktīvajai lapai (piem., citāts vai moto).',
      photosHint: 'Foto tiek pievienoti aktīvajai lapai. Klikšķis uz foto lapā – nomainīt.', layout: 'Izkārtojums', addPhotos: 'Pievienot foto',
      layoutAll: 'Izkārtojumu piemērot visiem mēnešiem',
      myDates: 'Savi svētku datumi', datesHint: 'Dzimšanas dienas, vārda dienas, jubilejas… Klikšķis uz dienas lapā arī atver šo formu.',
      date: 'Datums', color: 'Krāsa', caption: 'Paraksts', decor: 'Dekors', sticker: 'Uzlīme', yearly: 'Atkārtot katru gadu',
      saveDate: 'Saglabāt datumu', clear: 'Notīrīt',
      lvHolidays: 'Latvijas svētku dienas', showHolidays: 'Rādīt oficiālās svētku dienas', showMemorial: 'Rādīt atceres un atzīmējamās dienas',
      showNames: 'Rakstīt svētku nosaukumu dienas šūnā', holidayStyle: 'Svētku dizains', memorialColor: 'Atceres dienu krāsa',
      flagNational: 'Karogs valsts svētkos', holidaysHint: 'Noņem ķeksīti, lai paslēptu konkrētu dienu.',
      cover: 'Vāks', noEvents: 'Vēl nav pievienotu datumu.', edit: 'Labot', del: 'Dzēst', remove: 'Noņemt',
      saved: 'Saglabāts', loaded: 'Projekts ielādēts', storageFull: 'Pārlūka atmiņa pilna – saglabā projektu failā!',
      hs_color: 'Tikai krāsa', hs_icon: 'Ikona', hs_badge: 'Aplis', hs_ribbon: 'Lente',
      dayOff: 'brīvdiena', memorial: 'atceres diena', confirmDel: 'Dzēst šo datumu?',
      none: 'Bez foto', resetAll: 'Atiestatīt projektu',
      photosHint: 'Foto tiek pievienoti aktīvajai lapai.',
      layoutAll: 'Izkārtojumu un foto augstumu – visiem mēnešiem',
      fill: 'Aizpildīt', fit: 'Ietilpināt', center: 'Centrēt', replace: 'Nomainīt', removePhoto: 'Noņemt foto',
      editPhoto: 'Rediģēt foto', peTip: 'Velc foto, lai pārvietotu · ritenītis – mērogs', peCrop: 'Apgriešana', peZoom: 'Mērogs',
      peRotate: 'Pagrieziens', peFlip: 'Spogulis', peColors: 'Krāsas', peBright: 'Spilgtums', peContrast: 'Kontrasts', peSat: 'Piesātinājums',
      peBW: 'Melnbalts', peVivid: 'Spilgtas krāsas', peResetFx: 'Bez efektiem', peResetAll: 'Atcelt visas izmaiņas', cancel: 'Atcelt', done: 'Gatavs',
      addFrame: '+ Rāmis', delFrame: 'Dzēst rāmi', rotL: 'Pagriezt pa kreisi', rotR: 'Pagriezt pa labi',
    },
    ru: {
      designer: 'конструктор', previewAll: 'Все страницы', saveFile: 'Сохранить файл', openFile: 'Открыть файл', print: 'Печать / PDF',
      tabSettings: 'Настройки', tabTemplates: 'Шаблоны', tabPhotos: 'Фото', tabDates: 'Даты', tabHolidays: 'Праздники',
      title: 'Заголовок обложки', year: 'Год', startMonth: 'Первый месяц', calLang: 'Язык календаря', weekStart: 'Неделя начинается',
      monday: 'с понедельника', sunday: 'с воскресенья', format: 'Формат', accent: 'Цвет праздников',
      weekendRed: 'Выходные (Сб, Вс) цветом праздников', adjacent: 'Показывать дни соседних месяцев', footer: 'Внизу страницы — список дат месяца',
      pageText: 'Текст страницы', pageTextHint: 'Текст для активной страницы (цитата, девиз…).',
      photosHint: 'Фото добавляются на активную страницу. Клик по фото на странице — заменить.', layout: 'Макет', addPhotos: 'Добавить фото',
      layoutAll: 'Применить макет ко всем месяцам',
      myDates: 'Свои праздничные даты', datesHint: 'Дни рождения, именины, годовщины… Клик по дню на странице тоже открывает эту форму.',
      date: 'Дата', color: 'Цвет', caption: 'Подпись', decor: 'Декор', sticker: 'Наклейка', yearly: 'Повторять каждый год',
      saveDate: 'Сохранить дату', clear: 'Очистить',
      lvHolidays: 'Праздники Латвии', showHolidays: 'Показывать официальные праздники', showMemorial: 'Показывать памятные и отмечаемые дни',
      showNames: 'Писать название праздника в ячейке', holidayStyle: 'Дизайн праздников', memorialColor: 'Цвет памятных дней',
      flagNational: 'Флаг в государственные праздники', holidaysHint: 'Сними галочку, чтобы скрыть конкретный день.',
      cover: 'Обложка', noEvents: 'Пока нет добавленных дат.', edit: 'Изменить', del: 'Удалить', remove: 'Убрать',
      saved: 'Сохранено', loaded: 'Проект загружен', storageFull: 'Память браузера заполнена — сохрани проект в файл!',
      hs_color: 'Только цвет', hs_icon: 'Иконка', hs_badge: 'Кружок', hs_ribbon: 'Лента',
      dayOff: 'выходной', memorial: 'памятный день', confirmDel: 'Удалить эту дату?',
      none: 'Без фото', resetAll: 'Сбросить проект',
      photosHint: 'Фото добавляются на активную страницу.',
      photosHow: '<li><b>Клик</b> по фото — выбрать</li><li><b>Тянуть фото</b> — двигать снимок в рамке</li><li><b>Колесо</b> или 🔍 — размер снимка</li><li><b>Углы и края</b> — размер рамки (обрезка)</li><li><b>✥</b> — передвинуть рамку</li><li><b>↻ / ⟲ ⟳</b> — повернуть</li><li><b>⇕</b> между фото и календарём — размер областей</li>',
      layoutAll: 'Макет и высоту фото — для всех месяцев',
      fill: 'Заполнить', fit: 'Вписать', center: 'По центру', replace: 'Заменить', removePhoto: 'Убрать фото',
      editPhoto: 'Редактировать фото', peTip: 'Тяни фото, чтобы сдвинуть · колесо — масштаб', peCrop: 'Кадрирование', peZoom: 'Масштаб',
      peRotate: 'Поворот', peFlip: 'Отразить', peColors: 'Цвет', peBright: 'Яркость', peContrast: 'Контрастность', peSat: 'Насыщенность',
      peBW: 'Ч/Б', peVivid: 'Сочные цвета', peResetFx: 'Без эффектов', peResetAll: 'Отменить все изменения', cancel: 'Отмена', done: 'Готово',
      photosHow: '<li><b>Клик</b> по фото — выбрать</li><li><b>Двойной клик</b> или <b>✎</b> — окно редактора (кадрирование, масштаб, поворот, яркость, контрастность, насыщенность)</li><li><b>Тянуть выбранное фото</b> — передвинуть рамку</li><li><b>Углы и края</b> — размер рамки</li><li><b>⇕</b> между фото и календарём — размер областей</li>',
      addFrame: '+ Рамка', delFrame: 'Удалить рамку', rotL: 'Повернуть влево', rotR: 'Повернуть вправо',
    },
  };

  global.I18N = { CAL, UI };
})(window);
