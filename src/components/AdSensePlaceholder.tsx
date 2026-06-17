import React, { useState } from 'react';
import { ShieldCheck, Info, Sparkles, Layout, CheckCircle2 } from 'lucide-react';

interface AdSensePlaceholderProps {
  slotId: string;
  type: 'banner' | 'sidebar' | 'in-feed';
  visible: boolean;
}

export default function AdSensePlaceholder({ slotId, type, visible }: AdSensePlaceholderProps) {
  const [format, setFormat] = useState<'text' | 'image' | 'matched'>('image');

  if (!visible) return null;

  const styleClasses = {
    banner: 'w-full min-h-[110px] md:min-h-[140px] bg-slate-50 border-2 border-dashed border-sky-200 rounded-lg p-4 my-6 text-center transition-all',
    sidebar: 'w-full min-h-[300px] bg-slate-50 border-2 border-dashed border-sky-200 rounded-lg p-5 my-4 transition-all',
    'in-feed': 'w-full min-h-[160px] bg-gradient-to-r from-sky-50 to-indigo-50 border-2 border-dashed border-sky-200 rounded-xl p-5 my-6 transition-all'
  };

  return (
    <div className={styleClasses[type]} id={`adsense-slot-${slotId}`}>
      <div className="flex items-center justify-between mb-2 pb-2 border-b border-sky-100/60 font-mono text-xs text-sky-700">
        <div className="flex items-center gap-1">
          <Layout className="w-3.5 h-3.5" />
          <span>Google AdSense Slotu #{slotId}</span>
        </div>
        <div className="flex gap-2">
          <button
            onClick={() => setFormat('image')}
            className={`px-1.5 py-0.5 rounded cursor-pointer ${format === 'image' ? 'bg-sky-200 text-sky-800' : 'bg-transparent text-sky-600'}`}
          >
            Görsel Reklam
          </button>
          <button
            onClick={() => setFormat('text')}
            className={`px-1.5 py-0.5 rounded cursor-pointer ${format === 'text' ? 'bg-sky-200 text-sky-800' : 'bg-transparent text-sky-600'}`}
          >
            Metin Reklamı
          </button>
        </div>
      </div>

      {format === 'image' ? (
        <div className="flex flex-col md:flex-row items-center justify-between gap-3 text-left">
          <div className="flex items-start gap-2.5">
            <div className="p-2 bg-sky-100 text-sky-700 rounded-lg mt-0.5 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs bg-sky-100 text-sky-700 px-2 py-0.5 rounded font-semibold tracking-wide uppercase">
                Sponsorlu Reklam Alayı
              </span>
              <h4 className="font-sans font-bold text-sm text-slate-800 mt-1">
                Tarsus Doğa Parkı Otel Rezervasyonlarında %35 İndirim!
              </h4>
              <p className="text-xs text-slate-500 mt-0.5">
                Mersin'in tescilli doğa harikasında huzurlu bir hafta sonu tatili kaçırılmayacak fiyatlarla.
              </p>
            </div>
          </div>
          <div className="shrink-0 flex flex-col items-center">
            <span className="text-[10px] text-sky-500 font-mono bg-white px-2 py-1 rounded border border-sky-100">
              {type === 'banner' ? '728 x 90 Ldr' : type === 'sidebar' ? '300 x 250 Rec' : 'Duyarlı Esnek'}
            </span>
          </div>
        </div>
      ) : (
        <div className="text-left space-y-2">
          <div className="p-1.5 bg-sky-100 text-sky-700 rounded inline-flex items-center gap-1 text-[10px] font-semibold tracking-wider uppercase">
            <CheckCircle2 className="w-3 h-3" /> AdSense Onay Uyumlu Bağlantılar
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
            <a href="#tantuni" className="p-2 bg-white rounded border border-slate-100 hover:border-sky-300 text-xs font-semibold text-sky-800 flex items-center justify-between transition-colors">
              <span>Mersin Otelleri & Pansiyonlar</span>
              <span className="text-[10px] text-slate-400">↗</span>
            </a>
            <a href="#tantuni" className="p-2 bg-white rounded border border-slate-100 hover:border-sky-300 text-xs font-semibold text-sky-800 flex items-center justify-between transition-colors">
              <span>Geleneksel Tantuni Rezervasyonu</span>
              <span className="text-[10px] text-slate-400">↗</span>
            </a>
            <a href="#tantuni" className="p-2 bg-white rounded border border-slate-100 hover:border-sky-300 text-xs font-semibold text-sky-800 flex items-center justify-between transition-colors">
              <span>Mersin Kiralık Evler</span>
              <span className="text-[10px] text-slate-400">↗</span>
            </a>
          </div>
        </div>
      )}

      <div className="mt-3 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[11px] text-slate-400">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
          <span>SEO & Politikalara Tam Uyumlu Reklam Yerleşimi</span>
        </div>
        <div className="hidden sm:flex items-center gap-1" title="AdSense botlarının tarama alanıdır.">
          <Info className="w-3 h-3" />
          <span>Bot Tarmasına Açık Alan</span>
        </div>
      </div>
    </div>
  );
}
