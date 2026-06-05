import express from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

// Load environment variables
dotenv.config();

// Standard data imports
import { RESTAURANTS_DATA, FOODS_DATA } from "./src/data";

/**
 * Robust wrapper to execute generateContent calls with automated fallback
 * if the primary model (e.g. gemini-3.5-flash) experiences high demand or temporary downtime.
 */
async function generateContentWithFallback(
  ai: any,
  options: {
    contents: any;
    config?: any;
    preferredModel?: string;
  }
): Promise<any> {
  const modelsToTry = Array.from(new Set([
    options.preferredModel || "gemini-2.5-flash",
    "gemini-2.5-flash",
    "gemini-3.5-flash",
    "gemini-3.1-flash-lite",
    "gemini-flash-latest"
  ]));

  let lastError: any = null;
  for (const model of modelsToTry) {
    try {
      console.log(`[Lazzo AI] Attempting content generation with model: ${model}`);
      const response = await ai.models.generateContent({
        model: model,
        contents: options.contents,
        config: options.config,
      });
      return response;
    } catch (err: any) {
      console.warn(`[Lazzo AI Fallback Handler] Model '${model}' failed. Trying next fallback... Error:`, err.message || err);
      lastError = err;
    }
  }
  throw lastError;
}

/**
 * Robust wrapper for image generation models with automated fallback to other Imagen/flash-image models.
 */
async function generateImageWithFallback(
  ai: any,
  options: {
    contents: any;
    config?: any;
    preferredModel?: string;
  }
): Promise<any> {
  const modelsToTry = [
    options.preferredModel || "gemini-2.5-flash-image",
    "gemini-3-pro-image",
    "gemini-3.1-flash-image"
  ];

  let lastError: any = null;
  for (const model of modelsToTry) {
    try {
      console.log(`[Lazzo AI] Attempting image generation with model: ${model}`);
      const response = await ai.models.generateContent({
        model: model,
        contents: options.contents,
        config: options.config,
      });
      return response;
    } catch (err: any) {
      console.warn(`[Lazzo AI Image Fallback Handler] Model '${model}' failed. Trying next image fallback... Error:`, err.message || err);
      lastError = err;
    }
  }
  throw lastError;
}

// Memory cache for AI operations to ensure maximum performance and zero redundant downstream calls
const serverAiCache = new Map<string, any>();

