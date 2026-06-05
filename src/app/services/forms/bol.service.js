import { BOLPipe } from 'Pipes';

import { FormServiceBase } from './base.service';

export class BOLService extends FormServiceBase {
  /**
   * Initialize populated data for Belero Document Form.
   * @override
   */
  init() {
    this.data = BOLPipe.initForm();
    this.subject.next(this.data);
  }
}
