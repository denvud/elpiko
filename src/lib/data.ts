import projectsJson from '../data/projects.json';
import designersJson from '../data/designers.json';
import studiosJson from '../data/studios.json';
import directionsJson from '../data/directions.json';

export type RowType = 'full' | 'wide' | 'one' | 'pair' | 'three' | 'three-tall' | 'wide-tall' | 'tall-wide';
export interface Project {
  slug: string; title: string; type: 'kv' | 'dom' | 'zd'; works: string[];
  card: { photo: string; alt: string; position?: string; hover?: string };
  seo: { title: string; description: string };
  address?: string; year?: string; items: string; finish?: string; jobs: string; designer: string;
  lead: string; text: string[];
  hero: { photo: string; position?: string };
  rows: { type: RowType; photos: string[] }[];
  captions: Record<string, string>;
  map?: { lat: number; lon: number; label: string }[];
  related: string[];
}
export interface Designer { slug: string; sample?: boolean; name: string; nameTo: string; role: string; studio: string; profile: string; photo: string; text: string; projects: string[]; three?: string[] }
export interface Studio { slug: string; sample?: boolean; name: string; city: string; profile: string; text: string; inStudio: string; toStudio: string }

export const projects = projectsJson as Project[];
export const designers = designersJson as Designer[];
export const studios = studiosJson as Studio[];
export const directions = directionsJson as any[];

const find = <T extends { slug: string }>(list: T[], slug: string, what: string) => {
  const x = list.find((i) => i.slug === slug);
  if (!x) throw new Error(`${what}: нет записи «${slug}»`);
  return x;
};
export const project = (slug: string) => find(projects, slug, 'projects.json');
export const designer = (slug: string) => find(designers, slug, 'designers.json');
export const studio = (slug: string) => find(studios, slug, 'studios.json');
export const countOf = (type: Project['type']) => projects.filter((p) => p.type === type).length;
