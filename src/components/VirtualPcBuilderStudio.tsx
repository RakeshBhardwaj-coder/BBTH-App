import { useState, useRef, useEffect } from 'react';
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  X,
  Cpu,
  Zap,
  DollarSign,
  Search,
  Check,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  Layers,
  ShoppingBag,
} from 'lucide-react';
import { PC_COMPONENT_CATALOG } from '../data/pcComponentCatalog';
import { lookupComponentViaAi } from '../services/aiComponentLookup';
import type { PcComponentCategory, PcComponentItem, CustomPcBuild } from '../types/pcBuilder';

interface VirtualPcBuilderStudioProps {
  open: boolean;
  onClose: () => void;
}

const CATEGORY_TABS: { id: PcComponentCategory; label: string; iconStr: string }[] = [
  { id: 'cpu', label: 'Processor (CPU)', iconStr: 'cpu' },
  { id: 'gpu', label: 'Graphics Card (GPU)', iconStr: 'gpu' },
  { id: 'motherboard', label: 'Motherboard', iconStr: 'mb' },
  { id: 'ram', label: 'Memory (RAM)', iconStr: 'ram' },
  { id: 'storage', label: 'NVMe SSD', iconStr: 'ssd' },
  { id: 'cooler', label: 'CPU Cooler', iconStr: 'cooler' },
  { id: 'case', label: 'Cabinet / Case', iconStr: 'case' },
  { id: 'smps', label: 'Power Supply (SMPS)', iconStr: 'smps' },
  { id: 'fan', label: 'Case Fans', iconStr: 'fan' },
];

