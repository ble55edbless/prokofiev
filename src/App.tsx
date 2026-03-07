import { useState, useEffect, useMemo, useRef } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import Fuse from 'fuse.js';
import { motion, useScroll, AnimatePresence } from 'framer-motion';
import { MapPin, Clock, MagnifyingGlass, Coffee, CaretUp, Phone, List, X } from '@phosphor-icons/react';
import { fetchMenuData, MenuItem } from './utils/api';
import { cn } from './utils/cn';

// Кастомная плавная анимация для framer-motion
const smoothEase = [0.22, 1, 0.36, 1] as const;

function Navbar() {
  const { scrollY } = useScroll();
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    return scrollY.on('change', (latest) => {
      setIsScrolled(latest > 50);
    });
  }, [scrollY]);

  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [isMobileMenuOpen]);

  const isLogoDarkBackground = location.pathname === '/contacts';

  return (
    <>
      <motion.nav
        initial={{ y: -100 }}
        animate={{ y: 0 }}
        transition={{ type: 'spring', stiffness: 80, damping: 15 }}
        className={cn(
          "fixed top-0 inset-x-0 z-[60] transition-all duration-500",
          isScrolled && !isMobileMenuOpen 
            ? "py-4 bg-white/80 backdrop-blur-xl border-b border-zinc-200/50" 
            : "py-4 md:py-8"
        )}
      >
        <div className="max-w-7xl mx-auto px-4 md:px-8 flex items-center justify-between">
          <Link 
            to="/" 
            className={cn(
              "font-bold text-xl tracking-tight transition-colors duration-300 relative z-[70]", 
              isLogoDarkBackground && !isScrolled && !isMobileMenuOpen ? "text-white" : "text-zinc-950"
            )}
          >
            ПРОКОФЬЕВ
          </Link>
          
          <AnimatePresence>
            {(isScrolled || location.pathname !== '/') && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: -20 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: -20 }}
                transition={{ duration: 0.4, ease: smoothEase }}
                className="hidden md:flex items-center gap-2 p-1.5 rounded-full bg-white/70 backdrop-blur-md border border-zinc-200/50 shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
              >
                {[
                  { name: 'Главная', path: '/' },
                  { name: 'Меню', path: '/menu' },
                  { name: 'Контакты', path: '/contacts' }
                ].map((item) => {
                  const isActive = location.pathname === item.path;
                  return (
                    <motion.div key={item.path} whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                      <Link
                        to={item.path}
                        className={cn(
                          "px-6 py-2 rounded-full text-sm font-medium transition-colors block",
                          isActive 
                            ? "bg-zinc-950 text-white shadow-md" 
                            : "text-zinc-600 hover:text-zinc-950 hover:bg-zinc-100"
                        )}
                      >
                        {item.name}
                      </Link>
                    </motion.div>
                  );
                })}
              </motion.div>
            )}
          </AnimatePresence>

          <button 
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            className={cn(
              "md:hidden relative z-[70] p-2 -mr-2 transition-colors",
              isLogoDarkBackground && !isScrolled && !isMobileMenuOpen ? "text-white" : "text-zinc-950"
            )}
          >
            {isMobileMenuOpen ? <X size={28} /> : <List size={28} />}
          </button>

          <div className="hidden md:flex w-[100px] justify-end"></div>
        </div>
      </motion.nav>

      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: "-100%" }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: "-100%" }}
            transition={{ duration: 0.5, ease: smoothEase }}
            className="fixed inset-0 z-[55] bg-white flex flex-col items-center justify-center pt-20 pb-10"
          >
            <div className="flex flex-col gap-8 items-center text-center w-full px-6">
              {[
                { name: 'Главная', path: '/' },
                { name: 'Меню', path: '/menu' },
                { name: 'Контакты', path: '/contacts' }
              ].map((item, i) => {
                const isActive = location.pathname === item.path;
                return (
                  <motion.div
                    key={item.path}
                    initial={{ opacity: 0, y: 30 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, delay: 0.1 + i * 0.1, ease: smoothEase }}
                    className="w-full"
                  >
                    <Link
                      to={item.path}
                      className={cn(
                        "block w-full py-4 text-4xl md:text-5xl font-bold tracking-tight transition-colors rounded-3xl",
                        isActive ? "text-[#E44136] bg-[#E44136]/5" : "text-zinc-950 hover:bg-zinc-50 hover:shadow-sm"
                      )}
                    >
                      {item.name}
                    </Link>
                  </motion.div>
                );
              })}
            </div>
            
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              transition={{ delay: 0.4, duration: 0.5 }}
              className="mt-auto flex flex-col items-center gap-4 text-zinc-500"
            >
              <a href="tel:+79990000000" className="text-zinc-950 font-mono text-xl">+7 (999) 000-00-00</a>
              <span className="text-sm">Ежедневно 08:00 — 22:00</span>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

