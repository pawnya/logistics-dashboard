# logistics-dashboard

Интерактивная панель управления логистикой для отслеживания заказов и маршрутов доставки. Приложение позволяет просматривать заказы в таблице, фильтровать их и визуализировать маршруты на интерактивной карте.

**[🚀 Попробовать демо](https://rococo-gecko-580e2d.netlify.app/)**

## Технологический стек

- **Vue 3** - progressive framework
- **TypeScript** - type safety
- **Vite** - lightning fast build tool
- **Pinia** - state management
- **Tailwind CSS** - utility-first CSS
- **MapLibre GL** - интерактивные карты
- **Axios** - HTTP client

## Рекомендуемая IDE

[VS Code](https://code.visualstudio.com/) + расширение [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (отключите Vetur).

## Рекомендуемые браузеры

- **Chromium-based** (Chrome, Edge, Brave, Opera)
- **Firefox**

Для лучшего опыта установите [Vue.js devtools](https://devtools.vuejs.org/)

## Быстрый старт

### Установка

```sh
npm install
npm run dev
```

Приложение откроется на http://localhost:5173

## Архитектура проекта

Проект использует Feature-Sliced Design (FSD):

```
src/
├── app/              # Инициализация приложения, провайдеры
├── entities/         # Бизнес-сущности (заказы, API клиент)
├── features/         # Фичи и функциональные модули
│   ├── orders/       # Работа с заказами
│   └── map/          # Интерактивная карта и маршруты
├── pages/            # Корневые страницы приложения
├── shared/           # Общие утилиты, типы, конфиги
│   ├── api/          # API клиент и mock данные
│   ├── data/         # Статические данные
│   ├── lib/          # Общие функции и helpers
│   └── types/        # TypeScript типы
└── widgets/          # Переиспользуемые UI компоненты
```

## Как работает построение маршрута

Процесс

- Выбор заказов - пользователь выбирает 2 заказа в таблице
- Запрос к OSRM - приложение отправляет координаты точек в Open Source Routing Machine API
- Получение маршрута - OSRM возвращает геометрию маршрута (GeoJSON)
- Визуализация - маршрут отображается на карте как линия между выбранными заказами
- Маркеры - на карте отображаются маркеры для каждого выбранного заказа
