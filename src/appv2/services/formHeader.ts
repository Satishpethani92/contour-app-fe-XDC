import { Subject } from 'rxjs';
import { $expose } from '../../app/tools';

const fn = () => {};
class FormHeaderService {
  private subject: Subject<any>;

  constructor() {
    this.subject = new Subject();
  }

  setTitle = (title: string, isPrintable = false) => {
    this.subject.next({
      type: 'TITLE',
      data: {
        title,
        isPrintable,
        canSaveDraft: false,
        canCreateMessage: false,
        custom: false,
        customButtons: []
      }
    });
  };

  toggleDraft = (
    canSaveDraft: boolean,
    options = { onDraftSave: fn, onDraftDelete: fn }
  ) => {
    this.subject.next({
      type: 'DRAFT',
      data: {
        canSaveDraft,
        onDraftSave: options.onDraftSave,
        onDraftDelete: options.onDraftDelete
      }
    });
  };

  toggleTemplate = (
    canSaveTemplate: boolean,
    options = { saveTemplate: fn }
  ) => {
    this.subject.next({
      type: 'TEMPLATE',
      data: {
        canSaveTemplate,
        saveTemplate: options.saveTemplate
      }
    });
  };

  enableP2PCreation = (callback: () => void) => {
    this.subject.next({
      type: 'CREATEP2P',
      data: callback
    });
  };

  setPreviousPath = (previousPath: string) => {
    this.subject.next({
      type: 'PREVIOUS_PATH',
      data: {
        previousPath
      }
    });
  };

  dispatch = (type: string, data: any) => {
    this.subject.next({
      type,
      data
    });
  };

  // Didn't do any performance optimization
  addListener = (
    type: string,
    callback: (data: any) => void,
    errorCallback?: (error: any) => void
  ) => {
    this.subject.subscribe(event => {
      if (event.type === type) {
        callback(event.data);
      }
    }, errorCallback);
  };
}

const formHeaderService = new FormHeaderService();
$expose('formHeaderService', formHeaderService);
export { formHeaderService };
