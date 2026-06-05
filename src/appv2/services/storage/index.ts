import memoryStorage from './memory';

export enum ApplicationStorageEnum {
  Local,
  Session,
  Memory
}

class ApplicationStorage {
  private static _instance: ApplicationStorage;

  private storages: Map<ApplicationStorageEnum, Storage>;

  public constructor() {
    this.storages = new Map();
  }

  public static get instance(): ApplicationStorage {
    if (!ApplicationStorage._instance) {
      ApplicationStorage._instance = new ApplicationStorage();
    }
    return ApplicationStorage._instance;
  }

  public get(type: ApplicationStorageEnum): Storage {
    const storage = this.storages.get(type) ?? this.storage(type);

    if (!this.storages.has(type)) {
      this.storages.set(type, storage);
    }

    return storage;
  }

  public delete(type: ApplicationStorageEnum): void {
    this.storages.delete(type);
  }

  /**
   * NOTE: Only removes references to storage objects from memory,
   * does not actually clear any values
   */
  public clear(): void {
    this.storages.clear();
  }

  private storage(type: ApplicationStorageEnum): Storage {
    switch (type) {
      case ApplicationStorageEnum.Memory:
        return memoryStorage;
      case ApplicationStorageEnum.Session:
        return sessionStorage;
      case ApplicationStorageEnum.Local:
      default:
        return localStorage;
    }
  }
}

const instance = ApplicationStorage.instance;
const localAppStorage = instance.get(ApplicationStorageEnum.Local);
const sessionAppStorage = instance.get(ApplicationStorageEnum.Session);
const memoryAppStorage = instance.get(ApplicationStorageEnum.Memory);

export { localAppStorage, sessionAppStorage, memoryAppStorage };

export default instance;
