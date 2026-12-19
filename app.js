/* نظام إدارة الورشة — تطبيق ويب عربي يعمل بالكامل في المتصفح.
   البيانات تتحفظ على الجهاز نفسه (localStorage) مع تصدير/استيراد نسخة. */
(function () {
  'use strict';

  /* ============================ helpers ============================ */
  const LS = 'workshop_erp_v1';
  const CUR = () => (DB && DB.settings && DB.settings.currency) || 'ج.م';
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => Array.from((r || document).querySelectorAll(s));
  const uid = () => 'x' + Math.random().toString(36).slice(2, 9);
  const pad2 = n => String(n).padStart(2, '0');
  const todayISO = () => { const d = new Date(); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); };
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const num = v => { const n = parseFloat(String(v == null ? '' : v).replace(/[,\s]/g, '')); return isNaN(n) ? 0 : n; };
  const fmt = n => { const v = Math.round((+n || 0) * 100) / 100; return v.toLocaleString('en-US', { maximumFractionDigits: 2 }); };
  const money = n => fmt(n) + ' ' + CUR();
  const dt = d => { if (!d) return '—'; const p = String(d).slice(0, 10).split('-'); return p[2] + '/' + p[1] + '/' + p[0]; };
  const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر'];
  const monthLabel = ym => { const p = String(ym).split('-'); return (MONTHS[+p[1] - 1] || '') + ' ' + p[0]; };
  function ic(name, size) {
    const sz = size || 20;
    const p = {
      dash: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
      orders: '<path d="M9 4h6a2 2 0 0 1 2 2v13a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V6a2 2 0 0 1 2-2z"/><path d="M9 10h6M9 14h4"/>',
      inventory: '<path d="M21 8v8a2 2 0 0 1-1 1.7l-7 4a2 2 0 0 1-2 0l-7-4A2 2 0 0 1 3 16V8a2 2 0 0 1 1-1.7l7-4a2 2 0 0 1 2 0l7 4A2 2 0 0 1 21 8z"/><path d="M3.3 7 12 12l8.7-5M12 22V12"/>',
      purchases: '<path d="M3 7h11v9H3zM14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.6"/><circle cx="17" cy="18" r="1.6"/>',
      invoices: '<rect x="2.5" y="5" width="19" height="14" rx="2"/><path d="M2.5 10h19"/>',
      reports: '<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
      settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.9l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-2.9 1.2 2 2 0 1 1-4 0 1.7 1.7 0 0 0-2.9-1.2l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1A1.7 1.7 0 0 0 3 15a2 2 0 1 1 0-4 1.7 1.7 0 0 0 1.4-2.9l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1A1.7 1.7 0 0 0 10 4.6a2 2 0 1 1 4 0 1.7 1.7 0 0 0 2.9 1.4l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1A1.7 1.7 0 0 0 21 12a2 2 0 1 1 0 4z"/>',
      more: '<path d="M4 7h16M4 12h16M4 17h16"/>',
      plus: '<path d="M12 5v14M5 12h14"/>',
      search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
      print: '<path d="M6 9V3h12v6M6 18H4a1 1 0 0 1-1-1v-6a1 1 0 0 1 1-1h16a1 1 0 0 1 1 1v6a1 1 0 0 1-1 1h-2"/><rect x="6" y="14" width="12" height="7" rx="1"/>',
      save: '<path d="M4 4h11l5 5v11a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M8 4v6h8V4M8 20v-6h8v6"/>',
      wrench: '<path d="M15.5 3.5a4.5 4.5 0 0 0-5.9 5.9L3 16v5h5l6.6-6.6a4.5 4.5 0 0 0 5.9-5.9l-2.9 2.9-2.9-2.9z"/>',
      logout: '<path d="M9 21H5a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h4"/><path d="M16 17l5-5-5-5M21 12H9"/>',
      back: '<path d="M9 14 4 9l5-5"/><path d="M4 9h9a6 6 0 0 1 0 12h-2"/>',
      empty: '<path d="M3 7h18v12a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/><path d="M3 7l3-3h12l3 3M9 12h6"/>'
    }[name] || '';
    return '<svg viewBox="0 0 24 24" width="' + sz + '" height="' + sz + '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="display:inline-block;vertical-align:-4px">' + p + '</svg>';
  }

  const daysBetween = (a, b) => Math.round((new Date(b) - new Date(a)) / 86400000);
  const monthKey = d => String(d || '').slice(0, 7);

  const STATUSES = ['انتظار', 'شغال', 'منتظر قطع', 'جاهز للتسليم', 'تم التسليم', 'ملغي'];
  const ST_CLASS = { 'انتظار': 'st-wait', 'شغال': 'st-work', 'منتظر قطع': 'st-parts', 'جاهز للتسليم': 'st-ready', 'تم التسليم': 'st-done', 'ملغي': 'st-cancel' };
  const OPEN_ST = ['انتظار', 'شغال', 'منتظر قطع', 'جاهز للتسليم'];
  const PAY_METHODS = ['كاش', 'تحويل', 'محفظة', 'آجل'];

  /* ============================ state ============================ */
  let DB = null, S = null, view = 'dash', params = {}, tmp = {};

  function load() { try { const raw = localStorage.getItem(LS); return raw ? JSON.parse(raw) : null; } catch (e) { return null; } }
  function persist() { try { localStorage.setItem(LS, JSON.stringify(DB)); } catch (e) { toast('تعذر الحفظ — مساحة المتصفح ممتلئة'); } }
  const isMgr = () => !!S && S.role === 'manager';

  /* ============================ seed (demo data) ============================ */
  function dAgo(n) { const d = new Date(); d.setDate(d.getDate() - n); return d.getFullYear() + '-' + pad2(d.getMonth() + 1) + '-' + pad2(d.getDate()); }

  function seed() {
    const parts = [
      ['OIL-5W30', 'زيت موتور 5W-30 (4 لتر)', 'عبوة', 1180, 1550, 12, 3],
      ['FLT-OIL', 'فلتر زيت', 'قطعة', 110, 190, 14, 4],
      ['FLT-AIR', 'فلتر هواء', 'قطعة', 160, 260, 8, 3],
      ['BRK-FR', 'تيل فرامل أمامي', 'طقم', 780, 1250, 6, 2],
      ['BRK-RR', 'تيل فرامل خلفي', 'طقم', 620, 1000, 5, 2],
      ['BAT-70', 'بطارية 70 أمبير', 'قطعة', 3050, 3900, 3, 2],
      ['SPK-4', 'بوجيهات (4 قطع)', 'طقم', 320, 520, 8, 3],
      ['BLT-TIM', 'طقم سير كاتينة', 'طقم', 1450, 2100, 3, 2],
      ['SHK-FR', 'مساعدين أمامي (زوج)', 'زوج', 1900, 2700, 3, 2],
      ['LMP-H4', 'لمبة H4', 'قطعة', 90, 180, 18, 6],
      ['AIR-FLT', 'فلتر تكييف', 'قطعة', 220, 350, 6, 3],
      ['WPR', 'مساحات (زوج)', 'زوج', 180, 320, 8, 4]
    ].map(p => ({ id: uid(), sku: p[0], name: p[1], unit: p[2], cost: p[3], price: p[4], qty: p[5], minQty: p[6] }));

    const techs = [{ id: uid(), name: 'صابر — ميكانيكا' }, { id: uid(), name: 'كريم — كهرباء' }, { id: uid(), name: 'محمد — عفشة' }];
    const custs = [
      { id: uid(), name: 'أحمد سعيد', phone: '0100 000 1122', note: '' },
      { id: uid(), name: 'محمود عبد الله', phone: '0111 000 3344', note: 'يفضل الاتصال بعد 6 م' },
      { id: uid(), name: 'هدى فتحي', phone: '0122 000 5566', note: '' },
      { id: uid(), name: 'شركة النقل السريع', phone: '0155 000 7788', note: 'حساب شهري' },
      { id: uid(), name: 'كريم منصور', phone: '0100 000 9900', note: '' }
    ];
    const P = sku => parts.find(p => p.sku === sku);
    const T = i => techs[i].id;
    const C = i => custs[i].id;
    const seq = { order: 1001, invoice: 2001, purchase: 3001 };
    const orders = [], movements = [], purchases = [];

    function mk(o) {
      const ord = {
        id: uid(), no: 'WO-' + (seq.order++), createdAt: o.date, customerId: o.cust, plate: o.plate, model: o.model,
        km: o.km || '', faults: o.faults, techId: o.tech, status: o.status, dueDate: o.due || '',
        deliveredAt: o.delivered || '', items: [], payments: [], invoiceNo: o.inv || ''
      };
      (o.parts || []).forEach(it => {
        const p = P(it[0]);
        ord.items.push({ id: uid(), kind: 'part', partId: p.id, desc: p.name, qty: it[1], cost: p.cost, price: it[2] });
        p.qty -= it[1];
        movements.push({ id: uid(), date: o.date, partId: p.id, qty: -it[1], type: 'out', ref: ord.no, note: 'صرف على أمر شغل' });
      });
      (o.labor || []).forEach(l => ord.items.push({ id: uid(), kind: 'labor', desc: l[0], qty: 1, cost: l[1], price: l[2] }));
      (o.pays || []).forEach(p => ord.payments.push({ id: uid(), date: p[0], amount: p[1], method: p[2], note: '' }));
      orders.push(ord);
      return ord;
    }

    mk({ date: dAgo(34), cust: C(0), plate: 'س ط ع 4821', model: 'تويوتا كورولا 2018', km: 132000, faults: 'صوت في العفشة الأمامية مع مطبات', tech: T(2), status: 'تم التسليم', due: dAgo(32), delivered: dAgo(32), inv: 'INV-' + (seq.invoice++), parts: [['SHK-FR', 1, 2900], ['BRK-FR', 1, 1300]], labor: [['مصنعية تغيير مساعدين', 300, 700], ['مصنعية تيل فرامل', 100, 300]], pays: [[dAgo(32), 5200, 'كاش']] });
    mk({ date: dAgo(26), cust: C(1), plate: 'ر ن ب 1177', model: 'هيونداي إلنترا 2020', km: 88000, faults: 'صيانة دورية 80 ألف + زيت وفلاتر', tech: T(0), status: 'تم التسليم', due: dAgo(25), delivered: dAgo(24), inv: 'INV-' + (seq.invoice++), parts: [['OIL-5W30', 1, 1600], ['FLT-OIL', 1, 200], ['FLT-AIR', 1, 280], ['SPK-4', 1, 550]], labor: [['مصنعية صيانة', 150, 400]], pays: [[dAgo(24), 3030, 'تحويل']] });
    mk({ date: dAgo(16), cust: C(2), plate: 'أ ب ج 9034', model: 'فيات 128', km: 210000, faults: 'العربية بتسخن وبتفصل', tech: T(1), status: 'تم التسليم', due: dAgo(15), delivered: dAgo(14), inv: 'INV-' + (seq.invoice++), parts: [['BLT-TIM', 1, 2400]], labor: [['مصنعية كاتينة', 400, 900], ['كشف كهرباء', 0, 200]], pays: [[dAgo(14), 3500, 'كاش']] });
    mk({ date: dAgo(12), cust: C(3), plate: 'ط ق ل 2210', model: 'إيسوزو نقل خفيف 2019', km: 145000, faults: 'تيل فرامل خلفي + لمبات', tech: T(2), status: 'تم التسليم', due: dAgo(11), delivered: dAgo(10), inv: 'INV-' + (seq.invoice++), parts: [['BRK-RR', 1, 1050], ['LMP-H4', 2, 200]], labor: [['مصنعية فرامل', 120, 300]], pays: [[dAgo(10), 1550, 'تحويل']] });
    mk({ date: dAgo(11), cust: C(4), plate: 'ن ص ر 7731', model: 'ميتسوبيشي لانسر 2016', km: 176000, faults: 'عمرة موتور كاملة بعد تسريب زيت', tech: T(0), status: 'تم التسليم', due: dAgo(9), delivered: dAgo(9), inv: 'INV-' + (seq.invoice++), parts: [['OIL-5W30', 1, 1650], ['FLT-OIL', 1, 220], ['SPK-4', 1, 600]], labor: [['عمرة موتور ومصنعية', 1200, 3800]], pays: [[dAgo(9), 4000, 'كاش'], [dAgo(6), 2270, 'كاش']] });
    mk({ date: dAgo(9), cust: C(4), plate: 'م ك س 5566', model: 'كيا سيراتو 2021', km: 61000, faults: 'بطارية بتفضي كل يومين', tech: T(1), status: 'تم التسليم', due: dAgo(8), delivered: dAgo(8), inv: 'INV-' + (seq.invoice++), parts: [['BAT-70', 1, 4100]], labor: [['كشف دينامو', 0, 250]], pays: [[dAgo(8), 4350, 'كاش']] });
    mk({ date: dAgo(7), cust: C(1), plate: 'ر ن ب 1177', model: 'هيونداي إلنترا 2020', km: 89300, faults: 'رجة في الفرامل الأمامية', tech: T(2), status: 'تم التسليم', due: dAgo(6), delivered: dAgo(6), inv: 'INV-' + (seq.invoice++), parts: [['BRK-FR', 1, 1350], ['OIL-5W30', 1, 1600]], labor: [['مصنعية فرامل', 100, 400]], pays: [[dAgo(6), 3350, 'كاش']] });
    mk({ date: dAgo(5), cust: C(2), plate: 'أ ب ج 9034', model: 'فيات 128', km: 210900, faults: 'فلتر تكييف + مساحات', tech: T(1), status: 'تم التسليم', due: dAgo(4), delivered: dAgo(4), inv: 'INV-' + (seq.invoice++), parts: [['AIR-FLT', 1, 380], ['WPR', 1, 350]], labor: [['مصنعية تغيير', 0, 150]], pays: [[dAgo(4), 880, 'كاش']] });
    mk({ date: dAgo(4), cust: C(0), plate: 'س ط ع 4821', model: 'تويوتا كورولا 2018', km: 133000, faults: 'بوجيهات وزيت', tech: T(0), status: 'تم التسليم', due: dAgo(3), delivered: dAgo(3), inv: 'INV-' + (seq.invoice++), parts: [['SPK-4', 1, 600], ['OIL-5W30', 1, 1600]], labor: [['مصنعية', 150, 350]], pays: [[dAgo(3), 2550, 'تحويل']] });
    mk({ date: dAgo(2), cust: C(3), plate: 'ط ق ل 2210', model: 'إيسوزو نقل خفيف 2019', km: 145600, faults: 'صوت في المساعدين الأمامي', tech: T(2), status: 'تم التسليم', due: dAgo(1), delivered: dAgo(1), inv: 'INV-' + (seq.invoice++), parts: [['SHK-FR', 1, 2900]], labor: [['مصنعية مساعدين', 300, 700]], pays: [[dAgo(1), 2000, 'كاش']] });
    mk({ date: dAgo(2), cust: C(2), plate: 'ف ت ح 3311', model: 'رينو لوجان 2019', km: 96000, faults: 'تيل فرامل أمامي + كشف', tech: T(2), status: 'جاهز للتسليم', due: dAgo(-1), inv: '', parts: [['BRK-FR', 1, 1350]], labor: [['مصنعية فرامل', 100, 300]], pays: [[dAgo(1), 500, 'كاش']] });
    mk({ date: dAgo(1), cust: C(1), plate: 'ر ن ب 1177', model: 'هيونداي إلنترا 2020', km: 89900, faults: 'تغيير زيت + فلتر تكييف', tech: T(0), status: 'شغال', due: dAgo(1), inv: '', parts: [['OIL-5W30', 1, 1600], ['AIR-FLT', 1, 380]], labor: [['مصنعية تغيير زيت', 60, 150]], pays: [] });
    mk({ date: dAgo(0), cust: C(4), plate: 'ن ص ر 7731', model: 'ميتسوبيشي لانسر 2016', km: 177200, faults: 'مساحات + لمبة نور', tech: T(1), status: 'انتظار', due: dAgo(-3), inv: '', parts: [['WPR', 1, 350], ['LMP-H4', 1, 200]], labor: [], pays: [] });

    purchases.push({ id: uid(), no: 'PUR-' + (seq.purchase++), date: dAgo(20), supplier: 'مخزن الشرق لقطع الغيار', invoiceNo: 'A-8812', items: [{ partId: P('OIL-5W30').id, qty: 6, unitCost: 1180 }, { partId: P('FLT-OIL').id, qty: 10, unitCost: 110 }, { partId: P('FLT-AIR').id, qty: 4, unitCost: 160 }], paid: true });
    purchases.push({ id: uid(), no: 'PUR-' + (seq.purchase++), date: dAgo(10), supplier: 'التوفيق لقطع الغيار', invoiceNo: 'B-1140', items: [{ partId: P('BRK-FR').id, qty: 3, unitCost: 790 }, { partId: P('BAT-70').id, qty: 2, unitCost: 3050 }], paid: false });
    purchases.forEach(pu => pu.items.forEach(it => movements.push({ id: uid(), date: pu.date, partId: it.partId, qty: it.qty, type: 'in', ref: pu.no, note: 'توريد من ' + pu.supplier })));

    return {
      v: 1,
      settings: { workshopName: 'ورشة الأمانة للسيارات', phone: '0100 000 0000', address: 'الف يوم — بيانات تجريبية', currency: 'ج.م', demo: true, lastBackup: null, createdAt: todayISO() },
      users: [{ id: uid(), name: 'أ. عبد الرحمن', role: 'manager', pin: '1234' }, { id: uid(), name: 'منى', role: 'reception', pin: '1111' }],
      technicians: techs, customers: custs, parts, orders, purchases, movements,
      expenses: [
        { id: uid(), date: dAgo(20), label: 'إيجار الورشة', amount: 4500 },
        { id: uid(), date: dAgo(18), label: 'كهرباء ومياه', amount: 620 },
        { id: uid(), date: dAgo(4), label: 'إيجار الورشة', amount: 4500 }
      ],
      seq
    };
  }

  /* ============================ derived values ============================ */
  const orderTotal = o => (o.items || []).reduce((s, i) => s + num(i.qty) * num(i.price), 0);
  const orderCost = o => (o.items || []).reduce((s, i) => s + num(i.qty) * num(i.cost), 0);
  const orderPaid = o => (o.payments || []).reduce((s, p) => s + num(p.amount), 0);
  const orderDue = o => orderTotal(o) - orderPaid(o);
  const partById = id => DB.parts.find(p => p.id === id);
  const custById = id => DB.customers.find(c => c.id === id);
  const techById = id => DB.technicians.find(t => t.id === id);
  const custName = id => { const c = custById(id); return c ? c.name : 'عميل نقدي'; };
  const custPhone = id => { const c = custById(id); return c ? c.phone : ''; };
  const payState = o => { const t = orderTotal(o), p = orderPaid(o); if (t <= 0) return ['بدون مبلغ', 'st-wait']; if (p <= 0) return ['غير مدفوع', 'st-cancel']; if (p + 0.5 < t) return ['مدفوع جزئي', 'st-parts']; return ['مدفوع', 'st-ready']; };
  const lowStock = () => DB.parts.filter(p => num(p.qty) <= num(p.minQty));
  const openOrders = () => DB.orders.filter(o => OPEN_ST.includes(o.status));
  const outstanding = () => DB.orders.filter(o => o.status !== 'ملغي').reduce((s, o) => s + Math.max(0, orderDue(o)), 0);

  /* ============================ router / shell ============================ */
  function navItems() {
    const all = [
      { k: 'dash', label: 'لوحة التحكم', short: 'اللوحة', icon: 'dash' },
      { k: 'orders', label: 'أوامر الشغل', short: 'أوامر', icon: 'orders' },
      { k: 'inventory', label: 'المخزون', short: 'مخزون', icon: 'inventory' },
      { k: 'purchases', label: 'المشتريات', short: 'مشتريات', icon: 'purchases' },
      { k: 'invoices', label: 'الفواتير', short: 'فواتير', icon: 'invoices' },
      { k: 'reports', label: 'التقارير', short: 'تقارير', icon: 'reports' },
      { k: 'settings', label: 'الإعدادات', short: 'إعدادات', icon: 'settings' }
    ];
    return isMgr() ? all : all.filter(n => ['dash', 'orders', 'inventory', 'invoices'].includes(n.k));
  }

  function go(v, p) { view = v; params = p || {}; window.scrollTo(0, 0); render(); }

  function render() {
    const app = $('#app');
    if (!S) { app.className = ''; app.innerHTML = loginHTML(); return; }
    app.className = 'shell';
    const nav = navItems();
    const head = nav.slice(0, 4);
    const rest = nav.slice(4);
    window.scrollTo(0, 0);
    app.innerHTML = `
      <aside class="side">
        <div class="logo"><div class="mark">${ic('wrench',20)}</div><div><b>${esc(DB.settings.workshopName)}</b><small>نظام إدارة الورشة</small></div></div>
        ${nav.map(n => `<button class="navlink ${view === n.k ? 'active' : ''}" data-act="nav" data-view="${n.k}"><span class="ic">${ic(n.icon)}</span>${n.label}</button>`).join('')}
        <div style="margin-top:auto;padding:10px 8px">
          <div style="color:#9db4c4;font-size:11.5px;margin-bottom:8px">${esc(S.name)} · ${isMgr() ? 'مدير' : 'استقبال'}</div>
          <button class="btn btn-sm btn-block" data-act="logout" style="background:rgba(255,255,255,.08);border-color:rgba(255,255,255,.15);color:#fff">خروج</button>
        </div>
      </aside>
      <div class="main">
        <div class="topbar">
          <div class="brandmini"><div class="dot">${ic('wrench',15)}</div><span>${esc(DB.settings.workshopName)}</span></div>
          <div class="spacer"></div>
          <span class="rolebadge">${isMgr() ? 'مدير' : 'استقبال'}</span>
          <button class="btn btn-sm" data-act="logout">خروج</button>
        </div>
        <div class="content">${contentHTML()}</div>
        <nav class="bottomnav">
          ${head.map(n => `<button class="bn ${view === n.k ? 'active' : ''}" data-act="nav" data-view="${n.k}"><span class="ic">${ic(n.icon, 22)}</span>${n.short}</button>`).join('')}
          <button class="bn ${rest.some(n => n.k === view) ? 'active' : ''}" data-act="moremenu"><span class="ic">${ic('more', 22)}</span>المزيد</button>
        </nav>
      </div>`;
  }

  function contentHTML() {
    switch (view) {
      case 'dash': return dashView();
      case 'orders': return ordersView();
      case 'order': return orderView(params.id);
      case 'inventory': return inventoryView();
      case 'purchases': return purchasesView();
      case 'invoices': return invoicesView();
      case 'reports': return reportsView();
      case 'settings': return settingsView();
      default: return dashView();
    }
  }

  /* ============================ login ============================ */
  function loginHTML() {
    const users = DB.users;
    const picked = tmp.loginUser || users[0].id;
    tmp.loginUser = picked;
    tmp.pin = tmp.pin || '';
    return `<div class="login"><div class="box">
      <div class="logo">${ic('wrench',26)}</div>
      <h1>${esc(DB.settings.workshopName)}</h1>
      <p class="sub">نظام إدارة الورشة — أوامر شغل ومخزون وفواتير</p>
      <div class="userpick">
        ${users.map(u => `<button class="${u.id === picked ? 'on' : ''}" data-act="pickuser" data-id="${u.id}">${esc(u.name)}<div class="tiny">${u.role === 'manager' ? 'مدير' : 'استقبال'}</div></button>`).join('')}
      </div>
      ${DB.settings.demo ? `<button class="btn btn-primary btn-block" data-act="quicklogin" style="margin-bottom:12px">دخول سريع كمدير</button>` : ''}
      <div class="pinrow">${[0, 1, 2, 3].map(i => `<div class="pindot ${tmp.pin.length > i ? 'f' : ''}">${tmp.pin.length > i ? '•' : ''}</div>`).join('')}</div>
      <div class="keypad">
        ${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(d => `<button data-act="pin" data-d="${d}">${d}</button>`).join('')}
        <button data-act="pin" data-d="del">${ic('back', 18)}</button>
        <button data-act="pin" data-d="0">0</button>
        <button data-act="pin" data-d="ok" style="background:var(--brand);color:#fff;border-color:var(--brand)">دخول</button>
      </div>
      ${DB.settings.demo ? `<div class="demo-note">نسخة تجريبية — المدير: 1234 · الاستقبال: 1111</div>` : `<div class="demo-note">اكتب الرقم السري الخاص بالمستخدم المختار</div>`}
    </div></div>`;
  }

  function tryLogin() {
    const u = DB.users.find(x => x.id === tmp.loginUser);
    if (!u) return;
    if (tmp.pin === u.pin) {
      S = u; sessionStorage.setItem('erp_sess', u.id); tmp.pin = '';
      go('dash'); toast('أهلاً ' + u.name);
    } else {
      tmp.pin = ''; render(); toast('الرقم السري غلط');
    }
  }

  /* ============================ dashboard ============================ */
  function dashView() {
    const open = openOrders();
    const ready = DB.orders.filter(o => o.status === 'جاهز للتسليم');
    const today = DB.orders.filter(o => o.createdAt === todayISO());
    const low = lowStock();
    const late = open.filter(o => o.dueDate && o.dueDate < todayISO());
    const mk = monthKey(todayISO());
    const ms = monthStats(mk);
    const mRev = ms.revenue, mProfit = ms.profit;
    const recent = DB.orders.slice().sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || '')).slice(0, 5);

    return `
      <div class="pagehead">
        <div><h1>${greet()}</h1><p>${new Date().toLocaleDateString('ar-EG-u-nu-latn', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}</p></div>
        <div class="actions"><button class="btn btn-accent" data-act="neworder">${ic('plus',16)} أمر شغل جديد</button></div>
      </div>

      ${backupBanner()}

      <div class="grid g4">
        <div class="stat"><div class="k">عربيات داخلة النهاردة</div><div class="v mono">${today.length}</div><div class="s">أوامر شغل مفتوحة</div></div>
        <div class="stat"><div class="k">شغالين الآن</div><div class="v mono">${open.length}</div><div class="s">${ready.length} جاهز للتسليم</div></div>
        <div class="stat ${outstanding() > 0 ? 'hl' : ''}"><div class="k">مستحقات على العملاء</div><div class="v mono">${money(outstanding())}</div><div class="s">من أوامر لم تُسدَّد بالكامل</div></div>
        ${isMgr() ? `<div class="stat ${mProfit >= 0 ? 'good' : 'bad'}"><div class="k">ربح ${monthLabel(mk)}</div><div class="v mono">${money(mProfit)}</div><div class="s">إيراد ${money(mRev)}</div></div>`
        : `<div class="stat"><div class="k">جاهز للتسليم</div><div class="v mono">${ready.length}</div><div class="s">ابلغ العميل</div></div>`}
      </div>

      ${(low.length || late.length) ? `<div class="section-title"><h2>محتاج انتباهك</h2></div><div class="grid g2">
        ${low.length ? `<div class="card"><div class="flex" style="margin-bottom:8px"><span class="pill low">مخزون تحت الحد</span><span class="tiny">${low.length} قطعة</span></div>
          ${low.slice(0, 5).map(p => `<div style="padding:7px 0;border-bottom:1px dashed #e8edf2"><div style="font-size:13px;font-weight:600">${esc(p.name)}</div><div class="tiny mono">متاح ${fmt(p.qty)} ${esc(p.unit)} · الحد ${fmt(p.minQty)}</div></div>`).join('')}
          <button class="btn btn-sm btn-block" style="margin-top:8px" data-act="nav" data-view="inventory">افتح المخزون</button></div>` : ''}
        ${late.length ? `<div class="card"><div class="flex" style="margin-bottom:8px"><span class="pill warn">متأخر عن التسليم</span><span class="tiny">${late.length} أمر</span></div>
          ${late.slice(0, 5).map(o => `<div style="padding:7px 0;border-bottom:1px dashed #e8edf2"><div style="font-size:13px;font-weight:600">${esc(o.plate)}</div><div class="tiny">${esc(o.model)} · مستحق ${dt(o.dueDate)}</div></div>`).join('')}
          <button class="btn btn-sm btn-block" style="margin-top:8px" data-act="nav" data-view="orders">افتح أوامر الشغل</button></div>` : ''}
      </div>` : ''}

      <div class="section-title"><h2>آخر أوامر الشغل</h2><button class="link" data-act="nav" data-view="orders">الكل</button></div>
      <div class="card pad0">${recent.length ? `<div class="rowlist">${recent.map(orderRow).join('')}</div>` : emptyBox('مفيش أوامر شغل لسه', 'أول أمر شغل هيتسجل هنا', 'neworder', 'أمر شغل جديد')}</div>
    `;
  }

  function greet() {
    const h = new Date().getHours();
    const g = h < 12 ? 'صباح الخير' : h < 18 ? 'مساء الخير' : 'مساء الخير';
    return g + '، ' + esc((S.name || '').replace(/^أ\.\s*/, '').split(' ')[0] || S.name);
  }

  function backupBanner() {
    const lb = DB.settings.lastBackup;
    if (lb && daysBetween(lb, todayISO()) < 7) return '';
    return `<div class="banner"><span class="flex" style="gap:8px;align-items:flex-start">${ic('save')}<span>بياناتك محفوظة على الجهاز ده بس. اعمل نسخة احتياطية كل فترة عشان متضيعش.</span></span>
      <button class="btn btn-sm" data-act="export">تصدير نسخة</button></div>`;
  }

  function emptyBox(title, sub, act, label) {
    return `<div class="empty"><div class="big">${ic('empty',36)}</div><p>${esc(title)}${sub ? '<br><span class="tiny">' + esc(sub) + '</span>' : ''}</p>${act ? `<button class="btn btn-primary btn-sm" data-act="${act}">${label}</button>` : ''}</div>`;
  }

  function orderRow(o) {
    const due = orderDue(o);
    return `<button class="rowitem" data-act="openorder" data-id="${o.id}">
      <div class="main-col">
        <div class="t">${esc(o.plate)} <span class="badge ${ST_CLASS[o.status] || 'st-wait'}">${esc(o.status)}</span></div>
        <div class="m">${esc(o.no)} · ${esc(custName(o.customerId))} · ${esc(o.model)}</div>
      </div>
      <div class="end">
        <div class="amount mono">${money(orderTotal(o))}</div>
        <div class="sub">${due > 0.5 ? 'باقي ' + fmt(due) : 'مسدد'}</div>
      </div>
    </button>`;
  }

  /* ============================ orders list ============================ */
  function ordersView() {
    const f = tmp.oFilter || 'all';
    const search = (tmp.oSearch || '').trim();
    let list = DB.orders.slice().sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
    if (f === 'open') list = list.filter(o => OPEN_ST.includes(o.status));
    else if (f === 'late') list = list.filter(o => OPEN_ST.includes(o.status) && o.dueDate && o.dueDate < todayISO());
    else if (f === 'unpaid') list = list.filter(o => orderDue(o) > 0.5 && o.status !== 'ملغي');
    else if (f === 'done') list = list.filter(o => o.status === 'تم التسليم');
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(o => (o.plate + ' ' + o.model + ' ' + o.no + ' ' + custName(o.customerId) + ' ' + custPhone(o.customerId) + ' ' + (o.faults || '')).toLowerCase().includes(q));
    }
    const tabs = [['all', 'الكل'], ['open', 'مفتوحة'], ['late', 'متأخرة'], ['unpaid', 'عليها باقي'], ['done', 'تم التسليم']];
    return `
      <div class="pagehead"><div><h1>أوامر الشغل</h1><p>${list.length} أمر</p></div>
        <div class="actions"><button class="btn btn-accent" data-act="neworder">${ic('plus',16)} أمر جديد</button></div></div>
      <div class="searchbar"><span class="ic">${ic('search')}</span><input id="orderSearch" placeholder="ابحث برقم اللوحة أو اسم العميل أو رقم الأمر" value="${esc(search)}"></div>
      <div class="tabs">${tabs.map(t => `<button class="tab ${f === t[0] ? 'active' : ''}" data-act="ofilter" data-f="${t[0]}">${t[1]}</button>`).join('')}</div>
      <div class="card pad0">${list.length ? `<div class="rowlist">${list.map(orderRow).join('')}</div>` : emptyBox('مفيش أوامر هنا', 'جرّب فلتر تاني أو ابدأ أمر جديد')}</div>`;
  }

  /* ============================ order detail ============================ */
  function orderView(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o) return emptyBox('الأمر مش موجود');
    const total = orderTotal(o), cost = orderCost(o), paid = orderPaid(o), due = total - paid;
    const ps = payState(o);
    const parts = (o.items || []).filter(i => i.kind === 'part');
    const labor = (o.items || []).filter(i => i.kind === 'labor');
    return `
      <div class="pagehead">
        <div>
          <div class="flex wrap" style="margin-bottom:4px"><button class="btn btn-sm" data-act="nav" data-view="orders">→ رجوع</button>
          <span class="badge ${ST_CLASS[o.status] || 'st-wait'}">${esc(o.status)}</span></div>
          <h1>${esc(o.plate)}</h1>
          <p>${esc(o.model)} · ${esc(o.no)} · دخل ${dt(o.createdAt)}</p>
        </div>
        <div class="actions">
          <button class="btn" data-act="status" data-id="${o.id}">تغيير الحالة</button>
          <button class="btn" data-act="print" data-id="${o.id}">${ic('print',16)} فاتورة</button>
        </div>
      </div>

      <div class="two-col order-cols">
        <div>
          <div class="card">
            <div class="section-title" style="margin-top:0"><h2>بيانات العربية والعميل</h2><button class="link" data-act="editorder" data-id="${o.id}">تعديل</button></div>
            <div class="kv"><span class="k">العميل</span><span class="v">${esc(custName(o.customerId))} ${custPhone(o.customerId) ? '· ' + esc(custPhone(o.customerId)) : ''}</span></div>
            <div class="kv"><span class="k">العربية</span><span class="v">${esc(o.model)} · ${esc(o.plate)}</span></div>
            <div class="kv"><span class="k">العداد</span><span class="v mono">${o.km ? fmt(o.km) + ' كم' : '—'}</span></div>
            <div class="kv"><span class="k">الفني المسؤول</span><span class="v">${esc((techById(o.techId) || {}).name || '—')}</span></div>
            <div class="kv"><span class="k">ميعاد التسليم</span><span class="v ${o.dueDate && o.dueDate < todayISO() && OPEN_ST.includes(o.status) ? '' : ''}">${dt(o.dueDate)}</span></div>
            <div style="margin-top:10px"><div class="tiny">الأعطال والشكوى</div><div style="font-size:13.5px;margin-top:3px">${esc(o.faults || '—')}</div></div>
          </div>

          <div class="card" style="margin-top:12px">
            <div class="section-title" style="margin-top:0"><h2>قطع الغيار المصروفة</h2><button class="link" data-act="addpartline" data-id="${o.id}">${ic('plus',14)} صرف قطعة</button></div>
            ${parts.length ? parts.map(i => lineRow(o, i)).join('') : `<div class="tiny">مفيش قطع مصروفة على الأمر ده.</div>`}
          </div>

          <div class="card" style="margin-top:12px">
            <div class="section-title" style="margin-top:0"><h2>المصنعية وأعمال أخرى</h2><button class="link" data-act="addlabor" data-id="${o.id}">${ic('plus',14)} بند</button></div>
            ${labor.length ? labor.map(i => lineRow(o, i)).join('') : `<div class="tiny">مفيش بنود مصنعية.</div>`}
          </div>

          <div class="card" style="margin-top:12px">
            <div class="section-title" style="margin-top:0"><h2>المدفوعات</h2><button class="link" data-act="addpay" data-id="${o.id}">${ic('plus',14)} دفعة</button></div>
            ${(o.payments || []).length ? o.payments.map(p => `<div class="kv"><span class="k">${dt(p.date)} · ${esc(p.method)}${p.note ? ' · ' + esc(p.note) : ''}</span><span class="v mono">${money(p.amount)} <button class="btn btn-sm btn-danger" data-act="delpay" data-id="${o.id}" data-pid="${p.id}" style="margin-right:6px">حذف</button></span></div>`).join('') : `<div class="tiny">مفيش مدفوعات مسجلة.</div>`}
          </div>
        </div>

        <div class="side-sum">
          <div class="card">
            <div class="section-title" style="margin-top:0"><h2>الحساب</h2><span class="badge ${ps[1]}">${ps[0]}</span></div>
            <div class="kv"><span class="k">إجمالي الفاتورة</span><span class="v mono">${money(total)}</span></div>
            ${isMgr() ? `<div class="kv"><span class="k">تكلفة القطع والمصنعية</span><span class="v mono">${money(cost)}</span></div>
            <div class="kv"><span class="k">الربح</span><span class="v mono" style="color:${total - cost >= 0 ? 'var(--ok)' : 'var(--danger)'}">${money(total - cost)}</span></div>` : ''}
            <div class="kv"><span class="k">المدفوع</span><span class="v mono">${money(paid)}</span></div>
            <div class="kv"><span class="k">الباقي</span><span class="v mono" style="color:${due > 0.5 ? 'var(--danger)' : 'var(--ok)'}">${money(due)}</span></div>
            <div style="margin-top:10px"><button class="btn btn-primary btn-block" data-act="addpay" data-id="${o.id}">تسجيل دفعة</button></div>
          </div>
          <div class="card" style="margin-top:12px">
            <div class="tiny">رقم الفاتورة</div>
            <div class="mono" style="font-weight:800">${esc(o.invoiceNo || 'لسه متعملتش')}</div>
            <div class="tiny" style="margin-top:8px">الفاتورة بتتعمل تلقائي أول مرة تطبعها أو لما تسلم العربية.</div>
          </div>
          ${isMgr() ? `<div class="card" style="margin-top:12px">
            <div class="tiny">إجراءات</div>
            <div class="actions" style="margin-top:8px">
              <button class="btn btn-danger btn-sm" data-act="delorder" data-id="${o.id}">حذف الأمر</button>
            </div></div>` : ''}
        </div>
      </div>`;
  }

  function lineRow(o, i) {
    return `<div style="padding:9px 0;border-bottom:1px dashed #e8edf2">
      <div style="display:flex;justify-content:space-between;gap:10px;align-items:baseline">
        <div style="font-size:13.5px;font-weight:600">${esc(i.desc)}</div>
        <div class="mono" style="font-weight:800;white-space:nowrap">${money(num(i.qty) * num(i.price))}</div>
      </div>
      <div style="display:flex;justify-content:space-between;gap:8px;align-items:center;margin-top:5px">
        <div class="tiny">${fmt(i.qty)} × ${fmt(i.price)}${isMgr() ? ` · تكلفة ${fmt(i.cost)}` : ''}</div>
        <div class="actions" style="gap:6px">
          <button class="btn btn-sm" data-act="editline" data-id="${o.id}" data-lid="${i.id}">تعديل</button>
          <button class="btn btn-sm btn-danger" data-act="delline" data-id="${o.id}" data-lid="${i.id}">حذف</button>
        </div>
      </div></div>`;
  }
  /* ============================ inventory ============================ */
  function stockValue() { return DB.parts.reduce((s, p) => s + num(p.qty) * num(p.cost), 0); }

  function inventoryView() {
    const q = (tmp.iSearch || '').trim().toLowerCase();
    let list = DB.parts.slice().sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    if (tmp.iLow) list = list.filter(p => num(p.qty) <= num(p.minQty));
    if (q) list = list.filter(p => (p.name + ' ' + p.sku).toLowerCase().includes(q));
    const low = lowStock().length;
    return `
      <div class="pagehead"><div><h1>المخزون</h1><p>${DB.parts.length} صنف · ${low} تحت الحد الأدنى</p></div>
        <div class="actions"><button class="btn btn-accent" data-act="newpart">${ic('plus',16)} صنف جديد</button></div></div>
      <div class="grid g3" style="margin-bottom:12px">
        <div class="stat"><div class="k">أصناف</div><div class="v mono">${DB.parts.length}</div></div>
        <div class="stat ${low ? 'bad' : 'good'}"><div class="k">تحت الحد الأدنى</div><div class="v mono">${low}</div></div>
        ${isMgr() ? `<div class="stat"><div class="k">قيمة المخزون (بالتكلفة)</div><div class="v mono">${money(stockValue())}</div></div>` : `<div class="stat"><div class="k">إجمالي القطع</div><div class="v mono">${fmt(DB.parts.reduce((s, p) => s + num(p.qty), 0))}</div></div>`}
      </div>
      <div class="searchbar"><span class="ic">${ic('search')}</span><input id="invSearch" placeholder="ابحث باسم القطعة أو الكود" value="${esc(tmp.iSearch || '')}"></div>
      <div class="tabs"><button class="tab ${!tmp.iLow ? 'active' : ''}" data-act="ilow" data-f="0">كل الأصناف</button>
        <button class="tab ${tmp.iLow ? 'active' : ''}" data-act="ilow" data-f="1">تحت الحد فقط</button></div>
      <div class="card pad0">${list.length ? `<div class="rowlist">${list.map(p => {
      const isLow = num(p.qty) <= num(p.minQty);
      return `<button class="rowitem" data-act="openpart" data-id="${p.id}">
        <div class="main-col"><div class="t">${esc(p.name)} ${isLow ? '<span class="pill low">تحت الحد</span>' : ''}</div>
          <div class="m">${esc(p.sku)} · ${esc(p.unit)} · بيع ${fmt(p.price)}${isMgr() ? ' · تكلفة ' + fmt(p.cost) : ''}</div></div>
        <div class="end"><div class="amount mono">${fmt(p.qty)}</div><div class="sub">حد ${fmt(p.minQty)}</div></div></button>`;
    }).join('')}</div>` : emptyBox('مفيش أصناف مطابقة', 'ضيف صنف جديد أو غيّر البحث')}</div>`;
  }

  function partModal(id) {
    const p = id ? partById(id) : null;
    const mv = p ? DB.movements.filter(m => m.partId === p.id).slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 12) : [];
    const typeLabel = t => t === 'in' ? 'توريد' : t === 'out' ? 'صرف' : 'تسوية';
    openModal(p ? 'تعديل صنف' : 'صنف جديد', `
      <form data-form="part" data-id="${p ? p.id : ''}">
        <div class="field"><label>اسم القطعة</label><input name="name" required value="${esc(p ? p.name : '')}" placeholder="مثال: فلتر زيت"></div>
        <div class="row2">
          <div class="field"><label>الكود</label><input name="sku" value="${esc(p ? p.sku : '')}" placeholder="FLT-OIL"></div>
          <div class="field"><label>الوحدة</label><input name="unit" value="${esc(p ? p.unit : 'قطعة')}"></div>
        </div>
        <div class="row2">
          <div class="field"><label>سعر التكلفة</label><input name="cost" type="number" step="any" inputmode="decimal" value="${p ? p.cost : ''}" required></div>
          <div class="field"><label>سعر البيع للعميل</label><input name="price" type="number" step="any" inputmode="decimal" value="${p ? p.price : ''}" required></div>
        </div>
        <div class="row2">
          <div class="field"><label>الكمية الحالية</label><input name="qty" type="number" step="any" inputmode="decimal" value="${p ? p.qty : 0}" required></div>
          <div class="field"><label>الحد الأدنى</label><input name="minQty" type="number" step="any" inputmode="decimal" value="${p ? p.minQty : 0}"></div>
        </div>
        <button class="btn btn-primary btn-block" type="submit">حفظ</button>
      </form>
      ${p ? `<div class="divider"></div><div class="flex" style="justify-content:space-between"><b style="font-size:14px">حركة الصنف</b><button class="btn btn-sm" data-act="adjust" data-id="${p.id}">تسوية كمية</button></div>
        ${mv.length ? mv.map(m => `<div class="kv"><span class="k">${dt(m.date)} · ${typeLabel(m.type)} ${m.ref ? '· ' + esc(m.ref) : ''}</span><span class="v mono" style="color:${num(m.qty) < 0 ? 'var(--danger)' : 'var(--ok)'}">${num(m.qty) > 0 ? '+' : ''}${fmt(m.qty)}</span></div>`).join('') : '<div class="tiny">مفيش حركة لسه.</div>'}
        ${isMgr() ? `<div style="margin-top:12px"><button class="btn btn-danger btn-sm btn-block" data-act="delpart" data-id="${p.id}">حذف الصنف</button></div>` : ''}` : ''}
    `);
  }

  /* ============================ purchases ============================ */
  const purchaseTotal = pu => (pu.items || []).reduce((s, i) => s + num(i.qty) * num(i.unitCost), 0);

  function purchasesView() {
    const list = DB.purchases.slice().sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const mk = monthKey(todayISO());
    const monthSum = DB.purchases.filter(p => monthKey(p.date) === mk).reduce((s, p) => s + purchaseTotal(p), 0);
    const unpaid = DB.purchases.filter(p => !p.paid).reduce((s, p) => s + purchaseTotal(p), 0);
    return `
      <div class="pagehead"><div><h1>المشتريات</h1><p>فواتير الموردين — بتزود المخزون تلقائي</p></div>
        <div class="actions"><button class="btn btn-accent" data-act="newpurchase">${ic('plus',16)} فاتورة مورد</button></div></div>
      <div class="grid g3" style="margin-bottom:12px">
        <div class="stat"><div class="k">مشتريات ${monthLabel(mk)}</div><div class="v mono">${money(monthSum)}</div></div>
        <div class="stat ${unpaid > 0 ? 'hl' : ''}"><div class="k">فواتير موردين غير مسددة</div><div class="v mono">${money(unpaid)}</div></div>
        <div class="stat"><div class="k">عدد الفواتير</div><div class="v mono">${DB.purchases.length}</div></div>
      </div>
      <div class="card pad0">${list.length ? `<div class="rowlist">${list.map(pu => `<button class="rowitem" data-act="openpurchase" data-id="${pu.id}">
        <div class="main-col"><div class="t">${esc(pu.supplier)} ${pu.paid ? '<span class="pill ok">مسددة</span>' : '<span class="pill warn">غير مسددة</span>'}</div>
          <div class="m">${esc(pu.no)} · ${dt(pu.date)} · ${(pu.items || []).length} صنف</div></div>
        <div class="end"><div class="amount mono">${money(purchaseTotal(pu))}</div></div></button>`).join('')}</div>`
        : emptyBox('مفيش فواتير مشتريات', 'سجّل أول فاتورة مورد عشان المخزون يتحدث')}</div>`;
  }

  function purchaseModal(id) {
    const pu = id ? DB.purchases.find(x => x.id === id) : null;
    if (pu) {
      openModal('فاتورة مورد', `
        <div class="kv"><span class="k">المورد</span><span class="v">${esc(pu.supplier)}</span></div>
        <div class="kv"><span class="k">رقم الفاتورة</span><span class="v">${esc(pu.invoiceNo || '—')} · ${esc(pu.no)}</span></div>
        <div class="kv"><span class="k">التاريخ</span><span class="v">${dt(pu.date)}</span></div>
        <div class="divider"></div>
        ${(pu.items || []).map(i => `<div class="kv"><span class="k">${esc((partById(i.partId) || {}).name || 'صنف محذوف')} × ${fmt(i.qty)}</span><span class="v mono">${money(num(i.qty) * num(i.unitCost))}</span></div>`).join('')}
        <div class="divider"></div>
        <div class="kv"><span class="k">الإجمالي</span><span class="v mono">${money(purchaseTotal(pu))}</span></div>
        <div class="actions" style="margin-top:12px">
          <button class="btn" data-act="togglepaid" data-id="${pu.id}">${pu.paid ? 'اعتبرها غير مسددة' : 'اعتبرها مسددة'}</button>
          ${isMgr() ? `<button class="btn btn-danger" data-act="delpurchase" data-id="${pu.id}">حذف الفاتورة</button>` : ''}
        </div>`);
      return;
    }
    tmp.pItems = [];
    openModal('فاتورة مورد جديدة', `
      <form data-form="purchase">
        <div class="field"><label>المورد</label><input name="supplier" required placeholder="اسم المورد / المخزن"></div>
        <div class="row2">
          <div class="field"><label>رقم فاتورة المورد</label><input name="invoiceNo" placeholder="A-1234"></div>
          <div class="field"><label>التاريخ</label><input name="date" type="date" value="${todayISO()}" required></div>
        </div>
        <div class="divider"></div>
        <div class="tiny" style="margin-bottom:6px">الأصناف</div>
        <div id="pItems"></div>
        <div class="row2" style="margin-top:8px">
          <div class="field"><label>الصنف</label><select id="pPart">${DB.parts.map(p => `<option value="${p.id}">${esc(p.name)}</option>`).join('')}</select></div>
          <div class="field"><label>الكمية</label><input id="pQty" type="number" step="any" inputmode="decimal" value="1"></div>
        </div>
        <div class="row2">
          <div class="field"><label>سعر التكلفة للوحدة</label><input id="pCost" type="number" step="any" inputmode="decimal" placeholder="اتركه فاضي لآخر تكلفة"></div>
          <div class="field" style="display:flex;align-items:flex-end"><button class="btn btn-block" type="button" data-act="padd">إضافة الصنف</button></div>
        </div>
        <button class="btn btn-primary btn-block" type="submit" style="margin-top:6px">حفظ الفاتورة وتوريد المخزون</button>
      </form>`);
    renderPItems();
  }

  function renderPItems() {
    const box = $('#pItems');
    if (!box) return;
    box.innerHTML = tmp.pItems.length ? tmp.pItems.map((i, idx) => `<div class="kv"><span class="k">${esc(i.name)} × ${fmt(i.qty)}</span>
      <span class="v mono">${money(num(i.qty) * num(i.unitCost))} <button class="btn btn-sm btn-danger" type="button" data-act="pdel" data-idx="${idx}">حذف</button></span></div>`).join('')
      : '<div class="tiny">لسه مفيش أصناف في الفاتورة.</div>';
  }
  /* ============================ invoices ============================ */
  function invoicesView() {
    const f = tmp.invFilter || 'all';
    let list = DB.orders.filter(o => o.invoiceNo || o.status === 'تم التسليم').slice().sort((a, b) => (b.deliveredAt || b.createdAt || '').localeCompare(a.deliveredAt || a.createdAt || ''));
    if (f === 'unpaid') list = list.filter(o => orderDue(o) > 0.5);
    if (f === 'paid') list = list.filter(o => orderDue(o) <= 0.5);
    const tot = list.reduce((s, o) => s + orderTotal(o), 0);
    const due = list.reduce((s, o) => s + Math.max(0, orderDue(o)), 0);
    return `
      <div class="pagehead"><div><h1>الفواتير والمدفوعات</h1><p>${list.length} فاتورة</p></div></div>
      <div class="grid g3" style="margin-bottom:12px">
        <div class="stat"><div class="k">إجمالي الفواتير</div><div class="v mono">${money(tot)}</div></div>
        <div class="stat ${due > 0 ? 'hl' : ''}"><div class="k">الباقي على العملاء</div><div class="v mono">${money(due)}</div></div>
        <div class="stat good"><div class="k">المحصّل</div><div class="v mono">${money(tot - due)}</div></div>
      </div>
      <div class="tabs">${[['all', 'الكل'], ['unpaid', 'عليها باقي'], ['paid', 'مسددة']].map(t => `<button class="tab ${f === t[0] ? 'active' : ''}" data-act="invfilter" data-f="${t[0]}">${t[1]}</button>`).join('')}</div>
      <div class="card pad0">${list.length ? `<div class="rowlist">${list.map(o => {
      const st = payState(o);
      return `<button class="rowitem" data-act="openorder" data-id="${o.id}">
        <div class="main-col"><div class="t">${esc(o.invoiceNo || o.no)} <span class="badge ${st[1]}">${st[0]}</span></div>
          <div class="m">${esc(o.plate)} · ${esc(custName(o.customerId))} · ${dt(o.deliveredAt || o.createdAt)}</div></div>
        <div class="end"><div class="amount mono">${money(orderTotal(o))}</div><div class="sub">${orderDue(o) > 0.5 ? 'باقي ' + fmt(orderDue(o)) : 'مسدد'}</div></div></button>`;
    }).join('')}</div>` : emptyBox('مفيش فواتير هنا', 'الفواتير بتتعمل لما تسلّم العربية أو تطبع الفاتورة')}</div>`;
  }

  /* ============================ reports ============================ */
  function monthsList() {
    const set = new Set();
    DB.orders.forEach(o => { if (o.deliveredAt) set.add(monthKey(o.deliveredAt)); if (o.createdAt) set.add(monthKey(o.createdAt)); });
    DB.purchases.forEach(p => set.add(monthKey(p.date)));
    DB.expenses.forEach(x => set.add(monthKey(x.date)));
    set.add(monthKey(todayISO()));
    return Array.from(set).filter(Boolean).sort().reverse();
  }

  function monthStats(ym) {
    const del = DB.orders.filter(o => o.status === 'تم التسليم' && monthKey(o.deliveredAt) === ym);
    const revenue = del.reduce((s, o) => s + orderTotal(o), 0);
    const partsCost = del.reduce((s, o) => s + o.items.filter(i => i.kind === 'part').reduce((a, i) => a + num(i.qty) * num(i.cost), 0), 0);
    const laborCost = del.reduce((s, o) => s + o.items.filter(i => i.kind === 'labor').reduce((a, i) => a + num(i.qty) * num(i.cost), 0), 0);
    const otherExp = DB.expenses.filter(x => monthKey(x.date) === ym).reduce((s, x) => s + num(x.amount), 0);
    const purchasesSum = DB.purchases.filter(p => monthKey(p.date) === ym).reduce((s, p) => s + purchaseTotal(p), 0);
    const collected = DB.orders.reduce((s, o) => s + (o.payments || []).filter(p => monthKey(p.date) === ym).reduce((a, p) => a + num(p.amount), 0), 0);
    const profit = revenue - partsCost - laborCost - otherExp;
    const byPart = {};
    DB.movements.filter(m => monthKey(m.date) === ym && m.type === 'out').forEach(m => { byPart[m.partId] = (byPart[m.partId] || 0) + Math.abs(num(m.qty)); });
    const top = Object.entries(byPart).sort((a, b) => b[1] - a[1]).slice(0, 5).map(x => ({ name: (partById(x[0]) || {}).name || 'صنف محذوف', qty: x[1] }));
    return { revenue, partsCost, laborCost, otherExp, purchasesSum, collected, profit, top, count: del.length };
  }

  function reportsView() {
    const months = monthsList();
    const ym = params.month || tmp.rmonth || months[0] || monthKey(todayISO());
    const st = monthStats(ym);
    const margin = st.revenue > 0 ? Math.round((st.profit / st.revenue) * 100) : 0;
    const outstandingList = DB.orders.filter(o => orderDue(o) > 0.5 && o.status !== 'ملغي').sort((a, b) => orderDue(b) - orderDue(a)).slice(0, 8);
    const hist = months.slice(0, 6);
    return `
      <div class="pagehead"><div><h1>التقارير</h1><p>إيراد ومصروف وربح وأكتر قطع بتتحرك</p></div>
        <div class="actions"><select data-act="rmonth" style="width:auto">${months.map(m => `<option value="${m}" ${m === ym ? 'selected' : ''}>${monthLabel(m)}</option>`).join('')}</select></div></div>
      <div class="grid g4">
        <div class="stat"><div class="k">إيراد ${monthLabel(ym)}</div><div class="v mono">${money(st.revenue)}</div><div class="s">${st.count} فاتورة</div></div>
        <div class="stat"><div class="k">تكلفة مباشرة</div><div class="v mono">${money(st.partsCost + st.laborCost)}</div><div class="s">قطع ${fmt(st.partsCost)} + مصنعية ${fmt(st.laborCost)}</div></div>
        <div class="stat"><div class="k">مصاريف أخرى</div><div class="v mono">${money(st.otherExp)}</div><div class="s">إيجار وكهربا وماشابه</div></div>
        <div class="stat ${st.profit >= 0 ? 'good' : 'bad'}"><div class="k">صافي الربح</div><div class="v mono">${money(st.profit)}</div><div class="s">هامش ${margin}%</div></div>
      </div>
      <div class="two-col" style="margin-top:12px">
        <div>
          <div class="card">
            <div class="section-title" style="margin-top:0"><h2>الكاش في الشهر</h2></div>
            <div class="kv"><span class="k">اللي حصّلته من العملاء</span><span class="v mono">${money(st.collected)}</span></div>
            <div class="kv"><span class="k">مشتريات قطع غيار</span><span class="v mono">${money(st.purchasesSum)}</span></div>
            <div class="kv"><span class="k">مصاريف أخرى</span><span class="v mono">${money(st.otherExp)}</span></div>
            <div class="kv"><span class="k">صافي الكاش</span><span class="v mono" style="color:${st.collected - st.purchasesSum - st.otherExp >= 0 ? 'var(--ok)' : 'var(--danger)'}">${money(st.collected - st.purchasesSum - st.otherExp)}</span></div>
            <div class="tiny" style="margin-top:8px">المشتريات بتطلع من الكاش، لكن في حساب الربح بنحسب القطع المستهلكة فعلًا في الشغل.</div>
          </div>
          <div class="card" style="margin-top:12px">
            <div class="section-title" style="margin-top:0"><h2>أكتر قطع بتتحرك</h2></div>
            ${st.top.length ? st.top.map(t => `<div class="kv"><span class="k">${esc(t.name)}</span><span class="v mono">${fmt(t.qty)}</span></div>`).join('') : '<div class="tiny">مفيش صرف قطع في الشهر ده.</div>'}
          </div>
        </div>
        <div>
          <div class="card">
            <div class="section-title" style="margin-top:0"><h2>مستحقات</h2><span class="pill ${outstanding() > 0 ? 'warn' : 'ok'}">${money(outstanding())}</span></div>
            ${outstandingList.length ? outstandingList.map(o => `<button class="kv" style="width:100%;background:none;border:0;border-bottom:1px dashed #e8edf2;text-align:right;cursor:pointer;font-family:inherit" data-act="openorder" data-id="${o.id}">
              <span class="k">${esc(o.plate)} · ${esc(custName(o.customerId))}</span><span class="v mono">${money(orderDue(o))}</span></button>`).join('') : '<div class="tiny">مفيش مستحقات.</div>'}
          </div>
          <div class="card" style="margin-top:12px">
            <div class="section-title" style="margin-top:0"><h2>آخر 6 شهور</h2></div>
            <div style="overflow:auto"><table style="width:100%;border-collapse:collapse;font-size:12.5px">
              <tr style="color:var(--muted);text-align:right"><th style="padding:6px 4px">الشهر</th><th>إيراد</th><th>ربح</th></tr>
              ${hist.map(m => { const s2 = monthStats(m); return `<tr style="border-top:1px solid var(--line)"><td style="padding:7px 4px">${monthLabel(m)}</td><td class="mono">${fmt(s2.revenue)}</td><td class="mono" style="color:${s2.profit >= 0 ? 'var(--ok)' : 'var(--danger)'}">${fmt(s2.profit)}</td></tr>`; }).join('')}
            </table></div>
          </div>
        </div>
      </div>`;
  }

  /* ============================ settings ============================ */
  function settingsView() {
    return `
      <div class="pagehead"><div><h1>الإعدادات</h1><p>بيانات الورشة والمستخدمين والنسخ الاحتياطي</p></div></div>
      <div class="two-col">
        <div>
          <div class="card">
            <div class="section-title" style="margin-top:0"><h2>بيانات الورشة</h2></div>
            <form data-form="settings">
              <div class="field"><label>اسم الورشة</label><input name="workshopName" value="${esc(DB.settings.workshopName)}" required></div>
              <div class="row2">
                <div class="field"><label>تليفون</label><input name="phone" value="${esc(DB.settings.phone || '')}"></div>
                <div class="field"><label>العملة</label><input name="currency" value="${esc(DB.settings.currency || 'ج.م')}"></div>
              </div>
              <div class="field"><label>العنوان</label><input name="address" value="${esc(DB.settings.address || '')}"></div>
              <button class="btn btn-primary btn-block" type="submit">حفظ</button>
            </form>
          </div>
          <div class="card" style="margin-top:12px">
            <div class="section-title" style="margin-top:0"><h2>النسخ الاحتياطي</h2></div>
            <p class="tiny" style="margin-top:0">البيانات محفوظة في المتصفح على الجهاز ده. صدّر نسخة كل فترة، وتقدر تستوردها على جهاز تاني.</p>
            <div class="actions">
              <button class="btn btn-primary" data-act="export">تصدير نسخة (ملف)</button>
              <button class="btn" data-act="importbtn">استيراد نسخة</button>
              <input type="file" id="importFile" accept="application/json,.json" style="display:none">
            </div>
            <div class="tiny" style="margin-top:8px">آخر نسخة: ${DB.settings.lastBackup ? dt(DB.settings.lastBackup) : 'ولا مرة'}</div>
          </div>
          ${isMgr() ? `<div class="card" style="margin-top:12px">
            <div class="section-title" style="margin-top:0"><h2>مصاريف تشغيل</h2><button class="link" data-act="addexp">${ic('plus',14)} مصروف</button></div>
            ${DB.expenses.length ? DB.expenses.slice().sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 8).map(x => `<div class="kv"><span class="k">${dt(x.date)} · ${esc(x.label)}</span><span class="v mono">${money(x.amount)} <button class="btn btn-sm btn-danger" data-act="delexp" data-id="${x.id}">حذف</button></span></div>`).join('') : '<div class="tiny">مفيش مصاريف مسجلة.</div>'}
          </div>` : ''}
        </div>
        <div>
          ${isMgr() ? `<div class="card">
            <div class="section-title" style="margin-top:0"><h2>المستخدمين</h2><button class="link" data-act="newuser">${ic('plus',14)} مستخدم</button></div>
            ${DB.users.map(u => `<div class="kv"><span class="k">${esc(u.name)} · ${u.role === 'manager' ? 'مدير' : 'استقبال'}</span>
              <span class="v"><button class="btn btn-sm" data-act="edituser" data-id="${u.id}">تعديل</button>
              ${DB.users.length > 1 ? `<button class="btn btn-sm btn-danger" data-act="deluser" data-id="${u.id}">حذف</button>` : ''}</span></div>`).join('')}
            <div class="tiny" style="margin-top:8px">المدير بيشوف التكلفة والربح ويعدّل الإعدادات. الاستقبال بيسجل عربيات وأوامر شغل ومدفوعات بس.</div>
          </div>` : ''}
          <div class="card" style="margin-top:12px">
            <div class="section-title" style="margin-top:0"><h2>حالة البيانات</h2></div>
            <div class="kv"><span class="k">أوامر شغل</span><span class="v mono">${DB.orders.length}</span></div>
            <div class="kv"><span class="k">أصناف</span><span class="v mono">${DB.parts.length}</span></div>
            <div class="kv"><span class="k">عملاء</span><span class="v mono">${DB.customers.length}</span></div>
            <div class="kv"><span class="k">فواتير مشتريات</span><span class="v mono">${DB.purchases.length}</span></div>
            <div class="kv"><span class="k">حركات مخزون</span><span class="v mono">${DB.movements.length}</span></div>
          </div>
          <div class="card" style="margin-top:12px">
            <div class="section-title" style="margin-top:0"><h2>إعادة ضبط</h2></div>
            <div class="actions">
              <button class="btn" data-act="resetdemo">إرجاع البيانات التجريبية</button>
              <button class="btn btn-danger" data-act="resetempty">ابدأ فاضي</button>
            </div>
            <div class="tiny" style="margin-top:8px">الإجراءات دي بتمسح كل البيانات الحالية على الجهاز.</div>
          </div>
          <div class="card" style="margin-top:12px">
            <div class="tiny">نظام إدارة الورشة — نسخة 1.0 · بياناتك على جهازك ومش بتطلع على أي سيرفر.</div>
          </div>
        </div>
      </div>`;
  }
  /* ============================ modals ============================ */
  function openModal(title, body) {
    $('#modalRoot').innerHTML = `<div class="modal-back" data-back="1"><div class="modal">
      <div class="modal-head"><h3>${esc(title)}</h3><button class="xbtn" data-act="close" type="button">×</button></div>${body}</div></div>`;
  }
  function closeModal() { $('#modalRoot').innerHTML = ''; tmp.confirm = null; }
  function toast(msg) {
    let d = document.getElementById('toastEl');
    if (!d) { d = document.createElement('div'); d.id = 'toastEl'; d.className = 'toast'; document.body.appendChild(d); }
    d.textContent = msg; d.style.opacity = '1'; d.style.transition = 'opacity .25s';
    clearTimeout(toast._t);
    toast._t = setTimeout(() => { d.style.opacity = '0'; }, 2100);
  }
  function askConfirm(text, fn) {
    tmp.confirm = fn;
    openModal('تأكيد', `<p style="font-size:14px;margin:0">${esc(text)}</p>
      <div class="actions" style="margin-top:14px"><button class="btn btn-danger" data-act="doconfirm">تأكيد</button><button class="btn" data-act="close">إلغاء</button></div>`);
  }

  function moreMenu() {
    const nav = navItems().slice(4);
    openModal('المزيد', `<div class="rowlist">${nav.map(n => `<button class="rowitem" data-act="nav" data-view="${n.k}"><div class="main-col"><div class="t">${ic(n.icon,18)} ${n.label}</div></div></button>`).join('')}
      <button class="rowitem" data-act="logout"><div class="main-col"><div class="t">${ic('logout',18)} خروج</div></div></button></div>`);
  }

  function newOrderModal(o) {
    const editing = !!o;
    openModal(editing ? 'تعديل بيانات الأمر' : 'أمر شغل جديد', `
      <form data-form="${editing ? 'editorder' : 'order'}" data-id="${editing ? o.id : ''}">
        <div class="row2">
          <div class="field"><label>اسم العميل</label><input name="custName" list="custList" required value="${editing ? esc(custName(o.customerId)) : ''}" placeholder="اسم العميل">
            <datalist id="custList">${DB.customers.map(c => `<option value="${esc(c.name)}">`).join('')}</datalist></div>
          <div class="field"><label>تليفون</label><input name="phone" inputmode="tel" value="${editing ? esc(custPhone(o.customerId)) : ''}" placeholder="01xxxxxxxxx"></div>
        </div>
        <div class="row2">
          <div class="field"><label>رقم اللوحة</label><input name="plate" required value="${editing ? esc(o.plate) : ''}" placeholder="س ط ع 1234"></div>
          <div class="field"><label>موديل العربية</label><input name="model" value="${editing ? esc(o.model) : ''}" placeholder="تويوتا كورولا 2018"></div>
        </div>
        <div class="row2">
          <div class="field"><label>العداد (كم)</label><input name="km" type="number" inputmode="numeric" value="${editing ? esc(o.km) : ''}" placeholder="120000"></div>
          <div class="field"><label>ميعاد التسليم</label><input name="due" type="date" value="${editing ? esc(o.dueDate) : ''}"></div>
        </div>
        <div class="field"><label>الفني المسؤول</label><select name="tech">${DB.technicians.map(t => `<option value="${t.id}" ${editing && o.techId === t.id ? 'selected' : ''}>${esc(t.name)}</option>`).join('')}</select></div>
        <div class="field"><label>الأعطال / الشكوى</label><textarea name="faults" placeholder="العميل بيقول إيه؟">${editing ? esc(o.faults) : ''}</textarea></div>
        <button class="btn btn-primary btn-block" type="submit">${editing ? 'حفظ التعديلات' : 'فتح الأمر'}</button>
      </form>`);
  }

  function addPartLineModal(orderId) {
    const o = DB.orders.find(x => x.id === orderId);
    if (!DB.parts.length) { toast('ضيف أصناف للمخزون الأول'); return; }
    openModal('صرف قطعة على ' + o.no, `
      <form data-form="partline" data-id="${orderId}">
        <div class="field"><label>القطعة</label><select name="partId" id="plPart">${DB.parts.map(p => `<option value="${p.id}">${esc(p.name)} — متاح ${fmt(p.qty)} ${esc(p.unit)} — ${fmt(p.price)}</option>`).join('')}</select></div>
        <div class="row2">
          <div class="field"><label>الكمية</label><input name="qty" id="plQty" type="number" step="any" inputmode="decimal" value="1" required></div>
          <div class="field"><label>سعر البيع للعميل</label><input name="price" id="plPrice" type="number" step="any" inputmode="decimal" value="${DB.parts[0].price}" required></div>
        </div>
        <button class="btn btn-primary btn-block" type="submit">صرف من المخزون</button>
      </form>`);
  }

  function addLaborModal(orderId) {
    openModal('بند مصنعية / عمل', `
      <form data-form="labor" data-id="${orderId}">
        <div class="field"><label>الوصف</label><input name="desc" required placeholder="مصنعية تغيير زيت"></div>
        <div class="row2">
          <div class="field"><label>الكمية</label><input name="qty" type="number" step="any" value="1"></div>
          <div class="field"><label>السعر للعميل</label><input name="price" type="number" step="any" inputmode="decimal" required></div>
        </div>
        ${isMgr() ? `<div class="field"><label>تكلفة (اللي بتدفعه للفني)</label><input name="cost" type="number" step="any" inputmode="decimal" value="0"><div class="hint">تسيبها صفر لو مش بتحسبها.</div></div>` : ''}
        <button class="btn btn-primary btn-block" type="submit">إضافة البند</button>
      </form>`);
  }

  function editLineModal(orderId, lineId) {
    const o = DB.orders.find(x => x.id === orderId);
    const i = o.items.find(x => x.id === lineId);
    if (!i) return;
    openModal('تعديل البند', `
      <form data-form="editline" data-id="${orderId}" data-lid="${lineId}">
        <div class="field"><label>الوصف</label><input name="desc" value="${esc(i.desc)}" required></div>
        <div class="row2">
          <div class="field"><label>الكمية</label><input name="qty" type="number" step="any" value="${i.qty}" required></div>
          <div class="field"><label>السعر للعميل</label><input name="price" type="number" step="any" value="${i.price}" required></div>
        </div>
        ${isMgr() ? `<div class="field"><label>التكلفة للوحدة</label><input name="cost" type="number" step="any" value="${i.cost}"></div>` : ''}
        <button class="btn btn-primary btn-block" type="submit">حفظ</button>
      </form>`);
  }

  function statusModal(id) {
    const o = DB.orders.find(x => x.id === id);
    openModal('حالة الأمر ' + o.no, `<div class="rowlist">${STATUSES.map(s => `<button class="rowitem" data-act="setstatus" data-id="${id}" data-s="${s}">
      <div class="main-col"><div class="t"><span class="badge ${ST_CLASS[s]}">${s}</span>${o.status === s ? ' <span class="tiny">(الحالية)</span>' : ''}</div></div></button>`).join('')}</div>`);
  }

  function payModal(id) {
    const o = DB.orders.find(x => x.id === id);
    const due = orderDue(o);
    openModal('تسجيل دفعة — ' + o.no, `
      <form data-form="pay" data-id="${id}">
        <div class="kv"><span class="k">إجمالي الفاتورة</span><span class="v mono">${money(orderTotal(o))}</span></div>
        <div class="kv" style="margin-bottom:10px"><span class="k">الباقي</span><span class="v mono">${money(due)}</span></div>
        <div class="row2">
          <div class="field"><label>المبلغ</label><input name="amount" type="number" step="any" inputmode="decimal" value="${due > 0 ? due : ''}" required></div>
          <div class="field"><label>الطريقة</label><select name="method">${PAY_METHODS.map(m => `<option>${m}</option>`).join('')}</select></div>
        </div>
        <div class="field"><label>التاريخ</label><input name="date" type="date" value="${todayISO()}"></div>
        <div class="field"><label>ملاحظة</label><input name="note" placeholder="اختياري"></div>
        <button class="btn btn-primary btn-block" type="submit">تسجيل الدفعة</button>
      </form>`);
  }

  function adjustModal(partId) {
    const p = partById(partId);
    openModal('تسوية كمية — ' + p.name, `
      <form data-form="adjust" data-id="${partId}">
        <div class="kv" style="margin-bottom:10px"><span class="k">الكمية الحالية</span><span class="v mono">${fmt(p.qty)} ${esc(p.unit)}</span></div>
        <div class="field"><label>الكمية الجديدة</label><input name="qty" type="number" step="any" value="${p.qty}" required></div>
        <div class="field"><label>السبب</label><input name="note" placeholder="جرد / تالف / فقد"></div>
        <button class="btn btn-primary btn-block" type="submit">حفظ</button>
      </form>`);
  }

  function userModal(u) {
    openModal(u ? 'تعديل مستخدم' : 'مستخدم جديد', `
      <form data-form="user" data-id="${u ? u.id : ''}">
        <div class="field"><label>الاسم</label><input name="name" required value="${u ? esc(u.name) : ''}"></div>
        <div class="field"><label>الصلاحية</label><select name="role"><option value="reception" ${u && u.role === 'reception' ? 'selected' : ''}>استقبال</option><option value="manager" ${u && u.role === 'manager' ? 'selected' : ''}>مدير</option></select></div>
        <div class="field"><label>الرقم السري (4 أرقام)</label><input name="pin" inputmode="numeric" pattern="[0-9]{4}" maxlength="4" value="${u ? esc(u.pin) : ''}" required></div>
        <button class="btn btn-primary btn-block" type="submit">حفظ</button>
      </form>`);
  }

  function expenseModal() {
    openModal('مصروف تشغيل', `
      <form data-form="expense">
        <div class="field"><label>البيان</label><input name="label" required placeholder="إيجار / كهربا / أدوات"></div>
        <div class="row2">
          <div class="field"><label>المبلغ</label><input name="amount" type="number" step="any" inputmode="decimal" required></div>
          <div class="field"><label>التاريخ</label><input name="date" type="date" value="${todayISO()}"></div>
        </div>
        <button class="btn btn-primary btn-block" type="submit">حفظ</button>
      </form>`);
  }
  /* ============================ stock movement ============================ */
  function mv(partId, delta, type, ref, note) {
    const p = partById(partId); if (!p) return;
    p.qty = Math.round((num(p.qty) + num(delta)) * 100) / 100;
    DB.movements.push({ id: uid(), date: todayISO(), partId: partId, qty: num(delta), type: type, ref: ref || '', note: note || '' });
  }

  /* ============================ print ============================ */
  function printInvoice(id) {
    const o = DB.orders.find(x => x.id === id);
    if (!o) return;
    if (!o.invoiceNo) o.invoiceNo = 'INV-' + (DB.seq.invoice++);
    if (o.status === 'تم التسليم' && !o.deliveredAt) o.deliveredAt = todayISO();
    persist();
    const st = DB.settings;
    const rows = (o.items || []).map(i => `<tr><td>${esc(i.desc)}</td><td style="text-align:center">${fmt(i.qty)}</td><td style="text-align:center">${fmt(i.price)}</td><td style="text-align:center">${fmt(num(i.qty) * num(i.price))}</td></tr>`).join('');
    $('#printArea').innerHTML = `
      <div style="font-family:Tahoma,Arial,sans-serif;direction:rtl;color:#111">
        <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:2px solid #12405a;padding-bottom:10px">
          <div><div style="font-size:20px;font-weight:800">${esc(st.workshopName)}</div>
            <div style="font-size:12px;color:#555">${esc(st.address || '')}</div>
            <div style="font-size:12px;color:#555">${esc(st.phone || '')}</div></div>
          <div style="text-align:left"><div style="font-size:16px;font-weight:800">فاتورة</div>
            <div style="font-size:12px">${esc(o.invoiceNo)}</div>
            <div style="font-size:12px">التاريخ: ${dt(todayISO())}</div></div>
        </div>
        <div style="display:flex;gap:20px;margin:14px 0;font-size:13px">
          <div style="flex:1"><b>العميل:</b> ${esc(custName(o.customerId))}<br><b>تليفون:</b> ${esc(custPhone(o.customerId) || '—')}</div>
          <div style="flex:1"><b>العربية:</b> ${esc(o.model)}<br><b>اللوحة:</b> ${esc(o.plate)}${o.km ? ' · <b>العداد:</b> ' + fmt(o.km) : ''}</div>
          <div style="flex:1"><b>أمر شغل:</b> ${esc(o.no)}<br><b>الفني:</b> ${esc((techById(o.techId) || {}).name || '—')}</div>
        </div>
        <table style="width:100%;border-collapse:collapse;font-size:13px">
          <thead><tr style="background:#eef2f6"><th style="text-align:right;padding:7px;border:1px solid #d8e0e8">البيان</th><th style="padding:7px;border:1px solid #d8e0e8">الكمية</th><th style="padding:7px;border:1px solid #d8e0e8">السعر</th><th style="padding:7px;border:1px solid #d8e0e8">الإجمالي</th></tr></thead>
          <tbody>${rows || '<tr><td colspan="4" style="padding:10px;text-align:center;border:1px solid #d8e0e8">لا يوجد بنود</td></tr>'}</tbody>
        </table>
        <div style="margin-top:14px;display:flex;justify-content:flex-end">
          <table style="font-size:13px;min-width:240px">
            <tr><td style="padding:4px 10px;color:#555">الإجمالي</td><td style="padding:4px 10px;font-weight:800">${money(orderTotal(o))}</td></tr>
            <tr><td style="padding:4px 10px;color:#555">المدفوع</td><td style="padding:4px 10px">${money(orderPaid(o))}</td></tr>
            <tr><td style="padding:4px 10px;color:#555">الباقي</td><td style="padding:4px 10px;font-weight:800">${money(orderDue(o))}</td></tr>
          </table>
        </div>
        ${o.faults ? `<div style="margin-top:16px;font-size:12px;color:#333"><b>الأعمال والشكوى:</b> ${esc(o.faults)}</div>` : ''}
        <div style="margin-top:26px;font-size:11px;color:#666;border-top:1px solid #ddd;padding-top:8px">شكرًا لتعاملكم معنا. الضمان على المصنعية فقط، وقطع الغيار حسب ضمان المورد.</div>
      </div>`;
    window.print();
    render();
  }

  /* ============================ export / import / reset ============================ */
  function exportData() {
    const blob = new Blob([JSON.stringify(DB)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'workshop-backup-' + todayISO() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 2000);
    DB.settings.lastBackup = todayISO(); persist(); render();
    toast('تم تصدير النسخة');
  }

  function importData(file) {
    const reader = new FileReader();
    reader.onload = function () {
      try {
        const d = JSON.parse(String(reader.result));
        if (!d || !d.settings || !Array.isArray(d.orders) || !Array.isArray(d.parts)) throw new Error('bad');
        d.users = d.users || []; d.customers = d.customers || []; d.technicians = d.technicians || [];
        d.purchases = d.purchases || []; d.movements = d.movements || []; d.expenses = d.expenses || [];
        d.seq = d.seq || { order: 1001, invoice: 2001, purchase: 3001 };
        if (!d.users.length) d.users = [{ id: uid(), name: 'مدير', role: 'manager', pin: '1234' }];
        DB = d; persist();
        S = DB.users.find(u => u.id === (S && S.id)) || DB.users[0];
        sessionStorage.setItem('erp_sess', S.id);
        go('dash'); toast('تم استيراد البيانات');
      } catch (e) { toast('الملف مش صالح'); }
    };
    reader.readAsText(file);
  }

  /* ============================ events ============================ */
  function onClick(e) {
    const back = e.target.closest('.modal-back');
    if (back && e.target === back) { closeModal(); return; }
    const el = e.target.closest('[data-act]');
    if (!el) return;
    const act = el.dataset.act, id = el.dataset.id;
    switch (act) {
      case 'close': closeModal(); break;
      case 'doconfirm': { const f = tmp.confirm; tmp.confirm = null; closeModal(); if (f) f(); break; }
      case 'nav': closeModal(); go(el.dataset.view); break;
      case 'moremenu': moreMenu(); break;
      case 'logout': S = null; sessionStorage.removeItem('erp_sess'); tmp = {}; render(); break;
      case 'pickuser': tmp.loginUser = id; tmp.pin = ''; render(); break;
      case 'quicklogin': {
        const m = DB.users.find(u => u.role === 'manager') || DB.users[0];
        S = m; sessionStorage.setItem('erp_sess', m.id); tmp.pin = ''; go('dash'); toast('أهلاً ' + m.name);
        break;
      }
      case 'pin': {
        const d = el.dataset.d;
        if (d === 'del') tmp.pin = (tmp.pin || '').slice(0, -1);
        else if (d === 'ok') { tryLogin(); return; }
        else if ((tmp.pin || '').length < 4) tmp.pin = (tmp.pin || '') + d;
        render();
        if ((tmp.pin || '').length === 4) setTimeout(tryLogin, 150);
        break;
      }
      case 'neworder': newOrderModal(); break;
      case 'openorder': go('order', { id: id }); break;
      case 'editorder': newOrderModal(DB.orders.find(o => o.id === id)); break;
      case 'ofilter': tmp.oFilter = el.dataset.f; render(); break;
      case 'invfilter': tmp.invFilter = el.dataset.f; render(); break;
      case 'ilow': tmp.iLow = el.dataset.f === '1'; render(); break;
      case 'status': statusModal(id); break;
      case 'setstatus': {
        const o = DB.orders.find(x => x.id === id);
        o.status = el.dataset.s;
        if (o.status === 'تم التسليم') { o.deliveredAt = o.deliveredAt || todayISO(); o.invoiceNo = o.invoiceNo || 'INV-' + (DB.seq.invoice++); }
        persist(); closeModal(); render(); toast('الحالة: ' + o.status); break;
      }
      case 'print': printInvoice(id); break;
      case 'addpartline': addPartLineModal(id); break;
      case 'addlabor': addLaborModal(id); break;
      case 'editline': editLineModal(id, el.dataset.lid); break;
      case 'delline': {
        const o = DB.orders.find(x => x.id === id);
        const i = o.items.find(x => x.id === el.dataset.lid);
        askConfirm('حذف البند "' + i.desc + '"؟', () => {
          if (i.kind === 'part' && i.partId) mv(i.partId, num(i.qty), 'in', o.no, 'مرتجع من أمر شغل');
          o.items = o.items.filter(x => x.id !== i.id); persist(); render(); toast('تم الحذف');
        }); break;
      }
      case 'addpay': payModal(id); break;
      case 'delpay': {
        const o = DB.orders.find(x => x.id === id);
        askConfirm('حذف الدفعة؟', () => { o.payments = o.payments.filter(p => p.id !== el.dataset.pid); persist(); render(); toast('تم حذف الدفعة'); });
        break;
      }
      case 'delorder': {
        const o = DB.orders.find(x => x.id === id);
        askConfirm('حذف أمر الشغل ' + o.no + ' وكل بنوده؟ القطع هترجع للمخزون.', () => {
          o.items.filter(i => i.kind === 'part' && i.partId).forEach(i => mv(i.partId, num(i.qty), 'in', o.no, 'إلغاء أمر شغل'));
          DB.orders = DB.orders.filter(x => x.id !== o.id); persist(); go('orders'); toast('تم حذف الأمر');
        }); break;
      }
      case 'newpart': partModal(); break;
      case 'openpart': partModal(id); break;
      case 'adjust': adjustModal(id); break;
      case 'delpart': {
        const p = partById(id);
        askConfirm('حذف الصنف "' + p.name + '"؟', () => { DB.parts = DB.parts.filter(x => x.id !== id); persist(); closeModal(); render(); toast('تم حذف الصنف'); });
        break;
      }
      case 'newpurchase': purchaseModal(); break;
      case 'openpurchase': purchaseModal(id); break;
      case 'togglepaid': { const pu = DB.purchases.find(x => x.id === id); pu.paid = !pu.paid; persist(); closeModal(); render(); toast(pu.paid ? 'مسددة' : 'غير مسددة'); break; }
      case 'delpurchase': askConfirm('حذف فاتورة المورد؟ حركة التوريد هتفضل في سجل المخزون.', () => { DB.purchases = DB.purchases.filter(x => x.id !== id); persist(); closeModal(); render(); toast('تم الحذف'); }); break;
      case 'padd': {
        const pid = $('#pPart').value, p = partById(pid);
        const qty = num($('#pQty').value) || 1;
        const c = $('#pCost').value === '' ? num(p.cost) : num($('#pCost').value);
        tmp.pItems.push({ partId: pid, name: p.name, qty: qty, unitCost: c });
        renderPItems(); break;
      }
      case 'pdel': tmp.pItems.splice(+el.dataset.idx, 1); renderPItems(); break;
      case 'export': exportData(); break;
      case 'importbtn': { const f = $('#importFile'); if (f) f.click(); break; }
      case 'resetdemo': askConfirm('هيتم مسح البيانات الحالية وإرجاع النسخة التجريبية. متأكد؟', () => { DB = seed(); persist(); S = DB.users[0]; sessionStorage.setItem('erp_sess', S.id); go('dash'); toast('رجعت البيانات التجريبية'); }); break;
      case 'resetempty': askConfirm('هيتم مسح كل البيانات والبدء من الصفر. متأكد؟', () => { DB = blank(); persist(); S = DB.users[0]; sessionStorage.setItem('erp_sess', S.id); go('dash'); toast('بدأنا من الصفر'); }); break;
      case 'addexp': expenseModal(); break;
      case 'delexp': askConfirm('حذف المصروف؟', () => { DB.expenses = DB.expenses.filter(x => x.id !== id); persist(); render(); }); break;
      case 'newuser': userModal(); break;
      case 'edituser': userModal(DB.users.find(u => u.id === id)); break;
      case 'deluser': askConfirm('حذف المستخدم؟', () => { DB.users = DB.users.filter(u => u.id !== id); persist(); render(); toast('تم الحذف'); }); break;
      default: break;
    }
  }

  function onSubmit(e) {
    const form = e.target.closest('form[data-form]');
    if (!form) return;
    e.preventDefault();
    const fd = new FormData(form);
    const v = k => String(fd.get(k) == null ? '' : fd.get(k)).trim();
    const f = form.dataset.form, id = form.dataset.id;

    if (f === 'order' || f === 'editorder') {
      const name = v('custName');
      let cust = DB.customers.find(c => c.name.trim() === name);
      if (!cust && name) { cust = { id: uid(), name: name, phone: v('phone'), note: '' }; DB.customers.push(cust); }
      if (cust && v('phone')) cust.phone = v('phone');
      if (f === 'order') {
        const o = { id: uid(), no: 'WO-' + (DB.seq.order++), createdAt: todayISO(), customerId: cust ? cust.id : '', plate: v('plate'), model: v('model'), km: v('km'), faults: v('faults'), techId: v('tech'), status: 'انتظار', dueDate: v('due'), deliveredAt: '', items: [], payments: [], invoiceNo: '' };
        DB.orders.push(o); persist(); closeModal(); toast('تم فتح ' + o.no); go('order', { id: o.id });
      } else {
        const o = DB.orders.find(x => x.id === id);
        o.customerId = cust ? cust.id : o.customerId; o.plate = v('plate'); o.model = v('model'); o.km = v('km');
        o.faults = v('faults'); o.techId = v('tech'); o.dueDate = v('due');
        persist(); closeModal(); render(); toast('تم الحفظ');
      }
      return;
    }

    if (f === 'partline') {
      const o = DB.orders.find(x => x.id === id);
      const p = partById(v('partId'));
      const qty = num(v('qty')) || 1;
      const price = v('price') === '' ? p.price : num(v('price'));
      if (qty > num(p.qty)) toast('تنبيه: الكمية أكبر من المتاح في المخزون');
      o.items.push({ id: uid(), kind: 'part', partId: p.id, desc: p.name, qty: qty, cost: p.cost, price: price });
      mv(p.id, -qty, 'out', o.no, 'صرف على أمر شغل');
      persist(); closeModal(); render(); toast('تم صرف ' + p.name);
      return;
    }

    if (f === 'labor') {
      const o = DB.orders.find(x => x.id === id);
      o.items.push({ id: uid(), kind: 'labor', desc: v('desc'), qty: num(v('qty')) || 1, cost: num(v('cost')), price: num(v('price')) });
      persist(); closeModal(); render(); toast('تم إضافة البند');
      return;
    }

    if (f === 'editline') {
      const o = DB.orders.find(x => x.id === id);
      const i = o.items.find(x => x.id === form.dataset.lid);
      const nq = num(v('qty')) || 1;
      if (i.kind === 'part' && i.partId) {
        const diff = nq - num(i.qty);
        if (diff !== 0) mv(i.partId, -diff, diff > 0 ? 'out' : 'in', o.no, 'تعديل كمية على أمر شغل');
      }
      i.desc = v('desc'); i.qty = nq; i.price = num(v('price'));
      if (isMgr() && v('cost') !== '') i.cost = num(v('cost'));
      persist(); closeModal(); render(); toast('تم التعديل');
      return;
    }

    if (f === 'pay') {
      const o = DB.orders.find(x => x.id === id);
      o.payments.push({ id: uid(), date: v('date') || todayISO(), amount: num(v('amount')), method: v('method'), note: v('note') });
      persist(); closeModal(); render(); toast('تم تسجيل الدفعة');
      return;
    }

    if (f === 'part') {
      const data = { name: v('name'), sku: v('sku'), unit: v('unit') || 'قطعة', cost: num(v('cost')), price: num(v('price')), qty: num(v('qty')), minQty: num(v('minQty')) };
      if (id) { Object.assign(partById(id), data); }
      else { DB.parts.push(Object.assign({ id: uid() }, data)); }
      persist(); closeModal(); render(); toast('تم الحفظ');
      return;
    }

    if (f === 'adjust') {
      const p = partById(id);
      const diff = num(v('qty')) - num(p.qty);
      if (diff !== 0) mv(p.id, diff, 'adjust', '', v('note') || 'تسوية جرد');
      persist(); closeModal(); render(); toast('تمت التسوية');
      return;
    }

    if (f === 'purchase') {
      if (!tmp.pItems.length) { toast('ضيف صنف واحد على الأقل'); return; }
      const pu = { id: uid(), no: 'PUR-' + (DB.seq.purchase++), date: v('date') || todayISO(), supplier: v('supplier'), invoiceNo: v('invoiceNo'), items: tmp.pItems.map(i => ({ partId: i.partId, qty: i.qty, unitCost: i.unitCost })), paid: false };
      DB.purchases.push(pu);
      pu.items.forEach(it => { const p = partById(it.partId); if (p) { p.cost = it.unitCost; } mv(it.partId, it.qty, 'in', pu.no, 'توريد من ' + pu.supplier); });
      tmp.pItems = []; persist(); closeModal(); render(); toast('تم حفظ الفاتورة وتوريد المخزون');
      return;
    }

    if (f === 'settings') {
      DB.settings.workshopName = v('workshopName') || DB.settings.workshopName;
      DB.settings.phone = v('phone'); DB.settings.currency = v('currency') || 'ج.م'; DB.settings.address = v('address');
      persist(); render(); toast('تم الحفظ');
      return;
    }

    if (f === 'user') {
      if (id) { const u = DB.users.find(x => x.id === id); u.name = v('name'); u.role = v('role'); u.pin = v('pin'); }
      else DB.users.push({ id: uid(), name: v('name'), role: v('role'), pin: v('pin') });
      persist(); closeModal(); render(); toast('تم الحفظ');
      return;
    }

    if (f === 'expense') {
      DB.expenses.push({ id: uid(), date: v('date') || todayISO(), label: v('label'), amount: num(v('amount')) });
      persist(); closeModal(); render(); toast('تم تسجيل المصروف');
      return;
    }
  }

  function onInput(e) {
    if (e.target.id === 'orderSearch') {
      tmp.oSearch = e.target.value; render();
      const el = $('#orderSearch'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    } else if (e.target.id === 'invSearch') {
      tmp.iSearch = e.target.value; render();
      const el = $('#invSearch'); if (el) { el.focus(); el.setSelectionRange(el.value.length, el.value.length); }
    }
  }

  function onChange(e) {
    if (e.target.id === 'importFile' && e.target.files && e.target.files[0]) importData(e.target.files[0]);
    if (e.target.dataset && e.target.dataset.act === 'rmonth') { tmp.rmonth = e.target.value; render(); }
  }

  /* ============================ blank database ============================ */
  function blank() {
    return {
      v: 1,
      settings: { workshopName: 'ورشتي', phone: '', address: '', currency: 'ج.م', demo: false, lastBackup: null, createdAt: todayISO() },
      users: [{ id: uid(), name: 'المدير', role: 'manager', pin: '1234' }, { id: uid(), name: 'استقبال', role: 'reception', pin: '1111' }],
      technicians: [{ id: uid(), name: 'فني 1' }],
      customers: [], parts: [], orders: [], purchases: [], movements: [], expenses: [],
      seq: { order: 1001, invoice: 2001, purchase: 3001 }
    };
  }

  /* ============================ init ============================ */
  function init() {
    DB = load();
    if (!DB) { DB = seed(); persist(); }
    DB.settings = DB.settings || {};
    DB.users = DB.users && DB.users.length ? DB.users : [{ id: uid(), name: 'المدير', role: 'manager', pin: '1234' }];
    ['technicians', 'customers', 'parts', 'orders', 'purchases', 'movements', 'expenses'].forEach(k => { DB[k] = Array.isArray(DB[k]) ? DB[k] : []; });
    DB.seq = DB.seq || { order: 1001, invoice: 2001, purchase: 3001 };
    DB.orders.forEach(o => { o.items = o.items || []; o.payments = o.payments || []; });
    const sid = sessionStorage.getItem('erp_sess');
    S = sid ? DB.users.find(u => u.id === sid) || null : null;
    document.addEventListener('click', onClick);
    document.addEventListener('submit', onSubmit);
    document.addEventListener('input', onInput);
    document.addEventListener('change', onChange);
    render();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
