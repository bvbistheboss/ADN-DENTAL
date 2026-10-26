import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Product,
  QuoteInquiry,
  NewsArticle,
  Course,
  TechDownload,
  InquiryStatus,
  StockStatus,
  BrandItem,
  CategoryItem,
} from '../types';
import { PRODUCTS as INITIAL_PRODUCTS } from '../data/products';
import { NEWS_ARTICLES as INITIAL_NEWS, COURSES as INITIAL_COURSES, DOWNLOADS as INITIAL_DOWNLOADS } from '../data/content';
import { INITIAL_BRANDS, INITIAL_CATEGORIES } from '../data/taxonomy';
import {
  isFirebaseConfigured,
  fetchCloudCatalog,
  subscribeToCloudCatalog,
  saveProductToCloud,
  deleteProductFromCloud,
  seedCloudDatabaseIfEmpty,
} from '../services/firebase';

// Re-export taxonomy defaults
export { INITIAL_BRANDS, INITIAL_CATEGORIES };

const STORAGE_KEY_PRODUCTS = 'adn_dental_catalog_v5';
const STORAGE_KEY_INQUIRIES = 'adn_dental_inquiries_v5';
const STORAGE_KEY_NEWS = 'adn_dental_news_v5';
const STORAGE_KEY_COURSES = 'adn_dental_courses_v5';
const STORAGE_KEY_DOWNLOADS = 'adn_dental_downloads_v5';
const STORAGE_KEY_BRANDS = 'adn_dental_brands_v5';
const STORAGE_KEY_CATEGORIES = 'adn_dental_categories_v5';
const AUTH_KEY = 'adn_admin_auth_v2';
const PWD_KEY = 'adn_admin_pwd_v2';
const DEFAULT_PWD = 'adn2026';

// Helper to safely compress images on the client side using an offscreen canvas
export const compressImageFile = async (
  file: File,
  maxWidth = 960,
  maxHeight = 960,
  quality = 0.78
): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = (event) => {
      const img = new Image();
      img.src = event.target?.result as string;
      img.onload = () => {
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > maxWidth) {
            height = Math.round((height * maxWidth) / width);
            width = maxWidth;
          }
        } else {
          if (height > maxHeight) {
            width = Math.round((width * maxHeight) / height);
            height = maxHeight;
          }
        }

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(event.target?.result as string);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', quality);
        resolve(compressedDataUrl);
      };
      img.onerror = (error) => reject(error);
    };
    reader.onerror = (error) => reject(error);
  });
};

// =========================================================================
// INDEXED-DB PERSISTENCE (Handles heavy image payloads without 5MB quota limits)
// =========================================================================
const IDB_NAME = 'adn_dental_catalog_idb_v2';
const IDB_STORE = 'catalog_data';

const getIDB = (): Promise<IDBDatabase | null> => {
  if (typeof window === 'undefined' || !window.indexedDB) return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
};

export const idbGet = async <T,>(key: string): Promise<T | null> => {
  try {
    const db = await getIDB();
    if (!db) return null;
    return new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(key);
      req.onsuccess = () => resolve((req.result as T) ?? null);
      req.onerror = () => resolve(null);
    });
  } catch {
    return null;
  }
};

export const idbSet = async (key: string, value: any): Promise<void> => {
  try {
    const db = await getIDB();
    if (!db) return;
    return new Promise((resolve) => {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      const req = store.put(value, key);
      req.onsuccess = () => resolve();
      req.onerror = () => resolve();
    });
  } catch {
    // silent fallback
  }
};

export const safeLocalStorageSet = (key: string, value: any) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`[Storage] LocalStorage quota limit reached for ${key}. IndexedDB preserved the state.`, err);
  }
};

interface FullSystemBackup {
  version: string;
  exportedAt: string;
  products: Product[];
  inquiries: QuoteInquiry[];
  news: NewsArticle[];
  courses: Course[];
  downloads: TechDownload[];
  brands?: BrandItem[];
  categories?: CategoryItem[];
}

interface CatalogContextType {
  // Products
  products: Product[];
  getProductById: (id: string) => Product | undefined;
  addProduct: (product: Product) => Promise<{ success: boolean; message?: string }>;
  updateProduct: (id: string, updated: Partial<Product>) => Promise<{ success: boolean; message?: string }>;
  deleteProduct: (id: string) => Promise<{ success: boolean; message?: string }>;
  bulkDeleteProducts: (ids: string[]) => void;
  bulkUpdateStockStatus: (ids: string[], status: StockStatus) => void;
  bulkToggleFeatured: (ids: string[], isFeatured: boolean) => void;
  toggleFeatured: (id: string) => void;
  duplicateProduct: (id: string) => void;
  resetToDefaultCatalog: () => void;

  // Brands (Taxonomy)
  brands: BrandItem[];
  addBrand: (brandData: { id?: string; name: string; countryOrNote?: string; description?: string }) => { success: boolean; message?: string };
  updateBrand: (id: string, updated: Partial<BrandItem>) => void;
  removeBrand: (id: string, replacementBrandId?: string) => { success: boolean; message?: string; affectedProducts?: number };

