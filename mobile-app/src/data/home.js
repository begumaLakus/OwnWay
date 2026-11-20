// HomeScreen verisi: motivasyon sözleri, banner'lar, rehber kartları ve makaleler.
//
// Makale gövdesi (section.body) şunlardan biridir:
//   - düz string
//   - parça dizisi: string | { bold: '...' } | { italic: '...' }
// '\n' satır sonu olarak çizilir.

export const motivationQuotes = [
  {
    soz: 'Bugün attığın adım, yarının başarısını oluşturur.',
    hatirlatma: 'Başarı, bir anda gelen bir sonuç değil; sabır, emek ve kararlılıkla oluşan bir süreçtir. Bugün attığın küçük bir adım bile seni hedeflerine yaklaştırır. Kendine güven, yoluna devam et ve unutma: Vazgeçmediğin sürece ilerliyorsun.',
    not: 'Bugün hedeflerim için elimden gelenin en iyisini yapacağım.',
  },
  {
    soz: 'Hayatta en büyük zafer hiçbir zaman düşmemekte değil, her düştüğünde ayağa kalkabilmektedir.',
    hatirlatma: 'Zorluklar karşısında pes etmek en kolayıdır. Ancak seni diğerlerinden ayıracak olan, düştüğünde yeniden kalkabilme gücündür. Her yeni gün, yeni bir başlangıç fırsatıdır.',
    not: 'Zorlukları birer basamak olarak göreceğim.',
  },
  {
    soz: 'Gelecek, hayallerinin güzelliğine inananlara aittir.',
    hatirlatma: 'Neyi başarıp başaramayacağına sadece sen karar verirsin. Sınırlarını kendin çizersin. Potansiyelinin farkına var ve onu açığa çıkarmaktan korkma.',
    not: 'Kendi potansiyelime inanıyor ve kendime güveniyorum.',
  },
];

export const personalityData = [
  {
    type: 'Analitik & Araştırmacı',
    icon: '🔬',
    professions: 'Yazılım Geliştirici, Veri Bilimcisi, Doktor, Biyolog',
    difficulty: 'Sürekli öğrenmeyi ve analitik düşünmeyi gerektirir. Uzun süreli zihinsel odaklanma yorucu olabilir. Çözümsüz gibi görünen karmaşık problemlerle sık sık karşılaşılır.',
  },
  {
    type: 'Yaratıcı & Sanatsal',
    icon: '🎨',
    professions: 'Grafik Tasarımcı, İç Mimar, Oyun Tasarımcısı, Yönetmen',
    difficulty: 'İlhamın her zaman gelmemesi ve yaratıcılık tıkanıklığı en büyük zorluktur. Ayrıca eleştirilere açık olmayı ve esnek çalışma saatlerini tolere etmeyi gerektirir.',
  },
  {
    type: 'Sosyal & Yardımsever',
    icon: '🤝',
    professions: 'Psikolog, Öğretmen, İnsan Kaynakları, Hemşire',
    difficulty: 'İnsanlarla sürekli ve yoğun etkileşim duygusal olarak yıpratıcı (burnout) olabilir. Karşınızdaki kişilerin sorunlarını içselleştirmemek büyük bir profesyonellik gerektirir.',
  },
  {
    type: 'Lider & Girişimci',
    icon: '🚀',
    professions: 'Girişimci, Pazarlama Müdürü, Avukat, Satış Uzmanı',
    difficulty: 'Yüksek stres, belirsizlik ve risk alma zorunluluğu vardır. Başarı kadar başarısızlığa da hazırlıklı olmak ve sürekli bir rekabet ortamında liderliği korumak yorucudur.',
  },
  {
    type: 'Pratik & Gerçekçi',
    icon: '🔧',
    professions: 'Makine Mühendisi, İnşaat Mühendisi, Pilot',
    difficulty: 'Fiziksel dayanıklılık veya sahada aktif olmayı gerektirebilir. Kurallara ve güvenlik prosedürlerine katı bir şekilde uymak zorunludur.',
  },
  {
    type: 'Düzenli & Geleneksel',
    icon: '📋',
    professions: 'Muhasebeci, Mali Müşavir, Veri Analisti',
    difficulty: 'Sürekli tekrarlayan (rutin) işler ve yüksek dikkat gereksinimi vardır. En ufak bir hesaplama hatası büyük sorunlara yol açabileceği için hata payı sıfıra yakındır.',
  },
];

