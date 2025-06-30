// Utility to get or create a unique device ID for this browser
export function getOrCreateDeviceId() {
  let deviceId = localStorage.getItem("deviceId");
  if (!deviceId) {
    if (window.crypto && window.crypto.randomUUID) {
      deviceId = window.crypto.randomUUID();
    } else {
      // Fallback for older browsers
      deviceId = Math.random().toString(36).substr(2, 16) + Date.now();
    }
    localStorage.setItem("deviceId", deviceId);
  }
  return deviceId;
}
