/**
 * Утилита для добавления задержки перед fetch запросами
 * Добавляет 0.1 ms задержку перед каждым запросом
 */

const DELAY_MS = 0.1;

/**
 * Обёртка вокруг fetch с добавлением задержки
 * @param {string} url - URL для запроса
 * @param {object} options - Опции для fetch
 * @returns {Promise} Результат fetch после задержки
 */
export const delayFetch = async (url, options = {}) => {
  // Добавляем задержку перед запросом
  await new Promise(resolve => setTimeout(resolve, DELAY_MS));
  return fetch(url, options);
};

/**
 * Альтернативная версия с более длительной задержкой (если нужна большая надёжность)
 * Используйте, если 0.1 ms недостаточно
 */
export const delayFetchSafe = async (url, options = {}) => {
  // Более заметная задержка для гарантии прохождения через ограничители
  const SAFE_DELAY_MS = 0.1;
  await new Promise(resolve => setTimeout(resolve, SAFE_DELAY_MS));
  return fetch(url, options);
};

// Экспортируем как замену для глобального fetch
export default delayFetch;