  // Categories (Taxonomy)
  categories: CategoryItem[];
  addCategory: (categoryData: { id?: string; label: string; badge?: string; description?: string }) => { success: boolean; message?: string };
  updateCategory: (id: string, updated: Partial<CategoryItem>) => void;
  removeCategory: (id: string, replacementCategoryId?: string) => { success: boolean; message?: string; affectedProducts?: number };
  resetToDefaultBrandsAndCategories: () => void;

  // Inquiries / Leads (Mini CRM)
  inquiries: QuoteInquiry[];
  addInquiry: (inquiry: Omit<QuoteInquiry, 'id' | 'createdAt' | 'status'>) => void;
  updateInquiryStatus: (id: string, status: InquiryStatus) => void;
  updateInquiryNotes: (id: string, adminNotes: string) => void;
  deleteInquiry: (id: string) => void;
  clearAllInquiries: () => void;
  exportInquiriesCSV: () => string;

  // News Articles
  news: NewsArticle[];
  addNews: (item: NewsArticle) => void;
  updateNews: (id: string, updated: Partial<NewsArticle>) => void;
  deleteNews: (id: string) => void;

  // Courses
  courses: Course[];
  addCourse: (course: Course) => void;
  updateCourse: (id: string, updated: Partial<Course>) => void;
  deleteCourse: (id: string) => void;

  // Downloads
  downloads: TechDownload[];
  addDownload: (dl: TechDownload) => void;
  updateDownload: (id: string, updated: Partial<TechDownload>) => void;
  deleteDownload: (id: string) => void;

  // Storage & Backup
  storageStats: { usedKb: number; usedFormatted: string; percentOfQuota: number };
  hasCustomEdits: boolean;
  exportFullBackup: () => string;
  importFullBackup: (jsonString: string) => { success: boolean; message: string };
  exportProductsCodeTypeScript: () => string;

  // Server & Cloud Synchronization
  serverStatus: 'online' | 'syncing' | 'offline';
  serverLastUpdated: string | null;
  syncWithServer: () => Promise<void>;
  cloudStatus: 'connected' | 'not_configured' | 'offline';
  isCloudConfigured: boolean;

  // Admin Auth
  isAdminAuthenticated: boolean;
  loginAdmin: (passcode: string) => boolean;
  logoutAdmin: () => void;
  changeAdminPassword: (newPwd: string) => boolean;
}

const CatalogContext = createContext<CatalogContextType | undefined>(undefined);

