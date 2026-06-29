import { catalog, formatPrice, getWhatsAppUrl, i18n, priceMatrix, safeText } from './shared.js';
import { initUiMotion, refreshUiMotion } from './ui-motion.js';
const $ = (selector, root = document) => {
    const el = root.querySelector(selector);
    if (!el)
        throw new Error(`Element not found: ${selector}`);
    return el;
};
let currentLang = localStorage.getItem('nurbaspa-lang') ?? 'ru';
if (!['ru', 'kk'].includes(currentLang))
    currentLang = 'ru';
const tr = (key) => i18n[currentLang][key] ?? key;
const serviceName = (service) => service.name[currentLang];
const branchLabel = (branch) => `${branch.address} • ★ ${branch.rating}`;
function renderStaticText() {
    document.documentElement.lang = currentLang === 'kk' ? 'kk' : 'ru';
    document.querySelectorAll('[data-i18n]').forEach((node) => {
        const key = node.dataset.i18n;
        if (key)
            node.textContent = tr(key);
    });
    const langButtons = document.querySelectorAll('[data-lang]');
    langButtons.forEach((btn) => {
        btn.classList.toggle('is-active', btn.dataset.lang === currentLang);
        btn.setAttribute('aria-pressed', String(btn.dataset.lang === currentLang));
    });
}
function renderServices() {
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
    document.querySelectorAll('[data-order-service]').forEach((button) => {
        button.addEventListener('click', () => {
            const serviceId = button.dataset.orderService ?? 'document-print';
            const select = $('#orderService');
            select.value = serviceId;
            $('#order').scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, { passive: true });
    });
}
function renderSelects() {
    const serviceOptions = catalog.services.map((service) => `<option value="${service.id}">${serviceName(service)}</option>`).join('');
    const branchOptions = catalog.branches.map((branch) => `<option value="${branch.id}">${branchLabel(branch)}</option>`).join('');
    ['calcService', 'orderService'].forEach((id) => { $('#' + id).innerHTML = serviceOptions; });
    ['orderBranch', 'calcBranch'].forEach((id) => { $('#' + id).innerHTML = branchOptions; });
}
function renderBranches() {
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
function renderReviews() {
    const wrapper = $('#reviewsGrid');
    wrapper.innerHTML = catalog.reviews.map((review) => `
    <article class="review-card reveal">
      <div class="stars" aria-label="${review.rating} из 5">★★★★★</div>
      <p>“${review.text[currentLang]}”</p>
      <strong>${review.name}</strong>
    </article>
  `).join('');
}
function renderFaq() {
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
function calculateTotal() {
    const format = $('#paperFormat').value;
    const colorMode = $('#colorMode').value;
    const sideMode = $('#sideMode').value;
    const pages = Math.max(1, Number($('#pages').value) || 1);
    const copies = Math.max(1, Number($('#copies').value) || 1);
    const lamination = $('#lamination').checked;
    const binding = $('#binding').checked;
    const urgent = $('#urgent').checked;
    let base = priceMatrix.paper[format][colorMode] * pages * copies;
    if (sideMode === 'duplex')
        base *= priceMatrix.duplexDiscount;
    if (lamination)
        base += priceMatrix.lamination * pages * copies;
    if (binding)
        base += priceMatrix.binding * copies;
    if (urgent)
        base *= priceMatrix.urgentRate;
    return Math.max(0, base);
}
function syncTotal() {
    const total = calculateTotal();
    $('#calcTotal').textContent = formatPrice(total);
    $('#orderEstimate').textContent = formatPrice(total);
}
function initCalculator() {
    const fields = ['paperFormat', 'colorMode', 'sideMode', 'pages', 'copies', 'lamination', 'binding', 'urgent'];
    let raf = 0;
    const requestSync = () => {
        if (raf)
            return;
        raf = requestAnimationFrame(() => {
            raf = 0;
            syncTotal();
        });
    };
    fields.forEach((id) => $('#' + id).addEventListener('input', requestSync, { passive: true }));
    syncTotal();
}
async function readFiles(input) {
    const files = Array.from(input.files ?? []);
    const maxSize = 15 * 1024 * 1024;
    const accepted = files.filter((file) => file.size <= maxSize).slice(0, 5);
    const result = [];
    for (const file of accepted) {
        const dataUrl = await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(String(reader.result));
            reader.onerror = () => reject(new Error(`Не удалось прочитать файл ${file.name}`));
            reader.readAsDataURL(file);
        });
        result.push({ name: file.name, type: file.type || 'application/octet-stream', size: file.size, dataUrl });
    }
    return result;
}
function updateFileLabel() {
    const input = $('#orderFiles');
    const label = $('#fileLabel');
    const files = Array.from(input.files ?? []);
    label.textContent = files.length ? files.map((file) => file.name).join(', ') : 'PDF, DOCX, JPG, PNG до 15 МБ';
}
function buildWhatsAppText(order) {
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
async function submitOrder(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const formData = new FormData(form);
    const serviceId = safeText(formData.get('service')) || 'document-print';
    const branchId = safeText(formData.get('branch')) || catalog.branches[0]?.id || 'omarov';
    const service = catalog.services.find((item) => item.id === serviceId) ?? catalog.services[0];
    const branch = catalog.branches.find((item) => item.id === branchId) ?? catalog.branches[0];
    const fileInput = $('#orderFiles');
    const submit = $('#orderSubmit');
    const status = $('#orderStatus');
    const payload = {
        name: safeText(formData.get('name')),
        phone: safeText(formData.get('phone')),
        serviceId,
        serviceName: serviceName(service),
        branchId,
        branchName: branch.address,
        quantity: Math.max(1, Number($('#copies').value) || 1),
        pages: Math.max(1, Number($('#pages').value) || 1),
        paperFormat: $('#paperFormat').value,
        colorMode: $('#colorMode').value,
        sideMode: $('#sideMode').value,
        contactMethod: safeText(formData.get('contactMethod')) || 'whatsapp',
        lamination: $('#lamination').checked,
        binding: $('#binding').checked,
        urgent: $('#urgent').checked,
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
        if (!response.ok)
            throw new Error('API недоступен');
        const result = await response.json();
        const text = buildWhatsAppText(payload) + `\nНомер заявки: ${result.orderId}`;
        status.textContent = 'Ваш заказ принят. Мы скоро свяжемся с вами.';
        status.className = 'form-status form-status--success';
        form.reset();
        updateFileLabel();
        syncTotal();
        window.open(getWhatsAppUrl(catalog.whatsappPhone, text), '_blank', 'noopener,noreferrer');
    }
    catch (error) {
        const fallbackText = buildWhatsAppText(payload);
        localStorage.setItem('nurbaspa-last-order', JSON.stringify({ ...payload, createdAt: new Date().toISOString() }));
        status.textContent = 'Сервер временно недоступен. Открыл WhatsApp с готовым текстом заказа.';
        status.className = 'form-status form-status--warning';
        window.open(getWhatsAppUrl(catalog.whatsappPhone, fallbackText), '_blank', 'noopener,noreferrer');
    }
    finally {
        submit.disabled = false;
        submit.textContent = tr('submit');
    }
}
function initMenu() {
    const toggle = $('#menuToggle');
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
function initReveal() {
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
function initLazyMap() {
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
function initLanguage() {
    document.querySelectorAll('[data-lang]').forEach((btn) => {
        btn.addEventListener('click', () => {
            const next = btn.dataset.lang;
            if (!['ru', 'kk'].includes(next))
                return;
            currentLang = next;
            localStorage.setItem('nurbaspa-lang', currentLang);
            renderAll();
            syncTotal();
        }, { passive: true });
    });
}
function renderAll() {
    renderStaticText();
    renderServices();
    renderSelects();
    renderBranches();
    renderReviews();
    renderFaq();
    refreshUiMotion();
    initReveal();
}
async function hydrateCatalog() {
    try {
        const response = await fetch('/api/catalog');
        if (!response.ok)
            return;
        const remote = await response.json();
        if (remote?.services?.length && remote?.branches?.length)
            Object.assign(catalog, remote);
    }
    catch {
    }
}
async function init() {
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
