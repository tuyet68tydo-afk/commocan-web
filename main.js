// Phiếu đặt mua: khách bấm một lần, đơn gửi thẳng sang app Mộc An.
const phieu = document.querySelector('#phieu');
if (phieu) {
  // Quà tính theo ngày NHẬN hàng: nhận sau 22/01/2027 thì không có quà.
  const nhanTre = () => phieu.elements.ngay.value > '2027-01-22';
  const het = () => new Date() > new Date('2027-01-22T23:59:59+07:00') || nhanTre();
  const o = phieu.elements;
  const so = (el) => Math.max(0, Math.floor(Number(el.value) || 0));
  const vnd = (n) => n.toLocaleString('vi-VN') + 'đ';
  const mon = [...phieu.querySelectorAll('input[data-ten]')];
  const sl = (slug) => so(o.namedItem(slug));
  const tinhTien = () => ({
    tien: mon.reduce((t, i) => t + so(i) * (Number(i.dataset.gia) || 0), 0),
    chuaGia: mon.filter((i) => so(i) && !i.dataset.gia).map((i) => i.dataset.ten),
  });
  const tom = () => {
    const banh = sl('banh-chung-com') + sl('banh-chung-com-1kg'), cha = sl('cha-com');
    const dong = mon.filter((i) => so(i)).map((i) => `${i.dataset.ten}: ${so(i)} ${i.dataset.dv}`);
    const { tien, chuaGia } = tinhTien();
    if (tien) dong.push(`Tạm tính: ${vnd(tien)}${chuaGia.length ? ` (chưa gồm ${chuaGia.join(', ')})` : ''}, chưa gồm cước`);
    if (phieu.dataset.qua && !het() && (banh >= 1 || cha >= 2)) {
      dong.push(banh >= 1 && cha >= 2 ? 'Quà: 1 viên mochi cốm + 2 bánh cốm + 1 xu xuê cốm' : 'Quà: 1 bánh cốm + 1 xu xuê cốm');
      if (banh > 1 || cha > 2) dong.push('Mua nhiều hơn: nhờ cô tư vấn thêm quà');
    }
    return dong;
  };
  // Gợi ý thêm gì để được quà (không tự cộng quà).
  const goiY = () => {
    const banh = sl('banh-chung-com') + sl('banh-chung-com-1kg'), cha = sl('cha-com');
    if (!phieu.dataset.qua || het()) return '';
    if (banh >= 1 && cha >= 2) return '';
    if (banh >= 1) return `Thêm ${cha === 1 ? '1 gói' : '1 kg (2 gói)'} chả cốm để lên hộp quà có mochi`;
    if (cha >= 2) return 'Thêm 1 bánh chưng để lên hộp quà có mochi';
    if (cha === 1) return 'Thêm 1 gói chả cốm (đủ 1 kg) để nhận quà';
    return 'Mua 1 bánh chưng hoặc 1 kg chả cốm là có quà';
  };
  const hien = () => {
    for (const i of mon) i.setCustomValidity(''); // nút +/− không phát sự kiện gõ
    const chon = mon.some((i) => so(i));
    const { tien, chuaGia } = tinhTien();
    document.querySelector('#tong').textContent = vnd(tien) + (chuaGia.length ? ' + món cô báo giá' : '');
    const qua = tom().filter((d) => d.startsWith('Quà') || d.startsWith('Mua nhiều'));
    const khung = document.querySelector('#tom-tat');
    document.querySelector('#luu-ngay').textContent = phieu.dataset.qua && nhanTre() ? 'Ngày nhận sau 22/01/2027 nên đơn không có quà Tết.' : '';
    khung.textContent = [...(chon && qua.length ? ['🎁 ' + qua.join('. ')] : []), goiY()].filter(Boolean).join('\n');
    // Một chạm để lên hộp quà có mochi (không tự thêm khi khách chưa bấm).
    const nut = document.querySelector('#them-qua');
    const banh = sl('banh-chung-com') + sl('banh-chung-com-1kg'), cha = sl('cha-com');
    let them = null;
    if (phieu.dataset.qua && !het() && (banh >= 1 || cha >= 1) && !(banh >= 1 && cha >= 2)) {
      them = cha < 2 ? ['cha-com', 2 - cha, `+ Thêm ${2 - cha} gói chả cốm`] : ['banh-chung-com', 1, '+ Thêm 1 bánh chưng cốm'];
    }
    nut.hidden = !them;
    if (them) {
      const [slug, so_them, chu] = them;
      const gia = Number(o.namedItem(slug).dataset.gia) || 0;
      nut.textContent = `${chu} (${vnd(gia * so_them)})`;
      nut.dataset.slug = slug; nut.dataset.so = so_them;
    }
    for (const b of phieu.querySelectorAll('[data-buoc="-1"]')) b.disabled = !so(b.nextElementSibling);
  };
  phieu.addEventListener('click', (e) => {
    const tq = e.target.closest('#them-qua');
    if (tq) { const i = o.namedItem(tq.dataset.slug); i.value = so(i) + Number(tq.dataset.so); hien(); return; }
    const b = e.target.closest('[data-buoc]');
    if (!b) return;
    const ip = b.parentElement.querySelector('input');
    ip.value = Math.min(200, Math.max(0, so(ip) + Number(b.dataset.buoc)));
    hien();
  });
  const chon1 = o.namedItem(new URLSearchParams(location.search).get('mon') || '');
  if (chon1?.dataset?.ten) chon1.value = chon1.name === 'cha-com' ? 2 : 1;
  const mai = new Date(Date.now() + 86400000);
  o.ngay.min = [mai.getFullYear(), mai.getMonth() + 1, mai.getDate()].map((x) => String(x).padStart(2, '0')).join('-');
  const nhac = { ten: 'Anh chị cho cô xin tên người nhận', sdt: 'Số điện thoại chưa đúng (nhập 10 số)', dc: 'Anh chị cho cô địa chỉ nhận hàng', ngay: 'Chọn ngày nhận từ ngày mai đến 04/02/2027' };
  let daCuon = false;
  phieu.addEventListener('invalid', (e) => {
    const t = e.target;
    t.setCustomValidity('');
    if (!t.validity.valid) t.setCustomValidity(nhac[t.name] || (t.dataset.ten ? 'Đặt trên 200, anh chị gọi cô Tuyết' : ''));
    // Đưa ô lỗi đầu tiên ra giữa màn hình, không để khuất sau thanh Đặt hàng.
    if (!daCuon) { daCuon = true; setTimeout(() => { t.scrollIntoView({ block: 'center' }); daCuon = false; }, 0); }
  }, true);
  phieu.addEventListener('input', (e) => { e.target.setCustomValidity?.(''); hien(); });
  phieu.addEventListener('change', hien);
  hien();
  // Gửi thẳng đơn sang app Mộc An (app ghi đơn và báo Telegram).
  let maGui = '', donTruoc = '';
  const nutGui = phieu.querySelector('[type="submit"]');
  const loi = document.querySelector('#loi-gui');
  phieu.addEventListener('submit', async (e) => {
    e.preventDefault();
    loi.textContent = '';
    if (!mon.some((i) => so(i))) { loi.textContent = 'Anh chị chọn ít nhất một món.'; return; }
    const don = {
      customerName: o.ten.value,
      customerPhone: o.sdt.value,
      deliveryMethod: 'delivery',
      deliveryAddress: o.dc.value,
      deliveryDate: o.ngay.value,
      notes: o.note.value,
      items: mon.filter((i) => so(i)).map((i) => ({ product_id: i.dataset.ma, quantity: so(i) })),
    };
    // Gửi lại y nguyên thì giữ mã để app không ghi trùng; khách sửa đơn thì là mã mới.
    const noiDung = JSON.stringify(don);
    if (!maGui || noiDung !== donTruoc) maGui = `web-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    donTruoc = noiDung;
    const huy = new AbortController();
    const henGio = setTimeout(() => huy.abort(), 30000);
    nutGui.disabled = true;
    nutGui.textContent = 'Đang gửi…';
    let thongBao = '';
    try {
      const res = await fetch(phieu.dataset.api, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: huy.signal,
        body: JSON.stringify({ ...don, operationId: maGui }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        maGui = '';
        const kq = document.querySelector('#ket-qua');
        // Đặt xong chỉ còn đúng một thông báo: ẩn tiêu đề, quà, phiếu, ghi chú.
        for (const el of kq.parentElement.children) el.hidden = el !== kq;
        phieu.reset();
        hien();
        kq.scrollIntoView();
        return;
      }
      thongBao = data.error || '';
    } catch { /* mất mạng hoặc quá lâu */ } finally {
      clearTimeout(henGio);
      nutGui.disabled = false;
      nutGui.textContent = 'Đặt hàng ›';
    }
    loi.textContent = `${thongBao || 'Chưa gửi được đơn.'} Anh chị thử lại hoặc gọi ${phieu.dataset.phoneHien}.`;
  });
}

// Đặt xong rồi bấm nút "Đặt hàng" trên đầu trang: mở lại phiếu trống.
document.querySelector('.goi-dau')?.addEventListener('click', (e) => {
  if (phieu?.hidden) { e.preventDefault(); location.assign('dat-mua.html'); }
});

// Menu điện thoại: bấm một mục hoặc bấm Esc thì đóng lại. Trang vẫn dùng được khi tắt JavaScript.
const menu = document.querySelector('.menu');
if (menu) {
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) menu.open = false; });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && menu.open) { menu.open = false; menu.querySelector('summary').focus(); }
  });
}
