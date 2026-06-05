import { get, merge } from 'lodash';

export const validateDPFormWithPattern = (data, originalPattern) => {
  let missingItems = [];
  let pattern = merge({}, originalPattern);

  for (let key in pattern) {
    let value = get(data, key);
    value = value ? value.toString() : '';
    let patternOption = pattern[key];

    if (value.length > 0) {
      if (patternOption.rule.test(value) === false) {
        patternOption.hints = 'Invalid value';
        if (patternOption.label) {
          patternOption.hints = patternOption.label + ' is invalid';
        }
      } else {
        patternOption.hints = null;
      }
    } else {
      if (patternOption.optional === false) {
        patternOption.hints = 'This field is required';
        if (patternOption.label) {
          patternOption.hints = patternOption.label + ' is required';
        }
        missingItems.push(key);
      }
    }
  }

  return { pattern, missingItems };
};
