export type Lang = 'ru' | 'kk';

export type Service = {
  id: string;
  icon: string;
  name: Record<Lang, string>;
  description: Record<Lang, string>;
  from: number;
  unit: Record<Lang, string>;
  popular?: boolean;
};

export type Branch = {
  id: string;
  name: string;
  address: string;
  district: string;
  rating: number;
  reviews: number;
  hours: string;
  mapUrl: string;
};

export type Review = {
  name: string;
  rating: number;
  text: Record<Lang, string>;
};

export type Catalog = {
  whatsappPhone: string;
  mainPhone: string;
  instagramUrl: string;
  services: Service[];
  branches: Branch[];
  reviews: Review[];
};

export const catalog: Catalog = {
  whatsappPhone: '77077593884',
  mainPhone: '+7 778 471 ••••',
  instagramUrl: 'https://instagram.com/nurbaspa',
  services: [
    {
      id: 'document-print',
      icon: '📄',
      name: { ru: 'Распечатка документов', kk: 'Құжаттарды басып шығару' },
      description: { ru: 'A4/A3, курсовые, дипломы, презентации и рабочие документы.', kk: 'A4/A3, курстық, диплом, презентация және жұмыс құжаттары.' },
      from: 20,
      unit: { ru: 'за лист', kk: 'парақ' },
      popular: true
    },
    {
      id: 'color-print',
      icon: '🎨',
      name: { ru: 'Цветная и ч/б печать', kk: 'Түсті және ақ-қара баспа' },
      description: { ru: 'Чёткая печать текста, графики, таблиц и изображений.', kk: 'Мәтін, графика, кесте және суреттерді анық басып шығару.' },
      from: 35,
      unit: { ru: 'за лист', kk: 'парақ' },
      popular: true
    },
    {
      id: 'copy-scan',
      icon: '🖨️',
      name: { ru: 'Копирование и сканирование', kk: 'Көшіру және сканерлеу' },
      description: { ru: 'Копии документов, сканы в PDF/JPG, отправка на почту.', kk: 'Құжат көшірмесі, PDF/JPG скан, поштаға жіберу.' },
      from: 30,
      unit: { ru: 'за страницу', kk: 'бет' }
    },
    {
      id: 'id-photo',
      icon: '🪪',
      name: { ru: 'Фото на документы', kk: 'Құжатқа фото' },
      description: { ru: 'Фото на удостоверение, паспорт, визу, резюме и анкету.', kk: 'Жеке куәлік, паспорт, виза, түйіндеме және анкетаға фото.' },
      from: 1500,
      unit: { ru: 'за комплект', kk: 'жиынтық' },
      popular: true
    },
    {
      id: 'lamination',
      icon: '🛡️',
      name: { ru: 'Ламинирование', kk: 'Ламинация' },
      description: { ru: 'Защита справок, бейджей, карточек и важных документов.', kk: 'Анықтама, бейдж, карточка және маңызды құжаттарды қорғау.' },
      from: 300,
      unit: { ru: 'за лист', kk: 'парақ' }
    },
    {
      id: 'binding',
      icon: '📚',
      name: { ru: 'Переплёт', kk: 'Түптеу' },
      description: { ru: 'Аккуратная подготовка дипломов, курсовых и рабочих материалов.', kk: 'Диплом, курстық және жұмыс материалдарын ұқыпты түптеу.' },
      from: 700,
      unit: { ru: 'за работу', kk: 'жұмыс' }
    },
    {
      id: 'wide-format',
      icon: '📐',
      name: { ru: 'Широкоформатная печать', kk: 'Үлкен форматты баспа' },
      description: { ru: 'A3, A2, A1: чертежи, схемы, плакаты и учебные материалы.', kk: 'A3, A2, A1: сызба, схема, плакат және оқу материалдары.' },
      from: 450,
      unit: { ru: 'от A3', kk: 'A3 бастап' }
    },
    {
      id: 'business-cards',
      icon: '💼',
      name: { ru: 'Визитки, бейджи, буклеты', kk: 'Визитка, бейдж, буклет' },
      description: { ru: 'Полиграфия для бизнеса, сотрудников, мероприятий и продаж.', kk: 'Бизнеске, қызметкерлерге, іс-шараларға арналған полиграфия.' },
      from: 2500,
      unit: { ru: 'за заказ', kk: 'тапсырыс' },
      popular: true
    },
    {
      id: 'urgent',
      icon: '⚡',
      name: { ru: 'Срочная печать', kk: 'Шұғыл баспа' },
      description: { ru: 'Быстро подготовим заказ, если нужно сегодня или прямо сейчас.', kk: 'Бүгін немесе дәл қазір қажет болса, тапсырысты тез дайындаймыз.' },
      from: 500,
      unit: { ru: 'доплата', kk: 'қосымша' }
    }
  ],
  branches: [
    { id: 'omarov', name: 'NurBaspa • Brussels', address: 'улица Илияс Омаров, 27/1', district: 'Нура район', rating: 4.9, reviews: 838, hours: 'Ежедневно 08:00-23:00', mapUrl: 'https://2gis.kz/astana/firm/70000001069895533' },
    { id: 'alfarabi', name: 'NurBaspa • Аль-Фараби', address: 'проспект Аль-Фараби, 5', district: 'Астана', rating: 4.8, reviews: 152, hours: 'Открыто по графику филиала', mapUrl: 'https://2gis.kz/astana/search/NurBaspa%20%D0%90%D0%BB%D1%8C-%D0%A4%D0%B0%D1%80%D0%B0%D0%B1%D0%B8%205' },
    { id: 'mukhamedkhanov', name: 'NurBaspa • Кайым Мухамедханов', address: 'улица Кайым Мухамедханов, 8', district: 'Астана', rating: 4.8, reviews: 318, hours: 'Открыто по графику филиала', mapUrl: 'https://2gis.kz/astana/search/NurBaspa%20%D0%9A%D0%B0%D0%B9%D1%8B%D0%BC%20%D0%9C%D1%83%D1%85%D0%B0%D0%BC%D0%B5%D0%B4%D1%85%D0%B0%D0%BD%D0%BE%D0%B2%208' },
    { id: 'narikbayev', name: 'NurBaspa • Максут Нарикбаев', address: 'улица Максут Нарикбаев, 9', district: 'Астана', rating: 5, reviews: 229, hours: 'Открыто по графику филиала', mapUrl: 'https://2gis.kz/astana/search/NurBaspa%20%D0%9C%D0%B0%D0%BA%D1%81%D1%83%D1%82%20%D0%9D%D0%B0%D1%80%D0%B8%D0%BA%D0%B1%D0%B0%D0%B5%D0%B2%209' },
    { id: 'kuanyshbayev', name: 'NurBaspa • Калибек Куанышбаев', address: 'улица Калибек Куанышбаев, 11/3', district: 'Астана', rating: 4.9, reviews: 121, hours: 'Открыто по графику филиала', mapUrl: 'https://2gis.kz/astana/search/NurBaspa%20%D0%9A%D0%B0%D0%BB%D0%B8%D0%B1%D0%B5%D0%BA%20%D0%9A%D1%83%D0%B0%D0%BD%D1%8B%D1%88%D0%B1%D0%B0%D0%B5%D0%B2%2011%2F3' },
    { id: 'turan', name: 'NurBaspa • Туран', address: 'проспект Туран, 42', district: 'Астана', rating: 5, reviews: 41, hours: 'Открыто по графику филиала', mapUrl: 'https://2gis.kz/astana/search/NurBaspa%20%D0%A2%D1%83%D1%80%D0%B0%D0%BD%2042' },
    { id: 'syganak', name: 'NurBaspa • Сыганак', address: 'улица Сыганак, 15/1', district: 'Астана', rating: 4.7, reviews: 16, hours: 'Открыто по графику филиала', mapUrl: 'https://2gis.kz/astana/search/NurBaspa%20%D0%A1%D1%8B%D0%B3%D0%B0%D0%BD%D0%B0%D0%BA%2015%2F1' },
    { id: 'bukhar', name: 'NurBaspa • Бухар жырау', address: 'улица Бухар жырау, 31', district: 'Астана', rating: 5, reviews: 13, hours: 'Открыто по графику филиала', mapUrl: 'https://2gis.kz/astana/search/NurBaspa%20%D0%91%D1%83%D1%85%D0%B0%D1%80%20%D0%B6%D1%8B%D1%80%D0%B0%D1%83%2031' },
    { id: 'uly-dala', name: 'NurBaspa • Улы Дала', address: 'проспект Улы Дала, 41/2', district: 'Астана', rating: 4.7, reviews: 10, hours: 'Открыто по графику филиала', mapUrl: 'https://2gis.kz/astana/search/NurBaspa%20%D0%A3%D0%BB%D1%8B%20%D0%94%D0%B0%D0%BB%D0%B0%2041%2F2' }
  ],
  reviews: [
    { name: 'Алия', rating: 5, text: { ru: 'Отправила файл заранее - всё было готово к моему приезду.', kk: 'Файлды алдын ала жібердім - келгенімде бәрі дайын болды.' } },
    { name: 'Дамир', rating: 5, text: { ru: 'Удобно для студентов: распечатали диплом, помогли с переплётом.', kk: 'Студенттерге ыңғайлы: дипломды шығарып, түптеуге көмектесті.' } },
    { name: 'Марина', rating: 5, text: { ru: 'Быстро сделали фото на документы и ламинирование.', kk: 'Құжатқа фото мен ламинацияны тез жасап берді.' } }
  ]
};