function Hero() {
  const navigate = useNavigate();
  
  const currentHour = new Date().getHours();
  const isOpen = currentHour >= 8 && currentHour < 22;

  return (
    <motion.section 
      initial={{ opacity: 0 }} 
      animate={{ opacity: 1 }} 
      exit={{ opacity: 0, transition: { duration: 0.3 } }}
      className="relative min-h-[100dvh] flex items-center justify-center overflow-hidden bg-[#f9fafb] pt-20"
    >
      <div className="absolute inset-0 pointer-events-none">
        <motion.div 
          animate={{ scale: [1, 1.05, 1], opacity: [0.5, 0.8, 0.5] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute top-1/4 left-1/4 w-[40vw] h-[40vw] bg-[#E44136]/5 rounded-full blur-3xl" 
        />
        <motion.div 
          animate={{ scale: [1, 1.1, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute bottom-1/4 right-1/4 w-[30vw] h-[30vw] bg-[#E44136]/10 rounded-full blur-3xl" 
        />
      </div>

      <div className="max-w-7xl mx-auto px-4 md:px-8 w-full grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center pt-8 pb-16 md:py-0">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: smoothEase }}
          className="flex flex-col gap-5 md:gap-6 z-10"
        >
          <div className="inline-flex items-center gap-3 px-4 py-2 rounded-full bg-white border border-zinc-200 w-fit shadow-[0_8px_30px_rgb(0,0,0,0.04)]">
            <span className="relative flex h-2.5 w-2.5">
              <span className={cn("animate-ping absolute inline-flex h-full w-full rounded-full opacity-75", isOpen ? "bg-emerald-400" : "bg-red-400")}></span>
              <span className={cn("relative inline-flex rounded-full h-2.5 w-2.5", isOpen ? "bg-emerald-500" : "bg-red-500")}></span>
            </span>
            <span className="text-xs sm:text-sm font-medium text-zinc-600">
              {isOpen ? "Открыты с 08:00 до 22:00" : "Закрыто до 08:00"}
            </span>
          </div>
          
          <h1 className="text-[3.5rem] sm:text-6xl md:text-7xl lg:text-[5.5rem] font-bold tracking-tighter leading-[0.95] text-zinc-950">
            Искусство<br />в каждой<br />чашке
          </h1>
          
          <p className="text-base sm:text-lg md:text-xl text-zinc-600 max-w-[40ch] leading-relaxed mt-2 md:mt-0">
            Авторский кофе, свежая выпечка и атмосфера, в которую хочется возвращаться. Мы создаем пространство для ваших лучших моментов.
          </p>

          <div className="flex flex-wrap items-center gap-4 mt-4 md:mt-6 relative z-20">
            <motion.button
              whileHover={{ scale: 1.05, y: -2 }}
              whileTap={{ scale: 0.95 }}
              transition={{ type: "spring", stiffness: 400, damping: 25 }}
              onClick={() => navigate('/menu')}
              className="w-full sm:w-auto px-8 py-4 bg-zinc-950 text-white rounded-full font-medium transition-colors hover:bg-zinc-800 shadow-[0_15px_30px_-10px_rgba(0,0,0,0.4)] flex items-center justify-center gap-2"
            >
              Смотреть меню
              <Coffee weight="bold" />
            </motion.button>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: -2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.2, delay: 0.1, ease: smoothEase }}
          className="relative aspect-[4/3] sm:aspect-square md:aspect-square rounded-[2rem] md:rounded-[2.5rem] overflow-hidden group w-full shadow-2xl shadow-zinc-200/50"
        >
          <motion.img 
            whileHover={{ scale: 1.05 }}
            transition={{ duration: 0.8, ease: smoothEase }}
            src="https://images.unsplash.com/photo-1497935586351-b67a49e012bf?ixlib=rb-4.0.3&auto=format&fit=crop&w=1000&q=80" 
            alt="Интерьер кафе" 
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-zinc-950/5 mix-blend-multiply pointer-events-none" />
        </motion.div>
      </div>
    </motion.section>
  );
}

function MenuPage() {
  const [menu, setMenu] = useState<MenuItem[]>([]);
  const [search, setSearch] = useState('');
  const [activeSection, setActiveSection] = useState<string>('Все');
  const [isLoading, setIsLoading] = useState(true);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    fetchMenuData().then(data => {
      setMenu(data);
      setIsLoading(false);
    });
  }, []);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsSearchFocused(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const fuse = useMemo(() => new Fuse(menu, {
    keys: ['name'],
    threshold: 0.4,
    distance: 100,
    ignoreLocation: true,
  }), [menu]);

  const searchResults = useMemo(() => {
    if (!search.trim()) return menu;
    return fuse.search(search).map((result) => result.item);
  }, [search, fuse, menu]);

  const filteredMenu = searchResults.filter((item) => {
    const matchesSection = activeSection === 'Все' || item.section === activeSection;
    return matchesSection && item.available;
  });

  const suggestions = useMemo(() => {
    if (!search.trim()) return [];
    const uniqueNames = Array.from(new Set(searchResults.map((item) => item.name))).slice(0, 5);
    return uniqueNames as string[];
  }, [search, searchResults]);

  const groupedBySubcategory = filteredMenu.reduce((acc, item) => {
    const key = item.subcategory || 'main';
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {} as Record<string, MenuItem[]>);

  const sections = ['Все', ...Array.from(new Set(menu.map((item) => item.section)))];

  return (
    <motion.section 
      initial={{ opacity: 0, y: 20 }} 
      animate={{ opacity: 1, y: 0 }} 
      exit={{ opacity: 0, y: -20, transition: { duration: 0.3 } }}
      transition={{ duration: 0.6, ease: smoothEase }}
      className="py-32 bg-white min-h-[100dvh]"
    >
      <div className="max-w-7xl mx-auto px-4 md:px-8 flex flex-col items-center">
        <div className="flex flex-col items-center text-center mb-12 w-full pt-10">
          <motion.h2 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.1 }}
            className="text-4xl md:text-6xl font-bold tracking-tighter mb-4"
          >
            Наше меню
          </motion.h2>
          <motion.p 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.2 }}
            className="text-zinc-500 text-lg max-w-[50ch] mb-8"
          >
            Тщательно отобранные ингредиенты и любовь к своему делу в каждой позиции.
          </motion.p>
          
          <motion.div 
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5, delay: 0.3 }}
            ref={searchRef} className="relative w-full md:w-96 max-w-full z-40"
          >
            <MagnifyingGlass className="absolute left-4 top-1/2 -translate-y-1/2 text-zinc-400" size={20} />
            <input 
              type="text"
              placeholder="Например: Капучино..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              onFocus={() => setIsSearchFocused(true)}
              className="w-full pl-12 pr-4 py-4 rounded-full bg-zinc-50 border border-zinc-200 focus:outline-none focus:ring-2 focus:ring-[#E44136]/20 focus:border-[#E44136] transition-all shadow-[0_8px_30px_rgb(0,0,0,0.04)]"
            />
            
            <AnimatePresence>
              {isSearchFocused && search.trim() && suggestions.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  className="absolute top-full left-0 right-0 mt-2 bg-white rounded-2xl shadow-xl border border-zinc-100 overflow-hidden"
                >
                  <ul className="py-2">
                    {suggestions.map((suggestion, idx) => (
                      <li key={idx}>
                        <motion.button
                          whileHover={{ x: 5, backgroundColor: '#f4f4f5' }}
                          whileTap={{ scale: 0.98 }}
                          onClick={() => {
                            setSearch(suggestion);
                            setIsSearchFocused(false);
                          }}
                          className="w-full text-left px-5 py-3 text-zinc-950 text-sm font-medium transition-colors flex items-center gap-3"
                        >
                          <MagnifyingGlass className="text-zinc-400" size={16} />
                          {suggestion}
                        </motion.button>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </div>

        {/* Section Tabs */}
        <motion.div 
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5, delay: 0.4 }}
          className="flex overflow-x-auto pb-4 mb-16 scrollbar-hide gap-3 w-full justify-start md:justify-center px-2 z-20 relative"
        >
          {sections.map(section => (
            <motion.button
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              key={section}
              onClick={() => setActiveSection(section)}
              className={cn(
                "px-6 py-3 rounded-full whitespace-nowrap text-sm font-medium transition-colors shrink-0",
                activeSection === section 
                  ? "bg-zinc-950 text-white shadow-[0_8px_30px_rgb(0,0,0,0.12)]" 
                  : "bg-zinc-50 text-zinc-600 hover:bg-zinc-100 border border-zinc-200/80"
              )}
            >
              {section}
            </motion.button>
          ))}
        </motion.div>

        <div className="w-full">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1,2,3,4,5,6].map(i => (
                <div key={i} className="bg-zinc-50 rounded-[2.5rem] p-8 h-48 animate-pulse border border-zinc-100" />
              ))}
            </div>
          ) : filteredMenu.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }}
              className="py-32 flex flex-col items-center justify-center text-center text-zinc-500 bg-zinc-50 rounded-[2.5rem] border border-zinc-100 w-full"
            >
              <MagnifyingGlass size={48} className="text-zinc-300 mb-4" />
              <p className="text-xl font-medium mb-2 text-zinc-950">Ничего не найдено</p>
              <p>Попробуйте изменить запрос поиска</p>
            </motion.div>
          ) : (
            <div className="flex flex-col gap-24 w-full">
              {Object.entries(groupedBySubcategory).map(([subcat, items]) => (
                <motion.div 
                  key={subcat}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-100px" }}
                  transition={{ duration: 0.6, ease: smoothEase }}
                  className="w-full"
                >
                  {subcat !== 'main' && (
                    <h3 className="text-3xl font-semibold tracking-tight mb-8 text-zinc-950 px-2 text-center">{subcat}</h3>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {items.map((item, itemIdx) => (
                      <motion.div
                        key={item.id}
                        initial={{ opacity: 0, scale: 0.95, y: 20 }}
                        whileInView={{ opacity: 1, scale: 1, y: 0 }}
                        viewport={{ once: true }}
                        transition={{ duration: 0.5, delay: itemIdx * 0.05, ease: smoothEase }}
                        whileHover={{ y: -8, scale: 1.02 }}
                        className="group p-5 sm:p-6 md:p-8 rounded-[2rem] md:rounded-[2.5rem] bg-white border border-slate-200/50 hover:border-zinc-300 hover:shadow-[0_20px_40px_-15px_rgba(0,0,0,0.08)] transition-all duration-300 flex flex-col justify-between h-full"
                      >
                        <div className="flex gap-4 sm:gap-5 items-start">
                          {item.photo && (
                            <div className="w-20 h-20 sm:w-24 sm:h-24 shrink-0 rounded-[1.25rem] sm:rounded-[1.5rem] overflow-hidden bg-zinc-50 border border-zinc-100 relative">
                              <img src={item.photo} alt={item.name} className="absolute inset-0 w-full h-full object-cover group-hover:scale-110 transition-transform duration-700 ease-out" loading="lazy" />
                            </div>
                          )}
                          <div className="flex-1 min-w-0">
                            <div className="mb-3">
                              <h4 className="font-semibold text-lg leading-tight text-zinc-950 break-words">{item.name}</h4>
                            </div>
                            {item.description && (
                              <p className="text-sm text-zinc-500 leading-relaxed mb-4 break-words">{item.description}</p>
                            )}
                          </div>
                        </div>
                        
                        <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center gap-3">
                          <span className="font-bold whitespace-nowrap text-zinc-950 bg-zinc-100 px-3 py-1.5 rounded-full text-sm shrink-0">
                            {item.price} ₽
                          </span>
                          {(item.weight || item.unit) && (
                            <span className="text-xs font-mono text-zinc-500 bg-zinc-50 border border-zinc-100 px-2 py-1.5 rounded-md text-right">
                              {item.weight} {item.unit}
                            </span>
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
    </motion.section>
  );
}

function ContactsPage() {
  return (
    <motion.section 
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0, transition: { duration: 0.3 } }}
      transition={{ duration: 0.6 }}
      className="py-32 bg-zinc-950 text-white min-h-[100dvh] flex items-center relative overflow-hidden"
    >
      <div className="absolute top-0 inset-x-0 h-px bg-gradient-to-r from-transparent via-white/10 to-transparent" />
      
      <div className="max-w-7xl mx-auto px-4 md:px-8 w-full grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center pt-24 md:pt-10 pb-20 md:pb-0">
        <motion.div 
          initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ duration: 0.8, ease: smoothEase }}
        >
          <h2 className="text-5xl md:text-7xl font-bold tracking-tighter mb-10 md:mb-16 leading-none">Ждем вас<br/>в гости</h2>
          
          <div className="flex flex-col gap-8 md:gap-10">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2, duration: 0.6 }} className="flex items-start gap-6 group">
              <motion.div 
                whileHover={{ scale: 1.1, rotate: 5 }} 
                className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0 hover:bg-white/10 transition-colors"
              >
                <MapPin size={24} className="text-zinc-300" />
              </motion.div>
              <div className="pt-2">
                <h4 className="text-xs uppercase tracking-widest text-zinc-500 mb-2 font-semibold">Адрес</h4>
                <p className="text-zinc-200 text-lg md:text-xl font-medium">г. Симферополь, ул. Прокофьева, 1</p>
                <p className="text-zinc-500 text-sm mt-1 mb-3">Торговый центр "Прокофьев"</p>
                <motion.a 
                  whileHover={{ x: 5 }}
                  href="https://yandex.com/maps/org/prokofyev/131090626273/?ll=33.349477%2C45.203916&z=16"
                  target="_blank"
                  rel="noreferrer"
                  className="text-[#E44136] hover:text-[#ff5c52] text-sm font-medium inline-flex items-center gap-2 transition-colors"
                >
                  Открыть в Яндекс Картах
                  <motion.span animate={{ x: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.5, ease: "easeInOut" }}>→</motion.span>
                </motion.a>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3, duration: 0.6 }} className="flex items-start gap-6 group">
              <motion.div 
                whileHover={{ scale: 1.1, rotate: 5 }} 
                className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0 hover:bg-white/10 transition-colors"
              >
                <Clock size={24} className="text-zinc-300" />
              </motion.div>
              <div className="pt-2">
                <h4 className="text-xs uppercase tracking-widest text-zinc-500 mb-2 font-semibold">Время работы</h4>
                <p className="text-zinc-200 text-lg md:text-xl font-medium font-mono">08:00 — 22:00</p>
                <p className="text-zinc-500 text-sm mt-1">Без выходных</p>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4, duration: 0.6 }} className="flex items-start gap-6 group">
              <motion.div 
                whileHover={{ scale: 1.1, rotate: 5 }} 
                className="w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center shrink-0 hover:bg-white/10 transition-colors"
              >
                <Phone size={24} className="text-zinc-300" />
              </motion.div>
              <div className="pt-2">
                <h4 className="text-xs uppercase tracking-widest text-zinc-500 mb-2 font-semibold">Телефон</h4>
                <a 
                  href="tel:+79990000000"
                  className="text-zinc-200 hover:text-white text-lg md:text-xl font-medium inline-flex items-center gap-2 transition-colors font-mono"
                >
                  +7 (999) 000-00-00
                </a>
                <p className="text-zinc-500 text-sm mt-1">Звоните для бронирования</p>
              </div>
            </motion.div>
          </div>
        </motion.div>

        <motion.div 
          initial={{ opacity: 0, scale: 0.9, rotate: 2 }}
          animate={{ opacity: 1, scale: 1, rotate: 0 }}
          transition={{ duration: 1.2, delay: 0.2, ease: smoothEase }}
          className="relative aspect-[4/3] sm:aspect-square md:aspect-[4/3] w-full rounded-[2rem] md:rounded-[2.5rem] overflow-hidden bg-zinc-900 border border-white/10 shadow-2xl"
        >
          <iframe 
            src="https://yandex.ru/map-widget/v1/?ll=33.349477%2C45.203916&mode=search&oid=131090626273&ol=biz&z=16" 
            width="100%" 
            height="100%" 
            frameBorder="0" 
            allowFullScreen={true}
            className="absolute inset-0 grayscale contrast-125 opacity-80 mix-blend-screen transition-opacity duration-500 hover:opacity-100 hover:grayscale-0"
            style={{ position: 'relative' }}
          ></iframe>
        </motion.div>
      </div>
    </motion.section>
  );
}

