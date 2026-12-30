// Компания для поиска и нейросетей (schema.org): организация, офис и производство. Стоит на всех страницах, данные берёт из site.json.
// Год основания не указываем, пока его не подтвердит владелец. В sameAs только свои настоящие страницы
import site from '../data/site.json';
import { plain } from './text';

const home = `${site.url}/`;
const id = (name: string) => ({ '@id': `${home}#${name}` });
/** Ссылка на компанию из разметки услуги */
export const org = id('organization');

const phone = site.phone.text.replace(/[()]/g, '');
const place = (key: string, name: string, page: string, p: { address: string; lat: number; lon: number }, street: string, opens: string, closes: string) => ({
  '@type': 'LocalBusiness', ...id(key), name: `${site.name}, ${name}`, url: home + page, telephone: phone, email: site.email, parentOrganization: org,
  address: { '@type': 'PostalAddress', streetAddress: street, addressLocality: 'Санкт-Петербург', addressCountry: 'RU' },
  geo: { '@type': 'GeoCoordinates', latitude: p.lat, longitude: p.lon },
  openingHoursSpecification: { '@type': 'OpeningHoursSpecification', dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'], opens, closes },
});
/** «По будням с 9:00 до 18:00» → ['09:00', '18:00'] */
const hours = (s: string) => {
  const t = [...s.matchAll(/(\d{1,2}):(\d\d)/g)].map((m) => `${m[1].padStart(2, '0')}:${m[2]}`);
  if (t.length !== 2) throw new Error(`site.json: не понял часы работы «${s}»`);
  return t as [string, string];
};
const { office, workshop } = site;

export const company = [
  { '@type': 'Organization', ...org, name: site.name, description: plain(site.about), url: home, logo: `${home}apple-touch-icon.png`, image: `${home}og/index.jpg`,
    telephone: phone, email: site.email, taxID: site.inn, areaServed: 'Санкт-Петербург', sameAs: [site.channel.link],
    address: { '@type': 'PostalAddress', streetAddress: plain(`${office.address}, ${office.place}, ${office.room}`), addressLocality: 'Санкт-Петербург', addressCountry: 'RU' },
    department: [id('office'), id('workshop')] },
  place('office', 'офис', 'kontakty.html', office, plain(`${office.address}, ${office.place}, ${office.room}`), ...hours(office.hours)),
  place('workshop', 'столярная мастерская', 'masterskaya.html', workshop, plain(workshop.address), ...hours(workshop.hours)),
];
