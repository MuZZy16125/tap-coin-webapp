let tg = window.Telegram.WebApp;
tg.expand(); // Разворачиваем на весь экран
tg.enableClosingConfirmation(); // Предупреждение при закрытии

// Элементы интерфейса
const balanceEl = document.getElementById('balance');
const levelEl = document.getElementById('level');
const energyEl = document.getElementById('energy');
const energyFill = document.getElementById('energyFill');

// Состояние игры
let balance = 0;
let level = 1;
let energy = 100;
const MAX_ENERGY = 100;

// Функция обновления UI
function updateUI() {
    balanceEl.textContent = balance;
    levelEl.textContent = level;
    energyEl.textContent = energy;
    energyFill.style.width = (energy / MAX_ENERGY * 100) + '%';
}

// Запрашиваем начальные данные у бота
tg.sendData(JSON.stringify({ action: 'get_balance' }));

// Слушаем ответ от бота (бот отправляет обычное сообщение, но в WebApp оно приходит как событие 'message')
tg.onEvent('message', function(event) {
    try {
        const data = JSON.parse(event.data);
        if (data.balance !== undefined) {
            balance = data.balance;
            level = data.level || 1;
            energy = data.energy || MAX_ENERGY;
            updateUI();
        } else {
            // Если это просто текст (например, ответ на tap)
            console.log('Message from bot:', event.data);
        }
    } catch (e) {
        // Если это не JSON, просто игнорируем
    }
});

// Обработка тапа по монетке
document.getElementById('coin').addEventListener('click', function() {
    if (energy < 1) {
        tg.showAlert('Недостаточно энергии! Подождите немного.');
        return;
    }

    // Уменьшаем энергию и увеличиваем баланс локально для отзывчивости
    energy -= 1;
    balance += level; // награда = уровень
    updateUI();

    // Отправляем данные боту
    tg.sendData(JSON.stringify({
        action: 'tap',
        level: level
    }));
});

// Восстановление энергии со временем
setInterval(() => {
    if (energy < MAX_ENERGY) {
        energy++;
        updateUI();
    }
}, 2000); // каждые 2 секунды

// Инициализация
updateUI();