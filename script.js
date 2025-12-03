// Основные данные
let appData = { menu: [], orders: [], deliveries: [] };

// Загрузка при старте
window.onload = () => {
    let saved = localStorage.getItem('restaurantData');
    appData = saved ? JSON.parse(saved) : getDefaultData();
    updateAll();
};

function saveData() {
    localStorage.setItem('restaurantData', JSON.stringify(appData));
    showMsg('✅ Данные сохранены');
}

function loadData() {
    let saved = localStorage.getItem('restaurantData');
    if (saved) {
        appData = JSON.parse(saved);
        showMsg('📂 Данные загружены');
    }
    updateAll();
}

// Показ вкладок
function showTab(tab) {
    // Скрыть все
    document.querySelectorAll('.content').forEach(c => c.classList.remove('active'));
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    
    // Показать выбранную
    document.getElementById(tab).classList.add('active');
    event.target.classList.add('active');
    
    // Обновить данные
    if (tab === 'menu') loadMenu();
    if (tab === 'orders') loadOrders();
    if (tab === 'delivery') loadDelivery();
    if (tab === 'stats') loadStats();
}

// Меню
function loadMenu() {
    let html = '';
    appData.menu.forEach(d => {
        html += `
            <div class="dish">
                <h3>${d.name}</h3>
                <p>${d.desc}</p>
                <div class="price">${d.price} ₽</div>
                <div style="margin-top: 10px; display: flex; gap: 5px; flex-wrap: wrap;">
                    <button class="btn btn-small" onclick="editDishName(${d.id})">✏️ Название</button>
                    <button class="btn btn-small" onclick="editDescription('dish', ${d.id})">📝 Описание</button>
                    <button class="btn btn-small" onclick="editPrice(${d.id})">💰 Цена</button>
                    <button class="btn btn-small" onclick="deleteItem('menu', ${d.id})">🗑️</button>
                </div>
            </div>
        `;
    });
    document.getElementById('menuItems').innerHTML = html;
}

function addDish() {
    let name = prompt('🍽️ Название блюда:');
    if (!name) return;
    
    let price = prompt('💰 Цена:');
    if (!price) return;
    
    let id = appData.menu.length > 0 ? Math.max(...appData.menu.map(d => d.id)) + 1 : 1;
    
    appData.menu.push({
        id: id,
        name: name,
        desc: 'Вкусное блюдо',
        price: parseInt(price),
        cat: 'main'
    });
    
    saveData();
    loadMenu();
    showMsg(`🍴 "${name}" добавлено в меню`);
}

// Заказы
function loadOrders() {
    let html = '';
    appData.orders.forEach(o => {
        html += `
            <div class="order">
                <div>
                    <strong>Заказ #${o.id}</strong>
                    <span class="status ${o.status}">${getStatusText(o.status)}</span>
                </div>
                <p>👤 ${o.client}</p>
                <p>📞 ${o.phone}</p>
                <p>💰 ${o.total} ₽</p>
                <div style="margin-top: 10px;">
                    <button class="btn btn-small" onclick="editClient(${o.id})">✏️ Клиент</button>
                    <button class="btn btn-small" onclick="changeStatus(${o.id})">🔄 Статус</button>
                    <button class="btn btn-small" onclick="deleteItem('orders', ${o.id})">🗑️</button>
                </div>
            </div>
        `;
    });
    document.getElementById('ordersList').innerHTML = html;
}

function addOrder() {
    let client = prompt('👤 Имя клиента:');
    if (!client) return;
    
    let phone = prompt('📞 Телефон:');
    if (!phone) return;
    
    let id = appData.orders.length > 0 ? Math.max(...appData.orders.map(o => o.id)) + 1 : 1001;
    
    // Выбираем блюда
    let items = [];
    let total = 0;
    if (appData.menu.length > 0) {
        let count = Math.min(2, appData.menu.length);
        for (let i = 0; i < count; i++) {
            let dish = appData.menu[Math.floor(Math.random() * appData.menu.length)];
            if (dish) {
                items.push(dish.id);
                total += dish.price;
            }
        }
    }
    
    appData.orders.push({
        id: id,
        client: client,
        phone: phone,
        items: items,
        total: total,
        status: 'new',
        time: new Date().toLocaleTimeString()
    });
    
    // Добавляем доставку
    addDelivery(id);
    
    saveData();
    loadOrders();
    showMsg(`📦 Заказ #${id} добавлен`);
}

// Доставка
function loadDelivery() {
    let html = '';
    appData.deliveries.forEach(d => {
        html += `
            <div class="delivery">
                <div>
                    <strong>🚚 Доставка #${d.id}</strong>
                    <span class="status ${d.status}">${d.status}</span>
                </div>
                <p>📦 Заказ: #${d.orderId}</p>
                <p>👤 Курьер: ${d.courier}</p>
                <p>🕐 ${d.time}</p>
                <div style="margin-top: 10px;">
                    <button class="btn btn-small" onclick="editCourier(${d.id})">✏️ Курьер</button>
                    <button class="btn btn-small" onclick="deleteItem('deliveries', ${d.id})">🗑️</button>
                </div>
            </div>
        `;
    });
    document.getElementById('deliveryList').innerHTML = html;
}

