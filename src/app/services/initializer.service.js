import { nameParser, definitionsPipe } from 'Pipes';
import { userService } from 'Services';

import i18n from '../i18n';

class InitializerService {
  init() {
    // init them at application launch as they are used virtually everywhere
    if (userService.isLoggedIn()) {
      const partyDisplayName = userService.getPartyDisplayName();
      if (partyDisplayName) {
        document.title = `${i18n.t('common.label.contour', {
          productName: process.env.PRODUCT_NAME
        })} | ${partyDisplayName}`;
      }

      return Promise.all([
        nameParser.getActiveParties(),
        definitionsPipe.getDefinitions()
      ]);
    }

    return Promise.resolve(true);
  }
}
export const initializerService = new InitializerService();
