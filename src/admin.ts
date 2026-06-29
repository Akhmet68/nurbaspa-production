import { catalog, formatPrice } from './shared.js';

type OrderStatus = 'new' | 'work' | 'ready' | 'done' | 'cancelled';

type AdminOrder = {
  id: string;
  createdAt: string;
  status: OrderStatus;
  name: string;
  phone: string;
  serviceName: string;
  branchName: string;
  paperFormat: string;
  colorMode: string;
  sideMode: string;
  pages: number;
  quantity: number;
  estimatedTotal: number;
  comment: string;
  files: Array<{ name: string; size: number; storedName?: string; url?: string }>;
};

const $ = <T extends Element>(selector: string, root: ParentNode = document): T => {
  const el = root.querySelector<T>(selector);
  if (!el) throw new Error(`Element not found: ${selector}`);
  return el;
};

let token = localStorage.getItem('nurbaspa-admin-token') || 'nurbaspa-admin-2026';
let orders: AdminOrder[] = [];

function statusLabel(status: OrderStatus): string {
  const labels: Record<OrderStatus, string> = {
    new: 'Новый',
    work: 'В работе',
    ready: 'Готов',
    done: 'Выдан',
    cancelled: 'Отменён'
  };
  return labels[status] ?? status;
}

function renderShell(): void {
  ($('#adminToken') as HTMLInputElement).value = token;
  $('#stats').innerHTML = `
    <div class="stat"><strong>${orders.length}</strong><span>Все заявки</span></div>
    <div class="stat"><strong>${orders.filter((order) => order.status === 'new').length}</strong><span>Новые</span></div>
    <div class="stat"><strong>${orders.filter((order) => order.status === 'work').length}</strong><span>В работе</span></div>
    <div class="stat"><strong>${orders.filter((order) => order.status === 'ready').length}</strong><span>Готовые</span></div>
  `;
}

function renderOrders(): void {
  const list = $('#ordersList');
  if (!orders.length) {
    list.innerHTML = '<div class="empty">Пока заявок нет. Отправьте тестовый заказ с сайта.</div>';
    return;
  }

  list.innerHTML = orders.map((order) => `
    <article class="order-card" data-order="${order.id}">
      <div class="order-card__head">
        <div>
          <span class="order-id">${order.id}</span>
          <h2>${order.name} · ${order.serviceName}</h2>
          <p>${new Date(order.createdAt).toLocaleString('ru-KZ')} · ${order.branchName}</p>
        </div>
        <span class="status status--${order.status}">${statusLabel(order.status)}</span>
      </div>
      <div class="order-grid">
        <span><b>Телефон</b>${order.phone}</span>
        <span><b>Формат</b>${order.paperFormat}, ${order.colorMode}, ${order.sideMode}</span>
        <span><b>Объём</b>${order.pages} стр. × ${order.quantity} экз.</span>
        <span><b>Сумма</b>${formatPrice(order.estimatedTotal)}</span>
      </div>
      ${order.comment ? `<p class="comment">${order.comment}</p>` : ''}
      <div class="files">
        ${order.files?.length ? order.files.map((file) => `<a target="_blank" rel="noreferrer" href="${file.url ?? '#'}">${file.name}</a>`).join('') : '<span>Файлы не прикреплены</span>'}
      </div>
      <div class="order-actions">
        ${(['new','work','ready','done','cancelled'] as OrderStatus[]).map((status) => `<button type="button" data-status="${status}" data-id="${order.id}">${statusLabel(status)}</button>`).join('')}
      </div>
    </article>
  `).join('');

  list.querySelectorAll<HTMLButtonElement>('[data-status]').forEach((button) => {
    button.addEventListener('click', () => {
      const id = button.dataset.id;
      const status = button.dataset.status as OrderStatus;
      if (id && status) void updateStatus(id, status);
    });
  });
}

async function loadOrders(): Promise<void> {
  const response = await fetch('/api/orders', { headers: { 'X-Admin-Token': token } });
  if (!response.ok) throw new Error('Неверный токен или сервер недоступен');
  orders = await response.json() as AdminOrder[];
  renderShell();
  renderOrders();
}

async function updateStatus(id: string, status: OrderStatus): Promise<void> {
  const response = await fetch(`/api/orders/${id}/status`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
    body: JSON.stringify({ status })
  });
  if (!response.ok) {
    alert('Не удалось обновить статус');
    return;
  }
  await loadOrders();
}

async function saveCatalog(): Promise<void> {
  const editor = $('#catalogJson') as HTMLTextAreaElement;
  const status = $('#catalogStatus');
  try {
    JSON.parse(editor.value);
  } catch {
    status.textContent = 'Ошибка JSON. Проверьте запятые и кавычки.';
    status.className = 'form-status form-status--error';
    return;
  }

  const response = await fetch('/api/catalog', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', 'X-Admin-Token': token },
    body: editor.value
  });
  status.textContent = response.ok ? 'Каталог сохранён.' : 'Не удалось сохранить каталог.';
  status.className = response.ok ? 'form-status form-status--success' : 'form-status form-status--error';
}

async function loadCatalog(): Promise<void> {
  try {
    const response = await fetch('/api/catalog');
    const data = response.ok ? await response.json() : catalog;
    ($('#catalogJson') as HTMLTextAreaElement).value = JSON.stringify(data, null, 2);
  } catch {
    ($('#catalogJson') as HTMLTextAreaElement).value = JSON.stringify(catalog, null, 2);
  }
}

function bind(): void {
  $('#saveToken').addEventListener('click', () => {
    token = ($('#adminToken') as HTMLInputElement).value.trim();
    localStorage.setItem('nurbaspa-admin-token', token);
    void loadOrders().catch((error: Error) => {
      $('#ordersList').innerHTML = `<div class="empty">${error.message}</div>`;
    });
  });
  $('#refreshOrders').addEventListener('click', () => void loadOrders());
  $('#saveCatalog').addEventListener('click', () => void saveCatalog());
}

bind();
renderShell();
void loadOrders().catch((error: Error) => {
  $('#ordersList').innerHTML = `<div class="empty">${error.message}</div>`;
});
void loadCatalog();
