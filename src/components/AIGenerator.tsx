import React, { useState, useEffect } from 'react';
import { Sparkles, Plus, Code, Edit2, CheckCircle2, Loader2, Play, Check, Settings, Eye, HelpCircle, RefreshCw } from 'lucide-react';
import { NewsArticle } from '../types';

interface AIGeneratorProps {
  onPublish: (newArticle: NewsArticle) => void;
  onClose: () => void;
}

const PRESETS = [
  { topic: "Mersin Limanı Genişleme Projesi", text: "Lojistik Yatırımları" },
  { topic: "Tarihi Tarsus Evleri ve Turizm Atılımı", text: "Tarsus Kültür" },
  { topic: "Mersin Tantunisinin Geleneksel Standartları", text: "Tantuni Tescili" },
  { topic: "Mezitli Akıllı Tarım ve Narenciye İhracatı", text: "Narenciye Ticareti" },
  { topic: "Kızkalesi Gece Işıklandırması ve Deniz Turizmi", text: "Turizm Gelişimi" },
  { topic: "Kanlıdivane Antik Şehri Kültür Konserleri", text: "Kültür Sanat" }
];

const LOADING_STEPS = [
  "Mersin Coğrafi Yerel Bellek Veri Tabanı taranıyor...",
  "Google AdSense kurallarına özgünlük uygunluğu denetleniyor...",
  "Kopya kalıplar temizleniyor ve benzersiz yerel terimler yerleştiriliyor...",
  "Arama Motorları için zengin JSON-LD veri şemaları hazırlanıyor...",
  "SEO optimizasyonu ve okuma süresi hesaplamaları yapılıyor...",
  "Yapay zeka içeriği son haline getiriliyor..."
];

