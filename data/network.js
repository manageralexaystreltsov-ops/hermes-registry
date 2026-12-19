window.HERMES_NETWORK = (function () {
  "use strict";

  var regulators = [
    { id: "arrfr", country: "Казахстан", cc: "KZ", region: "kz", name: "Агентство по регулированию и развитию финансового рынка", short: "АРРФР", role: "надзор за рынком и защита прав потребителей финансовых услуг", status: "производство", cases: 214, url: "https://finreg.kz", note: "Домашний регулятор: надзор за рынком и защита прав потребителей финансовых услуг. Материалы по 41 делу переданы в управление защиты прав потребителей, ведомство запросило у банков-партнёров подтверждение платёжных цепочек." },
    { id: "nbk", country: "Казахстан", cc: "KZ", region: "kz", name: "Национальный банк Республики Казахстан", short: "Нацбанк РК", role: "платёжная система и тенговые корреспондентские счета", status: "запрос", cases: 96, url: "https://nationalbank.kz", note: "Подтверждение прохождения средств через счета банков второго уровня. Ответ по 12 делам получен в ноябре." },
    { id: "afm", country: "Казахстан", cc: "KZ", region: "kz", name: "Агентство по финансовому мониторингу", short: "АФМ", role: "противодействие легализации и финансовые пирамиды", status: "производство", cases: 178, url: "https://gov.kz/memleket/entities/afm", note: "Проверка признаков легализации по девяти проектам. По Hermes Farm и Aurum Capital материалы объединены в одно производство." },
    { id: "prokuror", country: "Казахстан", cc: "KZ", region: "kz", name: "Генеральная прокуратура Республики Казахстан", short: "Генпрокуратура", role: "надзор за следствием и коллективные обращения", status: "жалоба", cases: 63, url: "https://prokuror.gov.kz", note: "Надзорное производство по коллективной жалобе 63 вкладчиков Steppe Mining. Срок ответа — 30 календарных дней." },
    { id: "adilet", country: "Казахстан", cc: "KZ", region: "kz", name: "Информационно-правовая система «Әділет»", short: "Адилет", role: "официальные тексты нормативных актов", status: "реестр", cases: 0, url: "https://adilet.zan.kz", note: "Основания для расчёта неустойки и сроков исковой давности сверяются по опубликованным актам." },
    { id: "sud", country: "Казахстан", cc: "KZ", region: "kz", name: "Судебная система Республики Казахстан", short: "Суды РК", role: "гражданское и специальное административное судопроизводство", status: "производство", cases: 57, url: "https://sud.gov.kz", note: "Дела рассматриваются в специализированных межрайонных административных судах (СМАЭС) Алматы и Астаны. По 19 делам принято решение в пользу клиентов." },

    { id: "cbr", country: "Россия", cc: "RU", region: "cis", name: "Банк России", short: "Банк России", role: "надзор за кредитными и платёжными организациями", status: "запрос", cases: 88, url: "https://cbr.ru", note: "Запрос по корреспондентским счетам процессинговых компаний, через которые шли расчёты Garantex." },
    { id: "arbitr", country: "Россия", cc: "RU", region: "cis", name: "Арбитражный суд города Москвы", short: "АС Москвы", role: "споры с процессингом и биржами", status: "производство", cases: 22, url: "https://arbitr.ru", note: "Три дела о взыскании с платёжного агента. Одно приостановлено до ответа Сейшел." },
    { id: "rkn", country: "Россия", cc: "RU", region: "cis", name: "Роскомнадзор", short: "РКН", role: "реестр заблокированных ресурсов", status: "реестр", cases: 0, url: "https://rkn.gov.ru", note: "Домены проектов, внесённые в реестр, используются как доказательство прекращения деятельности." },

    { id: "sec", country: "США", cc: "US", region: "us", name: "Securities and Exchange Commission", short: "SEC", role: "ценные бумаги и инвестиционные контракты", status: "производство", cases: 44, url: "https://www.sec.gov", note: "Гражданский иск к операторам FTX. Реестр кредиторов используется для подтверждения сумм." },
    { id: "cftc", country: "США", cc: "US", region: "us", name: "Commodity Futures Trading Commission", short: "CFTC", role: "деривативы и товарные рынки", status: "производство", cases: 31, url: "https://www.cftc.gov", note: "Производство по фьючерсным контрактам AlfaCoin. Запрошены торговые логи." },
    { id: "fincen", country: "США", cc: "US", region: "us", name: "Financial Crimes Enforcement Network", short: "FinCEN", role: "AML и отчётность финансовых организаций", status: "запрос", cases: 37, url: "https://www.fincen.gov", note: "Санкционный и AML-статус Garantex подтверждён выпиской из перечня. Используется в 83 делах." },
    { id: "doj", country: "США", cc: "US", region: "us", name: "Department of Justice", short: "DOJ", role: "уголовные производства и конфискация", status: "производство", cases: 26, url: "https://www.justice.gov", note: "Фонд конфискации FTX. Заявки на возмещение поданы по 26 делам, средняя сумма — 84 млн тенге." },
    { id: "delaware", country: "США", cc: "US", region: "us", name: "Delaware Division of Corporations", short: "Delaware", role: "реестр компаний и бенефициары", status: "реестр", cases: 18, url: "https://corp.delaware.gov", note: "Раскрытие структуры владения проектом Zenith Capital через цепочку из трёх LLC." },

    { id: "fca", country: "Великобритания", cc: "GB", region: "eu", name: "Financial Conduct Authority", short: "FCA", role: "лицензии и предупреждения о нерегулируемых фирмах", status: "производство", cases: 35, url: "https://www.fca.org.uk", note: "Пять проектов из реестра фигурируют в предупреждениях FCA. Публикация используется как доказательство." },
    { id: "insolvency", country: "Великобритания", cc: "GB", region: "eu", name: "The Insolvency Service", short: "Insolvency Service", role: "банкротства и дисквалификация директоров", status: "производство", cases: 14, url: "https://www.gov.uk/government/organisations/insolvency-service", note: "Дисквалификация двух директоров EXMO-связанной структуры, зарегистрированной в Лондоне." },
    { id: "companieshouse", country: "Великобритания", cc: "GB", region: "eu", name: "Companies House", short: "Companies House", role: "реестр компаний", status: "реестр", cases: 21, url: "https://find-and-update.company-information.service.gov.uk", note: "Выписки по 21 компании-оператору. Адреса массовой регистрации совпадают с офисами проектов." },

    { id: "cysec", country: "Кипр", cc: "CY", region: "eu", name: "Cyprus Securities and Exchange Commission", short: "CySEC", role: "инвестиционные фирмы и брокеры", status: "производство", cases: 29, url: "https://www.cysec.gov.cy", note: "Заморозка счетов брокера, через который проходили средства Solaris Trade. Решение опубликовано 15.12.2026." },
    { id: "finma", country: "Швейцария", cc: "CH", region: "eu", name: "Swiss Financial Market Supervisory Authority", short: "FINMA", role: "банки, управляющие и финтех", status: "запрос", cases: 8, url: "https://www.finma.ch", note: "Запрос по счёту швейцарского управляющего, принимавшего средства TonStake." },
    { id: "fiu_ee", country: "Эстония", cc: "EE", region: "eu", name: "Financial Intelligence Unit Estonia", short: "FIU Estonia", role: "лицензии виртуальных валютных провайдеров", status: "запрос", cases: 52, url: "https://fiu.ee", note: "Отзыв лицензий у двух провайдеров из цепочки Garantex — Bitzlato. Подтверждение по 52 делам." },
    { id: "lb", country: "Литва", cc: "LT", region: "eu", name: "Bank of Lithuania", short: "Bank of Lithuania", role: "электронные деньги и платёжные учреждения", status: "запрос", cases: 17, url: "https://www.lb.lt", note: "Проверка EMI-лицензии платёжного посредника, принимавшего евро по проекту Nomad Finance." },
    { id: "bafin", country: "Германия", cc: "DE", region: "eu", name: "Bundesanstalt für Finanzdienstleistungsaufsicht", short: "BaFin", role: "финансовый надзор", status: "производство", cases: 11, url: "https://www.bafin.de", note: "Производство по брокеру с немецкой лицензией, связанному с AlfaCoin." },
    { id: "afm_nl", country: "Нидерланды", cc: "NL", region: "eu", name: "Autoriteit Financiële Markten", short: "AFM", role: "рынок ценных бумаг", status: "запрос", cases: 6, url: "https://www.afm.nl", note: "Запрос по рекламе инвестиционного продукта Solaris Trade, размещённой из Амстердама." },
    { id: "amf", country: "Франция", cc: "FR", region: "eu", name: "Autorité des marchés financiers", short: "AMF", role: "финансовые рынки и чёрный список сайтов", status: "жалоба", cases: 9, url: "https://www.amf-france.org", note: "Два домена из реестра включены в чёрный список AMF. Жалоба подана по правилу пассивного привлечения." },
    { id: "cnmv", country: "Испания", cc: "ES", region: "eu", name: "Comisión Nacional del Mercado de Valores", short: "CNMV", role: "рынок ценных бумаг", status: "запрос", cases: 5, url: "https://www.cnmv.es", note: "Предупреждение о нерегулируемой деятельности EXMO-связанного брокера." },

    { id: "mas", country: "Сингапур", cc: "SG", region: "asia", name: "Monetary Authority of Singapore", short: "MAS", role: "банки, платёжные сервисы и цифровые токены", status: "производство", cases: 19, url: "https://www.mas.gov.sg", note: "Запрос по AlfaCoin: сингапурская структура принимала средства под предлогом лицензии MAS." },
    { id: "sfc", country: "Гонконг", cc: "HK", region: "asia", name: "Securities and Futures Commission", short: "SFC", role: "виртуальные активы и брокеры", status: "производство", cases: 23, url: "https://www.sfc.hk", note: "Bitzlato проходил через гонконгскую компанию. SFC подтвердил отсутствие лицензии VASP." },
    { id: "fsa_jp", country: "Япония", cc: "JP", region: "asia", name: "Financial Services Agency", short: "FSA Japan", role: "криптовалютные биржи", status: "запрос", cases: 7, url: "https://www.fsa.go.jp", note: "История котировок FTX Japan используется для расчёта курса на дату заморозки." },
    { id: "fsc_kr", country: "Южная Корея", cc: "KR", region: "asia", name: "Financial Services Commission", short: "FSC Korea", role: "финансовый надзор", status: "запрос", cases: 4, url: "https://www.fsc.go.kr", note: "Подтверждение корейского присутствия оператора Terra-связанного проекта." },
    { id: "spk", country: "Турция", cc: "TR", region: "asia", name: "Sermaye Piyasası Kurulu", short: "SPK", role: "рынок капитала", status: "производство", cases: 12, url: "https://www.spk.gov.tr", note: "Производство по турецкому посреднику, принимавшему лиры по Steppe Mining." },

    { id: "napp", country: "Узбекистан", cc: "UZ", region: "cis", name: "Национальное агентство перспективных проектов", short: "НАПП", role: "крипто-биржи и майнинг", status: "запрос", cases: 15, url: "https://napp.uz", note: "Лицензия узбекской площадки, через которую выводились средства KazMining." },
    { id: "nbg", country: "Грузия", cc: "GE", region: "cis", name: "National Bank of Georgia", short: "NBG", role: "банковский надзор", status: "запрос", cases: 6, url: "https://nbg.gov.ge", note: "Счёт грузинского агента в Тбилиси, использовавшийся для выплат по Hermes Farm." },
    { id: "cba", country: "Армения", cc: "AM", region: "cis", name: "Central Bank of Armenia", short: "CBA", role: "банковский надзор", status: "запрос", cases: 3, url: "https://www.cba.am", note: "Транзитный счёт в Ереване. Суммы небольшие, но цепочка подтверждает схему дробления." },

    { id: "dfsa", country: "ОАЭ", cc: "AE", region: "offshore", name: "Dubai Financial Services Authority", short: "DFSA", role: "финансовые услуги в DIFC", status: "реестр", cases: 13, url: "https://www.dfsa.ae", note: "Реестр DIFC: две компании-оператора зарегистрированы в свободной зоне с номинальным директором." },
    { id: "vara", country: "ОАЭ", cc: "AE", region: "offshore", name: "Virtual Assets Regulatory Authority", short: "VARA", role: "виртуальные активы в Дубае", status: "производство", cases: 21, url: "https://www.vara.ae", note: "Bybit лицензирован VARA. Запрос по субаккаунтам проекта Zenith Capital, открытым через дубайскую структуру." },
    { id: "fsa_sc", country: "Сейшелы", cc: "SC", region: "offshore", name: "Financial Services Authority Seychelles", short: "FSA Seychelles", role: "офшорные компании и трасты", status: "производство", cases: 34, url: "https://fsaseychelles.sc", note: "Иск к Zenith Capital принят 10.12.2026. FSA раскрыла двух номинальных директоров и адрес регистрации." },
    { id: "ifsc", country: "Белиз", cc: "BZ", region: "offshore", name: "International Financial Services Commission", short: "IFSC Belize", role: "офшорные лицензии", status: "реестр", cases: 11, url: "https://www.ifsc.gov.bz", note: "Лицензия отозвана в 2025 году. Копия решения приложена к 11 делам." },
    { id: "fsa_vc", country: "Сент-Винсент", cc: "VC", region: "offshore", name: "Financial Services Authority St. Vincent and the Grenadines", short: "FSA SVG", role: "регистрация международных компаний", status: "реестр", cases: 17, url: "https://www.svgfsa.com", note: "Три проекта зарегистрированы на один адрес в Кингстауне. Подтверждение получено по запросу юриста." },
    { id: "smv", country: "Панама", cc: "PA", region: "offshore", name: "Superintendencia del Mercado de Valores", short: "SMV Panama", role: "рынок ценных бумаг", status: "запрос", cases: 7, url: "https://www.supervalores.gob.pa", note: "Панамский траст, через который номинально владели проектом Aurum Capital." },
    { id: "fsc_mu", country: "Маврикий", cc: "MU", region: "offshore", name: "Financial Services Commission Mauritius", short: "FSC Mauritius", role: "глобальный бизнес и фонды", status: "реестр", cases: 9, url: "https://www.fscmauritius.org", note: "Глобальная бизнес-компания с лицензией GBC. Отчётность не сдавалась с 2024 года." },
    { id: "bvi", country: "Британские Виргинские острова", cc: "VG", region: "offshore", name: "BVI Financial Services Commission", short: "BVI FSC", role: "офшорные компании", status: "реестр", cases: 15, url: "https://www.bvifsc.vg", note: "Bitfinex зарегистрирован на BVI. Выписка подтверждает юрисдикцию ответчика." },
    { id: "cima", country: "Каймановы острова", cc: "KY", region: "offshore", name: "Cayman Islands Monetary Authority", short: "CIMA", role: "фонды и финансовые компании", status: "реестр", cases: 12, url: "https://www.cima.ky", note: "Binance-структура и два фонда из цепочки FTX. Реестр используется для установления ответчика." },

    { id: "asic", country: "Австралия", cc: "AU", region: "other", name: "Australian Securities and Investments Commission", short: "ASIC", role: "финансовые услуги и крипто-продукты", status: "производство", cases: 8, url: "https://asic.gov.au", note: "Производство по австралийскому дистрибьютору Solaris Trade. Решение ожидается в 2027 году." },
    { id: "fintrac", country: "Канада", cc: "CA", region: "us", name: "Financial Transactions and Reports Analysis Centre of Canada", short: "FINTRAC", role: "AML и регистрация MSB", status: "запрос", cases: 4, url: "https://www.fintrac-canafe.canada.ca", note: "Регистрация платёжного сервиса, через который канадские клиенты вводили средства в TonStake." }
  ];

  regulators.forEach(function (r, i) {
    r.ref = "HER-2026-" + String(4101 + i);
  });

  var exchanges = [
    { slug: "binance", name: "Binance", country: "Каймановы острова", reg: "cima", status: "производство", proceeding: "HER-2026-EX-014", cases: 112, url: "https://www.binance.com", note: "Запрос истории ордеров и субаккаунтов проекта AlfaCoin. Binance подтвердил переводы на 4 адреса." },
    { slug: "cryptopia", name: "Cryptopia", country: "Новая Зеландия", reg: null, status: "закрыто", proceeding: "HER-2026-EX-007", cases: 103, url: "https://www.cryptopia.co.nz", note: "Ликвидация завершена в 2020 году. Требования включены в реестр кредиторов, выплаты идут долями." },
    { slug: "localbitcoins", name: "LocalBitcoins", country: "Финляндия", reg: null, status: "закрыто", proceeding: "HER-2026-EX-009", cases: 91, url: "https://localbitcoins.com", note: "Сервис закрыт в 2023 году. Доказательная база — скриншоты сделок и банковские выписки P2P." },
    { slug: "ftx", name: "FTX", country: "Багамы / США", reg: "sec", status: "производство", proceeding: "HER-2026-EX-002", cases: 90, url: "https://ftx.com", note: "Гражданский иск SEC и фонд конфискации DOJ. 26 заявок на возмещение поданы через партнёра в Нью-Йорке." },
    { slug: "wex", name: "WEX", country: "Новая Зеландия / Россия", reg: "cbr", status: "закрыто", proceeding: "HER-2026-EX-001", cases: 90, url: "https://wex.nz", note: "Биржа остановила вывод в 2018 году. Первые 40 дел «Гермеса» — именно WEX, выплаты шли через цессию." },
    { slug: "huobi", name: "Huobi", country: "Сейшелы", reg: "fsa_sc", status: "производство", proceeding: "HER-2026-EX-011", cases: 90, url: "https://www.huobi.com", note: "Запрос по замороженным субаккаунтам. Часть средств списана по «правилу спящих счетов»." },
    { slug: "bitzlato", name: "Bitzlato", country: "Гонконг", reg: "sfc", status: "закрыто", proceeding: "HER-2026-EX-004", cases: 87, url: "https://bitzlato.com", note: "Площадка закрыта после действий FinCEN и французских органов. Средства проходили через Garantex." },
    { slug: "okx", name: "OKX", country: "Сейшелы", reg: "fsa_sc", status: "производство", proceeding: "HER-2026-EX-012", cases: 87, url: "https://www.okx.com", note: "Подтверждение истории выводов по 87 делам. OKX отвечает в среднем за 11 дней." },
    { slug: "bybit", name: "Bybit", country: "ОАЭ", reg: "vara", status: "производство", proceeding: "HER-2026-EX-013", cases: 84, url: "https://www.bybit.com", note: "Лицензия VARA. Запрос по субаккаунтам, открытым на дубайскую структуру Zenith Capital." },
    { slug: "bitfinex", name: "Bitfinex", country: "Британские Виргинские острова", reg: "bvi", status: "производство", proceeding: "HER-2026-EX-010", cases: 84, url: "https://www.bitfinex.com", note: "Выписка BVI FSC подтверждает юрисдикцию ответчика. Данные по 84 делам собраны в один пакет." },
    { slug: "garantex", name: "Garantex", country: "Россия / Эстония", reg: "fincen", status: "производство", proceeding: "HER-2026-EX-003", cases: 83, url: "https://garantex.io", note: "Санкционный статус подтверждён FinCEN. Через биржу шли расчёты Hermes Farm, Aurum Capital и TonStake." },
    { slug: "exmo", name: "EXMO", country: "Великобритания / Испания", reg: "fca", status: "производство", proceeding: "HER-2026-EX-006", cases: 80, url: "https://exmo.com", note: "Предупреждение FCA и производство Insolvency Service по связанной структуре в Лондоне." },
    { slug: "bitgrail", name: "BitGrail", country: "Италия", reg: null, status: "закрыто", proceeding: "HER-2026-EX-008", cases: 80, url: "https://bitgrail.com", note: "Биржа обанкротилась в 2018 году. Реестр кредиторов закрыт, работаем через цессию прав." },
    { slug: "kucoin", name: "KuCoin", country: "Сейшелы", reg: "fsa_sc", status: "производство", proceeding: "HER-2026-EX-005", cases: 79, url: "https://www.kucoin.com", note: "Запрос по 79 делам. KuCoin подтвердил переводы, но ссылается на «необратимые блокчейн-операции»." }
  ];

  var projects = [
    { slug: "hermes-farm", name: "Hermes Farm", domain: "hermes-farm.io", country: "Казахстан / Эстония", status: "сайт не работает", cases: 214, note: "Ферма ликвидности под 9–13% в месяц. Платила до марта 2026, затем вывод остановился. Расчёты шли через Garantex и Bitzlato." },
    { slug: "solaris-trade", name: "Solaris Trade", domain: "solaris-trade.io", country: "Кипр", status: "ликвидация", cases: 47, note: "Брокер с кипрской лицензией. CySEC заморозила счета 15.12.2026, ликвидатор назначен." },
    { slug: "aurum-capital", name: "Aurum Capital", domain: "aurum-capital.kz", country: "Казахстан", status: "сайт не работает", cases: 41, note: "«Золотые» инвестпродукты с доходностью 6% в месяц. Домен продан, телеграм-канал переименован." },
    { slug: "kazmining", name: "KazMining", domain: "kazmining.cloud", country: "Казахстан", status: "сайт не работает", cases: 39, note: "Облачный майнинг с оплатой в USDT. Оборудование не принадлежало проекту — подтверждено запросом в НАПП." },
    { slug: "bitcluster", name: "BitCluster", domain: "bitcluster.kz", country: "Казахстан", status: "реструктуризация", cases: 33, note: "Реструктуризация через суд Астаны. График платежей утверждён, первые транши прошли в ноябре." },
    { slug: "alfacoin", name: "AlfaCoin", domain: "alfacoin.exchange", country: "Сингапур", status: "производство", cases: 28, note: "Биржа с «сингапурской лицензией», которой не было. CFTC запросил торговые логи, MAS — регистрационные данные." },
    { slug: "steppe-mining", name: "Steppe Mining", domain: "steppe-mining.com", country: "Казахстан", status: "производство", cases: 26, note: "Майнинг-пул с турецким посредником. Коллективная жалоба 63 вкладчиков в Генпрокуратуре." },
    { slug: "zenith-capital", name: "Zenith Capital", domain: "zenith-capital.pro", country: "Сейшелы", status: "суд", cases: 24, note: "Иск принят судом Сейшел 10.12.2026. Раскрыты номинальные директора и дубайские субаккаунты Bybit." },
    { slug: "nomad-finance", name: "Nomad Finance", domain: "nomad-finance.kz", country: "Казахстан / Литва", status: "ликвидация", cases: 19, note: "Платёжный посредник с EMI-лицензией Литвы. Ликвидация начата, реестр кредиторов открыт до марта 2027." },
    { slug: "tonstake", name: "TonStake", domain: "tonstake.pro", country: "Эстония", status: "домен продан", cases: 61, note: "Стейкинг TON. Домен продан в сентябре 2026, личный кабинет отключён, счёт управляющего — в Швейцарии." }
  ];

  var partners = [
    { name: "Halyk Bank", role: "банк-партнёр · выплаты", note: "Зачисления по 512 делам, тенге и доллары.", url: "https://halykbank.kz" },
    { name: "Kaspi Bank", role: "банк-партнёр · карты", note: "Основной канал выплат на карту, 3–7 часов.", url: "https://kaspi.kz" },
    { name: "Freedom Bank", role: "банк-партнёр · валютный контроль", note: "Проверка валютных операций по 96 делам.", url: "https://freedombank.kz" },
    { name: "Bereke Bank", role: "банк-партнёр · счета юрлиц", note: "Сопровождение судебных взысканий.", url: "https://berekebank.kz" },
    { name: "Jusan Bank", role: "банк-партнёр · выплаты", note: "Выплаты по делам WEX и Cryptopia.", url: "https://jusan.kz" },
    { name: "ForteBank", role: "банк-партнёр · эквайринг", note: "Приём платежей по договорам цессии.", url: "https://fortebank.kz" }
  ];

  var council = [
    { mono: "ДА", name: "Данияр Ахметжанов", city: "Алматы", role: "управляющий партнёр", back: "ex-АРРФР, 14 лет надзора", note: "Казахстанский блок, переговоры с банками и АРРФР." },
    { mono: "АН", name: "Асель Нурланова", city: "Алматы", role: "старший юрист", back: "цессия и банкротство", note: "Уступка прав, включение в реестры кредиторов." },
    { mono: "МК", name: "Марк Константину", city: "Лимассол", role: "кипрское право", back: "ex-CySEC", note: "Заморозка счетов брокеров, исковые обеспечительные меры." },
    { mono: "СР", name: "Сара Рид", city: "Лондон", role: "форензик", back: "ex-FCA, Big Four", note: "Трассировка платежей, отчёты для суда и регулятора." },
    { mono: "ТН", name: "Тимур Нургалиев", city: "Сингапур", role: "азиатские рынки", back: "ex-MAS", note: "MAS и SFC, дела AlfaCoin и Bitzlato." },
    { mono: "ВП", name: "Виктор Пылд", city: "Таллин", role: "AML и платежи", back: "ex-FIU Estonia", note: "Цепочки Garantex, Bitzlato, отзыв лицензий." },
    { mono: "ДХ", name: "Джеймс Аль-Харби", city: "Дубай", role: "офшорные структуры", back: "ex-DFSA / VARA", note: "Bybit, структуры свободных зон, номинальные директора." },
    { mono: "РП", name: "Робер Пайе", city: "Виктория", role: "офшорные реестры", back: "FSA Seychelles", note: "Сейшельские компании, раскрытие бенефициаров." },
    { mono: "ЕГ", name: "Елена Геррера", city: "Панама", role: "трасты и номиналы", back: "SMV Panama", note: "Панамские трасты, цепочки владения Aurum Capital." },
    { mono: "КТ", name: "Кайрат Турсынов", city: "Астана", role: "судебное представительство", back: "судья в отставке", note: "СМАЭС, апелляция, исполнительное производство." }
  ];

  var cases = 0;
  exchanges.forEach(function (e) { cases += e.cases; });
  var active = regulators.filter(function (r) {
    return r.status === "производство" || r.status === "запрос" || r.status === "жалоба";
  }).length;

  return {
    updated: "2026-12-18",
    summary: {
      jurisdictions: 30,
      regulators: regulators.length,
      proceedings: active,
      exchanges: exchanges.length,
      projects: projects.length,
      regulatorCases: cases
    },
    regulators: regulators,
    exchanges: exchanges,
    projects: projects,
    partners: partners,
    council: council
  };
})();
