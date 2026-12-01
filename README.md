# LUMEN — Learning Space (PWA)

npm install
npm run dev        # разработка
npm run build      # сборка в dist/ (PWA, работает офлайн)
npm run preview    # проверить сборку

Публикация: папку dist/ можно загрузить на Vercel / Netlify / GitHub Pages — ничего больше не нужно.

Маскот: src/assets/mascot/*.png (позы), настройки -> «Настройки» в приложении
Языки: src/i18n/dict.js (uz, uz-Cyrl автоматически, ru, en, kk, tr)
Данные хранятся в браузере (localStorage); резервная копия — Настройки -> «Сохранить копию»