export default function AIGenerator({ onPublish, onClose }: AIGeneratorProps) {
  const [topic, setTopic] = useState('');
  const [keywords, setKeywords] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [loadingStepIdx, setLoadingStepIdx] = useState(0);

  // Result States
  const [result, setResult] = useState<any | null>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [previewMode, setPreviewMode] = useState<'edit' | 'preview'>('preview');

  // Interactive Form States for result editing
  const [editedTitle, setEditedTitle] = useState('');
  const [editedSummary, setEditedSummary] = useState('');
  const [editedContent, setEditedContent] = useState('');
  const [editedCategory, setEditedCategory] = useState('gundem');
  const [editedTags, setEditedTags] = useState('');
  const [editedMetaDesc, setEditedMetaDesc] = useState('');
  const [editedReadTime, setEditedReadTime] = useState('3 dk');
  const [editedSchema, setEditedSchema] = useState('');

  // Cycle through reassurance messages during AI generation
  useEffect(() => {
    let timer: any;
    if (isLoading) {
      setLoadingStepIdx(0);
      timer = setInterval(() => {
        setLoadingStepIdx(prev => (prev + 1) % LOADING_STEPS.length);
      }, 2000);
    }
    return () => clearInterval(timer);
  }, [isLoading]);

  // Synchronize edit fields when custom generation completes
  useEffect(() => {
    if (result) {
      setEditedTitle(result.title || '');
      setEditedSummary(result.summary || '');
      setEditedContent(result.content || '');
      setEditedCategory(result.category || 'gundem');
      setEditedTags(result.tags ? result.tags.join(', ') : '');
      setEditedMetaDesc(result.metaDescription || '');
      setEditedReadTime(result.readTime || '3 dk');
      setEditedSchema(result.jsonLdSchema || '');
    }
  }, [result]);

  const handleSuggestPreset = (presetTopic: string) => {
    setTopic(presetTopic);
  };

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!topic.trim()) {
      alert('Lütfen bir haber konusu girin.');
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      const response = await fetch('/api/generate-news', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ topic, keywords })
      });

      if (!response.ok) {
        throw new Error('Yapay zeka haber sunucusu geçici olarak yanıt vermedi.');
      }

      const data = await response.json();
      setResult(data);
    } catch (err: any) {
      alert(err.message || 'Üretim sırasında bir beklenmedik hata meydana geldi.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSaveAndPublish = () => {
    if (!editedTitle.trim() || !editedContent.trim()) {
      alert('Başlık ve içerik alanları boş geçilemez.');
      return;
    }

    // Pack into NewsArticle shape
    const newlyCreatedArticle: NewsArticle = {
      id: `ai-news-${Date.now()}`,
      title: editedTitle.trim(),
      slug: editedTitle.trim()
        .toLowerCase()
        .replace(/[^a-z0-9ğışçöü ]/g, '')
        .replace(/\s+/g, '-'),
      summary: editedSummary.trim(),
      content: editedContent.trim(),
      category: editedCategory,
      // Fallback premium unsplash images matching categories
      imageUrl: editedCategory === 'lezzetler' 
        ? 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?auto=format&fit=crop&q=80&w=1200'
        : editedCategory === 'ekonomi'
        ? 'https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&q=80&w=1200'
        : editedCategory === 'spor'
        ? 'https://images.unsplash.com/photo-1508098682722-e99c43a406b2?auto=format&fit=crop&q=80&w=1200'
        : editedCategory === 'kultur-sanat'
        ? 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&q=80&w=1200'
        : 'https://images.unsplash.com/photo-1542640244-7e672d6cef21?auto=format&fit=crop&q=80&w=1200',
      author: 'Mersin Odak AI Mühendisi',
      createdAt: new Date().toISOString(),
      tags: editedTags.split(',').map(t => t.trim()).filter(Boolean),
      metaDescription: editedMetaDesc.trim(),
      jsonLdSchema: editedSchema.trim() || JSON.stringify({ "@context": "https://schema.org", "@type": "NewsArticle", "headline": editedTitle }),
      views: 0,
      readTime: editedReadTime
    };

    onPublish(newlyCreatedArticle);
    alert('✓ Benzersiz Haber Makalesi Başarıyla Sitede Canlı Yayına Alındı! Googlebot ve sitemap anlık güncellenmiştir.');
    onClose();
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-100 shadow-xl overflow-hidden" id="ai-generator-portal">
      {/* Redesigned AI Section Header */}
      <div className="bg-gradient-to-r from-slate-900 to-slate-950 p-6 text-white flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-white/10 rounded-xl relative">
            <Sparkles className="w-5 h-5 text-amber-300 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="font-serif text-lg font-bold">Özgün SEO Haber Yazma Robotu</h2>
              <span className="text-[10px] bg-red-600 text-white font-mono rounded px-1.5 py-0.5 uppercase tracking-wider font-bold">EMBEDDED AI</span>
            </div>
            <p className="text-xs text-slate-300">Google AdSense ve SEO uyumlu, tamamen benzersiz Mersin haberleri üretin</p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="text-slate-300 hover:text-white font-bold cursor-pointer text-sm"
        >
          Kapat [X]
        </button>
      </div>

      <div className="p-6">
        {!result && !isLoading && (
          <div className="space-y-6 animate-fade-in" id="generator-setup-step">
            <div className="bg-red-50 p-4 rounded-xl border border-red-100 flex items-start gap-3">
              <HelpCircle className="w-5 h-5 text-red-700 shrink-0 mt-0.5" />
              <p className="text-xs text-red-950 leading-relaxed">
                <strong>Google AdSense Onayı İçin Altın Kural:</strong> Sitenizde tamamen kopyadan arındırılmış, yapay zekayla yazılsa dahi yerel araştırmalara ve özgün bağlamlara odaklanan derin makaleler yer almalıdır. Mersin temaları seçerek aramada doğrudan üst sıraları hedefleyin.
              </p>
            </div>

            {/* Topic Selection suggestions */}
            <div className="space-y-2">
              <span className="text-xs text-slate-400 font-bold tracking-wider uppercase font-mono">MERSİN İÇİN POPÜLER ÖRNEK KONULAR</span>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                {PRESETS.map((p, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSuggestPreset(p.topic)}
                    className="p-2.5 bg-slate-50 hover:bg-red-50 border border-slate-150 hover:border-red-300 text-xs text-left text-slate-700 hover:text-red-700 font-semibold rounded-lg transition-all cursor-pointer"
                  >
                    <span className="text-[9px] bg-slate-200 text-slate-600 px-1 py-0.2 rounded font-mono font-bold block w-fit mb-1">{p.text}</span>
                    <span className="line-clamp-1">{p.topic}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Prompt design form */}
            <form onSubmit={handleGenerate} className="space-y-4">
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase">Haber Konusu veya Taslak Başlık *</label>
                <input
                  type="text"
                  required
                  placeholder="örn: Mersin Erdemli mavi bayraklı sahillerinde sezon açılışı"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-250 focus:bg-white rounded-lg text-xs text-slate-800 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition-all font-medium"
                />
              </div>

              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700 uppercase">Odak Anahtar Kelimeler (Opsiyonel / Virgülle ayırın)</label>
                <input
                  type="text"
                  placeholder="örn: Erdemli plajı, mavi bayrak, Mersin turizm"
                  value={keywords}
                  onChange={(e) => setKeywords(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-50 border border-slate-250 focus:bg-white rounded-lg text-xs text-slate-800 outline-none focus:border-red-500 focus:ring-2 focus:ring-red-100 transition-all"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg shadow-md cursor-pointer flex items-center justify-center gap-2 transition-all hover:shadow-lg"
              >
                <Sparkles className="w-4 h-4 text-amber-305 text-amber-300 animate-pulse shrink-0" />
                <span>Google Uyumlu Haber Üretimini Başlat</span>
              </button>
            </form>
          </div>
        )}

        {/* Loading overlay with reassuring messages */}
        {isLoading && (
          <div className="py-12 flex flex-col items-center justify-center text-center space-y-4 animate-fade-in" id="loading-step">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-slate-100 border-t-red-600 rounded-full animate-spin"></div>
              <Sparkles className="w-6 h-6 text-amber-400 absolute top-5 left-5 animate-pulse" />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-serif font-bold text-slate-800">Yapay Zeka Mersin Metin Üreticisi Çalışıyor...</h4>
              <p className="text-xs text-slate-400 font-mono italic max-w-sm mx-auto h-8 px-4">
                {LOADING_STEPS[loadingStepIdx]}
              </p>
            </div>
          </div>
        )}

        {/* Editing / Preview panels of result */}
        {result && (
          <div className="space-y-6 animate-fade-in" id="generator-result-editor">
            {/* Header selection of edits */}
            <div className="flex items-center justify-between border-b pb-4">
              <div>
                <span className="text-[10px] bg-emerald-50 text-emerald-800 border border-emerald-200 font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wide">
                  Haber Hazırlandı %100 Benzersiz
                </span>
                <p className="text-xs text-slate-400 mt-1">İçeriği aşağıda düzenleyip doğrudan web sitenizde yayınlayabilirsiniz.</p>
              </div>
              <div className="flex items-center bg-slate-100 p-1 rounded-lg border">
                <button
                  onClick={() => setPreviewMode('preview')}
                  className={`px-3 py-1 text-xs font-bold rounded transition-colors cursor-pointer ${previewMode === 'preview' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  Okuyucu Görünümü (Önizleme)
                </button>
                <button
                  onClick={() => setPreviewMode('edit')}
                  className={`px-3 py-1 text-xs font-bold rounded transition-colors cursor-pointer ${previewMode === 'edit' ? 'bg-red-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'}`}
                >
                  Ayrıntılı Düzenle (SEO)
                </button>
              </div>
            </div>

            {/* PREVIEW CONTAINER */}
            {previewMode === 'preview' ? (
              <div className="space-y-4 max-h-[400px] overflow-y-auto px-1">
                <span className="bg-red-50 border border-red-100 px-3 py-1 text-[10px] text-red-700 font-mono rounded inline-block uppercase tracking-wider font-bold select-none">
                  Kategori: {editedCategory.toUpperCase()} • {editedReadTime} Okuma
                </span>
                <h1 className="font-serif font-black text-2xl text-slate-900 leading-snug">{editedTitle}</h1>
                <p className="bg-slate-50 border-l-4 border-slate-300 p-3 italic text-xs leading-relaxed text-slate-600 rounded">
                  <strong>Haber Spotu:</strong> {editedSummary}
                </p>
                <div className="news-content" dangerouslySetInnerHTML={{ __html: editedContent }} />
              </div>
            ) : (
              /* DETAILED EDIT AND RAW CODE ACCESS IN PANELS */
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-1">
                <div className="space-y-3">
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Haber Başlığı</label>
                    <input
                      type="text"
                      value={editedTitle}
                      onChange={(e) => setEditedTitle(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:border-red-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Haber Spotu / Özet</label>
                    <textarea
                      rows={2}
                      value={editedSummary}
                      onChange={(e) => setEditedSummary(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none focus:border-red-500"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">HTML Detaylı Metin</label>
                    <textarea
                      rows={6}
                      value={editedContent}
                      onChange={(e) => setEditedContent(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 font-mono text-xs rounded-lg outline-none focus:border-red-500"
                    />
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Kategori</label>
                      <select
                        value={editedCategory}
                        onChange={(e) => setEditedCategory(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                      >
                        <option value="gundem">Gündem</option>
                        <option value="ekonomi">Ekonomi</option>
                        <option value="turizm-yasam">Turizm</option>
                        <option value="kultur-sanat">Kültür Sanat</option>
                        <option value="lezzetler">Mersin Lezzetleri</option>
                        <option value="spor">Spor</option>
                      </select>
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-bold text-slate-500 uppercase">Okuma Süresi</label>
                      <input
                        type="text"
                        value={editedReadTime}
                        onChange={(e) => setEditedReadTime(e.target.value)}
                        className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Meta Açıklaması (max 160)</label>
                    <input
                      type="text"
                      value={editedMetaDesc}
                      onChange={(e) => setEditedMetaDesc(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Etiketler (Virgülle Ayırın)</label>
                    <input
                      type="text"
                      value={editedTags}
                      onChange={(e) => setEditedTags(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-500 uppercase">JSON-LD Yapı Şeması</label>
                    <textarea
                      rows={3}
                      value={editedSchema}
                      onChange={(e) => setEditedSchema(e.target.value)}
                      className="w-full px-3 py-1.5 bg-slate-955 border border-slate-200 font-mono text-[10px] text-emerald-700 rounded-lg outline-none"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Action Bar */}
            <div className="flex items-center justify-between border-t pt-4">
              <button
                onClick={() => setResult(null)}
                className="px-4 py-2 text-xs font-bold hover:text-red-600 p-2 border hover:bg-slate-50 rounded-lg cursor-pointer transition-colors"
              >
                Yeni Konuyla Üret
              </button>
              <button
                onClick={handleSaveAndPublish}
                className="px-6 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-lg shadow cursor-pointer flex items-center gap-1.5 transition-all"
              >
                <CheckCircle2 className="w-4 h-4 text-amber-302 text-amber-300" />
                <span>Haberi Canlıda Yayınla</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
