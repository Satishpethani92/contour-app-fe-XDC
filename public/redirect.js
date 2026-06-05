const csrftoken = (document.querySelector("input[name='csrf']") || {}).value;
if (csrftoken) {
  window.localStorage.setItem('csrftoken', csrftoken);
}

const principal = (document.querySelector("input[name='principal']") || {})
  .value;
if (principal) {
  window.localStorage.setItem('principal', principal);
}

let route = window.localStorage.getItem('route') ?? '/ui/login';
window.localStorage.removeItem('route');

const msgId = (document.querySelector("input[name='msgId']") || {}).value;
if (msgId) {
  route += `?msgId=${msgId}`;
}

window.location.replace(`${window.location.origin}${route}`);
