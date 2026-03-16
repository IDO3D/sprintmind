"use client";
import React, { useState, useEffect, useRef, useMemo } from 'react';
import { motion, AnimatePresence, useScroll, useTransform, useSpring } from 'framer-motion';
import { 
  ChevronRight, 
  Droplets, 
  Wind, 
  Package, 
  CheckCircle, 
  Filter, 
  ArrowRight,
  Layers,
  Sparkles,
  Zap,
  Globe,
  Utensils,
  Heart,
  Gift,
  Truck
} from 'lucide-react';

// --- DATA MODELS ---

const CAKE_COLLECTIONS = [
  {
    id: 'c1',
    name: "Strawberry Velvet Dream",
    category: "Signature Collection",
    tagline: "Soft Luxury Redefined",
    description: "A cloud-like sponge layered with fresh strawberry compote and our signature vanilla bean whipped cream.",
    color: "#dfefff",
    accent: "#569ec1",
    ingredients: ["Fresh strawberries", "Strawberry compote", "Whipped cream", "Vanilla extract"]
  },
  {
    id: 'c2',
    name: "70% Cocoa Noir",
    category: "Midnight Collection",
    tagline: "Deep Indulgence",
    description: "Rich, dense layers of 70% cacao sponge paired with salted homemade caramel and a crushed Oreo base.",
    color: "#fdf3d4",
    accent: "#227aa4",
    ingredients: ["70% cacao powder", "Homemade caramel", "Oreos", "Celtic salt"]
  },
  {
    id: 'c3',
    name: "Carrot Caramel Bliss",
    category: "Artisan Classic",
    tagline: "Spiced Perfection",
    description: "Freshly shredded carrots, warm cinnamon, and nutmeg, topped with a velvety cream cheese frosting and toasted graham crumbles.",
    color: "#caf0ff",
    accent: "#75bed6",
    ingredients: ["Fresh shredded carrots", "Cinnamon", "Cream Cheese", "Honey Maid Graham crackers"]
  },
  {
    id: 'c4',
    name: "Lemon Berry Glow",
    category: "Seasonal Bloom",
    tagline: "Zesty & Bright",
    description: "A bright citrus profile featuring our homemade lemon syrup and a medley of seasonal forest berries.",
    color: "#fdffdf",
    accent: "#569ec1",
    ingredients: ["Lemon syrup", "Seasonal berries", "Powdered sugar", "Unsalted Butter"]
  }
];

const INGREDIENT_DATA = [
  { name: "Flour", category: "Base", desc: "Premium stone-ground for structural integrity." },
  { name: "Eggs", category: "Base", desc: "Farm-fresh, pasture-raised consistency." },
  { name: "Unsalted Butter", category: "Base", desc: "High-fat European style for silkiness." },
  { name: "White sugar", category: "Base", desc: "Fine-grain sweetness." },
  { name: "Brown sugar", category: "Base", desc: "Molasses-rich depth." },
  { name: "Cinnamon", category: "Flavor", desc: "Single-origin aromatic spice." },
  { name: "Nutmeg", category: "Flavor", desc: "Freshly grated warmth." },
  { name: "Cloves", category: "Flavor", desc: "Intense spice profile." },
  { name: "Whole foods sprinkles", category: "Toppings", desc: "Natural colorant festive accents." },
  { name: "Fresh strawberries", category: "Flavor", desc: "Hand-picked seasonal sweetness." },
  { name: "Vanilla extract", category: "Flavor", desc: "Pure Madagascar bean infusion." },
  { name: "Baking powder", category: "Base", desc: "Reliable leavening agent." },
  { name: "Baking soda", category: "Base", desc: "Perfect pH balance for browning." },
  { name: "Fresh shredded carrots", category: "Flavor", desc: "Organic crunch and moisture." },
  { name: "70% cacao powder", category: "Flavor", desc: "Deep, bittersweet chocolate notes." },
  { name: "Honey Maid Graham crackers", category: "Base", desc: "The classic honey-sweetened crunch." },
  { name: "Oreos", category: "Toppings", desc: "Dark cocoa cookie contrast." },
  { name: "Cream Cheese", category: "Cream", desc: "Velvety smooth luxury base." },
  { name: "Heavy whipping cream", category: "Cream", desc: "High-density foam stability." },
  { name: "Lemon syrup", category: "Flavor", desc: "Zesty reduction of fresh citrus (water, cornstarch, fresh lemons, granulated sugar)." },
  { name: "Seasonal berries", category: "Toppings", desc: "Blueberries, strawberries, raspberries, blackberries." },
  { name: "Powdered sugar", category: "Base", desc: "Cloud-like finishing sweetness." },
  { name: "Celtic salt", category: "Flavor", desc: "Mineral-rich crystalline finish." },
  { name: "Homemade caramel", category: "Flavor", desc: "Slow-cooked salted butter, granulated sugar, and milk reduction." },
  { name: "Strawberry compote", category: "Flavor", desc: "Macerated fresh berry reduction." },
  { name: "Whipped cream", category: "Cream", desc: "Aerated luxury topping (heavy whipping cream, powdered sugar)." }
];