function addDelivery(orderId = null) {
    let id = appData.deliveries.length > 0 ? Math.max(...appData.deliveries.map(d => d.id)) + 1 : 2001;
    
    let order = orderId ? appData.orders.find(o => o.id === orderId) : appData.orders[0];
    
    appData.deliveries.push({
        id: id,
        orderId: order ? order.id : id,
        courier: 'Курьер ' + id,
        status: 'waiting',
        time: new Date().toLocaleTimeString()
    });
    
    saveData();
    loadDelivery();
}

// Редактирование описания блюда
function editDescription(type, id) {
    let item;
    
    if (type === 'dish') {
        item = appData.menu.find(d => d.id === id);
        if (!item) return;
        
        let newDesc = prompt('Введите новое описание:', item.desc);
        if (newDesc !== null) {
            item.desc = newDesc;
            saveData();
            loadMenu();
            showMsg('📝 Описание обновлено');
        }
    }
}

// Редактирование имени блюда
function editDishName(id) {
    let dish = appData.menu.find(d => d.id === id);
    if (!dish) return;
    
    let newName = prompt('Введите новое название:', dish.name);
    if (newName !== null) {
        let oldName = dish.name;
        dish.name = newName;
        saveData();
        loadMenu();
        showMsg(`🍽️ "${oldName}" → "${newName}"`);
    }
}

// Редактирование цены
function editPrice(id) {
    let dish = appData.menu.find(d => d.id === id);
    if (!dish) return;
    
    let newPrice = prompt('Введите новую цену:', dish.price);
    if (newPrice !== null && !isNaN(newPrice)) {
        dish.price = parseInt(newPrice);
        saveData();
        loadMenu();
        showMsg('💰 Цена изменена');
    }
}

// Редактирование клиента
function editClient(id) {
    let order = appData.orders.find(o => o.id === id);
    if (!order) return;
    
    let newName = prompt('Введите новое имя клиента:', order.client);
    if (newName !== null) {
        order.client = newName;
        saveData();
        loadOrders();
        showMsg('👤 Имя изменено');
    }
}

// Редактирование курьера
function editCourier(id) {
    let delivery = appData.deliveries.find(d => d.id === id);
    if (!delivery) return;
    
    let newCourier = prompt('Введите нового курьера:', delivery.courier);
    if (newCourier !== null) {
        delivery.courier = newCourier;
        saveData();
        loadDelivery();
        showMsg('🚚 Курьер изменен');
    }
}

// Изменение статуса
function changeStatus(orderId) {
    let order = appData.orders.find(o => o.id === orderId);
    if (!order) return;
    
    let statuses = ['new', 'preparing', 'ready', 'delivered'];
    let index = statuses.indexOf(order.status);
    let next = (index + 1) % statuses.length;
    
    order.status = statuses[next];
    saveData();
    loadOrders();
}

// Удаление
function deleteItem(type, id) {
    if (!confirm('Удалить?')) return;
    
    if (type === 'menu') {
        appData.menu = appData.menu.filter(d => d.id !== id);
    } else if (type === 'orders') {
        appData.deliveries = appData.deliveries.filter(d => d.orderId !== id);
        appData.orders = appData.orders.filter(o => o.id !== id);
    } else if (type === 'deliveries') {
        appData.deliveries = appData.deliveries.filter(d => d.id !== id);
    }
    
    saveData();
    updateAll();
}

// Статистика
function loadStats() {
    document.getElementById('totalDishes').textContent = appData.menu.length;
    document.getElementById('activeOrders').textContent = appData.orders.length;
    document.getElementById('deliveriesCount').textContent = appData.deliveries.length;
    
    let revenue = appData.orders.reduce((sum, order) => sum + order.total, 0);
    document.getElementById('revenue').textContent = revenue + ' ₽';
}

// Обновление
function updateAll() {
    loadMenu();
    loadOrders();
    loadDelivery();
    loadStats();
}

// Экспорт
function exportJSON() {
    let data = JSON.stringify(appData, null, 2);
    let blob = new Blob([data], {type: 'application/json'});
    let url = URL.createObjectURL(blob);
    let a = document.createElement('a');
    a.href = url;
    a.download = 'restaurant_data.json';
    a.click();
    showMsg('📥 JSON скачан');
}

// Утилиты
function getDefaultData() {
    return {
        menu: [
            {id: 1, name: "Борщ", desc: "Со сметаной", price: 350, cat: "first"},
            {id: 2, name: "Стейк", desc: "Говяжий", price: 650, cat: "main"},
            {id: 3, name: "Пицца", desc: "Маргарита", price: 450, cat: "main"}
        ],
        orders: [
            {id: 1001, client: "Иванов", phone: "89123456789", 
             items: [1, 2], total: 1000, status: "new", time: "12:30"}
        ],
        deliveries: [
            {id: 2001, orderId: 1001, courier: "Алексей",
             status: "waiting", time: "13:00"}
        ]
    };
}

function getStatusText(status) {
    return {
        'new': 'Новый',
        'preparing': 'Готовится',
        'ready': 'Готов',
        'delivered': 'Доставлен'
    }[status] || status;
}

function showMsg(text) {
    let msg = document.createElement('div');
    msg.textContent = text;
    msg.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: #4ecdc4;
        color: white;
        padding: 15px 25px;
        border-radius: 10px;
        z-index: 1000;
        box-shadow: 0 5px 15px rgba(0,0,0,0.2);
    `;
    document.body.appendChild(msg);
    
    setTimeout(() => msg.remove(), 3000);
}