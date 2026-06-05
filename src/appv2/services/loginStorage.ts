import { Values } from 'src/types';
import { localAppStorage, sessionAppStorage } from './storage';

export const LoginStorage = {
  admin: 'admin',
  approver: 'approver',
  checker: 'checker',
  clientAuthzEditing: 'clientAuthzEditing',
  csrftoken: 'csrftoken',
  maker: 'maker',
  mfaStatus: 'mfaStatus',
  roleEditing: 'roleEditing',
  scopedId: 'scopedId',
  superAdmin: 'superAdmin',
  userEditing: 'userEditing',
  essDocsUsername: 'essDocsUsername',
  id: 'id'
} as const;

export type LoginStorageField = Values<typeof LoginStorage>;

/** @todo convert the class to use MemoryStorage, require effort to check references. */
class LoginStorageService {
  private static serviceInstance: LoginStorageService;

  private store: Storage;

  public constructor(longTerm?: boolean) {
    this.store = longTerm ? localAppStorage : sessionAppStorage;
  }

  public static get instance() {
    if (!LoginStorageService.serviceInstance) {
      LoginStorageService.serviceInstance = new LoginStorageService(false);
    }
    return LoginStorageService.serviceInstance;
  }

  public read = (field: LoginStorageField) =>
    this.store.getItem(LoginStorage[field]);

  public write = (field: LoginStorageField, value: string) =>
    this.store.setItem(LoginStorage[field], value);

  public remove = (field: LoginStorageField) =>
    this.store.removeItem(LoginStorage[field]);

  public clear = () =>
    Object.values(LoginStorage).forEach(x => this.store.removeItem(x));
}

export default LoginStorageService.instance;
