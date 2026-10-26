import { initializeApp, getApps, getApp, FirebaseApp } from 'firebase/app';
import {
  getFirestore,
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
  Firestore,
  writeBatch
} from 'firebase/firestore';
import { Product, BrandItem, CategoryItem } from '../types';
import { INITIAL_PRODUCTS } from '../data/products';
import { INITIAL_BRANDS, INITIAL_CATEGORIES } from '../data/taxonomy';

export interface FirebaseConfigObject {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  storageBucket?: string;
  messagingSenderId?: string;
  appId?: string;
}

const LOCAL_STORAGE_FIREBASE_KEY = 'adn_dental_firebase_config_custom_v1';

// Helper to resolve Firebase configuration from multiple sources:
// 1. LocalStorage (configured via Admin UI)
// 2. Vite Environment Variables (VITE_FIREBASE_*)
export const getResolvedFirebaseConfig = (): FirebaseConfigObject => {
  // 1. Check custom saved in localStorage
  if (typeof window !== 'undefined') {
    try {
      const stored = localStorage.getItem(LOCAL_STORAGE_FIREBASE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.apiKey && parsed.projectId) {
          return parsed;
        }
      }
    } catch {}
  }

  // 2. Vite Environment Variables
  return {
    apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: import.meta.env.VITE_FIREBASE_APP_ID,
  };
};

export const saveCustomFirebaseConfig = (config: FirebaseConfigObject) => {
  if (typeof window !== 'undefined') {
    localStorage.setItem(LOCAL_STORAGE_FIREBASE_KEY, JSON.stringify(config));
    initializeFirebaseInstance();
  }
};

export const clearCustomFirebaseConfig = () => {
  if (typeof window !== 'undefined') {
    localStorage.removeItem(LOCAL_STORAGE_FIREBASE_KEY);
    initializeFirebaseInstance();
  }
};

export const isFirebaseConfigured = (): boolean => {
  const conf = getResolvedFirebaseConfig();
  return Boolean(
    conf.apiKey &&
    conf.projectId &&
    conf.apiKey.trim() !== '' &&
    conf.apiKey !== 'your-firebase-api-key'
  );
};

let app: FirebaseApp | null = null;
let db: Firestore | null = null;

export const initializeFirebaseInstance = (): Firestore | null => {
  const config = getResolvedFirebaseConfig();
  if (config.apiKey && config.projectId && config.apiKey !== 'your-firebase-api-key') {
    try {
      if (getApps().length > 0) {
        app = getApp();
      } else {
        app = initializeApp(config as Record<string, string>);
      }
      db = getFirestore(app);
      return db;
    } catch (err) {
      console.error('[Firebase] Failed to initialize Firebase app:', err);
      return null;
    }
  }
  return null;
};

// Auto-initialize on module load
initializeFirebaseInstance();

export const getFirestoreDb = (): Firestore | null => db || initializeFirebaseInstance();

// =========================================================================
// DIAGNOSTICS & LIVE CONNECTION TEST
// =========================================================================

export interface FirebaseDiagnosticResult {
  success: boolean;
  code?: string;
  message: string;
  solution?: string;
  configFound: boolean;
  detectedKeys: {
    apiKey: boolean;
    projectId: boolean;
    authDomain: boolean;
    storageBucket: boolean;
    appId: boolean;
  };
  sampleApiKey?: string;
  projectId?: string;
}

export const runFirebaseDiagnostics = async (): Promise<FirebaseDiagnosticResult> => {
  const config = getResolvedFirebaseConfig();
  const detectedKeys = {
    apiKey: Boolean(config.apiKey && config.apiKey.trim() !== ''),
    projectId: Boolean(config.projectId && config.projectId.trim() !== ''),
    authDomain: Boolean(config.authDomain && config.authDomain.trim() !== ''),
    storageBucket: Boolean(config.storageBucket && config.storageBucket.trim() !== ''),
    appId: Boolean(config.appId && config.appId.trim() !== ''),
  };

  const sampleApiKey = config.apiKey ? `${config.apiKey.slice(0, 6)}...${config.apiKey.slice(-4)}` : undefined;
  const projectId = config.projectId;

  if (!detectedKeys.apiKey || !detectedKeys.projectId) {
    return {
      success: false,
      configFound: false,
      code: 'MISSING_ENV_VARS',
      message: 'Variables d\'environnement Firebase manquantes ou non détectées.',
      solution: 'Sur Vercel, vérifiez que le nom des variables commence bien par "VITE_" (ex: VITE_FIREBASE_API_KEY et VITE_FIREBASE_PROJECT_ID) et n\'oubliez pas de cliquer sur "Redeploy" sur Vercel après les avoir ajoutées.',
      detectedKeys,
      sampleApiKey,
      projectId,
    };
  }

  // Ensure DB instance
  const firestore = getFirestoreDb();
  if (!firestore) {
    return {
      success: false,
      configFound: true,
      code: 'INIT_FAILED',
      message: 'Échec de l\'initialisation de Firebase avec les clés fournies.',
      solution: 'Vérifiez que la clé API (apiKey) et le Project ID sont corrects et sans espaces ou guillemets superflus.',
      detectedKeys,
      sampleApiKey,
      projectId,
    };
  }

  try {
    // Test 1: Read products collection
    const productsSnap = await getDocs(collection(firestore, 'products'));

    // Test 2: Write test document to verify permissions
    const testDocRef = doc(firestore, '_connection_test', 'ping');
    await setDoc(testDocRef, {
      testTimestamp: Date.now(),
      clientInfo: 'ADN Dental Connection Check',
    });

    return {
      success: true,
      configFound: true,
      message: `Connexion Firestore réussie ! (${productsSnap.size} produit(s) en base)`,
      solution: 'Votre base de données partagée Cloud Firestore est 100% active. Tout ajout ou modification sera visible en temps réel par tous les visiteurs.',
      detectedKeys,
      sampleApiKey,
      projectId,
    };
  } catch (err: any) {
    console.error('[Firebase Diagnostics Error]', err);
    const errorCode = err?.code || 'UNKNOWN_ERROR';
    let solution = 'Vérifiez la configuration dans Firebase Console.';

    if (errorCode === 'permission-denied') {
      solution = 'Vos règles Firestore bloquent l\'accès. Rendez-vous sur console.firebase.google.com > votre projet > Firestore Database > onglet "Règles", remplacez par : allow read, write: if true; et cliquez sur "Publier".';
    } else if (errorCode === 'unavailable') {
      solution = 'Service Firestore temporairement inaccessible ou la base Firestore n\'a pas encore été créée dans la console Firebase. Allez sur console.firebase.google.com > Build > Firestore Database et créez la base.';
    } else if (errorCode === 'not-found') {
      solution = `La base de données pour le projet "${projectId}" n'a pas été trouvée. Assurez-vous d'avoir cliqué sur "Créer une base de données" dans Firebase Console.`;
    }

    return {
      success: false,
      configFound: true,
      code: errorCode,
      message: `Erreur Firestore [${errorCode}] : ${err.message || 'Échec de communication'}`,
      solution,
      detectedKeys,
      sampleApiKey,
      projectId,
    };
  }
};

