import express, { Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

import { INITIAL_PRODUCTS } from './src/data/products.ts';
import { INITIAL_BRANDS, INITIAL_CATEGORIES } from './src/data/taxonomy.ts';
import { NEWS_ARTICLES, COURSES, DOWNLOADS } from './src/data/content.ts';
import { Product, BrandItem, CategoryItem, QuoteInquiry, NewsArticle, Course, TechDownload } from './src/types.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

// Data persistence directory and file
const DATA_DIR = path.resolve(__dirname, 'data');
const STORE_FILE = path.resolve(DATA_DIR, 'catalog-store.json');

interface CatalogStore {
  products: Product[];
  brands: BrandItem[];
  categories: CategoryItem[];
  news: NewsArticle[];
  courses: Course[];
  downloads: TechDownload[];
  inquiries: QuoteInquiry[];
  lastUpdated: string;
}

const INITIAL_INQUIRIES: QuoteInquiry[] = [
  {
    id: 'inq-101',
    type: 'quote',
    name: 'Dr. Mehdi Benali',
    phone: '0550123456',
    email: 'dr.benali.dental@gmail.com',
    wilaya: '16 - Alger (Rouïba)',
    productOrTopic: 'DWX-53DC 5-Axis Milling Unit',
    notes: 'Intéressé par le changeur automatique de disques 6 positions et le poste CAM MillBox.',
    date: '20/08/2026',
    createdAt: Date.now() - 172800000,
    status: 'new',
    adminNotes: 'Démonstration showroom confirmée au centre de Rouïba.',
  },
  {
    id: 'inq-102',
    type: 'quote',
    name: 'Laboratoire Amrani Dental',
    phone: '0661987654',
    email: 'labo.amrani@outlook.com',
    wilaya: '31 - Oran',
    productOrTopic: 'Zubler VARIO PRESS 300.e',
    notes: 'Demande de devis pour four à céramique et pressée + pompe à vide P3.',
    date: '22/08/2026',
    createdAt: Date.now() - 86400000,
    status: 'contacted',
    adminNotes: 'Devis officiel transmis par WhatsApp PDF.',
  },
];

function getInitialStore(): CatalogStore {
  return {
    products: INITIAL_PRODUCTS,
    brands: INITIAL_BRANDS,
    categories: INITIAL_CATEGORIES,
    news: NEWS_ARTICLES,
    courses: COURSES,
    downloads: DOWNLOADS,
    inquiries: INITIAL_INQUIRIES,
    lastUpdated: new Date().toISOString(),
  };
}

function loadStore(): CatalogStore {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    if (fs.existsSync(STORE_FILE)) {
      const raw = fs.readFileSync(STORE_FILE, 'utf-8');
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.products) && parsed.products.length > 0) {
        return {
          products: parsed.products,
          brands: Array.isArray(parsed.brands) && parsed.brands.length > 0 ? parsed.brands : INITIAL_BRANDS,
          categories: Array.isArray(parsed.categories) && parsed.categories.length > 0 ? parsed.categories : INITIAL_CATEGORIES,
          news: Array.isArray(parsed.news) ? parsed.news : NEWS_ARTICLES,
          courses: Array.isArray(parsed.courses) ? parsed.courses : COURSES,
          downloads: Array.isArray(parsed.downloads) ? parsed.downloads : DOWNLOADS,
          inquiries: Array.isArray(parsed.inquiries) ? parsed.inquiries : INITIAL_INQUIRIES,
          lastUpdated: parsed.lastUpdated || new Date().toISOString(),
        };
      }
    }
  } catch (err) {
    console.error('[Server] Failed to read catalog store from disk, falling back to defaults:', err);
  }

  const initial = getInitialStore();
  saveStore(initial);
  return initial;
}

