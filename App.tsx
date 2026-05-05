import React, { useState, useEffect, useRef } from 'react';
import { GoogleGenAI } from "@google/genai";

// --- Types & Interfaces ---

interface Category {
  id: string;
  title: string;
  description: string;
  image: string;
  icon: string;
  content: string;
}

interface BlogPost {
  id: string;
  title: string;
  date: string;
  category: string;
  excerpt: string;
  imageUrl: string;
  content: string;
  slug: string;
}

interface Resource {
  id: string;
  title: string;
  description: string;
  image: string;
  type: 'EBOOK' | 'PLANTILLA' | 'GUÍA' | 'CURSO';
  isPremium: boolean;
  price?: string;
  leadMagnet: string;
}

interface AIResponse {
  advice: string;
  microHabit: string;
  recommendedSection: string;
  focusPhrase: string;
}

// --- Icons ---

const InstagramIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect>
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path>
    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line>
  </svg>
);

const ThreadsIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M12 12c0-3 2.5-5.5 5.5-5.5s5.5 2.5 5.5 5.5v2c0 1.5-1 2.5-2.5 2.5s-2.5-1-2.5-2.5v-2c0-1.5-.5-3-2-3s-2 1.5-2 3v2c0 1.5-1 2.5-2.5 2.5S9 15.5 9 14v-2c0-4 3.5-7.5 8-7.5s8 3.5 8 7.5v2c0 3.5-3 6.5-7.5 6.5s-7.5-3-7.5-6.5V9c0-3.5 3-6.5 7.5-6.5"></path>
  </svg>
);

const MailIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="2" y="4" width="20" height="16" rx="2"></rect>
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"></path>
  </svg>
);

const ShareIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"></path>
    <polyline points="16 6 12 2 8 6"></polyline>
    <line x1="12" y1="2" x2="12" y2="15"></line>
  </svg>
);

const XIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M4 4l11.733 16h4.267l-11.733-16zM4 20l6.768-6.768M13.232 10.768L20 4"></path>
  </svg>
);

const FacebookIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"></path>
  </svg>
);

const WhatsAppIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 1 1-7.6-14.7 8.38 8.38 0 0 1 3.8.9L21 3.5Z"></path>
    <path d="M11 14h.01"></path>
  </svg>
);

const CopyIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
    <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
    <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
  </svg>
);

const CheckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    <polyline points="20 6 9 17 4 12"></polyline>
  </svg>
);

// --- Data Constants ---

const SITE_DATA = {
  navigation: [
    { name: 'INICIO', href: '#inicio' },
    { name: 'MENTOR IA', href: '#mentor' },
    { name: 'EXPLORAR', href: '#categorias' },
    { name: 'TIENDA', href: '#recursos' },
    { name: 'LECTURAS', href: '#blog' },
    { name: 'CONTACTO', href: '#contacto' },
  ],
  categories: [
    { 
      id: 'bienestar',
      title: "Cuerpo y Energía", 
      description: "Estrategias para gestionar tu vitalidad y reconectar con tus necesidades biológicas.",
      image: "https://images.unsplash.com/photo-1544367567-0f2fcb009e0b?auto=format&fit=crop&w=1000&q=80",
      icon: '🌿',
      content: `<p>Encuentra el equilibrio a través del autocuidado consciente y la gestión inteligente de tu vitalidad diaria. No se trata de hacer más, sino de estar mejor.</p>`
    },
    { 
      id: 'mentalidad',
      title: "Mentalidad de Calma", 
      description: "Micro-hábitos y reflexiones para silenciar el ruido y vivir con mayor enfoque.",
      image: "https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=800&q=80",
      icon: '📈',
      content: `<p>Aprende a transformar tu mentalidad mediante pequeñas acciones que generan grandes resultados a largo plazo. La paz mental es una habilidad que se entrena.</p>`
    },
    { 
      id: 'recetas',
      title: "Nutrición Real", 
      description: "Recetas nutritivas diseñadas para alimentar tu cuerpo sin sacrificar tu tiempo.",
      image: "https://images.unsplash.com/photo-1490818387583-1baba5e638af?auto=format&fit=crop&w=1000&q=80",
      icon: '🍳',
      content: `<p>Cocina con sentido: platos diseñados para nutrirte sin quitarte tiempo de lo que realmente importa. La comida real es la base de una mente clara.</p>`
    },
    { 
      id: 'recomendaciones',
      title: "Objetos con Valor", 
      description: "Herramientas que realmente aportan valor y simplicidad a tu vida cotidiana.",
      image: "https://images.unsplash.com/photo-1495446815901-a7297e633e8d?auto=format&fit=crop&w=1000&q=80",
      icon: '📚',
      content: `<p>Seleccionamos lo mejor en papelería, tecnología y objetos cotidianos que aportan valor real.</p>`
    }
  ],
  resources: [
    {
      id: 'res-1',
      title: 'Pack: Planificador Anual Consciente 2026',
      description: 'Sistema completo de organización basado en niveles de energía y metas trimestrales.',
      type: 'PLANTILLA',
      isPremium: true,
      price: '14.90€',
      image: 'https://images.unsplash.com/photo-1484480974693-6ca0a78fb36b?auto=format&fit=crop&w=800&q=80',
      leadMagnet: 'Planificador Premium 2026'
    },
    {
      id: 'res-2',
      title: 'Ebook: 10 Micro-hábitos Sostenibles',
      description: 'Pequeños cambios para grandes transformaciones sin sensación de agobio.',
      type: 'EBOOK',
      isPremium: false,
      image: 'https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?auto=format&fit=crop&w=800&q=80',
      leadMagnet: 'Ebook Micro-hábitos Gratuitos'
    }
  ],
  posts: [
    {
      id: 'post-new-1',
      slug: 'guia-batch-cooking-principiantes',
      title: "Batch Cooking: Recupera tus tardes y come sano cada día 🥗",
      date: "05 de Julio, 2026",
      category: "NUTRICIÓN",
      excerpt: "¿Quieres comer saludable pero el tiempo es tu enemigo? Descubre cómo 2 horas el domingo pueden salvar tu semana completa.",
      imageUrl: "https://images.unsplash.com/photo-1490818387583-1baba5e638af?auto=format&fit=crop&w=800&q=80",
      content: `<h2>¿Qué es el Batch Cooking?</h2><p>El Batch Cooking no es solo cocinar mucho. Es un sistema de libertad que te permite decidir qué comer desde la calma.</p>`
    }
  ]
};

