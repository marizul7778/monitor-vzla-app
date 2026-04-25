import React, { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  RefreshCw, 
  Calculator, 
  ArrowRightLeft, 
  Info,
  DollarSign,
  Briefcase,
  ExternalLink
} from 'lucide-react';

const App = () => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [rates, setRates] = useState({
    bcv: 0,
    binance: 0,
    lastUpdate: ''
  });
  
  // Estado de la calculadora
  const [calcMode, setCalcMode] = useState('VES_TO_USD'); // VES_TO_USD o USD_TO_VES
  const [sourceValue, setSourceValue] = useState('');
  const [selectedRate, setSelectedRate] = useState('bcv');

  // Función para formatear números al estilo venezolano (. miles, , decimales)
  const formatCurrency = (value, decimals = 2) => {
    if (typeof value !== 'number') value = parseFloat(value) || 0;
    return new Intl.NumberFormat('de-DE', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals,
    }).format(value);
  };

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('https://ve.dolarapi.com/v1/dolares');
      if (!response.ok) throw new Error('Error al conectar con el servidor de datos');
      
      const data = await response.json();
      
      const bcvData = data.find(d => d.entidad === 'BCV' || d.fuente === 'oficial');
      const binanceData = data.find(d => d.entidad === 'Binance' || d.fuente === 'paralelo');

      setRates({
        bcv: bcvData ? bcvData.promedio : 0,
        binance: binanceData ? binanceData.promedio : (bcvData ? bcvData.promedio * 1.15 : 0),
        lastUpdate: new Date().toLocaleString('es-VE'),
      });
    } catch (err) {
      setError('No se pudieron cargar las tasas. Intente más tarde.');
      setRates({ bcv: 36.50, binance: 44.20, lastUpdate: 'Modo Offline' });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const calculateResult = () => {
    const val = parseFloat(sourceValue) || 0;
    const rate = rates[selectedRate];
    const res = calcMode === 'VES_TO_USD' ? (val / rate) : (val * rate);
    return formatCurrency(res);
  };

  const toggleMode = () => {
    setCalcMode(prev => prev === 'VES_TO_USD' ? 'USD_TO_VES' : 'VES_TO_USD');
    setSourceValue('');
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans p-4 md:p-8">
      {/* Header */}
      <header className="max-w-4xl mx-auto mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-blue-800 tracking-tight">VzlaCurrency <span className="text-blue-500 text-lg">Monitor</span></h1>
          <p className="text-slate-500 text-sm">Precios actualizados del Dólar en Venezuela</p>
        </div>
        <button 
          onClick={fetchData}
          disabled={loading}
          className="flex items-center gap-2 bg-white border border-slate-200 px-4 py-2 rounded-xl shadow-sm hover:bg-slate-50 active:scale-95 transition-all text-sm font-medium"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin text-blue-600' : ''}`} />
          {loading ? 'Actualizando...' : 'Actualizar tasas'}
        </button>
      </header>

      <main className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Tasas de Cambio */}
        <section className="space-y-4">
          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Tasa Oficial</h2>
                <div className="flex items-center gap-2">
                  <Briefcase className="text-blue-600 w-5 h-5" />
                  <span className="text-xl font-bold">Banco Central (BCV)</span>
                </div>
              </div>
              <span className="bg-blue-50 text-blue-600 px-3 py-1 rounded-full text-xs font-bold uppercase">Oficial</span>
            </div>
            
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-slate-800">
                {loading ? '---' : formatCurrency(rates.bcv)}
              </span>
              <span className="text-slate-400 font-semibold">Bs/USD</span>
            </div>
          </div>

          <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100 relative overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div>
                <h2 className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-1">Tasa P2P</h2>
                <div className="flex items-center gap-2">
                  <TrendingUp className="text-orange-500 w-5 h-5" />
                  <span className="text-xl font-bold">Binance / Paralelo</span>
                </div>
              </div>
              <span className="bg-orange-50 text-orange-600 px-3 py-1 rounded-full text-xs font-bold uppercase">Mercado</span>
            </div>
            
            <div className="flex items-baseline gap-1">
              <span className="text-4xl font-black text-slate-800">
                {loading ? '---' : formatCurrency(rates.binance)}
              </span>
              <span className="text-slate-400 font-semibold">Bs/USDT</span>
            </div>
            
            <div className="mt-4 pt-4 border-t border-slate-50 flex justify-between items-center text-xs">
              <span className="text-slate-400 italic">Brecha cambiaria:</span>
              <span className="font-bold text-red-500">
                +{formatCurrency(((rates.binance / rates.bcv) - 1) * 100, 2)}%
              </span>
            </div>
          </div>

          <div className="bg-blue-900 rounded-3xl p-6 text-white shadow-xl shadow-blue-200">
            <div className="flex items-center gap-3 mb-2">
              <Info className="w-5 h-5 text-blue-300" />
              <h3 className="font-bold uppercase text-xs tracking-wider">Última Actualización</h3>
            </div>
            <p className="text-2xl font-light opacity-90">{rates.lastUpdate || '---'}</p>
          </div>
        </section>

        {/* Calculadora */}
        <section className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col h-full">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-indigo-100 p-2 rounded-lg">
              <Calculator className="w-6 h-6 text-indigo-600" />
            </div>
            <h2 className="text-2xl font-bold">Calculadora</h2>
          </div>

          <div className="space-y-6 flex-grow">
            <div>
              <label className="block text-xs font-bold text-slate-400 uppercase mb-3 tracking-wider">Usar Referencia</label>
              <div className="grid grid-cols-2 gap-2 bg-slate-100 p-1 rounded-2xl">
                <button 
                  onClick={() => setSelectedRate('bcv')}
                  className={`py-2 rounded-xl text-sm font-bold transition-all ${selectedRate === 'bcv' ? 'bg-white shadow-sm text-blue-600' : 'text-slate-500'}`}
                >
                  BCV
                </button>
                <button 
                  onClick={() => setSelectedRate('binance')}
                  className={`py-2 rounded-xl text-sm font-bold transition-all ${selectedRate === 'binance' ? 'bg-white shadow-sm text-orange-600' : 'text-slate-500'}`}
                >
                  Binance
                </button>
              </div>
            </div>

            <div className="relative group">
              <label className="block text-xs font-bold text-slate-400 uppercase mb-2 tracking-wider">
                {calcMode === 'VES_TO_USD' ? 'Monto en Bolívares' : 'Monto en Dólares'}
              </label>
              <div className="flex items-center">
                <span className="absolute left-4 text-slate-400 font-bold">
                  {calcMode === 'VES_TO_USD' ? 'Bs.' : '$'}
                </span>
                <input 
                  type="number" 
                  step="0.01"
                  value={sourceValue}
                  onChange={(e) => setSourceValue(e.target.value)}
                  placeholder="0,00"
                  className="w-full bg-slate-50 border-2 border-slate-100 rounded-2xl py-4 pl-12 pr-4 text-xl font-bold focus:border-blue-500 focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="flex justify-center -my-2 z-10 relative">
              <button 
                onClick={toggleMode}
                className="bg-white border-2 border-slate-100 p-3 rounded-full shadow-md hover:rotate-180 transition-all duration-500 active:scale-90"
              >
                <ArrowRightLeft className="w-5 h-5 text-blue-600" />
              </button>
            </div>

            <div className="bg-slate-50 border-2 border-dashed border-slate-200 rounded-3xl p-6 text-center">
              <span className="text-xs font-bold text-slate-400 uppercase block mb-1">Recibes aproximadamente</span>
              <div className="text-4xl font-black text-slate-800">
                <span className="text-2xl mr-1 text-blue-600">
                  {calcMode === 'VES_TO_USD' ? '$' : 'Bs.'}
                </span>
                {calculateResult()}
              </div>
            </div>
          </div>

          <p className="mt-8 text-[10px] text-slate-400 text-center uppercase tracking-widest leading-relaxed">
            Tasa {selectedRate.toUpperCase()}: {formatCurrency(rates[selectedRate])} Bs/USD
          </p>
        </section>
      </main>

      <footer className="max-w-4xl mx-auto mt-12 pt-8 border-t border-slate-200 flex flex-col md:flex-row justify-between items-center gap-4 text-slate-400 text-sm">
        <div className="flex items-center gap-4">
          <a href="#" className="hover:text-blue-600 flex items-center gap-1 transition-colors">
            <ExternalLink className="w-3 h-3" />
            DolarApi.com
          </a>
          <a href="#" className="hover:text-blue-600 flex items-center gap-1 transition-colors">
            <ExternalLink className="w-3 h-3" />
            BCV Oficial
          </a>
        </div>
        <p>© 2024 VzlaCurrency App.</p>
      </footer>

      {error && (
        <div className="fixed bottom-4 right-4 bg-red-600 text-white px-6 py-3 rounded-2xl shadow-lg flex items-center gap-3 animate-bounce">
          <Info className="w-5 h-5" />
          <span className="font-medium text-sm">{error}</span>
        </div>
      )}
    </div>
  );
};

export default App;