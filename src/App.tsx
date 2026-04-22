import React, { useState, useMemo, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  TrendingUp, 
  MapPin, 
  Info, 
  FileText, 
  PieChart as PieChartIcon, 
  Euro, 
  Calendar, 
  CheckCircle2, 
  ArrowRight,
  BarChart3,
  Scale,
  Users,
  Layers,
  ExternalLink,
  ImageIcon,
  Grid3X3,
  Map as MapIcon,
  Maximize2,
  Printer,
  Save,
  Plus,
  Upload,
  Share2,
  Trash2,
  Edit2,
  Table as TableIcon,
  Check,
  X,
  ChevronRight,
  ChevronLeft,
  Undo,
  Redo,
  List
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  Cell,
  PieChart,
  Pie
} from 'recharts';
import { MapContainer, TileLayer, Marker, Popup, Polygon, ImageOverlay, useMap } from 'react-leaflet';
import L from 'leaflet';
import { cn, formatCurrency } from './lib/utils';
import { 
  INITIAL_DATA, 
  InvestmentFlow,
  Valuation,
  PropertyReportData,
  ParcelGeometry
} from './constants';

const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

// Fix for default marker icon in Leaflet
// eslint-disable-next-line @typescript-eslint/no-explicit-any
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Reusable Image Modal Component
const ImageModal = ({ isOpen, onClose, src, title }: { isOpen: boolean, onClose: () => void, src: string | null, title?: string }) => {
  if (!isOpen || !src) return null;
  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/90 p-4 md:p-12 animate-in fade-in duration-200" onClick={onClose}>
      <motion.div 
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative max-w-full max-h-full flex flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        <button 
          onClick={onClose}
          className="absolute -top-12 right-0 p-2 text-white hover:text-slate-300 transition-colors bg-white/10 rounded-full"
        >
          <X size={24} />
        </button>
        <img 
          src={src} 
          alt={title || "Preview"} 
          className="max-w-full max-h-[85vh] object-contain rounded-lg shadow-2xl border border-white/10" 
          referrerPolicy="no-referrer"
        />
        {title && (
          <div className="mt-4 text-center">
            <h3 className="text-white font-bold text-lg">{title}</h3>
          </div>
        )}
      </motion.div>
    </div>
  );
};

// Helper for Before-After Slider
const BeforeAfterSlider = ({ before, after, label, onMaximize, onShare }: { before: string, after: string, label: string, onMaximize?: (src: string, title: string) => void, onShare?: (src: string, title: string) => void }) => {
  const [sliderPos, setSliderPos] = useState(50);
  const containerRef = useRef<HTMLDivElement>(null);

  const handleMove = (e: React.MouseEvent | React.TouchEvent) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = 'touches' in e ? e.touches[0].clientX : e.clientX;
    const position = ((x - rect.left) / rect.width) * 100;
    setSliderPos(Math.max(0, Math.min(100, position)));
  };

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between px-2">
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{label}</p>
        <div className="flex gap-2">
          <button 
            onClick={() => onShare?.(before, `${label} (Prej)`)}
            className="p-1 text-slate-400 hover:text-blue-600 transition-colors"
            title="Deli sliko PREJ"
          >
            <Share2 size={12} />
          </button>
        </div>
      </div>
      <div 
        ref={containerRef}
        className="relative h-64 rounded-2xl overflow-hidden cursor-ew-resize border border-slate-200 group"
        onMouseMove={(e) => e.buttons === 1 && handleMove(e)}
        onTouchMove={handleMove}
      >
        <img src={after} alt="After" className="absolute inset-0 w-full h-full object-cover" />
        <div 
          className="absolute inset-0 w-full h-full overflow-hidden" 
          style={{ width: `${sliderPos}%` }}
        >
          <img src={before} alt="Before" className="absolute inset-0 w-full h-full object-cover max-w-none" style={{ width: containerRef.current?.offsetWidth }} />
        </div>
        <div 
          className="absolute inset-y-0 w-1 bg-white shadow-lg pointer-events-none" 
          style={{ left: `${sliderPos}%` }}
        >
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-8 h-8 bg-white rounded-full shadow-lg flex items-center justify-center">
            <div className="flex gap-0.5">
              <ChevronLeft size={10} className="text-slate-400" />
              <ChevronRight size={10} className="text-slate-400" />
            </div>
          </div>
        </div>
        <div className="absolute bottom-4 left-4 bg-black/50 text-white text-[10px] px-2 py-1 rounded backdrop-blur-sm">PREJ</div>
        <div className="absolute bottom-4 right-4 bg-blue-600/70 text-white text-[10px] px-2 py-1 rounded backdrop-blur-sm">POTEM</div>
        <div className="absolute top-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
          <button 
            onClick={() => onShare?.(sliderPos < 50 ? after : before, `${label} (${sliderPos < 50 ? 'Potem' : 'Prej'})`)}
            className="p-2 bg-white/20 hover:bg-white/40 text-white rounded-full backdrop-blur-md"
            title="Deli aktivno sliko"
          >
            <Share2 size={16} />
          </button>
          <button 
            onClick={() => onMaximize?.(sliderPos < 50 ? after : before, `${label} (${sliderPos < 50 ? 'Potem' : 'Prej'})`)}
            className="p-2 bg-white/20 hover:bg-white/40 text-white rounded-full backdrop-blur-md"
          >
            <Maximize2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

// Helper for Map Pan
const MapUpdater = ({ center }: { center: [number, number] }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center, map.getZoom(), { animate: true });
  }, [center, map]);
  return null;
};