function Footer() {
  return (
    <footer className="bg-zinc-950 border-t border-white/10 py-12 md:py-16 text-white">
      <div className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-10 md:gap-12 text-center sm:text-left">
        <div className="col-span-1 sm:col-span-2 md:col-span-1 flex flex-col items-center sm:items-start gap-4">
          <div className="text-white font-bold text-2xl tracking-tight mb-2">
            ПРОКОФЬЕВ
          </div>
          <p className="text-zinc-500 text-sm">Искусство в каждой чашке.</p>
        </div>
        
        <div className="flex flex-col items-center sm:items-start gap-4">
          <h4 className="text-xs uppercase tracking-widest text-zinc-500 font-semibold mb-2">Контакты</h4>
          <a href="tel:+79990000000" className="text-zinc-300 hover:text-white transition-colors flex items-center justify-center sm:justify-start gap-2 text-sm font-medium w-fit">
            <Phone size={18} className="text-zinc-500" />
            +7 (999) 000-00-00
          </a>
          <a href="https://vk.com/prokofev.russia" target="_blank" rel="noreferrer" className="text-zinc-300 hover:text-[#0077FF] transition-colors flex items-center justify-center sm:justify-start gap-2 text-sm font-medium w-fit">
            <svg viewBox="0 0 24 24" width="18" height="18" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" strokeLinejoin="round"><path d="M12.9 2.5a1.86 1.86 0 0 0-1.8 0l-7.7 4.5A1.85 1.85 0 0 0 2.5 8.6v6.8a1.85 1.85 0 0 0 .9 1.6l7.7 4.5a1.86 1.86 0 0 0 1.8 0l7.7-4.5a1.85 1.85 0 0 0 .9-1.6V8.6a1.85 1.85 0 0 0-.9-1.6l-7.7-4.5Z"/><path d="M13.6 12a1.8 1.8 0 0 0 1.2-1.6c0-1-.8-1.9-1.8-1.9H10c-.6 0-1 .4-1 1v5c0 .6.4 1 1 1h2.4c1 0 1.8-.8 1.8-1.8a1.8 1.8 0 0 0-1.2-1.6c.4-.2.8-.7.8-1.2Z"/><path d="M11 10.5h1.5"/><path d="M11 13.5h1.5"/></svg>
            ВКонтакте
          </a>
        </div>

        <div className="flex flex-col items-center sm:items-start gap-4">
          <h4 className="text-xs uppercase tracking-widest text-zinc-500 font-semibold mb-2">Адрес</h4>
          <div className="flex items-start text-left gap-2 text-zinc-300 text-sm">
            <MapPin size={18} className="text-zinc-500 shrink-0 mt-0.5" />
            <span>г. Симферополь, <br/>ул. Прокофьева, 1</span>
          </div>
          <a href="https://yandex.com/maps/org/prokofyev/131090626273/?ll=33.349477%2C45.203916&z=16" target="_blank" rel="noreferrer" className="text-[#E44136] hover:text-[#ff5c52] transition-colors text-sm font-medium sm:ml-6">
            Открыть карту →
          </a>
        </div>

        <div className="flex flex-col items-center sm:items-start gap-4">
          <h4 className="text-xs uppercase tracking-widest text-zinc-500 font-semibold mb-2">Время работы</h4>
          <div className="flex items-start gap-2 text-zinc-300 text-sm">
            <Clock size={18} className="text-zinc-500 shrink-0 mt-0.5" />
            <span className="font-mono">08:00 — 22:00</span>
          </div>
          <span className="text-zinc-500 text-sm sm:ml-6">Без выходных</span>
        </div>
      </div>
      
      <div className="max-w-7xl mx-auto px-4 md:px-8 mt-16 pt-8 border-t border-white/10 flex items-center justify-center text-xs text-zinc-600 text-center">
        <p>© {new Date().getFullYear()} ПРОКОФЬЕВ. Все права защищены.</p>
      </div>
    </footer>
  );
}

