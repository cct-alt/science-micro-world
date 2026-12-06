// 所有 12 種物質資料，圖片路徑對應 images/ 資料夾內的實物相片
const SUBSTANCES = [
    {
        id: "copper",
        name: "銅",
        formula: "Cu",
        category: "element",
        categoryLabel: "元素（金屬）",
        state: "固體",
        image: "images/copper.jpg",
        is3D: false,
        macroDesc: "紅棕色、具金屬光澤的固體，常見於電線與水管。",
        microDesc: "由單一種「銅原子 (Cu)」整齊且緊密地排列成規則晶格，原子只在原位輕微振動。",
        keyPoints: [
            "屬於純元素，整個結構只有一種原子（Cu）。",
            "原子排列規則且緊密，使金屬堅固並能良好導熱及導電。",
            "原子層在受力時可互相滑動，因此銅可拉成細電線（具延展性）。"
        ],
        legend: [
            { symbol: "Cu", label: "銅原子", color: "#d97742", textColor: "#ffffff" }
        ],
        quizHint: "全部粒子完全相同，排列成整齊緊密的規則陣列，在原位輕微振動。"
    },
    {
        id: "sulphur",
        name: "硫",
        formula: "S₈",
        category: "element",
        categoryLabel: "元素（非金屬）",
        state: "固體",
        image: "images/sulphur.jpg",
        is3D: true,
        macroDesc: "鮮黃色易碎固體或粉末，常見於火山口及火柴原料。",
        microDesc: "每 8 個「硫原子 (S)」以共價鍵連接成皇冠狀的「硫分子 (S₈)」，多個獨立的 S₈ 分子堆疊成固體。",
        keyPoints: [
            "雖然只有一種原子（S），但並非單獨排列，而是每 8 個結合成一個分子（S₈）。",
            "分子與分子之間的引力較弱，所以硫磺固體質脆易碎、熔點較金屬低。"
        ],
        legend: [
            { symbol: "S", label: "硫原子（8 個組成 1 個皇冠狀 S₈ 分子）", color: "#facc15", textColor: "#1e293b" }
        ],
        quizHint: "由同一種黃色非金屬原子組成，每 8 個原子圍成皇冠狀環形分子。"
    },
    {
        id: "diamond",
        name: "鑽石",
        formula: "C（巨型共價結構）",
        category: "element",
        categoryLabel: "元素（非金屬）",
        state: "固體",
        image: "images/diamond.webp",
        is3D: true,
        macroDesc: "無色透明、極度堅硬且璀璨的天然晶體，用於首飾及切割工具。",
        microDesc: "每個「碳原子 (C)」以強共價鍵與另外 4 個碳原子連接，向三維空間無限延伸成極其穩固的立體四面體網狀結構。",
        keyPoints: [
            "與石墨同樣完全由碳原子 (C) 組成，但排列方式截然不同。",
            "立體網狀的強共價鍵非常難以破壞，使鑽石成為自然界最堅硬的物質，熔點極高。"
        ],
        legend: [
            { symbol: "C", label: "碳原子（每個連接 4 個鄰近碳原子）", color: "#334155", textColor: "#ffffff" }
        ],
        quizHint: "單一種原子透過強鍵結向立體四面八方連接成堅固網狀晶體。"
    },
    {
        id: "graphite",
        name: "石墨",
        formula: "C（層狀結構）",
        category: "element",
        categoryLabel: "元素（非金屬）",
        state: "固體",
        image: "images/graphite.jpg",
        is3D: true,
        macroDesc: "灰黑色、觸感滑溜且不透明的固體，常用作鉛筆芯及乾電池電極。",
        microDesc: "每個「碳原子 (C)」在平面內與 3 個碳原子形成六角形蜂巢層片；平行層與層之間只有微弱的引力（以虛線表示）。",
        keyPoints: [
            "與鑽石一樣只含碳原子 (C)，證明「粒子排列方式」決定物質性質。",
            "層間引力微弱，輕輕書寫時層片便會滑動脫落，所以鉛筆能在紙上留痕。"
        ],
        legend: [
            { symbol: "C", label: "碳原子（六角形平面層片）", color: "#475569", textColor: "#ffffff" }
        ],
        quizHint: "單一種原子排成一層層平行的六角形網片，層與層之間以虛線表示弱引力。"
    },
    {
        id: "phosphorus",
        name: "磷",
        formula: "P₄",
        category: "element",
        categoryLabel: "元素（非金屬）",
        state: "固體",
        image: "images/phosphorous.jpg",
        is3D: true,
        macroDesc: "常見非金屬固體，應用於火柴盒摩擦面及肥料製造。",
        microDesc: "每 4 個「磷原子 (P)」連接成立體正四面體形狀的「磷分子 (P₄)」，屬於由獨立分子組成的非金屬元素。",
        keyPoints: [
            "每個獨立的磷分子 (P₄) 包含 4 個相同的磷原子，呈金字塔般的四面體立體結構。",
            "與硫 (S₈)、氧 (O₂) 一樣，屬於分子形態的非金屬元素。"
        ],
        legend: [
            { symbol: "P", label: "磷原子（每 4 個構成正四面體 P₄ 分子）", color: "#f97316", textColor: "#ffffff" }
        ],
        quizHint: "每 4 個相同的非金屬原子互相連接，組成一個個立體三角形金字塔（正四面體）分子。"
    },
    {
        id: "oxygen",
        name: "氧氣",
        formula: "O₂",
        category: "element",
        categoryLabel: "元素（非金屬氣體）",
        state: "氣體",
        image: "images/oxygen.jpg",
        is3D: false,
        macroDesc: "無色無味的氣體，維持生物呼吸及支援燃燒（圖為醫療／工業氧氣樽）。",
        microDesc: "每 2 個「氧原子 (O)」結合成一個雙原子「氧分子 (O₂)」，分子間距很大，在空間內高速自由移動並互相碰撞彈開。",
        keyPoints: [
            "屬於元素（只含氧原子），並以雙原子分子 (O₂) 形式存在。",
            "氣體分子之間空隙極大，因此容易被壓縮貯存在高壓氣樽內。"
        ],
        legend: [
            { symbol: "O", label: "氧原子（成對組成 O₂ 分子）", color: "#ef4444", textColor: "#ffffff" }
        ],
        quizHint: "由相同的兩個原子配對組成氣體分子，在空間中高速移動並互相撞開。"
    },
    {
        id: "water",
        name: "純水",
        formula: "H₂O",
        category: "compound",
        categoryLabel: "化合物（分子）",
        state: "液體",
        image: "images/water.jpg",
        is3D: false,
        macroDesc: "常溫下無色透明、具流動性的液體，是地球生命之源。",
        microDesc: "每個「水分子 (H₂O)」由 1 個氧原子和 2 個氫原子組成 V 形結構。液體分子彼此距離頗近，但可自由滑動與碰撞。",
        keyPoints: [
            "屬於化合物：由氫 (H) 和氧 (O) 兩種不同元素按固定比例 2:1 化學結合而成。",
            "分子不像固體般鎖死在原位，因此液體沒有固定形狀，會隨容器流動。"
        ],
        legend: [
            { symbol: "O", label: "氧原子", color: "#ef4444", textColor: "#ffffff" },
            { symbol: "H", label: "氫原子", color: "#e2e8f0", textColor: "#0f172a" }
        ],
        quizHint: "由兩種原子按 1:2 組成 V 形分子，分子距離較近，可彼此滑動並碰撞。"
    },
    {
        id: "co2",
        name: "二氧化碳",
        formula: "CO₂",
        category: "compound",
        categoryLabel: "化合物（分子）",
        state: "氣體",
        image: "images/carbon_dioxide.jpg",
        is3D: false,
        macroDesc: "無色無味氣體，溶於水可製成有氣飲品，亦可製成乾冰或用於滅火筒。",
        microDesc: "每個「二氧化碳分子 (CO₂)」呈直線排列：中間為 1 個碳原子，兩側各連著 1 個氧原子。分子間距甚大並高速移動碰撞。",
        keyPoints: [
            "屬於化合物，由碳 (C) 與氧 (O) 按固定比例 1:2 組成。",
            "對比水分子 (V 形)，二氧化碳分子呈直線形 (O=C=O)。"
        ],
        legend: [
            { symbol: "C", label: "碳原子", color: "#475569", textColor: "#ffffff" },
            { symbol: "O", label: "氧原子", color: "#ef4444", textColor: "#ffffff" }
        ],
        quizHint: "直線形三原子氣體分子（中間 1 粒、兩側各 1 粒），高速自由移動並彈開。"
    },
    {
        id: "nacl",
        name: "食鹽（氯化鈉）",
        formula: "NaCl",
        category: "compound",
        categoryLabel: "化合物（離子晶體）",
        state: "固體",
        image: "images/NaCl.jpg",
        is3D: false,
        macroDesc: "白色立方體微小晶體，日常必備調味料。",
        microDesc: "由帶正電的「鈉離子 (Na⁺)」與帶負電的「氯離子 (Cl⁻)」嚴格按 1:1 交替排列成立方體規則晶格，只在原位輕微振動。",
        keyPoints: [
            "屬於化合物，並非獨立的小分子，而是兩種不同粒子緊密交替排列的巨型晶格。",
            "微觀粒子呈規則立方陣列，正正解釋為何放大鏡下的食鹽顆粒呈正方晶體。"
        ],
        legend: [
            { symbol: "Na⁺", label: "鈉離子（較細）", color: "#a855f7", textColor: "#ffffff" },
            { symbol: "Cl⁻", label: "氯離子（較大）", color: "#22c55e", textColor: "#052e16" }
        ],
        quizHint: "兩種不同大小和顏色的粒子按 1:1 嚴格交替排成整齊的棋盤晶格。"
    },
    {
        id: "plastic",
        name: "塑膠（聚乙烯）",
        formula: "(C₂H₄)ₙ",
        category: "compound",
        categoryLabel: "化合物（人造聚合物）",
        state: "固體",
        image: "images/plastic.jpg",
        is3D: false,
        macroDesc: "輕巧、防水且可塑造成各種形狀的人造物料（如膠樽、膠袋）。",
        microDesc: "由成千上萬個碳原子 (C) 串連成長主鏈，兩旁連著氫原子 (H)，形成一條條互相纏繞的長鏈巨大分子（聚合物）。",
        keyPoints: [
            "稱為「聚合物」，由無數細小單元首尾相連組成極長的鏈狀分子。",
            "長鏈互相纏繞且有一定柔性，使塑膠輕便、不易碎裂，加熱後可軟化塑形。"
        ],
        legend: [
            { symbol: "C", label: "碳原子（組成骨幹長鏈）", color: "#475569", textColor: "#ffffff" },
            { symbol: "H", label: "氫原子", color: "#e2e8f0", textColor: "#0f172a" }
        ],
        quizHint: "由碳和氫組成極長的鏈狀巨大分子，長鏈在空間中互相彎曲纏繞。"
    },
    {
        id: "wood",
        name: "木頭（纖維素）",
        formula: "天然聚合物為主",
        category: "mixture",
        categoryLabel: "混合物（含天然聚合物）",
        state: "固體",
        image: "images/wood.jpg",
        is3D: false,
        macroDesc: "來自樹木的天然固體材料，表面有明顯平行的木紋，堅韌輕便。",
        microDesc: "主要由天然「纖維素」長鏈大分子組成（含碳 C、氫 H、氧 O），並夾雜木質素與水分；長鏈分子成束平行排列成植物纖維。",
        keyPoints: [
            "木頭屬於天然混合物，當中佔主導的纖維素屬於天然聚合物。",
            "纖維素長鏈沿同一方向平行排列成束，因此木頭呈現清晰木紋並具支撐強度。"
        ],
        legend: [
            { symbol: "C", label: "碳原子", color: "#64748b", textColor: "#ffffff" },
            { symbol: "O", label: "氧原子（連接葡萄糖單元）", color: "#ef4444", textColor: "#ffffff" },
            { symbol: "H", label: "氫原子", color: "#e2e8f0", textColor: "#0f172a" }
        ],
        quizHint: "由碳、氫、氧構成的天然高分子長鏈，整齊地沿同一方向平行排列成纖維束。"
    },
    {
        id: "air",
        name: "空氣",
        formula: "N₂、O₂、CO₂ 等",
        category: "mixture",
        categoryLabel: "混合物（氣體）",
        state: "氣體",
        image: "images/air.jpg",
        is3D: false,
        macroDesc: "包圍地球的無色透明氣體層，由多種氣體混合而成。",
        microDesc: "同時包含多種互不化學結合的氣體分子：約 78% 氮分子 (N₂)、21% 氧分子 (O₂) 及少量二氧化碳 (CO₂)，各自高速移動並互相撞開。",
        keyPoints: [
            "屬於混合物：畫面上可同時看到不同種類、互不相連的分子各自保留原有特性。",
            "對比「純水」與「二氧化碳」，可清楚分辨化合物與混合物在粒子層面的差別。"
        ],
        legend: [
            { symbol: "N", label: "氮原子（組成 N₂，約 78%）", color: "#3b82f6", textColor: "#ffffff" },
            { symbol: "O", label: "氧原子（組成 O₂，約 21%）", color: "#ef4444", textColor: "#ffffff" },
            { symbol: "C", label: "碳原子（與氧組成少量 CO₂）", color: "#475569", textColor: "#ffffff" }
        ],
        quizHint: "同時混雜多種不同種類的氣體分子（最多是藍色雙原子分子，其次是紅色雙原子分子）。"
    }
];