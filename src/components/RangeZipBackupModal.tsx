import React, { useState } from 'react';
import { Archive, Calendar, CheckCircle2, Download, Loader2, X, AlertTriangle } from 'lucide-react';
import { PosApiService } from '../services/api';
import { getCostaRicaDate } from '../utils/dateUtils';

interface RangeZipBackupModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const RangeZipBackupModal: React.FC<RangeZipBackupModalProps> = ({ isOpen, onClose }) => {
  const todayStr = getCostaRicaDate();
  const currentMonthStr = todayStr.slice(0, 7);

  const [mode, setMode] = useState<'MONTH' | 'RANGE'>('MONTH');
  const [selectedMonth, setSelectedMonth] = useState<string>(currentMonthStr);
  const [dateFrom, setDateFrom] = useState<string>(`${currentMonthStr}-01`);
  const [dateTo, setDateTo] = useState<string>(todayStr);
  const [downloading, setDownloading] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successFilename, setSuccessFilename] = useState<string | null>(null);

  if (!isOpen) return null;

  const setPreviousMonth = () => {
    const [y, m] = currentMonthStr.split('-').map(Number);
    const prevDate = new Date(Date.UTC(y, m - 2, 1));
    setSelectedMonth(prevDate.toISOString().slice(0, 7));
    setMode('MONTH');
    setErrorMsg(null);
    setSuccessFilename(null);
  };

  const handleDownloadZip = async () => {
    setErrorMsg(null);
    setSuccessFilename(null);

    if (mode === 'MONTH') {
      if (!/^\d{4}-\d{2}$/.test(selectedMonth)) {
        setErrorMsg('Seleccione un mes válido.');
        return;
      }
    } else {
      if (!dateFrom || !dateTo) {
        setErrorMsg('Seleccione fecha de inicio y fecha final.');
        return;
      }
      if (dateFrom > dateTo) {
        setErrorMsg('La fecha de inicio no puede ser mayor que la fecha final.');
        return;
      }
    }

    setDownloading(true);
    try {
      const res = await PosApiService.downloadRangeZipBackup(
        mode === 'MONTH' ? { month: selectedMonth } : { dateFrom, dateTo }
      );
      setSuccessFilename(res.filename);
    } catch (err: any) {
      setErrorMsg(err?.message || 'No se pudo generar el respaldo ZIP.');
    } finally {
      setDownloading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-900/70 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full p-6 shadow-2xl border border-stone-200 space-y-5">
        <div className="flex items-start justify-between border-b border-stone-100 pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-800 flex items-center justify-center">
              <Archive className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-stone-900">
                Respaldo Histórico en ZIP a tu PC
              </h3>
              <p className="text-xs text-stone-500">
                Descarga ventas, comprobantes, Excel CSV y XMLs oficiales desde la nube
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={downloading}
            className="text-stone-400 hover:text-stone-600 p-1 rounded-lg"
            title="Cerrar"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Selector de Modo */}
        <div className="grid grid-cols-2 gap-2 bg-stone-100 p-1 rounded-xl">
          <button
            type="button"
            onClick={() => {
              setMode('MONTH');
              setErrorMsg(null);
              setSuccessFilename(null);
            }}
            className={`py-2 px-3 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              mode === 'MONTH'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Por Mes Completo
          </button>
          <button
            type="button"
            onClick={() => {
              setMode('RANGE');
              setErrorMsg(null);
              setSuccessFilename(null);
            }}
            className={`py-2 px-3 rounded-lg text-xs font-extrabold transition-all cursor-pointer ${
              mode === 'RANGE'
                ? 'bg-white text-stone-900 shadow-xs'
                : 'text-stone-600 hover:text-stone-900'
            }`}
          >
            Rango de Fechas
          </button>
        </div>

        {mode === 'MONTH' ? (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-stone-700 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-amber-600" />
                <span>Mes a respaldar</span>
              </label>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setSelectedMonth(currentMonthStr);
                    setErrorMsg(null);
                    setSuccessFilename(null);
                  }}
                  className="px-2.5 py-1 text-[11px] font-bold bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg transition-colors cursor-pointer"
                >
                  Mes actual
                </button>
                <button
                  type="button"
                  onClick={setPreviousMonth}
                  className="px-2.5 py-1 text-[11px] font-bold bg-stone-100 hover:bg-stone-200 text-stone-700 rounded-lg transition-colors cursor-pointer"
                >
                  Mes anterior
                </button>
              </div>
            </div>
            <input
              type="month"
              value={selectedMonth}
              max={currentMonthStr}
              onChange={(e) => {
                setSelectedMonth(e.target.value);
                setErrorMsg(null);
                setSuccessFilename(null);
              }}
              className="w-full px-3.5 py-2.5 text-sm font-bold border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none bg-white text-stone-900"
            />
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 block">Desde</label>
              <input
                type="date"
                value={dateFrom}
                max={todayStr}
                onChange={(e) => {
                  setDateFrom(e.target.value);
                  setErrorMsg(null);
                  setSuccessFilename(null);
                }}
                className="w-full px-3 py-2 text-xs font-bold border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-stone-700 block">Hasta</label>
              <input
                type="date"
                value={dateTo}
                max={todayStr}
                onChange={(e) => {
                  setDateTo(e.target.value);
                  setErrorMsg(null);
                  setSuccessFilename(null);
                }}
                className="w-full px-3 py-2 text-xs font-bold border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        {/* Contenido incluido en el ZIP */}
        <div className="p-3.5 bg-amber-50/70 border border-amber-200 rounded-xl text-xs text-stone-700 space-y-1.5">
          <div className="font-extrabold text-amber-950">El archivo ZIP incluirá automáticamente:</div>
          <ul className="list-disc list-inside space-y-0.5 text-[11.5px]">
            <li><strong>Ventas y Comprobantes</strong> en JSON y tablas Excel (CSV)</li>
            <li><strong>Carpeta xml_emitidos/</strong> con todos los XML firmados v4.4</li>
            <li><strong>Carpeta xml_hacienda/</strong> con las respuestas MensajeHacienda</li>
            <li><strong>Resumen contable</strong> y catálogo de referencia del período</li>
          </ul>
        </div>

        {errorMsg && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-800 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successFilename && (
          <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-900 flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>¡Respaldo descargado en tu computadora! ({successFilename})</span>
          </div>
        )}

        <div className="flex items-center justify-end gap-2 pt-2 border-t border-stone-100">
          <button
            type="button"
            onClick={onClose}
            disabled={downloading}
            className="px-4 py-2 text-xs font-bold text-stone-600 hover:bg-stone-100 rounded-xl transition-colors"
          >
            Cerrar
          </button>
          <button
            type="button"
            onClick={handleDownloadZip}
            disabled={downloading}
            className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 disabled:opacity-60 text-white rounded-xl text-xs font-black flex items-center gap-2 shadow-sm transition-all cursor-pointer"
          >
            {downloading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Generando ZIP desde Firestore...</span>
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                <span>Descargar ZIP a mi PC</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