// --- Utility Components ---

const Reveal: React.FC<{ children: React.ReactNode; className?: string; delay?: number }> = ({ 
  children, 
  className = "", 
  delay = 0 
}) => {
  const [isVisible, setVisible] = useState(false);
  const domRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          setVisible(true);
          if (domRef.current) observer.unobserve(domRef.current);
        }
      });
    }, { threshold: 0.1 });

    const { current } = domRef;
    if (current) observer.observe(current);
    return () => { if (current) observer.unobserve(current); };
  }, []);

  return (
    <div 
      ref={domRef} 
      className={`reveal-element ${isVisible ? 'is-visible' : ''} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

const useUpdateMetadata = (title?: string, description?: string) => {
  useEffect(() => {
    const originalTitle = document.title;
    const metaDesc = document.querySelector('meta[name="description"]');
    const originalDesc = metaDesc?.getAttribute('content') || '';

    if (title) document.title = `${title} | DescubreYMejora`;
    if (description && metaDesc) metaDesc.setAttribute('content', description);

    if (title) window.scrollTo({ top: 0, behavior: 'instant' });

    return () => {
      document.title = originalTitle;
      if (metaDesc) metaDesc.setAttribute('content', originalDesc);
    };
  }, [title, description]);
};

const ScrollToTop: React.FC = () => {
  const [isVisible, setIsVisible] = useState(false);
  useEffect(() => {
    const toggleVisibility = () => {
      if (window.scrollY > 500) setIsVisible(true);
      else setIsVisible(false);
    };
    window.addEventListener('scroll', toggleVisibility);
    return () => window.removeEventListener('scroll', toggleVisibility);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <button
      onClick={scrollToTop}
      className={`fixed bottom-8 right-8 z-[60] w-14 h-14 bg-primary text-white rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 hover:scale-110 hover:-translate-y-1 active:scale-95 focus:outline-none focus-visible:ring-4 focus-visible:ring-primary/40 focus-visible:ring-offset-2 ${isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-10 pointer-events-none'}`}
      aria-label="Volver arriba"
    >
      <span className="text-2xl" aria-hidden="true">↑</span>
    </button>
  );
};

// --- Mentor IA Components ---

const MentorIAModal: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => {
  const [userInput, setUserInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AIResponse | null>(null);

  const getAIAdvice = async () => {
    if (!userInput.trim()) return;
    setLoading(true);
    try {
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: 'gemini-3-flash-preview',
        contents: `Analiza el estado de este usuario de DescubreYMejora: "${userInput}". 
        Devuelve una respuesta en formato JSON con exactamente estas claves: 
        advice (un consejo empático de 2 frases), 
        microHabit (una acción de menos de 2 minutos para hoy), 
        recommendedSection (una de estas: Cuerpo y Energía, Mentalidad de Calma, Nutrición Real), 
        focusPhrase (una frase corta motivadora).
        No incluyas markdown, solo el JSON puro.`,
        config: { responseMimeType: "application/json" }
      });
      
      const data = JSON.parse(response.text || '{}');
      setResult(data);
    } catch (error) {
      console.error("Error consultando al Mentor IA:", error);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-primary/20 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-2xl rounded-[3rem] shadow-2xl p-10 border border-primary/10 animate-in zoom-in duration-300 relative max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-8 right-8 text-primary/40 hover:text-primary transition-colors focus:outline-none" aria-label="Cerrar Mentor">✕</button>
        
        <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-3xl" aria-hidden="true">🧠</span>
        </div>

        {!result ? (
          <div className="space-y-6">
            <h3 className="text-2xl font-serif font-bold text-primary text-center">Mentor de Intención</h3>
            <p className="text-gray-500 text-center font-light italic">Cuéntame cómo te sientes hoy o qué te preocupa. Te ayudaré a encontrar tu primer paso hacia la calma.</p>
            <textarea 
              value={userInput}
              onChange={(e) => setUserInput(e.target.value)}
              placeholder="Ej: Me siento abrumado por el trabajo y no tengo tiempo para cocinar..."
              className="w-full h-32 px-6 py-4 rounded-3xl bg-gray-50 border border-transparent focus:border-primary/20 outline-none text-sm focus:ring-2 focus:ring-primary/10 transition-all resize-none"
            />
            <button 
              onClick={getAIAdvice}
              disabled={loading || !userInput.trim()}
              className="w-full bg-primary text-white py-5 rounded-2xl font-bold shadow-lg hover:bg-[#1e3d1a] hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 active:scale-95 disabled:opacity-50 uppercase tracking-widest text-xs"
            >
              {loading ? 'Sintonizando con tu calma...' : 'Consultar al Mentor'}
            </button>
          </div>
        ) : (
          <div className="animate-in fade-in slide-in-from-bottom-4 duration-500 space-y-8">
            <div className="text-center">
              <h3 className="text-2xl font-serif font-bold text-primary mb-2">Tu Hoja de Ruta de Hoy</h3>
              <p className="text-xs font-bold uppercase tracking-widest text-secondary mb-6 italic">"{result.focusPhrase}"</p>
            </div>
            
            <div className="grid gap-6">
              <div className="bg-primary/5 p-6 rounded-3xl border border-primary/10">
                <p className="text-xs font-bold uppercase tracking-widest text-primary/60 mb-2">Consejo del Mentor</p>
                <p className="text-gray-700 font-light leading-relaxed">{result.advice}</p>
              </div>
              
              <div className="grid sm:grid-cols-2 gap-6">
                <div className="bg-secondary/5 p-6 rounded-3xl border border-secondary/10">
                  <p className="text-xs font-bold uppercase tracking-widest text-secondary/80 mb-2">Micro-hábito sugerido</p>
                  <p className="text-primary font-bold">{result.microHabit}</p>
                </div>
                <div className="bg-accent/5 p-6 rounded-3xl border border-accent/10">
                  <p className="text-xs font-bold uppercase tracking-widest text-accent mb-2">Explora esta sección</p>
                  <p className="text-gray-800 font-bold">{result.recommendedSection}</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-4 pt-4">
              <button 
                onClick={() => {setResult(null); setUserInput('');}}
                className="flex-1 bg-gray-100 text-gray-600 py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-gray-200 hover:-translate-y-0.5 transition-all duration-300 active:scale-95"
              >
                Nueva consulta
              </button>
              <button 
                onClick={onClose}
                className="flex-1 bg-primary text-white py-4 rounded-2xl font-bold text-xs uppercase tracking-widest shadow-lg hover:bg-[#1e3d1a] hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 active:scale-95"
              >
                Entendido, ¡voy a ello!
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

// --- Other Modal Components ---

const CheckoutModal: React.FC<{ isOpen: boolean; onClose: () => void; resource?: Resource }> = ({ isOpen, onClose, resource }) => {
  const [email, setEmail] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [isDone, setIsDone] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setIsDone(true);
      setTimeout(() => {
        setIsDone(false);
        onClose();
        setEmail('');
      }, 4000);
    }, 2000);
  };

  if (!isOpen || !resource) return null;

  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[100] flex items-center justify-center p-6 bg-primary/20 backdrop-blur-md animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-md rounded-[3rem] shadow-2xl p-10 border border-primary/10 text-center animate-in zoom-in duration-300 relative">
        <button onClick={onClose} className="absolute top-8 right-8 text-primary/40 hover:text-primary transition-colors focus:outline-none" aria-label="Cerrar ventana">✕</button>
        <div className="w-16 h-16 bg-primary/5 rounded-full flex items-center justify-center mx-auto mb-6">
          <span className="text-3xl" aria-hidden="true">{resource.isPremium ? '💳' : '📩'}</span>
        </div>
        {isDone ? (
          <div className="animate-in fade-in zoom-in duration-500">
            <h3 className="text-2xl font-serif font-bold text-primary mb-4">¡Todo listo!</h3>
            <p className="text-gray-500 mb-8 font-light">{resource.isPremium ? 'Confirmado. Revisa tu email para descargar.' : `Te hemos enviado ${resource.title}.`}</p>
            <div className="w-12 h-12 bg-green-500 text-white rounded-full flex items-center justify-center mx-auto animate-pop-success"><CheckIcon /></div>
          </div>
        ) : (
          <>
            <h3 className="text-2xl font-serif font-bold text-primary mb-2">{resource.isPremium ? 'Acceso Premium' : 'Recurso Gratuito'}</h3>
            <div className="mb-6 p-4 bg-gray-50 rounded-2xl border border-gray-100">
                <p className="text-sm font-bold text-primary">{resource.title}</p>
                {resource.isPremium && <p className="text-2xl font-bold text-primary mt-2">{resource.price}</p>}
            </div>
            <form onSubmit={handleSubmit} className="space-y-4">
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Tu mejor email" className="w-full px-6 py-4 rounded-2xl bg-gray-50 border border-transparent focus:border-primary/20 outline-none text-sm focus:ring-2 focus:ring-primary/10 transition-all" />
              <button type="submit" disabled={isProcessing} className="w-full bg-primary text-white py-4 rounded-2xl font-bold shadow-lg hover:bg-[#1e3d1a] hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 active:scale-95 focus:outline-none uppercase tracking-widest text-xs">{isProcessing ? 'Procesando...' : resource.isPremium ? 'Confirmar y Pagar' : 'Obtener Acceso'}</button>
            </form>
          </>
        )}
      </div>
    </div>
  );
};

const ShareModal: React.FC<{ isOpen: boolean; onClose: () => void; post: BlogPost }> = ({ isOpen, onClose, post }) => {
  const [copied, setCopied] = useState(false);
  if (!isOpen) return null;
  const fullUrl = `${window.location.origin}/#blog/${post.slug}`;
  const handleCopyLink = () => { navigator.clipboard.writeText(fullUrl); setCopied(true); setTimeout(() => setCopied(false), 2000); };
  return (
    <div role="dialog" aria-modal="true" className="fixed inset-0 z-[110] flex items-center justify-center p-6 bg-primary/10 backdrop-blur-sm animate-in fade-in duration-300">
      <div className="bg-white w-full max-w-sm rounded-[2.5rem] shadow-2xl p-8 border border-primary/5 animate-in zoom-in duration-300">
        <div className="flex justify-between items-center mb-6"><h3 className="text-xl font-serif font-bold text-primary">Compartir lectura</h3><button onClick={onClose} className="p-2 hover:bg-gray-100 rounded-full transition-colors focus:outline-none">✕</button></div>
        <div className="grid grid-cols-3 gap-4 mb-8">
          {[{ n: 'X', i: <XIcon /> }, { n: 'FB', i: <FacebookIcon /> }, { n: 'WA', i: <WhatsAppIcon /> }].map(l => (
            <div key={l.n} className="flex flex-col items-center gap-2 group cursor-pointer active:scale-95 transition-transform">
              <div className="w-14 h-14 rounded-2xl bg-primary/5 flex items-center justify-center text-primary group-hover:bg-primary group-hover:text-white group-hover:-translate-y-1 transition-all shadow-sm">{l.i}</div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-gray-400 group-hover:text-primary">{l.n}</span>
            </div>
          ))}
        </div>
        <div className="flex items-center gap-2 bg-gray-50 p-4 rounded-2xl border border-gray-100 overflow-hidden relative">
          <span className="text-xs text-gray-400 truncate flex-1 font-mono">{fullUrl}</span>
          <button onClick={handleCopyLink} className={`p-3 rounded-xl transition-all duration-300 active:scale-95 ${copied ? 'bg-green-500 text-white' : 'bg-primary text-white hover:bg-[#1e3d1a] hover:shadow-md'}`}>{copied ? <CheckIcon /> : <CopyIcon />}</button>
        </div>
      </div>
    </div>
  );
};

const Logo: React.FC<{ isDetailView: boolean }> = ({ isDetailView }) => {
  const Tag = isDetailView ? 'div' : 'h1';
  return (
    <a href="#inicio" className="flex items-center gap-4 group focus:outline-none rounded-xl p-2 -m-2">
      <div className="relative w-10 h-10 sm:w-12 sm:h-12 flex items-center justify-center transition-all duration-700 group-hover:scale-110">
        <svg viewBox="0 0 100 100" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full h-full drop-shadow-md">
          <path d="M50 5C25 35 25 65 50 95C75 65 75 35 50 5Z" fill="currentColor" className="text-secondary/10" />
          <path d="M50 5C20 40 20 60 50 95M50 5C80 40 80 60 50 95" stroke="currentColor" strokeWidth="3" className="text-primary/30" />
          <circle cx="50" cy="50" r="15" fill="currentColor" className="text-primary" />
        </svg>
      </div>
      <Tag className="text-xl sm:text-2xl font-bold text-primary tracking-tight font-serif whitespace-nowrap group-hover:text-[#1e3d1a] transition-colors">DescubreYMejora</Tag>
    </a>
  );
};

const Header: React.FC<{ isMenuOpen: boolean; onToggleMenu: () => void; isDetailView: boolean }> = ({ isMenuOpen, onToggleMenu, isDetailView }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);
  return (
    <header className={`fixed top-0 left-0 right-0 z-[60] transition-all duration-500 ${isScrolled || isMenuOpen ? 'bg-white/95 backdrop-blur-md shadow-sm py-4' : 'bg-transparent py-6'}`}>
      <nav className="max-w-7xl mx-auto px-6 flex items-center justify-between">
        <Logo isDetailView={isDetailView} />
        <div className="hidden md:flex items-center gap-8">
          {SITE_DATA.navigation.map((link) => (
            <a key={link.name} href={link.href} className="text-[11px] font-bold text-primary/70 hover:text-primary transition-all tracking-widest uppercase relative group overflow-hidden py-2 px-2">
              {link.name}
              <span className="absolute bottom-0 left-0 w-full h-0.5 bg-primary transform translate-x-[-105%] group-hover:translate-x-0 transition-transform duration-300"></span>
            </a>
          ))}
        </div>
        <button onClick={onToggleMenu} className="md:hidden text-primary p-3 relative z-[70] active:scale-90 transition-transform">
          <div className="w-6 h-5 relative flex flex-col justify-between overflow-hidden">
            <span className={`w-full h-0.5 bg-current transition-all duration-300 ${isMenuOpen ? 'rotate-45 translate-y-2' : ''}`}></span>
            <span className={`w-full h-0.5 bg-current transition-all duration-300 ${isMenuOpen ? 'opacity-0 translate-x-full' : ''}`}></span>
            <span className={`w-full h-0.5 bg-current transition-all duration-300 ${isMenuOpen ? '-rotate-45 -translate-y-2.5' : ''}`}></span>
          </div>
        </button>
      </nav>
    </header>
  );
};