export const bannerData = [
  { id: 1, title: 'Geleceğini Keşfet', desc: 'OwnWay ile karakterine en uygun mesleği ve üniversite şehrini anında öğren.', tag: "OWNWAY'İ TANI", img: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?w=800&q=80' },
  { id: 2, title: 'Meslekleri Tanı', desc: 'Geleceğin popüler mesleklerini, çalışma alanlarını ve gereksinimlerini detaylıca incele.', tag: 'MESLEK REHBERİ', img: 'https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=800&q=80' },
  { id: 3, title: 'Şehrini Bul', desc: 'Yaşam tarzına ve beklentilerine en uygun öğrenci şehirlerini haritada keşfet.', tag: 'ŞEHİR ANALİZİ', img: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800&q=80' },
  { id: 4, title: 'Potansiyelini Ortaya Çıkar', desc: 'Kişiliğine en uygun mesleği bulmak için testimizi çöz, sana özel kariyer rotanı çizelim.', tag: 'MESLEK ANALİZ TESTİ', img: 'https://images.unsplash.com/photo-1507537297725-24a1c029d3ca?w=800&q=80' },
];

export const rehberData = [
  { id: 1, title: 'Motivasyon ve Başarı', summary: 'Geleceğini şekillendirmek için ihtiyacın olan o ilk adım...', content: 'Başarı yolculuğunda motivasyonunu yüksek tutmak çok önemlidir. Kendi yeteneklerine inanmak, zorluklar karşısında pes etmemek kariyer basamaklarını tırmanırken en büyük gücün olacaktır. Kendi hedeflerini belirle ve her gün o hedefe bir adım daha yaklaşmak için çalış.\n\n“Bugün attığın adım, yarının başarısını oluşturur.”\n\nBaşarı, bir anda gelen bir sonuç değil; sabır, emek ve kararlılıkla oluşan bir süreçtir. Bugün attığın küçük bir adım bile seni hedeflerine yaklaştırır. Kendine güven, yoluna devam et ve unutma: Vazgeçmediğin sürece ilerliyorsun.\n\nKendime Not: Bugün hedeflerim için elimden gelenin en iyisini yapacağım.', image: 'https://images.unsplash.com/photo-1499750310107-5fef28a66643?w=800' },
  { id: 2, title: 'Hangi Bölümü Seçmeli?', summary: 'Karakter analizine göre sana en uygun rehberlik...', content: 'Üniversite bölümü seçimi hayatındaki en kritik kararlardan biridir. Sadece bölümün popülerliği değil, senin o alana olan tutkun önemlidir. Mühendislik, Tıp, Sosyal Bilimler veya Sanat... Hangi bölüm seni heyecanlandırıyor? OwnWay Kariyer testini çözerek kendi karakterine uygun meslek gruplarını kolayca bulabilirsin.', image: 'https://images.unsplash.com/photo-1434030216411-0b793f4b4173?w=800' },
  { id: 3, title: 'Doğru Öğrenci Şehri', summary: 'Üniversiteyi hangi şehirde okumalı? Beklentilerini belirle...', content: "Üniversite hayatı sadece derslerden ibaret değildir. Okuduğun şehir, sosyal hayatını, kültürel birikimini ve vizyonunu doğrudan etkiler. İstanbul'un dinamiği, Ankara'nın disiplini, İzmir'in rahatlığı veya Eskişehir'in tam bir öğrenci şehri olması... OwnWay Şehir Analizi ile sana en çok hitap eden şehri bulabilirsin.", image: 'https://images.unsplash.com/photo-1524231757912-21f4fe3a7200?w=800' },
  { id: 4, title: 'Yapay Zeka ve Kariyer', summary: 'Geleceğin mesleklerine teknolojinin etkisi nasıl olacak?', content: 'Yapay zeka hızla gelişiyor ve iş dünyasını dönüştürüyor. Bazı meslekler yok olurken bazıları şekil değiştiriyor ve yepyeni iş alanları ortaya çıkıyor. Hangi alanı seçersen seç, teknoloji okuryazarlığı artık zorunlu bir yetenek. Kendini yeniliğe açık tutarak geleceğin aranan isimlerinden biri olabilirsin.', image: 'https://images.unsplash.com/photo-1485827404703-89b55fcc595e?w=800' },
  { id: 5, title: 'Kariyer Planlaması', summary: 'Kariyer rotanı şimdiden çizerek rakiplerinin önüne geç.', content: "Kariyer planlaması mezun olunca değil, üniversiteye hazırlanırken başlar. Hangi alanda yeteneklisin? Nasıl bir çalışma ortamı seni mutlu eder? Stajlar, seminerler ve öğrenci kulüpleri ile kendini şimdiden geliştir. OwnWay'in meslekler kütüphanesi sana bu yolda en büyük rehber olacak.", image: 'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800' },
  { id: 6, title: 'Sınav Stresi Yönetimi', summary: 'Stresi yöneterek gerçek potansiyelini sınava yansıt.', content: 'Sınav stresi her öğrencinin yaşadığı doğal bir süreçtir. Önemli olan bu stresi yönetebilmektir. Düzenli uyku, nefes egzersizleri ve gerçekçi hedefler stresi azaltır. Unutma, sınav sadece bir araçtır, hayatının tek belirleyicisi değildir. Elinden gelenin en iyisini yap ve sonuca değil sürece odaklan.', image: 'https://images.unsplash.com/photo-1434494878577-86c23bcb06b9?w=800' },
];

// id -> { id, title, intro, sections: [{ heading, body }], summary }
// id 1 (motivasyon) özel ekrandır; makale olarak çizilmez.
export const articles = {
  2: {
    id: 2,
    title: 'Hangi Bölümü Seçmelisin? Doğru Kararı Vermek',
    intro: 'Üniversite bölümü seçimi hayatındaki en kritik kararlardan biridir. Sadece bölümün popülerliği değil, senin o alana olan tutkun da önemlidir. Peki hangi kişilik tipine daha yakınsın?',
    sections: personalityData.map((p) => ({
      heading: `${p.icon} ${p.type}`,
      body: [
        { bold: 'Örnek Meslekler: ' },
        `${p.professions}\n`,
        { bold: 'Zorlukları: ' },
        { italic: p.difficulty },
      ],
    })),
    summary: 'Özetle: Meslekleri sadece maaş veya popülerliklerine göre değil, günlük hayat tarzına uygun olup olmadıklarına göre değerlendirmelisin. Kariyer Testimizi çözerek kendine en uygun alanı bulabilirsin!',
  },
  3: {
    id: 3,
    title: 'Öğrenci Şehri Seçerken Nelere Dikkat Edilmeli?',
    intro: 'Öğrencilik yıllarının büyük bir kısmı kampüsten ziyade yaşadığın şehirde geçer. Peki hayatının en güzel 4-5 yılını geçireceğin bu şehri seçerken hangi kriterleri göz önünde bulundurmalısın?',
    sections: [
      { heading: '1. Bütçe ve Yaşam Maliyetleri 💸', body: 'Büyükşehirler (İstanbul, Ankara, İzmir) kültürel anlamda çok zengin olsa da kira ve ulaşım masrafları oldukça yüksektir. Şehri seçerken bütçenle o şehirde rahatça yaşayıp yaşayamayacağını mutlaka hesaplamalısın. Eskişehir, Çanakkale veya Isparta gibi tam bir "öğrenci şehri" olan yerlerde yaşam maliyetleri nispeten daha uygundur.' },
      { heading: '2. Sosyal ve Kültürel İmkanlar 🎭', body: 'Sadece ders çalışmak için değil, kendini geliştirmek için de üniversiteye gidiyorsun. Şehrin tiyatroları, müzeleri, konser alanları var mı? Staj bulma ihtimalin nedir? Kariyer hedefin medya, sanat veya teknoloji ise büyükşehirlerdeki ekosistem seni çok daha hızlı besleyebilir.' },
      { heading: '3. Ulaşım ve Konum 🚆', body: 'Ailene yakın olmak mı istiyorsun yoksa tamamen farklı bir kültürü mü deneyimlemek istiyorsun? Şehrin otobüs, tren ve uçak bağlantılarının ne kadar kolay olduğunu kontrol et. Ayrıca kampüsün şehrin merkezine uzaklığı da günlük yaşamını doğrudan etkileyecek en önemli faktörlerden biridir.' },
    ],
    summary: 'Özetle: Karar verirken sadece üniversitenin adına değil, o şehrin sana katacağı vizyona ve ruh haline de odaklan. Çünkü iyi bir üniversite kadar, seni mutlu eden bir şehir de başarının anahtarıdır.',
  },
  4: {
    id: 4,
    title: 'Yapay Zeka ile Kariyerini ve Sınav Başarını Şekillendir',
    intro: 'Yapay zeka (YZ) hızla gelişiyor ve hem iş dünyasını hem de eğitim sistemini kökten değiştiriyor. Peki bu gücü sadece gelecekteki kariyerin için değil, bugünkü YKS hazırlık sürecin için de nasıl avantaja dönüştürebilirsin?',
    sections: [
      { heading: '1. YKS Çalışmalarında Yapay Zekayı Verimli Kullanmak 🤖', body: 'Uzun ve yorucu paragraf sorularını okumak veya çözemediğin matematik sorularında tıkanıp kalmak artık eskide kaldı. Yapay zekayı bir "özel hoca" gibi kullanabilirsin. Anlamadığın bir konuyu sanki 10 yaşındaki birine anlatırmış gibi basitleştirmesini isteyebilir ya da sana özel günlük çalışma programları hazırlatabilirsin.' },
      {
        heading: '2. YKS İçin Faydalı YZ Araçları 🚀',
        body: [
          { bold: '• ChatGPT & Claude:' },
          ' Konu anlatımı özetleri çıkarmak ve zorlandığın konularda farklı bakış açıları kazanmak için birebirdir. (Örn: "Bana Osmanlı duraklama dönemini 3 maddede özetle")\n',
          { bold: '• Microsoft Math Solver & Photomath:' },
          ' Çözemediğin sayısal soruların mantığını adım adım anlamak için harika alternatiflerdir.\n',
          { bold: '• Gemini:' },
          ' Güncel verilere ulaşmak ve sınav stratejileri hakkında taze tavsiyeler almak için kullanabilirsin.',
        ],
      },
      {
        heading: '3. Yapay Zeka ve Gelecekteki Kariyerin 💼',
        body: [
          'Hangi bölümü seçersen seç (Tıp, Hukuk, Mühendislik veya Sanat), yapay zeka araçlarını iyi kullanabilenler rakiplerinin her zaman bir adım önünde olacak. Unutma; yapay zeka senin mesleğini elinden almayacak, ',
          { bold: 'yapay zekayı çok iyi kullanan başka bir insan seni geride bırakacak' },
          '. Şimdiden "Prompt Engineering" (Etkili komut yazma) becerini geliştirmeye başla.',
        ],
      },
    ],
    summary: 'Özetle: Yapay zekayı tembellik yapmak veya kopyalamak için değil; öğrenme sürecini hızlandırmak, ufkunu genişletmek ve gelecekteki kariyerine yatırım yapmak için bir asistan olarak kullan.',
  },
  5: {
    id: 5,
    title: 'Kariyer Planlaması: Geleceğini Şansa Bırakma',
    intro: 'Kariyer planlaması sadece üniversiteden mezun olunca iş başvurusu yapmaktan ibaret değildir. Aksine, kariyer rotanı şimdiden çizerek rakiplerinin önüne geçebilirsin. Peki bu planlamayı nasıl yapmalısın?',
    sections: [
      { heading: '1. Kendini Tanımakla Başla 🔍', body: 'Her şeyin başı kendini bilmektir. Hangi derslerde başarılısın? İletişim becerilerin kuvvetli mi yoksa tek başına analitik işler yapmak mı seni daha çok tatmin ediyor? Kendi güçlü yönlerini ve geliştirilmesi gereken zayıf yönlerini dürüstçe analiz etmek atacağın en sağlam adımdır.' },
      { heading: '2. Staj, Kulüpler ve Çevre (Networking) 🤝', body: 'Sadece ders çalışmak ve yüksek notlar almak artık yeterli değil. Üniversite yıllarında hatta lisede katıldığın öğrenci kulüpleri, gönüllülük projeleri ve yaptığın stajlar sana paha biçilemez deneyimler kazandırır. Erken yaşta oluşturduğun çevre (network), mezun olduğunda kapıları açacak en güçlü anahtardır.' },
      { heading: '3. Esnek Ol ve Alternatif Planlar Hazırla 🗺️', body: 'Sadece tek bir hedefe kilitlenip diğer tüm yolları kapatmak büyük bir risktir. Dünyanın veya senin ilgi alanlarının değişebileceğini unutma. "Mühendislik olmazsa Veri Bilimi", "Tıp olmazsa Eczacılık" gibi esnek "B" ve "C" planlarının olması, yaşayacağın stresi büyük oranda azaltacaktır.' },
    ],
    summary: 'Özetle: Kariyer bir varış noktası değil, uzun bir yolculuktur. Hedeflerini belirle ama değişime de her zaman açık ol. En iyi kariyer, senin potansiyelini ve yeteneklerini en iyi yansıtan kariyerdir.',
  },
  6: {
    id: 6,
    title: 'Sınav Stresiyle Başa Çıkma Sanatı 🌿',
    intro: 'Sınav dönemi yaklaşırken kalp atışlarının hızlanması ve zamanın yetmeyeceği hissi tamamen doğaldır. Asıl mesele stresi tamamen sıfırlamak değil, onu seni ileri taşıyacak bir itici güce dönüştürmektir.',
    sections: [
      { heading: '1. Stresi Kabul Et ve Sebebini Anla 🧘‍♀️', body: 'Stres aslında vücudunun sana "bu konu benim için önemli" deme şeklidir. Ancak kontrolü kaybettiğinde bir engele dönüşür. Sınav anında "Ya başaramazsam?" düşüncesi aklına geldiğinde derhal o düşünceyi durdurup, "Şu an kontrol edebileceğim tek şey önümdeki bu soru" düşüncesine odaklan.' },
      { heading: '2. Nefes ve Mola Teknikleri (Pomodoro) ⏱️', body: 'Saatlerce masadan kalkmadan çalışmak beynini yorar ve stresi artırır. 25 dakika çalışma ve 5 dakika mola (Pomodoro tekniği) gibi yöntemlerle zihnini taze tut. Mola anlarında telefona bakmak yerine, pencereyi açıp derin derin nefes alarak gözlerini uzaklara odakla.' },
      { heading: '3. Uyku ve Beslenme Düzeni 🍎', body: 'Uykusuz bir beyin, tehlike altındaymış gibi hisseder ve panik hormonları salgılar. Sınavdan önceki gece değil, aylar öncesinden günlük 7-8 saatlik kaliteli bir uyku rutini oluşturmalısın. Şekerli gıdalar yerine ceviz, badem ve bol su tüketimi dikkatini ve dinginliğini artıracaktır.' },
    ],
    summary: 'Özetle: Sınav sadece bir bilgi ölçümüdür, senin değerinin veya zekanın tek göstergesi değildir. Elinden gelenin en iyisini yap ve gerisini akışa bırak. Sen bir sınav sonucundan çok daha fazlasısın!',
  },
};
