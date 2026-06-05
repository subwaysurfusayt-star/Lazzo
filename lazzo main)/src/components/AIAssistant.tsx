import React, { useState, useRef, useEffect } from "react";
import { 
  Bot, 
  X, 
  Send, 
  Sparkles, 
  Image as ImageIcon, 
  Loader2, 
  MapPin, 
  TrendingUp, 
  DollarSign, 
  Flame, 
  Apple, 
  Camera,
  Trash2,
  Undo2,
  ChevronRight,
  Info
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

interface AIAssistantProps {
  onNavigate: (tab: 'qidiruv' | 'xarita' | 'aksiyalar' | 'restoranlar' | 'catering' | 'profil', query?: string) => void;
  activeTab?: 'qidiruv' | 'xarita' | 'aksiyalar' | 'restoranlar' | 'catering' | 'profil';
}

interface Message {
  id: string;
  role: "user" | "assistant";
  text: string;
  imagePreview?: string; // local image preview
  generatedImageUrl?: string; // gemini generated image
  nutrition?: {
    name?: string;
    calories?: number;
    protein?: number;
    fat?: number;
    carbs?: number;
    score?: number;
  };
  isPending?: boolean;
}

export default function AIAssistant({ onNavigate, activeTab }: AIAssistantProps) {
  const isMapPage = activeTab === "xarita";
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<Message[]>([
    {
      id: "welcome",
      role: "assistant",
      text: "Assalomu alaykum! Men **Lazzo AI** koʻmakchisiman. Sizga Toshkentdagi eng sara restoranlarni topishda, taomlarni solishtirishda va kaloriyalarini hisoblashda yordam beraman! 🌟\n\nMenda byudjetingizga mos taomlarni aniqlab berish, ovqat rasmini tahlil qilish va tillarang taomlar tasvirlarini bevosita shu yerda yaratish xususiyati bor."
    }
  ]);
  
  const [isLoading, setIsLoading] = useState(false);
  
  // Image Upload / Analysis State
  const [selectedImage, setSelectedImage] = useState<{
    mimeType: string;
    data: string; // Base64 raw
    previewUrl: string;
  } | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Auto scroll to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isLoading]);

  // Handle local image attachment conversions
  const handleImageSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("Iltimos, faqat rasm fayllarini yuklang.");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      const resultStr = reader.result as string;
      const base64Data = resultStr.split(",")[1];
      setSelectedImage({
        mimeType: file.type,
        data: base64Data,
        previewUrl: resultStr
      });
    };
    reader.readAsDataURL(file);
  };

  // Quick Action triggers
  const triggerQuickAction = (actionText: string) => {
    setInputText(actionText);
    sendMessage(actionText);
  };

  // Trigger File Input click
  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const removeSelectedImage = () => {
    setSelectedImage(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  // Custom simplified inline MarkDown parser to render strong tags, lists, etc.
  const renderMarkdown = (text: string) => {
    if (!text) return null;
    const lines = text.split("\n");
    return lines.map((line, idx) => {
      // Bold tags regex **bold**
      let elements: React.ReactNode = line;
      const boldParts = line.split(/\*\*(.*?)\*\*/g);
      if (boldParts.length > 1) {
        elements = boldParts.map((part, pIdx) => {
          if (pIdx % 2 === 1) {
            return <strong key={pIdx} className="font-extrabold text-[#0F5132]">{part}</strong>;
          }
          return part;
        });
      }

      // Check bullet point starting with - or * or •
      const isBullet = line.trim().startsWith("- ") || line.trim().startsWith("* ") || line.trim().startsWith("• ");
      if (isBullet) {
        const cleanContent = line.replace(/^[-*•]\s+/, "");
        return (
          <li key={idx} className="ml-4 list-disc text-xs text-slate-700 leading-relaxed mb-1 pr-1">
            <span>{cleanContent}</span>
          </li>
        );
      }

      // Normal text with potential bolds
      return (
        <p key={idx} className="text-xs leading-relaxed text-slate-700 mb-2">
          {elements}
        </p>
      );
    });
  };

  const sendMessage = async (overrideText?: string) => {
    const queryText = overrideText || inputText;
    if (!queryText.trim() && !selectedImage) return;

    const userMsgId = `user-${Date.now()}`;
    const userMessage: Message = {
      id: userMsgId,
      role: "user",
      text: queryText,
      imagePreview: selectedImage?.previewUrl || undefined
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText("");
    setIsLoading(true);

    // Capture the image input context state
    const currentUploadedImage = selectedImage;
    setSelectedImage(null);

    // Prepare API history parameters
    const apiHistory = messages
      .filter(m => m.id !== "welcome" && !m.isPending)
      .slice(-10) // last 10 messages for context
      .map(m => ({
        role: m.role,
        text: m.text
      }));

    try {
      const response = await fetch("/api/ai/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: queryText,
          history: apiHistory,
          image: currentUploadedImage ? {
            mimeType: currentUploadedImage.mimeType,
            data: currentUploadedImage.data
          } : null
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Server xatosi");
      }

      const data = await response.json();

      const assistantMsg: Message = {
        id: `ai-${Date.now()}`,
        role: "assistant",
        text: data.response,
        generatedImageUrl: data.generatedImageUrl,
        nutrition: data.nutrition
      };

      setMessages(prev => [...prev, assistantMsg]);

      // Check conditional Route Navigation Actions
      if (data.routeAction && data.routeAction.tab) {
        setTimeout(() => {
          onNavigate(data.routeAction.tab, data.routeAction.query || undefined);
        }, 1200);
      }

    } catch (err: any) {
      console.error("AI Error:", err);
      setMessages(prev => [...prev, {
        id: `error-${Date.now()}`,
        role: "assistant",
        text: `Kechirasiz! ${err.message || "Tizimda ulanish xatoligi yuz berdi. Iltimos keyinroq qayta urinib ko'ring."}`
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      sendMessage();
    }
  };

  const quickPills = [
    { label: "Byudjet", desc: "Menda 50 ming so'm bor", icon: DollarSign, text: "Menda 50 ming so'm bor. Nimalar tavsiya qilasiz?" },
    { label: "Yaqin ovqat", desc: "Eng yaqin palov qayerda?", icon: MapPin, text: "Menga yaqin palov qayerda bor?" },
    { label: "Sog'lom", desc: "Ozg'inlash uchun nima yesam bo'ladi?", icon: Apple, text: "Ozg'inlash uchun nima yesam bo'ladi?" },
    { label: "Aksiyalar", desc: "Bugungi eng zo'r chegirmalar", icon: Flame, text: "Bugungi eng qaynoq takliflar va chegirmalar qaysilar?" }
  ];

  return (
    <div 
      id="lazzo-ai-wrapper" 
      className={`fixed transition-all duration-300 z-40 flex flex-col ${
        isMapPage 
          ? "bottom-[84px] left-4 md:bottom-6 md:left-6 items-start" 
          : "bottom-6 right-6 items-end"
      }`}
    >
      
      {/* 1. Chat Dialog Window with elegant Glassmorphism style */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            id="lazzo-ai-window"
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 30, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="w-[360px] md:w-[410px] max-w-[calc(100vw-32px)] h-[550px] md:h-[630px] bg-white/95 backdrop-blur-md border border-slate-200/80 rounded-[28px] shadow-2xl flex flex-col overflow-hidden mb-4 rounded-b-[20px] md:rounded-[28px]"
          >
            {/* Header segment matching Lazzo identity logo */}
            <div className="px-5 py-4 bg-gradient-to-r from-[#0F5132] to-[#198754] text-white flex items-center justify-between shadow-md shrink-0">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-full flex items-center justify-center shadow-inner border border-white/20">
                  <Bot className="w-5 h-5 text-emerald-300 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-extrabold text-sm md:text-base leading-none tracking-tight">Lazzo Aqlli Assist</h3>
                  <p className="text-[10px] text-emerald-250 mt-1 font-semibold tracking-wider">Shaxsiy Taom & Diolog Ko'makchisi</p>
                </div>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="p-1.5 hover:bg-white/10 rounded-full transition-colors cursor-pointer text-white/85 hover:text-white"
                title="Yopish"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Chat Messages Feed container */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50" id="chat-messages-container">
              {messages.map((msg) => (
                <div 
                  key={msg.id}
                  className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"} items-start gap-2.5 max-w-full`}
                >
                  {/* Avatar Icons */}
                  {msg.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                      <Bot className="w-4 h-4 text-[#0F5132]" />
                    </div>
                  )}

                  {/* Message Bubble Box */}
                  <div className={`max-w-[82%] p-3.5 rounded-2xl text-xs flex flex-col shadow-xs ${
                    msg.role === "user" 
                      ? "bg-[#0F5132] text-white rounded-tr-sm" 
                      : "bg-white border border-slate-150 text-slate-800 rounded-tl-sm"
                  }`}>
                    
                    {/* Local User Attached image visual banner */}
                    {msg.imagePreview && (
                      <div className="mb-2 relative rounded-lg overflow-hidden border border-white/20 aspect-video max-h-36">
                        <img 
                          src={msg.imagePreview} 
                          alt="Yuklangan oziq-ovqat" 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        <span className="absolute bottom-1.5 left-1.5 bg-black/70 backdrop-blur-xs text-[9px] text-white font-extrabold px-1.5 py-0.5 rounded-sm uppercase tracking-wide">
                          📷 Rasm yuborildi
                        </span>
                      </div>
                    )}

                    {/* Standard text body */}
                    <div className="break-words space-y-1">
                      {msg.role === "user" ? (
                        <p className="leading-relaxed font-medium">{msg.text}</p>
                      ) : (
                        renderMarkdown(msg.text)
                      )}
                    </div>

                    {/* Gemini Generated Food Image view */}
                    {msg.generatedImageUrl && (
                      <div className="mt-3 border-t border-slate-100 pt-3 flex flex-col gap-2">
                        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-amber-500" />
                          Lazzo Tasvir Generator
                        </p>
                        <div className="relative rounded-xl overflow-hidden shadow-md aspect-square max-w-[280px] bg-slate-100">
                          <img 
                            src={msg.generatedImageUrl} 
                            alt="AI yaratgan taom rasmi" 
                            className="w-full h-full object-cover hover:scale-105 transition-transform duration-500"
                            referrerPolicy="no-referrer"
                          />
                          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent p-2 flex items-center justify-between">
                            <span className="text-[9px] text-white/95 font-medium truncate max-w-[70%]">Realsplash AI</span>
                            <a 
                              href={msg.generatedImageUrl} 
                              download="lazzo_ai_food.png" 
                              className="text-[9px] font-black text-emerald-300 hover:underline flex items-center gap-0.5 shrink-0 bg-white/10 px-1.5 py-0.5 rounded"
                            >
                              Saqlash
                            </a>
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Custom Nutrition Analysis Table Overlay */}
                    {msg.nutrition && (
                      <div className="mt-3 border-t border-emerald-100 bg-[#198754]/5 rounded-xl p-3 border border-emerald-100/45 flex flex-col gap-2">
                        <div className="flex items-center justify-between gap-2">
                          <p className="text-[10px] font-extrabold text-emerald-800 uppercase tracking-widest flex items-center gap-1 mb-0.5">
                            <Apple className="w-3.5 h-3.5 text-emerald-600" />
                            Ozuqaviy Ko'rsatkichlar
                          </p>
                          <span className="bg-[#0F5132] text-white text-[9px] font-extrabold px-1.5 py-0.5 rounded">
                            {msg.nutrition.score ? `Salomatlik: ${msg.nutrition.score}/10` : "Tahlil"}
                          </span>
                        </div>

                        {msg.nutrition.name && (
                          <p className="text-xs font-extrabold text-[#0F5132] capitalize mb-1">{msg.nutrition.name}</p>
                        )}

                        <div className="grid grid-cols-2 gap-2 text-[11px] text-slate-600">
                          <div className="bg-white/80 p-1.5 rounded-lg border border-slate-100 flex flex-col items-center justify-center">
                            <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Kaloriya</span>
                            <span className="font-extrabold text-slate-900 font-mono text-xs">{msg.nutrition.calories || "Noma'lum"} kcal</span>
                          </div>
                          <div className="bg-white/80 p-1.5 rounded-lg border border-slate-100 flex flex-col items-center justify-center">
                            <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Protein</span>
                            <span className="font-extrabold text-[#0F5132] font-mono text-xs">{msg.nutrition.protein || 0} g</span>
                          </div>
                          <div className="bg-white/80 p-1.5 rounded-lg border border-slate-100 flex flex-col items-center justify-center">
                            <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Yog'</span>
                            <span className="font-extrabold text-amber-600 font-mono text-xs">{msg.nutrition.fat || 0} g</span>
                          </div>
                          <div className="bg-white/80 p-1.5 rounded-lg border border-slate-100 flex flex-col items-center justify-center">
                            <span className="text-slate-400 text-[10px] uppercase font-bold tracking-wider">Uglevod</span>
                            <span className="font-extrabold text-slate-700 font-mono text-xs">{msg.nutrition.carbs || 0} g</span>
                          </div>
                        </div>

                        {/* Health progress visual meter */}
                        {msg.nutrition.score && (
                          <div className="space-y-1 mt-1">
                            <div className="flex justify-between text-[9px] font-extrabold text-slate-400 uppercase tracking-widest">
                              <span>Sog'lomlik darajasi</span>
                              <span className="text-emerald-700">{msg.nutrition.score * 10}%</span>
                            </div>
                            <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden">
                              <div 
                                className="bg-emerald-600 h-full rounded-full transition-all duration-500"
                                style={{ width: `${(msg.nutrition.score / 10) * 100}%` }}
                              ></div>
                            </div>
                          </div>
                        )}
                      </div>
                    )}

                  </div>
                </div>
              ))}

              {/* Typing feedback loader indicator */}
              {isLoading && (
                <div className="flex justify-start items-start gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center shrink-0">
                    <Bot className="w-4 h-4 text-[#0F5132]" />
                  </div>
                  <div className="bg-white border border-slate-150 p-4 rounded-2xl rounded-tl-sm flex items-center gap-2">
                    <Loader2 className="w-4 h-4 text-[#0F5132] animate-spin" />
                    <span className="text-xs text-slate-400 font-medium">Lazzo tahlil qilmoqda...</span>
                  </div>
                </div>
              )}

              <div ref={chatEndRef} />
            </div>

            {/* Quick Action Pills grid overlay */}
            <div className="px-3 py-2 bg-slate-50 border-t border-b border-slate-200/50 flex gap-1.5 overflow-x-auto no-scrollbar" id="chat-quick-actions">
              {quickPills.map((p, idx) => {
                const Icon = p.icon;
                return (
                  <button
                    key={idx}
                    onClick={() => triggerQuickAction(p.text)}
                    className="flex items-center gap-1.5 bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 px-3 py-1.5 rounded-xl text-[11px] font-bold text-slate-700 whitespace-nowrap cursor-pointer shrink-0 transition-all active:scale-95 shadow-xs"
                  >
                    <Icon className="w-3.5 h-3.5 text-[#198754]" />
                    <span>{p.label}</span>
                  </button>
                );
              })}
              
              {/* Vision image analysis prompt */}
              <button
                onClick={triggerFileInput}
                className="flex items-center gap-1.5 bg-[#FAF3F0] border border-orange-200 hover:border-orange-300 hover:bg-orange-50 px-3 py-1.5 rounded-xl text-[11px] font-extrabold text-orange-850 whitespace-nowrap cursor-pointer shrink-0 transition-all active:scale-95 shadow-xs"
              >
                <Camera className="w-3.5 h-3.5 text-orange-600" />
                <span>📷 Rasm tahlili</span>
              </button>
            </div>

            {/* Selected image preview line */}
            {selectedImage && (
              <div className="px-4 py-2 bg-amber-50 border-b border-amber-100 flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-9 h-9 rounded-md border border-amber-200 overflow-hidden shrink-0">
                    <img 
                      src={selectedImage.previewUrl} 
                      alt="Preview" 
                      className="w-full h-full object-cover"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[10px] font-black text-amber-800 uppercase tracking-wide">Tahlilga tayyor rasm</p>
                    <p className="text-[9px] text-amber-600 truncate">Rasm tahlili uchun matn yoki bosing</p>
                  </div>
                </div>
                <button 
                  onClick={removeSelectedImage}
                  className="p-1 hover:bg-amber-100 rounded-lg text-amber-700 transition-colors"
                  title="O'chirish"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* Input segment with Sparkles AI layout */}
            <div className="p-3 bg-white border-t border-slate-200 shrink-0 flex items-center gap-2">
              <input 
                type="file"
                ref={fileInputRef}
                onChange={handleImageSelect}
                accept="image/*"
                className="hidden"
              />
              
              <button 
                onClick={triggerFileInput}
                className="p-3 hover:bg-slate-150 rounded-xl text-slate-500 hover:text-[#0F5132] transition-colors cursor-pointer shrink-0 border border-slate-100"
                title="Rasm ilova qilish"
              >
                <ImageIcon className="w-5 h-5" />
              </button>

              <div className="flex-1 relative flex items-center bg-slate-50 border border-slate-200 rounded-xl">
                <input 
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={selectedImage ? "Rasm haqida so'rang yoki jo'nating..." : "Byudjet, tahlil & taom takliflari..."}
                  className="w-full bg-transparent border-0 outline-none text-xs text-slate-800 placeholder:text-slate-400 font-medium px-3.5 py-4 outline-none"
                />
              </div>

              <button 
                onClick={() => sendMessage()}
                disabled={isLoading || (!inputText.trim() && !selectedImage)}
                className="bg-[#0F5132] hover:bg-[#198754] text-white p-3 rounded-xl transition-all shadow-md flex items-center justify-center cursor-pointer active:scale-95 shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
                title="Yuborish"
              >
                <Send className="w-4 h-4" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Primary Animated Floating Assistant Action Button */}
      <button
        id="lazzo-ai-trigger"
        onClick={() => setIsOpen(!isOpen)}
        className={`bg-gradient-to-r from-[#0F5132] to-[#198754] text-white font-black rounded-full flex items-center shadow-xl hover:shadow-2xl transition-all cursor-pointer hover:scale-105 select-none relative group border border-emerald-400/20 active:scale-95 ${
          isMapPage 
            ? "px-3.5 py-2.5 md:px-5 md:py-4 gap-1.5 md:gap-2.5 text-[10px] md:text-xs lg:text-sm" 
            : "px-5 py-4 gap-2.5 text-xs md:text-sm"
        }`}
      >
        <span className={`relative flex shrink-0 ${isMapPage ? "h-2 w-2 md:h-3 md:w-3" : "h-3 w-3"}`}>
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
          <span className={`relative inline-flex rounded-full bg-emerald-400 ${isMapPage ? "h-2 w-2 md:h-3 md:w-3" : "h-3 w-3"}`}></span>
        </span>
        <span className="tracking-wider flex items-center gap-1.5 uppercase font-display">
          {isMapPage ? "Lazzo" : "Lazzo AI"}
        </span>
      </button>

    </div>
  );
}
