import { Subject } from 'rxjs';

export class FormServiceBase {
  constructor() {
    this.subject = new Subject();
    this.init();
  }

  /**
   * Initialize an empty form, give an empty form-needed object
   * @memberof InvoiceService
   */
  init() {
    this.data = {};
    this.subscriber = null;
    this.subject.next(this.data);
  }

  /**
   * Set the form data
   * The difference between "set" and "update" is:
   *      set:    update the entire form data object.
   *      update: update one specific attribute of form data object.
   *
   * @param {*} data
   * @memberof InvoiceService
   */
  set(data) {
    this.data = Object.assign(this.data, data);
    this.subject.next(this.data);
  }

  /**
   * Set one specific property of form data
   * The difference between "set" and "update" is:
   *      set:    update the entire form data object.
   *      update: update one specific attribute of form data object.
   *
   * @param {*} field
   * @param {*} data
   * @memberof InvoiceService
   */
  update(field, data) {
    this.data[field] = data;
    this.subject.next(this.data);
  }

  /**
   * Get the latest form data, objectively.
   * The data will be returned only when this function was called.
   *
   * @returns
   * @memberof InvoiceService
   */
  get() {
    return this.data;
  }

  /**
   * Subscribe the changes of form data, subjectively.
   * The data will be pushed everytime when updates occurred in this form.
   *
   * @param {*} callback
   * @memberof InvoiceService
   */
  subscribe(callback) {
    this.subscriber = this.subject.subscribe(callback);
  }

  unsubscribe() {
    if (this.subscriber) {
      this.subscriber.unsubscribe();
    }
  }
}