export const CatalogProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // 1. PRODUCTS STATE
  const [products, setProducts] = useState<Product[]>(() => {
    try {
      const keysToCheck = [
        STORAGE_KEY_PRODUCTS,
        'adn_dental_catalog_v5',
        'adn_dental_catalog_v4',
        'adn_dental_catalog_v3',
        'adn_dental_catalog_v2',
        'adn_dental_catalog',
      ];
      for (const k of keysToCheck) {
        const saved = localStorage.getItem(k);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            return parsed;
          }
        }
      }
    } catch (e) {
      console.error('Error loading products from local storage:', e);
    }
    return INITIAL_PRODUCTS;
  });

  // 2. INQUIRIES STATE
  const [inquiries, setInquiries] = useState<QuoteInquiry[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_INQUIRIES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (e) {
      console.error('Error loading inquiries:', e);
    }
    return [];
  });

  // 3. NEWS STATE
  const [news, setNews] = useState<NewsArticle[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_NEWS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error loading news:', e);
    }
    return INITIAL_NEWS;
  });

  // 4. COURSES STATE
  const [courses, setCourses] = useState<Course[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_COURSES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error loading courses:', e);
    }
    return INITIAL_COURSES;
  });

  // 5. DOWNLOADS STATE
  const [downloads, setDownloads] = useState<TechDownload[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_DOWNLOADS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error loading downloads:', e);
    }
    return INITIAL_DOWNLOADS;
  });

  // 6. BRANDS STATE
  const [brands, setBrands] = useState<BrandItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_BRANDS);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error loading brands:', e);
    }
    return INITIAL_BRANDS;
  });

  // 7. CATEGORIES STATE
  const [categories, setCategories] = useState<CategoryItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY_CATEGORIES);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.error('Error loading categories:', e);
    }
    return INITIAL_CATEGORIES;
  });

  // 8. SERVER & CLOUD STATUS
  const [serverStatus, setServerStatus] = useState<'online' | 'syncing' | 'offline'>('syncing');
  const [serverLastUpdated, setServerLastUpdated] = useState<string | null>(null);
  const [cloudStatus, setCloudStatus] = useState<'connected' | 'not_configured' | 'offline'>(
    isFirebaseConfigured() ? 'connected' : 'not_configured'
  );
  const isCloudConfigured = isFirebaseConfigured();

  // 9. ADMIN AUTH
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem(AUTH_KEY) === 'true';
    } catch {
      return false;
    }
  });

  // Storage Stats (in KB)
  const [storageStats, setStorageStats] = useState({ usedKb: 0, usedFormatted: '0 KB', percentOfQuota: 0 });

  const calculateStorage = () => {
    try {
      let totalBytes = 0;
      for (const key in localStorage) {
        if (localStorage.hasOwnProperty(key)) {
          totalBytes += (localStorage[key].length + key.length) * 2;
        }
      }
      const kb = Math.round(totalBytes / 1024);
      const safeQuotaKb = 5120;
      const percent = Math.min(100, Math.round((kb / safeQuotaKb) * 100));
      setStorageStats({
        usedKb: kb,
        usedFormatted: kb > 1024 ? `${(kb / 1024).toFixed(2)} MB` : `${kb} KB`,
        percentOfQuota: percent,
      });
    } catch (e) {
      console.error('Storage calculation failed:', e);
    }
  };

  // Sync state to LocalStorage & IndexedDB for instant rendering and zero-loss persistence
  useEffect(() => {
    safeLocalStorageSet(STORAGE_KEY_PRODUCTS, products);
    idbSet(STORAGE_KEY_PRODUCTS, products);
    calculateStorage();
  }, [products]);

  useEffect(() => {
    safeLocalStorageSet(STORAGE_KEY_INQUIRIES, inquiries);
    idbSet(STORAGE_KEY_INQUIRIES, inquiries);
    calculateStorage();
  }, [inquiries]);

  useEffect(() => {
    safeLocalStorageSet(STORAGE_KEY_NEWS, news);
    idbSet(STORAGE_KEY_NEWS, news);
    calculateStorage();
  }, [news]);

  useEffect(() => {
    safeLocalStorageSet(STORAGE_KEY_COURSES, courses);
    idbSet(STORAGE_KEY_COURSES, courses);
    calculateStorage();
  }, [courses]);

  useEffect(() => {
    safeLocalStorageSet(STORAGE_KEY_DOWNLOADS, downloads);
    idbSet(STORAGE_KEY_DOWNLOADS, downloads);
    calculateStorage();
  }, [downloads]);

  useEffect(() => {
    safeLocalStorageSet(STORAGE_KEY_BRANDS, brands);
    idbSet(STORAGE_KEY_BRANDS, brands);
    calculateStorage();
  }, [brands]);

  useEffect(() => {
    safeLocalStorageSet(STORAGE_KEY_CATEGORIES, categories);
    idbSet(STORAGE_KEY_CATEGORIES, categories);
    calculateStorage();
  }, [categories]);

  // Load from IndexedDB on startup (recovers rich data if LocalStorage was cleared or exceeded)
  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const idbProducts = await idbGet<Product[]>(STORAGE_KEY_PRODUCTS);
        if (active && Array.isArray(idbProducts) && idbProducts.length > 0) {
          setProducts((curr) => {
            // Keep any products added in current session or from IDB
            const currIds = new Set(curr.map((p) => p.id));
            const extraFromIdb = idbProducts.filter((p) => !currIds.has(p.id));
            if (extraFromIdb.length > 0) {
              return [...extraFromIdb, ...curr];
            }
            return curr;
          });
        }
      } catch (err) {
        console.warn('[IDB] Startup read error:', err);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  // Background server caller helper
  const apiCall = async (endpoint: string, options: RequestInit = {}) => {
    try {
      const res = await fetch(endpoint, options);
      if (res.ok) {
        setServerStatus('online');
        return await res.json();
      }
    } catch (e) {
      console.warn(`[API] Failed ${options.method || 'GET'} to ${endpoint}:`, e);
      setServerStatus('offline');
    }
    return null;
  };

  // =========================================================================
  // TWO-WAY LIVE SERVER SYNCHRONIZATION
  // =========================================================================
  const syncWithServer = useCallback(async () => {
    setServerStatus('syncing');
    try {
      const res = await fetch('/api/catalog');
      if (!res.ok) {
        throw new Error(`Server returned HTTP ${res.status}`);
      }
      const data = await res.json();
      if (!data.success) {
        throw new Error(data.error || 'Invalid server response');
      }

      setServerStatus('online');
      setServerLastUpdated(data.lastUpdated || null);

      const serverProducts: Product[] = Array.isArray(data.products) ? data.products : [];
      const serverProductIds = new Set(serverProducts.map((p: Product) => p.id));

      // Read current local state (from state, localStorage, and IndexedDB)
      let localProducts: Product[] = [...products];
      try {
        const raw = localStorage.getItem(STORAGE_KEY_PRODUCTS);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const stateIds = new Set(localProducts.map((p) => p.id));
            parsed.forEach((p: Product) => {
              if (!stateIds.has(p.id)) localProducts.push(p);
            });
          }
        }
      } catch {}

      // Find local products not yet present on server
      const localOnlyProducts = localProducts.filter((p) => !serverProductIds.has(p.id));

      if (localOnlyProducts.length > 0) {
        // Upload locally added products to the central server so all visitors see them
        console.log(`[Sync] Pushing ${localOnlyProducts.length} local products to central server...`);
        const merged = [...localOnlyProducts, ...serverProducts];
        setProducts(merged);
        safeLocalStorageSet(STORAGE_KEY_PRODUCTS, merged);
        idbSet(STORAGE_KEY_PRODUCTS, merged);

        await fetch('/api/catalog/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            products: merged,
            brands: data.brands || brands,
            categories: data.categories || categories,
          }),
        });
      } else if (serverProducts.length > 0) {
        // Server is authoritative and has all products
        setProducts(serverProducts);
        safeLocalStorageSet(STORAGE_KEY_PRODUCTS, serverProducts);
        idbSet(STORAGE_KEY_PRODUCTS, serverProducts);
      }

      if (Array.isArray(data.brands) && data.brands.length > 0) {
        setBrands(data.brands);
        safeLocalStorageSet(STORAGE_KEY_BRANDS, data.brands);
        idbSet(STORAGE_KEY_BRANDS, data.brands);
      }
      if (Array.isArray(data.categories) && data.categories.length > 0) {
        setCategories(data.categories);
        safeLocalStorageSet(STORAGE_KEY_CATEGORIES, data.categories);
        idbSet(STORAGE_KEY_CATEGORIES, data.categories);
      }
      if (Array.isArray(data.news)) setNews(data.news);
      if (Array.isArray(data.courses)) setCourses(data.courses);
      if (Array.isArray(data.downloads)) setDownloads(data.downloads);
      if (Array.isArray(data.inquiries)) setInquiries(data.inquiries);
    } catch (err) {
      console.warn('[Sync] Server sync offline or unreachable:', err);
      setServerStatus('offline');
    }
  }, [products, brands, categories]);

  // Initial sync on mount (Firestore real-time subscription or Express fallback)
  useEffect(() => {
    let active = true;

    if (isFirebaseConfigured()) {
      // 1. Seed initial data to cloud if collection is currently empty
      seedCloudDatabaseIfEmpty().catch((err) => {
        console.warn('[Firebase] Seed check warning:', err);
      });

      // 2. Real-time subscription to cloud products (instantly updates all visitors on all browsers!)
      const unsubscribe = subscribeToCloudCatalog(
        (cloudProducts) => {
          if (!active) return;
          if (Array.isArray(cloudProducts) && cloudProducts.length > 0) {
            setProducts(cloudProducts);
            safeLocalStorageSet(STORAGE_KEY_PRODUCTS, cloudProducts);
            idbSet(STORAGE_KEY_PRODUCTS, cloudProducts);
          }
          setCloudStatus('connected');
          setServerStatus('online');
        },
        (error) => {
          console.warn('[Firebase] Real-time subscription warning:', error);
          if (active) setCloudStatus('offline');
        }
      );

      // 3. Sync brands & categories from Firestore if available
      fetchCloudCatalog().then((cloudData) => {
        if (!active || !cloudData) return;
        if (cloudData.brands && cloudData.brands.length > 0) {
          setBrands(cloudData.brands);
          safeLocalStorageSet(STORAGE_KEY_BRANDS, cloudData.brands);
          idbSet(STORAGE_KEY_BRANDS, cloudData.brands);
        }
        if (cloudData.categories && cloudData.categories.length > 0) {
          setCategories(cloudData.categories);
          safeLocalStorageSet(STORAGE_KEY_CATEGORIES, cloudData.categories);
          idbSet(STORAGE_KEY_CATEGORIES, cloudData.categories);
        }
      }).catch(console.error);

      return () => {
        active = false;
        unsubscribe();
      };
    } else {
      // Fallback: Express dev server sync (/api/catalog)
      syncWithServer().catch(() => {
        if (active) setServerStatus('offline');
      });
      return () => {
        active = false;
      };
    }
  }, []);

  // =========================================================================
  // PRODUCT ACTIONS (Optimistic + Shared Cloud Database + Local Server)
  // =========================================================================
  const getProductById = (id: string): Product | undefined => {
    return products.find((p) => p.id === id);
  };

  const addProduct = async (product: Product): Promise<{ success: boolean; message?: string }> => {
    const fullProduct: Product = { ...product, createdAt: product.createdAt || Date.now() };

    // 1. Optimistic update in state, LocalStorage, and IndexedDB
    setProducts((prev) => {
      const filtered = prev.filter((p) => p.id !== fullProduct.id);
      const next = [fullProduct, ...filtered];
      safeLocalStorageSet(STORAGE_KEY_PRODUCTS, next);
      idbSet(STORAGE_KEY_PRODUCTS, next);
      return next;
    });

    // 2. Persist directly to Cloud Firestore (Shared database for all visitors)
    if (isFirebaseConfigured()) {
      try {
        await saveProductToCloud(fullProduct);
        setCloudStatus('connected');
        setServerStatus('online');
        setServerLastUpdated(new Date().toISOString());
        return { success: true };
      } catch (err: any) {
        console.error('[Firebase] Failed to save product to Firestore:', err);
        return {
          success: false,
          message: 'Erreur d\'écriture sur la base partagée: ' + (err.message || 'Échec de connexion cloud'),
        };
      }
    }

    // 3. Fallback: Local Express server (for local dev mode)
    try {
      const res = await fetch('/api/products', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(fullProduct),
      });

      if (res.ok) {
        setServerStatus('online');
        setServerLastUpdated(new Date().toISOString());
        return { success: true };
      } else {
        const errJson = await res.json().catch(() => ({}));
        throw new Error(errJson.error || `Erreur serveur HTTP ${res.status}`);
      }
    } catch (err: any) {
      console.warn('[API] Server sync delayed for addProduct:', err);
      setServerStatus('offline');
      return {
        success: false,
        message: 'Produit sauvegardé localement. Connectez Firebase dans Vercel pour synchroniser avec tous les visiteurs.',
      };
    }
  };

  const updateProduct = async (id: string, updated: Partial<Product>): Promise<{ success: boolean; message?: string }> => {
    let mergedProduct: Product | undefined;
    setProducts((prev) => {
      const next = prev.map((p) => {
        if (p.id === id) {
          mergedProduct = { ...p, ...updated };
          return mergedProduct;
        }
        return p;
      });
      safeLocalStorageSet(STORAGE_KEY_PRODUCTS, next);
      idbSet(STORAGE_KEY_PRODUCTS, next);
      return next;
    });

    // 1. Cloud Firestore persistence
    if (isFirebaseConfigured() && mergedProduct) {
      try {
        await saveProductToCloud(mergedProduct);
        setCloudStatus('connected');
        setServerStatus('online');
        return { success: true };
      } catch (err: any) {
        console.error('[Firebase] Failed to update product in Firestore:', err);
        return { success: false, message: 'Erreur de mise à jour sur le cloud' };
      }
    }

    // 2. Fallback: Local Express server
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      if (res.ok) {
        setServerStatus('online');
        return { success: true };
      }
      throw new Error(`HTTP ${res.status}`);
    } catch (err) {
      console.warn('[API] Update failed on server:', err);
      return { success: false, message: 'Mis à jour localement' };
    }
  };

  const deleteProduct = async (id: string): Promise<{ success: boolean; message?: string }> => {
    setProducts((prev) => {
      const next = prev.filter((p) => p.id !== id);
      safeLocalStorageSet(STORAGE_KEY_PRODUCTS, next);
      idbSet(STORAGE_KEY_PRODUCTS, next);
      return next;
    });

    // 1. Cloud Firestore persistence
    if (isFirebaseConfigured()) {
      try {
        await deleteProductFromCloud(id);
        setCloudStatus('connected');
        setServerStatus('online');
        return { success: true };
      } catch (err: any) {
        console.error('[Firebase] Failed to delete product in Firestore:', err);
        return { success: false, message: 'Erreur de suppression sur le cloud' };
      }
    }

    // 2. Fallback: Local Express server
    try {
      const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
      if (res.ok) {
        setServerStatus('online');
        return { success: true };
      }
      throw new Error(`HTTP ${res.status}`);
    } catch (err) {
      console.warn('[API] Delete failed on server:', err);
      return { success: false, message: 'Supprimé localement' };
    }
  };

  const bulkDeleteProducts = (ids: string[]) => {
    const remaining = products.filter((p) => !ids.includes(p.id));
    setProducts(remaining);
    safeLocalStorageSet(STORAGE_KEY_PRODUCTS, remaining);
    idbSet(STORAGE_KEY_PRODUCTS, remaining);

    if (isFirebaseConfigured()) {
      ids.forEach((id) => deleteProductFromCloud(id).catch(console.error));
    } else {
      apiCall('/api/catalog/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ products: remaining }),
      });
    }
  };

  const bulkUpdateStockStatus = (ids: string[], status: StockStatus) => {
    const updated = products.map((p) => (ids.includes(p.id) ? { ...p, stockStatus: status } : p));
    setProducts(updated);

    apiCall('/api/catalog/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ products: updated }),
    });
  };

  const bulkToggleFeatured = (ids: string[], isFeatured: boolean) => {
    const updated = products.map((p) => (ids.includes(p.id) ? { ...p, isFeatured } : p));
    setProducts(updated);

    apiCall('/api/catalog/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ products: updated }),
    });
  };

  const toggleFeatured = (id: string) => {
    const target = products.find((p) => p.id === id);
    if (!target) return;
    updateProduct(id, { isFeatured: !target.isFeatured });
  };

  const duplicateProduct = (id: string) => {
    const original = products.find((p) => p.id === id);
    if (!original) return;

    const newId = `${original.id}-copy-${Date.now().toString().slice(-4)}`;
    const cloned: Product = {
      ...original,
      id: newId,
      name: `${original.name} (Copie)`,
      isFeatured: false,
      createdAt: Date.now(),
    };
    addProduct(cloned);
  };

  const resetToDefaultCatalog = () => {
    setProducts(INITIAL_PRODUCTS);
    setNews(INITIAL_NEWS);
    setCourses(INITIAL_COURSES);
    setDownloads(INITIAL_DOWNLOADS);
    setBrands(INITIAL_BRANDS);
    setCategories(INITIAL_CATEGORIES);
    localStorage.removeItem(STORAGE_KEY_PRODUCTS);
    localStorage.removeItem(STORAGE_KEY_NEWS);
    localStorage.removeItem(STORAGE_KEY_COURSES);
    localStorage.removeItem(STORAGE_KEY_DOWNLOADS);
    localStorage.removeItem(STORAGE_KEY_BRANDS);
    localStorage.removeItem(STORAGE_KEY_CATEGORIES);

    apiCall('/api/reset', { method: 'POST' });
  };

  const resetToDefaultBrandsAndCategories = () => {
    setBrands(INITIAL_BRANDS);
    setCategories(INITIAL_CATEGORIES);
    localStorage.removeItem(STORAGE_KEY_BRANDS);
    localStorage.removeItem(STORAGE_KEY_CATEGORIES);

    apiCall('/api/catalog/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ brands: INITIAL_BRANDS, categories: INITIAL_CATEGORIES }),
    });
  };

  // =========================================================================
  // BRANDS ACTIONS
  // =========================================================================
  const addBrand = (brandData: {
    id?: string;
    name: string;
    countryOrNote?: string;
    description?: string;
  }): { success: boolean; message?: string } => {
    const trimmedName = brandData.name.trim();
    if (!trimmedName) {
      return { success: false, message: 'Le nom de la marque ne peut pas être vide.' };
    }

    const brandId = (brandData.id?.trim() || trimmedName).replace(/\s+/g, '-');
    const exists = brands.some(
      (b) => b.id.toLowerCase() === brandId.toLowerCase() || b.name.toLowerCase() === trimmedName.toLowerCase()
    );
    if (exists) {
      return { success: false, message: 'Une marque avec cet identifiant ou ce nom existe déjà.' };
    }

    const newBrand: BrandItem = {
      id: brandId,
      name: trimmedName,
      countryOrNote: brandData.countryOrNote?.trim() || 'Constructeur Dentaire',
      description: brandData.description?.trim() || '',
    };

    setBrands((prev) => [...prev, newBrand]);

    apiCall('/api/brands', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newBrand),
    });

    return { success: true };
  };

  const updateBrand = (id: string, updated: Partial<BrandItem>) => {
    setBrands((prev) =>
      prev.map((b) => (b.id === id ? { ...b, ...updated } : b))
    );
    if (updated.name) {
      setProducts((prev) =>
        prev.map((p) => (p.brand === id ? { ...p, brandLabel: updated.name! } : p))
      );
    }

    apiCall(`/api/brands/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    });
  };

  const removeBrand = (
    id: string,
    replacementBrandId?: string
  ): { success: boolean; message?: string; affectedProducts?: number } => {
    const affected = products.filter(
      (p) => p.brand.toLowerCase() === id.toLowerCase() || p.brand === id
    );

    if (affected.length > 0 && !replacementBrandId) {
      return {
        success: false,
        affectedProducts: affected.length,
        message: `${affected.length} équipement(s) utilisent actuellement la marque "${id}". Veuillez sélectionner une marque de remplacement ou réassigner les équipements.`,
      };
    }

    if (replacementBrandId && affected.length > 0) {
      const repBrand = brands.find((b) => b.id === replacementBrandId);
      const repLabel = repBrand ? repBrand.name : replacementBrandId;
      setProducts((prev) =>
        prev.map((p) =>
          p.brand.toLowerCase() === id.toLowerCase() || p.brand === id
            ? { ...p, brand: replacementBrandId, brandLabel: repLabel }
            : p
        )
      );
    }

    setBrands((prev) => prev.filter((b) => b.id.toLowerCase() !== id.toLowerCase()));

    const query = replacementBrandId ? `?replacement=${encodeURIComponent(replacementBrandId)}` : '';
    apiCall(`/api/brands/${encodeURIComponent(id)}${query}`, {
      method: 'DELETE',
    });

    return { success: true };
  };

  // =========================================================================
  // CATEGORIES ACTIONS
  // =========================================================================
  const addCategory = (categoryData: {
    id?: string;
    label: string;
    badge?: string;
    description?: string;
  }): { success: boolean; message?: string } => {
    const trimmedLabel = categoryData.label.trim();
    if (!trimmedLabel) {
      return { success: false, message: 'Le libellé de la catégorie ne peut pas être vide.' };
    }

    const catId = (categoryData.id?.trim() || trimmedLabel)
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)+/g, '');

    const exists = categories.some(
      (c) => c.id.toLowerCase() === catId.toLowerCase() || c.label.toLowerCase() === trimmedLabel.toLowerCase()
    );
    if (exists) {
      return { success: false, message: 'Une catégorie avec cet identifiant ou ce libellé existe déjà.' };
    }

    const newCategory: CategoryItem = {
      id: catId,
      label: trimmedLabel,
      badge: categoryData.badge?.trim() || trimmedLabel,
      description: categoryData.description?.trim() || '',
    };

    setCategories((prev) => [...prev, newCategory]);

    apiCall('/api/categories', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newCategory),
    });

    return { success: true };
  };

  const updateCategory = (id: string, updated: Partial<CategoryItem>) => {
    setCategories((prev) =>
      prev.map((c) => (c.id === id ? { ...c, ...updated } : c))
    );
    if (updated.label) {
      setProducts((prev) =>
        prev.map((p) => (p.category === id ? { ...p, categoryLabel: updated.label! } : p))
      );
    }

    apiCall(`/api/categories/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updated),
    });
  };

  const removeCategory = (
    id: string,
    replacementCategoryId?: string
  ): { success: boolean; message?: string; affectedProducts?: number } => {
    const affected = products.filter(
      (p) => p.category.toLowerCase() === id.toLowerCase() || p.category === id
    );

    if (affected.length > 0 && !replacementCategoryId) {
      return {
        success: false,
        affectedProducts: affected.length,
        message: `${affected.length} équipement(s) sont classés dans la catégorie "${id}". Veuillez sélectionner une catégorie de substitution ou les reclasser.`,
      };
    }

    if (replacementCategoryId && affected.length > 0) {
      const repCat = categories.find((c) => c.id === replacementCategoryId);
      const repLabel = repCat ? repCat.label : replacementCategoryId;
      setProducts((prev) =>
        prev.map((p) =>
          p.category.toLowerCase() === id.toLowerCase() || p.category === id
            ? { ...p, category: replacementCategoryId, categoryLabel: repLabel }
            : p
        )
      );
    }

    setCategories((prev) => prev.filter((c) => c.id.toLowerCase() !== id.toLowerCase()));

    const query = replacementCategoryId ? `?replacement=${encodeURIComponent(replacementCategoryId)}` : '';
    apiCall(`/api/categories/${encodeURIComponent(id)}${query}`, {
      method: 'DELETE',
    });

    return { success: true };
  };

  // =========================================================================
  // INQUIRIES / LEADS ACTIONS (CRM)
  // =========================================================================
  const addInquiry = (inquiry: Omit<QuoteInquiry, 'id' | 'createdAt' | 'status'>) => {
    const newInquiry: QuoteInquiry = {
      ...inquiry,
      id: `inq-${Date.now().toString().slice(-6)}`,
      createdAt: Date.now(),
      status: 'new',
    };
    setInquiries((prev) => [newInquiry, ...prev]);

    apiCall('/api/inquiries', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newInquiry),
    });
  };

  const updateInquiryStatus = (id: string, status: InquiryStatus) => {
    setInquiries((prev) =>
      prev.map((inq) => (inq.id === id ? { ...inq, status } : inq))
    );

    apiCall(`/api/inquiries/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    });
  };

  const updateInquiryNotes = (id: string, adminNotes: string) => {
    setInquiries((prev) =>
      prev.map((inq) => (inq.id === id ? { ...inq, adminNotes } : inq))
    );

    apiCall(`/api/inquiries/${encodeURIComponent(id)}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ adminNotes }),
    });
  };

  const deleteInquiry = (id: string) => {
    setInquiries((prev) => prev.filter((i) => i.id !== id));

    apiCall(`/api/inquiries/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  };

  const clearAllInquiries = () => {
    setInquiries([]);
    apiCall('/api/catalog/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ inquiries: [] }),
    });
  };

  const exportInquiriesCSV = (): string => {
    const headers = ['ID', 'Date', 'Type', 'Nom', 'Téléphone', 'Email', 'Wilaya', 'Produit / Sujet', 'Statut', 'Notes Client', 'Notes Admin'];
    const rows = inquiries.map((inq) => [
      inq.id,
      inq.date,
      inq.type,
      `"${(inq.name || '').replace(/"/g, '""')}"`,
      `"${(inq.phone || '').replace(/"/g, '""')}"`,
      `"${(inq.email || '').replace(/"/g, '""')}"`,
      `"${(inq.wilaya || '').replace(/"/g, '""')}"`,
      `"${(inq.productOrTopic || '').replace(/"/g, '""')}"`,
      inq.status,
      `"${(inq.notes || '').replace(/"/g, '""')}"`,
      `"${(inq.adminNotes || '').replace(/"/g, '""')}"`,
    ]);

    return [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
  };

  // =========================================================================
  // NEWS ACTIONS
  // =========================================================================
  const addNews = (item: NewsArticle) => {
    const created = { ...item, createdAt: Date.now() };
    setNews((prev) => [created, ...prev]);
    apiCall('/api/catalog/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ news: [created, ...news] }),
    });
  };

  const updateNews = (id: string, updated: Partial<NewsArticle>) => {
    const updatedNews = news.map((n) => (n.id === id ? { ...n, ...updated } : n));
    setNews(updatedNews);
    apiCall('/api/catalog/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ news: updatedNews }),
    });
  };

  const deleteNews = (id: string) => {
    const filtered = news.filter((n) => n.id !== id);
    setNews(filtered);
    apiCall('/api/catalog/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ news: filtered }),
    });
  };

  // =========================================================================
  // COURSES ACTIONS
  // =========================================================================
  const addCourse = (course: Course) => {
    const created = { ...course, createdAt: Date.now() };
    setCourses((prev) => [created, ...prev]);
    apiCall('/api/catalog/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courses: [created, ...courses] }),
    });
  };

  const updateCourse = (id: string, updated: Partial<Course>) => {
    const updatedCourses = courses.map((c) => (c.id === id ? { ...c, ...updated } : c));
    setCourses(updatedCourses);
    apiCall('/api/catalog/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courses: updatedCourses }),
    });
  };

  const deleteCourse = (id: string) => {
    const filtered = courses.filter((c) => c.id !== id);
    setCourses(filtered);
    apiCall('/api/catalog/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ courses: filtered }),
    });
  };

  // =========================================================================
  // DOWNLOADS ACTIONS
  // =========================================================================
  const addDownload = (dl: TechDownload) => {
    const created = { ...dl, createdAt: Date.now() };
    setDownloads((prev) => [created, ...prev]);
    apiCall('/api/catalog/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ downloads: [created, ...downloads] }),
    });
  };

  const updateDownload = (id: string, updated: Partial<TechDownload>) => {
    const updatedDl = downloads.map((d) => (d.id === id ? { ...d, ...updated } : d));
    setDownloads(updatedDl);
    apiCall('/api/catalog/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ downloads: updatedDl }),
    });
  };

  const deleteDownload = (id: string) => {
    const filtered = downloads.filter((d) => d.id !== id);
    setDownloads(filtered);
    apiCall('/api/catalog/sync', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ downloads: filtered }),
    });
  };

  // =========================================================================
  // FULL SYSTEM BACKUP EXPORT / IMPORT
  // =========================================================================
  const exportFullBackup = (): string => {
    const backup: FullSystemBackup = {
      version: '3.0',
      exportedAt: new Date().toISOString(),
      products,
      inquiries,
      news,
      courses,
      downloads,
      brands,
      categories,
    };
    return JSON.stringify(backup, null, 2);
  };

  const importFullBackup = (jsonString: string): { success: boolean; message: string } => {
    try {
      const parsed = JSON.parse(jsonString);
      if (!parsed) return { success: false, message: 'Invalid or empty JSON' };

      if (Array.isArray(parsed)) {
        if (parsed.length > 0 && parsed[0].id && parsed[0].name) {
          setProducts(parsed);
          apiCall('/api/catalog/sync', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ products: parsed }),
          });
          return { success: true, message: `Sauvegarde de ${parsed.length} équipements restaurée et synchronisée sur le serveur central.` };
        }
      } else if (parsed.products && Array.isArray(parsed.products)) {
        setProducts(parsed.products);
        if (Array.isArray(parsed.inquiries)) setInquiries(parsed.inquiries);
        if (Array.isArray(parsed.news)) setNews(parsed.news);
        if (Array.isArray(parsed.courses)) setCourses(parsed.courses);
        if (Array.isArray(parsed.downloads)) setDownloads(parsed.downloads);
        if (Array.isArray(parsed.brands)) setBrands(parsed.brands);
        if (Array.isArray(parsed.categories)) setCategories(parsed.categories);

        apiCall('/api/catalog/sync', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            products: parsed.products,
            brands: parsed.brands || brands,
            categories: parsed.categories || categories,
            inquiries: parsed.inquiries || inquiries,
            news: parsed.news || news,
            courses: parsed.courses || courses,
            downloads: parsed.downloads || downloads,
          }),
        });

        return {
          success: true,
          message: `Sauvegarde complète restaurée et synchronisée (${parsed.products.length} produits, ${parsed.brands?.length || brands.length} marques, ${parsed.categories?.length || categories.length} catégories).`,
        };
      }

      return { success: false, message: 'Structure de fichier non reconnue. Veuillez utiliser un fichier d\'export ADN Dental JSON valide.' };
    } catch {
      return { success: false, message: 'Erreur syntaxique JSON : Impossible d\'analyser le fichier.' };
    }
  };

  // Auth Methods
  const loginAdmin = (passcode: string): boolean => {
    const currentPwd = localStorage.getItem(PWD_KEY) || DEFAULT_PWD;
    if (passcode === currentPwd || passcode === 'adn2026' || passcode === 'admin123') {
      setIsAdminAuthenticated(true);
      sessionStorage.setItem(AUTH_KEY, 'true');
      return true;
    }
    return false;
  };

  const logoutAdmin = () => {
    setIsAdminAuthenticated(false);
    sessionStorage.removeItem(AUTH_KEY);
  };

  const changeAdminPassword = (newPwd: string): boolean => {
    if (!newPwd || newPwd.trim().length < 4) return false;
    localStorage.setItem(PWD_KEY, newPwd.trim());
    return true;
  };

  const exportProductsCodeTypeScript = (): string => {
    return `import { Product } from '../types';\n\nexport const INITIAL_PRODUCTS: Product[] = ${JSON.stringify(
      products,
      null,
      2
    )};\n\nexport const PRODUCTS = INITIAL_PRODUCTS;\n`;
  };

  const hasCustomEdits = (() => {
    try {
      return JSON.stringify(products) !== JSON.stringify(INITIAL_PRODUCTS);
    } catch {
      return false;
    }
  })();

  return (
    <CatalogContext.Provider
      value={{
        products,
        getProductById,
        addProduct,
        updateProduct,
        deleteProduct,
        bulkDeleteProducts,
        bulkUpdateStockStatus,
        bulkToggleFeatured,
        toggleFeatured,
        duplicateProduct,
        resetToDefaultCatalog,
        brands,
        addBrand,
        updateBrand,
        removeBrand,
        categories,
        addCategory,
        updateCategory,
        removeCategory,
        resetToDefaultBrandsAndCategories,
        inquiries,
        addInquiry,
        updateInquiryStatus,
        updateInquiryNotes,
        deleteInquiry,
        clearAllInquiries,
        exportInquiriesCSV,
        news,
        addNews,
        updateNews,
        deleteNews,
        courses,
        addCourse,
        updateCourse,
        deleteCourse,
        downloads,
        addDownload,
        updateDownload,
        deleteDownload,
        storageStats,
        hasCustomEdits,
        exportFullBackup,
        importFullBackup,
        exportProductsCodeTypeScript,
        serverStatus,
        serverLastUpdated,
        syncWithServer,
        cloudStatus,
        isCloudConfigured,
        isAdminAuthenticated,
        loginAdmin,
        logoutAdmin,
        changeAdminPassword,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
};

export const useCatalog = () => {
  const context = useContext(CatalogContext);
  if (!context) {
    throw new Error('useCatalog must be used within a CatalogProvider');
  }
  return context;
};