const PROCESS_STEPS = [
  { title: "Inspiration", desc: "Architecting flavor profiles with artistic and mathematical precision.", icon: <Layers className="w-8 h-8" />, bg: "#caf0ff" },
  { title: "Bake", desc: "Slow-batch baking at controlled temperatures for optimal moisture.", icon: <Zap className="w-8 h-8" />, bg: "#dfefff" },
  { title: "Decorate", desc: "Hand-piped elegance and structural frosting artistry.", icon: <Sparkles className="w-8 h-8" />, bg: "#fdf3d4" },
  { title: "Deliver", desc: "White-glove logistics ensuring your celebration arrives in pristine condition.", icon: <Truck className="w-8 h-8" />, bg: "#ace4ff" }
];

// --- COMPONENTS ---

const GlassCard = ({ children, className = "" }) => (
  <div className={`backdrop-blur-[20px] bg-white/10 border border-white/20 rounded-3xl overflow-hidden shadow-xl ${className}`}>
    {children}
  </div>
);

const SectionLabel = ({ children }) => (
  <motion.span 
    initial={{ opacity: 0, y: 10 }}
    whileInView={{ opacity: 1, y: 0 }}
    className="text-xs uppercase tracking-[0.4em] font-bold text-sky-600 mb-6 block"
  >
    {children}
  </motion.span>
);

const CustomCursor = () => {
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isHovering, setIsHovering] = useState(false);

  useEffect(() => {
    const handleMouseMove = (e) => setPosition({ x: e.clientX, y: e.clientY });
    const handleMouseOver = (e) => {
      if (e.target.tagName === 'BUTTON' || e.target.closest('button')) setIsHovering(true);
      else setIsHovering(false);
    };
    window.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('mouseover', handleMouseOver);
    return () => {
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('mouseover', handleMouseOver);
    };
  }, []);

  return (
    <motion.div 
      className="fixed top-0 left-0 w-8 h-8 border-2 border-sky-300 rounded-full pointer-events-none z-[9999] hidden lg:block"
      animate={{ 
        x: position.x - 16, 
        y: position.y - 16,
        scale: isHovering ? 2.5 : 1,
        backgroundColor: isHovering ? "rgba(148, 220, 255, 0.2)" : "transparent",
        borderColor: isHovering ? "#227aa4" : "#ace4ff"
      }}
      transition={{ type: 'spring', stiffness: 500, damping: 28 }}
    />
  );
};

