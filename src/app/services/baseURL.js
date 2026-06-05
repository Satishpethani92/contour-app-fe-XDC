export const baseURL = (() => {
  function getBaseURL() {
    return '/api/v1';
  }
  let baseURL = getBaseURL();
  return baseURL;
})();