const MobileDrawer: React.FC<{ isOpen: boolean; onClose: () => void }> = ({ isOpen, onClose }) => (
  <nav className={`fixed top-0 right-0 h-full w-72 bg-white z-50 flex flex-col p-10 transition-transform duration-500 ease-in-out md:hidden shadow-xl ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
    <div className="mt-20 flex flex-col gap-8">
      {SITE_DATA.navigation.map((link, idx) => (
        <a key={link.name} href={link.href} onClick={onClose} style={{ transitionDelay: `${idx * 50}ms` }} className={`text-xl font-serif font-bold text-primary hover:text-secondary transition-all transform ${isOpen ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
          {link.name}
        </a>
      ))}
    </div>
  </nav>
);

const Detail: React.FC<{ item: any; onBack: () => void; backText: string; onShare?: (e: React.MouseEvent) => void; onPurchase: (resource: any) => void }> = ({ item, onBack, backText, onShare, onPurchase }) => {
  useUpdateMetadata(item.title, item.excerpt || item.description);
  return (
    <article className="animate-in fade-in slide-in-from-bottom-8 duration-700">
      <div className="flex items-center justify-between mb-10">
        <button onClick={onBack} className="flex items-center gap-3 text-primary font-bold hover:translate-x-[-8px] transition-transform group rounded-full pr-4 active:scale-95 duration-300">
          <span className="w-12 h-12 rounded-full border border-primary/20 flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-all text-xl">←</span>
          {backText}
        </button>
        {onShare && (
          <button onClick={onShare} className="flex items-center gap-2 bg-primary/5 text-primary px-6 py-3 rounded-full font-bold hover:bg-primary hover:text-white hover:-translate-y-0.5 transition-all duration-300 active:scale-95 shadow-sm">
            <ShareIcon />Compartir
          </button>
        )}
      </div>
      <div className="grid lg:grid-cols-2 gap-16 items-start">
        <div className="space-y-8">
          {item.category && <span className="px-4 py-1.5 bg-primary/10 text-primary rounded-xl text-xs font-bold uppercase tracking-widest">{item.category}</span>}
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold text-primary tracking-tight leading-[1.2] font-serif">{item.title}</h1>
          <div className="prose prose-lg prose-primary max-w-none text-gray-700 leading-relaxed font-light space-y-6 blog-content-styles" dangerouslySetInnerHTML={{ __html: item.content }} />
          {item.category && (
            <div className="mt-16 p-8 bg-primary/5 rounded-[2.5rem] border border-primary/10 flex flex-col sm:flex-row items-center gap-8 shadow-sm">
              <div className="flex-1 text-center sm:text-left">
                <p className="text-xs font-extrabold uppercase tracking-widest text-primary/60 mb-2">Contenido Premium</p>
                <h3 className="text-xl font-serif font-bold text-primary mb-2">Lleva este aprendizaje al siguiente nivel</h3>
                <p className="text-sm text-gray-500 font-light">Accede a herramientas avanzadas y plantillas exclusivas.</p>
              </div>
              <button onClick={() => onPurchase(SITE_DATA.resources[0])} className="whitespace-nowrap bg-primary text-white px-8 py-4 rounded-2xl font-bold text-sm shadow-md hover:bg-[#1e3d1a] hover:-translate-y-0.5 hover:shadow-xl transition-all duration-300 active:scale-95">Ver recursos pro</button>
            </div>
          )}
        </div>
        <div className="aspect-[4/5] rounded-[3.5rem] overflow-hidden shadow-2xl relative lg:sticky lg:top-32">
          <img src={item.image || item.imageUrl} alt="" className="w-full h-full object-cover" />
        </div>
      </div>
    </article>
  );
};

