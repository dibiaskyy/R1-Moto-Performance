import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bike,
  CheckCircle2,
  ShoppingBag,
  Sparkles,
  Send,
  Bot,
  User,
  RotateCcw,
  AlertTriangle,
  HelpCircle,
  Check,
  Zap,
  Maximize2,
  Minimize2,
  Wrench,
  ChevronRight
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { askFitmentAI, R1_FITMENT_CATALOG } from '../utils/fitmentAI';

const QUICK_MOTORS = [
  { label: 'Yamaha Aerox 155', query: 'Anong compatible parts sa Yamaha Aerox 155?' },
  { label: 'Yamaha NMAX 155', query: 'Anong compatible parts sa Yamaha NMAX 155?' },
  { label: 'Honda Click 125/150/160', query: 'Anong compatible parts sa Honda Click 125?' },
  { label: 'Honda PCX 160', query: 'Anong compatible parts sa Honda PCX 160?' },
  { label: 'Honda ADV 150/160', query: 'Anong compatible parts sa Honda ADV 160?' },
  { label: 'Yamaha Mio M3 / Sporty', query: 'Anong compatible parts sa Yamaha Mio M3?' }
];

const POPULAR_PROMPTS = [
  'Pwede ba pulley set sa Aerox 155 ko?',
  'Is R1 Brake Pad compatible with Click 125?',
  'Kasya ba Click 125 pulley sa NMAX 155?',
  'Magkano bola / flyball ng NMAX?',
  'Pwede ba clutch bell ng Yamaha sa Mio Fazzio?',
  'Center spring compatible ba sa lahat ng scooter?'
];

