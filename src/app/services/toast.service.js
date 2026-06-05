import { get } from 'lodash';
import { $expose } from 'Tools';

class ToastService {
  constructor() {
    this.toasts = new Map();
  }

  success = (text, buttons = [], callback = () => {}) => {
    this.show('is-success', text, buttons, callback);
  };

  info = (text, buttons = [], callback = () => {}) => {
    this.show('is-info', text, buttons, callback);
  };

  warn = (text, buttons = [], callback = () => {}) => {
    this.show('is-warn', text, buttons, callback);
  };

  danger = (text, buttons = [], callback = () => {}) => {
    this.show('is-danger', text, buttons, callback);
  };

  show = (extraClassName, text = '', buttons = []) => {
    this.reset();
    const container = document.getElementById('overlap');
    const classList = ['vt-toast'];
    if (extraClassName) {
      classList.push(extraClassName);
    }

    const toast = document.createElement('div');
    const toastContent = document.createElement('div');
    const toastActions = document.createElement('div');
    const toastClose = document.createElement('div');
    const id = '_' + Date.now() + Math.round(Math.random() * 10000);

    toast.className = classList.join(' ');
    toast.id = id;
    toastContent.className = 'vt-toast-content';
    toastActions.className = 'vt-toast-actions';
    toastClose.className = 'vt-toast-close';

    toastContent.innerText = text;
    toastClose.innerText = '×';

    toastClose.onclick = () => {
      if (container) {
        container.removeChild(toast);
      }
      this.toasts.delete(id);
    };

    buttons.forEach(btn => {
      if (btn.text && btn.callback) {
        const button = document.createElement('button');
        button.className = 'vt-toast-btn';
        button.innerText = btn.text;
        button.dataset.id = id;
        button.onclick = btn.callback;

        toastActions.appendChild(button);
      }
    });

    toast.appendChild(toastContent);
    toast.appendChild(toastActions);
    toast.appendChild(toastClose);

    this.toasts.set(id, toast);

    if (container) {
      container.appendChild(toast);
      setTimeout(() => {
        toast.classList.add('is-show');
      }, 0);
    }
  };

  hide = event => {
    const id = get(event, 'target.dataset.id');
    if (this.toasts.has(id)) {
      const toast = this.toasts.get(id);
      toast.classList.remove('is-show');
      setTimeout(() => {
        const container = document.getElementById('overlap');
        if (container) {
          container.removeChild(toast);
        }
        this.toasts.delete(id);
      }, 300);
    }
  };

  reset = () => {
    const toasts = document.getElementsByClassName('vt-toast');
    const container = document.getElementById('overlap');

    if (container) {
      for (let toast of toasts) {
        container.removeChild(toast);
        this.toasts.delete(toast.id);
      }
    }
  };
}

const toastService = new ToastService();
$expose('toastService', toastService);
export { toastService };
