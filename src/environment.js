const isProd = window.location.hostname === "noteddev.objectif.solutions";
export const environment = {
  apiUrl: isProd
    ? "https://noteddevapi.objectif.solutions"
    : "http://localhost:8001",
};
