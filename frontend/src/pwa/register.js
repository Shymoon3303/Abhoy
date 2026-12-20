import './status.css';

// Do not register a service worker against Vite's development server.
// This initial implementation intentionally supports root-origin deployment only.
if (import.meta.env.PROD && import.meta.env.BASE_URL === '/' && window.isSecureContext && 'serviceWorker' in navigator) {
  const register = () => navigator.serviceWorker.register('/abhoy-sw.js', {scope:'/', updateViaCache:'none'}).catch(error => {
    console.warn('ABHOY offline fallback unavailable:', error.name);
  });
  if (document.readyState === 'complete') register();
  else window.addEventListener('load', register, {once:true});
}

// No location, login information, directory records or state are persisted here.
// navigator.onLine is a connectivity hint, not proof that the API is reachable.
const status = document.createElement('div');
status.id = 'abhoy-network-status';
status.className = 'abhoy-network-status';
status.setAttribute('role', 'status');
status.setAttribute('aria-live', 'polite');
status.hidden = true;
document.body.prepend(status);
function updateConnectivity() {
  const offline = navigator.onLine === false;
  status.hidden = !offline;
  status.textContent = offline ? 'Offline · Directory information may be unavailable. Reconnect for current information. / অফলাইন · হালনাগাদ তথ্যের জন্য ইন্টারনেট সংযোগ দিন।' : '';
}
window.addEventListener('online', updateConnectivity);
window.addEventListener('offline', updateConnectivity);
updateConnectivity();
