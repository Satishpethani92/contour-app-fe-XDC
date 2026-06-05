export const Logger = {
  // Custom function, it automatically enlarge the input text
  // NOTE, only the first argument (and it must be a string) will be enlarged.
  // NOTE, the second argument is optional, to set the color as you will.
  highlight: (text, color) => {
    if (window.DEBUG_MODE) {
      console.log(`%c${text}`, `font-size: 20px; color: ${color || 'black'}`);
    }
  },

  group: (...args) => {
    if (window.DEBUG_MODE) {
      console.group(...args);
    }
  },
  groupCollapsed: (...args) => {
    if (window.DEBUG_MODE) {
      console.groupCollapsed(...args);
    }
  },
  groupEnd: (...args) => {
    if (window.DEBUG_MODE) {
      console.groupEnd(...args);
    }
  },
  log: (...args) => {
    if (window.DEBUG_MODE) {
      console.log(...args);
    }
  },
  warn: (...args) => {
    if (window.DEBUG_MODE) {
      console.warn(...args);
    }
  },
  error: (...args) => {
    if (window.DEBUG_MODE) {
      console.error(...args);
    }
  },

  set: (key, value) => {
    if (window.DEBUG_MODE) {
      sessionStorage.setItem(key, value);
      console.log(key, value);
    }
  },
  get: key => {
    if (window.DEBUG_MODE) {
      console.log(sessionStorage.getItem(key));
    }
  }
};