const Footer: React.FC = () => {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);
  const handleSubscribe = (e: React.FormEvent) => { e.preventDefault(); if (email.includes('@')) setIsSubscribed(true); };
  return (
    <footer className="bg-white py-20 sm:py-28 border-t border-gray-100">
      <div className="max-w-7xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-16 lg:gap-12 items-start mb-20">
          <div className="flex flex-col items-center md:items-start gap-8">
            <Logo isDetailView={true} /><p className="text-gray-500 text-lg max-w-xs text-center md:text-left font-light italic">Inspiración consciente para una vida equilibrada. Mejorando juntos, paso a paso.</p>
          </div>
          <nav className="flex flex-col items-center md:items-start gap-8">
            <h3 className="text-xs font-bold uppercase tracking-[0.25em] text-primary/40">Navegación</h3>
            <div className="flex flex-col items-center md:items-start gap-4">
              {SITE_DATA.navigation.map((link) => (
                <a key={link.name} href={link.href} className="text-base font-medium text-gray-500 hover:text-primary transition-colors hover:translate-x-1 duration-300 inline-block">{link.name}</a>
              ))}
            </div>
          </nav>
          <div className="flex flex-col items-center lg:items-end gap-8 w-full">
            <div className="w-full bg-primary/5 p-8 rounded-[3rem] border border-primary/10">
              <h3 className="text-xl font-serif font-bold text-primary mb-4 text-center lg:text-left">Dosis de Claridad</h3>
              <p className="text-sm text-gray-500 mb-6 text-center lg:text-left">Un email cada domingo para empezar la semana con intención.</p>
              {isSubscribed ? <div className="text-primary font-bold text-center">✨ ¡Te esperamos el domingo!</div> : (
                <form onSubmit={handleSubscribe} className="space-y-3">
                  <input type="email" placeholder="Tu email" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-6 py-4 rounded-2xl bg-white outline-none text-sm shadow-sm focus:ring-2 focus:ring-primary/20 transition-all" required />
                  <button type="submit" className="w-full bg-primary text-white py-4 rounded-2xl font-bold text-xs uppercase tracking-widest hover:bg-[#1e3d1a] hover:-translate-y-0.5 hover:shadow-lg transition-all duration-300 active:scale-95">Unirme Gratis</button>
                </form>
              )}
            </div>
          </div>
        </div>
        <div className="pt-12 border-t border-gray-50 flex flex-col md:flex-row justify-between items-center gap-10">
          <p className="text-gray-400 text-[10px] font-bold uppercase tracking-[0.25em]">© 2026 DescubreYMejora. Crecimiento con intención.</p>
          <div className="flex gap-6 items-center">
            <div className="text-primary/40 hover:text-primary hover:-translate-y-1 transition-all duration-300 cursor-pointer"><InstagramIcon /></div>
            <div className="text-primary/40 hover:text-primary hover:-translate-y-1 transition-all duration-300 cursor-pointer"><ThreadsIcon /></div>
            <div className="text-primary/40 hover:text-primary hover:-translate-y-1 transition-all duration-300 cursor-pointer"><MailIcon /></div>
          </div>
        </div>
      </div>
    </footer>
  );
};

