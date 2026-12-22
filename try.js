import { getProducts, getStats } from './services/products.service.js';

const r = await getProducts({ category: 'Laptops', search: '', sort: 'price', order: 'desc', page: 1, limit: 5 });
console.log(r.pagination);
console.log(r.data.map((p) => `${p.name} ${p.price}`));
console.log(await getStats());