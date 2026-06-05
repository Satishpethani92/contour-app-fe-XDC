import { invoicePipe } from 'Pipes';
import { $expose } from 'Tools';

import { FormServiceBase } from './base.service';

class InvoiceService extends FormServiceBase {
  /**
   * @override
   */
  init() {
    this.data = invoicePipe.initForm();
    this.subject.next(this.data);
  }
}

// TODO
// We gonna have to have a DI system.
// In Angular, this is a build-in feature, but in React it's nice to have.
const invoiceService = new InvoiceService();

$expose('invoiceService', invoiceService);

export { invoiceService };