const App: React.FC = () => {
  const [selectedPostIdx, setSelectedPostIdx] = useState<number | null>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [checkoutModal, setCheckoutModal] = useState<{ open: boolean, resource?: Resource }>({ open: false });
  const [mentorOpen, setMentorOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [sharePost, setSharePost] = useState<BlogPost | null>(null);

  const isDetailActive = selectedPostIdx !== null || selectedIdx !== null;
  const sectionTitleClasses = "text-4xl sm:text-5xl md:text-6xl font-extrabold text-primary mb-10 tracking-tight font-serif leading-tight";

  return (
    <div className="min-h-screen selection:bg-primary/10 selection:text-primary font-sans bg-background relative overflow-x-hidden">
      <div id="inicio" className="absolute top-0"></div>
      <MobileDrawer isOpen={isMenuOpen} onClose={() => setIsMenuOpen(false)} />
      
      <div className={`transition-all duration-500 ease-in-out ${isMenuOpen ? '-translate-x-72' : 'translate-x-0'}`}>
        <Header isMenuOpen={isMenuOpen} onToggleMenu={() => setIsMenuOpen(!isMenuOpen)} isDetailView={isDetailActive} />
        
        <main id="main-content">
          {/* HERO */}
          <section className="relative h-screen flex items-center justify-center overflow-hidden bg-[#fdfaf5]">
            <div className="absolute inset-0 z-0 opacity-10" style={{ backgroundImage: "url('https://images.unsplash.com/photo-1441974231531-c6227db76b6e?auto=format&fit=crop&w=1920&q=80')", backgroundSize: 'cover' }}></div>
            <div className="relative z-10 max-w-5xl mx-auto px-8 text-center flex flex-col items-center">
              <Reveal className="mb-8"><span className="text-[10px] font-bold tracking-[0.5em] uppercase text-secondary/60">Recupera tu calma</span></Reveal>
              <Reveal className="space-y-6">
                <h1 className="text-5xl sm:text-7xl md:text-8xl lg:text-[7.5rem] font-bold text-primary tracking-tight leading-[1] font-serif">Diseña una vida con <br /> intención y claridad.</h1>
                <p className="text-xl sm:text-2xl md:text-3xl font-light text-secondary/80 italic font-serif">Bienestar y micro-hábitos para el mundo real.</p>
              </Reveal>
              <Reveal className="mt-12 flex flex-col sm:flex-row gap-6">
                <button onClick={() => setMentorOpen(true)} className="inline-flex bg-accent text-white px-10 py-5 rounded-full font-bold text-lg shadow-xl hover:bg-[#c99a82] hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 active:scale-95 uppercase tracking-widest">
                  Consultar Mentor IA <span className="ml-3">🧠</span>
                </button>
                <a href="#categorias" className="inline-flex bg-primary text-white px-10 py-5 rounded-full font-bold text-lg shadow-xl hover:bg-[#1e3d1a] hover:-translate-y-1 hover:shadow-2xl transition-all duration-300 active:scale-95 uppercase tracking-widest">
                  Explorar Guías <span className="ml-3">→</span>
                </a>
              </Reveal>
            </div>
          </section>

          {/* MENTOR IA SECTION (HIGHLIGHT) */}
          <section id="mentor" className="py-24 bg-white scroll-mt-20">
            <div className="max-w-7xl mx-auto px-6">
              <div className="bg-primary/5 rounded-[4rem] p-12 sm:p-20 flex flex-col lg:flex-row items-center gap-16 border border-primary/10">
                <div className="flex-1 space-y-8">
                  <span className="bg-primary/10 text-primary px-4 py-2 rounded-full text-[10px] font-bold uppercase tracking-widest">Nueva Funcionalidad</span>
                  <h2 className="text-4xl sm:text-5xl font-serif font-bold text-primary leading-tight">¿No sabes por dónde empezar hoy? Deja que nuestra IA te guíe.</h2>
                  <p className="text-xl text-gray-600 font-light leading-relaxed">El Mentor de Intención analiza tu estado de ánimo y tus objetivos diarios para recomendarte exactamente qué micro-hábito o lectura necesitas en este momento.</p>
                  <button onClick={() => setMentorOpen(true)} className="bg-primary text-white px-10 py-5 rounded-full font-bold shadow-lg hover:bg-[#1e3d1a] hover:-translate-y-0.5 hover:shadow-2xl transition-all duration-300 active:scale-95 uppercase tracking-widest text-sm">Hablar con el Mentor</button>
                </div>
                <div className="flex-1 w-full lg:w-auto relative">
                  <div className="aspect-square bg-white rounded-[3rem] shadow-2xl p-8 flex flex-col justify-center gap-6 relative overflow-hidden border border-primary/5">
                    <div className="absolute -top-10 -right-10 w-40 h-40 bg-accent/10 rounded-full blur-3xl"></div>
                    <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary text-xl">✨</div>
                    <div className="space-y-4">
                      <div className="h-4 bg-gray-100 rounded-full w-3/4"></div>
                      <div className="h-4 bg-gray-100 rounded-full w-1/2"></div>
                      <div className="h-20 bg-primary/5 rounded-2xl w-full border border-primary/5 flex items-center justify-center">
                        <span className="text-primary/40 text-xs font-serif italic">"Hoy necesitas 5 min de respiración consciente..."</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* CATEGORÍAS */}
          <section id="categorias" className="py-24 sm:py-32 bg-[#fdfaf5] transition-all duration-500 scroll-mt-20">
            <div className="max-w-7xl mx-auto px-6">
              {selectedIdx === null ? (
                <>
                  <Reveal className="text-center"><h2 className={sectionTitleClasses}>Áreas de Foco</h2></Reveal>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {SITE_DATA.categories.map((cat, idx) => (
                      <Reveal key={cat.id} delay={idx * 100}>
                        <div onClick={() => setSelectedIdx(idx)} className="group cursor-pointer transition-all duration-500 rounded-[3rem] hover:scale-[1.03] hover:-translate-y-2 hover:shadow-xl overflow-hidden bg-white shadow-md active:scale-95">
                          <div className="aspect-[4/3] w-full overflow-hidden relative">
                            <img src={cat.image} alt="" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" />
                            <div className="absolute top-4 right-4 w-12 h-12 bg-white/90 backdrop-blur-md rounded-2xl flex items-center justify-center text-xl shadow-lg">{cat.icon}</div>
                          </div>
                          <div className="p-8 text-center"><h3 className="text-xl font-bold text-primary mb-2 font-serif">{cat.title}</h3><p className="text-gray-500 text-xs font-light">{cat.description}</p></div>
                        </div>
                      </Reveal>
                    ))}
                  </div>
                </>
              ) : <Detail item={SITE_DATA.categories[selectedIdx]} onBack={() => setSelectedIdx(null)} backText="Regresar a focos" onPurchase={(r) => setCheckoutModal({open: true, resource: r})} />}
            </div>
          </section>

          {/* RECURSOS Y TIENDA */}
          <section id="recursos" className="py-24 sm:py-32 bg-white scroll-mt-20">
            <div className="max-w-7xl mx-auto px-6">
              <Reveal className="text-center"><h2 className={sectionTitleClasses}>Herramientas Selectas</h2></Reveal>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-10 max-w-4xl mx-auto">
                {SITE_DATA.resources.map((res, i) => (
                  <Reveal key={res.id} delay={i * 100}>
                    <div className="group bg-[#fdfaf5] rounded-[3rem] p-4 transition-all shadow-sm hover:shadow-xl relative hover:-translate-y-1">
                      {res.isPremium && <span className="absolute top-8 right-8 bg-accent text-white px-4 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-widest z-10 shadow-md">Premium</span>}
                      <div className="aspect-[4/3] rounded-[2.5rem] overflow-hidden mb-8"><img src={res.image} alt="" className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" /></div>
                      <div className="px-4 pb-6">
                        <span className="text-[10px] font-extrabold tracking-widest text-primary/60 uppercase mb-2 block">{res.type} {res.isPremium && `- ${res.price}`}</span>
                        <h3 className="text-xl font-bold text-gray-900 mb-4 font-serif">{res.title}</h3>
                        <button 
                          onClick={() => setCheckoutModal({open: true, resource: res as Resource})} 
                          className={`w-full py-4 rounded-2xl font-bold shadow-md transition-all duration-300 active:scale-95 uppercase text-xs tracking-widest ${res.isPremium ? 'bg-primary text-white hover:bg-[#1e3d1a] hover:-translate-y-0.5' : 'bg-white text-primary border border-primary/20 hover:bg-primary/5 hover:-translate-y-0.5'}`}
                        >
                          {res.isPremium ? 'Comprar ahora' : 'Acceso gratuito'}
                        </button>
                      </div>
                    </div>
                  </Reveal>
                ))}
              </div>
            </div>
          </section>

          {/* BLOG */}
          <section id="blog" className="py-24 sm:py-32 bg-[#fdfaf5] scroll-mt-20">
            <div className="max-w-7xl mx-auto px-6">
              {selectedPostIdx === null ? (
                <>
                  <Reveal><h2 className={sectionTitleClasses}>Lecturas de Domingo</h2></Reveal>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-16">
                    {SITE_DATA.posts.map((post, idx) => (
                      <Reveal key={post.id} delay={idx * 150}>
                        <article onClick={() => setSelectedPostIdx(idx)} className="group cursor-pointer flex flex-col h-full bg-white rounded-[3.5rem] overflow-hidden p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 active:scale-[0.98]">
                          <div className="aspect-[16/9] rounded-[2.5rem] mb-10 overflow-hidden relative shadow-md">
                            <img src={post.imageUrl} alt="" className="w-full h-full object-cover transition-transform duration-1000 group-hover:scale-110" />
                            <button onClick={(e) => {e.stopPropagation(); setSharePost(post);}} className="absolute top-6 right-6 w-12 h-12 bg-white/90 rounded-full flex items-center justify-center text-primary opacity-0 group-hover:opacity-100 hover:scale-110 hover:bg-white transition-all shadow-lg"><ShareIcon /></button>
                          </div>
                          <div className="flex items-center gap-4 mb-4 text-xs font-bold uppercase tracking-widest text-primary/60"><span>{post.category}</span><span>•</span><time>{post.date}</time></div>
                          <h3 className="text-2xl font-serif font-extrabold text-gray-900 mb-6 group-hover:text-primary transition-colors">{post.title}</h3>
                          <p className="text-gray-500 font-light leading-relaxed mb-10 line-clamp-3 italic">"{post.excerpt}"</p>
                          <div className="mt-auto text-sm font-extrabold uppercase tracking-widest text-primary group-hover:translate-x-2 transition-transform duration-300">Leer más →</div>
                        </article>
                      </Reveal>
                    ))}
                  </div>
                </>
              ) : <Detail item={{...SITE_DATA.posts[selectedPostIdx], image: SITE_DATA.posts[selectedPostIdx].imageUrl}} onBack={() => setSelectedPostIdx(null)} backText="Regresar a lecturas" onShare={(e) => {setSharePost(SITE_DATA.posts[selectedPostIdx] as BlogPost)}} onPurchase={(r) => setCheckoutModal({open: true, resource: r})} />}
            </div>
          </section>

          {/* CONTACTO */}
          <section id="contacto" className="py-24 bg-[#fdfaf5] scroll-mt-20">
            <div className="max-w-4xl mx-auto px-6 text-center">
              <Reveal>
                <h2 className={sectionTitleClasses}>Acompañamiento 1:1</h2>
                <p className="text-gray-500 text-xl mb-12 font-light italic">Reserva una sesión de consultoría privada para enfocar tus metas personales.</p>
                <div className="flex flex-col sm:flex-row justify-center gap-6">
                    <a href="mailto:descubreymejora.oficial@gmail.com" className="inline-block bg-primary text-white px-12 py-6 rounded-full font-bold text-xl shadow-2xl hover:bg-[#1e3d1a] hover:-translate-y-1 hover:shadow-primary/20 transition-all duration-300 active:scale-95 uppercase tracking-widest">Reservar Sesión</a>
                    <a href="mailto:descubreymejora.oficial@gmail.com" className="inline-block bg-white text-primary border border-primary/20 px-12 py-6 rounded-full font-bold text-xl shadow-sm hover:bg-primary/5 hover:-translate-y-1 hover:shadow-lg transition-all duration-300 active:scale-95 uppercase tracking-widest">Enviar duda</a>
                </div>
              </Reveal>
            </div>
          </section>
        </main>
        
        <Footer />
        <ScrollToTop />
      </div>

      <MentorIAModal isOpen={mentorOpen} onClose={() => setMentorOpen(false)} />
      <CheckoutModal isOpen={checkoutModal.open} onClose={() => setCheckoutModal({open: false})} resource={checkoutModal.resource} />
      {sharePost && <ShareModal isOpen={true} onClose={() => setSharePost(null)} post={sharePost} />}
      
      <style>{`
        .blog-content-styles h2 { font-family: 'Fraunces', serif; font-size: 2rem; color: #1a1a1a; font-weight: 800; margin-top: 3rem; margin-bottom: 1.5rem; letter-spacing: -0.02em; }
        .blog-content-styles p { margin-bottom: 1.5rem; line-height: 1.8; color: #4a4a4a; font-weight: 300; }
        @keyframes pop-success { 0% { transform: scale(0.5); opacity: 0; } 70% { transform: scale(1.1); opacity: 1; } 100% { transform: scale(1); opacity: 1; } }
        .animate-pop-success { animation: pop-success 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275) forwards; }
      `}</style>
    </div>
  );
};

export default App;