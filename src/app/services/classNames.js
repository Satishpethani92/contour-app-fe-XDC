export function classNames(classNameObject) {
  let type = Object.prototype.toString.call(classNameObject);
  let className = '';

  switch (type) {
    case '[object Object]':
      className = Object.keys(classNameObject)
        .filter(key => !!classNameObject[key])
        .join(' ');
      break;
    case '[object Array]':
      className = classNameObject.join(' ');
      break;
    case '[object String]':
      className = classNameObject;
      break;
    default:
      className = '';
  }

  return className;
}