export default function App() {
  const [brandMode, setBrandMode] = useState('luxury'); // 'luxury' | 'patisserie'
  const [activeFilter, setActiveFilter] = useState('All');
  const mainContainerRef = useRef(null);

  // Scroll logic for Hero
  const { scrollYProgress } = useScroll();
  const heroScale = useTransform(scrollYProgress, [0, 0.2], [1, 0.9]);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.2], [1, 0]);
  const heroY = useTransform(scrollYProgress, [0, 0.2], [0, -50]);

  const springConfig = { stiffness: 100, damping: 30 };

  const filteredIngredients = useMemo(() => {
    if (activeFilter === 'All') return INGREDIENT_DATA;
    return INGREDIENT_DATA.filter(item => item.category === activeFilter);
  }, [activeFilter]);

  const getTypographyClass = () => {
    return brandMode === 'luxury' 
      ? "font-serif tracking-tight font-medium italic" 
      : "font-sans uppercase tracking-widest font-black";
  };

  return (
    <div 
      ref={mainContainerRef}
      className={`min-h-screen bg-[#fcfdff] text-slate-800 overflow-x-hidden selection:bg-sky-100 selection:text-sky-900 transition-colors duration-1000`}
    >
      <CustomCursor />
      
      {/* Navigation */}
      <nav className="fixed top-0 w-full z-50 p-8 flex justify-between items-center pointer-events-none">
        <div className="flex gap-4 pointer-events-auto">
          <div className="px-6 py-2 flex items-center gap-2">
            <span className={`font-bold tracking-tighter text-2xl ${getTypographyClass()}`}>Shine <span className="text-sky-400">&</span> Sugar</span>
          </div>
        </div>
        
        <div className="flex gap-4 pointer-events-auto">
          <button 
            onClick={() => setBrandMode(brandMode === 'luxury' ? 'patisserie' : 'luxury')}
            className="group relative"
          >
            <GlassCard className="px-6 py-3 hover:bg-white/40 transition-all duration-300">
              <span className="text-[10px] font-bold uppercase tracking-[0.3em] flex items-center gap-3">
                <Sparkles className={`w-3 h-3 ${brandMode === 'luxury' ? 'text-sky-400' : 'text-slate-400'}`} />
                {brandMode === 'luxury' ? 'Modern Patisserie' : 'Soft Luxury'}
              </span>
            </GlassCard>
          </button>
        </div>
      </nav>

      {/* 1️⃣ CINEMATIC HERO */}
      <section className="relative h-screen flex items-center justify-center overflow-hidden bg-white">
        <div className="absolute inset-0 z-0">
          <div className="absolute inset-0 bg-gradient-to-b from-[#caf0ff]/30 to-white" />
          <motion.div 
            animate={{ 
              scale: [1, 1.1, 1],
              rotate: [0, 5, 0] 
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "easeInOut" }}
            className="absolute -top-1/4 -right-1/4 w-full h-full bg-[#fdf3d4] blur-[120px] rounded-full opacity-40" 
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, -5, 0] 
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut", delay: 2 }}
            className="absolute -bottom-1/4 -left-1/4 w-full h-full bg-[#dfefff] blur-[120px] rounded-full opacity-40" 
          />
        </div>

        <motion.div 
          style={{ scale: heroScale, opacity: heroOpacity, y: heroY }}
          className="relative z-10 text-center px-6 max-w-6xl"
        >
          <SectionLabel>Est. 2025 • Artisan Bakeries</SectionLabel>
          <motion.h1 
            className={`${getTypographyClass()} text-[clamp(2.5rem,9vw,9rem)] leading-[0.95] mb-12 text-slate-900`}
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ ...springConfig, delay: 0.3 }}
          >
            Where Elegance <br /> Meets Indulgence
          </motion.h1>
          <motion.p 
            className="text-[clamp(1.1rem,1.5vw,1.4rem)] text-slate-500 max-w-2xl mx-auto font-light leading-relaxed"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.7 }}
          >
            A flagship digital experience unveiling the signature handcrafted collections of Shine & Sugar.
          </motion.p>
        </motion.div>

        <motion.div 
          animate={{ y: [0, 15, 0] }}
          transition={{ duration: 2.5, repeat: Infinity }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2 opacity-30"
        >
          <div className="w-[1px] h-20 bg-slate-400" />
        </motion.div>
      </section>

      {/* 2️⃣ SIGNATURE CAKE COLLECTION */}
      {CAKE_COLLECTIONS.map((cake, idx) => (
        <section 
          key={cake.id}
          className="min-h-screen py-32 flex items-center relative overflow-hidden"
          style={{ backgroundColor: cake.color }}
        >
          <div className="max-w-[1400px] mx-auto px-6 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-20 items-center">
            <motion.div 
              initial={{ opacity: 0, x: idx % 2 === 0 ? -40 : 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              className={idx % 2 === 0 ? "order-1" : "order-1 lg:order-2"}
            >
              <SectionLabel>{cake.category}</SectionLabel>
              <h2 className={`${getTypographyClass()} text-[clamp(2.5rem,5.5vw,5.5rem)] leading-[1.1] mb-8 text-slate-900`}>
                {cake.name}
              </h2>
              <p className="text-xl text-slate-600 mb-10 leading-relaxed font-light">
                {cake.description}
              </p>
              
              <div className="flex flex-wrap gap-4 mb-14">
                {cake.ingredients.map(ing => (
                  <span key={ing} className="bg-white/50 backdrop-blur-md px-5 py-2 rounded-2xl text-xs font-bold tracking-widest text-slate-500 border border-white/40">
                    {ing}
                  </span>
                ))}
              </div>

              <motion.button 
                whileHover={{ scale: 1.02, y: -5 }}
                whileTap={{ scale: 0.98 }}
                className="px-12 py-6 rounded-2xl text-white font-bold text-sm tracking-[0.2em] uppercase shadow-2xl transition-all duration-500"
                style={{ backgroundColor: cake.accent }}
              >
                Explore This Cake
              </motion.button>
            </motion.div>

            <motion.div 
              className={`relative h-[600px] flex items-center justify-center ${idx % 2 === 0 ? "order-2" : "order-2 lg:order-1"}`}
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
            >
              <div className="w-full max-w-md aspect-[4/5] rounded-[4rem] relative overflow-hidden shadow-[0_50px_100px_-20px_rgba(0,0,0,0.1)] group">
                 <div className="absolute inset-0 bg-gradient-to-tr from-white to-transparent opacity-60 z-10" />
                 <div className="absolute inset-0 bg-white/20 group-hover:scale-110 transition-transform duration-1000 ease-out" />
                 <div className="absolute inset-0 flex flex-col items-center justify-center p-12 text-center">
                    <div className="w-32 h-32 mb-8 rounded-full bg-white/40 flex items-center justify-center">
                       <Utensils className="w-12 h-12 text-white opacity-40" />
                    </div>
                    <span className="text-xs font-bold tracking-[0.4em] uppercase opacity-30">Artisan Masterpiece</span>
                 </div>
              </div>
              
              {/* Accents */}
              <motion.div 
                animate={{ y: [0, -15, 0], rotate: [0, 2, 0] }} 
                transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
                className="absolute top-10 right-0 lg:-right-10 z-20"
              >
                <GlassCard className="p-6 px-8 flex items-center gap-4 bg-white/50">
                  <Heart className="w-4 h-4 text-sky-400 fill-sky-400" />
                  <span className="text-[10px] font-black uppercase tracking-[0.2em]">Signature Choice</span>
                </GlassCard>
              </motion.div>
            </motion.div>
          </div>
        </section>
      ))}

      {/* 3️⃣ CAKE GRID */}
      <section className="py-40 bg-white">
        <div className="max-w-[1400px] mx-auto px-6 lg:px-12">
          <div className="mb-24 text-center">
            <SectionLabel>The Collection</SectionLabel>
            <h3 className={`${getTypographyClass()} text-5xl md:text-7xl mb-8`}>Artisan Selection</h3>
            <p className="text-slate-400 max-w-xl mx-auto font-light">Browse our complete catalogue of handcrafted celebration cakes, designed for moments that shine.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
            {[...CAKE_COLLECTIONS, ...CAKE_COLLECTIONS].slice(0, 6).map((cake, i) => (
              <motion.div 
                key={`${cake.id}-${i}`}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                style={{ transformStyle: 'preserve-3d' }}
                whileHover={{ rotateY: 8, rotateX: -4, y: -15 }}
                className="group cursor-pointer"
              >
                <div className="aspect-[1/1.2] rounded-[3rem] bg-slate-50 overflow-hidden mb-8 relative border border-slate-100 shadow-sm group-hover:shadow-2xl transition-all duration-500">
                  <div className="absolute inset-0 bg-gradient-to-br from-slate-100 to-white" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-white/80 shadow-inner flex items-center justify-center opacity-0 group-hover:opacity-100 scale-50 group-hover:scale-100 transition-all duration-500">
                       <ChevronRight className="w-6 h-6 text-sky-400" />
                    </div>
                  </div>
                  {/* Glass slide-in */}
                  <div className="absolute bottom-0 inset-x-0 p-8 translate-y-full group-hover:translate-y-0 transition-transform duration-700 ease-out">
                     <GlassCard className="p-6 flex justify-between items-center bg-white/60">
                        <span className="font-bold text-xs uppercase tracking-widest">Reserve Cake</span>
                        <ArrowRight className="w-4 h-4" />
                     </GlassCard>
                  </div>
                </div>
                <div className="flex justify-between items-end px-4">
                  <div>
                    <span className="text-[10px] font-bold text-sky-500 uppercase tracking-widest mb-2 block">{cake.category}</span>
                    <h4 className="font-bold text-2xl tracking-tight">{cake.name}</h4>
                  </div>
                  <span className="font-serif italic text-slate-400">from $85</span>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* 4️⃣ INFINITE LUXURY RIBBON */}
      <div className="bg-sky-50 py-16 overflow-hidden relative border-y border-sky-100">
        <motion.div 
          className="flex whitespace-nowrap"
          animate={{ x: ["0%", "-50%"] }}
          transition={{ duration: 40, repeat: Infinity, ease: "linear" }}
        >
          {[1, 2, 3, 4].map(n => (
            <div key={n} className="flex items-center">
              <span className="text-sky-300 text-6xl md:text-8xl font-black uppercase tracking-tighter mx-16 opacity-30">Shine & Sugar</span>
              <span className="text-sky-600 text-6xl md:text-8xl font-black uppercase tracking-tighter mx-16 italic font-serif">Handcrafted</span>
              <span className="text-sky-300 text-6xl md:text-8xl font-black uppercase tracking-tighter mx-16 opacity-30">Celebrations</span>
              <span className="text-sky-600 text-6xl md:text-8xl font-black uppercase tracking-tighter mx-16">Custom Orders</span>
              <span className="text-sky-300 text-6xl md:text-8xl font-black uppercase tracking-tighter mx-16 opacity-30">Fresh Daily</span>
              <span className="text-sky-600 text-6xl md:text-8xl font-black uppercase tracking-tighter mx-16 italic font-serif">Premium</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* 5️⃣ OUR PROCESS */}
      <section className="relative h-[400vh] bg-white">
        <div className="sticky top-0 h-screen w-full flex items-center justify-center overflow-hidden">
          <ProcessScrollTracker />
        </div>
      </section>

      {/* 6️⃣ INGREDIENT TRANSPARENCY EXPERIENCE */}
      <section className="py-40 px-6 lg:px-12 bg-[#fcfdff]">
        <div className="max-w-[1400px] mx-auto">
          <div className="text-center mb-24">
            <SectionLabel>Full Disclosure</SectionLabel>
            <h3 className={`${getTypographyClass()} text-6xl md:text-8xl mb-8`}>Pure Elements</h3>
            <div className="flex flex-wrap justify-center gap-3 mt-12">
              {['All', 'Base', 'Flavor', 'Cream', 'Toppings'].map(cat => (
                <button 
                  key={cat}
                  onClick={() => setActiveFilter(cat)}
                  className={`px-10 py-4 rounded-2xl text-[10px] uppercase tracking-[0.2em] font-bold transition-all duration-500 ${activeFilter === cat ? 'bg-sky-500 text-white shadow-xl shadow-sky-200' : 'bg-white text-slate-400 hover:text-sky-500 border border-slate-100'}`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <motion.div 
            layout
            className="columns-1 md:columns-2 lg:columns-4 gap-8 space-y-8"
          >
            <AnimatePresence mode="popLayout">
              {filteredIngredients.map((ing) => (
                <motion.div 
                  key={ing.name}
                  layout
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ duration: 0.5, ease: "circOut" }}
                  className="break-inside-avoid"
                >
                  <div className="p-10 rounded-[2.5rem] bg-white border border-slate-50 hover:border-sky-100 hover:shadow-2xl hover:-translate-y-2 transition-all duration-500 group">
                    <div className="flex justify-between items-start mb-8">
                      <div className="p-3 rounded-2xl bg-sky-50 text-sky-400 group-hover:scale-110 transition-transform duration-500">
                        {ing.category === 'Base' && <Package className="w-5 h-5" />}
                        {ing.category === 'Cream' && <Droplets className="w-5 h-5" />}
                        {ing.category === 'Flavor' && <Wind className="w-5 h-5" />}
                        {ing.category === 'Toppings' && <Sparkles className="w-5 h-5" />}
                      </div>
                      <span className="text-[9px] uppercase tracking-[0.3em] font-black text-slate-300">{ing.category}</span>
                    </div>
                    <h5 className="text-xl font-bold mb-4 group-hover:text-sky-600 transition-colors">{ing.name}</h5>
                    <p className="text-slate-400 text-sm leading-relaxed font-light">{ing.desc}</p>
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        </div>
      </section>

      {/* 7️⃣ FINAL CTA SECTION */}
      <section className="py-40 bg-white relative overflow-hidden">
         <div className="absolute inset-0 bg-gradient-to-b from-transparent to-sky-50/50" />
         <div className="max-w-4xl mx-auto px-6 text-center relative z-10">
            <motion.div 
               initial={{ opacity: 0, scale: 0.9 }}
               whileInView={{ opacity: 1, scale: 1 }}
               viewport={{ once: true }}
            >
               <SectionLabel>Your Celebration Awaits</SectionLabel>
               <h2 className={`${getTypographyClass()} text-6xl md:text-9xl mb-12`}>Ready to Shine?</h2>
               <p className="text-xl text-slate-400 mb-16 font-light">Custom bookings for weddings, gala events, and intimate celebrations.</p>
               <motion.button 
                  whileHover={{ scale: 1.05, boxShadow: "0 20px 40px rgba(148, 220, 255, 0.4)" }}
                  whileTap={{ scale: 0.95 }}
                  className="px-16 py-8 bg-sky-500 text-white rounded-3xl font-bold uppercase tracking-[0.3em] text-sm shadow-2xl transition-all duration-500"
               >
                  Order Your Cake
               </motion.button>
            </motion.div>
         </div>
      </section>

      {/* 8️⃣ FOOTER */}
      <footer className="py-32 bg-white border-t border-slate-50 text-center relative">
        <div className="max-w-[1400px] mx-auto px-6">
          <div className="mb-20">
            <h4 className={`${getTypographyClass()} text-4xl mb-6`}>Shine <span className="text-sky-400">&</span> Sugar</h4>
            <p className="text-slate-400 font-light tracking-wide">Elegance in every slice. Handcrafted in our artisan atelier.</p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-16 mb-20 text-[10px] font-bold uppercase tracking-[0.4em] text-slate-400">
            <a href="#" className="hover:text-sky-500 transition-colors">Atelier</a>
            <a href="#" className="hover:text-sky-500 transition-colors">Journal</a>
            <a href="#" className="hover:text-sky-500 transition-colors">Inspiration</a>
            <a href="#" className="hover:text-sky-500 transition-colors">Inquiries</a>
          </div>
          
          <div className="flex justify-center gap-6 mb-12">
             <div className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-300 hover:text-sky-400 hover:border-sky-100 cursor-pointer transition-all"><Globe className="w-4 h-4" /></div>
             <div className="w-10 h-10 rounded-full border border-slate-100 flex items-center justify-center text-slate-300 hover:text-sky-400 hover:border-sky-100 cursor-pointer transition-all"><Sparkles className="w-4 h-4" /></div>
          </div>
          
          <p className="text-[10px] text-slate-200 font-bold uppercase tracking-[0.5em]">© 2025 SHINE & SUGAR. ARCHITECTED FOR CELEBRATION.</p>
        </div>
      </footer>
    </div>
  );
}

// Sub-component for sticky scroll process
function ProcessScrollTracker() {
  const { scrollYProgress } = useScroll();
  const stepIndex = useTransform(scrollYProgress, [0, 0.25, 0.5, 0.75, 1], [0, 0, 1, 2, 3]);
  const [currentStep, setCurrentStep] = useState(0);
  
  useEffect(() => {
    return stepIndex.onChange(latest => {
      const idx = Math.round(latest);
      if (idx !== currentStep) setCurrentStep(idx);
    });
  }, [currentStep]);

  const step = PROCESS_STEPS[currentStep] || PROCESS_STEPS[0];

  return (
    <div className="relative w-full max-w-7xl h-[700px] flex items-center justify-center p-6 lg:p-12">
      <motion.div 
        className="absolute inset-0 rounded-[5rem] transition-colors duration-1000 shadow-inner"
        style={{ backgroundColor: step.bg }}
      />
      
      <div className="relative z-10 grid grid-cols-1 lg:grid-cols-2 gap-20 p-12 lg:p-32 items-center">
        <div className="space-y-10">
          <motion.div 
            key={currentStep + "icon"}
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="w-24 h-24 bg-white rounded-[2rem] flex items-center justify-center text-sky-400 shadow-xl"
          >
            {step.icon}
          </motion.div>
          
          <div className="space-y-6">
            <motion.h4 
              key={currentStep + "title"}
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              className="text-7xl font-black uppercase tracking-tighter text-slate-900"
            >
              {step.title}
            </motion.h4>
            <motion.p 
              key={currentStep + "desc"}
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: 0.1 }}
              className="text-2xl text-slate-600 max-w-md font-light leading-relaxed"
            >
              {step.desc}
            </motion.p>
          </div>

          <div className="flex gap-3">
            {PROCESS_STEPS.map((_, i) => (
              <div 
                key={i} 
                className={`h-2 rounded-full transition-all duration-700 ${i === currentStep ? 'w-20 bg-sky-500' : 'w-6 bg-white/50'}`} 
              />
            ))}
          </div>
        </div>

        <div className="hidden lg:flex justify-center">
           <motion.div 
             key={currentStep + "vis"}
             initial={{ rotate: -15, scale: 0.8, opacity: 0 }}
             animate={{ rotate: 0, scale: 1, opacity: 1 }}
             className="w-full aspect-square max-w-[500px]"
           >
              <GlassCard className="w-full h-full flex items-center justify-center bg-white/20 border-white/40">
                 <div className="p-20 border-2 border-dashed border-white/30 rounded-full animate-[spin_40s_linear_infinite]">
                    <div className="w-24 h-24 bg-white rounded-full flex items-center justify-center text-sky-400 shadow-2xl">
                       <CheckCircle className="w-10 h-10" />
                    </div>
                 </div>
              </GlassCard>
           </motion.div>
        </div>
      </div>
    </div>
  );
}