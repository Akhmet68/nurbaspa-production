import { catalog, formatPrice, getWhatsAppUrl, i18n, priceMatrix, safeText, type Branch, type Lang, type Service } from './shared.js';
import { initUiMotion, refreshUiMotion } from './ui-motion.js';

type OrderPayload = {
  name: string;
  phone: string;
  serviceId: string;
  serviceName: string;
  branchId: string;
  branchName: string;
  quantity: number;
  pages: number;
  paperFormat: keyof typeof priceMatrix.paper;
  colorMode: 'bw' | 'color';
  sideMode: 'single' | 'duplex';
  contactMethod: 'whatsapp' | 'call';
  lamination: boolean;
  binding: boolean;
  urgent: boolean;
  comment: string;
  estimatedTotal: number;
  files: Array<{ name: string; type: string; size: number; dataUrl: string }>;
};

const $ = <T extends Element>(selector: string, root: ParentNode = document): T => {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Element not found: ${selector}`);
  return el;
};

let currentLang: Lang = (localStorage.getItem('nurbaspa-lang') as Lang | null) ?? 'ru';
if (!['ru', 'kk'].includes(currentLang)) currentLang = 'ru';

const tr = (key: string): string => (i18n[currentLang] as Record<string, string>)[key] ?? key;
const serviceName = (service: Service): string => service.name[currentLang];
const branchLabel = (branch: Branch): string => `${branch.address} • ★ ${branch.rating}`;

function renderStaticText(): void {
  document.documentElement.lang = currentLang === 'kk' ? 'kk' : 'ru';
  document.querySelectorAll<HTMLElement>('[data-i18n]').forEach((node) => {
    const key = node.dataset.i18n;
    if (key) node.textContent = tr(key);
  });
  const langButtons = document.querySelectorAll<HTMLButtonElement>('[data-lang]');
  langButtons.forEach((btn) => {
    btn.classList.toggle('is-active', btn.dataset.lang === currentLang);
    btn.setAttribute('aria-pressed', String(btn.dataset.lang === currentLang));
  });
}

function renderServices(): void {
  const grid = $('#servicesGrid');
  grid.innerHTML = catalog.services.map((service) => `
    <article class="service-card reveal" data-service-card="${service.id}">
      <div class="service-card__top">
        <span class="service-card__icon" aria-hidden="true">${service.icon}</span>
        ${service.popular ? '<span class="pill">Top</span>' : ''}
      </div>
      <h3>${serviceName(service)}</h3>
      <p>${service.description[currentLang]}</p>
      <div class="service-card__bottom">
        <strong>от ${formatPrice(service.from)}</strong>
        <span>${service.unit[currentLang]}</span>
      </div>
      <button class="link-button" type="button" data-order-service="${service.id}">Заказать</button>
    </article>
  `).join('');

  document.querySelectorAll<HTMLButtonElement>('[data-order-service]').forEach((button) => {
    button.addEventListener('click', () => {
      const serviceId = button.dataset.orderService ?? 'document-print';
      const select = $('#orderService') as HTMLSelectElement;
      select.value = serviceId;
      $('#order').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, { passive: true });
  });
}

function renderSelects(): void {
  const serviceOptions = catalog.services.map((service) => `<option value="${service.id}">${serviceName(service)}</option>`).join('');
  const branchOptions = catalog.branches.map((branch) => `<option value="${branch.id}">${branchLabel(branch)}</option>`).join('');

  ['calcService', 'orderService'].forEach((id) => { ($('#' + id) as HTMLSelectElement).innerHTML = serviceOptions; });
  ['orderBranch', 'calcBranch'].forEach((id) => { ($('#' + id) as HTMLSelectElement).innerHTML = branchOptions; });
}

function renderBranches(): void {
  const list = $('#branchesGrid');
  list.innerHTML = catalog.branches.map((branch) => `
    <article class="branch-card reveal">
      <div>
        <h3>${branch.name}</h3>
        <p>${branch.address}</p>
      </div>
      <div class="branch-card__meta">
        <span>★ ${branch.rating}</span>
        <span>${branch.reviews} оценок</span>
        <span>${branch.hours}</span>
      </div>
      <div class="branch-card__actions">
        <a class="button button--ghost" target="_blank" rel="noreferrer" href="${branch.mapUrl}">Маршрут 2ГИС</a>
        <a class="button button--soft" target="_blank" rel="noreferrer" href="${getWhatsAppUrl(catalog.whatsappPhone, `Здравствуйте! Хочу заказать печать в филиале: ${branch.address}`)}">WhatsApp</a>
      </div>
    </article>
  `).join('');
}

function renderReviews(): void {
  const wrapper = $('#reviewsGrid');
  wrapper.innerHTML = catalog.reviews.map((review) => `
    <article class="review-card reveal">
      <div class="stars" aria-label="${review.rating} из 5">★★★★★</div>
      <p>“${review.text[currentLang]}”</p>
      <strong>${review.name}</strong>
    </article>
  `).join('');
}

function renderFaq(): void {
  const faqs = currentLang === 'ru'
    ? [
        ['Можно ли отправить файл заранее?', 'Да. Отправьте файл через форму или WhatsApp, менеджер проверит файл и уточнит стоимость.'],
        ['Сколько занимает печать?', 'Обычные документы печатаются быстро, сроки по большим тиражам и широкому формату уточняются после проверки файла.'],
        ['Делаете ли фото на документы?', 'Да, NurBaspa указана в 2ГИС также в категории “Фото на документы”.'],
        ['Можно ли срочно распечатать диплом или курсовую?', 'Да, выберите услугу “Срочная печать” и ближайший филиал.'],
        ['Можно ли оплатить QR-кодом?', 'Да, в карточке указана оплата по QR-коду.'],
        ['Есть ли доставка?', 'В 2ГИС для NurBaspa указан пункт “Доставка”.']
      ]
    : [
        ['Файлды алдын ала жіберуге бола ма?', 'Иә. Форма немесе WhatsApp арқылы жіберіңіз, менеджер файлды тексеріп, бағасын нақтылайды.'],
        ['Басып шығару қанша уақыт алады?', 'Қарапайым құжаттар тез дайындалады, үлкен тираж және үлкен формат уақыты файл тексерілгеннен кейін айтылады.'],
        ['Құжатқа фото жасайсыздар ма?', 'Иә, NurBaspa 2ГИС-те “Фото на документы” санатында көрсетілген.'],
        ['Диплом немесе курстықты шұғыл шығаруға бола ма?', 'Иә, “Шұғыл баспа” қызметін және жақын филиалды таңдаңыз.'],
        ['QR арқылы төлеуге бола ма?', 'Иә, карточкада QR-код арқылы төлем көрсетілген.'],
        ['Жеткізу бар ма?', '2ГИС карточкасында NurBaspa үшін “Доставка” пункті көрсетілген.']
      ];

  $('#faqList').innerHTML = faqs.map(([question, answer], index) => `
    <details class="faq-item reveal" ${index === 0 ? 'open' : ''}>
      <summary>${question}</summary>
      <p>${answer}</p>
    </details>
  `).join('');
}

function calculateTotal(): number {
  const format = ($('#paperFormat') as HTMLSelectElement).value as keyof typeof priceMatrix.paper;
  const colorMode = ($('#colorMode') as HTMLSelectElement).value as 'bw' | 'color';
  const sideMode = ($('#sideMode') as HTMLSelectElement).value as 'single' | 'duplex';
  const pages = Math.max(1, Number(($('#pages') as HTMLInputElement).value) || 1);
  const copies = Math.max(1, Number(($('#copies') as HTMLInputElement).value) || 1);
  const lamination = ($('#lamination') as HTMLInputElement).checked;
  const binding = ($('#binding') as HTMLInputElement).checked;
  const urgent = ($('#urgent') as HTMLInputElement).checked;

  let base = priceMatrix.paper[format][colorMode] * pages * copies;
  if (sideMode === 'duplex') base *= priceMatrix.duplexDiscount;
  if (lamination) base += priceMatrix.lamination * pages * copies;
  if (binding) base += priceMatrix.binding * copies;
  if (urgent) base *= priceMatrix.urgentRate;
  return Math.max(0, base);
}

function syncTotal(): void {
  const total = calculateTotal();
  $('#calcTotal').textContent = formatPrice(total);
  $('#orderEstimate').textContent = formatPrice(total);
}

function initCalculator(): void {
  const fields = ['paperFormat', 'colorMode', 'sideMode', 'pages', 'copies', 'lamination', 'binding', 'urgent'];
  let raf = 0;
  const requestSync = () => {
    if (raf) return;
    raf = requestAnimationFrame(() => {
      raf = 0;
      syncTotal();
    });
  };
  fields.forEach((id) => $('#' + id).addEventListener('input', requestSync, { passive: true }));
  syncTotal();
}

async function readFiles(input: HTMLInputElement): Promise<OrderPayload['files']> {
  const files = Array.from(input.files ?? []);
  const maxSize = 15 * 1024 * 1024;
  const accepted = files.filter((file) => file.size <= maxSize).slice(0, 5);
  const result: OrderPayload['files'] = [];

  for (const file of accepted) {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error(`Не удалось прочитать файл ${file.name}`));
      reader.readAsDataURL(file);
    });
    result.push({ name: file.name, type: file.type || 'application/octet-stream', size: file.size, dataUrl });
  }

  return result;
}

function updateFileLabel(): void {
  const input = $('#orderFiles') as HTMLInputElement;
  const label = $('#fileLabel');
  const files = Array.from(input.files ?? []);
  label.textContent = files.length ? files.map((file) => file.name).join(', ') : 'PDF, DOCX, JPG, PNG до 15 МБ';
}

function buildWhatsAppText(order: OrderPayload): string {
  return [
    'Здравствуйте! Хочу оформить заказ в NurBaspa.',
    `Имя: ${order.name}`,
    `Телефон: ${order.phone}`,
    `Услуга: ${order.serviceName}`,
    `Филиал: ${order.branchName}`,
    `Формат: ${order.paperFormat}, ${order.colorMode === 'color' ? 'цветная' : 'ч/б'}, ${order.sideMode === 'duplex' ? 'двусторонняя' : 'односторонняя'}`,
    `Страницы: ${order.pages}, экземпляры: ${order.quantity}`,
    `Дополнительно: ${[order.lamination && 'ламинирование', order.binding && 'переплёт', order.urgent && 'срочно'].filter(Boolean).join(', ') || 'нет'}`,
    `Примерная сумма: ${formatPrice(order.estimatedTotal)}`,
    order.comment ? `Комментарий: ${order.comment}` : '',
    order.files.length ? `Файлы: ${order.files.map((file) => file.name).join(', ')}` : 'Файл прикреплю отдельно'
  ].filter(Boolean).join('\n');
}

async function submitOrder(event: Event): Promise<void> {
  event.preventDefault();
  const form = event.currentTarget as HTMLFormElement;
  const formData = new FormData(form);
  const serviceId = safeText(formData.get('service')) || 'document-print';
  const branchId = safeText(formData.get('branch')) || catalog.branches[0]?.id || 'omarov';
  const service = catalog.services.find((item) => item.id === serviceId) ?? catalog.services[0]!;
  const branch = catalog.branches.find((item) => item.id === branchId) ?? catalog.branches[0]!;
  const fileInput = $('#orderFiles') as HTMLInputElement;
  const submit = $('#orderSubmit') as HTMLButtonElement;
  const status = $('#orderStatus');

  const payload: OrderPayload = {
    name: safeText(formData.get('name')),
    phone: safeText(formData.get('phone')),
    serviceId,
    serviceName: serviceName(service),
    branchId,
    branchName: branch.address,
    quantity: Math.max(1, Number(($('#copies') as HTMLInputElement).value) || 1),
    pages: Math.max(1, Number(($('#pages') as HTMLInputElement).value) || 1),
    paperFormat: (($('#paperFormat') as HTMLSelectElement).value as keyof typeof priceMatrix.paper),
    colorMode: (($('#colorMode') as HTMLSelectElement).value as 'bw' | 'color'),
    sideMode: (($('#sideMode') as HTMLSelectElement).value as 'single' | 'duplex'),
    contactMethod: (safeText(formData.get('contactMethod')) as 'whatsapp' | 'call') || 'whatsapp',
    lamination: ($('#lamination') as HTMLInputElement).checked,
    binding: ($('#binding') as HTMLInputElement).checked,
    urgent: ($('#urgent') as HTMLInputElement).checked,
    comment: safeText(formData.get('comment')),
    estimatedTotal: calculateTotal(),
    files: await readFiles(fileInput)
  };

  if (!payload.name || !payload.phone) {
    status.textContent = 'Заполните имя и телефон.';
    status.className = 'form-status form-status--error';
    return;
  }

  submit.disabled = true;
  submit.textContent = 'Отправляем…';
  status.textContent = '';

  try {
    const response = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (!response.ok) throw new Error('API недоступен');

    const result = await response.json() as { orderId: string };
    const text = buildWhatsAppText(payload) + `\nНомер заявки: ${result.orderId}`;
    status.textContent = 'Ваш заказ принят. Мы скоро свяжемся с вами.';
    status.className = 'form-status form-status--success';
    form.reset();
    updateFileLabel();
    syncTotal();
    window.open(getWhatsAppUrl(catalog.whatsappPhone, text), '_blank', 'noopener,noreferrer');
  } catch (error) {
    const fallbackText = buildWhatsAppText(payload);
    localStorage.setItem('nurbaspa-last-order', JSON.stringify({ ...payload, createdAt: new Date().toISOString() }));
    status.textContent = 'Сервер временно недоступен. Открыл WhatsApp с готовым текстом заказа.';
    status.className = 'form-status form-status--warning';
    window.open(getWhatsAppUrl(catalog.whatsappPhone, fallbackText), '_blank', 'noopener,noreferrer');
  } finally {
    submit.disabled = false;
    submit.textContent = tr('submit');
  }
}

function initMenu(): void {
  const toggle = $('#menuToggle') as HTMLButtonElement;
  const nav = $('#siteNav');
  toggle.addEventListener('click', () => {
    const open = toggle.getAttribute('aria-expanded') === 'true';
    toggle.setAttribute('aria-expanded', String(!open));
    nav.classList.toggle('is-open', !open);
  });

  nav.querySelectorAll('a').forEach((link) => link.addEventListener('click', () => {
    toggle.setAttribute('aria-expanded', 'false');
    nav.classList.remove('is-open');
  }, { passive: true }));
}

function initReveal(): void {
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduced || !('IntersectionObserver' in window)) {
    document.querySelectorAll('.reveal').forEach((el) => el.classList.add('is-visible'));
    return;
  }
  const io = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      }
    });
  }, { rootMargin: '80px 0px', threshold: 0.08 });
  document.querySelectorAll('.reveal').forEach((el) => io.observe(el));
}

function initLazyMap(): void {
  const map = $('#mapPlaceholder');
  const load = () => {
    map.classList.add('is-ready');
    map.innerHTML = `
      <div class="map-card__content">
        <strong>NurBaspa на 2ГИС</strong>
        <p>Карта не грузится автоматически, чтобы сайт оставался быстрым на мобильном интернете.</p>
        <a class="button button--primary" target="_blank" rel="noreferrer" href="https://2gis.kz/astana/branches/70000001069895532">Открыть все филиалы</a>
      </div>
    `;
  };

  if (!('IntersectionObserver' in window)) {
    load();
    return;
  }
  const io = new IntersectionObserver((entries, observer) => {
    if (entries.some((entry) => entry.isIntersecting)) {
      load();
      observer.disconnect();
    }
  }, { rootMargin: '240px 0px' });
  io.observe(map);
}

function initLanguage(): void {
  document.querySelectorAll<HTMLButtonElement>('[data-lang]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const next = btn.dataset.lang as Lang;
      if (!['ru', 'kk'].includes(next)) return;
      currentLang = next;
      localStorage.setItem('nurbaspa-lang', currentLang);
      renderAll();
      syncTotal();
    }, { passive: true });
  });
}

function renderAll(): void {
  renderStaticText();
  renderServices();
  renderSelects();
  renderBranches();
  renderReviews();
  renderFaq();
  refreshUiMotion();
  initReveal();
}

async function hydrateCatalog(): Promise<void> {
  try {
    const response = await fetch('/api/catalog');
    if (!response.ok) return;
    const remote = await response.json() as typeof catalog;
    if (remote?.services?.length && remote?.branches?.length) Object.assign(catalog, remote);
  } catch {
    // Static hosting fallback: built-in catalog stays active.
  }
}

async function init(): Promise<void> {
  await hydrateCatalog();
  renderAll();
  initUiMotion();
  initMenu();
  initLanguage();
  initCalculator();
  initLazyMap();
  $('#orderFiles').addEventListener('change', updateFileLabel);
  $('#orderForm').addEventListener('submit', (event) => { void submitOrder(event); });
  $('#calculatorForm').addEventListener('submit', (event) => {
    event.preventDefault();
    $('#order').scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}

void init();
