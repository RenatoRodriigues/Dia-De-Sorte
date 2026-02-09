
import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Sequence, Prediction, ButtonType } from './types';
import NumberButton from './components/NumberButton';
import ConfirmationModal from './components/ConfirmationModal';
import { generatePrediction, calculateHits } from './services/predictionEngine';
import { supabase } from './services/supabase';

const DAYS_LIMIT = 7;
const PREDICTION_THRESHOLD = 20;

const App: React.FC = () => {
  const [selectedDays, setSelectedDays] = useState<number[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<number | null>(null);
  const [history, setHistory] = useState<Sequence[]>([]);
  const [prediction, setPrediction] = useState<Prediction | null>(null);
  const [currentHits, setCurrentHits] = useState<number>(0);
  const [showClearModal, setShowClearModal] = useState(false);

  // Test Supabase connection
  useEffect(() => {
    const checkConnection = async () => {
      const { data, error } = await supabase.auth.getSession();
      if (error) {
        console.error('Supabase connection error:', error);
      } else {
        console.log('Supabase connected successfully. Session:', data.session ? 'Active' : 'None');
      }
    };
    checkConnection();
  }, []);

  // Load history from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem('dia-de-sorte-history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setHistory(parsed);
      } catch (e) {
        console.error("Error loading history", e);
      }
    }
  }, []);

  // Save history to localStorage
  useEffect(() => {
    localStorage.setItem('dia-de-sorte-history', JSON.stringify(history));

    // Check for prediction generation
    if (history.length >= PREDICTION_THRESHOLD) {
      const nextPred = generatePrediction(history);
      setPrediction(nextPred);
    } else {
      setPrediction(null);
    }
  }, [history]);

  const toggleDay = (num: number) => {
    if (selectedDays.includes(num)) {
      setSelectedDays(prev => prev.filter(d => d !== num));
    } else {
      if (selectedDays.length < DAYS_LIMIT) {
        setSelectedDays(prev => [...prev, num].sort((a, b) => a - b));
      }
    }
  };

  const selectMonth = (num: number) => {
    setSelectedMonth(num === selectedMonth ? null : num);
  };

  const saveSequence = () => {
    if (selectedDays.length !== DAYS_LIMIT || selectedMonth === null) {
      alert(`Selecione exatamente ${DAYS_LIMIT} dias e 1 mês.`);
      return;
    }

    const newSeq: Sequence = {
      id: Math.random().toString(36).substring(7),
      days: [...selectedDays],
      month: selectedMonth,
      timestamp: Date.now(),
      hits: prediction ? calculateHits({ days: selectedDays, month: selectedMonth } as Sequence, prediction) : 0
    };

    // Calculate hits for the current prediction before updating it
    if (prediction) {
      const hits = calculateHits(newSeq, prediction);
      setCurrentHits(hits);
    }

    setHistory(prev => [newSeq, ...prev]);
    setSelectedDays([]);
    setSelectedMonth(null);
  };

  const clearHistory = () => {
    setHistory([]);
    setCurrentHits(0);
    setPrediction(null);
    setShowClearModal(false);
  };

  const isHighHits = (hits: number) => hits >= 4;

  return (
    <div className="min-h-screen p-4 md:p-8 bg-slate-950 text-slate-100 flex flex-col items-center">
      <div className="w-full max-w-4xl">
        {/* Header */}
        <header className="mb-8 text-center">
          <h1 className="text-4xl md:text-6xl font-black text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-orange-500 tracking-tighter mb-2">
            DIA DE SORTE
          </h1>
          <p className="text-slate-400 font-light text-sm tracking-widest uppercase">
            Analisador de Padrões por Rede Neural
          </p>
        </header>

        {/* Counters */}
        <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl text-center">
            <span className="block text-xs text-slate-500 uppercase font-bold mb-1">Sequências Salvas</span>
            <span className="text-3xl font-bold text-blue-400">{history.length}</span>
          </div>
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl text-center">
            <span className="block text-xs text-slate-500 uppercase font-bold mb-1">Acertos da Previsão</span>
            <span className="text-3xl font-bold text-orange-400">{currentHits}</span>
          </div>
          <div className="col-span-2 md:col-span-1 bg-slate-900 border border-slate-800 p-4 rounded-2xl text-center flex flex-col justify-center">
            {history.length < PREDICTION_THRESHOLD ? (
              <span className="text-xs text-slate-500 italic">
                Faltam {PREDICTION_THRESHOLD - history.length} para ativar I.A.
              </span>
            ) : (
              <div className="flex items-center justify-center gap-2">
                <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                <span className="text-xs text-green-400 font-bold uppercase">Rede Neural Ativa</span>
              </div>
            )}
          </div>
        </div>

        {/* Main Interface */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">

          {/* Controls Section */}
          <div className="space-y-8">
            <section>
              <div className="flex justify-between items-end mb-4 border-b border-blue-900 pb-2">
                <h2 className="text-xl font-bold text-blue-400">DIAS</h2>
                <span className="text-xs text-blue-500">{selectedDays.length} / 7</span>
              </div>
              <div className="grid grid-cols-7 gap-2">
                {Array.from({ length: 31 }, (_, i) => i + 1).map(n => (
                  <NumberButton
                    key={n}
                    number={n}
                    type={ButtonType.DAY}
                    isSelected={selectedDays.includes(n)}
                    isPredicted={prediction?.days.includes(n) || false}
                    onClick={toggleDay}
                  />
                ))}
              </div>
            </section>

            <section>
              <div className="flex justify-between items-end mb-4 border-b border-orange-900 pb-2">
                <h2 className="text-xl font-bold text-orange-400">MESES</h2>
                <span className="text-xs text-orange-500">{selectedMonth ? '1 / 1' : '0 / 1'}</span>
              </div>
              <div className="grid grid-cols-6 gap-2">
                {Array.from({ length: 12 }, (_, i) => i + 1).map(n => (
                  <NumberButton
                    key={n}
                    number={n}
                    type={ButtonType.MONTH}
                    isSelected={selectedMonth === n}
                    isPredicted={prediction?.month === n}
                    onClick={selectMonth}
                  />
                ))}
              </div>
            </section>

            {/* Actions */}
            <div className="flex flex-col gap-3">
              <button
                onClick={saveSequence}
                disabled={selectedDays.length !== DAYS_LIMIT || selectedMonth === null}
                className="w-full py-4 bg-gradient-to-r from-blue-600 to-blue-800 hover:from-blue-500 hover:to-blue-700 disabled:from-slate-800 disabled:to-slate-800 disabled:text-slate-600 rounded-xl font-bold text-lg shadow-xl transition-all active:scale-[0.98] border border-blue-500/20"
              >
                SALVAR SEQUÊNCIA
              </button>
              <button
                onClick={() => setShowClearModal(true)}
                className="w-full py-2 text-slate-500 hover:text-red-400 text-sm font-medium transition-colors flex items-center justify-center gap-2"
              >
                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                LIMPAR HISTÓRICO
              </button>
            </div>
          </div>

          {/* History Section */}
          <div className="flex flex-col h-full max-h-[700px]">
            <h2 className="text-xl font-bold text-slate-300 mb-4 flex items-center gap-2">
              HISTÓRICO
              <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded-full text-slate-500 uppercase tracking-widest font-bold">Recentes</span>
            </h2>
            <div className="flex-1 overflow-y-auto pr-2 space-y-3 custom-scrollbar">
              {history.length === 0 ? (
                <div className="h-40 flex flex-col items-center justify-center border-2 border-dashed border-slate-800 rounded-2xl text-slate-600">
                  <p>Nenhuma sequência salva.</p>
                  <p className="text-xs">Comece a salvar para treinar a I.A.</p>
                </div>
              ) : (
                history.map((seq) => (
                  <div
                    key={seq.id}
                    className={`bg-slate-900 p-4 rounded-2xl border transition-all ${isHighHits(seq.hits || 0)
                        ? 'border-yellow-500 bg-gradient-to-br from-slate-900 to-yellow-950/20 ring-1 ring-yellow-500/50'
                        : 'border-slate-800'
                      }`}
                  >
                    <div className="flex justify-between items-center mb-3">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-tighter">
                        {new Date(seq.timestamp).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })}
                      </span>
                      {seq.hits !== undefined && (
                        <span className={`px-3 py-1 rounded-full text-xs font-black ${isHighHits(seq.hits) ? 'bg-yellow-500 text-black' : 'bg-slate-800 text-slate-400'
                          }`}>
                          {seq.hits} ACERTOS
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap gap-1.5 items-center">
                      {seq.days.map(d => (
                        <div key={d} className="w-7 h-7 flex items-center justify-center bg-blue-900/40 text-blue-300 rounded-lg text-xs font-bold border border-blue-900/50">
                          {d}
                        </div>
                      ))}
                      <div className="w-1.5 h-1.5 rounded-full bg-slate-700 mx-1" />
                      <div className="w-7 h-7 flex items-center justify-center bg-orange-900/40 text-orange-300 rounded-lg text-xs font-bold border border-orange-900/50">
                        {seq.month}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      <ConfirmationModal
        isOpen={showClearModal}
        onConfirm={clearHistory}
        onCancel={() => setShowClearModal(false)}
        title="Limpar Histórico"
        message="Deseja realmente excluir todo o histórico de sequências? Isso reiniciará o aprendizado da rede neural."
      />

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: #0f172a;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #1e293b;
          border-radius: 10px;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb:hover {
          background: #334155;
        }
      `}</style>
    </div>
  );
};

export default App;