function saveStore(currentStore: CatalogStore): boolean {
  try {
    currentStore.lastUpdated = new Date().toISOString();

    // 1. Write data/catalog-store.json
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(STORE_FILE, JSON.stringify(currentStore, null, 2), 'utf-8');

    // 2. Persist directly to src/data/products.ts so changes are permanent in the source repository!
    try {
      const productsFile = path.resolve(__dirname, 'src', 'data', 'products.ts');
      const productsTs = `import { Product } from '../types';\n\nexport const INITIAL_PRODUCTS: Product[] = ${JSON.stringify(
        currentStore.products,
        null,
        2
      )};\n\nexport const PRODUCTS = INITIAL_PRODUCTS;\n`;
      fs.writeFileSync(productsFile, productsTs, 'utf-8');
    } catch (e) {
      console.error('[Server] Could not update src/data/products.ts:', e);
    }

    // 3. Persist directly to src/data/taxonomy.ts
    try {
      const taxonomyFile = path.resolve(__dirname, 'src', 'data', 'taxonomy.ts');
      const taxonomyTs = `import { BrandItem, CategoryItem } from '../types';\n\nexport const INITIAL_BRANDS: BrandItem[] = ${JSON.stringify(
        currentStore.brands,
        null,
        2
      )};\n\nexport const INITIAL_CATEGORIES: CategoryItem[] = ${JSON.stringify(
        currentStore.categories,
        null,
        2
      )};\n`;
      fs.writeFileSync(taxonomyFile, taxonomyTs, 'utf-8');
    } catch (e) {
      console.error('[Server] Could not update src/data/taxonomy.ts:', e);
    }

    return true;
  } catch (err) {
    console.error('[Server] Error saving catalog store to disk:', err);
    return false;
  }
}

// In-memory store initialized from disk
let store: CatalogStore = loadStore();
// Remove any temporary test products if present
if (store.products.some((p) => p.id === 'test-product-1')) {
  store.products = store.products.filter((p) => p.id !== 'test-product-1');
  saveStore(store);
}