export default function App() {
  const [activeTab, setActiveTab] = useState<'overview' | 'investments' | 'market' | 'visuals' | 'editor'>('overview');
  const [data, setData] = useState<PropertyReportData>(INITIAL_DATA);
  const [isEditing, setIsEditing] = useState(false);
  const [mapReady, setMapReady] = useState(false);
  const [previewImage, setPreviewImage] = useState<{ src: string, title?: string } | null>(null);
  const [showOverlay, setShowOverlay] = useState(true);
  const [showParcels, setShowParcels] = useState(true);
  const [mapType, setMapType] = useState<'satellite' | 'street'>('satellite');
  const [selectedParcel, setSelectedParcel] = useState<ParcelGeometry | null>(null);
  const [showParcelList, setShowParcelList] = useState(false);
  const [position, setPosition] = useState<[number, number]>([46.2163, 15.3218]);
  
  // Undo/Redo State
  const [past, setPast] = useState<PropertyReportData[]>([]);
  const [future, setFuture] = useState<PropertyReportData[]>([]);

  // Load from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('property_report_data');
    if (saved) {
      try {
        setData(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to parse saved data", e);
      }
    }
  }, []);

  const handleSave = () => {
    localStorage.setItem('property_report_data', JSON.stringify(data));
    setIsEditing(false);
    alert("Spremembe shranjene lokalno.");
  };

  const handleShare = async (src: string, title: string) => {
    const text = `Oglejte si sliko: ${title}\nLokacija: ${data.address}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: "Poročilo o nepremičnini - " + title,
          text: text,
          url: window.location.href
        });
      } catch (err) {
        console.error("Error sharing:", err);
      }
    } else {
      const mailto = `mailto:?subject=${encodeURIComponent("Nepremičninsko dokazilo: " + title)}&body=${encodeURIComponent(text + "\n\nReferenca: " + src)}`;
      window.location.href = mailto;
    }
  };

  const handleExport = () => {
    window.print();
  };

  const overlayBounds: [[number, number], [number, number]] = [
    [46.2148, 15.3200], // bottom-left
    [46.2178, 15.3235]  // top-right
  ];
  
  useEffect(() => {
    const timer = setTimeout(() => setMapReady(true), 500);
    return () => clearTimeout(timer);
  }, [activeTab]);

  const investmentTotal = useMemo(() => {
    return data.flows
      .filter(flow => flow.category !== 'Nakup nepremičnine')
      .reduce((sum, flow) => sum + flow.value, 0);
  }, [data.flows]);

  const investmentByCategory = useMemo(() => {
    const categories: Record<string, number> = {};
    data.flows.forEach(flow => {
      if (flow.category === 'Nakup nepremičnine') return;
      categories[flow.category] = (categories[flow.category] || 0) + flow.value;
    });
    return Object.entries(categories).map(([name, value]) => ({ name, value }));
  }, [data.flows]);

  const containerVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.5, staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };

  const updateField = (field: keyof PropertyReportData, value: any) => {
    setPast(prevPast => [...prevPast, data]);
    setFuture([]);
    setData(prev => ({ ...prev, [field]: value }));
  };

  const undo = () => {
    if (past.length === 0) return;
    const previous = past[past.length - 1];
    const newPast = past.slice(0, past.length - 1);
    
    setPast(newPast);
    setFuture(prevFuture => [data, ...prevFuture]);
    setData(previous);
  };

  const redo = () => {
    if (future.length === 0) return;
    const next = future[0];
    const newFuture = future.slice(1);
    
    setPast(prevPast => [...prevPast, data]);
    setFuture(newFuture);
    setData(next);
  };

  const addFlow = () => {
    setPast(prevPast => [...prevPast, data]);
    setFuture([]);
    const newFlow: InvestmentFlow = {
      id: Math.random().toString(36).substr(2, 9),
      year: new Date().getFullYear().toString(),
      category: "Drugo",
      source: "Nov vnos",
      description: "Opis vlaganja...",
      value: 0,
      date: "Danes",
      proofType: "Dokument",
      proofs: []
    };
    setData(prev => ({ ...prev, flows: [...prev.flows, newFlow] }));
  };

  const deleteFlow = (id: string) => {
    setPast(prevPast => [...prevPast, data]);
    setFuture([]);
    setData(prev => ({ ...prev, flows: prev.flows.filter(f => f.id !== id) }));
  };

  const handleFileUpload = (flowId: string, field: 'beforeImage' | 'afterImage' | 'proofs', e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const b64 = event.target?.result as string;
      
      setPast(prevPast => [...prevPast, data]);
      setFuture([]);
      setData(prev => {
        const nextFlows = prev.flows.map(flow => {
          if (flow.id !== flowId) return flow;
          
          if (field === 'proofs') {
            return {
              ...flow,
              proofs: [...flow.proofs, { data: b64, name: file.name, category: 'Naloženo', description: '' }]
            };
          }
          
          return { ...flow, [field]: b64 };
        });
        return { ...prev, flows: nextFlows };
      });
    };
    reader.readAsDataURL(file);
  };

  const handleGeneralFileUpload = (field: keyof PropertyReportData, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const b64 = event.target?.result as string;
      setPast(prevPast => [...prevPast, data]);
      setFuture([]);
      setData(prev => ({ ...prev, [field]: b64 }));
    };
    reader.readAsDataURL(file);
  };

  const handleAddLoanProof = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const b64 = event.target?.result as string;
      setPast(prevPast => [...prevPast, data]);
      setFuture([]);
      setData(prev => ({
        ...prev,
        loanProofs: [...prev.loanProofs, { data: b64, name: file.name, category: 'Dokazilo o plačilu', description: '' }]
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleAddIDPImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const b64 = event.target?.result as string;
      setPast(prevPast => [...past, data]);
      setFuture([]);
      setData(prev => ({
        ...prev,
        idpImages: [...prev.idpImages, b64]
      }));
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      {/* PRINT-ONLY HEADER FOR REPORT */}
      <div className="hidden print:block mb-8 p-8 border-b-2 border-slate-900">
          <h1 className="text-4xl font-bold">{data.propertyTitle}</h1>
          <p className="text-slate-600 mt-2">URADNO POROČILO O VLAGANJIH IN TRŽNI ANALIZI</p>
          <div className="grid grid-cols-2 mt-6 gap-4 text-sm">
             <div><strong>Lokacija:</strong> {data.address}</div>
             <div><strong>Datum poročila:</strong> {new Date().toLocaleDateString('sl-SI')}</div>
             <div><strong>Vlagatelj:</strong> {data.investor}</div>
             <div><strong>Lastnica (ZK):</strong> {data.ownerZK}</div>
          </div>
      </div>

      <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/80 backdrop-blur-md print:hidden">
        <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row justify-between items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="bg-blue-600 p-2 rounded-lg text-white shadow-lg shadow-blue-200">
              <TrendingUp size={24} />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-800">{data.propertyTitle}</h1>
              <p className="text-xs text-slate-500 font-mono uppercase tracking-widest">Arhiv Podatkov & Pravna Analiza</p>
            </div>
          </div>
          
          <nav className="flex bg-slate-100 p-1 rounded-full border border-slate-200 shadow-inner overflow-hidden">
            {(['overview', 'investments', 'market', 'visuals', 'editor'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={cn(
                  "px-4 py-1.5 rounded-full text-[11px] font-bold transition-all duration-200 uppercase tracking-tight",
                  activeTab === tab 
                    ? "bg-white text-blue-600 shadow-sm" 
                    : "text-slate-500 hover:text-slate-800"
                )}
              >
                {tab === 'overview' ? 'Pregled' : tab === 'investments' ? 'Vlaganja' : tab === 'market' ? 'Trg' : tab === 'visuals' ? 'Vizualno' : 'Urednik'}
              </button>
            ))}
          </nav>

          <div className="flex items-center gap-2">
            <button 
              onClick={handleExport}
              className="flex items-center gap-2 px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition-all shadow-md active:scale-95"
            >
              <Printer size={14} /> IZVOZ
            </button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-6xl flex-1">
        <AnimatePresence mode="wait">
          {activeTab === 'overview' && (
            <motion.div key="overview" variants={containerVariants} initial="hidden" animate="visible" exit="hidden" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <motion.div variants={itemVariants} className="card-border p-6 rounded-2xl shadow-sm bg-white">
                  <div className="flex items-center gap-2 text-slate-400 mb-3">
                    <MapPin size={16} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Lokacija</span>
                  </div>
                  <p className="text-lg font-bold text-slate-800 leading-snug">{data.address}</p>
                </motion.div>

                <motion.div variants={itemVariants} className="card-border p-6 rounded-2xl shadow-sm bg-white border-l-4 border-l-blue-500">
                  <div className="flex items-center gap-2 text-slate-400 mb-3">
                    <Users size={16} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Stranke v postopku</span>
                  </div>
                  <div className="space-y-2 text-sm">
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase leading-none mb-1">Lastnica po ZK</p>
                      <p className="font-bold text-slate-800">{data.ownerZK}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase leading-none mb-1">Vlagatelj / Upravičenec</p>
                      <p className="font-bold text-slate-800">{data.investor}</p>
                    </div>
                  </div>
                </motion.div>

                <motion.div variants={itemVariants} className="card-border p-6 rounded-2xl shadow-sm bg-white border-l-4 border-l-emerald-500">
                  <div className="flex items-center gap-2 text-slate-400 mb-3">
                    <Euro size={16} />
                    <span className="text-[10px] font-bold uppercase tracking-wider">Realna nakupna cena</span>
                  </div>
                  <p className="text-3xl font-mono font-bold text-slate-800">{formatCurrency(data.realPurchasePrice)}</p>
                  <div className="flex justify-between mt-2 text-[10px] text-slate-500 uppercase font-medium">
                    <span>Oglasna deska: {formatCurrency(data.formalListingPrice)}</span>
                  </div>
                </motion.div>
              </div>

              <motion.div variants={itemVariants} className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 card-border p-8 rounded-3xl space-y-6 bg-white">
                  <div className="flex items-center gap-3 border-b border-slate-50 pb-4">
                    <FileText size={20} className="text-blue-600" />
                    <h2 className="text-xl font-bold text-slate-800 tracking-tight">Pravni Kontekst in Nakup</h2>
                  </div>
                  <div className="space-y-4">
                    <p className="text-slate-700 leading-relaxed text-sm">
                      {data.purchaseContext}
                    </p>
                    <div className="bg-slate-50 p-6 rounded-2xl border border-slate-100">
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase mb-3 flex items-center gap-2"><Info size={12} /> Kronologija in dejstva</h4>
                      <p className="text-slate-800 text-sm leading-relaxed whitespace-pre-wrap italic">
                        {data.legalHistory}
                      </p>
                    </div>
                  </div>
                </div>

                <div className="card-border p-8 rounded-3xl bg-slate-900 text-slate-100 space-y-6 shadow-2xl">
                  <div className="flex items-center gap-3 border-b border-white/10 pb-4">
                    <Scale size={20} className="text-blue-400" />
                    <h2 className="text-xl font-bold tracking-tight">Glavna Argumentacija</h2>
                  </div>
                  <p className="text-sm leading-relaxed text-blue-100/90 italic font-light font-sans">
                    "{data.legalArguments}"
                  </p>
                  <div className="bg-blue-500/10 p-5 rounded-2xl border border-blue-500/20">
                    <h4 className="text-[10px] font-bold text-blue-400 uppercase mb-2">Potencial in Razvoj</h4>
                    <p className="text-xs text-white/80 leading-relaxed font-sans">
                      {data.appreciationContext}
                    </p>
                  </div>
                  <div className="pt-2 space-y-4">
                    <div className="flex items-start gap-4 p-3 bg-white/5 rounded-xl border border-white/10">
                      <div className="mt-1 bg-emerald-500/20 p-1.5 rounded-lg">
                        <Check size={14} className="text-emerald-400" />
                      </div>
                      <div>
                        <p className="text-xs font-bold">50% Delež Premnoženja</p>
                        <p className="text-[10px] text-white/50">Na podlagi odplačevanja kredita in vlaganj v razvoj.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-20">
                <div className="card-border p-6 rounded-2xl bg-white">
                    <div className="flex items-center gap-2 mb-4">
                        <Printer className="text-slate-400" size={16} />
                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Finančna razčlenitev nakupa</h3>
                    </div>
                    <div className="space-y-3">
                        <div className="flex justify-between items-center py-2 border-b border-slate-50 text-sm">
                            <span className="text-slate-500">Dejanska kupnina</span>
                            <span className="font-bold font-mono">{formatCurrency(data.realPurchasePrice)}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50 text-sm">
                            <span className="text-slate-500">Ara (Geopro TRR ➔ Kolar)</span>
                            <span className="font-bold font-mono text-blue-600">4.000 €</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50 text-sm">
                            <span className="text-slate-500">Bančni kredit (Manca)</span>
                            <span className="font-bold font-mono text-slate-400">-{formatCurrency(data.loanAmount)}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 border-b border-slate-50 text-sm">
                            <span className="text-slate-500">Skupni prihranki</span>
                            <span className="font-bold font-mono text-emerald-600">{formatCurrency(data.userSavingsUsed)}</span>
                        </div>
                        <div className="flex justify-between items-center py-2 text-sm bg-slate-50 p-3 rounded-xl">
                            <span className="text-slate-500">Obrok (do junija 2024)</span>
                            <span className="font-bold font-mono">500 € / mesec</span>
                        </div>
                        <p className="text-[9px] text-slate-400 italic px-1 mt-2">
                          *Ara je bila knjižena kot posojilo Dejanu Bohte (lastniku) s strani podjetja Geopro d.o.o.
                        </p>
                    </div>
                </div>

                <motion.div variants={itemVariants} className="card-border p-6 rounded-2xl bg-white overflow-hidden">
                    <div className="flex items-center gap-2 mb-4">
                        <Layers size={16} className="text-slate-400" />
                        <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Register Parcel (KO 1085)</h3>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        {data.parcelIds.map((id) => (
                        <span key={id} className="px-3 py-1 bg-slate-50 border border-slate-200 rounded-lg text-[10px] font-mono text-slate-600 shadow-sm">
                            {id}
                        </span>
                        ))}
                    </div>

                    <div className="mt-8 space-y-4">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                                <FileText className="text-blue-500" size={16} />
                                <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-500">Dokazila o plačilih (Kredit)</h3>
                            </div>
                        </div>
                        
                        <div className="grid grid-cols-1 gap-2">
                            {data.loanProofs && data.loanProofs.length > 0 ? (
                                data.loanProofs.map((proof, pIdx) => (
                                    <div key={pIdx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 group">
                                        <div className="flex items-center gap-3 overflow-hidden">
                                            <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                                                <FileText size={16} />
                                            </div>
                                            <div className="overflow-hidden">
                                                <p className="text-[11px] font-bold text-slate-800 truncate">{proof.name}</p>
                                                <p className="text-[9px] text-slate-400 capitalize">{proof.category}</p>
                                            </div>
                                        </div>
                                        <button 
                                            onClick={() => setPreviewImage({ src: proof.data, title: proof.name })}
                                            className="p-2 text-slate-400 hover:text-blue-600 transition-colors"
                                        >
                                            <ExternalLink size={14} />
                                        </button>
                                    </div>
                                ))
                            ) : (
                                <div className="text-center py-6 border-2 border-dashed border-slate-100 rounded-2xl">
                                    <p className="text-[10px] text-slate-400 font-medium">Ni naloženih dokazil o plačilih kredita.</p>
                                </div>
                            )}
                        </div>
                    </div>
                </motion.div>
              </div>
            </motion.div>
          )}

          {activeTab === 'investments' && (
             <motion.div key="investments" variants={containerVariants} initial="hidden" animate="visible" exit="hidden" className="space-y-8">
                <div className="flex flex-col lg:flex-row gap-8">
                   <div className="flex-1 space-y-6">
                      <div className="flex items-center justify-between">
                         <div className="flex items-center gap-3">
                            <Calendar className="text-blue-600" size={28} />
                            <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Katalog Vlaganj</h2>
                         </div>
                         <div className="text-right">
                            <p className="text-[10px] uppercase font-bold text-slate-400 tracking-widest mb-1 leading-none">Skupna vlaganja</p>
                            <p className="text-3xl font-mono font-bold text-emerald-600">{formatCurrency(investmentTotal)}</p>
                         </div>
                      </div>

                      <div className="card-border rounded-3xl overflow-hidden shadow-2xl bg-white">
                         <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left">
                               <thead className="bg-slate-50 border-b border-slate-200 text-slate-400 uppercase text-[10px] font-bold">
                                  <tr>
                                     <th className="px-6 py-5">Leto</th>
                                     <th className="px-6 py-5">Kategorija</th>
                                     <th className="px-6 py-5">Opis Deleža / Storitve</th>
                                     <th className="px-6 py-5">Dokazila (Slika/Št.)</th>
                                     <th className="px-6 py-5 text-right">Vrednost</th>
                                  </tr>
                               </thead>
                               <tbody className="divide-y divide-slate-100">
                                  {data.flows.map((flow) => (
                                     <tr key={flow.id} className={cn("hover:bg-slate-50/50 transition-colors group", flow.category === 'Nakup nepremičnine' && "bg-blue-50/20")}>
                                        <td className="px-6 py-4">
                                           <p className="font-bold text-slate-800">{flow.year}</p>
                                           <p className="text-[10px] text-slate-400 font-mono italic">{flow.date}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                           <span className={cn(
                                              "px-2 py-0.5 rounded text-[9px] font-bold uppercase",
                                              flow.category === 'Nakup nepremičnine' ? "bg-blue-100 text-blue-700" : 
                                              flow.category === 'Legalizacija' ? "bg-emerald-100 text-emerald-700" : "bg-slate-200 text-slate-600"
                                           )}>
                                              {flow.category}
                                           </span>
                                        </td>
                                        <td className="px-6 py-4 max-w-md">
                                           <p className="font-bold text-slate-900 text-xs">{flow.source}</p>
                                           <p className="text-xs text-slate-500 leading-normal mt-1">{flow.description}</p>
                                        </td>
                                        <td className="px-6 py-4">
                                           <div className="flex flex-wrap gap-1.5">
                                              {flow.beforeImage && (
                                                <button 
                                                  onClick={() => setPreviewImage({ src: flow.beforeImage!, title: flow.beforeImageCaption || `Prej: ${flow.source}` })}
                                                  className="p-1 text-[10px] bg-amber-50 text-amber-700 rounded border border-amber-100 uppercase font-bold"
                                                >
                                                   PREJ
                                                </button>
                                              )}
                                              {flow.afterImage && (
                                                <button 
                                                  onClick={() => setPreviewImage({ src: flow.afterImage!, title: flow.afterImageCaption || `Potem: ${flow.source}` })}
                                                  className="p-1 text-[10px] bg-blue-50 text-blue-700 rounded border border-blue-100 uppercase font-bold"
                                                >
                                                   POTEM
                                                </button>
                                              )}
                                              {flow.proofs.length > 0 && flow.proofs.map((proof, pIdx) => (
                                                <button 
                                                  key={pIdx} 
                                                  onClick={() => setPreviewImage({ src: proof.data, title: proof.description || `Dokazilo: ${proof.name}` })}
                                                  className="p-1.5 bg-slate-50 text-slate-600 rounded-lg border border-slate-200 hover:bg-slate-100 transition-colors"
                                                  title={proof.description || proof.name}
                                                >
                                                   <FileText size={12} />
                                                </button>
                                              ))}
                                              {(!flow.beforeImage && !flow.afterImage && flow.proofs.length === 0) && (
                                                <span className="text-[10px] text-slate-300 italic">Ni prepisano</span>
                                              )}
                                           </div>
                                        </td>
                                        <td className="px-6 py-4 text-right">
                                           <span className="font-mono font-bold text-slate-900 text-sm">{formatCurrency(flow.value)}</span>
                                        </td>
                                     </tr>
                                  ))}
                               </tbody>
                            </table>
                         </div>
                      </div>
                   </div>

                   <div className="w-full lg:w-96 space-y-6">
                      <div className="card-border p-8 rounded-3xl bg-white h-auto flex flex-col justify-center">
                        <div className="flex items-center justify-between mb-8">
                            <h3 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Ponderacija po kategorijah</h3>
                            <PieChartIcon color="#94a3b8" size={16} />
                        </div>
                        <div className="h-[240px] w-full">
                           <ResponsiveContainer width="100%" height="100%">
                              <PieChart>
                                 <Pie data={investmentByCategory} innerRadius={60} outerRadius={85} paddingAngle={2} dataKey="value" animationBegin={200}>
                                    {investmentByCategory.map((_, index) => (
                                       <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                                    ))}
                                 </Pie>
                                 <Tooltip formatter={(value: number) => formatCurrency(value)} />
                              </PieChart>
                           </ResponsiveContainer>
                        </div>
                        <div className="mt-8 space-y-4">
                           {investmentByCategory.map((cat, idx) => (
                              <div key={idx} className="flex items-center justify-between">
                                 <div className="flex items-center gap-3">
                                    <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[idx % COLORS.length] }}></div>
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tight">{cat.name}</span>
                                 </div>
                                 <span className="font-mono font-bold text-slate-800 text-xs">{formatCurrency(cat.value)}</span>
                              </div>
                           ))}
                        </div>
                      </div>
                   </div>
                </div>
             </motion.div>
          )}

          {activeTab === 'market' && (
            <motion.div key="market" variants={containerVariants} initial="hidden" animate="visible" exit="hidden" className="space-y-8">
               <div className="flex items-center gap-3">
                  <BarChart3 className="text-blue-600" size={28} />
                  <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Tržna Analiza & Realna Vrednost</h2>
               </div>
               
               <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="card-border p-10 rounded-[2.5rem] bg-white shadow-xl shadow-slate-100">
                     <h3 className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400 mb-10 text-center">Špekulacijska vs Realna Vrednost</h3>
                     <div className="h-[350px]">
                        <ResponsiveContainer width="100%" height="100%">
                           <BarChart data={data.valuations} layout="vertical" margin={{ left: 20, right: 30 }}>
                              <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                              <XAxis type="number" hide />
                              <YAxis dataKey="author" type="category" width={160} tick={{ fontSize: 10, fill: '#64748b', fontWeight: 600 }} axisLine={false} tickLine={false} />
                              <Tooltip cursor={{ fill: '#f8fafc' }} formatter={(value: number) => formatCurrency(value)} />
                              <Bar dataKey="value" radius={[0, 8, 8, 0]} barSize={45}>
                                 {data.valuations.map((entry, index) => (
                                    <Cell key={`cell-${index}`} fill={entry.author.includes('Špekulativna') ? '#ef4444' : '#3b82f6'} />
                                 ))}
                              </Bar>
                           </BarChart>
                        </ResponsiveContainer>
                     </div>
                     <div className="mt-10 grid grid-cols-1 md:grid-cols-2 gap-6">
                        {data.valuations.map((val) => (
                           <div key={val.id} className={cn("p-6 rounded-3xl border shadow-sm transition-all", val.author.includes('Špekulativna') ? "bg-red-50 border-red-100" : "bg-blue-50 border-blue-100")}>
                               <p className="text-[10px] font-bold uppercase tracking-widest leading-none mb-2" style={{ color: val.author.includes('Špekulativna') ? '#ef4444' : '#3b82f6' }}>{val.author}</p>
                               <p className="text-2xl font-mono font-bold text-slate-900">{formatCurrency(val.value)}</p>
                               <p className="text-[10px] text-slate-500 mt-2 leading-relaxed">{val.description}</p>
                           </div>
                        ))}
                     </div>
                  </div>

                  <div className="space-y-6">
                     <div className="card-border p-8 rounded-3xl bg-slate-900 text-white">
                        <div className="flex items-center gap-3 mb-6">
                           <Info className="text-blue-400" size={18} />
                           <h3 className="text-xs font-bold uppercase tracking-widest text-slate-400">Analiza parcelnega potenciala</h3>
                        </div>
                        <div className="grid grid-cols-2 gap-8 mb-8">
                           <div>
                              <p className="text-slate-400 text-[10px] uppercase font-bold mb-1">Zazidljivo (IDP 4 hiše)</p>
                              <p className="text-2xl font-bold font-mono text-blue-400">{formatCurrency(data.marketAnalysisMetrics.buildingPlotsValue)}</p>
                              <p className="text-[10px] text-slate-500 mt-1">{data.marketAnalysisMetrics.buildingPlotsCount} parcele po cca. 40k €</p>
                           </div>
                           <div>
                              <p className="text-slate-400 text-[10px] uppercase font-bold mb-1">Gozd in kmetijska</p>
                              <p className="text-2xl font-bold font-mono text-emerald-400">{formatCurrency(data.marketAnalysisMetrics.agriLandValue + data.marketAnalysisMetrics.forestValue)}</p>
                              <p className="text-[10px] text-slate-500 mt-1">Skupno cca. 5 hektarjev</p>
                           </div>
                        </div>
                        <div className="p-4 bg-white/5 border border-white/10 rounded-2xl">
                           <p className="text-[11px] leading-relaxed text-blue-100/60 italic">
                             "Tržna vrednost je bila načrtno zavedena pod ceno na špekulativnem oglasu, medtem ko primerljivi prodaji v okolici dosegajo 80 €/m2 za zazidljivo zemljo."
                           </p>
                        </div>
                     </div>

                     <div className="card-border p-8 rounded-3xl bg-white">
                        <h4 className="text-[10px] font-bold uppercase text-slate-400 tracking-widest mb-6">Primerljive prodaje / Trg</h4>
                        <div className="space-y-4">
                           {data.comparableSales.map((sale, sIdx) => (
                             <div key={sIdx} className="flex items-center justify-between group p-3 hover:bg-slate-50 rounded-2xl transition-all border border-transparent hover:border-slate-100">
                                <div className="flex flex-col">
                                   <span className="text-sm font-bold text-slate-800">{sale.location}</span>
                                   <span className="text-[10px] text-slate-400 uppercase font-medium">{sale.source}</span>
                                </div>
                                <div className="text-right">
                                   <p className="text-sm font-mono font-bold text-slate-900">{sale.price}</p>
                                   <p className="text-[9px] text-emerald-600 font-bold uppercase">{sale.size}</p>
                                </div>
                             </div>
                           ))}
                        </div>
                     </div>
                  </div>
               </div>
            </motion.div>
          )}

          {activeTab === 'visuals' && (
            <motion.div key="visuals" variants={containerVariants} initial="hidden" animate="visible" exit="hidden" className="space-y-8">
               <div className="flex items-center gap-3">
                  <ImageIcon className="text-blue-600" size={28} />
                  <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Vizualna dokazila in Načrti</h2>
               </div>

               <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="space-y-8">
                     <div className="card-border p-8 rounded-3xl bg-white">
                        <h3 className="text-xs font-bold uppercase text-slate-400 tracking-widest mb-6">Analiza "Prej / Potem"</h3>
                        <div className="space-y-6">
                           {data.beforeAfterImages.map((img, idx) => (
                             <BeforeAfterSlider 
                               key={idx} 
                               {...img} 
                               onMaximize={(src, title) => setPreviewImage({ src, title })}
                               onShare={handleShare}
                             />
                           ))}
                        </div>
                     </div>

                     <div className="card-border p-6 rounded-3xl bg-white space-y-6">
                        <div>
                           <div className="flex items-center justify-between mb-1">
                              <h3 className="text-sm font-bold uppercase text-slate-800 tracking-tight font-sans">Idejni Projekt (3 HIŠE)</h3>
                              <label className="p-2 bg-blue-50 text-blue-600 rounded-xl hover:bg-blue-100 cursor-pointer transition-colors flex items-center justify-center">
                                 <Plus size={16} />
                                 <input 
                                   type="file" 
                                   className="hidden" 
                                   accept="image/*"
                                   onChange={handleAddIDPImage}
                                 />
                              </label>
                           </div>
                           <p className="text-xs text-slate-500 italic mb-4">"Situacija in tlorisni prikazi variant."</p>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                           {data.idpImages.map((img, i) => (
                             <div 
                               key={i} 
                               className="aspect-square bg-slate-50 rounded-2xl overflow-hidden border border-slate-100 group cursor-pointer relative shadow-sm"
                               onClick={() => setPreviewImage({ src: img, title: `Idejni projekt - Slika ${i+1}` })}
                             >
                                <img src={img} alt={`IDP ${i}`} className="w-full h-full object-cover transition-transform group-hover:scale-110" referrerPolicy="no-referrer" />
                                <div className="absolute inset-x-0 bottom-0 top-0 bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-2">
                                   <div className="flex gap-2">
                                      <button 
                                        onClick={(e) => { e.stopPropagation(); handleShare(img, `Idejni projekt - Slika ${i+1}`); }}
                                        className="p-2 bg-white/20 hover:bg-white/40 text-white rounded-full backdrop-blur-md"
                                        title="Deli"
                                      >
                                         <Share2 size={16} />
                                      </button>
                                      <div className="p-2 bg-white/20 hover:bg-white/40 text-white rounded-full backdrop-blur-md">
                                         <Maximize2 size={16} />
                                      </div>
                                   </div>
                                </div>
                             </div>
                           ))}
                        </div>
                     </div>
                  </div>

                  <div className="space-y-8">
                    <div className="card-border p-4 rounded-3xl bg-white shadow-xl h-[500px] overflow-hidden flex flex-col relative">
                      <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl mb-4">
                         <div className="flex items-center gap-2">
                           <MapIcon size={16} className="text-blue-600" />
                           <span className="text-[10px] font-bold uppercase tracking-widest">Interaktivni kataster</span>
                         </div>
                         <div className="flex items-center gap-4">
                             <button 
                               onClick={() => setShowParcelList(!showParcelList)}
                               className={cn(
                                 "flex items-center gap-1.5 px-2 py-1 rounded-lg text-[9px] font-bold uppercase transition-all border",
                                 showParcelList 
                                   ? "bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-200" 
                                   : "bg-white text-slate-400 border-slate-200 hover:border-slate-300"
                               )}
                             >
                                <List size={12} />
                                Seznam parcel
                             </button>

                             <button 
                               onClick={() => setShowParcels(!showParcels)}
                               className={cn(
                                 "flex items-center gap-1.5 px-2 py-1 rounded-lg text-[9px] font-bold uppercase transition-all border",
                                 showParcels 
                                   ? "bg-emerald-600 text-white border-emerald-600 shadow-lg shadow-emerald-100" 
                                   : "bg-white text-slate-400 border-slate-200 hover:border-slate-300"
                               )}
                             >
                                <span className={cn("w-1.5 h-1.5 rounded-full", showParcels ? "bg-white animate-pulse" : "bg-slate-300")}></span>
                                Parcele
                             </button>

                             <button 
                               onClick={() => setMapType(mapType === 'satellite' ? 'street' : 'satellite')}
                               className="flex items-center gap-1.5 px-2 py-1 bg-white border border-slate-200 text-slate-400 rounded-lg text-[9px] font-bold uppercase hover:border-slate-300 transition-all font-sans"
                             >
                                <Layers size={12} />
                                {mapType === 'satellite' ? 'Zemljevid' : 'Satelit'}
                             </button>
                             <button 
                               onClick={() => setShowOverlay(!showOverlay)}
                              className={cn(
                                "flex items-center gap-1.5 px-2 py-1 rounded-lg text-[9px] font-bold uppercase transition-all border",
                                showOverlay 
                                  ? "bg-blue-600 text-white border-blue-600 shadow-lg shadow-blue-200" 
                                  : "bg-white text-slate-400 border-slate-200 hover:border-slate-300"
                              )}
                            >
                               <span className={cn("w-1.5 h-1.5 rounded-full", showOverlay ? "bg-white animate-pulse" : "bg-slate-300")}></span>
                               Ortofoto
                            </button>

                            <label className="flex items-center gap-1.5 px-2 py-1 bg-white border border-slate-200 text-slate-400 rounded-lg text-[9px] font-bold uppercase hover:border-blue-300 hover:text-blue-600 transition-all cursor-pointer shadow-sm">
                               <Upload size={12} />
                               Naloži
                               <input 
                                 type="file" 
                                 className="hidden" 
                                 accept="image/*"
                                 onChange={(e) => handleGeneralFileUpload('orthophotoOverlay', e)}
                               />
                            </label>

                            {data.orthophotoOverlay && (
                              <button 
                                onClick={() => setPreviewImage({ src: data.orthophotoOverlay!, title: "Ortofoto posnetek posesti" })}
                                className="p-1.5 bg-white border border-slate-200 text-slate-500 rounded-lg hover:bg-slate-50 shadow-sm"
                                title="Povečaj ortofoto"
                              >
                                 <Maximize2 size={12} />
                              </button>
                            )}

                            <div className="flex items-center gap-2">
                               <span className="w-2 h-2 rounded-full bg-blue-500 animate-pulse"></span>
                               <span className="text-[10px] text-slate-400 font-bold uppercase">Online</span>
                            </div>
                         </div>
                      </div>
                      
                      <div className="flex-1 rounded-2xl overflow-hidden border border-slate-200 relative z-0 flex shadow-inner">
                        <AnimatePresence>
                           {showParcelList && (
                             <motion.div 
                               initial={{ width: 0, opacity: 0 }}
                               animate={{ width: 160, opacity: 1 }}
                               exit={{ width: 0, opacity: 0 }}
                               className="bg-slate-50 border-r border-slate-200 flex flex-col overflow-hidden shrink-0"
                             >
                                <div className="p-3 border-b border-slate-200 bg-white sticky top-0">
                                   <span className="text-[8px] font-black uppercase text-slate-400 tracking-tighter">Izberite parcelo</span>
                                </div>
                                <div className="flex-1 overflow-y-auto p-1 space-y-1 scrollbar-hide py-2">
                                   {data.parcels.map(p => (
                                      <button 
                                        key={p.id}
                                        onClick={() => {
                                           setSelectedParcel(p);
                                           setPosition(p.coordinates[0]);
                                        }}
                                        className={cn(
                                           "w-full text-left px-3 py-2 rounded-xl text-[10px] font-bold transition-all",
                                           selectedParcel?.id === p.id 
                                             ? "bg-blue-600 text-white shadow-md shadow-blue-100" 
                                             : "text-slate-600 hover:bg-white hover:text-blue-600"
                                        )}
                                      >
                                         {p.id}
                                      </button>
                                   ))}
                                </div>
                             </motion.div>
                           )}
                        </AnimatePresence>

                        <div className={cn("transition-all duration-500 relative flex-1")}>
                          {mapReady ? (
                            <MapContainer center={position} zoom={16} scrollWheelZoom={false} className="h-full w-full">
                              <MapUpdater center={position} />
                              <TileLayer 
                                url={mapType === 'satellite' 
                                   ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}" 
                                   : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"} 
                                attribution={mapType === 'satellite' ? "&copy; Esri World Imagery" : "&copy; OpenStreetMap"}
                              />
                              
                              {/* NEW: Orthophoto Overlay */}
                              {data.orthophotoOverlay && showOverlay && (
                                <ImageOverlay
                                  url={data.orthophotoOverlay}
                                  bounds={overlayBounds}
                                  opacity={0.7}
                                  interactive={true}
                                />
                              )}

                              {showParcels && data.parcels.map((parcel) => (
                                <Polygon 
                                  key={parcel.id} 
                                  positions={parcel.coordinates} 
                                  pathOptions={{ 
                                    fillColor: parcel.use === 'Zazidljivo' ? '#3b82f6' : 
                                               parcel.use === 'Gozd' ? '#22c55e' : '#f59e0b', 
                                    fillOpacity: selectedParcel?.id === parcel.id ? 0.7 : 0.4, 
                                    color: selectedParcel?.id === parcel.id ? 'white' : 'white', 
                                    weight: selectedParcel?.id === parcel.id ? 3 : 1 
                                  }}
                                  eventHandlers={{
                                     click: () => setSelectedParcel(parcel)
                                  }}
                                >
                                  <Popup>
                                    <div className="text-[10px] font-bold">{parcel.id} - {parcel.use}</div>
                                  </Popup>
                                </Polygon>
                              ))}
                              <Marker position={position} />
                            </MapContainer>
                          ) : null}
                        </div>

                        <AnimatePresence>
                          {selectedParcel && (
                            <motion.div 
                              initial={{ x: 200, opacity: 0 }}
                              animate={{ x: 0, opacity: 1 }}
                              exit={{ x: 200, opacity: 0 }}
                              className="w-1/3 bg-white border-l border-slate-200 p-6 flex flex-col gap-6 shadow-[-10px_0_15px_rgba(0,0,0,0.02)] z-10"
                            >
                              <div className="flex items-center justify-between">
                                 <h4 className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Podatki o parceli</h4>
                                 <button onClick={() => setSelectedParcel(null)} className="p-1 hover:bg-slate-100 rounded-full transition-colors text-slate-400">
                                    <X size={14} />
                                 </button>
                              </div>

                              <div className="space-y-6">
                                 <div>
                                    <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Številka parcele</p>
                                    <p className="text-xl font-bold text-slate-800 tracking-tight leading-none">{selectedParcel.id}</p>
                                    <p className="text-lg font-mono font-bold text-blue-600 mt-1">{selectedParcel.size}</p>
                                 </div>

                                 <div className="grid grid-cols-1 gap-4">
                                    <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                                       <p className="text-[9px] font-bold text-slate-400 uppercase mb-1">Vrsta rabe</p>
                                       <div className="flex items-center gap-2">
                                          <span className={cn(
                                             "w-2 h-2 rounded-full",
                                             selectedParcel.use === 'Zazidljivo' ? "bg-blue-500" : 
                                             selectedParcel.use === 'Gozd' ? "bg-green-500" : "bg-amber-500"
                                          )}></span>
                                          <p className="text-sm font-bold text-slate-700">{selectedParcel.use}</p>
                                       </div>
                                    </div>
                                 </div>

                                 <div className="mt-auto pt-6 border-t border-slate-100 italic text-[10px] text-slate-400">
                                    "Parcela vključena v cenitveno poročilo in IDP strategijo."
                                 </div>
                              </div>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    </div>
                  </div>
               </div>
            </motion.div>
          )}

          {activeTab === 'editor' && (
             <motion.div key="editor" variants={containerVariants} initial="hidden" animate="visible" exit="hidden" className="space-y-6">
                <div className="flex items-center justify-between">
                   <div className="flex items-center gap-3">
                      <Edit2 className="text-blue-600" size={28} />
                      <h2 className="text-2xl font-bold text-slate-800 tracking-tight">Urejanje Podatkov Poročila</h2>
                   </div>
                   <div className="flex items-center gap-3">
                      <button 
                        onClick={() => {
                           const btn = document.getElementById('save-feedback-btn');
                           if (btn) {
                              btn.innerText = "SHRANJENO!";
                              btn.classList.add('bg-emerald-600', 'text-white');
                              btn.classList.remove('text-slate-600');
                              setTimeout(() => {
                                 btn.innerText = "SHRANI VSE";
                                 btn.classList.remove('bg-emerald-600', 'text-white');
                                 btn.classList.add('text-slate-600');
                              }, 2000);
                           }
                        }}
                        id="save-feedback-btn"
                        className="px-4 py-2 bg-white text-slate-600 border border-slate-200 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-sm hover:shadow-md transition-all flex items-center gap-2"
                      >
                         <Save size={14} /> SHRANI VSE
                      </button>
                      <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl border border-slate-200">
                         <button 
                           onClick={undo}
                           disabled={past.length === 0}
                           className="p-2 text-slate-600 hover:bg-white hover:shadow-sm rounded-lg transition-all disabled:opacity-30 disabled:hover:bg-transparent"
                           title="Razveljavi (Undo)"
                         >
                            <Undo size={18} />
                         </button>
                         <button 
                           onClick={redo}
                           disabled={future.length === 0}
                           className="p-2 text-slate-600 hover:bg-white hover:shadow-sm rounded-lg transition-all disabled:opacity-30 disabled:hover:bg-transparent"
                           title="Uveljavi (Redo)"
                         >
                            <Redo size={18} />
                         </button>
                      </div>
                      <button 
                        onClick={handleSave}
                        className="flex items-center gap-2 px-6 py-3 bg-blue-600 text-white rounded-2xl font-bold text-sm shadow-xl shadow-blue-200 hover:bg-blue-700 transition-all active:scale-95"
                      >
                        <Save size={18} /> SHRANI SPREMEMBE
                      </button>
                   </div>
                </div>

                <div className="card-border p-8 rounded-3xl bg-white border-2 border-blue-50/50">
                   <div className="flex items-center justify-between mb-8">
                      <div>
                         <h3 className="text-xs font-bold uppercase text-slate-400">Specifikacija in Urejanje Parcel</h3>
                         <p className="text-[10px] text-slate-400 mt-1">Uredite ID-je, namensko rabo in velikosti parcel glede na dokumentacijo GURS/MOP.</p>
                      </div>
                      <button 
                        onClick={() => {
                           const newParcels = [...data.parcels, { id: "Nova parcela", use: "Kmetijsko", size: "0 m2", coordinates: [[46.216, 15.321], [46.216, 15.321], [46.216, 15.321], [46.216, 15.321]] }];
                           updateField('parcels', newParcels);
                        }}
                        className="p-3 bg-blue-50 text-blue-600 rounded-xl border border-blue-100 hover:bg-blue-100 transition-all flex items-center gap-2 text-[10px] font-bold"
                      >
                         <Plus size={14} /> DODAJ PARCELO
                      </button>
                   </div>
                   <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
                      {data.parcels.map((parcel, pIdx) => (
                         <div key={pIdx} className="p-4 bg-slate-50/50 rounded-2xl border border-slate-100 shadow-sm space-y-3 group hover:border-blue-200 transition-all">
                            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2">
                               <input 
                                 className="bg-transparent border-0 text-[11px] font-black w-full focus:ring-0 p-0 text-slate-900 uppercase tracking-tight" 
                                 value={parcel.id}
                                 onChange={(e) => {
                                    const newParcels = [...data.parcels];
                                    newParcels[pIdx] = { ...newParcels[pIdx], id: e.target.value };
                                    updateField('parcels', newParcels);
                                 }}
                               />
                               <button 
                                 onClick={() => {
                                    const newParcels = data.parcels.filter((_, i) => i !== pIdx);
                                    updateField('parcels', newParcels);
                                 }}
                                 className="text-slate-300 hover:text-red-500 transition-colors shrink-0"
                               >
                                  <X size={14} />
                               </button>
                            </div>
                            <div className="grid grid-cols-2 gap-3">
                               <div>
                                  <label className="text-[8px] text-slate-400 font-bold uppercase block mb-1">Raba</label>
                                  <select 
                                    className="w-full bg-white border border-slate-100 text-[10px] rounded-lg p-1.5 focus:ring-0 outline-none font-medium"
                                    value={parcel.use}
                                    onChange={(e) => {
                                       const newParcels = [...data.parcels];
                                       newParcels[pIdx] = { ...newParcels[pIdx], use: e.target.value as any };
                                       updateField('parcels', newParcels);
                                    }}
                                  >
                                     <option value="Zazidljivo">Zazidljivo</option>
                                     <option value="Kmetijsko">Kmetijsko</option>
                                     <option value="Gozd">Gozd</option>
                                  </select>
                               </div>
                               <div>
                                  <label className="text-[8px] text-slate-400 font-bold uppercase block mb-1">Površina</label>
                                  <input 
                                    className="w-full bg-white border border-slate-100 text-[10px] rounded-lg p-1.5 focus:ring-0 outline-none font-mono"
                                    value={parcel.size}
                                    onChange={(e) => {
                                       const newParcels = [...data.parcels];
                                       newParcels[pIdx] = { ...newParcels[pIdx], size: e.target.value };
                                       updateField('parcels', newParcels);
                                    }}
                                  />
                               </div>
                            </div>
                            <div className="pt-2">
                               <label className="text-[8px] text-slate-400 font-bold uppercase block mb-1">Lokacijski Center</label>
                               <div className="flex gap-2">
                                  <input 
                                    className="w-1/2 bg-white border border-slate-100 text-[9px] font-mono rounded-lg p-1.5"
                                    placeholder="Lat"
                                    value={parcel.coordinates[0][0]}
                                    onChange={(e) => {
                                       const newParcels = [...data.parcels];
                                       const val = parseFloat(e.target.value);
                                       if(!isNaN(val)) {
                                          const newCoords = parcel.coordinates.map(c => [...c]);
                                          (newCoords[0] as any) = [val, newCoords[0][1]];
                                          newParcels[pIdx] = { ...newParcels[pIdx], coordinates: newCoords as any };
                                          updateField('parcels', newParcels);
                                       }
                                    }}
                                  />
                                  <input 
                                    className="w-1/2 bg-white border border-slate-100 text-[9px] font-mono rounded-lg p-1.5"
                                    placeholder="Lng"
                                    value={parcel.coordinates[0][1]}
                                    onChange={(e) => {
                                       const newParcels = [...data.parcels];
                                       const val = parseFloat(e.target.value);
                                       if(!isNaN(val)) {
                                          const newCoords = parcel.coordinates.map(c => [...c]);
                                          (newCoords[0] as any) = [newCoords[0][0], val];
                                          newParcels[pIdx] = { ...newParcels[pIdx], coordinates: newCoords as any };
                                          updateField('parcels', newParcels);
                                       }
                                    }}
                                  />
                               </div>
                            </div>
                         </div>
                      ))}
                    </div>

                    <div className="mt-8 pt-8 border-t border-slate-100">
                       <div className="flex items-center gap-2 mb-4 px-2">
                          <TableIcon size={16} className="text-blue-600" />
                          <h4 className="text-[10px] font-bold uppercase text-slate-400 tracking-widest font-sans">Hitri tabelarični pregled</h4>
                       </div>
                       <div className="overflow-x-auto card-border rounded-2xl overflow-hidden shadow-sm bg-white border border-slate-100">
                          <table className="w-full text-[11px] text-left border-collapse">
                             <thead className="bg-slate-50/50 border-b border-slate-100 text-slate-500 uppercase font-black text-[9px] tracking-wider">
                                <tr>
                                   <th className="px-6 py-4">ID Parcele</th>
                                   <th className="px-6 py-4">Namenska raba</th>
                                   <th className="px-6 py-4">Velikost (m2)</th>
                                </tr>
                             </thead>
                             <tbody className="divide-y divide-slate-100">
                                {data.parcels.map((parcel, pIdx) => (
                                   <tr key={pIdx} className="hover:bg-blue-50/30 transition-colors group">
                                      <td className="px-6 py-3">
                                         <input 
                                           className="w-full bg-transparent border-0 p-0 text-[11px] font-bold focus:ring-0 uppercase text-slate-900 placeholder:text-slate-300"
                                           value={parcel.id}
                                           onChange={(e) => {
                                              const newParcels = [...data.parcels];
                                              newParcels[pIdx] = { ...newParcels[pIdx], id: e.target.value };
                                              updateField('parcels', newParcels);
                                           }}
                                         />
                                      </td>
                                      <td className="px-6 py-3">
                                         <select 
                                           className="w-full bg-transparent border-0 p-0 text-[11px] focus:ring-0 outline-none font-medium text-slate-600 appearance-none cursor-pointer"
                                           value={parcel.use}
                                           onChange={(e) => {
                                              const newParcels = [...data.parcels];
                                              newParcels[pIdx] = { ...newParcels[pIdx], use: e.target.value as any };
                                              updateField('parcels', newParcels);
                                           }}
                                         >
                                            <option value="Zazidljivo">Zazidljivo</option>
                                            <option value="Kmetijsko">Kmetijsko</option>
                                            <option value="Gozd">Gozd</option>
                                         </select>
                                      </td>
                                      <td className="px-6 py-3">
                                         <input 
                                           className="w-full bg-transparent border-0 p-0 text-[11px] font-mono font-bold text-blue-600 focus:ring-0"
                                           value={parcel.size}
                                           onChange={(e) => {
                                              const newParcels = [...data.parcels];
                                              newParcels[pIdx] = { ...newParcels[pIdx], size: e.target.value };
                                              updateField('parcels', newParcels);
                                           }}
                                         />
                                      </td>
                                   </tr>
                                ))}
                             </tbody>
                          </table>
                       </div>
                    </div>
                 </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                   <div className="space-y-6">
                      <div className="card-border p-8 rounded-3xl bg-white space-y-4">
                         <h3 className="text-xs font-bold uppercase text-slate-400 mb-2">Splošni Podatki</h3>
                         <div className="space-y-4">
                            <div>
                               <label className="text-[10px] font-bold text-slate-400 uppercase ml-2 mb-1 block">Naslov Nepremičnine</label>
                               <input 
                                 className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 transition-all"
                                 value={data.address}
                                 onChange={(e) => updateField('address', e.target.value)}
                               />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                               <div>
                                  <label className="text-[10px] font-bold text-slate-400 uppercase ml-2 mb-1 block">Lastnica (ZK)</label>
                                  <input 
                                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    value={data.ownerZK}
                                    onChange={(e) => updateField('ownerZK', e.target.value)}
                                  />
                               </div>
                               <div>
                                  <label className="text-[10px] font-bold text-slate-400 uppercase ml-2 mb-1 block">Vlagatelj</label>
                                  <input 
                                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    value={data.investor}
                                    onChange={(e) => updateField('investor', e.target.value)}
                                  />
                               </div>
                            </div>
                         </div>
                      </div>

                      <div className="card-border p-8 rounded-3xl bg-white space-y-4">
                         <h3 className="text-xs font-bold uppercase text-slate-400 mb-2">Teksualni Opisi & Argumentacija</h3>
                         <div className="space-y-4">
                            <div>
                               <label className="text-[10px] font-bold text-slate-400 uppercase ml-2 mb-1 block">Kontekst Nakupa in Zgodovina</label>
                               <textarea 
                                 rows={4}
                                 className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                 value={data.legalHistory}
                                 onChange={(e) => updateField('legalHistory', e.target.value)}
                               />
                            </div>
                            <div>
                               <label className="text-[10px] font-bold text-slate-400 uppercase ml-2 mb-1 block">Pravna Argumentacija (Glavna)</label>
                               <textarea 
                                 rows={4}
                                 className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                 value={data.legalArguments}
                                 onChange={(e) => updateField('legalArguments', e.target.value)}
                               />
                            </div>
                         </div>
                      </div>

                      <div className="card-border p-8 rounded-3xl bg-white space-y-4">
                         <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                               <FileText className="text-blue-600" size={16} />
                               <h3 className="text-xs font-bold uppercase text-slate-400">Dokazila o plačilih</h3>
                            </div>
                            <label className="flex items-center gap-2 px-3 py-1.5 bg-blue-50 text-blue-600 rounded-lg text-[10px] font-bold uppercase cursor-pointer hover:bg-blue-100 transition-colors border border-blue-100">
                               <Plus size={14} /> Naloži
                               <input type="file" className="hidden" accept="image/*" onChange={handleAddLoanProof} />
                            </label>
                         </div>
                         <div className="space-y-3">
                            {data.loanProofs?.map((proof, pIdx) => (
                               <div key={pIdx} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 group">
                                  <div className="flex items-center gap-3 overflow-hidden">
                                     <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center text-blue-600 flex-shrink-0">
                                        <FileText size={16} />
                                     </div>
                                     <div className="overflow-hidden">
                                        <p className="text-[10px] font-bold text-slate-800 truncate">{proof.name}</p>
                                        <p className="text-[9px] text-slate-400">Dokazilo o plačilu</p>
                                     </div>
                                  </div>
                                  <div className="flex items-center gap-1">
                                     <button 
                                       onClick={() => setPreviewImage({ src: proof.data, title: proof.name })}
                                       className="p-1.5 text-slate-400 hover:text-blue-600 transition-colors"
                                     >
                                        <Maximize2 size={14} />
                                     </button>
                                     <button 
                                       onClick={() => {
                                          const newProofs = data.loanProofs.filter((_, i) => i !== pIdx);
                                          updateField('loanProofs', newProofs);
                                       }}
                                       className="p-1.5 text-slate-400 hover:text-red-500 transition-colors"
                                     >
                                        <Trash2 size={14} />
                                     </button>
                                  </div>
                               </div>
                            ))}
                            {(!data.loanProofs || data.loanProofs.length === 0) && (
                               <p className="text-[10px] text-slate-400 italic text-center py-4 border border-dashed border-slate-200 rounded-xl">
                                  Ni še dodanih dokazil. Tu naložite npr. bančna potrdila o nakazilih kredita Manci.
                                </p>
                            )}
                         </div>
                      </div>

                      <div className="card-border p-8 rounded-3xl bg-white space-y-4">
                         <div className="flex items-center gap-2 mb-2">
                            <MapIcon className="text-blue-600" size={16} />
                            <h3 className="text-xs font-bold uppercase text-slate-400">Vizualno gradivo (Zemljevid)</h3>
                         </div>
                         <div className="space-y-4">
                            <div>
                               <label className="text-[10px] font-bold text-slate-400 uppercase ml-2 mb-1 block">Ortofoto prekrivna plast (Map Overlay)</label>
                               <div className="flex items-center gap-2">
                                  <input 
                                    className="flex-1 bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                                    placeholder="URL slike ali naloži..."
                                    value={data.orthophotoOverlay}
                                    onChange={(e) => updateField('orthophotoOverlay', e.target.value)}
                                  />
                                  <label className="p-3 bg-blue-50 text-blue-600 rounded-xl cursor-pointer hover:bg-blue-100 border border-blue-100 transition-colors">
                                     <Plus size={18} />
                                     <input type="file" className="hidden" accept="image/*" onChange={(e) => handleGeneralFileUpload('orthophotoOverlay', e)} />
                                  </label>
                                  {data.orthophotoOverlay && (
                                     <button 
                                       onClick={() => setPreviewImage({ src: data.orthophotoOverlay, title: "Predogled Ortofoto Overlay" })}
                                       className="p-3 bg-slate-100 text-slate-600 rounded-xl hover:bg-slate-200 border border-slate-200"
                                     >
                                        <Maximize2 size={18} />
                                     </button>
                                  )}
                               </div>
                               <p className="text-[9px] text-slate-400 mt-2 px-2 italic">Opomba: Slika se bo prikazala kot prosojen sloj na interaktivnem zemljevidu.</p>
                            </div>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-6">
                      <div className="card-border p-8 rounded-3xl bg-white">
                         <div className="flex items-center justify-between mb-6">
                            <h3 className="text-xs font-bold uppercase text-slate-400">Vlaganja (Tabela)</h3>
                            <button 
                              onClick={addFlow}
                              className="p-2 bg-emerald-50 text-emerald-600 rounded-lg border border-emerald-100 hover:bg-emerald-100"
                            >
                               <Plus size={16} />
                            </button>
                         </div>
                         <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2 scrollbar-hide">
                            {data.flows.map((flow, idx) => (
                               <div key={flow.id} className="p-4 bg-slate-50 rounded-2xl border border-slate-100 space-y-3 relative group">
                                  <button 
                                    onClick={() => deleteFlow(flow.id)}
                                    className="absolute -top-2 -right-2 p-1.5 bg-red-50 text-red-600 rounded-full border border-red-100 opacity-0 group-hover:opacity-100 transition-opacity"
                                  >
                                     <X size={12} />
                                  </button>
                                  <div className="grid grid-cols-4 gap-2">
                                     <input 
                                       className="col-span-1 bg-white border-0 text-[10px] font-bold rounded p-1 uppercase"
                                       value={flow.year}
                                       onChange={(e) => {
                                          const newFlows = [...data.flows];
                                          newFlows[idx].year = e.target.value;
                                          updateField('flows', newFlows);
                                       }}
                                     />
                                     <input 
                                       className="col-span-3 bg-white border-0 text-xs font-bold rounded p-1"
                                       value={flow.source}
                                       onChange={(e) => {
                                          const newFlows = [...data.flows];
                                          newFlows[idx].source = e.target.value;
                                          updateField('flows', newFlows);
                                       }}
                                     />
                                  </div>
                                  <input 
                                    className="w-full bg-white border-0 text-xs rounded p-1 text-slate-500"
                                    value={flow.description}
                                    onChange={(e) => {
                                       const newFlows = [...data.flows];
                                       newFlows[idx].description = e.target.value;
                                       updateField('flows', newFlows);
                                    }}
                                  />
                                  <div className="flex items-center gap-2">
                                     <span className="text-[10px] text-slate-400 font-bold uppercase ml-1">Znesek:</span>
                                     <input 
                                       type="number"
                                       className="bg-white border-0 text-xs font-mono font-bold rounded p-1 w-32"
                                       value={flow.value}
                                       onChange={(e) => {
                                          const newFlows = [...data.flows];
                                          newFlows[idx].value = Number(e.target.value);
                                          updateField('flows', newFlows);
                                       }}
                                     />
                                     <span className="text-xs text-slate-400">€</span>
                                  </div>
                                  <div className="grid grid-cols-2 gap-2 mt-2">
                                     <div className="relative">
                                        <label className="text-[9px] font-bold text-slate-400 uppercase ml-1 block">Slika PREJ</label>
                                        <div className="flex items-center gap-1">
                                          <input 
                                            className="flex-1 bg-white border-0 text-[10px] rounded p-1"
                                            placeholder="URL ali naloži..."
                                            value={flow.beforeImage || ''}
                                            onChange={(e) => {
                                               const newFlows = [...data.flows];
                                               newFlows[idx].beforeImage = e.target.value;
                                               updateField('flows', newFlows);
                                            }}
                                          />
                                          <label className="p-1 bg-blue-50 text-blue-600 rounded cursor-pointer hover:bg-blue-100 border border-blue-100">
                                            <Plus size={10} />
                                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(flow.id, 'beforeImage', e)} />
                                          </label>
                                          {flow.beforeImage && (
                                            <button 
                                              onClick={() => setPreviewImage({ src: flow.beforeImage!, title: `Predogled Prej: ${flow.source}` })}
                                              className="p-1 bg-slate-200 rounded text-slate-600 hover:bg-slate-300"
                                            >
                                              <Maximize2 size={10} />
                                            </button>
                                          )}
                                        </div>
                                        <input 
                                          className="w-full bg-slate-50 border-0 text-[10px] rounded px-1 py-0.5 mt-1" 
                                          placeholder="Podnapis PREJ..."
                                          value={flow.beforeImageCaption || ''}
                                          onChange={(e) => {
                                             const newFlows = [...data.flows];
                                             newFlows[idx].beforeImageCaption = e.target.value;
                                             updateField('flows', newFlows);
                                          }}
                                        />
                                     </div>
                                     <div className="relative">
                                        <label className="text-[9px] font-bold text-slate-400 uppercase ml-1 block">Slika POTEM</label>
                                        <div className="flex items-center gap-1">
                                          <input 
                                            className="flex-1 bg-white border-0 text-[10px] rounded p-1"
                                            placeholder="URL ali naloži..."
                                            value={flow.afterImage || ''}
                                            onChange={(e) => {
                                               const newFlows = [...data.flows];
                                               newFlows[idx].afterImage = e.target.value;
                                               updateField('flows', newFlows);
                                            }}
                                          />
                                          <label className="p-1 bg-blue-50 text-blue-600 rounded cursor-pointer hover:bg-blue-100 border border-blue-100">
                                            <Plus size={10} />
                                            <input type="file" className="hidden" accept="image/*" onChange={(e) => handleFileUpload(flow.id, 'afterImage', e)} />
                                          </label>
                                          {flow.afterImage && (
                                            <button 
                                              onClick={() => setPreviewImage({ src: flow.afterImage!, title: `Predogled Potem: ${flow.source}` })}
                                              className="p-1 bg-slate-200 rounded text-slate-600 hover:bg-slate-300"
                                            >
                                              <Maximize2 size={10} />
                                            </button>
                                          )}
                                        </div>
                                        <input 
                                          className="w-full bg-slate-50 border-0 text-[10px] rounded px-1 py-0.5 mt-1" 
                                          placeholder="Podnapis POTEM..."
                                          value={flow.afterImageCaption || ''}
                                          onChange={(e) => {
                                             const newFlows = [...data.flows];
                                             newFlows[idx].afterImageCaption = e.target.value;
                                             updateField('flows', newFlows);
                                          }}
                                        />
                                     </div>
                                  </div>
                                  <div className="mt-3 pt-3 border-t border-slate-100">
                                     <label className="text-[9px] font-bold text-slate-400 uppercase ml-1 block mb-2">Dokazila / Dokumenti</label>
                                     <div className="flex flex-wrap gap-2 items-center">
                                        {flow.proofs.map((proof, pIdx) => (
                                          <div key={pIdx} className="flex flex-col gap-1.5 p-2 bg-white rounded-xl border border-slate-200 text-[9px] shadow-sm min-w-[140px]">
                                             <div className="flex items-center justify-between gap-1">
                                                <div className="flex items-center gap-1.5 truncate">
                                                  <FileText size={10} className="text-slate-400 shrink-0" />
                                                  <span className="truncate font-medium">{proof.name}</span>
                                                </div>
                                                <div className="flex items-center gap-1 shrink-0">
                                                   <button 
                                                     onClick={() => setPreviewImage({ src: proof.data, title: proof.description || `Dokazilo: ${proof.name}` })}
                                                     className="text-blue-500 hover:text-blue-700"
                                                   >
                                                      <Maximize2 size={10} />
                                                   </button>
                                                   <button 
                                                     onClick={() => {
                                                       const newFlows = [...data.flows];
                                                       newFlows[idx].proofs = newFlows[idx].proofs.filter((_, i) => i !== pIdx);
                                                       updateField('flows', newFlows);
                                                     }}
                                                     className="text-red-400 hover:text-red-600"
                                                   >
                                                      <X size={10} />
                                                   </button>
                                                </div>
                                             </div>
                                             <input 
                                               className="w-full bg-slate-50 border-0 text-[8px] rounded px-1 py-0.5" 
                                               placeholder="Opis dokumenta..."
                                               value={proof.description || ''}
                                               onChange={(e) => {
                                                  const newFlows = [...data.flows];
                                                  newFlows[idx].proofs[pIdx].description = e.target.value;
                                                  updateField('flows', newFlows);
                                               }}
                                             />
                                          </div>
                                        ))}
                                        <label className="flex items-center gap-1 px-2 py-1 bg-emerald-50 text-emerald-700 rounded-lg border border-emerald-100 text-[9px] font-bold cursor-pointer hover:bg-emerald-100">
                                           <Plus size={10} /> NALOŽI
                                           <input type="file" className="hidden" onChange={(e) => handleFileUpload(flow.id, 'proofs', e)} />
                                        </label>
                                     </div>
                                  </div>
                               </div>
                            ))}
                         </div>
                      </div>
                   </div>
                </div>
             </motion.div>
          )}
        </AnimatePresence>
      </main>

      <ImageModal 
        isOpen={!!previewImage} 
        onClose={() => setPreviewImage(null)} 
        src={previewImage?.src || null} 
        title={previewImage?.title} 
      />

      <footer className="mt-auto py-12 border-t border-slate-200 bg-white print:hidden">
        <div className="container mx-auto px-4 text-center">
          <p className="text-slate-400 text-[10px] font-mono uppercase tracking-[0.3em]">
             SISTEM ZA PRAVNO ANALIZO & IZVOZ POROČIL &bull; KMETIJA LAŠKA VAS 26 &bull; {new Date().getFullYear()}
          </p>
        </div>
      </footer>
    </div>
  );
}
