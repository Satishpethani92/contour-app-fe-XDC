export function stitchUrl<P extends object = object>(
  template: string,
  params?: P
) {
  if (!params) {
    return template;
  }
  return Object.entries(params).reduce(
    (url, [key, value]) =>
      url.replace(`{{${key.toLowerCase()}}}`, value.toString()),
    template
  );
}

export function makeUrlBuilder(
  urlFragments: TemplateStringsArray,
  ...keys: string[]
) {
  return (params?: { [key: string]: any }): string =>
    params && keys.length > 0
      ? keys.reduce(
          (url, key, index) =>
            url +
            (params[key]
              ? params[key].toString()
              : key.indexOf('/') === 0
              ? key
              : '') +
            urlFragments[index + 1],
          urlFragments[0]
        )
      : urlFragments[0];
}

export default makeUrlBuilder;