async function startServer() {
  const app = express();

  // Enable CORS & Preflight handling for browser clients and iframes
  app.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    if (req.method === 'OPTIONS') {
      res.sendStatus(200);
      return;
    }
    next();
  });

  // Parse JSON payloads with high limit for product photography / images
  app.use(express.json({ limit: '50mb' }));
  app.use(express.urlencoded({ extended: true, limit: '50mb' }));

  // ==========================================
  // REST API ROUTES
  // ==========================================

  // Health check & Server Status
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({
      status: 'ok',
      service: 'ADN Dental Full-Stack Server',
      productsCount: store.products.length,
      brandsCount: store.brands.length,
      categoriesCount: store.categories.length,
      inquiriesCount: store.inquiries.length,
      lastUpdated: store.lastUpdated,
      timestamp: new Date().toISOString(),
    });
  });

  // Get full synchronized catalog for all devices and visitors
  app.get('/api/catalog', (_req: Request, res: Response) => {
    res.json({
      success: true,
      products: store.products,
      brands: store.brands,
      categories: store.categories,
      news: store.news,
      courses: store.courses,
      downloads: store.downloads,
      inquiries: store.inquiries,
      lastUpdated: store.lastUpdated,
    });
  });

  // Full synchronization / mass update
  app.post('/api/catalog/sync', (req: Request, res: Response) => {
    try {
      const { products, brands, categories, news, courses, downloads, inquiries } = req.body;
      if (Array.isArray(products)) store.products = products;
      if (Array.isArray(brands)) store.brands = brands;
      if (Array.isArray(categories)) store.categories = categories;
      if (Array.isArray(news)) store.news = news;
      if (Array.isArray(courses)) store.courses = courses;
      if (Array.isArray(downloads)) store.downloads = downloads;
      if (Array.isArray(inquiries)) store.inquiries = inquiries;

      saveStore(store);
      res.json({ success: true, message: 'Store synchronized successfully', lastUpdated: store.lastUpdated });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Sync failed' });
    }
  });

  // --- Products CRUD ---
  app.post('/api/products', (req: Request, res: Response) => {
    try {
      const newProduct: Product = req.body;
      if (!newProduct || !newProduct.name) {
        res.status(400).json({ success: false, error: 'Product name is required' });
        return;
      }
      if (!newProduct.id) {
        newProduct.id = 'prod-' + Date.now();
      }
      newProduct.createdAt = newProduct.createdAt || Date.now();

      // Check if product already exists
      const existingIdx = store.products.findIndex((p) => p.id === newProduct.id);
      if (existingIdx >= 0) {
        store.products[existingIdx] = { ...store.products[existingIdx], ...newProduct };
      } else {
        store.products = [newProduct, ...store.products];
      }

      saveStore(store);
      res.json({ success: true, product: newProduct, total: store.products.length });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Failed to add product' });
    }
  });

  app.put('/api/products/:id', (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const index = store.products.findIndex((p) => p.id === id);
      if (index === -1) {
        res.status(404).json({ success: false, error: 'Product not found' });
        return;
      }

      store.products[index] = { ...store.products[index], ...updates };
      saveStore(store);
      res.json({ success: true, product: store.products[index] });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Failed to update product' });
    }
  });

  app.delete('/api/products/:id', (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      store.products = store.products.filter((p) => p.id !== id);
      saveStore(store);
      res.json({ success: true, removedId: id, total: store.products.length });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Failed to delete product' });
    }
  });

  // --- Brands CRUD ---
  app.post('/api/brands', (req: Request, res: Response) => {
    try {
      const newBrand: BrandItem = req.body;
      if (!newBrand || !newBrand.name) {
        res.status(400).json({ success: false, error: 'Brand name is required' });
        return;
      }
      const brandId = (newBrand.id || newBrand.name.trim()).trim();
      const existing = store.brands.find((b) => b.id.toLowerCase() === brandId.toLowerCase());
      if (existing) {
        res.status(400).json({ success: false, error: 'Brand already exists' });
        return;
      }

      const brandItem: BrandItem = {
        id: brandId,
        name: newBrand.name.trim(),
        countryOrNote: newBrand.countryOrNote?.trim() || '',
        description: newBrand.description?.trim() || '',
      };
      store.brands = [...store.brands, brandItem];
      saveStore(store);
      res.json({ success: true, brand: brandItem });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Failed to add brand' });
    }
  });

  app.put('/api/brands/:id', (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const index = store.brands.findIndex((b) => b.id === id);
      if (index === -1) {
        res.status(404).json({ success: false, error: 'Brand not found' });
        return;
      }
      store.brands[index] = { ...store.brands[index], ...updates };
      saveStore(store);
      res.json({ success: true, brand: store.brands[index] });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Failed to update brand' });
    }
  });

  app.delete('/api/brands/:id', (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const replacementBrandId = req.query.replacement as string | undefined;

      store.brands = store.brands.filter((b) => b.id !== id);
      if (replacementBrandId) {
        const replacementBrand = store.brands.find((b) => b.id === replacementBrandId);
        store.products = store.products.map((p) => {
          if (p.brand === id) {
            return {
              ...p,
              brand: replacementBrandId,
              brandLabel: replacementBrand?.name || replacementBrandId,
            };
          }
          return p;
        });
      }
      saveStore(store);
      res.json({ success: true, removedBrandId: id });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Failed to delete brand' });
    }
  });

  // --- Categories CRUD ---
  app.post('/api/categories', (req: Request, res: Response) => {
    try {
      const newCat: CategoryItem = req.body;
      if (!newCat || !newCat.label) {
        res.status(400).json({ success: false, error: 'Category label is required' });
        return;
      }
      const catId = (newCat.id || newCat.label.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '')).trim();
      const existing = store.categories.find((c) => c.id.toLowerCase() === catId.toLowerCase());
      if (existing) {
        res.status(400).json({ success: false, error: 'Category already exists' });
        return;
      }

      const catItem: CategoryItem = {
        id: catId,
        label: newCat.label.trim(),
        badge: newCat.badge?.trim() || newCat.label.trim(),
        description: newCat.description?.trim() || '',
      };
      store.categories = [...store.categories, catItem];
      saveStore(store);
      res.json({ success: true, category: catItem });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Failed to add category' });
    }
  });

  app.put('/api/categories/:id', (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const index = store.categories.findIndex((c) => c.id === id);
      if (index === -1) {
        res.status(404).json({ success: false, error: 'Category not found' });
        return;
      }
      store.categories[index] = { ...store.categories[index], ...updates };
      saveStore(store);
      res.json({ success: true, category: store.categories[index] });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Failed to update category' });
    }
  });

  app.delete('/api/categories/:id', (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const replacementCategoryId = req.query.replacement as string | undefined;

      store.categories = store.categories.filter((c) => c.id !== id);
      if (replacementCategoryId) {
        const replacementCat = store.categories.find((c) => c.id === replacementCategoryId);
        store.products = store.products.map((p) => {
          if (p.category === id) {
            return {
              ...p,
              category: replacementCategoryId,
              categoryLabel: replacementCat?.label || replacementCategoryId,
            };
          }
          return p;
        });
      }
      saveStore(store);
      res.json({ success: true, removedCategoryId: id });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Failed to delete category' });
    }
  });

  // --- Inquiries / Quote Requests (CRM) ---
  app.post('/api/inquiries', (req: Request, res: Response) => {
    try {
      const inqData = req.body;
      const newInquiry: QuoteInquiry = {
        id: 'inq-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
        type: inqData.type || 'quote',
        name: inqData.name || 'Visiteur Web',
        phone: inqData.phone || '',
        email: inqData.email,
        wilaya: inqData.wilaya,
        productOrTopic: inqData.productOrTopic || 'Demande générale',
        notes: inqData.notes,
        date: inqData.date || new Date().toLocaleDateString('fr-FR'),
        createdAt: Date.now(),
        status: 'new',
        adminNotes: inqData.adminNotes,
      };

      store.inquiries = [newInquiry, ...store.inquiries];
      saveStore(store);
      res.json({ success: true, inquiry: newInquiry });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Failed to save inquiry' });
    }
  });

  app.put('/api/inquiries/:id', (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updates = req.body;
      const index = store.inquiries.findIndex((i) => i.id === id);
      if (index === -1) {
        res.status(404).json({ success: false, error: 'Inquiry not found' });
        return;
      }
      store.inquiries[index] = { ...store.inquiries[index], ...updates };
      saveStore(store);
      res.json({ success: true, inquiry: store.inquiries[index] });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Failed to update inquiry' });
    }
  });

  app.delete('/api/inquiries/:id', (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      store.inquiries = store.inquiries.filter((i) => i.id !== id);
      saveStore(store);
      res.json({ success: true, removedId: id });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Failed to delete inquiry' });
    }
  });

  // --- Reset to Factory Seed Data ---
  app.post('/api/reset', (_req: Request, res: Response) => {
    try {
      store = getInitialStore();
      saveStore(store);
      res.json({ success: true, message: 'Store reset to default catalog' });
    } catch (err: any) {
      res.status(500).json({ success: false, error: err?.message || 'Reset failed' });
    }
  });

  // ==========================================
  // VITE DEV SERVER OR STATIC PRODUCTION SERVE
  // ==========================================
  if (!isProd) {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        host: '0.0.0.0',
        port: PORT,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.resolve(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[ADN Dental Server] Running on http://0.0.0.0:${PORT} (Mode: ${isProd ? 'Production' : 'Development'})`);
  });
}

startServer().catch((err) => {
  console.error('[Server] Fatal bootstrap error:', err);
  process.exit(1);
});
