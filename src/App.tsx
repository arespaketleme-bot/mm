import React, { useState, useEffect } from 'react';
import { Newspaper, Bell, Sparkles, Code, CheckCircle, Flame, Award, ChevronRight, BookmarkCheck, Layout, Info } from 'lucide-react';
import { INITIAL_NEWS, CATEGORIES } from './data/mockNews';
import { NewsArticle } from './types';
import Header from './components/Header';
import Footer from './components/Footer';
import ArticleCard from './components/ArticleCard';
import ArticleDetail from './components/ArticleDetail';
import AIGenerator from './components/AIGenerator';
import LegalPages from './components/LegalPages';
import SEOAnalyzer from './components/SEOAnalyzer';
import AdSensePlaceholder from './components/AdSensePlaceholder';

export default function App() {
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedArticle, setSelectedArticle] = useState<NewsArticle | null>(null);
  const [allArticles, setAllArticles] = useState<NewsArticle[]>(() => {
    // Load dynamically added news if any exist in storage
    const stored = localStorage.getItem('mersin_news_articles');
    if (stored) {
      return JSON.parse(stored);
    }
    return INITIAL_NEWS;
  });

  const [showAds, setShowAds] = useState<boolean>(true);
  const [adminOpen, setAdminOpen] = useState<boolean>(false);
  const [policyOpen, setPolicyOpen] = useState<boolean>(false);
  const [cookieConsentAccepted, setCookieConsentAccepted] = useState<boolean>(() => {
    return localStorage.getItem('accepted_cookies') === 'true';
  });

  const [subscriberList, setSubscriberList] = useState<string[]>(() => {
    const list = localStorage.getItem('newsletter_emails');
    return list ? JSON.parse(list) : [];
  });

  // Track comments aggregate count for SEO analytical metrics
  const [totalCommentsCount, setTotalCommentsCount] = useState(0);

  // Sync articles, subscriber lists, and stats
  useEffect(() => {
    localStorage.setItem('mersin_news_articles', JSON.stringify(allArticles));
  }, [allArticles]);

  useEffect(() => {
    localStorage.setItem('newsletter_emails', JSON.stringify(subscriberList));
  }, [subscriberList]);

  // Date stimulation in Turkish
  const getTurkishDateString = () => {
    const options: Intl.DateTimeFormatOptions = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    };
    return new Date().toLocaleDateString('tr-TR', options);
  };

  const handlePublishAINews = (newArt: NewsArticle) => {
    setAllArticles(prev => [newArt, ...prev]);
    setSelectedArticle(newArt); // View immediately
    setActiveCategory(newArt.category); // Filter to its category
    // Scroll smoothly to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAcceptCookies = () => {
    localStorage.setItem('accepted_cookies', 'true');
    setCookieConsentAccepted(true);
  };

  // Filter logic
  const filteredArticles = allArticles.filter(art => {
    const matchesCategory = activeCategory === '' || art.category === activeCategory;
    const matchesSearch = searchQuery === '' || 
      art.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.summary.toLowerCase().includes(searchQuery.toLowerCase()) ||
      art.tags.some(t => t.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  // Hot/featured news selection (highest views or latest)
  const featuredArticle = allArticles.find(a => a.id === 'mersin-limani-yatirim') || allArticles[0];
  const sideFeaturedArticles = allArticles.filter(a => a.id !== featuredArticle.id).slice(0, 3);

  return (
    <div className="min-h-screen bg-slate-50/70 text-slate-800 font-sans flex flex-col justify-between" id="mersin-app-root">
      
      {/* Dynamic Header Component */}
      <Header
        activeCategory={activeCategory}
        setActiveCategory={(cat) => {
          setActiveCategory(cat);
          setPolicyOpen(false);
          setSelectedArticle(null);
        }}
        searchQuery={searchQuery}
        setSearchQuery={(q) => {
          setSearchQuery(q);
          setPolicyOpen(false);
          setSelectedArticle(null);
        }}
        showAds={showAds}
        setShowAds={setShowAds}
        onOpenAdmin={() => setAdminOpen(!adminOpen)}
        onOpenPolicy={() => {
          setPolicyOpen(true);
          setSelectedArticle(null);
        }}
        currentDateStr={getTurkishDateString()}
      />

      {/* Breaking News Ticker Row */}
      <div className="bg-slate-100 border-b border-slate-200/50 py-2">
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-3">
          <span className="flex items-center gap-1 bg-red-600 text-white rounded px-2 py-0.5 text-[10px] uppercase font-bold tracking-wider animate-pulse font-mono select-none shrink-0">
            <Flame className="w-3.5 h-3.5" /> SON DAKİKA
          </span>
          <div className="overflow-hidden relative w-full h-5 text-xs text-slate-700 font-semibold font-mono flex items-center">
            <div className="absolute whitespace-nowrap animate-[marquee_25s_linear_infinite] hover:pause">
              Mersin Limanı rıhtım genişleme fazı bitti • Tarihi Tarsus evlerinde yeni zeytinyağı işlikleri keşfedildi • Mezitli akıllı tarım uygulamaları narenciyede ihracat rekoru kırdırdı • Yeni Mersin İdman Yurdu spor kulübünden 1. lig hazırlık transferleri • Mersin Metrosu Yenişehir istasyonu tünelleri birleştirildi...
            </div>
          </div>
        </div>
      </div>

      {/* main content layout */}
      <main className="max-w-7xl mx-auto px-4 py-6 md:py-8 flex-1 w-full space-y-8">
        
        {/* Admin Sidebar / AI Panel Triggered at the top as an overlay */}
        {adminOpen && (
          <div className="bg-gradient-to-br from-slate-50 to-slate-100/40 p-1 rounded-2xl border border-slate-200 shadow-lg relative">
            <AIGenerator 
              onPublish={handlePublishAINews}
              onClose={() => setAdminOpen(false)}
            />
          </div>
        )}

        {/* Dynamic Inner views routing dispatcher */}
        {policyOpen ? (
          <div className="space-y-6">
            <button
              onClick={() => setPolicyOpen(false)}
              className="cursor-pointer text-xs font-bold text-slate-750 hover:text-red-600 flex items-center gap-1"
            >
              ← Ana Sayfaya Dön
            </button>
            <LegalPages />
          </div>
        ) : selectedArticle ? (
          <ArticleDetail
            article={selectedArticle}
            onBack={() => setSelectedArticle(null)}
            showAds={showAds}
          />
        ) : (
          <div className="space-y-8 animate-fade-in">
            
            {/* 1. HERO FEATURED NEWS ROW (Only on main highlights page) */}
            {activeCategory === '' && searchQuery === '' && (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6" id="hero-headlines-grid">
                
                {/* Primary Hero Feature Card */}
                <div 
                  className="lg:col-span-2 bg-white rounded-3xl overflow-hidden border border-slate-100 shadow-sm hover:shadow-md transition-shadow cursor-pointer flex flex-col justify-between group"
                  onClick={() => setSelectedArticle(featuredArticle)}
                >
                  <div className="aspect-video w-full overflow-hidden bg-slate-100 relative">
                    <img
                      src={featuredArticle.imageUrl}
                      alt={featuredArticle.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-102"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent"></div>
                    <div className="absolute bottom-6 left-6 right-6 text-white space-y-2">
                      <span className="bg-red-600 text-white font-bold text-[9px] uppercase px-2 py-0.5 tracking-wider rounded w-fit inline-block">
                        FIRSAT HABERİ
                      </span>
                      <h2 className="font-serif font-black text-xl sm:text-2xl lg:text-3xl text-white leading-tight tracking-tight hover:underline">
                        {featuredArticle.title}
                      </h2>
                      <p className="text-slate-200 text-xs sm:text-sm line-clamp-2 leading-relaxed">
                        {featuredArticle.summary}
                      </p>
                    </div>
                  </div>
                  <div className="p-5 flex items-center justify-between bg-slate-50/50 text-slate-500 text-xs font-mono">
                    <span>Yazar: {featuredArticle.author}</span>
                    <span className="flex items-center gap-1">Okuma: {featuredArticle.readTime}</span>
                  </div>
                </div>

                {/* Side highlight stack (Mersin Right Pane) */}
                <div className="space-y-4 flex flex-col justify-between">
                  <div className="bg-slate-900 text-white p-5 rounded-3xl">
                    <span className="text-[10px] bg-red-500/10 text-red-400 font-mono tracking-wider font-bold uppercase px-2 py-0.5 rounded border border-red-500/20 inline-block mb-3 animate-pulse">
                      Editörün Seçimleri
                    </span>
                    <div className="space-y-4 split-line-holder">
                      {sideFeaturedArticles.map((art) => (
                        <div 
                          key={art.id} 
                          className="group border-b border-slate-800 pb-3 last:border-0 last:pb-0 cursor-pointer space-y-1"
                          onClick={() => setSelectedArticle(art)}
                        >
                          <span className="text-[10px] text-amber-400 font-mono font-bold tracking-wide">#{art.category.toUpperCase()}</span>
                          <h4 className="font-serif font-bold text-sm text-slate-100 group-hover:text-red-400 transition-colors leading-snug line-clamp-2">
                            {art.title}
                          </h4>
                          <p className="text-[11px] text-slate-400 font-mono flex items-center gap-1.5 pt-1">
                            <span>Okuma: {art.readTime}</span>
                            <span>•</span>
                            <span>{art.views} Okunma</span>
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Micro simulated weather / ads slot helper */}
                  {showAds && (
                    <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl p-4 border border-amber-100">
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="bg-amber-600 text-white text-[9px] font-mono rounded px-1.5 py-0.2">GOOGLE ADSENSE</span>
                        <span className="text-[10px] text-slate-400">Mobil Duyarlı Reklam Örneği</span>
                      </div>
                      <h4 className="font-bold text-xs text-slate-900 leading-tight">Mersin Meşhur Cezerye Paketlerinde %20 İndirim Fırsatı!</h4>
                      <p className="text-[11px] text-slate-500 mt-1">Coğrafi işaret tescilli gerçek havuç cezeryesi kapınıza geliyor.</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Adsense Center banner standard */}
            <AdSensePlaceholder slotId="1" type="banner" visible={showAds} />

            {/* 2. CATEGORY ARCHIVE FEED FILTER */}
            <div className="space-y-6" id="news-grid-section">
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-3 border-b border-slate-200 pb-3">
                <div className="space-y-1">
                  <h2 className="font-serif font-black text-2xl text-slate-900">
                    {activeCategory !== '' 
                      ? `${CATEGORIES.find(c => c.id === activeCategory)?.name} Haberleri`
                      : searchQuery !== ''
                      ? `"${searchQuery}" İçin Arama Sonuçları`
                      : 'Mersin Yerel Gelişmeler'
                    }
                  </h2>
                  <p className="text-xs text-slate-500">
                    {filteredArticles.length} makale listelendi • En hızlı ve yalın yerel haber akışı
                  </p>
                </div>

                {/* Local indices info */}
                <div className="flex items-center gap-2 font-mono text-[11px] text-slate-500 bg-slate-100 px-3 py-1.5 rounded-lg border">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></span>
                  <span>Google botları son indeksleme: <strong className="text-slate-800 font-bold">Şimdi aktif</strong></span>
                </div>
              </div>

              {/* Feed Grid cards */}
              {filteredArticles.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-dashed border-slate-200" id="empty-search-state">
                  <Newspaper className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h4 className="font-serif font-bold text-slate-800">Aradığınız Haber Bulunamadı</h4>
                  <p className="text-sm text-slate-500 mt-1 max-w-sm mx-auto">
                    Mersin ili için girdiğiniz kelimeyle eşleşen bir özgün içeriğe ulaşamadık. Lütfen farklı anahtar kelimelerle arama yapın.
                  </p>
                  <button
                    onClick={() => { setSearchQuery(''); setActiveCategory(''); }}
                    className="mt-4 px-4 py-2 bg-slate-900 hover:bg-slate-850 text-white rounded-xl text-xs font-semibold cursor-pointer"
                  >
                    Tüm Haberleri Göster
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filteredArticles.map((art) => (
                    <ArticleCard
                      key={art.id}
                      article={art}
                      onSelect={() => {
                        setSelectedArticle(art);
                        window.scrollTo({ top: 0, behavior: 'smooth' });
                      }}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* Adsense bottom infeed slot */}
            <AdSensePlaceholder slotId="2" type="in-feed" visible={showAds} />

            {/* 3. TECHNICAL SEO & SITEMAP LABORATORY */}
            <SEOAnalyzer 
              currentArticle={selectedArticle || undefined}
              allArticles={allArticles}
            />

          </div>
        )}
      </main>

      {/* Dynamic persistent Cookie Consent banner for AdSense requirement */}
      {!cookieConsentAccepted && (
        <div className="fixed bottom-0 left-0 right-0 bg-slate-950/95 backdrop-blur-md text-white border-t border-slate-800 p-4 sm:p-5 z-55 animate-fade-in" id="cookie-compliance-block">
          <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-start gap-3">
              <div className="p-2.5 bg-red-55 px-2.5 py-2.5 bg-red-500/10 text-red-400 border border-red-500/20 rounded-xl shrink-0">
                <Info className="w-5 h-5" />
              </div>
              <p className="text-xs text-slate-300 leading-normal max-w-3xl">
                <strong>Çerezlerle Güvenli Deneyim:</strong> Mersin Odak Yerel Haber Portalı, Google AdSense kişiselleştirilmiş reklam hedeflemeleri, ziyaretçi tarama analitikleri ve tartışma alanı rumuz hatırlatıcılarının düzgün çalışması için tarayıcı çerezleri kullanmaktadır. Sitemizi kullanmaya devam ederek bu çerez şartını kabul etmiş sayılırsınız.
              </p>
            </div>
            <div className="flex gap-2 shrink-0">
              <button
                onClick={() => setPolicyOpen(true)}
                className="px-4 py-2 border border-slate-700 text-slate-300 hover:text-white rounded-xl text-xs font-semibold cursor-pointer"
              >
                Bilgileri İncele
              </button>
              <button
                onClick={handleAcceptCookies}
                className="px-5 py-2 bg-red-650 bg-red-600 hover:bg-red-700 text-white rounded-xl text-xs font-bold shadow-md cursor-pointer transition-colors"
              >
                Kabul Et ve Anladım
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer component */}
      <Footer
        onOpenPolicy={() => {
          setPolicyOpen(true);
          setSelectedArticle(null);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        subscriberList={subscriberList}
        setSubscriberList={setSubscriberList}
      />
    </div>
  );
}
