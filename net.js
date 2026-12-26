// Bộ máy tính IPv4 dùng chung cho cả trang. Không đụng tới giao diện nên có thể kiểm thử riêng bằng Node.
const Net = {
  parse(s) {
    const m = String(s).trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
    if (!m) return null;
    const o = m.slice(1).map(Number);
    if (o.some(x => x > 255)) return null;
    return ((o[0] << 24) | (o[1] << 16) | (o[2] << 8) | o[3]) >>> 0;
  },
  str: n => [24, 16, 8, 0].map(k => (n >>> k) & 255).join('.'),
  size: p => 2 ** (32 - p),
  mask: p => (p === 0 ? 0 : (0xffffffff << (32 - p)) >>> 0),
  net: (ip, p) => (ip & Net.mask(p)) >>> 0,
  bcast: (ip, p) => Net.net(ip, p) + Net.size(p) - 1,
  // Số địa chỉ gán được cho host. Trang này chỉ dùng prefix tới /30.
  hosts: p => Math.max(0, Net.size(p) - 2),
  info(ip, p) {
    const n = Net.net(ip, p), b = Net.bcast(ip, p);
    return { ip, p, net: n, bcast: b, first: n + 1, last: b - 1, hosts: Net.hosts(p), mask: Net.mask(p) };
  },
  cls(ip) {
    const a = ip >>> 24;
    if (a === 0) return { name: 'Dành riêng', def: 8 };
    if (a === 127) return { name: 'Loopback', def: 8 };
    if (a < 127) return { name: 'A', def: 8 };
    if (a < 192) return { name: 'B', def: 16 };
    if (a < 224) return { name: 'C', def: 24 };
    if (a < 240) return { name: 'D (multicast)', def: null };
    return { name: 'E (dự trữ)', def: null };
  },
  isPrivate(ip) {
    const a = ip >>> 24, b = (ip >>> 16) & 255;
    return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168);
  },
  // Prefix dài nhất (khối nhỏ nhất) còn đủ chỗ cho n địa chỉ host.
  prefixFor(n) {
    let h = 2;
    while (2 ** h - 2 < n) h++;
    return 32 - h;
  },
  // Chia đều base/p thành các mạng con có prefix q.
  split(base, p, q, limit = Infinity) {
    const out = [], n = Net.net(base, p), k = 2 ** (q - p);
    for (let i = 0; i < k && i < limit; i++) out.push(Net.info(n + i * Net.size(q), q));
    return out;
  },
  // rooms: [{name, n}] với n là số máy; links: số đường nối giữa các router (mỗi đường một /30).
  // Xếp khối lớn trước nên khối nào cũng nằm đúng ranh giới của nó.
  vlsm(base, p, rooms, links = 0, gateway = true) {
    const need = rooms.map((r, i) => {
      const hosts = r.n + (gateway ? 1 : 0);
      return { name: r.name, n: r.n, need: hosts, p: Net.prefixFor(hosts), i, link: false };
    });
    for (let i = 0; i < links; i++) need.push({ name: 'Đường nối ' + (i + 1), n: 2, need: 2, p: 30, i: rooms.length + i, link: true });
    need.sort((a, b) => a.p - b.p || a.i - b.i);
    const start = Net.net(base, p), cap = Net.size(p);
    let used = 0;
    const blocks = need.map(x => {
      const size = Net.size(x.p), off = used;
      used += size;
      return { ...x, size, off, fit: used <= cap, ...Net.info((start + off) >>> 0, x.p) };
    });
    let fitP = p;
    while (fitP > 0 && Net.size(fitP) < used) fitP--;
    const roomSum = blocks.filter(b => !b.link).reduce((s, b) => s + b.size, 0);
    return { ok: used <= cap, used, cap, blocks, fitP, start, p, roomSum, machines: rooms.reduce((s, r) => s + r.n, 0) };
  },
};
if (typeof module !== 'undefined') module.exports = Net;
