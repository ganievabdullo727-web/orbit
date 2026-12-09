(() => {
  "use strict";

  const locales = {
    ru: { name: "Русский", short: "RU", number: "ru-RU" },
    tg: { name: "Тоҷикӣ", short: "TG", number: "tg-TJ" },
    en: { name: "English", short: "EN", number: "en-US" }
  };
  const dictionary = new Map(`
ORBIT — Атлас планет|ORBIT — Атласи сайёраҳо|ORBIT — Planet Atlas
ORBIT — главная|ORBIT — саҳифаи асосӣ|ORBIT — home
Страницы атласа|Саҳифаҳои атлас|Atlas pages
Атлас|Атлас|Atlas
Экспедиции|Сафарҳои кайҳонӣ|Expeditions
Орбиты|Мадорҳо|Orbits
Сравнение|Муқоиса|Compare
Обсерватория|Расадхона|Observatory
ОБСЕРВАТОРИЯ|РАСАДХОНА|OBSERVATORY
СОЛНЕЧНАЯ СИСТЕМА|МАНЗУМАИ ОФТОБӢ|SOLAR SYSTEM
Солнечная система|Манзумаи Офтобӣ|Solar System
Солнце|Офтоб|Sun
Меркурий|Уторид|Mercury
Венера|Зуҳра|Venus
Земля|Замин|Earth
Луна|Моҳ|Moon
Марс|Миррих|Mars
Юпитер|Муштарӣ|Jupiter
Сатурн|Зуҳал|Saturn
Уран|Уран|Uranus
Нептун|Нептун|Neptune
Плутон|Плутон|Pluto
Звезда|Ситора|Star
Каменистая планета|Сайёраи сангин|Rocky planet
Спутник Земли|Радифи Замин|Earth’s moon
Газовый гигант|Сайёраи азими газӣ|Gas giant
Ледяной гигант|Сайёраи азими яхӣ|Ice giant
Карликовая планета|Сайёраи кӯчак|Dwarf planet
Свет этой звезды освещает планеты, а её гравитация удерживает Солнечную систему.|Нури ин ситора сайёраҳоро равшан мекунад ва ҷозибааш Манзумаи Офтобиро якҷо нигоҳ медорад.|This star lights the planets, and its gravity holds the Solar System together.
Ближайшая к Солнцу планета. На её каменистой поверхности заметны многочисленные ударные кратеры.|Наздиктарин сайёра ба Офтоб. Сатҳи сангини онро кратерҳои зиёди бархӯрд пӯшондаанд.|The closest planet to the Sun. Its rocky surface is covered with impact craters.
Плотная облачная оболочка скрывает поверхность Венеры: здесь виден именно её облачный слой.|Абрҳои ғафс сатҳи Зуҳраро мепӯшонанд. Дар ин модел қабати абрҳоро мебинӣ.|Thick clouds hide Venus’s surface. This model shows its cloud layer.
Облака движутся поверх океанов и континентов, а на ночной стороне проступают огни городов.|Абрҳо аз болои уқёнусҳо ва қитъаҳо мегузаранд. Дар тарафи шаб чароғҳои шаҳрҳо намоён мешаванд.|Clouds drift over oceans and continents. City lights appear on the night side.
Спутник Земли. Тёмные лунные моря — обширные равнины из застывшей лавы.|Радифи Замин. Баҳрҳои торики Моҳ даштҳои васеъ аз лаваи сахтшудаанд.|Earth’s moon. Its dark seas are vast plains of solidified lava.
Красноватые равнины, вулканы и ударные бассейны заметны даже с орбиты.|Даштҳои сурхтоб, вулқонҳо ва ҳавзаҳои бархӯрд ҳатто аз мадор намоёнанд.|Reddish plains, volcanoes and impact basins are visible even from orbit.
В облачных поясах Юпитера движутся вихри. Самый известный из них — Большое красное пятно.|Дар тасмаҳои абрии Муштарӣ гирдбодҳо ҳаракат мекунанд. Машҳуртарини онҳо Доғи бузурги сурх аст.|Storms swirl through Jupiter’s cloud bands. The Great Red Spot is the best known.
Кольца из частиц льда образуют яркие полосы и отбрасывают тень на облака Сатурна.|Ҳалқаҳои аз зарраҳои ях иборатбуда тасмаҳои дурахшон месозанд ва ба абрҳои Зуҳал соя меандозанд.|Icy ring particles form bright bands that cast shadows on Saturn’s clouds.
На освещённой стороне Сатурна кольца отбрасывают на облака целые полосы тени.|Дар тарафи равшани Зуҳал ҳалқаҳо ба абрҳо сояҳои тасмашакл меандозанд.|On Saturn’s day side, the rings cast bands of shadow across the clouds.
Уран вращается почти лёжа на боку. Его голубовато-зелёный оттенок связан с метаном в атмосфере.|Уран қариб ба паҳлу давр мезанад. Метани атмосфера ба он ранги кабуду сабз медиҳад.|Uranus spins almost on its side. Methane in its atmosphere gives it a blue-green tint.
Самая дальняя планета от Солнца. В её атмосфере дуют очень сильные ветры.|Дуртарин сайёра аз Офтоб. Дар атмосферааш бодҳои бисёр сахт мевазанд.|The farthest planet from the Sun. Powerful winds sweep through its atmosphere.
Ледяной мир за орбитой Нептуна. Светлую область в форме сердца сняла станция New Horizons.|Ҷаҳони яхбаста берун аз мадори Нептун. Дастгоҳи New Horizons минтақаи равшани дилшаклро акс гирифт.|An icy world beyond Neptune’s orbit. New Horizons captured its bright, heart-shaped region.
Иллюстрация: карта поверхности недоступна|Тасвири шартӣ: харитаи сатҳ дастрас нест|Illustration: surface map unavailable
ДИАМЕТР|ҚУТР|DIAMETER
ДО СОЛНЦА|ТО ОФТОБ|FROM THE SUN
Листай атлас|Атласро варақ зан|Explore the atlas
3D / СЦЕНА|3D / САҲНА|3D / SCENE
3D-модель планеты|Модели 3D-и сайёра|3D planet model
Загружаю 3D-модели…|Боркунии моделҳои 3D…|Loading 3D models…
Объект|Ҷирм|Body
Объект в 3D|Ҷирм дар 3D|3D body
Поворот — перетяни. Зум — Alt + колесо, щипок или +/−.|Барои гардондан каш. Барои тағйири андоза Alt + чархак, ду ангушт ё +/−-ро истифода бар.|Drag to rotate. Zoom with Alt + scroll, pinch or +/−.
Камера|Камера|Camera
Отдалить|Дур кардан|Zoom out
Приблизить|Наздик кардан|Zoom in
Автовращение|Гардиши худкор|Auto-rotate
Сбросить ракурс|Баргардондани кунҷи дид|Reset view
Сбросить|Баргардондан|Reset
Выбор планеты. Можно нажать или перетащить выделение.|Интихоби сайёра. Тугмаро пахш кун ё нишонаи интихобро каш.|Choose a planet. Click or drag the highlight.
КАТАЛОГ|ФЕҲРИСТ|CATALOG
Восемь планет, Солнце, Луна и Плутон. Открой любой объект в 3D.|Ҳашт сайёра, Офтоб, Моҳ ва Плутон. Ҳар кадомро дар 3D кушо.|Eight planets, the Sun, the Moon and Pluto. Open any body in 3D.
МАРШРУТЫ|МАСИРҲО|FLIGHT PATHS
Подлети ближе|Наздиктар парвоз кун|Take a closer look
Экспедиции переводят камеру на нужный ракурс. После пролёта можно снова управлять ей самому.|Сафарҳо камераро ба кунҷи муносиб мебаранд. Баъди парвоз боз худат онро идора карда метавонӣ.|Expeditions guide the camera to a new angle. Take control again after the flyby.
Все экспедиции|Ҳамаи сафарҳо|All expeditions
МАСШТАБ|МИҚЁС|SCALE
Насколько больше Юпитер?|Муштарӣ чӣ қадар бузургтар аст?|How much bigger is Jupiter?
Сравнить планеты|Муқоисаи сайёраҳо|Compare planets
СВЕТ В КАДРЕ|РӮШНОӢ ДАР КАДР|LIGHT IN THE FRAME
Поверни Солнце.|Офтобро гардон.|Move the Sun.
Увидь другой мир.|Ҷаҳонро аз нигоҳи дигар бин.|See a different world.
Проведи источник света от дня к ночи. На Земле проступят огни городов, а на Сатурне изменится тень от колец.|Манбаи нурро аз тарафи рӯз ба тарафи шаб гузарон. Дар Замин чароғҳои шаҳрҳо пайдо мешаванд ва дар Зуҳал сояи ҳалқаҳо тағйир меёбад.|Move the light from day to night. City lights appear on Earth, and the ring shadows shift on Saturn.
ПРЕДПРОСМОТР СВЕТА|ПЕШНАМОИШИ РӮШНОӢ|LIGHT PREVIEW
Схематичный предпросмотр освещения|Пешнамоиши шартии рӯшноӣ|Lighting preview
РЕЖИМ НАБЛЮДЕНИЯ|РЕҶАИ МУШОҲИДА|OBSERVATION MODE
Угол меняет положение источника в 3D-сцене, не двигая планету.|Кунҷ ҷойи манбаи нурро дар саҳнаи 3D иваз мекунад, на ҷойи сайёраро.|The angle moves the light source in 3D without moving the planet.
Угол светила|Кунҷи рӯшноӣ|Light angle
Применить в 3D|Татбиқ дар 3D|Apply in 3D
Вернуть начальный угол|Баргардондани кунҷи аввал|Restore default angle
ПОЛЁТНЫЙ ЖУРНАЛ|ДАФТАРИ ПАРВОЗ|FLIGHT LOG
Четыре ракурса для первого полёта. Выбери маршрут, чтобы вернуться к модели и начать сближение.|Чор кунҷи дид барои парвози аввал. Масирро интихоб кун, то ба модел баргардӣ ва ба он наздик шавӣ.|Four views for your first flight. Pick a route to return to the model and start your approach.
Вернуться в обсерваторию|Бозгашт ба расадхона|Back to the observatory
ДАННЫЕ НАБЛЮДЕНИЙ|МАЪЛУМОТИ МУШОҲИДА|OBSERVATION DATA
Поставь рядом два небесных тела и поверни каждое отдельно. Модели показаны в одинаковом масштабе просмотра; реальные размеры и расстояния — ниже.|Ду ҷирми осмониро паҳлуи ҳам гузор ва ҳар кадомро ҷудогона гардон. Моделҳо дар як миқёсанд; андозаҳо ва масофаҳои воқеӣ дар поёнанд.|Place two celestial bodies side by side and rotate them independently. Both models share one scale. See the real sizes and distances below.
Первая планета|Ҷирми якум|First body
Вторая планета|Ҷирми дуюм|Second body
Обзор двух 3D-моделей|Намоиши ду модели 3D|Two 3D models
Левая 3D-модель|Модели 3D-и чап|Left 3D model
Правая 3D-модель|Модели 3D-и рост|Right 3D model
ОРБИТАЛЬНАЯ КАРТА|ХАРИТАИ МАДОРҲО|ORBIT MAP
Запусти время или перемести ползунок. Планеты проходят схему с относительными скоростями, рассчитанными по длительности их года.|Вақтро ба кор андоз ё лағжонакро ҳаракат деҳ. Суръати нисбии ҳар сайёра аз дарозии соли он ҳисоб шудааст.|Play time or drag the slider. Each planet’s relative speed is based on the length of its year.
ВЫБРАНО|ИНТИХОБ ШУД|SELECTED
Длина года|Давомнокии сол|Length of year
От Солнца|Аз Офтоб|From the Sun
Планеты на схеме|Сайёраҳо дар харита|Planets on the map
Открыть в 3D|Кушодан дар 3D|Open in 3D
Запустить время|Ба кор андохтани вақт|Play time
Остановить время|Боздоштани вақт|Pause time
Дни симуляции|Рӯзҳои симулятсия|Simulation days
Главный пояс астероидов|Камарбанди асосии астероидҳо|Main asteroid belt
Пояс Койпера|Камарбанди Койпер|Kuiper belt
Орбита Луны вокруг Земли|Мадори Моҳ дар атрофи Замин|Moon’s orbit around Earth
Схема не в масштабе: размер планет, расстояния и стартовые положения условные.|Харита ба миқёси воқеӣ нест: андозаҳо, масофаҳо ва ҷойҳои ибтидоӣ шартӣ ҳастанд.|Not to scale: sizes, distances and starting positions are schematic.
Периоды обращения — NASA|Давраҳои гардиш — NASA|Orbital periods — NASA
ИНТЕРАКТИВНЫЙ АТЛАС|АТЛАСИ ИНТЕРАКТИВӢ|INTERACTIVE ATLAS
Данные NASA|Маълумоти NASA|NASA data
Карта Плутона — NASA/New Horizons|Харитаи Плутон — NASA/New Horizons|Pluto map — NASA/New Horizons
Когда гаснет день|Вақте рӯз ба поён мерасад|When daylight fades
Пролети вдоль границы дня и ночи: за ней облака темнеют, а на поверхности проступают огни городов.|Аз канори марзи рӯзу шаб парвоз кун: дар он сӯ абрҳо торик мешаванд ва чароғҳои шаҳрҳо падид меоянд.|Fly along the boundary between day and night, where clouds darken and city lights emerge.
Внутри полос Юпитера|Дар миёни тасмаҳои Муштарӣ|Inside Jupiter’s bands
Найди Большое красное пятно. Камера повернётся к гигантскому вихрю в южном полушарии.|Доғи бузурги сурхро ёб. Камера ба тарафи гирдбоди азим дар нимкураи ҷанубӣ мегардад.|Find the Great Red Spot. The camera turns toward the giant storm in the southern hemisphere.
Над кольцами Сатурна|Болои ҳалқаҳои Зуҳал|Above Saturn’s rings
Поднимись выше плоскости колец и посмотри, как свет проходит через разные полосы.|Аз сатҳи ҳалқаҳо болотар баро ва бин, ки нур аз тасмаҳои гуногун чӣ гуна мегузарад.|Rise above the ring plane and watch light pass through the different bands.
Над долинами Марса|Болои водиҳои Миррих|Above the valleys of Mars
Приблизься к экваториальным областям и рассмотри контраст между пыльными равнинами и тёмными породами.|Ба минтақаҳои назди хатти истиво наздик шав ва фарқи даштҳои чанголуду ҷинсҳои торикро бин.|Approach the equator to see the contrast between dusty plains and dark rock.
Начать пролёт|Оғози парвоз|Start flyby
Диаметр|Қутр|Diameter
Среднее расстояние от Солнца|Масофаи миёна аз Офтоб|Average distance from the Sun
384 тыс. км от Земли|384 ҳазор км аз Замин|384,000 km from Earth
Центр системы|Маркази манзума|Center of the system
Переместить панель: стрелки. Вернуть на место: Home.|Ҷойивазкунии панел: тирчаҳо. Бозгашт ба ҷойи аввал: Home.|Move the panel with arrow keys. Press Home to reset.
Потяни панель. Двойной щелчок — вернуть на место.|Панелро каш. Барои баргардондан ду бор пахш кун.|Drag the panel. Double-click to reset.
Один масштаб для обеих моделей. Диаметры совпадают.|Ҳар ду модел дар як миқёсанд. Қутрҳояшон баробаранд.|Both models share one scale. Their diameters are equal.
Меньшая модель почти не видна в этой паре.|Модели хурдтар дар ин ҷуфт қариб дида намешавад.|The smaller model is barely visible in this pair.
Перетащи модель, чтобы её повернуть.|Моделро каш, то онро гардонӣ.|Drag a model to rotate it.
Для 3D-сравнения нужен браузер с WebGL.|Барои муқоисаи 3D браузери дорои WebGL лозим аст.|3D comparison requires a browser with WebGL.
Не удалось загрузить 3D. Проверь интернет и WebGL в браузере.|Моделҳои 3D бор нашуданд. Интернет ва WebGL-ро дар браузер санҷ.|Couldn’t load 3D. Check your internet connection and browser WebGL support.
Наблюдение|Мушоҳида|Observe
Выйти|Баромадан|Exit
Язык|Забон|Language
  `.trim().split("\n").map(line => {
    const [ru, tg, en] = line.split("|");
    return [ru, { tg, en }];
  }));
  const storageKey = "orbit-language";
  let language = "ru";
  try {
    const saved = localStorage.getItem(storageKey);
    if (Object.hasOwn(locales, saved)) language = saved;
  } catch {}

  const numbers = Object.fromEntries(Object.entries(locales).map(([id, locale]) => [
    id, new Intl.NumberFormat(locale.number, { maximumFractionDigits: 3 })
  ]));
  const format = raw => numbers[language].format(Number(raw.replace(/[\s\u00a0\u202f]/g, "").replace(",", ".")));
  const units = {
    "км": { tg: "км", en: "km" },
    "млн км": { tg: "млн км", en: "million km" },
    "млрд км": { tg: "млрд км", en: "billion km" },
    "дн.": { tg: "рӯз", en: "days" },
    "дней": { tg: "рӯз", en: "days" }
  };

  function translate(source) {
    if (language === "ru" || !/[А-Яа-яЁё]/.test(source)) return source;
    const direct = dictionary.get(source)?.[language];
    if (direct) return direct;

    const slash = source.match(/^([\d☉☾♇]+\s*\/\s*)(.+)$/);
    if (slash) return slash[1] + translate(slash[2]);

    if (source.endsWith(" · ORBIT")) return translate(source.slice(0, -8)) + " · ORBIT";
    if (source.endsWith(" на карте")) {
      const name = translate(source.slice(0, -9));
      return language === "en" ? name + " on the map" : name + " дар харита";
    }
    const modelSuffix = ": поворачиваемая 3D-модель в общем масштабе";
    if (source.endsWith(modelSuffix)) {
      const name = translate(source.slice(0, -modelSuffix.length));
      return name + (language === "en"
        ? ": rotatable 3D model at shared scale"
        : ": модели гардишпазири 3D дар миқёси умумӣ");
    }

    const measurement = source.match(/^([\d.,\s]+) (км|млн км|млрд км|дн\.|дней)$/);
    if (measurement) {
      const raw = measurement[1].trim();
      const unit = measurement[2];
      const singularDay = language === "en" && unit.startsWith("дн") && Number(raw) === 1;
      return format(raw) + " " + (singularDay ? "day" : units[unit][language]);
    }

    const ratio = source.match(/^Один масштаб для обеих моделей\. Отношение диаметров — ([\d.,\s]+):1\. (.+)$/);
    if (ratio) {
      const value = format(ratio[1]) + ":1.";
      const prefix = language === "en"
        ? "Both models share one scale. Diameter ratio: "
        : "Ҳар ду модел дар як миқёсанд. Таносуби қутрҳо: ";
      return prefix + value + " " + translate(ratio[2]);
    }

    const equal = "Один масштаб для обеих моделей. Диаметры совпадают.";
    if (source.startsWith(equal + " ")) return translate(equal) + " " + translate(source.slice(equal.length + 1));
    return source;
  }

  const textHistory = new WeakMap();
  const attributeHistory = new WeakMap();
  const translatable = ["title", "aria-label"];
  const selector = "[title],[aria-label]";
  const skip = "script,style,noscript,template,[data-orbit-languages]";

  function localizeText(node) {
    if (!node.parentElement || node.parentElement.closest(skip)) return;
    const current = node.data;
    const previous = textHistory.get(node);
    const source = previous?.shown === current ? previous.source : current;
    if (!/[А-Яа-яЁё]/.test(source)) return;
    const shown = source.replace(/^(\s*)([\s\S]*?)(\s*)$/, (_, before, content, after) =>
      before + translate(content) + after
    );
    if (current !== shown || previous) textHistory.set(node, { source, shown });
    if (current !== shown) node.data = shown;
  }

  function localizeAttribute(element, key) {
    if (element.closest(skip)) return;
    const current = element.getAttribute(key);
    const history = attributeHistory.get(element);
    if (current === null) {
      if (history) delete history[key];
      return;
    }
    const previous = history?.[key];
    const source = previous?.shown === current ? previous.source : current;
    if (!/[А-Яа-яЁё]/.test(source)) return;
    const shown = translate(source);
    if (current !== shown || previous) {
      const records = history || {};
      records[key] = { source, shown };
      attributeHistory.set(element, records);
    }
    if (current !== shown) element.setAttribute(key, shown);
  }

  function localizeTree(root) {
    if (root.nodeType === Node.TEXT_NODE) return localizeText(root);
    if (root.nodeType !== Node.ELEMENT_NODE || root.closest(skip)) return;

    if (root.matches(selector)) {
      for (const key of translatable) localizeAttribute(root, key);
    }
    for (const element of root.querySelectorAll(selector)) {
      for (const key of translatable) localizeAttribute(element, key);
    }

    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) localizeText(walker.currentNode);
  }

  // The atlas still owns its routes, WebGL models and animation state.
  // Translate only the labels it renders, including new cards and camera tips.
  const observer = new MutationObserver(records => {
    if (language === "ru") return;
    for (const record of records) {
      if (record.type === "characterData") localizeText(record.target);
      else if (record.type === "attributes") localizeAttribute(record.target, record.attributeName);
      else for (const node of record.addedNodes) localizeTree(node);
    }
  });

  const header = document.querySelector(".top");
  if (!header) return;
  const chooser = document.createElement("div");
  chooser.className = "orbit-lang";
  chooser.dataset.orbitLanguages = "";
  chooser.innerHTML = `
    <button type="button" class="orbit-lang-trigger" aria-expanded="false" aria-controls="orbit-lang-list">
      <svg class="orbit-lang-globe" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.45" aria-hidden="true">
        <circle cx="12" cy="12" r="9"/><ellipse cx="12" cy="12" rx="4" ry="9"/><path d="M3 12h18"/>
      </svg>
      <span class="orbit-lang-current"></span>
      <svg class="orbit-lang-arrow" width="10" height="10" viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true"><path d="m2 4 3 3 3-3"/></svg>
    </button>
    <div id="orbit-lang-list" class="orbit-lang-list" role="group" hidden>
      ${Object.entries(locales).map(([id, locale]) => `
        <button type="button" class="orbit-lang-option" lang="${id}" data-lang="${id}" aria-pressed="false">
          <span class="orbit-lang-code" aria-hidden="true">${locale.short}</span>
          <span>${locale.name}</span>
          <span class="orbit-lang-check" aria-hidden="true">✓</span>
        </button>`).join("")}
    </div>`;

  const trigger = chooser.querySelector(".orbit-lang-trigger");
  const panel = chooser.querySelector(".orbit-lang-list");
  const currentLabel = chooser.querySelector(".orbit-lang-current");
  const options = [...panel.querySelectorAll("button[data-lang]")];
  const anchor = header.querySelector(".focus-entry") || header.querySelector(".masthead");
  if (anchor) anchor.append(chooser);
  else header.append(chooser);
  // In builds without motion.js the masthead can be hidden on mobile.
  if (chooser.parentElement.classList.contains("masthead")) anchor.after(chooser);

  function apply(next) {
    if (!Object.hasOwn(locales, next)) return;
    language = next;
    document.documentElement.lang = next;
    currentLabel.textContent = locales[next].short;
    const name = translate("Язык");
    trigger.setAttribute("aria-label", name + ": " + locales[next].name);
    panel.setAttribute("aria-label", name);
    for (const option of options) option.setAttribute("aria-pressed", String(option.dataset.lang === next));
    localizeTree(document.head);
    localizeTree(document.body);
  }

  function toggle(open, restoreFocus = false) {
    if (open === !panel.hidden) return;
    panel.hidden = !open;
    trigger.setAttribute("aria-expanded", String(open));
    if (open) options.find(option => option.dataset.lang === language)?.focus({ preventScroll: true });
    else if (restoreFocus) trigger.focus({ preventScroll: true });
  }

  trigger.addEventListener("click", () => toggle(panel.hidden, !panel.hidden));
  trigger.addEventListener("keydown", event => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp") {
      event.preventDefault();
      toggle(true);
    }
  });
  chooser.addEventListener("keydown", event => {
    if (panel.hidden) return;
    const index = options.indexOf(document.activeElement);
    if (event.key === "Escape") {
      event.preventDefault();
      toggle(false, true);
      return;
    }
    let target;
    if (event.key === "ArrowDown") target = (index + 1) % options.length;
    else if (event.key === "ArrowUp") target = (index > 0 ? index : options.length) - 1;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = options.length - 1;
    else return;
    event.preventDefault();
    options[target].focus({ preventScroll: true });
  });
  for (const option of options) {
    option.addEventListener("click", () => {
      apply(option.dataset.lang);
      try { localStorage.setItem(storageKey, language); } catch {}
      toggle(false, true);
    });
  }
  document.addEventListener("pointerdown", event => {
    if (!panel.hidden && !chooser.contains(event.target)) toggle(false);
  });
  chooser.addEventListener("focusout", event => {
    if (event.relatedTarget && !chooser.contains(event.relatedTarget)) toggle(false);
  });
  addEventListener("hashchange", () => toggle(false));

  function reflect(event) {
    const box = this.getBoundingClientRect();
    this.style.setProperty("--lang-x", (event.clientX - box.left) + "px");
    this.style.setProperty("--lang-y", (event.clientY - box.top) + "px");
  }
  trigger.addEventListener("pointermove", reflect);
  panel.addEventListener("pointermove", reflect);

  apply(language);
  observer.observe(document.documentElement, {
    childList: true, subtree: true, characterData: true,
    attributes: true, attributeFilter: translatable
  });
})();