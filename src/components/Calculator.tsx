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
    <div className="relative w-full h-screen overflow-hidden bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-100/40 via-transparent to-purple-100/40"></div>

      <div className="relative z-10 flex flex-col md:flex-row gap-6 w-full max-w-4xl items-center justify-center">
        {/* Main Calculator Body */}
        <div className="w-full max-w-sm backdrop-blur-xl bg-white/30 rounded-3xl shadow-2xl border border-white/20 p-8 relative overflow-hidden">
          <div className="relative z-10">
            {/* Display Screen */}
            <div className="mb-6 bg-white/20 p-6 rounded-2xl border border-white/10 shadow-inner">
              <div className="text-sm text-gray-500 h-6 text-right font-light">
                {equation}
              </div>
              <div className="text-5xl font-light text-gray-900 text-right break-all">
                {display}
              </div>
            </div>

            {/* Button Grid - Fixed 4 Column Layout */}
            <div className="grid grid-cols-4 gap-3">
              <CalcButton onClick={handleClear} className="bg-gray-200 text-gray-800">AC</CalcButton>
              <CalcButton onClick={handleNegate} className="bg-gray-200 text-gray-800">+/-</CalcButton>
              <CalcButton onClick={handlePercent} className="bg-gray-200 text-gray-800">%</CalcButton>
              <button onClick={() => handleOperator('÷')} className="aspect-square rounded-2xl text-xl bg-blue-600 text-white font-bold shadow-lg hover:scale-105 active:scale-95 transition-all">÷</button>

              <CalcButton onClick={() => handleNumber('7')}>7</CalcButton>
              <CalcButton onClick={() => handleNumber('8')}>8</CalcButton>
              <CalcButton onClick={() => handleNumber('9')}>9</CalcButton>
              <button onClick={() => handleOperator('×')} className="aspect-square rounded-2xl text-xl bg-blue-600 text-white font-bold shadow-lg hover:scale-105 active:scale-95 transition-all">×</button>

              <CalcButton onClick={() => handleNumber('4')}>4</CalcButton>
              <CalcButton onClick={() => handleNumber('5')}>5</CalcButton>
              <CalcButton onClick={() => handleNumber('6')}>6</CalcButton>
              <button onClick={() => handleOperator('-')} className="aspect-square rounded-2xl text-xl bg-blue-600 text-white font-bold shadow-lg hover:scale-105 active:scale-95 transition-all">-</button>

              <CalcButton onClick={() => handleNumber('1')}>1</CalcButton>
              <CalcButton onClick={() => handleNumber('2')}>2</CalcButton>
              <CalcButton onClick={() => handleNumber('3')}>3</CalcButton>
              <button onClick={() => handleOperator('+')} className="aspect-square rounded-2xl text-xl bg-blue-600 text-white font-bold shadow-lg hover:scale-105 active:scale-95 transition-all">+</button>

              <CalcButton onClick={() => setShowHistory(!showHistory)} className="bg-gray-100">H</CalcButton>
              <CalcButton onClick={() => handleNumber('0')}>0</CalcButton>
              <CalcButton onClick={handleDecimal}>.</CalcButton>
              <button onClick={handleEquals} className="aspect-square rounded-2xl text-xl bg-blue-600 text-white font-bold shadow-lg hover:scale-105 active:scale-95 transition-all">=</button>
            </div>
          </div>
        </div>

        {/* History Sidebar - Only shows when H is clicked */}
        {showHistory && (
          <div className="w-full md:w-80 backdrop-blur-xl bg-white/40 rounded-3xl shadow-2xl border border-white/20 p-6 h-[500px] flex flex-col animate-in fade-in slide-in-from-right-4 duration-300">
            <h2 className="text-xl font-light text-gray-900 mb-4">History</h2>
            <div className="flex-1 overflow-y-auto space-y-2">
              {history.length === 0 ? (
                <p className="text-gray-500 text-center mt-8 text-sm">No calculations yet</p>
              ) : (
                history.map((item) => (
                  <div key={item.id} className="p-3 rounded-xl bg-white/50 hover:bg-white/70 cursor-pointer" onClick={() => { setDisplay(item.result); setEquation(''); }}>
                    <div className="text-xs text-gray-500">{item.expression}</div>
                    <div className="text-md font-medium text-gray-800">= {item.result}</div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
  }

  // Ensure this component is at the very bottom of the file
  function CalcButton({ children, onClick, className = '' }: { children: React.ReactNode; onClick: () => void; className?: string; }) {
  return (
    <button
      onClick={onClick}
      className={`aspect-square rounded-2xl text-xl font-light backdrop-blur-sm bg-white/60 hover:bg-white/80 border border-white/30 shadow-md hover:scale-105 active:scale-95 transition-all flex items-center justify-center text-gray-800 ${className}`}
    >
      {children}
    </button>
  );
  }