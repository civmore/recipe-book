// Подключает проверки вида expect(element).toBeVisible() для тестов компонентов.
import '@testing-library/jest-dom/vitest'

// В jsdom нет window.matchMedia, а App.jsx использует его для выбора раскладки.
if (typeof window !== 'undefined' && !window.matchMedia) {
  window.matchMedia = (query) => ({
    matches: false,
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })
}
