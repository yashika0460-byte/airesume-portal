(() => {
  const isLocalFile = window.location.protocol === "file:";
  const isBackendOrigin = window.location.origin === "http://localhost:5000" || window.location.origin === "http://127.0.0.1:5000";

  const apiBaseUrl = isLocalFile || !isBackendOrigin
    ? "http://localhost:5000"
    : "";

  window.buildApiUrl = function buildApiUrl(path) {
    return `${apiBaseUrl}${path}`;
  };

  window.getApiBaseUrl = function getApiBaseUrl() {
    return apiBaseUrl || window.location.origin;
  };
})();
