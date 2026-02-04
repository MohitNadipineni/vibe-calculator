import React, { useState, useEffect } from 'react';
import { History, X } from 'lucide-react';
import { BoltDatabase } from '../lib/supabase';
import { calculateExpression } from '../utils/calculator';

interface HistoryItem {
  id: string;
  expression: string;
  result: string;
  created_at: string;
}

export default function Calculator() {
  const [display, setDisplay] = useState('0');
  const [equation, setEquation] = useState('');
  const [showHistory, setShowHistory] = useState(false);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [isNewNumber, setIsNewNumber] = useState(true);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = async () => {
    const { data } = await BoltDatabase
      .from('calculator_history')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (data) {
      setHistory(data as unknown as HistoryItem[]);
    }
  };

  const saveToHistory = async (expression: string, result: string) => {
    const { data } = await BoltDatabase
      .from('calculator_history')
      .insert([{ expression, result }])
      .select()
      .maybeSingle();

    if (data) {
      setHistory([data as unknown as HistoryItem, ...history]);
    }
  };

  const clearHistory = async () => {
    await BoltDatabase.from('calculator_history').delete().neq('id', '00000000-0000-0000-0000-000000000000');
    setHistory([]);
  };

  const handleNumber = (num: string) => {
    if (isNewNumber) {
      setDisplay(num);
      setIsNewNumber(false);
    } else {
      setDisplay(display === '0' ? num : display + num);
    }
  };

  const handleOperator = (op: string) => {
    setEquation(display + ' ' + op + ' ');
    setIsNewNumber(true);
  };

  const handleEquals = () => {
    try {
      const fullExpression = equation + display;
      const result = calculateExpression(fullExpression);
      const resultStr = String(result);
      setDisplay(resultStr);
      saveToHistory(fullExpression, resultStr);
      setEquation('');
      setIsNewNumber(true);
    } catch {
      setDisplay('Error');
      setIsNewNumber(true);
    }
  };

  const handleClear = () => {
    setDisplay('0');
    setEquation('');
    setIsNewNumber(true);
  };

  const handleDecimal = () => {
    if (!display.includes('.')) {
      setDisplay(display + '.');
      setIsNewNumber(false);
    }
  };

  const handlePercent = () => {
    setDisplay(String(parseFloat(display) / 100));
  };

  const handleNegate = () => {
    setDisplay(String(parseFloat(display) * -1));
  };

  return (
    <div className="relative w-full h-screen overflow-hidden bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-100/40 via-transparent to-purple-100/40"></div>

      <div className="relative z-10 flex items-center justify-center min-h-screen p-4 md:p-8">
        <div className="flex gap-6 w-full max-w-6xl">
          <div className="flex-1 flex items-center justify-center">
            <div className="w-full max-w-sm">
              <div className="backdrop-blur-xl bg-white/30 rounded-3xl shadow-2xl border border-white/20 p-8 relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-white/10 pointer-events-none"></div>
                <div className="absolute -top-20 -right-20 w-40 h-40 bg-blue-400/20 rounded-full blur-3xl"></div>
                <div className="absolute -bottom-20 -left-20 w-40 h-40 bg-purple-400/20 rounded-full blur-3xl"></div>

                <div className="relative z-10">
                  <div className="mb-6">
                    <div className="text-sm text-gray-600 h-6 text-right font-light">
                      {equation}
                    </div>
                    <div className="text-5xl font-light text-gray-900 text-right break-all">
                      {display}
                    </div>
                  </div>

                  <div className="grid grid-cols-4 gap-3">
                    <CalcButton onClick={handleClear} className="bg-gray-400/40 hover:bg-gray-400/60">
                      AC
                    </CalcButton>
                    <CalcButton onClick={handleNegate} className="bg-gray-400/40 hover:bg-gray-400/60">
                      +/-
                    </CalcButton>
                    <CalcButton onClick={handlePercent} className="bg-gray-400/40 hover:bg-gray-400/60">
                      %
                    </CalcButton>
                    <CalcButton onClick={() => handleOperator('÷')} className="bg-blue-500/60 hover:bg-blue-500/80 text-white">
                      ÷
                    </CalcButton>

                    {['7', '8', '9'].map((num) => (
                      <CalcButton key={num} onClick={() => handleNumber(num)}>
                        {num}
                      </CalcButton>
                    ))}
                    <CalcButton onClick={() => handleOperator('×')} className="bg-blue-500/60 hover:bg-blue-500/80 text-white">
                      ×
                    </CalcButton>

                    {['4', '5', '6'].map((num) => (
                      <CalcButton key={num} onClick={() => handleNumber(num)}>
                        {num}
                      </CalcButton>
                    ))}
                    <CalcButton onClick={() => handleOperator('-')} className="bg-blue-500/60 hover:bg-blue-500/80 text-white">
                      -
                    </CalcButton>

                    {['1', '2', '3'].map((num) => (
                      <CalcButton key={num} onClick={() => handleNumber(num)}>
                        {num}
                      </CalcButton>
                    ))}
                    <CalcButton onClick={() => handleOperator('+')} className="bg-blue-500/60 hover:bg-blue-500/80 text-white">
                      +
                    </CalcButton>

                    <CalcButton onClick={() => setShowHistory(!showHistory)} className="col-span-1">
                      <History size={20} />
                    </CalcButton>
                    <CalcButton onClick={() => handleNumber('0')}>
                      0
                    </CalcButton>
                    <CalcButton onClick={handleDecimal}>
                      .
                    </CalcButton>
                    <CalcButton onClick={handleEquals} className="bg-blue-500/60 hover:bg-blue-500/80 text-white">
                      =
                    </CalcButton>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div
            className={`transition-all duration-500 ease-in-out ${
              showHistory ? 'w-80 opacity-100' : 'w-0 opacity-0 pointer-events-none'
            }`}
          >
            <div className="backdrop-blur-xl bg-white/30 rounded-3xl shadow-2xl border border-white/20 p-6 h-[600px] flex flex-col relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-br from-white/40 to-white/10 pointer-events-none"></div>

              <div className="relative z-10 flex justify-between items-center mb-4">
                <h2 className="text-xl font-light text-gray-900">History</h2>
                <button
                  onClick={() => setShowHistory(false)}
                  className="p-2 rounded-full hover:bg-white/30 transition-all"
                >
                  <X size={20} />
                </button>
              </div>

              <div className="relative z-10 flex-1 overflow-y-auto space-y-2 scrollbar-thin">
                {history.length === 0 ? (
                  <p className="text-gray-500 text-center mt-8 text-sm">No calculations yet</p>
                ) : (
                  history.map((item) => (
                    <div
                      key={item.id}
                      className="p-3 rounded-xl bg-white/40 hover:bg-white/60 transition-all cursor-pointer backdrop-blur-sm"
                      onClick={() => {
                        setDisplay(item.result);
                        setEquation('');
                        setIsNewNumber(true);
                      }}
                    >
                      <div className="text-sm text-gray-600">{item.expression}</div>
                      <div className="text-lg font-medium text-gray-900">= {item.result}</div>
                    </div>
                  ))
                )}
              </div>

              {history.length > 0 && (
                <button
                  onClick={clearHistory}
                  className="relative z-10 mt-4 w-full py-2 rounded-xl bg-red-400/40 hover:bg-red-400/60 text-red-900 transition-all font-medium"
                >
                  Clear History
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function CalcButton({
  children,
  onClick,
  className = '',
}: {
  children: React.ReactNode;
  onClick: () => void;
  className?: string;
}) {
  return (
    <button
      onClick={onClick}
      className={`
        aspect-square rounded-2xl text-xl font-light
        backdrop-blur-sm bg-white/50 hover:bg-white/70
        border border-white/30
        shadow-lg hover:shadow-xl
        transition-all duration-200
        active:scale-95 active:shadow-inner
        hover:scale-105
        flex items-center justify-center
        ${className}
      `}
      style={{
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.1), inset 0 1px 2px rgba(255, 255, 255, 0.5)',
      }}
    >
      {children}
    </button>
  );
}
