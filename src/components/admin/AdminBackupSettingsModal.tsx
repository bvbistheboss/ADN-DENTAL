import React, { useState, useRef } from 'react';
import { useCatalog } from '../../context/CatalogContext';
import {
  Download,
  Upload,
  HardDrive,
  KeyRound,
  RotateCcw,
  ShieldCheck,
  X,
  Check,
  AlertTriangle,
  FileCode2,
  Database,
  Cloud,
  Copy,
  ExternalLink,
  Activity,
  RefreshCw,
  CheckCircle2,
  XCircle,
  AlertCircle
} from 'lucide-react';
import {
  runFirebaseDiagnostics,
  saveCustomFirebaseConfig,
  clearCustomFirebaseConfig,
  FirebaseDiagnosticResult,
  getResolvedFirebaseConfig,
} from '../../services/firebase';

interface AdminBackupSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const AdminBackupSettingsModal: React.FC<AdminBackupSettingsModalProps> = ({
  isOpen,
  onClose,
}) => {
  const {
    storageStats,
    exportFullBackup,
    importFullBackup,
    resetToDefaultCatalog,
    changeAdminPassword,
    exportProductsCodeTypeScript,
    cloudStatus,
    isCloudConfigured,
  } = useCatalog();

  const [activeSubTab, setActiveSubTab] = useState<'backup' | 'password' | 'cloud' | 'reset'>('backup');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [jsonInput, setJsonInput] = useState('');
  const [toast, setToast] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Cloud Diagnostics & Quick Paste State
  const [diagnosticLoading, setDiagnosticLoading] = useState(false);
  const [diagnosticResult, setDiagnosticResult] = useState<FirebaseDiagnosticResult | null>(null);
  const [rawConfigSnippet, setRawConfigSnippet] = useState('');

  if (!isOpen) return null;

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handleRunDiagnostics = async () => {
    setDiagnosticLoading(true);
    try {
      const res = await runFirebaseDiagnostics();
      setDiagnosticResult(res);
      if (res.success) {
        showToast('Diagnostic réussi : Connexion Cloud Firestore validée !');
      }
    } catch (e: any) {
      setDiagnosticResult({
        success: false,
        configFound: false,
        message: 'Erreur inattendue pendant le diagnostic : ' + (e?.message || 'Inconnue'),
        solution: 'Vérifiez les clés de configuration Firebase.',
        detectedKeys: { apiKey: false, projectId: false, authDomain: false, storageBucket: false, appId: false },
      });
    } finally {
      setDiagnosticLoading(false);
    }
  };

  const handleSavePastedConfig = async () => {
    if (!rawConfigSnippet.trim()) {
      alert('Veuillez coller votre objet de configuration Firebase.');
      return;
    }

    try {
      let parsedConfig: any = null;
      try {
        parsedConfig = JSON.parse(rawConfigSnippet);
      } catch {
        // Regex extraction if user pasted Javascript object: const firebaseConfig = { ... }
        const extract = (field: string) => {
          const regex = new RegExp(`['"]?${field}['"]?\\s*:\\s*['"\`]?([^'",\`\\s\\n}]+)['"\`]?`, 'i');
          const match = rawConfigSnippet.match(regex);
          return match ? match[1] : undefined;
        };

        parsedConfig = {
          apiKey: extract('apiKey'),
          authDomain: extract('authDomain'),
          projectId: extract('projectId'),
          storageBucket: extract('storageBucket'),
          messagingSenderId: extract('messagingSenderId'),
          appId: extract('appId'),
        };
      }

      if (!parsedConfig || !parsedConfig.apiKey || !parsedConfig.projectId) {
        alert('Impossible de trouver "apiKey" et "projectId" dans le texte collé. Vérifiez le format.');
        return;
      }

      saveCustomFirebaseConfig(parsedConfig);
      showToast('Configuration Firebase enregistrée avec succès !');
      setRawConfigSnippet('');
      // Run test immediately
      handleRunDiagnostics();
    } catch (err: any) {
      alert('Erreur lors du traitement de la configuration : ' + err.message);
    }
  };

  const handleDownloadFirebaseConfigJson = () => {
    const current = getResolvedFirebaseConfig();
    const jsonStr = JSON.stringify(
      {
        apiKey: current.apiKey || '',
        authDomain: current.authDomain || '',
        projectId: current.projectId || '',
        storageBucket: current.storageBucket || '',
        messagingSenderId: current.messagingSenderId || '',
        appId: current.appId || '',
      },
      null,
      2
    );

    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'firebase-config.json';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Fichier "firebase-config.json" téléchargé !');
  };

  const handleExportJSON = () => {
    const jsonString = exportFullBackup();
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `adn_dental_full_backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Fichier de sauvegarde complet exporté !');
  };

  const handleImportFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        const res = importFullBackup(text);
        if (res.success) {
          showToast(res.message);
        } else {
          alert(`Erreur d'import : ${res.message}`);
        }
      };
      reader.readAsText(file);
    }
  };

  const handlePasteImport = () => {
    if (!jsonInput.trim()) {
      alert('Veuillez coller le JSON de sauvegarde.');
      return;
    }
    const res = importFullBackup(jsonInput);
    if (res.success) {
      showToast(res.message);
      setJsonInput('');
    } else {
      alert(`Erreur d'import : ${res.message}`);
    }
  };

  const handleCopyCode = () => {
    try {
      const code = exportProductsCodeTypeScript();
      navigator.clipboard.writeText(code);
      showToast('Code complet products.ts copié dans le presse-papier !');
    } catch {
      alert('Impossible de copier automatiquement.');
    }
  };

  const handleDownloadTSFile = () => {
    const code = exportProductsCodeTypeScript();
    const blob = new Blob([code], { type: 'text/typescript' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'products.ts';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast('Fichier "products.ts" téléchargé !');
  };

  const handlePasswordChange = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 4) {
      alert('Le mot de passe doit contenir au moins 4 caractères.');
      return;
    }
    if (newPassword !== confirmPassword) {
      alert('Les mots de passe ne correspondent pas.');
      return;
    }
    const success = changeAdminPassword(newPassword);
    if (success) {
      showToast('Mot de passe de sécurité mis à jour !');
      setNewPassword('');
      setConfirmPassword('');
    } else {
      alert('Impossible de changer le mot de passe.');
    }
  };

  const handleFactoryReset = () => {
    if (
      confirm(
        'ATTENTION : Êtes-vous sûr de vouloir restaurer les paramètres d\'usine ? Cela réinitialisera tous les produits, news, cours et téléchargements par défaut.'
      )
    ) {
      resetToDefaultCatalog();
      showToast('Système réinitialisé aux valeurs d\'usine.');
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-[150] bg-black/85 backdrop-blur-md flex items-center justify-center p-4">
      <div className="bg-zinc-900 border border-zinc-800 w-full max-w-2xl rounded-3xl p-6 sm:p-8 text-white relative shadow-2xl space-y-6 max-h-[90vh] overflow-y-auto">
        
        {/* Toast */}
        {toast && (
          <div className="fixed bottom-6 right-6 z-[160] bg-emerald-600 text-white px-5 py-3 rounded-2xl shadow-2xl text-xs font-bold uppercase flex items-center gap-2">
            <Check className="w-4 h-4" />
            <span>{toast}</span>
          </div>
        )}

        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800 pb-4">
          <div className="flex items-center gap-2.5">
            <Database className="w-5 h-5 text-[#FF6600]" />
            <h2 className="text-xl font-black uppercase font-['Space_Grotesk'] text-white">
              Sauvegardes & Paramètres Système
            </h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-zinc-800 text-zinc-400 hover:text-white"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Storage Health Gauge */}
        <div className="bg-black/60 border border-zinc-800 rounded-2xl p-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-zinc-400 flex items-center gap-1.5">
              <HardDrive className="w-4 h-4 text-[#FF6600]" />
              <span>Espace Mémoire Local Utilisé</span>
            </span>
            <span className="font-mono font-bold text-white">
              {storageStats.usedFormatted} ({storageStats.percentOfQuota}% du quota sécurisé)
            </span>
          </div>

          <div className="w-full h-2 bg-zinc-800 rounded-full overflow-hidden">
            <div
              className={`h-full transition-all duration-500 ${
                storageStats.percentOfQuota > 75 ? 'bg-red-500' : 'bg-[#FF6600]'
              }`}
              style={{ width: `${Math.max(2, storageStats.percentOfQuota)}%` }}
            />
          </div>
          <div className="text-[10px] text-zinc-500">
            Toutes les modifications du catalogue et leads sont stockées en mémoire locale protégée et persistante.
          </div>
        </div>

        {/* Sub-tabs */}
        <div className="flex border-b border-zinc-800 gap-2">
          <button
            onClick={() => setActiveSubTab('backup')}
            className={`pb-3 px-3 text-xs font-bold uppercase transition-all ${
              activeSubTab === 'backup'
                ? 'text-[#FF6600] border-b-2 border-[#FF6600]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Sauvegarde JSON
          </button>
          <button
            onClick={() => setActiveSubTab('password')}
            className={`pb-3 px-3 text-xs font-bold uppercase transition-all ${
              activeSubTab === 'password'
                ? 'text-[#FF6600] border-b-2 border-[#FF6600]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Mot de passe Admin
          </button>
          <button
            onClick={() => setActiveSubTab('cloud')}
            className={`pb-3 px-3 text-xs font-bold uppercase transition-all flex items-center gap-1.5 ${
              activeSubTab === 'cloud'
                ? 'text-[#FF6600] border-b-2 border-[#FF6600]'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Cloud className="w-3.5 h-3.5 text-[#FF6600]" />
            <span>Base Partagée (Vercel)</span>
            <span className={`w-2 h-2 rounded-full ${isCloudConfigured ? 'bg-emerald-400' : 'bg-amber-400'}`} />
          </button>
          <button
            onClick={() => setActiveSubTab('reset')}
            className={`pb-3 px-3 text-xs font-bold uppercase transition-all ${
              activeSubTab === 'reset'
                ? 'text-red-400 border-b-2 border-red-500'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            Réinitialisation Usine
          </button>
        </div>

        {/* TAB 1: Backup & Restore */}
        {activeSubTab === 'backup' && (
          <div className="space-y-6 animate-in fade-in duration-150">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Export */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-black uppercase text-white flex items-center gap-1.5 mb-1">
                    <Download className="w-4 h-4 text-[#FF6600]" />
                    <span>Exporter Sauvegarde</span>
                  </h4>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    Téléchargez un fichier .JSON complet contenant vos produits, leads clients, news et formations.
                  </p>
                </div>
                <button
                  onClick={handleExportJSON}
                  className="bg-[#FF6600] hover:bg-[#ff771c] text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger .JSON</span>
                </button>
              </div>

              {/* Import File */}
              <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3 flex flex-col justify-between">
                <div>
                  <h4 className="text-xs font-black uppercase text-white flex items-center gap-1.5 mb-1">
                    <Upload className="w-4 h-4 text-emerald-400" />
                    <span>Importer Fichier</span>
                  </h4>
                  <p className="text-[11px] text-zinc-400 leading-relaxed">
                    Restaurez un fichier JSON de sauvegarde précédemment exporté.
                  </p>
                </div>
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  <span>Sélectionner Fichier</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </div>
            </div>

            {/* Paste JSON directly */}
            <div className="space-y-2">
              <label className="text-[11px] font-bold uppercase text-zinc-400 flex items-center gap-1.5">
                <FileCode2 className="w-3.5 h-3.5 text-[#FF6600]" />
                <span>Ou coller du code JSON directement :</span>
              </label>
              <textarea
                value={jsonInput}
                onChange={(e) => setJsonInput(e.target.value)}
                placeholder="Collez ici le contenu JSON complet..."
                rows={3}
                className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-xs font-mono text-zinc-300 focus:outline-none focus:border-[#FF6600]"
              />
              <div className="flex justify-end">
                <button
                  onClick={handlePasteImport}
                  className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2 rounded-xl text-xs font-bold uppercase cursor-pointer"
                >
                  Restaurer depuis le texte
                </button>
              </div>
            </div>

            {/* Permanent Code Export (products.ts) */}
            <div className="bg-black/60 border border-zinc-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase text-white flex items-center gap-1.5">
                  <FileCode2 className="w-4 h-4 text-[#FF6600]" />
                  <span>Pérennité du Code Source (products.ts)</span>
                </h4>
                <span className="bg-[#FF6600]/20 text-[#FF6600] text-[9px] font-bold px-2 py-0.5 rounded-full">
                  Idéal Développeur & Mises à Jour
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                « Vais-je perdre mes modifications si je mets à jour le site web ? » : Vos modifications sont stockées dans ce navigateur. Pour qu'elles soient gravées dans le code source du projet pour tous les visiteurs du monde entier et lors des futurs déploiements, exportez le code TypeScript du catalogue :
              </p>
              <div className="flex flex-wrap gap-2 pt-1">
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="bg-[#FF6600] hover:bg-[#ff771c] text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  <span>Copier le Code products.ts</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadTSFile}
                  className="bg-zinc-800 hover:bg-zinc-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger products.ts</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: Change Password */}
        {activeSubTab === 'password' && (
          <form onSubmit={handlePasswordChange} className="space-y-4 animate-in fade-in duration-150">
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-4 space-y-1">
              <div className="text-xs font-bold text-white flex items-center gap-1.5">
                <KeyRound className="w-4 h-4 text-[#FF6600]" />
                <span>Sécurité du Portail Staff</span>
              </div>
              <p className="text-[11px] text-zinc-400">
                Mot de passe par défaut : <span className="font-mono text-[#FF6600] font-bold">adn2026</span>
              </p>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase text-zinc-300">Nouveau Mot de Passe</label>
              <input
                type="password"
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 4 caractères"
                className="w-full bg-black border border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6600]"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-bold uppercase text-zinc-300">Confirmer Nouveau Mot de Passe</label>
              <input
                type="password"
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Répétez le mot de passe"
                className="w-full bg-black border border-zinc-700 rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#FF6600]"
              />
            </div>

            <div className="pt-2 flex justify-end">
              <button
                type="submit"
                className="bg-[#FF6600] hover:bg-[#ff771c] text-white px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider"
              >
                Mettre à jour le mot de passe
              </button>
            </div>
          </form>
        )}

        {/* TAB: Cloud Database (Vercel) */}
        {activeSubTab === 'cloud' && (
          <div className="space-y-5 animate-in fade-in duration-150">
            {/* Status Banner */}
            <div className={`p-4 rounded-2xl border ${
              isCloudConfigured
                ? 'bg-emerald-950/40 border-emerald-500/40 text-emerald-300'
                : 'bg-amber-950/40 border-amber-500/40 text-amber-300'
            }`}>
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 font-bold text-sm">
                  <span className={`w-3 h-3 rounded-full ${isCloudConfigured ? 'bg-emerald-400 animate-pulse' : 'bg-amber-400'}`} />
                  <span>
                    {isCloudConfigured
                      ? 'Base de données partagée Cloud (Firestore) : CONNECTÉE'
                      : 'Base partagée Cloud : NON CONFIGURÉE (Mode local actif)'}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleRunDiagnostics}
                  disabled={diagnosticLoading}
                  className="bg-black/60 hover:bg-black text-white px-3 py-1.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 transition-all border border-zinc-700 cursor-pointer disabled:opacity-50"
                >
                  <Activity className={`w-3.5 h-3.5 ${diagnosticLoading ? 'animate-spin text-[#FF6600]' : 'text-emerald-400'}`} />
                  <span>{diagnosticLoading ? 'Test en cours...' : 'Tester la connexion'}</span>
                </button>
              </div>

              <p className="text-xs mt-1.5 opacity-90 leading-relaxed">
                {isCloudConfigured
                  ? 'Vos modifications de catalogue (ajouts, modifications, suppressions) sont immédiatement propagées en direct sur le site web pour tous les visiteurs et appareils.'
                  : 'Sur Vercel, les ajouts restent dans votre navigateur tant qu\'une base Cloud Firestore n\'est pas reliée. Utilisez l\'outil de diagnostic ci-dessous pour identifier précisément ce qui bloque.'}
              </p>
            </div>

            {/* Diagnostic Result Box */}
            {diagnosticResult && (
              <div className={`p-4 rounded-2xl border ${
                diagnosticResult.success
                  ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-200'
                  : 'bg-red-950/40 border-red-500/50 text-red-200'
              } space-y-3`}>
                <div className="flex items-center gap-2 font-bold text-xs uppercase tracking-wider">
                  {diagnosticResult.success ? (
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                  ) : (
                    <XCircle className="w-4 h-4 text-red-400" />
                  )}
                  <span>Résultat du Diagnostic : {diagnosticResult.success ? 'Succès' : 'Problème Détecté'}</span>
                </div>

                <p className="text-xs font-medium leading-relaxed">
                  {diagnosticResult.message}
                </p>

                {/* Detected Keys Breakdown */}
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px] font-mono bg-black/60 p-3 rounded-xl border border-zinc-800">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${diagnosticResult.detectedKeys.apiKey ? 'bg-emerald-400' : 'bg-red-400'}`} />
                    <span>apiKey: {diagnosticResult.detectedKeys.apiKey ? (diagnosticResult.sampleApiKey || 'OK') : 'MANQUANT'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${diagnosticResult.detectedKeys.projectId ? 'bg-emerald-400' : 'bg-red-400'}`} />
                    <span>projectId: {diagnosticResult.projectId || 'MANQUANT'}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className={`w-2 h-2 rounded-full ${diagnosticResult.detectedKeys.authDomain ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                    <span>authDomain: {diagnosticResult.detectedKeys.authDomain ? 'OK' : 'Optionnel'}</span>
                  </div>
                </div>

                {diagnosticResult.solution && (
                  <div className="bg-black/40 border border-white/10 rounded-xl p-3 text-xs space-y-1">
                    <span className="font-bold text-[#FF6600] flex items-center gap-1">
                      <AlertCircle className="w-3.5 h-3.5" />
                      <span>Action requise pour corriger :</span>
                    </span>
                    <p className="text-zinc-300 leading-relaxed text-[11px]">
                      {diagnosticResult.solution}
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* FAST TRACK: Paste Configuration Directly */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
                  <Cloud className="w-4 h-4 text-[#FF6600]" />
                  <span>Configuration Directe (Collez vos clés Firebase)</span>
                </h4>
                {isCloudConfigured && (
                  <button
                    type="button"
                    onClick={() => {
                      if (confirm('Effacer la configuration personnalisée ?')) {
                        clearCustomFirebaseConfig();
                        showToast('Configuration réinitialisée');
                        handleRunDiagnostics();
                      }
                    }}
                    className="text-[10px] text-red-400 hover:text-red-300 underline cursor-pointer"
                  >
                    Effacer mes clés
                  </button>
                )}
              </div>

              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Vous pouvez coller ci-dessous le bloc <code className="text-zinc-200 bg-zinc-900 px-1 py-0.5 rounded">const firebaseConfig = &#123; ... &#125;;</code> ou le JSON copié depuis Firebase Console :
              </p>

              <textarea
                value={rawConfigSnippet}
                onChange={(e) => setRawConfigSnippet(e.target.value)}
                placeholder={`const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "adn-dental.firebaseapp.com",
  projectId: "adn-dental",
  storageBucket: "adn-dental.appspot.com",
  messagingSenderId: "...",
  appId: "..."
};`}
                rows={5}
                className="w-full bg-black border border-zinc-800 rounded-xl p-3 text-xs font-mono text-zinc-300 focus:outline-none focus:border-[#FF6600]"
              />

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  type="button"
                  onClick={handleSavePastedConfig}
                  className="bg-[#FF6600] hover:bg-[#ff771c] text-white px-4 py-2 rounded-xl text-xs font-black uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-[#FF6600]/25"
                >
                  <Check className="w-3.5 h-3.5" />
                  <span>Enregistrer & Tester</span>
                </button>

                <button
                  type="button"
                  onClick={handleDownloadFirebaseConfigJson}
                  className="bg-zinc-800 hover:bg-zinc-700 text-white px-3.5 py-2 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 transition-all cursor-pointer border border-zinc-700"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Télécharger firebase-config.json</span>
                </button>
              </div>
            </div>

            {/* Steps Guide & Vercel Checklist */}
            <div className="bg-zinc-950 border border-zinc-800 rounded-2xl p-5 space-y-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-white flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-[#FF6600]" />
                <span>Pourquoi « Ça ne marche toujours pas » sur Vercel ? (4 Causes Fréquentes)</span>
              </h4>

              <div className="space-y-3 text-xs text-zinc-300">
                <div className="flex gap-3 bg-zinc-900/60 p-3 rounded-xl border border-zinc-800/80">
                  <span className="w-5 h-5 rounded-full bg-[#FF6600] text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">1</span>
                  <div>
                    <span className="font-bold text-white">Avez-vous cliqué sur « Redeploy » dans Vercel ?</span>
                    <p className="text-zinc-400 text-[11px] mt-0.5">
                      Vite compile les variables <code className="text-zinc-300">VITE_*</code> au moment du <strong>build</strong>. Si vous ajoutez les variables dans Vercel sans relancer un déploiement, votre site tourne toujours sur l'ancien code où les variables valent <code className="text-zinc-300">undefined</code> !
                      <br /><span className="text-[#FF6600] font-bold">Action :</span> Sur Vercel &gt; Deployments &gt; cliquez sur les trois petits points &gt; <strong>Redeploy</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 bg-zinc-900/60 p-3 rounded-xl border border-zinc-800/80">
                  <span className="w-5 h-5 rounded-full bg-[#FF6600] text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">2</span>
                  <div>
                    <span className="font-bold text-white">Vos règles Firestore sont-elles bloquées en écriture ?</span>
                    <p className="text-zinc-400 text-[11px] mt-0.5">
                      Lors de la création de la base sur Firebase, si vous avez choisi « Mode production », Firebase interdit toute lecture et écriture (<code className="text-zinc-300">allow read, write: if false;</code>).
                      <br /><span className="text-[#FF6600] font-bold">Action :</span> Dans Firebase Console &gt; Firestore Database &gt; onglet <strong>Règles</strong>, mettez <code className="text-emerald-400">allow read, write: if true;</code> puis cliquez sur <strong>Publier</strong>.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 bg-zinc-900/60 p-3 rounded-xl border border-zinc-800/80">
                  <span className="w-5 h-5 rounded-full bg-[#FF6600] text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">3</span>
                  <div>
                    <span className="font-bold text-white">Le code mis à jour a-t-il été poussé sur GitHub ?</span>
                    <p className="text-zinc-400 text-[11px] mt-0.5">
                      Les fichiers Firebase (<code className="text-zinc-300">src/services/firebase.ts</code>) doivent impérativement être présents sur votre branche GitHub connectée à Vercel.
                    </p>
                  </div>
                </div>

                <div className="flex gap-3 bg-zinc-900/60 p-3 rounded-xl border border-zinc-800/80">
                  <span className="w-5 h-5 rounded-full bg-[#FF6600] text-white flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">4</span>
                  <div>
                    <span className="font-bold text-white">Le préfixe VITE_ a-t-il été respecté dans Vercel ?</span>
                    <p className="text-zinc-400 text-[11px] mt-0.5">
                      Vite ignore systématiquement toute variable qui ne commence pas par <code className="text-zinc-200">VITE_</code>.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 3: Factory Reset */}
        {activeSubTab === 'reset' && (
          <div className="space-y-4 animate-in fade-in duration-150">
            <div className="bg-red-500/10 border border-red-500/30 rounded-2xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-red-400 font-black text-sm uppercase">
                <AlertTriangle className="w-5 h-5" />
                <span>Zone Dangereuse : Réinitialisation Complète</span>
              </div>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Cette opération remettra à zéro le catalogue officiel avec les produits initiaux (DWX-53DC, Zubler Vario Press, Castellini Puma ELI, etc.) et effacera les modifications personnalisées non sauvegardées.
              </p>
              <button
                onClick={handleFactoryReset}
                className="bg-red-600 hover:bg-red-500 text-white px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider flex items-center gap-2 cursor-pointer shadow-lg shadow-red-900/30"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Restaurer Valeurs d'Usine ADN Dental</span>
              </button>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
