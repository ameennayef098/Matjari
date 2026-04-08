import { useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Users, Trophy, Clock, Search, Zap, Gamepad2 } from 'lucide-react';
import { GAMES_CATALOG, DIFFICULTY_COLORS, CATEGORY_ICONS } from '@arabic-games/shared';

const CATEGORIES = [
  { id: 'all', label: 'الكل' },
  { id: 'cards', label: 'ألعاب ورق' },
  { id: 'social', label: 'غموض واجتماعي' },
  { id: 'words', label: 'كلمات وذكاء' },
  { id: 'puzzle', label: 'ألغاز' },
];

export default function App() {
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const filteredGames = useMemo(() => {
    return GAMES_CATALOG.filter(game => {
      const matchesCategory = filter === 'all' || game.category === filter;
      const matchesSearch = game.nameAr.includes(searchTerm) || game.name.includes(searchTerm);
      return matchesCategory && matchesSearch;
    });
  }, [filter, searchTerm]);

  const handleQuickJoin = () => {
    // منطق اللعب السريع - سيتم تنفيذه لاحقًا
    alert('جاري البحث عن غرفة متاحة...');
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 p-4 md:p-6 transition-colors duration-300" dir="rtl">
      {/* رأس الصفحة */}
      <header className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row justify-between items-center gap-4">
        <div className="flex items-center gap-3">
          <Gamepad2 size={40} className="text-emerald-500" />
          <div>
            <h1 className="text-3xl font-bold">منصة الألعاب العربية</h1>
            <p className="text-slate-500 dark:text-slate-400 text-sm">العب مع أصدقائك أو تحدى لاعبين من جميع أنحاء العالم</p>
          </div>
        </div>
        
        <button 
          onClick={handleQuickJoin}
          className="btn-primary flex items-center gap-2"
        >
          <Zap size={20} />
          لعب سريع
        </button>
      </header>

      {/* شريط البحث والفلترة */}
      <div className="max-w-7xl mx-auto mb-8 flex flex-col md:flex-row gap-4">
        <div className="relative flex-1">
          <Search className="absolute right-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
          <input 
            type="text" 
            placeholder="ابحث عن لعبة..." 
            className="w-full pr-10 pl-4 py-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:ring-2 focus:ring-emerald-500 outline-none transition-all"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex gap-2 overflow-x-auto pb-2 md:pb-0">
          {CATEGORIES.map(cat => (
            <button
              key={cat.id}
              onClick={() => setFilter(cat.id)}
              className={`px-4 py-2 rounded-lg whitespace-nowrap font-medium transition-all ${
                filter === cat.id 
                  ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900' 
                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      {/* شبكة الألعاب */}
      <main className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        <AnimatePresence>
          {filteredGames.map((game) => (
            <motion.div
              key={game.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9 }}
              layout
              className="animate-fade-in"
            >
              <div className="bg-white dark:bg-slate-800 rounded-xl shadow-md overflow-hidden cursor-pointer hover:shadow-xl transition-shadow group">
                <div className="relative h-40 bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center">
                  <span className="text-6xl">{CATEGORY_ICONS[game.category]}</span>
                  {game.isPopular && (
                    <div className="absolute top-2 left-2 bg-yellow-500 text-white px-2 py-1 rounded-full text-xs font-bold flex items-center gap-1">
                      <Trophy size={12} />
                      شعبي
                    </div>
                  )}
                </div>
                <div className="p-4">
                  <h3 className="font-bold text-lg mb-2">{game.nameAr}</h3>
                  <p className="text-sm text-slate-500 dark:text-slate-400 mb-3 line-clamp-2">
                    {game.descriptionAr}
                  </p>
                  <div className="flex items-center justify-between text-sm">
                    <div className="flex items-center gap-2 text-slate-500 dark:text-slate-400">
                      <Users size={16} />
                      <span>{game.minPlayers}-{game.maxPlayers}</span>
                    </div>
                    <div className={`px-2 py-1 rounded-full text-xs text-white ${DIFFICULTY_COLORS[game.difficulty]}`}>
                      {game.difficulty === 'easy' && 'سهل'}
                      {game.difficulty === 'medium' && 'متوسط'}
                      {game.difficulty === 'hard' && 'صعب'}
                      {game.difficulty === 'expert' && 'خبير'}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </AnimatePresence>
      </main>

      {/* تذييل الصفحة */}
      <footer className="max-w-7xl mx-auto mt-12 pt-8 border-t border-slate-200 dark:border-slate-700 text-center text-slate-500 dark:text-slate-400">
        <p>© 2025 منصة الألعاب العربية. جميع الحقوق محفوظة.</p>
      </footer>
    </div>
  );
}
