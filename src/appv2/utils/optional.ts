export class Optional<T> {
  private readonly value: T | null;

  private constructor(value: T | null) {
    this.value = value;
  }

  static empty<U>(): Optional<U> {
    return new Optional<U>(null);
  }

  static of<U>(value: NonNullable<U>): Optional<U> {
    return new Optional<U>(value);
  }

  static ofNullable<U>(value: U | null): Optional<U> {
    if (value === null) return Optional.empty();
    else return new Optional<U>(value);
  }

  static zip<U, V, Z>(
    o1: Optional<U>,
    o2: Optional<V>,
    mappingFunction: (a: NonNullable<U>, b: NonNullable<V>) => Z
  ): Optional<Z> {
    if (o1.isPresent() && o2.isPresent()) {
      const newValue = mappingFunction(o1.get(), o2.get());
      if (newValue === null || newValue === undefined) {
        return Optional.empty();
      } else {
        return new Optional(newValue);
      }
    } else {
      return Optional.empty();
    }
  }

  get(): NonNullable<T> {
    if (this.isPresent()) {
      return this.value!;
    } else {
      throw new Error('Optional is empty');
    }
  }

  map<U>(mappingFunction: (a: NonNullable<T>) => U): Optional<U> {
    const value = this.value;
    if (value !== null) {
      const newValue = mappingFunction(value!);
      if (newValue === null || newValue === undefined) {
        return Optional.empty();
      } else {
        return new Optional(newValue);
      }
    } else {
      return Optional.empty();
    }
  }

  with(cb: (a: NonNullable<T>) => void): Optional<T> {
    if (this.value !== null) {
      cb(this.value!);
    }
    return this;
  }

  ifPresent<U>(cb: (a: NonNullable<T>) => U): U | null {
    if (this.value !== null) {
      return cb(this.value!);
    } else {
      return null;
    }
  }

  filter(filter: (a: NonNullable<T>) => boolean): Optional<T> {
    const value = this.value;
    if (value !== null && filter(value!)) {
      return this;
    } else {
      return Optional.empty();
    }
  }

  filterNot(filter: (a: NonNullable<T>) => boolean): Optional<T> {
    const value = this.value;
    if (value !== null && !filter(value!)) {
      return this;
    } else {
      return Optional.empty();
    }
  }

  orElse(alternativeValue: T): T {
    return this.isPresent() ? this.get() : alternativeValue;
  }

  orElseCompute(alternativeValueSupplier: () => T): T {
    return this.isPresent() ? this.get() : alternativeValueSupplier();
  }

  orElseNull(): T | null {
    return this.value;
  }

  isPresent(): boolean {
    return this.value !== null;
  }
}
