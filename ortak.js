// Bütün temalarda ortak: haftalık düzen, sınıflar, beceriler, sözler
window.PLANS = [];
const ORTAK = {
// Haftalık düzen: her hafta 4 + 3 + 3 = 10 ders
slots: [
  { id: "A", size: 4 }, { id: "B", size: 3 }, { id: "C", size: 3 }
],
classes: [
  { id: "5B", name: "5/B", days: { A: "Salı", B: "Çarşamba", C: "Perşembe" } },
  { id: "5C", name: "5/C", days: { A: "Pazartesi", B: "Çarşamba", C: "Cuma" } }
],
skills: [
  { id: "V", name: "Kelime", color: "var(--sun)" },
  { id: "G", name: "Dilbilgisi", color: "var(--lav)" },
  { id: "L", name: "Dinleme", color: "var(--sky)" },
  { id: "R", name: "Okuma", color: "var(--mint)" },
  { id: "S", name: "Konuşma", color: "var(--pink)" },
  { id: "W", name: "Yazma", color: "var(--peach)" },
  { id: "P", name: "Telaffuz", color: "var(--soft)" }
],

quotes: [
  ["Öğretmek, iki kez öğrenmektir.", "Joseph Joubert"],
  ["Bir öğretmen sonsuzluğu etkiler; etkisinin nerede biteceğini asla bilemez.", "Henry Adams"],
  ["Öğretme sanatı, keşfe yardım etme sanatıdır.", "Mark Van Doren"],
  ["Hazırlık, işin yarısıdır.", "Atasözü"],
  ["İlim ilim bilmektir, ilim kendin bilmektir.", "Yunus Emre"],
  ["Hayatta en hakiki mürşit ilimdir.", "Mustafa Kemal Atatürk"],
  ["Öğretmenlik, iyimserliğin en büyük eylemidir.", "Colleen Wilcox"],
  ["Damlaya damlaya göl olur.", "Atasözü"]
]
};
// Dersleri 4 + 3 + 3 düzenine sırayla dağıtır
function tema(t) {
  const days = []; let n = 0, w = 1;
  while (n < t.lessons.length) {
    for (const s of ORTAK.slots) {
      const ls = t.lessons.slice(n, n + s.size).map(l => l.n);
      if (ls.length) days.push({ id: `W${w}${s.id}`, week: w, slot: s.id, lessons: ls });
      n += s.size;
    }
    w++;
  }
  window.PLANS.push({ ...ORTAK, days, ...t });
}