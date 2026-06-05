export function parseToSelectOption(input) {
  if (!input) {
    return null;
  }

  let value = input.toUpperCase();
  let label = input.toLowerCase();
  return { label, value };
}

export function parseValidatedBy(validatedBy) {
  if (validatedBy) {
    const status = ['0', '0', '0'];
    const participantSet = new Set();

    if (validatedBy.maker) {
      status[0] = '1';
      participantSet.add(validatedBy.maker);
    }
    if (validatedBy.checker) {
      status[1] = '1';
      participantSet.add(validatedBy.checker);
    }
    if (validatedBy.approvers) {
      status[2] = validatedBy.approvers.length.toString();
      validatedBy.approvers.forEach(approver => {
        participantSet.add(approver);
      });
    }

    const statusCode = status.join('');
    if (statusCode === '111' && participantSet.size === 2) {
      return '112';
    }
    return statusCode;
  } else {
    return '000';
  }
}

export function diffTolerance(oldTolerance, newTolerance) {
  if (!oldTolerance || !newTolerance) {
    return {
      positive: false,
      negative: false
    };
  }

  return {
    positive: oldTolerance[0] !== newTolerance[0],
    negative: oldTolerance[1] !== newTolerance[1]
  };
}

export function beautifyTolerance(toleranceArr) {
  return `(-${toleranceArr[1]}%, +${toleranceArr[0]}%)`;
}

export function flattenDocumentsRequired(populatedDocumentsList) {
  let arr = [],
    set;
  if (
    !populatedDocumentsList &&
    Object.prototype.toString.call(populatedDocumentsList) !== '[object Array]'
  ) {
    arr = [];
  }

  arr = populatedDocumentsList.map(populatedDocument => {
    if (typeof populatedDocument === 'string') {
      return populatedDocument;
    } else if (populatedDocument.documentType) {
      return populatedDocument.documentType;
    }
  });

  set = new Set(arr);
  arr.set = set;

  return arr;
}

export function $expose(key, value) {
  if (window.DEBUG_MODE) {
    window[key] = value;
  }
}

export function filterNumbersOnly(event, wholeNumbersOnly = true) {
  // different behaviour on paste
  const isNotKeyboardEvent = event.type === 'paste' || event.type === 'drop';

  // cancel paste/input if its not a number, allow meta keys to go through
  const value =
    (event.clipboardData && event.clipboardData.getData('Text')) ||
    (event.dataTransfer && event.dataTransfer.getData('Text')) ||
    event.key;
  let currentValueArr = event.target.value.split('');
  currentValueArr.splice(
    event.target.selectionStart,
    event.target.selectionEnd - event.target.selectionStart,
    value
  );
  let futureValue = currentValueArr.join('');

  if (/^\d+\.$/.test(futureValue)) {
    futureValue += '0';
  }

  if (isNaN(futureValue)) {
    event.preventDefault();
    return false;
  }

  // run html validation on paste/input as well
  const minimumValue = +event.target.getAttribute('min');
  const maximumValue = +event.target.getAttribute('max');

  // arbitrary ux decision:
  // - if its a pasted/dropped value and doesn't pass validation, set it to min or max depending where it failed
  // - if its an input through keyboard, we prevent it
  if (event.target.hasAttribute('min') && +futureValue < minimumValue) {
    if (isNotKeyboardEvent) {
      event.target.value = minimumValue;
      event.preventDefault();
      return false;
    }
    // cant do anything for manual input
  }

  if (event.target.hasAttribute('max') && +futureValue > maximumValue) {
    if (isNotKeyboardEvent) event.target.value = maximumValue;
    event.preventDefault();
    return false;
  }

  if (wholeNumbersOnly && !/^[0-9]+$/.test(futureValue)) {
    event.preventDefault();
    return false;
  }

  return true;
}

export function nextDocument(nextTabIndex) {
  const container = document.querySelector(
    '.dp-side-option-body.is-active .dp-side-suboption'
  );
  if (!container) {
    return void 0;
  }
  let redirectToIndex = nextTabIndex;

  if (!redirectToIndex) {
    const tabs = container.querySelector('.dp-side-option-subitem.is-active');
    const currentTabIndex =
      tabs && parseInt(tabs.getAttribute('data-index') ?? 0);
    redirectToIndex = currentTabIndex + 1;
  }

  const nextItem = container.querySelectorAll(
    `[data-index="${redirectToIndex}"]`
  );
  const firstItem = container.querySelector('.dp-side-option-subitem');
  const itemToClick = nextItem.length > 0 ? nextItem[0] : firstItem;
  itemToClick.click();
}

export function reDirectToCoverLetter() {
  const container = document.querySelector(
    '.dp-side-option-body.is-active .dp-side-suboption'
  );
  const editable = container.querySelectorAll(
    '.dp-side-option-subitem.is-editable'
  );
  editable.length > 0 && editable[0].click();
}

export function datify(anything) {
  if (typeof anything === 'number') {
    return new Date(anything);
  } else if (isNaN(Date.parse(anything))) {
    if (/^\d{2}\/\d{2}\/\d{2}$/.test(anything) === true) {
      const ymd = anything.split('/');
      const year = parseInt('20' + ymd[0]);
      const month = parseInt(ymd[1]) - 1;
      const day = parseInt(ymd[2]);
      return new Date(year, month, day);
    }
    return new Date();
  } else if (isNaN(Date.parse(anything)) === false) {
    return new Date(anything);
  } else {
    return new Date();
  }
}

export function toUUID(str) {
  const offset = str.length % 32;
  const string = str + '0'.repeat(offset);
  const groupNumber = string.length / 32;

  let uuid = '';
  for (let i = 0; i < 32; i++) {
    let char = 0;
    for (let group = 0; group < groupNumber; group++) {
      let index = i + group * 32;
      char += string.charCodeAt(index) || 0;
    }
    uuid += (char % 16).toString(16);
    if ([7, 11, 15, 19].includes(i)) {
      uuid += '-';
    }
  }

  return uuid;
}

$expose('nextDocument', nextDocument);
