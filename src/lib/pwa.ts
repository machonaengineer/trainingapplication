export const registerServiceWorker = (): void => {
  if (typeof window === 'undefined') return;
  if (process.env.NODE_ENV !== 'production') return;
  if (!('serviceWorker' in navigator)) return;
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  const swUrl = `${basePath}/sw.js`;
  const scope = `${basePath}/`;
  window.addEventListener('load', () => {
    navigator.serviceWorker
      .register(swUrl, { scope })
      .catch(() => {
        // 失敗してもアプリ動作は継続
      });
  });
};
