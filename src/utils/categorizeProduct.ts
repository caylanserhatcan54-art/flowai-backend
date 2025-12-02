export function categorizeProduct(product: any) {
  const text = (
    (product.title || "") +
    " " +
    (product.description || "") +
    " " +
    (product.tags || []).join(" ")
  ).toLowerCase();

  const categories = [
    { key: "phone", words: ["telefon", "iphone", "samsung", "huawei", "xiaomi"] },
    { key: "phone-accessory", words: ["kılıf", "case", "cam", "koruyucu", "kordon"] },
    { key: "electronics", words: ["tv", "kulaklık", "hoparlör", "bilgisayar", "şarj", "kablosu"] },
    { key: "fashion", words: ["elbise", "pantolon", "gömlek", "kazak", "etek"] },
    { key: "shoes", words: ["ayakkabı", "sneaker", "bot", "topuklu"] },
    { key: "bags", words: ["çanta", "bag", "bel çantası", "sırt çantası"] },
    { key: "accessories", words: ["gözlük", "şapka", "bere", "kemer", "kolye"] },
    { key: "sport", words: ["spor", "fitness", "koşu", "pilates", "dumbell"] },
    { key: "kitchen", words: ["mutfak", "tencere", "bıçak", "fırın", "tabak"] },
    { key: "home", words: ["yastık", "çarşaf", "perde", "halı"] },
    { key: "tools", words: ["matkap", "hilti", "çekiç", "anahtar", "vida", "alet"] },
    { key: "auto", words: ["oto", "araba", "jant", "oto aksesuar"] },
    { key: "toy", words: ["oyuncak", "lego", "barbie"] },
    { key: "pet", words: ["kedi", "köpek", "mama", "tasması"] },
    { key: "cosmetics", words: ["parfüm", "rimel", "makyaj"] },
    { key: "gift", words: ["hediye", "aksesuar", "takı"] },
  ];

  for (const cat of categories) {
    if (cat.words.some((w) => text.includes(w))) {
      return cat.key;
    }
  }

  return "other";
}
