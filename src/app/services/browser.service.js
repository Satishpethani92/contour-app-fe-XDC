import { $expose } from 'Tools';

class BrowserService {
  scrollToElementId(elementId) {
    const targetSection = document.getElementById(elementId);
    if (targetSection) {
      targetSection.scrollIntoView();
    }
  }

  scrollToTop() {
    window.scrollTo(0, 0);
  }
  scrollTopRef(ref) {
    ref.scrollTo(0, 0);
  }
  scrollToElementByDataLabel(label, offset) {
    const el = document.querySelector(`[data-label="${label}"]`);
    if (el) {
      el.scrollIntoView();
      if (offset) {
        window.scrollBy(0, offset);
      } else {
        window.scrollBy(0, 0);
      }
    }
  }
}

const browserService = new BrowserService();
$expose('browserService', browserService);
export { browserService };
