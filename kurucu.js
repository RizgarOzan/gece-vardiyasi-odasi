// Asistan Kurucu: form girdisi -> ROLE.md + rutin.yaml. Tarayıcıda ve Node'da çalışır, bağımlılık yok.
(function (kok) {
  var SAAT = /^([01]\d|2[0-3]):[0-5]\d$/;
  var GUNLER = ['pzt', 'sal', 'car', 'per', 'cum', 'cmt', 'paz'];
  function temiz(s, maks) { return String(s == null ? '' : s).replace(/[\u0000-\u0008\u000b-\u001f\u007f]/g, '').trim().slice(0, maks); }
  function satirlar(s, maks) { return String(s || '').split(/\r?\n/).map(function (x) { return temiz(x.replace(/^[-*\s]+/, ''), 200); }).filter(Boolean).slice(0, maks); }
  function slug(s) {
    return s.toLowerCase().replace(/ı/g, 'i').replace(/ğ/g, 'g').replace(/ü/g, 'u').replace(/ş/g, 's').replace(/ö/g, 'o').replace(/ç/g, 'c')
      .replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '').slice(0, 40);
  }
  // JSON dizgesi geçerli YAML çift tırnaklı skalerdir: kaçış sorunu yok.
  function q(s) { return JSON.stringify(s); }

  function dogrula(g) {
    var h = [];
    var ad = temiz(g.ad, 60), gorev = temiz(g.gorev, 300);
    if (!ad) h.push('ad: boş olamaz');
    else if (!slug(ad)) h.push('ad: en az bir harf veya rakam içermeli');
    if (!gorev) h.push('gorev: boş olamaz');
    var saat = temiz(g.saat, 5);
    if (!SAAT.test(saat)) h.push('saat: SS:DD biçiminde olmalı (örn. 02:30)');
    var gunler = (g.gunler || []).filter(function (x) { return GUNLER.indexOf(x) >= 0; });
    if (!gunler.length) h.push('gunler: en az bir gün seç');
    if (!satirlar(g.adimlar, 10).length) h.push('adimlar: rutin için en az bir adım yaz');
    return h;
  }

  function uret(g) {
    var hata = dogrula(g);
    if (hata.length) return { hata: hata };
    var ad = temiz(g.ad, 60), id = slug(ad), gorev = temiz(g.gorev, 300);
    var kurallar = satirlar(g.kurallar, 10), adimlar = satirlar(g.adimlar, 10);
    var cikti = temiz(g.cikti, 300) || 'SONUÇ / KANIT / SONRAKİ ADIM';
    var saat = temiz(g.saat, 5);
    var gunler = GUNLER.filter(function (x) { return (g.gunler || []).indexOf(x) >= 0; });

    var role = ['# ' + ad, '', '## Görev', gorev, '', '## Kurallar']
      .concat(kurallar.length ? kurallar.map(function (k) { return '- ' + k; }) : ['- (yok)'])
      .concat(['', '## Çıktı biçimi', cikti, '', '## Not', 'Bu dosya Gece Vardiyası Odası Asistan Kurucu ile üretildi. İçeriği bir yapay zekâ asistanı okur; kuralları kendine göre düzenle.', '']).join('\n');

    var y = ['id: ' + q(id), 'ad: ' + q(ad), 'saat: ' + q(saat), 'gunler:']
      .concat(gunler.map(function (x) { return '  - ' + q(x); }))
      .concat(['adimlar:']).concat(adimlar.map(function (x) { return '  - ' + q(x); }))
      .concat(['cikti: ' + q(cikti), '']).join('\n');

    return {
      id: id,
      dosyalar: { 'ROLE.md': role, 'rutin.yaml': y, 'gunluk.md': '# ' + ad + ' günlüğü\n', 'DEVIR.md': '# ' + ad + ' devir\n' },
      iskelet: [id + '/', '  ROLE.md', '  rutin.yaml', '  gunluk.md', '  DEVIR.md']
    };
  }

  var API = { uret: uret, dogrula: dogrula, slug: slug, GUNLER: GUNLER };
  if (typeof module !== 'undefined' && module.exports) module.exports = API; else kok.Kurucu = API;
})(typeof window !== 'undefined' ? window : this);