async function startServer() {
  const app = express();
  const PORT = 3000;

  // Increase payload size to support base64 image uploads for Vision analysis
  app.use(express.json({ limit: "15mb" }));
  app.use(express.urlencoded({ limit: "15mb", extended: true }));

  // API Route - Health Check
  app.get("/api/health", (req, res) => {
    res.json({ status: "ok", time: new Date().toISOString() });
  });

  // API Route - Database dump for AI backup
  app.get("/api/db", (req, res) => {
    res.json({ restaurants: RESTAURANTS_DATA, foods: FOODS_DATA });
  });

  // API Route - AI Corporate Catering Recommendation
  app.post("/api/ai/catering-recommend", async (req, res) => {
    try {
      const { employees, budget, preference, location } = req.body;

      // Safe cache-lookup key
      const cachedKey = `recommend:${employees}:${budget}:${preference}:${location}`;
      if (serverAiCache.has(cachedKey)) {
        console.log(`[Lazzo cache HIT] Returning cached recommendation for ${cachedKey}`);
        return res.json(serverAiCache.get(cachedKey));
      }

      const key = process.env.GEMINI_API_KEY;

      const employeeInt = parseInt(employees) || 50;
      const budgetInt = parseInt(budget) || 40000;

      // Local heuristic fallback
      let recommendedProvider = "TakeEat";
      let confidenceScore = 96;
      let reason = "Toshkent bo'ylab to'liq bepul va tezkor yetkazib berish xizmati. 50-300 xodimga mo'ljallangan qulay va arzon korporativ menyular. Katta ofislar uchun beqiyos tajribaga ega.";

      if (preference === "Healthy") {
        recommendedProvider = "Healthy Food";
        confidenceScore = 95;
        reason = "Sog'lom va parhezbop taomlarni afzal ko'radigan guruhlar uchun mukammal mos keladi. Maxsus parhez dasturlari, har kungi kaloriya hisobi va yuqori darajadagi vitaminlarga boy premium ingredientlar.";
      } else if (preference === "Halal") {
        recommendedProvider = "TAYYOR OBED";
        confidenceScore = 94;
        reason = "Barcha milliy va halol taomlar standartiga to'liq javob beruvchi mazali oilaviy taomlar. Pishiq milliy lazzatlar, qulay korporativ paketlar va arzon boshlang'ich narxlar (40,000 UZS dan boshlab).";
      } else if (employeeInt > 250) {
        recommendedProvider = "Lezzet Catering";
        confidenceScore = 92;
        reason = "Sizning xodimlar soningiz juda katta (250+). Lezzet Catering 1000 tagacha odamni o'zining yirik va zamonaviy ishlab chiqarish bazasi evaziga uzluksiz ta'minlay oladi. Bepul degustatsiya imkoniyati mavjud.";
      } else if (preference === "Premium") {
        recommendedProvider = "FoodStar";
        confidenceScore = 90;
        reason = "Ofislar uchun maxsus 3 taomli mualliflik qutilari (Meal Boxes) hamda chiroyli qadoqlangan tushliklar. Premium darajadagi taomlarni qisqa vaqtda jozibador ko'rinishda yetkazish.";
      }

      if (key) {
        const ai = new GoogleGenAI({
          apiKey: key,
          httpOptions: { headers: { "User-Agent": "aistudio-build" } },
        });

        const prompt = `Xodimlar soni: ${employees}, Ofis uchun byudjet (har bir odamga): ${budget} UZS, Oziq-ovqat turi preference: ${preference}, Yetkazish manzili: ${location}. 
Quyidagi catering provayderlaridan faqat bittasini tanlab bering: TakeEat, Lezzet Catering, TAYYOR OBED, 24Stroy Catering, Healthy Food, FoodStar.
Nima uchun bu kompaniya tanlanganini asoslab, ishonch ballini (%) va xizmat afzalliklarini Uzbek tilida, samimiy professional SaaS tilida bayon qiling.`;

        const systemInstruction = `Siz Lazzo Smart Office Catering Platformasining AI tavsiya beruvchi tahlilchisisiz. Qabul qilingan parametrlarni o'rganib, kompaniyani tanlang va JSON formatida javob bering.
Taqdim etilishi shart bo'lgan JSON formati:
{
  "provider": "Tanlangan provayder nomi",
  "confidenceScore": 95,
  "reason": "Nima uchun ushbu provayder ushbu korporativ ehtiyojlarga eng mos kelishini o'zbekcha 2-3 ta qisqa gapda bayon qiling."
}`;

        try {
          const response = await generateContentWithFallback(ai, {
            preferredModel: "gemini-2.5-flash",
            contents: prompt,
            config: {
              systemInstruction: systemInstruction,
              responseMimeType: "application/json",
            },
          });

          const resultText = response.text?.trim() || "{}";
          const resultObj = JSON.parse(resultText);
          if (resultObj.provider && resultObj.reason) {
            serverAiCache.set(cachedKey, resultObj);
            return res.json(resultObj);
          }
        } catch (err) {
          console.warn("Catering AI recommendation API error, returning fallback", err);
        }
      }

      const fallbackValue = { provider: recommendedProvider, confidenceScore, reason };
      serverAiCache.set(cachedKey, fallbackValue);
      return res.json(fallbackValue);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // API Route - AI Corporate Catering Assistant Chat
  app.post("/api/ai/catering-chat", async (req, res) => {
    try {
      const { message, history } = req.body;

      // Safe cache-lookup key
      const historyStr = history ? JSON.stringify(history) : "";
      const cachedKey = `catering-chat:${historyStr}:${message}`;
      if (serverAiCache.has(cachedKey)) {
        console.log(`[Lazzo cache HIT] Returning cached catering chat for key`);
        return res.json(serverAiCache.get(cachedKey));
      }

      const key = process.env.GEMINI_API_KEY;

      const providerContext = `
      Mavjud catering kompaniyalari:
      1. TakeEat (Recommended): Korporativ tushlik yetkazib berish, Toshkent bo'ylab bepul yetkazish, katta korporativ tajriba (15+ yirik ofis mijozlari).
      2. Lezzet Catering: Korporativ va tadbirlarga catering, 2-1000 tagacha xodim quvvati, shaxsiy ishlab chiqarish sexi, bepul ta'm tatib ko'rish (degustatsiya) xizmati.
      3. TAYYOR OBED: Halol ofis tushliklari, hammasi halol go'shtdan, narxi 40,000 so'mdan boshlanadi, uy taomi mazasi, korporativ paketlar.
      4. 24Stroy Catering: Qurilish va ishlab chiqarish maydonlari uchun sanoat darajasidagi catering. Issiq ovqatlar termo-konteynerlarda maxsus haftalik menyu bilan yetkaziladi.
      5. Healthy Food: Ofis uchun sog'lom ratsion. Har kuni 80,000 so'm/kun. Parhez tayyorlash, vitaminlar va fitnes menyulari mavjud.
      6. FoodStar: Korporativ ofis paketlari, boks shaklida kofebрейк, 3 taomli maxsus boks, qulay va kuryersiz ofis xona dasturlari.
      `;

      if (key) {
        const ai = new GoogleGenAI({
          apiKey: key,
          httpOptions: { headers: { "User-Agent": "aistudio-build" } },
        });

        const systemInstruction = `Siz Lazzo loyihasining "Smart Office Catering AI" virtual korporativ yordamchisisiz.
Foydalanuvchilarga toshkentdagi ofis va sanoat korxonalari uchun eng to'g'ri catering provayderini topishga yordam berasiz.
Ushbu ma'lumotlar bazasiga tayaning:
${providerContext}

Faqat o'tish tili O'zbek tilida, juda samimiy, do'stona, investorlar-ready SaaS tahlilchisi kabi javob bering. Javobni chiroyli Markdown formatida yozing. Bullet-pointlar va qalin matnlardan foydalaning.`;

        const contents = [];
        if (history && Array.isArray(history)) {
          for (const h of history) {
            contents.push({
              role: h.role === "user" ? "user" : "model",
              parts: [{ text: h.text }],
            });
          }
        }
        contents.push({ role: "user", parts: [{ text: message }] });

        try {
          const response = await generateContentWithFallback(ai, {
            preferredModel: "gemini-2.5-flash",
            contents: contents,
            config: {
              systemInstruction: systemInstruction,
            },
          });

          const resPayload = { response: response.text };
          serverAiCache.set(cachedKey, resPayload);
          return res.json(resPayload);
        } catch (err: any) {
          console.warn("Catering AI Chat API error, using fallback output", err);
        }
      }

      // Simple heuristic/rule chatbot feedback
      let fallbackText = `**Lazzo Catering AI:**\n\nSizga yordam berishdan xursandman! Savolingizni tahlil qildim. Ofisingiz uchun eng yaxshi catering yechimi haqida o'ylayapman.\n\n`;
      const msgLower = message.toLowerCase();
      if (msgLower.includes("halol") || msgLower.includes("go'sht") || msgLower.includes("obed") || msgLower.includes("tayyor")) {
        fallbackText += `Siz uchun **TAYYOR OBED** halol tushlik xizmatini tavsiya etaman. Har bir porsiya 40,000 so'mdan boshlanadi va 100% ishonarli halol sertifikatiga ega. Uylaridagi kabi mazali va issiq yetkaziladi.`;
      } else if (msgLower.includes("sog'lom") || msgLower.includes("healthy") || msgLower.includes("parhez") || msgLower.includes("diet")) {
        fallbackText += `IT va zamonaviy jamoalar uchun **Healthy Food** (kuniga 80,000 so'm) ratsioni eng mukammal jozibador tanlov bo'la oladi. Bu xodimlaringizning mehnat unumdorligini va energiya darajasini oshiradi.`;
      } else if (msgLower.includes("arzon") || msgLower.includes("bepul") || msgLower.includes("delivery") || msgLower.includes("take")) {
        fallbackText += `Sizga bepul yetkazib beruvchi va 15 dan ortiq yirik ofislarga xizmat ko'rsatadigan **TakeEat** kompaniyasini tanlashni qat'iy maslahat beraman. Uley barcha yuklarni milliy va qulay narxlarda boshqarishadi.`;
      } else if (msgLower.includes("katta") || msgLower.includes("xodim") || msgLower.includes("lezzet") || msgLower.includes("ko'p")) {
        fallbackText += `Yirik korxonalar va katta ofislar uchun **Lezzet Catering** kompaniyasi mutlaq g'olib hisoblanadi. Ular 1000 nafargacha xodimni tushlik, nonushta va kechki ovqat bilan ta'minlash quvvatiga ega.`;
      } else {
        fallbackText += `Kompaniyangiz hajmi va mo'ljallangan byudjetni aytsangiz, men sizga maxsus **TakeEat** yoki **Healthy Food** kabi provayderlarni optimallashtirib bera olaman.`;
      }

      const fallbackPayload = { response: fallbackText };
      serverAiCache.set(cachedKey, fallbackPayload);
      return res.json(fallbackPayload);
    } catch (e: any) {
      res.status(500).json({ error: e.message });
    }
  });

  // API Route - Chat and Assistant Processor (Gemini Powered)
  app.post("/api/ai/chat", async (req, res) => {
    try {
      const { message, history, image } = req.body;

      // Safe cache-lookup key
      const historyStr = history ? JSON.stringify(history) : "";
      const imgKey = image && image.data ? `img:${image.data.substring(0, 40)}:${image.data.length}` : "no-img";
      const cachedKey = `chat:${historyStr}:${message}:${imgKey}`;
      if (serverAiCache.has(cachedKey)) {
        console.log("[Lazzo cache HIT] Returning cached chat result");
        return res.json(serverAiCache.get(cachedKey));
      }

      const key = process.env.GEMINI_API_KEY;

      if (!key) {
        return res.status(400).json({
          error: "Gemini API kaliti topilmadi. Iltimos, AI Studio sozlamalaridan GEMINI_API_KEY kalitini joylang.",
          isMissingKey: true
        });
      }

      // Initialize the official @google/genai SDK on the server with recommended config
      const ai = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });

      // 1. IMAGE ANALYSIS (OCR / VISION)
      if (image && image.data) {
        const imgPart = {
          inlineData: {
            mimeType: image.mimeType || "image/jpeg",
            data: image.data, // base64 string
          },
        };

        const nutritionPromptSystem = `Siz Lazzo ilovasi uchun aqlli oziq-ovqat va diyetolog mutaxassisi (Lazzo AI) hisoblanasiz.
Foydalanuvchi yuborgan oziq-ovqat rasmini diqqat bilan tahlil qiling.
Quyidagi koʻrsatkichlarni taxminiy baholang va aniqlang:
1. Ovqat nomi yoki taom turi.
2. Taxminiy kaloriyasi (Estimated Calories) kilokaloriyada (kcal).
3. Protein miqdori (g).
4. Yog' miqdori (g).
5. Uglevodlar miqdori (g).
6. Salomatlik indeksi / Sogʻlomlik balli (Health score) 1 va 10 oralig'ida (10 eng yuqori/sog'lom).

Foydalanuvchiga juda samimiy, chiroyli va qulay formatda, o'zbek tilida batafsil ma'lumot bering. Olingan natijalarni va ovqat tarkibini tushuntiring, ushbu ovqatning ijobiy va salbiy tomonlari hamda ozish yoki sog'lom ovqatlanish bo'yicha tavsiyalar bering.

Siz faqat va faqat quyidagi formatdagi JSON formatida javob qaytarishingiz shart, boshqa hech qanday qo'shimcha matn yubormang:
{
  "response": "tahlil natijalari va o'zbek tilidagi tavsiyalar (gorgeous markdown formatida)",
  "nutrition": {
    "name": "taom nomi",
    "calories": 450,
    "protein": 22,
    "fat": 15,
    "carbs": 55,
    "score": 8
  }
}
`;

        const response = await generateContentWithFallback(ai, {
          preferredModel: "gemini-3.5-flash",
          contents: [
            imgPart,
            { text: message || "Ushbu ovqat taomini tahlil qiling va uning ozuqaviy qiymatini o'zbekcha tushuntirib bering." },
          ],
          config: {
            systemInstruction: nutritionPromptSystem,
            responseMimeType: "application/json",
          },
        });

        const textResponse = response.text?.trim() || "{}";
        const parsedResponse = JSON.parse(textResponse);
        serverAiCache.set(cachedKey, parsedResponse);
        return res.json(parsedResponse);
      }

      // 2. DISCOVERY, CONVERSATION, RECOMMENDATION, AND CONDITIONAL IMAGE GENERATION
      const formattedRestaurants = RESTAURANTS_DATA.map(r => ({
        id: r.id,
        name: r.name,
        rating: r.rating,
        distance: r.distance,
        categories: r.categories,
        address: r.address,
        workingHours: r.workingHours,
        budget: r.budget,
        isHalol: r.isHalol,
        is24_7: r.is24_7,
        lat: r.lat,
        lng: r.lng
      }));

      const formattedFoods = FOODS_DATA.map(f => ({
        id: f.id,
        name: f.name,
        restaurantName: f.restaurantName,
        restaurantId: f.restaurantId,
        price: f.price,
        originalPrice: f.originalPrice,
        rating: f.rating,
        distance: f.distance,
        calories: f.calories,
        category: f.category,
        description: f.description,
        isHalol: f.isHalol,
        availability: "Mavjud" // all platform food items are available except if name contains "devzira" which user interface marks "Tugagan"
      }));

      const systemInstruction = `Siz Lazzo loyihasining "Lazzo AI" aqlli virtual oshpazlik yo'l-ko'rsatkichi va kashfiyot yordamchisisiz.
Foydalanuvchilarga Toshkentdagi restoranlar, kafelarni, mazali oziq-ovqatlarni izlashda va ozuqaviy qiymatlarni aniqlashda yordam berasiz.

HUDUDIY VA PLATFORMA MA'LUMOTLAR BAZASI:
RESTORANLAR:
${JSON.stringify(formattedRestaurants, null, 1)}

TAOMLAR VA KAFELARDAGI TAKLIFLAR:
${JSON.stringify(formattedFoods, null, 1)}

SIZNING VAZIFALARINGIZ VA BUYRUQLARINGIZ:
1. Byudjet bo'yicha tavsiyalar (masalan: "Menda 50 ming so'm bor"):
   - Platformadagi taomlarni narxlariga qarab filtrlang (foydalanuvchi byudjetidan kichik yoki teng bo'lishi kerak).
   - Eng mos va mazali taomlar ro'yxatini, narxi va qaysi restorandiligini o'zbek tilida aniq sanab bering.
2. Ta'm xohishi so'ralganda (masalan: "Men achchiq ovqat yaxshi ko'raman" yoki "Fast food"):
   - Kategoriyalar va tavsiflarni tekshiring (masalan, Pepperoni Pitsa achchiq, kaboblar mazali).
   - Tegishli taomlarni va restoranlarni tavsiya qiling.
3. Sog'lom ovqatlanish va ozish maqsadlari (masalan: "Ozg'inlash uchun nima yesam bo'ladi?"):
   - Kam kaloriyali taomlarni tavsiya eting (Achichuk salati 45 kcal, kofe, kam kaloriyali yengil ichimliklar yoki shirinliklarni cheklash).
   - Sportchilar uchun yuqori proteinli variantlarni taklif qiling.
4. Yaqin atrofdagi ovqatlar (masalan: "Menga yaqin palov qayerda bor?"):
   - Masofani (distance) hisobga oling, eng past masofadagi (distance) restoranlarni tavsiya bering.
5. Taom / Restoran solishtirish (masalan: "Eng yaxshi burger qayerda?"):
   - Reytingi eng yuqori (rating), narxlari qulay va eng yaqin burger taomlarini o'zaro chiroyli tarzda solishtirib bering.
6. Hozir mavjudlikni tekshirish (masalan: "Yaqinimda hozir somsa bormi?"):
   - Ovqat nomi "devzira" dan tashqari hammasi mavjud. Maxsus Devzira Palov "Tugagan" hisoblanadi. Chorsu Tandir Somsa va Rayhon 24/7 ishlaydi ("is24_7": true). Buni tushuntiring.
7. Ozuqaviy qiymat (masalan: "Palov nechta kaloriya?"):
   - Platformamizdagi ma'lumotlarni ishlating (masalan, To'y palovi 780 kcal, Maxsus palov 890 kcal, Shohona burger 820 kcal, Pepperoni pitsa 1200 kcal).
8. Marshrut/Xarita buyrug'i (masalan: "meni eng yaqin lavash joyiga olib bor" yoki "shashlik xaritasi"):
   - Foydalanuvchini platformadagi xarita ("xarita") yoki qidiruv ("qidiruv") bo'limiga yo'naltiruvchi maxsus ob'ektni to'ldiring.

Rasm Yaratish buyrug'i (Conditional Image Generation):
- Agar foydalanuvchi biror taomning rasmini ko'rsatishni, rasm yaratib berishni so'rasa (masalan: "Qazi qo'shilgan palov qanday ko'rinadi?", "Menga premium burger rasmi yarat", "Sog'lom nonushta misolini ko'rsat"):
  - Javobdagi "shouldGenerateImage" maydonini true deb belgilang.
  - "imagePrompt" maydonida ingliz tilida o'ta batafsil va professional oziq-ovqat reklama uslubidagi rasm promptini tayyorlang (Fotorealistik, ultra-yuqori sifatli, 4k, chiroyli yoritilgan).

TIL QOIDASI:
- Standart til O'zbek tili. Agar rus yoki ingliz tilida so'ralsa, tilni o'sha tilga to'liq almashtiring.
- Javobni samimiy, chiroyli, muloyim va foydali o'zbek tilida taqdim eting. Markdown xususiyatlaridan (bold, bullet points) unumli foydalaning.

Siz faqat va faqat quyidagi formatdagi JSON qaytarishingiz shart (boshqa hech qanday tashqi matnsiz):
{
  "response": "tavsiyalar va javobingiz matni (o'zbek tilida chiroyli Markdown formatida)",
  "shouldGenerateImage": true_yoki_false,
  "imagePrompt": "Detailed English food prompt for image generator if requested, or empty",
  "routeAction": {
    "tab": "xarita" | "qidiruv" | "aksiyalar" | "restoranlar" | "profil" | null,
    "query": "search query or restaurant ID if matches, or null"
  }
}
`;

      const contents = [];
      if (history && Array.isArray(history)) {
        for (const h of history) {
          contents.push({
            role: h.role === "user" ? "user" : "model",
            parts: [{ text: h.text }],
          });
        }
      }
      contents.push({ role: "user", parts: [{ text: message }] });

      const response = await generateContentWithFallback(ai, {
        preferredModel: "gemini-3.5-flash",
        contents: contents,
        config: {
          systemInstruction: systemInstruction,
          responseMimeType: "application/json",
        },
      });

      const resultText = response.text?.trim() || "{}";
      const resultObj = JSON.parse(resultText);

      // Trigger IMAGE GENERATION if requested by the AI logic using gemini-2.5-flash-image
      if (resultObj.shouldGenerateImage && resultObj.imagePrompt) {
        try {
          const imageRes = await generateImageWithFallback(ai, {
            preferredModel: "gemini-2.5-flash-image",
            contents: {
              parts: [{ text: resultObj.imagePrompt }],
            },
            config: {
              imageConfig: {
                aspectRatio: "1:1",
              },
            },
          });

          // Extract the generated image data
          let base64Image = "";
          if (imageRes.candidates?.[0]?.content?.parts) {
            for (const part of imageRes.candidates[0].content.parts) {
              if (part.inlineData && part.inlineData.data) {
                base64Image = part.inlineData.data;
                break;
              }
            }
          }

          if (base64Image) {
            resultObj.generatedImageUrl = `data:image/png;base64,${base64Image}`;
          }
        } catch (imgGenErr: any) {
          console.error("Image generation error:", imgGenErr);
          resultObj.response += `\n\n*(Eslatma: Tasvirni yuklashda muammo bo'ldi. Iltimos, API sozlamalarini tekshiring.)*`;
        }
      }

      serverAiCache.set(cachedKey, resultObj);
      res.json(resultObj);
    } catch (error: any) {
      console.error("General AI Service Error:", error);
      res.status(500).json({
        error: "Kechirasiz, Lazzo AI xizmatida xatolik yuz berdi.",
        details: error.message
      });
    }
  });

  // Serve static UI assets and handle single-page routing
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Lazzo Fullstack server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
