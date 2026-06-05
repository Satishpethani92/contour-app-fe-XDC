class MemoryStorage implements Storage {
  private static _instance: MemoryStorage;

  public length: number;

  private items: Map<string, string>;

  public constructor() {
    this.items = new Map();
    this.length = this.items.size;
  }

  public static get instance(): MemoryStorage {
    if (!MemoryStorage._instance) {
      MemoryStorage._instance = new MemoryStorage();
    }
    return MemoryStorage._instance;
  }

  public clear(): void {
    this.items.clear();
  }

  public getItem(key: string): string | null {
    return this.items.get(key) ?? null;
  }

  public key(index: number): string | null {
    return Array.from(this.items.keys()).find((_, i) => index === i) ?? null;
  }

  public removeItem(key: string): void {
    this.items.delete(key);
  }

  public setItem(key: string, value: string): void {
    this.items.set(key, value);
  }
}

export default MemoryStorage.instance;