export const i18n = {
  ru: {
    navServices: 'Услуги', navPrices: 'Цены', navBranches: 'Филиалы', navHow: 'Как заказать', navReviews: 'Отзывы', navFaq: 'FAQ', navContacts: 'Контакты',
    orderPrint: 'Заказать печать', whatsapp: 'WhatsApp', sendFile: 'Отправить файл', seeServices: 'Посмотреть услуги',
    heroTitle: 'Печать, фото и полиграфия в Астане - быстро и качественно',
    heroText: 'Отправьте файл онлайн, выберите ближайший филиал и заберите готовый заказ без лишнего ожидания.',
    heroBadge: '9 филиалов в Астане', fast: 'Быстро', quality: 'Качественно', branches: 'Удобные филиалы',
    servicesTitle: 'Услуги NurBaspa', servicesText: 'Самые нужные услуги для студентов, офиса, бизнеса и обычных клиентов.',
    calculatorTitle: 'Калькулятор стоимости', calculatorText: 'Предварительный расчёт. Финальную стоимость менеджер подтвердит после проверки файла.',
    orderTitle: 'Онлайн-заказ', orderText: 'Заполните форму, прикрепите файл - заказ сохранится в админ-панели и откроется WhatsApp с готовым текстом.',
    howTitle: '4 простых шага от файла до готового заказа',
    whyTitle: 'Сервис для студентов, офиса и бизнеса', whyText: 'NurBaspa помогает быстро напечатать документы, подготовить материалы и не терять время в очереди.',
    branchesTitle: 'Филиалы NurBaspa в Астане', branchesText: 'Выберите удобный филиал и откройте маршрут в 2ГИС.',
    faqTitle: 'Частые вопросы', galleryTitle: 'Что можно заказать', reviewsTitle: 'Отзывы клиентов',
    submit: 'Отправить заказ', total: 'Примерная сумма', copies: 'экз.', pages: 'страниц', branch: 'Филиал', service: 'Услуга'
  },
  kk: {
    navServices: 'Қызметтер', navPrices: 'Баға', navBranches: 'Филиалдар', navHow: 'Қалай тапсырыс беру', navReviews: 'Пікірлер', navFaq: 'FAQ', navContacts: 'Байланыс',
    orderPrint: 'Баспаға тапсырыс', whatsapp: 'WhatsApp', sendFile: 'Файл жіберу', seeServices: 'Қызметтерді көру',
    heroTitle: 'Астанада баспа, фото және полиграфия - тез әрі сапалы',
    heroText: 'Файлды онлайн жіберіңіз, жақын филиалды таңдаңыз және дайын тапсырысты кезексіз алыңыз.',
    heroBadge: 'Астанада 9 филиал', fast: 'Тез', quality: 'Сапалы', branches: 'Ыңғайлы филиалдар',
    servicesTitle: 'NurBaspa қызметтері', servicesText: 'Студенттерге, офиске, бизнеске және күнделікті клиенттерге керек қызметтер.',
    calculatorTitle: 'Баға калькуляторы', calculatorText: 'Алдын ала есеп. Соңғы бағаны менеджер файлды тексергеннен кейін нақтылайды.',
    orderTitle: 'Онлайн-тапсырыс', orderText: 'Форманы толтырыңыз, файлды тіркеңіз - тапсырыс админ-панельде сақталып, WhatsApp-та дайын мәтін ашылады.',
    howTitle: 'Файлдан дайын тапсырысқа дейін 4 қадам',
    whyTitle: 'Студенттерге, офиске және бизнеске арналған сервис', whyText: 'NurBaspa құжаттарды тез басып шығаруға, материалдарды дайындауға және кезекте уақыт жоғалтпауға көмектеседі.',
    branchesTitle: 'Астанадағы NurBaspa филиалдары', branchesText: 'Ыңғайлы филиалды таңдап, 2ГИС арқылы маршрут ашыңыз.',
    faqTitle: 'Жиі қойылатын сұрақтар', galleryTitle: 'Не тапсырыс беруге болады', reviewsTitle: 'Клиент пікірлері',
    submit: 'Тапсырысты жіберу', total: 'Шамамен баға', copies: 'дана', pages: 'бет', branch: 'Филиал', service: 'Қызмет'
  }
} satisfies Record<Lang, Record<string, string>>;

export const priceMatrix = {
  paper: {
    A4: { bw: 20, color: 100 },
    A3: { bw: 80, color: 250 },
    A2: { bw: 900, color: 1600 },
    A1: { bw: 1600, color: 2800 }
  },
  lamination: 300,
  binding: 700,
  scan: 100,
  urgentRate: 1.25,
  duplexDiscount: 0.9
} as const;

export function formatPrice(value: number): string {
  return new Intl.NumberFormat('ru-KZ').format(Math.round(value)) + ' ₸';
}

export function getWhatsAppUrl(phone: string, text: string): string {
  return `https://wa.me/${phone}?text=${encodeURIComponent(text)}`;
}

export function safeText(value: unknown): string {
  return String(value ?? '').replace(/[<>]/g, '').trim();
}