function ScrollToTop() {
  const { scrollY } = useScroll();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    return scrollY.on('change', (latest) => {
      setIsVisible(latest > 500);
    });
  }, [scrollY]);

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.button
          initial={{ opacity: 0, scale: 0.5, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 20 }}
          whileHover={{ scale: 1.1 }}
          whileTap={{ scale: 0.9 }}
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-8 right-8 z-50 w-14 h-14 rounded-full bg-zinc-950 text-white shadow-[0_20px_40px_-15px_rgba(0,0,0,0.5)] flex items-center justify-center transition-colors"
        >
          <CaretUp size={24} weight="bold" />
        </motion.button>
      )}
    </AnimatePresence>
  );
}

export function App() {
  const location = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [location.pathname]);

  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === 'F12' ||
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'i')) ||
        (e.ctrlKey && e.shiftKey && (e.key === 'J' || e.key === 'j')) ||
        (e.ctrlKey && (e.key === 'U' || e.key === 'u'))
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  return (
    <div className="bg-[#f9fafb] selection:bg-[#E44136]/20 selection:text-[#E44136] min-h-screen font-sans antialiased text-zinc-950 overflow-x-hidden flex flex-col select-none">
      <Navbar />
      <main className="flex-1 flex flex-col">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Hero />} />
            <Route path="/menu" element={<MenuPage />} />
            <Route path="/contacts" element={<ContactsPage />} />
          </Routes>
        </AnimatePresence>
      </main>
      <Footer />
      <ScrollToTop />
    </div>
  );
}

export default App;