// =========================================================================
// CLOUD FIRESTORE CATALOG SERVICES
// =========================================================================

export const fetchCloudCatalog = async (): Promise<{
  products: Product[];
  brands: BrandItem[];
  categories: CategoryItem[];
} | null> => {
  const currentDb = getFirestoreDb();
  if (!currentDb) return null;
  try {
    const productsSnap = await getDocs(collection(currentDb, 'products'));
    const products: Product[] = [];
    productsSnap.forEach((docSnap) => {
      products.push(docSnap.data() as Product);
    });

    const brandsSnap = await getDocs(collection(currentDb, 'brands'));
    const brands: BrandItem[] = [];
    brandsSnap.forEach((docSnap) => {
      brands.push(docSnap.data() as BrandItem);
    });

    const categoriesSnap = await getDocs(collection(currentDb, 'categories'));
    const categories: CategoryItem[] = [];
    categoriesSnap.forEach((docSnap) => {
      categories.push(docSnap.data() as CategoryItem);
    });

    return {
      products,
      brands: brands.length > 0 ? brands : INITIAL_BRANDS,
      categories: categories.length > 0 ? categories : INITIAL_CATEGORIES,
    };
  } catch (error) {
    console.error('[Firebase] Error fetching catalog from Firestore:', error);
    return null;
  }
};

export const subscribeToCloudCatalog = (
  onProducts: (products: Product[]) => void,
  onError?: (err: Error) => void
): (() => void) => {
  const currentDb = getFirestoreDb();
  if (!currentDb) return () => {};

  try {
    const unsubscribe = onSnapshot(
      collection(currentDb, 'products'),
      (snapshot) => {
        const cloudProducts: Product[] = [];
        snapshot.forEach((docSnap) => {
          cloudProducts.push(docSnap.data() as Product);
        });
        onProducts(cloudProducts);
      },
      (error) => {
        console.warn('[Firebase] Snapshot error:', error);
        if (onError) onError(error);
      }
    );
    return unsubscribe;
  } catch (err: any) {
    console.warn('[Firebase] Unable to subscribe to Firestore:', err);
    return () => {};
  }
};

export const saveProductToCloud = async (product: Product): Promise<boolean> => {
  const currentDb = getFirestoreDb();
  if (!currentDb) return false;
  try {
    const docRef = doc(currentDb, 'products', product.id);
    await setDoc(docRef, product, { merge: true });
    return true;
  } catch (error) {
    console.error('[Firebase] Error saving product to Firestore:', error);
    throw error;
  }
};

export const deleteProductFromCloud = async (productId: string): Promise<boolean> => {
  const currentDb = getFirestoreDb();
  if (!currentDb) return false;
  try {
    const docRef = doc(currentDb, 'products', productId);
    await deleteDoc(docRef);
    return true;
  } catch (error) {
    console.error('[Firebase] Error deleting product from Firestore:', error);
    throw error;
  }
};

export const seedCloudDatabaseIfEmpty = async (): Promise<boolean> => {
  const currentDb = getFirestoreDb();
  if (!currentDb) return false;
  try {
    const productsSnap = await getDocs(collection(currentDb, 'products'));
    if (productsSnap.empty) {
      console.log('[Firebase] Cloud database is empty. Seeding initial catalog items...');
      const batch = writeBatch(currentDb);

      // Seed initial products
      INITIAL_PRODUCTS.forEach((prod) => {
        const ref = doc(currentDb, 'products', prod.id);
        batch.set(ref, prod);
      });

      // Seed initial brands
      INITIAL_BRANDS.forEach((brand) => {
        const ref = doc(currentDb, 'brands', brand.id);
        batch.set(ref, brand);
      });

      // Seed initial categories
      INITIAL_CATEGORIES.forEach((cat) => {
        const ref = doc(currentDb, 'categories', cat.id);
        batch.set(ref, cat);
      });

      await batch.commit();
      console.log('[Firebase] Initial catalog successfully seeded to Firestore.');
      return true;
    }
    return false;
  } catch (error) {
    console.error('[Firebase] Error seeding initial catalog:', error);
    return false;
  }
};
