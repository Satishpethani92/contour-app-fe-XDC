export const isIE = (): boolean => {
  return !!window.navigator.userAgent.match(/MSIE|Trident/);
};

export const customizeApplicationTitle = (baseTitle: string, name: string) => {
  document.title = `${baseTitle} | ${name}`;
};