export default function CompatibilityPage() {
  const [selectedUnit, setSelectedUnit] = useState('aerox-155');
  const { addToCart, buyNow, totalCount, setIsCartOpen } = useCart();
  const navigate = useNavigate();

  // Optional live catalog sync (falls back to R1_FITMENT_CATALOG)
  const [catalogProducts, setCatalogProducts] = useState(R1_FITMENT_CATALOG);

  useEffect(() => {
    fetch('http://127.0.0.1:8000/api/v1/products')
      .then((res) => res.json())
      .then((data) => {
        if (data && data.data && data.data.length > 0) {
          const merged = R1_FITMENT_CATALOG.map((baseItem) => {
            const match = data.data.find(
              (apiItem) =>
                apiItem.sku === baseItem.partNumber ||
                apiItem.name.toLowerCase() === baseItem.name.toLowerCase()
            );
            if (!match) return baseItem;
            const livePrice = Number(match.retail_price || match.suggested_retail_price || baseItem.priceNum);
            return {
              ...baseItem,
              priceNum: livePrice,
              price: `₱${livePrice.toLocaleString()}`
            };
          });
          setCatalogProducts(merged);
        }
      })
      .catch(() => {});
  }, []);

  // Ask AI Chat State
  const initialGreeting = {
    id: 'welcome',
    sender: 'ai',
    status: 'compatible',
    reply:
      'Kamusta, Rider! Ask me anything about R1 Moto parts fitment in English, Tagalog, or Taglish. Halimbawa: "Pwede ba ang pulley set sa Aerox 155 ko?" or "Is brake pad compatible with Click 125?"',
    products: [],
    suggestions: [
      'Pwede ba pulley set sa Aerox 155 ko?',
      'Is R1 Brake Pad compatible with Click 125?',
      'Kasya ba Click 125 pulley sa NMAX?',
      'Magkano bola / flyball ng NMAX 155?'
    ]
  };

  const [messages, setMessages] = useState([initialGreeting]);
  const [aiInput, setAiInput] = useState('');
  const [isThinking, setIsThinking] = useState(false);
  const [addedSku, setAddedSku] = useState(null);
  const [isAiFullScreen, setIsAiFullScreen] = useState(false);
  const chatScrollRef = useRef(null);
  const inputRef = useRef(null);

  // Scroll chat to bottom smoothly on new messages
  useEffect(() => {
    if (chatScrollRef.current) {
      chatScrollRef.current.scrollTop = chatScrollRef.current.scrollHeight;
    }
  }, [messages, isThinking, isAiFullScreen]);

  // Close Full Screen on Escape and lock body scroll cleanly
  useEffect(() => {
    if (!isAiFullScreen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsAiFullScreen(false);
    };
    window.addEventListener('keydown', onKeyDown);

    // Focus input when entering full screen
    setTimeout(() => inputRef.current?.focus(), 60);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [isAiFullScreen]);

  const sendQuestion = (questionText) => {
    const trimmed = (questionText || aiInput).trim();
    if (!trimmed) return;

    const userMsg = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: trimmed
    };

    setMessages((prev) => [...prev, userMsg]);
    setAiInput('');
    setIsThinking(true);

    setTimeout(() => {
      const aiResult = askFitmentAI(trimmed, catalogProducts);
      const aiMsg = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        ...aiResult
      };
      setMessages((prev) => [...prev, aiMsg]);
      setIsThinking(false);
    }, 200);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    sendQuestion(aiInput);
  };

  const handleResetChat = () => {
    setMessages([initialGreeting]);
    setAiInput('');
  };

  const handleAICartAdd = (prod) => {
    addToCart(prod, 1);
    setAddedSku(prod.partNumber);
    setTimeout(() => setAddedSku(null), 1500);
  };

  const handleAIBuyNow = (prod) => {
    setIsAiFullScreen(false);
    buyNow(prod, 1);
    navigate('/checkout');
  };

  const scooterBikes = [
    {
      id: 'aerox-155',
      name: 'Yamaha Aerox 155',
      series: 'V1 & V2 (2017 – Present)',
      engine: '155cc 4-Valve Liquid-Cooled VVA',
      description: 'Sport racing scooter platform with high-RPM variable valve actuation.',
      compatibleParts: [
        { name: 'R1 Pulley Set (NMAX / Aerox 155)', type: 'CVT Variator', status: 'Direct Bolt-On', image: '/images/products/pulley-set.png', price: '₱2,700', priceNum: 2700, id: 2, partNumber: 'R1-PULLEY-Y-NMAX', model: 'Yamaha Aerox 155' },
        { name: 'R1 Clutch Bell (Yamaha All Models)', type: 'Clutch System', status: 'Direct Bolt-On', image: '/images/products/bell.png', price: '₱1,700', priceNum: 1700, id: 6, partNumber: 'R1-BELL-YAMAHA', model: 'Yamaha Aerox 155' },
        { name: 'R1 Clutch Lining Assembly (Yamaha All Models)', type: 'Clutch System', status: 'Direct Bolt-On', image: '/images/products/clutch-lining.png', price: '₱1,700', priceNum: 1700, id: 8, partNumber: 'R1-LINING-YAMAHA', model: 'Yamaha Aerox 155' },
        { name: 'R1 Roller Ball Weights (Nmax / Aerox)', type: 'CVT Tuning', status: 'Optimal Weight', image: '/images/products/flyball.png', price: '₱350', priceNum: 350, id: 9, partNumber: 'R1-ROLLER-NMAX', model: 'Yamaha Aerox 155' },
        { name: 'R1 Brake Pads (NMAX / Aerox 155)', type: 'Braking', status: 'Direct Bolt-On', image: '/images/products/brakepad.png', price: '₱350', priceNum: 350, id: 18, partNumber: 'R1-PAD-Y-NMAX-AEROX', model: 'Yamaha Aerox 155' }
      ]
    },
    {
      id: 'nmax-155',
      name: 'Yamaha NMAX 155',
      series: 'V1 & V2 (2015 – Present)',
      engine: '155cc BlueCore 4-Valve VVA',
      description: 'Long-haul touring scooter requiring smooth downshifting and thermal stability.',
      compatibleParts: [
        { name: 'R1 Pulley Set (NMAX / Aerox 155)', type: 'CVT Variator', status: 'Direct Bolt-On', image: '/images/products/pulley-set.png', price: '₱2,700', priceNum: 2700, id: 2, partNumber: 'R1-PULLEY-Y-NMAX', model: 'Yamaha NMAX 155' },
        { name: 'R1 Clutch Bell (Yamaha All Models)', type: 'Clutch System', status: 'Direct Bolt-On', image: '/images/products/bell.png', price: '₱1,700', priceNum: 1700, id: 6, partNumber: 'R1-BELL-YAMAHA', model: 'Yamaha NMAX 155' },
        { name: 'R1 Torque Drive (NMAX 155)', type: 'CVT Transmission', status: 'Direct Bolt-On', image: '/images/products/torque-drive.png', price: '₱7,500', priceNum: 7500, id: 24, partNumber: 'R1-TD-Y-NMAX155', model: 'Yamaha NMAX 155' },
        { name: 'R1 Roller Ball Weights (Nmax)', type: 'CVT Tuning', status: 'Optimal Weight', image: '/images/products/flyball.png', price: '₱350', priceNum: 350, id: 9, partNumber: 'R1-ROLLER-NMAX', model: 'Yamaha NMAX 155' },
        { name: 'R1 Brake Pads (NMAX / Aerox 155)', type: 'Braking', status: 'Direct Bolt-On', image: '/images/products/brakepad.png', price: '₱350', priceNum: 350, id: 18, partNumber: 'R1-PAD-Y-NMAX-AEROX', model: 'Yamaha NMAX 155' }
      ]
    },
    {
      id: 'click-125-150',
      name: 'Honda Click 125i / 150i / 160',
      series: 'Game Changer (2018 – Present)',
      engine: '125cc / 150cc / 157cc eSP / eSP+',
      description: 'The Philippines top daily commuter scooter platform demanding rapid stop-and-go acceleration.',
      compatibleParts: [
        { name: 'R1 Pulley Set (Click 125)', type: 'CVT Variator', status: 'Direct Bolt-On', image: '/images/products/pulley-set.png', price: '₱2,000', priceNum: 2000, id: 1, partNumber: 'R1-PULLEY-Y-CLK', model: 'Honda Click 125' },
        { name: 'R1 Clutch Bell (Honda All Models)', type: 'Clutch System', status: 'Anti-Shudder Fit', image: '/images/products/bell.png', price: '₱1,700', priceNum: 1700, id: 5, partNumber: 'R1-BELL-HONDA', model: 'Honda Click' },
        { name: 'R1 Clutch Lining Assembly (Honda All Models)', type: 'Clutch System', status: 'Direct Bolt-On', image: '/images/products/clutch-lining.png', price: '₱1,700', priceNum: 1700, id: 7, partNumber: 'R1-LINING-HONDA', model: 'Honda Click' },
        { name: 'R1 Roller Ball Weights (Honda)', type: 'CVT Tuning', status: 'Optimal Weight', image: '/images/products/flyball.png', price: '₱350', priceNum: 350, id: 10, partNumber: 'R1-ROLLER-HONDA', model: 'Honda Click' },
        { name: 'R1 Brake Pads (Click / Beat)', type: 'Braking', status: 'Direct Bolt-On', image: '/images/products/brakepad.png', price: '₱350', priceNum: 350, id: 17, partNumber: 'R1-PAD-H-CLICK-BEAT', model: 'Honda Click' }
      ]
    },
    {
      id: 'pcx-adv-160',
      name: 'Honda PCX 160 / ADV 160',
      series: '4-Valve eSP+ Platform (2021 – Present)',
      engine: '157cc 4-Valve Liquid-Cooled eSP+',
      description: 'Modern maxi-scooter with advanced valvetrain and wide-range variator geometry.',
      compatibleParts: [
        { name: 'R1 Pulley Set (PCX / ADV 160)', type: 'CVT Variator', status: 'Direct Bolt-On', image: '/images/products/pulley-set.png', price: '₱2,700', priceNum: 2700, id: 3, partNumber: 'R1-PULLEY-H-PCX', model: 'Honda PCX / ADV 160' },
        { name: 'R1 Clutch Bell (Honda All Models)', type: 'Clutch System', status: 'Direct Bolt-On', image: '/images/products/bell.png', price: '₱1,700', priceNum: 1700, id: 5, partNumber: 'R1-BELL-HONDA', model: 'Honda PCX / ADV 160' },
        { name: 'R1 Torque Drive (ADV 160)', type: 'CVT Variator', status: 'Direct Bolt-On', image: '/images/products/torque-drive.png', price: '₱7,500', priceNum: 7500, id: 20, partNumber: 'R1-TD-H-ADV160', model: 'Honda ADV 160' },
        { name: 'R1 Torque Drive (PCX 160)', type: 'CVT Variator', status: 'Direct Bolt-On', image: '/images/products/torque-drive.png', price: '₱7,500', priceNum: 7500, id: 22, partNumber: 'R1-TD-H-PCX160', model: 'Honda PCX 160' },
        { name: 'R1 Brake Pads (ADV / PCX)', type: 'Braking', status: 'Direct Bolt-On', image: '/images/products/brakepad.png', price: '₱350', priceNum: 350, id: 16, partNumber: 'R1-PAD-H-ADV-PCX', model: 'Honda ADV / PCX' }
      ]
    }
  ];

  const currentBike = scooterBikes.find((b) => b.id === selectedUnit) || scooterBikes[0];

  const getStatusBadgeStyle = (status) => {
    switch (status) {
      case 'compatible':
        return {
          wrap: 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400',
          icon: <CheckCircle2 size={12} />
        };
      case 'not-compatible':
        return {
          wrap: 'bg-rose-500/15 border-rose-500/30 text-rose-400',
          icon: <AlertTriangle size={12} />
        };
      default:
        return {
          wrap: 'bg-amber-500/15 border-amber-500/30 text-amber-400',
          icon: <HelpCircle size={12} />
        };
    }
  };

  // Shared Chat Messages Feed JSX
  const renderChatFeed = () => (
    <div
      ref={chatScrollRef}
      className={`overflow-y-auto px-4 sm:px-7 py-5 space-y-5 ${
        isAiFullScreen ? 'flex-1 min-h-0' : 'max-h-[430px] bg-[#08080c]/80'
      }`}
    >
      <div className={isAiFullScreen ? 'max-w-4xl mx-auto space-y-5' : 'space-y-5'}>
        {messages.map((msg) => {
          if (msg.sender === 'user') {
            return (
              <div key={msg.id} className="flex justify-end items-start space-x-2.5">
                <div className="max-w-lg px-4 py-2.5 rounded-2xl rounded-tr-sm bg-gradient-to-br from-rose-600 to-rose-700 text-white text-xs sm:text-sm font-medium shadow-lg shadow-rose-950/30">
                  {msg.text}
                </div>
                <div className="w-8 h-8 rounded-full bg-white/10 border border-white/15 flex items-center justify-center text-neutral-200 shrink-0">
                  <User size={14} />
                </div>
              </div>
            );
          }

          const badgeMeta = getStatusBadgeStyle(msg.status);

          return (
            <div key={msg.id} className="flex items-start space-x-3">
              <div className="w-8 h-8 rounded-full bg-rose-600/20 border border-rose-500/40 flex items-center justify-center text-rose-400 shrink-0 mt-0.5 shadow-inner">
                <Bot size={15} />
              </div>

              <div className="flex-1 min-w-0 max-w-3xl space-y-2.5">
                <div className="p-4 sm:p-5 rounded-2xl rounded-tl-sm bg-[#121219] border border-white/[0.09] shadow-md space-y-3">
                  {msg.badge && (
                    <div
                      className={`inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono font-bold uppercase ${badgeMeta.wrap}`}
                    >
                      {badgeMeta.icon}
                      <span>{msg.badge}</span>
                    </div>
                  )}

                  <p className="text-xs sm:text-sm text-neutral-100 leading-relaxed">{msg.reply}</p>

                  {msg.products && msg.products.length > 0 && (
                    <div
                      className={`grid gap-3 pt-1 ${
                        isAiFullScreen ? 'grid-cols-1 md:grid-cols-2' : 'grid-cols-1 sm:grid-cols-2'
                      }`}
                    >
                      {msg.products.map((prod) => (
                        <div
                          key={prod.partNumber || prod.id}
                          className="p-3.5 rounded-xl bg-[#09090d] border border-white/10 hover:border-rose-500/45 transition-all flex flex-col justify-between gap-3 group"
                        >
                          <div className="flex items-center space-x-3">
                            <div className="w-16 h-16 rounded-xl bg-white/[0.03] border border-white/10 p-1.5 flex items-center justify-center shrink-0">
                              <img
                                src={prod.image}
                                alt={prod.name}
                                className="max-w-full max-h-full object-contain group-hover:scale-105 transition-transform"
                              />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="text-xs font-bold text-white leading-snug line-clamp-2">
                                {prod.name}
                              </div>
                              <div className="text-[10px] font-mono text-neutral-400 mt-0.5 truncate">
                                {prod.partNumber} · {prod.fitmentSummary}
                              </div>
                              <div className="text-sm font-mono font-black text-rose-400 mt-1">
                                {prod.price}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 pt-2.5 border-t border-white/[0.06]">
                            <button
                              type="button"
                              onClick={() => handleAICartAdd(prod)}
                              className="flex-1 py-2 px-2.5 rounded-lg bg-white/[0.08] hover:bg-white/15 text-white text-[11px] font-semibold transition flex items-center justify-center space-x-1"
                            >
                              {addedSku === prod.partNumber ? (
                                <>
                                  <Check size={12} className="text-emerald-400" />
                                  <span>Added</span>
                                </>
                              ) : (
                                <>
                                  <ShoppingBag size={12} />
                                  <span>Add to Cart</span>
                                </>
                              )}
                            </button>
                            <button
                              type="button"
                              onClick={() => handleAIBuyNow(prod)}
                              className="flex-1 py-2 px-2.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white text-[11px] font-bold transition flex items-center justify-center space-x-1 shadow-md shadow-rose-950/40"
                            >
                              <Zap size={12} />
                              <span>Buy Now</span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {msg.suggestions && msg.suggestions.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {msg.suggestions.map((sug, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => sendQuestion(sug)}
                        className="px-3 py-1 rounded-full bg-white/[0.04] hover:bg-rose-600/20 border border-white/10 hover:border-rose-500/40 text-[11px] text-neutral-300 hover:text-white transition"
                      >
                        {sug}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {isThinking && (
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 rounded-full bg-rose-600/20 border border-rose-500/40 flex items-center justify-center text-rose-400">
              <Bot size={15} className="animate-pulse" />
            </div>
            <div className="px-4 py-2.5 rounded-2xl bg-[#121219] border border-white/10 text-xs text-neutral-400 font-mono">
              Checking R1 compatibility matrix...
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // Shared Input Bar JSX
  const renderInputBar = () => (
    <form
      onSubmit={handleFormSubmit}
      className="px-4 sm:px-7 py-3.5 bg-[#0c0c12] border-t border-white/[0.08] shrink-0"
    >
      <div className={isAiFullScreen ? 'max-w-4xl mx-auto space-y-2.5' : 'space-y-2'}>
        {/* Quick Motor Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          <span className="text-[10px] font-mono uppercase text-neutral-500 shrink-0 mr-1">
            Quick Check:
          </span>
          {QUICK_MOTORS.map((m) => (
            <button
              key={m.label}
              type="button"
              onClick={() => sendQuestion(m.query)}
              className="px-2.5 py-1 rounded-full bg-white/[0.04] hover:bg-white/10 border border-white/10 text-[11px] text-neutral-300 hover:text-white whitespace-nowrap transition shrink-0"
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2.5">
          <input
            ref={inputRef}
            type="text"
            value={aiInput}
            onChange={(e) => setAiInput(e.target.value)}
            placeholder='Ask in English or Tagalog (e.g. "pwede ba pulley set sa aerox ko?")...'
            className="flex-1 px-4 py-3 bg-[#070709] border border-white/15 rounded-2xl text-xs sm:text-sm text-white placeholder-neutral-500 focus:outline-none focus:border-rose-500 transition"
          />
          <button
            type="submit"
            disabled={!aiInput.trim() || isThinking}
            className="px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-600 to-rose-700 hover:from-rose-500 hover:to-rose-600 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-wider transition flex items-center space-x-1.5 shadow-lg shadow-rose-950/60 shrink-0"
          >
            <Send size={14} />
            <span className="hidden sm:inline">Ask AI</span>
          </button>
        </div>
      </div>
    </form>
  );

  // Portal Full Screen Modal (isolated above Navbar z-50!)
  const fullScreenPortal =
    isAiFullScreen &&
    createPortal(
      <div className="fixed inset-0 z-[999] bg-[#07070a] text-neutral-100 flex flex-col">
        {/* Top Studio Bar */}
        <header className="h-16 px-4 sm:px-6 bg-[#0d0d14] border-b border-white/[0.08] flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center space-x-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-rose-600/20 border border-rose-500/40 text-rose-400 flex items-center justify-center shrink-0">
              <Sparkles size={18} />
            </div>
            <div className="min-w-0">
              <div className="flex items-center space-x-2">
                <h2 className="font-heading font-bold text-sm sm:text-base text-white truncate">
                  R1 Ask AI Fitment Mechanic
                </h2>
                <span className="hidden sm:inline-flex items-center space-x-1 px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <span>Live Catalog</span>
                </span>
              </div>
              <p className="text-[11px] text-neutral-400 truncate hidden sm:block">
                Ask fitment questions in English, Tagalog, or Taglish
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2 shrink-0">
            {totalCount > 0 && (
              <button
                type="button"
                onClick={() => {
                  setIsAiFullScreen(false);
                  setIsCartOpen(true);
                }}
                className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-white/[0.06] hover:bg-white/10 border border-white/10 text-xs font-semibold text-white transition"
              >
                <ShoppingBag size={13} className="text-rose-400" />
                <span>Cart ({totalCount})</span>
              </button>
            )}

            <button
              type="button"
              onClick={handleResetChat}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/10 text-neutral-300 hover:text-white text-xs font-medium transition border border-white/10"
            >
              <RotateCcw size={13} />
              <span className="hidden sm:inline">Reset</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAiFullScreen(false)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full bg-rose-600 hover:bg-rose-500 text-white text-xs font-bold transition shadow-md shadow-rose-950/50"
              title="Exit Full Screen (Esc)"
            >
              <Minimize2 size={13} />
              <span>Exit Full Screen</span>
            </button>
          </div>
        </header>

        {/* Full Screen Workspace Body */}
        <div className="flex-1 min-h-0 flex">
          {/* Desktop Left Assistant Sidebar */}
          <aside className="hidden lg:flex w-80 flex-col bg-[#0b0b11] border-r border-white/[0.08] p-5 overflow-y-auto space-y-6 shrink-0">
            <div className="space-y-2.5">
              <div className="flex items-center space-x-2 text-[11px] font-mono uppercase tracking-wider text-neutral-400 font-bold">
                <Bike size={13} className="text-rose-500" />
                <span>Select Your Motorcycle</span>
              </div>
              <div className="space-y-1.5">
                {QUICK_MOTORS.map((m) => (
                  <button
                    key={m.label}
                    type="button"
                    onClick={() => sendQuestion(m.query)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] hover:bg-rose-600/15 border border-white/[0.07] hover:border-rose-500/40 text-left text-xs font-semibold text-neutral-200 hover:text-white transition flex items-center justify-between group"
                  >
                    <span>{m.label}</span>
                    <ChevronRight size={13} className="text-neutral-500 group-hover:text-rose-400" />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2.5 pt-4 border-t border-white/[0.07]">
              <div className="flex items-center space-x-2 text-[11px] font-mono uppercase tracking-wider text-neutral-400 font-bold">
                <Wrench size={13} className="text-rose-500" />
                <span>Try Popular Questions</span>
              </div>
              <div className="space-y-1.5">
                {POPULAR_PROMPTS.map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => sendQuestion(q)}
                    className="w-full px-3 py-2 rounded-xl bg-black/40 hover:bg-white/[0.06] border border-white/[0.06] text-left text-[11px] text-neutral-300 hover:text-white transition leading-snug"
                  >
                    "{q}"
                  </button>
                ))}
              </div>
            </div>
          </aside>

          {/* Main Chat Column */}
          <div className="flex-1 flex flex-col min-w-0 bg-gradient-to-b from-[#09090e] to-[#060609]">
            {renderChatFeed()}
            {renderInputBar()}
          </div>
        </div>
      </div>,
      document.body
    );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 text-neutral-100">
      
      {/* Header */}
      <div className="text-center max-w-3xl mx-auto space-y-4">
        <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-white/[0.04] border border-white/10 text-neutral-400 text-[11px] font-semibold uppercase tracking-widest">
          <span className="w-1.5 h-1.5 rounded-full bg-rose-500"></span>
          <span>TWO-WAY MOTOR COMPATIBILITY</span>
        </div>

        <h1 className="font-heading font-extrabold text-3xl sm:text-5xl text-white uppercase tracking-tight">
          Motor Compatibility Engine
        </h1>

        <p className="text-neutral-400 text-xs sm:text-sm leading-relaxed">
          Ask our smart bilingual Fitment AI in English or Tagalog, or pick your scooter platform below to browse guaranteed bolt-on R1 parts.
        </p>
      </div>

      {/* Inline Ask AI Card (When NOT in Full Screen) */}
      <section className="rounded-3xl bg-gradient-to-b from-[#13131c] to-[#0c0c12] border border-rose-500/25 shadow-2xl overflow-hidden">
        <div className="px-5 sm:px-7 py-4 bg-white/[0.02] border-b border-white/[0.08] flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-2xl bg-rose-600/20 border border-rose-500/40 text-rose-400 flex items-center justify-center shadow-inner">
              <Sparkles size={19} />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h2 className="font-heading font-bold text-base sm:text-lg text-white">
                  Ask AI Fitment Mechanic
                </h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-[10px] font-mono font-bold uppercase">
                  Instant • EN / TL
                </span>
              </div>
              <p className="text-[11px] text-neutral-400">
                Type any question in English, Tagalog, or Taglish — instant fitment check & direct checkout
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <button
              type="button"
              onClick={handleResetChat}
              className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-full bg-white/[0.05] hover:bg-white/10 text-neutral-300 hover:text-white text-xs font-medium transition border border-white/10"
            >
              <RotateCcw size={13} />
              <span>Reset Chat</span>
            </button>

            <button
              type="button"
              onClick={() => setIsAiFullScreen(true)}
              className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-full bg-rose-600/15 hover:bg-rose-600 text-rose-300 hover:text-white text-xs font-semibold transition border border-rose-500/30"
              title="Expand to Full Screen Workspace"
            >
              <Maximize2 size={13} />
              <span>Full Screen</span>
            </button>
          </div>
        </div>

        {!isAiFullScreen && (
          <>
            {renderChatFeed()}
            {renderInputBar()}
          </>
        )}
      </section>

      {fullScreenPortal}

      {/* Bike Unit Selectors */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {scooterBikes.map((bike) => (
          <button
            key={bike.id}
            onClick={() => setSelectedUnit(bike.id)}
            className={`p-5 rounded-2xl text-left transition-all duration-200 border ${
              selectedUnit === bike.id
                ? 'bg-[#14141c] border-rose-500 shadow-xl shadow-rose-950/30'
                : 'bg-[#0f0f14] border-white/10 hover:border-white/20 hover:bg-[#121217]'
            }`}
          >
            <div className="flex items-center justify-between mb-2">
              <Bike size={18} className={selectedUnit === bike.id ? 'text-rose-500' : 'text-neutral-500'} />
              <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-white/[0.05] text-neutral-300">
                {bike.series.split(' ')[0]}
              </span>
            </div>
            <h3 className="font-heading font-bold text-sm text-white">
              {bike.name}
            </h3>
            <p className="text-[11px] text-neutral-400 mt-1 line-clamp-1">
              {bike.engine}
            </p>
          </button>
        ))}
      </div>

      {/* Selected Bike Details & Compatible Parts Listing */}
      <div className="p-8 sm:p-10 rounded-3xl bg-[#0f0f14] border border-white/10 shadow-2xl space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-white/10 pb-6">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-rose-500">
              Verified Fitment Matrix
            </span>
            <h2 className="font-heading font-extrabold text-2xl text-white uppercase mt-1">
              Guaranteed Parts for {currentBike.name}
            </h2>
            <p className="text-xs text-neutral-400 mt-1">
              {currentBike.description} • {currentBike.engine}
            </p>
          </div>

          <Link
            to={`/catalog?model=${currentBike.id.includes('aerox') ? 'aerox' : currentBike.id.includes('nmax') ? 'nmax' : currentBike.id.includes('click') ? 'click' : 'pcx-adv'}`}
            className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs uppercase tracking-wider rounded-full transition shadow-md flex items-center space-x-1.5 self-start md:self-auto"
          >
            <ShoppingBag size={14} />
            <span>Open in Catalog</span>
          </Link>
        </div>

        {/* Compatible Parts Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {currentBike.compatibleParts.map((part, i) => (
            <div
              key={i}
              className="p-5 rounded-2xl bg-[#08080b] border border-white/[0.06] hover:border-rose-500/40 transition flex flex-col justify-between"
            >
              <div>
                <div className="h-36 w-full rounded-xl bg-white/[0.02] p-3 mb-3 flex items-center justify-center">
                  <img
                    src={part.image}
                    alt={part.name}
                    className="max-h-full max-w-full object-contain drop-shadow-[0_10px_20px_rgba(0,0,0,0.8)]"
                  />
                </div>

                <div className="flex items-center justify-between mb-1">
                  <span className="text-[10px] font-bold uppercase text-neutral-400">{part.type}</span>
                  <span className="text-[10px] font-semibold text-emerald-400 flex items-center space-x-1">
                    <CheckCircle2 size={11} />
                    <span>{part.status}</span>
                  </span>
                </div>

                <h4 className="font-heading font-bold text-sm text-white mt-1 mb-2">
                  {part.name}
                </h4>
              </div>

              <div className="pt-3 border-t border-white/[0.06] flex items-center justify-between">
                <span className="text-sm font-extrabold text-white">{part.price}</span>
                <button
                  type="button"
                  onClick={() => handleAIBuyNow(part)}
                  className="px-3.5 py-1.5 bg-white text-black hover:bg-neutral-200 font-bold text-[11px] uppercase tracking-wider rounded-full transition"
                >
                  Buy Part
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
