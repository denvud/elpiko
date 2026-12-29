/** В данных знак ~ означает неразрывный пробел: «в~доме», «30~000~₽». */
export const nb = (s = '') => s.replaceAll('~', '\u00a0');

/** Текст без тегов и неразрывных пробелов: для заголовка вкладки, описания, разметки для поиска. */
export const plain = (s = '') =>
  s.replace(/<[^>]+>/g, '').replace(/[~\u00a0]/g, ' ').replaceAll('\u2060', '').replace(/\s+/g, ' ').trim();

export const plural = (n: number, one: string, few: string, many: string) => {
  const a = n % 10, b = n % 100;
  return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
};
export const countProjects = (n: number) => `${n}\u00a0${plural(n, 'проект', 'проекта', 'проектов')}`;
