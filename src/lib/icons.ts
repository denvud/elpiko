// Контурные значки направлений. Каждый предмет задан размерами в условных единицах
// и проецируется в изометрию, поэтому наклон линий у всех значков одинаковый.
// Ближние грани рисуются последними и закрывают дальние цветом подложки (--cf).

type P3 = [number, number, number];
type Shape = { d: string; open?: boolean };

const C = Math.cos(Math.PI / 6), S = 0.5;
const flat = ([x, y, z]: P3) => [(x - y) * C, (x + y) * S - z] as const;

class Drawing {
  shapes: { pts: (readonly [number, number])[]; open?: boolean }[] = [];
  face(...p: P3[]) { this.shapes.push({ pts: p.map(flat) }); return this; }
  line(...p: P3[]) { this.shapes.push({ pts: p.map(flat), open: true }); return this; }
  /** Прямоугольник на плоскости x = const (смотрит вправо от нас) */
  onX(x: number, y0: number, y1: number, z0: number, z1: number) { return this.face([x, y0, z0], [x, y1, z0], [x, y1, z1], [x, y0, z1]); }
  /** Прямоугольник на плоскости y = const (смотрит влево от нас) */
  onY(y: number, x0: number, x1: number, z0: number, z1: number) { return this.face([x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]); }
  box(x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) {
    this.onX(x1, y0, y1, z0, z1).onY(y1, x0, x1, z0, z1);
    return this.face([x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
  }
  /** Вписывает рисунок в квадрат size по центру, по низу */
  fit(size: number, pad: number): Shape[] {
    const all = this.shapes.flatMap((s) => s.pts);
    const xs = all.map((p) => p[0]), ys = all.map((p) => p[1]);
    const x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys);
    const k = Math.min((size - pad * 2) / (x1 - x0), (size - pad * 2) / (y1 - y0));
    const ox = pad, oy = size - pad - (y1 - y0) * k;
    const f = (n: number) => String(Math.round(n * 10) / 10);
    return this.shapes.map(({ pts, open }) => ({
      open,
      d: 'M' + pts.map((p) => f(ox + (p[0] - x0) * k) + ' ' + f(oy + (p[1] - y0) * k)).join('L') + (open ? '' : 'Z'),
    }));
  }
}

const arc = (n: number, fn: (t: number) => P3): P3[] => Array.from({ length: n + 1 }, (_, i) => fn(i / n));

function room() {
  const d = new Drawing(), a = 60, h = 56;
  d.face([0, 0, 0], [a, 0, 0], [a, a, 0], [0, a, 0]);
  for (const x of [15, 30, 45]) d.line([x, 0, 0], [x, a, 0]);
  d.onX(0, 0, a, 0, h).onY(0, 0, a, 0, h);
  d.onX(0, 7, 27, 7, h - 8).onX(0, 34, 54, 7, h - 8);
  d.onY(0, 16, 44, 0, 44).onY(0, 21, 39, 0, 39);
  return d;
}

function chest() {
  const d = new Drawing(), w = 62, t = 30, z = 9, h = 58;
  for (const [x, y] of [[w - 5, 0], [0, t - 5], [w - 5, t - 5]] as const) d.box(x, x + 5, y, y + 5, 0, z);
  d.box(0, w, 0, t, z, h);
  const step = (h - z) / 3;
  for (let i = 0; i < 3; i++) {
    const lo = z + i * step;
    d.onY(t, 5, w - 5, lo + 3.5, lo + step - 2);
    d.line([w / 2 - 6, t, lo + step / 2 + 1], [w / 2 + 6, t, lo + step / 2 + 1]);
  }
  return d.box(-3, w + 3, -3, t + 3, h, h + 4.5);
}

function door() {
  const d = new Drawing(), w = 48, h = 84, leaf = w - 14;
  d.box(0, w, 0, 7, 0, h);
  d.onY(7, 7, w - 7, 0, h - 9);
  d.line([7, 3, 0], [w - 7, 3, 0]);
  d.box(-4, w + 4, -2, 11, h, h + 9);
  // створка открыта на нас под прямым углом
  d.onX(7, 7, 7 + leaf, 0, h - 9);
  d.onX(7, 13, 1 + leaf, 8, 30).onX(7, 13, 1 + leaf, 38, h - 17);
  return d;
}

function stairs() {
  const d = new Drawing(), n = 5, r = 14, u = 12, w = 40, hr = 30;
  // перила у дальнего края, ступени закрывают их низ
  for (let i = 0; i < n; i++) d.line([(i + 0.5) * r, 4, (n - i) * u], [(i + 0.5) * r, 4, (n - i) * u + hr]);
  d.line([0, 4, (n + 0.5) * u + hr], [n * r, 4, 0.5 * u + hr]);
  for (let i = 0; i < n; i++) {
    const x = i * r, z = (n - i) * u;
    d.onX(x + r, 0, w, z - u, z);
    d.face([x, 0, z], [x + r, 0, z], [x + r, w, z], [x, w, z]);
    d.line([(i + 0.5) * r, 4, z], [(i + 0.5) * r, 4, z + hr]);
  }
  const side: P3[] = [[0, w, 0], [0, w, n * u]];
  for (let i = 0; i < n; i++) side.push([(i + 1) * r, w, (n - i) * u], [(i + 1) * r, w, (n - i - 1) * u]);
  return d.face(...side);
}

function boards() {
  const d = new Drawing(), l = 74, w = 34, h = 19;
  const board = (dx: number, z: number, heart: number) => {
    d.box(dx, dx + l, 0, w, z, z + h);
    // годовые кольца на торце: дуги, обрезанные краями доски
    for (const r of [8, 17, 26]) {
      const inside = arc(60, (t) => [dx + l, heart + Math.cos(Math.PI * t) * r, z + Math.sin(Math.PI * t) * r] as P3)
        .map((p) => (p[1] >= 0 && p[1] <= w && p[2] <= z + h ? p : null));
      let run: P3[] = [];
      for (const p of [...inside, null]) {
        if (p) run.push(p);
        else { if (run.length > 2) d.line(...run); run = []; }
      }
    }
  };
  board(-9, 0, 24);
  board(0, h + 3, 11);
  // рисунок волокна на пласти
  const z = 2 * h + 3;
  for (const [y, bow] of [[8, 5], [18, 3], [27, 1]]) d.line(...arc(20, (t) => [l * t, y + bow * Math.sin(t * Math.PI), z] as P3));
  return d;
}

const all = { interery: room, mebel: chest, dveri: door, lestnicy: stairs, otdelka: boards };
export type DirectionIconName = keyof typeof all;
export const ICON = 96;
export const icon = (name: DirectionIconName) => all[name]().fit(ICON, 1.5);
