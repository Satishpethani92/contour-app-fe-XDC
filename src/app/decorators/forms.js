import { get, set } from 'lodash';

export function onValueChange(path, value) {
  if (this.state && this.setState && typeof this.setState === 'function') {
    const state = this.state;
    set(state, path, value);
    this.setState(state);
  }
}

export function onInputChange(path, event) {
  if (this.state && this.setState && typeof this.setState === 'function') {
    const state = this.state;
    const value = event.target.value;
    set(state, path, value);
    this.setState(state);
  }
}

export function onCheckboxChange(path, event) {
  if (this.state && this.setState && typeof this.setState === 'function') {
    const collection = new Set(get(this.state, path, []));
    const item = event.target.value;

    if (event.target.checked) {
      collection.add(item);
    } else {
      collection.delete(item);
    }

    const state = set(this.state, path, Array.from(collection));
    this.setState(state);
  }
}
