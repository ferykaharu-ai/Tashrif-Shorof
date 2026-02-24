/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, Loader2, BookOpen, Info, Table as TableIcon, History } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { analyzeArabicWord, AnalysisResult, TasrifRow } from './services/geminiService';

export default function App() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim()) return;

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const data = await analyzeArabicWord(input);
      setResult(data);
    } catch (err: any) {
      setError(err.message || 'Terjadi kesalahan saat memproses permintaan.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center py-12 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto">
      <header className="text-center mb-12">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center justify-center p-3 bg-emerald-100 rounded-2xl mb-4"
        >
          <BookOpen className="w-8 h-8 text-emerald-700" />
        </motion.div>
        <motion.h1
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-4xl font-bold tracking-tight text-stone-900 mb-2"
        >
          Al-Mishbah
        </motion.h1>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.1 }}
          className="text-stone-500 text-lg"
        >
          Mesin Analisis Morfologi Bahasa Arab Presisi
        </motion.p>
      </header>

      <motion.form
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        onSubmit={handleSearch}
        className="w-full max-w-2xl mb-12"
      >
        <div className="relative group">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Masukkan kata bahasa Arab (misal: كَتَبَ)"
            className="w-full px-6 py-4 text-2xl text-right arabic-text bg-white border-2 border-stone-200 rounded-2xl focus:outline-none focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 transition-all shadow-sm group-hover:border-stone-300"
            dir="rtl"
          />
          <button
            type="submit"
            disabled={loading}
            className="absolute left-3 top-1/2 -translate-y-1/2 p-2 bg-emerald-600 text-white rounded-xl hover:bg-emerald-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors shadow-lg shadow-emerald-600/20"
          >
            {loading ? <Loader2 className="w-6 h-6 animate-spin" /> : <Search className="w-6 h-6" />}
          </button>
        </div>
      </motion.form>

      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="w-full max-w-2xl p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 flex items-start gap-3"
          >
            <Info className="w-5 h-5 mt-0.5 shrink-0" />
            <p>{error}</p>
          </motion.div>
        )}

        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="w-full space-y-8"
          >
            {/* Summary Card */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex flex-col justify-center items-center text-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1">Akar Kata (الجذر)</span>
                <span className="text-3xl arabic-text text-emerald-700">{result.root}</span>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex flex-col justify-center items-center text-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1">Wazan (الوزن)</span>
                <span className="text-3xl arabic-text text-emerald-700">{result.wazan}</span>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex flex-col justify-center items-center text-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1">Jenis Fi'il</span>
                <span className="text-lg font-medium text-stone-700">{result.type}</span>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm flex flex-col justify-center items-center text-center">
                <span className="text-xs font-semibold uppercase tracking-wider text-stone-400 mb-1">Klasifikasi</span>
                <span className="text-lg font-medium text-stone-700">{result.classification}</span>
              </div>
            </div>

            {result.explanation && (
              <div className="bg-amber-50 p-6 rounded-2xl border border-amber-200 text-amber-900">
                <div className="flex items-center gap-2 mb-2 font-bold">
                  <Info className="w-5 h-5" />
                  <span>Catatan Ilmiah</span>
                </div>
                <p>{result.explanation}</p>
              </div>
            )}

            {/* Conjugation Tables */}
            <div className="space-y-12">
              <ConjugationSection title="Fi'il Madhi" data={result.madhi} />
              <ConjugationSection title="Fi'il Mudhori'" data={result.mudhori} />
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <ConjugationSection title="Fi'il Amr" data={result.amr} isShort />
                <ConjugationSection title="Fi'il Nahi" data={result.nahi} isShort />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <SimpleListSection title="Masdar" items={result.masdar} />
                <SimpleListSection title="Isim Fa'il" items={result.isimFail} />
                <SimpleListSection title="Isim Maf'ul" items={result.isimMaful} />
                <SimpleListSection title="Isim Zaman" items={result.isimZaman} />
                <SimpleListSection title="Isim Makan" items={result.isimMakan} />
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <footer className="mt-24 py-8 border-t border-stone-200 w-full text-center text-stone-400 text-sm">
        <p>&copy; {new Date().getFullYear()} Al-Mishbah - Analisis Morfologi Arab Presisi</p>
      </footer>
    </div>
  );
}

function ConjugationSection({ title, data, isShort = false }: { title: string, data: TasrifRow[], isShort?: boolean }) {
  if (!data || data.length === 0) return null;
  
  return (
    <div className="w-full">
      <div className="flex items-center gap-2 mb-4">
        <TableIcon className="w-5 h-5 text-emerald-600" />
        <h2 className="text-xl font-bold text-stone-800">{title}</h2>
      </div>
      <div className="overflow-hidden bg-white border border-stone-200 rounded-2xl shadow-sm">
        <table className="w-full text-right border-collapse">
          <thead className="bg-stone-50 border-bottom border-stone-200">
            <tr>
              <th className="px-4 py-3 text-left text-stone-500 font-semibold text-sm">Arti</th>
              <th className="px-4 py-3 text-stone-800 font-bold text-lg arabic-text">Arab</th>
              <th className="px-4 py-3 text-stone-500 font-semibold text-sm">Dhamir</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {data.map((row, idx) => (
              <tr key={idx} className="hover:bg-stone-50 transition-colors">
                <td className="px-4 py-3 text-left text-stone-600 text-sm">{row.arti}</td>
                <td className="px-4 py-3 text-emerald-700 text-2xl arabic-text font-medium">{row.arab}</td>
                <td className="px-4 py-3 text-stone-500 font-medium text-sm">{row.dhamir}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function SimpleListSection({ title, items }: { title: string, items: string[] }) {
  if (!items || items.length === 0) return null;
  
  return (
    <div className="bg-white p-6 rounded-2xl border border-stone-200 shadow-sm">
      <h3 className="text-lg font-bold text-stone-800 mb-4 flex items-center gap-2">
        <div className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
        {title}
      </h3>
      <div className="space-y-2">
        {items.map((item, idx) => (
          <div key={idx} className="text-2xl arabic-text text-emerald-700 text-right p-2 bg-stone-50 rounded-lg">
            {item}
          </div>
        ))}
      </div>
    </div>
  );
}