export function VirtualPcBuilderStudio({ open, onClose }: VirtualPcBuilderStudioProps) {
  const [activeTab, setActiveTab] = useState<PcComponentCategory>('cpu');
  const [searchQuery, setSearchQuery] = useState('');
  const [searching, setSearching] = useState(false);
  const [searchNotice, setSearchNotice] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  // Current build state initialized with default high-performance setup
  const [build, setBuild] = useState<CustomPcBuild>({
    name: 'Dabhra Custom Apex Rig v1',
    cpu: PC_COMPONENT_CATALOG.cpu[0],
    gpu: PC_COMPONENT_CATALOG.gpu[0],
    motherboard: PC_COMPONENT_CATALOG.motherboard[0],
    ram: PC_COMPONENT_CATALOG.ram[0],
    storage: PC_COMPONENT_CATALOG.storage[0],
    cooler: PC_COMPONENT_CATALOG.cooler[0],
    case: PC_COMPONENT_CATALOG.case[0],
    smps: PC_COMPONENT_CATALOG.smps[0],
    fans: [PC_COMPONENT_CATALOG.fan[0]],
  });

  // Three.js viewport refs
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [highlightedCategory, setHighlightedCategory] = useState<PcComponentCategory | null>(null);

  // Calculations
  const totalWattage =
    build.cpu.wattage +
    build.gpu.wattage +
    build.motherboard.wattage +
    build.ram.wattage +
    build.storage.wattage +
    build.cooler.wattage +
    build.case.wattage +
    build.fans.reduce((acc, f) => acc + f.wattage, 0) +
    50; // base system overhead

  const recommendedSmpsWatts = Math.ceil((totalWattage * 1.3) / 50) * 50;
  const isSmpsSufficient = build.smps.wattage >= totalWattage;

  const totalPriceInr =
    build.cpu.priceInr +
    build.gpu.priceInr +
    build.motherboard.priceInr +
    build.ram.priceInr +
    build.storage.priceInr +
    build.cooler.priceInr +
    build.case.priceInr +
    build.smps.priceInr +
    build.fans.reduce((acc, f) => acc + f.priceInr, 0);

  const totalPriceUsd =
    build.cpu.priceUsd +
    build.gpu.priceUsd +
    build.motherboard.priceUsd +
    build.ram.priceUsd +
    build.storage.priceUsd +
    build.cooler.priceUsd +
    build.case.priceUsd +
    build.smps.priceUsd +
    build.fans.reduce((acc, f) => acc + f.priceUsd, 0);

  const avgPerformanceScore = Math.round(
    (build.cpu.performanceScore * 0.35 +
      build.gpu.performanceScore * 0.45 +
      build.ram.performanceScore * 0.1 +
      build.storage.performanceScore * 0.1)
  );

  // Initialize Three.js 3D PC Rig in Studio modal
  useEffect(() => {
    if (!open) return;
    const mountEl = mountRef.current;
    if (!mountEl) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    } catch {
      return;
    }

    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.15;
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;

    const w = Math.max(mountEl.clientWidth, 300);
    const h = Math.max(mountEl.clientHeight, 350);
    renderer.setSize(w, h);
    mountEl.innerHTML = '';
    mountEl.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x030712);
    scene.fog = new THREE.FogExp2(0x030712, 0.035);

    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const roomEnv = new RoomEnvironment();
    const envRT = pmremGenerator.fromScene(roomEnv, 0.04);
    scene.environment = envRT.texture;
    roomEnv.dispose();
    pmremGenerator.dispose();

    const camera = new THREE.PerspectiveCamera(40, w / h, 0.1, 50);
    camera.position.set(3.5, 2.2, 4.2);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(0, 0.5, 0);
    controls.enableDamping = true;
    controls.dampingFactor = 0.06;
    controls.minDistance = 2;
    controls.maxDistance = 8;
    controls.update();

    // Lighting
    const hemi = new THREE.HemisphereLight(0xffffff, 0x1e293b, 1.2);
    scene.add(hemi);

    const dirLight = new THREE.DirectionalLight(0x60a5fa, 2.2);
    dirLight.position.set(4, 6, 4);
    dirLight.castShadow = true;
    scene.add(dirLight);

    const rimLight = new THREE.DirectionalLight(0xf59e0b, 1.5);
    rimLight.position.set(-4, 3, -4);
    scene.add(rimLight);

    // Build 3D PC Chassis & Components group
    const pcGroup = new THREE.Group();
    scene.add(pcGroup);

    // Chassis Glass Frame
    const caseGeo = new THREE.BoxGeometry(2.2, 3.2, 2.4);
    const caseMat = new THREE.MeshPhysicalMaterial({
      color: 0x0f172a,
      metalness: 0.8,
      roughness: 0.2,
      transparent: true,
      opacity: 0.25,
      transmission: 0.9,
    });
    const caseMesh = new THREE.Mesh(caseGeo, caseMat);
    caseMesh.position.set(0, 1.4, 0);
    pcGroup.add(caseMesh);

    // Motherboard Tray
    const mbGeo = new THREE.BoxGeometry(0.1, 2.4, 1.8);
    const mbMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.5 });
    const mbMesh = new THREE.Mesh(mbGeo, mbMat);
    mbMesh.position.set(-0.4, 1.4, 0);
    pcGroup.add(mbMesh);

    // CPU Cooler (highlighted if activeTab === 'cooler' or 'cpu')
    const coolerGeo = new THREE.BoxGeometry(0.6, 0.7, 0.6);
    const coolerColor = highlightedCategory === 'cooler' || highlightedCategory === 'cpu' ? 0x3b82f6 : 0x334155;
    const coolerMat = new THREE.MeshStandardMaterial({ color: coolerColor, metalness: 0.9, roughness: 0.2 });
    const coolerMesh = new THREE.Mesh(coolerGeo, coolerMat);
    coolerMesh.position.set(-0.35, 1.6, 0);
    pcGroup.add(coolerMesh);

    // RAM Sticks
    const ramGroup = new THREE.Group();
    for (let i = 0; i < 2; i++) {
      const ramGeo = new THREE.BoxGeometry(0.08, 0.5, 0.2);
      const ramMat = new THREE.MeshStandardMaterial({
        color: highlightedCategory === 'ram' ? 0x3b82f6 : 0x818cf8,
        emissive: highlightedCategory === 'ram' ? 0x1d4ed8 : 0x312e81,
        emissiveIntensity: 0.5,
      });
      const ramMesh = new THREE.Mesh(ramGeo, ramMat);
      ramMesh.position.set(-0.35, 1.8, 0.2 + i * 0.12);
      ramGroup.add(ramMesh);
    }
    pcGroup.add(ramGroup);

    // Graphics Card (GPU) - Prominent 3D Component
    const gpuGeo = new THREE.BoxGeometry(1.4, 0.35, 1.1);
    const gpuColor = highlightedCategory === 'gpu' ? 0x3b82f6 : 0x0f172a;
    const gpuMat = new THREE.MeshStandardMaterial({ color: gpuColor, metalness: 0.85, roughness: 0.25 });
    const gpuMesh = new THREE.Mesh(gpuGeo, gpuMat);
    gpuMesh.position.set(0.1, 1.0, 0);
    pcGroup.add(gpuMesh);

    // NVMe SSD (M.2 slot near CPU)
    const ssdGeo = new THREE.BoxGeometry(0.2, 0.05, 0.5);
    const ssdMat = new THREE.MeshStandardMaterial({ color: 0x10b981, metalness: 0.6, roughness: 0.3 });
    const ssdMesh = new THREE.Mesh(ssdGeo, ssdMat);
    ssdMesh.position.set(-0.35, 1.3, -0.4);
    pcGroup.add(ssdMesh);

    // Power Supply (SMPS) at bottom
    const smpsGeo = new THREE.BoxGeometry(0.8, 0.6, 1.1);
    const smpsColor = highlightedCategory === 'smps' ? 0x3b82f6 : 0x1e293b;
    const smpsMat = new THREE.MeshStandardMaterial({ color: smpsColor, metalness: 0.7, roughness: 0.3 });
    const smpsMesh = new THREE.Mesh(smpsGeo, smpsMat);
    smpsMesh.position.set(0.4, 0.4, -0.5);
    pcGroup.add(smpsMesh);

    // Case Fans (Front & Rear)
    const fanGroup = new THREE.Group();
    const fanGeo = new THREE.CylinderGeometry(0.35, 0.35, 0.1, 24);
    const fanMat = new THREE.MeshStandardMaterial({
      color: highlightedCategory === 'fan' || highlightedCategory === 'case' ? 0x3b82f6 : 0x475569,
      emissive: 0x1d4ed8,
      emissiveIntensity: 0.3,
    });
    const fan1 = new THREE.Mesh(fanGeo, fanMat);
    fan1.rotation.z = Math.PI / 2;
    fan1.position.set(-1.0, 2.0, 0);
    fanGroup.add(fan1);
    pcGroup.add(fanGroup);

    const resizeObs = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const cw = Math.max(Math.floor(entry.contentRect.width), 150);
        const ch = Math.max(Math.floor(entry.contentRect.height), 150);
        camera.aspect = cw / ch;
        camera.updateProjectionMatrix();
        renderer.setSize(cw, ch);
      }
    });
    resizeObs.observe(mountEl);

    let frameId = 0;
    const clock = new THREE.Clock();

    const animate = () => {
      const delta = clock.getDelta();
      pcGroup.rotation.y += delta * 0.25;
      fan1.rotation.x += delta * 4.0;
      controls.update();
      renderer.render(scene, camera);
      frameId = requestAnimationFrame(animate);
    };
    animate();

    return () => {
      cancelAnimationFrame(frameId);
      resizeObs.disconnect();
      renderer.dispose();
    };
  }, [open, highlightedCategory, build]);

  if (!open) return null;

  const currentCategoryList = PC_COMPONENT_CATALOG[activeTab] || [];
  const activeComponent = build[activeTab === 'fan' ? 'fans' : (activeTab as keyof CustomPcBuild)] as PcComponentItem | PcComponentItem[];
  const selectedItem = Array.isArray(activeComponent) ? activeComponent[0] : activeComponent;

  const handleSelectComponent = (item: PcComponentItem) => {
    if (activeTab === 'fan') {
      setBuild({ ...build, fans: [item] });
    } else {
      setBuild({ ...build, [activeTab]: item });
    }
  };

  const handleAiLookupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    setSearching(true);
    setSearchNotice(null);
    try {
      const fetched = await lookupComponentViaAi(activeTab, searchQuery);
      handleSelectComponent(fetched);
      setSearchNotice({ type: 'ok', text: `Successfully added "${fetched.name}" to your build!` });
      setSearchQuery('');
    } catch (err) {
      setSearchNotice({
        type: 'err',
        text: err instanceof Error ? err.message : 'Could not lookup component. Please try again.',
      });
    } finally {
      setSearching(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex flex-col overflow-hidden animate-in fade-in duration-200">
      {/* Top Header */}
      <header className="bg-slate-900 border-b border-slate-800 px-6 py-4 flex items-center justify-between shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-blue-700/20 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Cpu className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-display text-lg font-bold text-white">Virtual PC Builder Studio</h2>
              <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-blue-500/20 text-blue-300 border border-blue-500/30">
                3D Lab · Dabhra
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Customize every single part in 3D, calculate exact SMPS wattage draw & Amazon prices.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-6 px-4 py-2 bg-slate-950/80 rounded-xl border border-slate-800 text-xs font-mono">
            <div>
              <span className="text-slate-500">Power:</span>{' '}
              <span className={isSmpsSufficient ? 'text-emerald-400 font-bold' : 'text-red-400 font-bold'}>
                {totalWattage}W / {build.smps.wattage}W SMPS
              </span>
            </div>
            <div className="h-4 w-px bg-slate-800" />
            <div>
              <span className="text-slate-500">Price:</span>{' '}
              <span className="text-blue-400 font-bold">₹{totalPriceInr.toLocaleString('en-IN')}</span>{' '}
              <span className="text-slate-500">(${totalPriceUsd})</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close studio"
            className="w-10 h-10 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 flex items-center justify-center transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Studio Body: Split View (Left: 3D Viewport & Specs, Right: Component Categories & Internet AI Lookup) */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 overflow-hidden">
        {/* Left Column: 3D Viewport & Live Build Summary */}
        <div className="lg:col-span-5 bg-slate-900/50 border-r border-slate-800 flex flex-col overflow-y-auto p-6 space-y-6">
          <div className="relative h-[340px] bg-slate-950 rounded-2xl border border-slate-800 overflow-hidden shadow-2xl flex flex-col">
            <div className="absolute top-3 left-3 z-10 px-3 py-1 bg-slate-900/90 border border-slate-700/60 rounded-lg text-xs font-mono text-slate-300 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>3D Rig Inspector · Click category to inspect</span>
            </div>
            <div ref={mountRef} className="w-full h-full cursor-grab active:cursor-grabbing" />
          </div>

          {/* Performance & Wattage Gauges */}
          <div className="bg-slate-950/80 border border-slate-800 rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                <span>Power & Performance Estimates</span>
              </h3>
              <span className="text-xs font-mono px-2 py-0.5 rounded bg-blue-500/20 text-blue-300">
                Score: {avgPerformanceScore}/100
              </span>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
                <p className="text-[11px] text-slate-400 font-mono">Total System Draw</p>
                <p className="mt-1 font-display text-xl font-bold text-white tabular-nums">
                  {totalWattage} W
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">
                  Recommended: {recommendedSmpsWatts}W SMPS
                </p>
              </div>

              <div className="bg-slate-900 border border-slate-800 p-3 rounded-xl">
                <p className="text-[11px] text-slate-400 font-mono">SMPS Safety Status</p>
                <p className={`mt-1 font-display text-sm font-bold ${isSmpsSufficient ? 'text-emerald-400' : 'text-red-400'}`}>
                  {isSmpsSufficient ? '✓ Safe & Sufficient' : '⚠ Upgrade SMPS Needed'}
                </p>
                <p className="mt-0.5 text-[10px] text-slate-500">{build.smps.name}</p>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 text-xs text-slate-400 space-y-1.5">
              <div className="flex justify-between">
                <span>1080p / 1440p Gaming Tier:</span>
                <span className="text-white font-semibold">{avgPerformanceScore > 90 ? 'Extreme Ultra 1440p / 4K' : 'High 1080p / 1440p'}</span>
              </div>
              <div className="flex justify-between">
                <span>Estimated Amazon Total:</span>
                <span className="text-blue-400 font-bold">₹{totalPriceInr.toLocaleString('en-IN')} (${totalPriceUsd})</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right Column: Category Tabs & Component Picker + AI Lookup */}
        <div className="lg:col-span-7 bg-slate-950 flex flex-col overflow-hidden">
          {/* Category Navigation Bar */}
          <div
            role="tablist"
            aria-label="PC component categories"
            className="flex overflow-x-auto gap-2 p-4 bg-slate-900/80 border-b border-slate-800 shrink-0 no-scrollbar"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => {
                    setActiveTab(tab.id);
                    setHighlightedCategory(tab.id);
                  }}
                  className={`px-4 py-2.5 text-xs font-semibold rounded-xl whitespace-nowrap transition-all duration-150 flex items-center gap-2 shrink-0 ${
                    active
                      ? 'bg-blue-700 text-white shadow-lg shadow-blue-700/30'
                      : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Active Category Header & Internet / AI Lookup */}
          <div className="p-6 border-b border-slate-800 bg-slate-900/40 shrink-0 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h3 className="font-display text-xl font-bold text-white capitalize">
                  Select {activeTab === 'smps' ? 'Power Supply (SMPS)' : activeTab}
                </h3>
                <p className="text-xs text-slate-400">
                  Currently Equipped:{' '}
                  <span className="text-blue-400 font-semibold">{selectedItem?.name}</span>{' '}
                  <span className="text-slate-500 font-mono">({selectedItem?.wattage}W · ₹{selectedItem?.priceInr.toLocaleString('en-IN')})</span>
                </p>
              </div>

              {/* Internet AI Lookup Input */}
              <form onSubmit={handleAiLookupSubmit} className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search any part from internet..."
                    className="w-full sm:w-64 pl-9 pr-3 py-2 text-xs bg-slate-900 border border-slate-700 rounded-xl text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  />
                </div>
                <button
                  type="submit"
                  disabled={searching}
                  className="px-4 py-2 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-600 disabled:opacity-50 rounded-xl transition-colors whitespace-nowrap inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>{searching ? 'Looking up...' : 'Internet Lookup'}</span>
                </button>
              </form>
            </div>

            {searchNotice && (
              <div
                role="status"
                className={`p-3 rounded-xl text-xs font-medium border ${
                  searchNotice.type === 'ok'
                    ? 'bg-emerald-950/50 border-emerald-800 text-emerald-300'
                    : 'bg-red-950/50 border-red-800 text-red-300'
                }`}
              >
                {searchNotice.text}
              </div>
            )}
          </div>

          {/* Component Catalog Grid */}
          <div className="flex-1 overflow-y-auto p-6 grid grid-cols-1 md:grid-cols-2 gap-4">
            {currentCategoryList.map((item) => {
              const isSelected = selectedItem?.id === item.id;
              return (
                <div
                  key={item.id}
                  onClick={() => handleSelectComponent(item)}
                  className={`p-5 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                    isSelected
                      ? 'bg-blue-950/30 border-blue-600 ring-2 ring-blue-500/30 shadow-xl'
                      : 'bg-slate-900/60 border-slate-800 hover:border-slate-700 hover:bg-slate-900'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-mono text-slate-400 uppercase tracking-wider">
                        {item.brand}
                      </span>
                      <span className="text-xs font-mono font-bold text-blue-400">
                        ₹{item.priceInr.toLocaleString('en-IN')} <span className="text-slate-500">(${item.priceUsd})</span>
                      </span>
                    </div>

                    <h4 className="mt-2 font-display text-base font-bold text-white tracking-tight">
                      {item.name}
                    </h4>

                    <p className="mt-1 text-xs text-slate-300">{item.specsSummary}</p>
                    <p className="mt-2 text-xs text-slate-400 line-clamp-2">{item.description}</p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
                    <span className="text-amber-400">⚡ {item.wattage}W Power Draw</span>
                    {isSelected ? (
                      <span className="inline-flex items-center gap-1 text-emerald-400 font-bold">
                        <Check className="w-4 h-4" /> Equipped
                      </span>
                    ) : (
                      <span className="text-blue-400 hover:underline">Select Component</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Footer Actions */}
          <div className="p-4 bg-slate-900 border-t border-slate-800 flex items-center justify-between shrink-0">
            <button
              type="button"
              onClick={() => {
                setBuild({
                  name: 'Dabhra Custom Apex Rig v1',
                  cpu: PC_COMPONENT_CATALOG.cpu[0],
                  gpu: PC_COMPONENT_CATALOG.gpu[0],
                  motherboard: PC_COMPONENT_CATALOG.motherboard[0],
                  ram: PC_COMPONENT_CATALOG.ram[0],
                  storage: PC_COMPONENT_CATALOG.storage[0],
                  cooler: PC_COMPONENT_CATALOG.cooler[0],
                  case: PC_COMPONENT_CATALOG.case[0],
                  smps: PC_COMPONENT_CATALOG.smps[0],
                  fans: [PC_COMPONENT_CATALOG.fan[0]],
                });
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-slate-300 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-xl transition-colors"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Build</span>
            </button>

            <button
              type="button"
              onClick={() => {
                alert(
                  `Custom PC Build Saved!\n\nBuild: ${build.name}\nTotal Power Draw: ${totalWattage}W (Recommended SMPS: ${recommendedSmpsWatts}W)\nEstimated Cost: ₹${totalPriceInr.toLocaleString('en-IN')} ($${totalPriceUsd})\n\nBring this configuration to Bhardwaj Brothers Tech Hub in Dabhra for assembly & thermal testing!`
                );
                onClose();
              }}
              className="inline-flex items-center gap-2 px-6 py-2.5 text-xs font-semibold text-white bg-blue-700 hover:bg-blue-600 rounded-xl shadow-lg shadow-blue-700/30 transition-colors"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>Request Quote / Save Build</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
