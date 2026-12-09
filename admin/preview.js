/* 관리자 화면 오른쪽 미리보기: 실제 사이트와 같은 코드로 그립니다. */
(function () {
  const h = window.h || (window.CMS && window.CMS.h);
  if (!window.CMS || !h) { console.error('Decap preview: CMS/h not available'); return; }
  CMS.registerPreviewStyle('../css/site.css');

  /* 글 편집 칸 도구줄(굵게·기울임 옆)에 '아래첨자 X₂' · '위첨자 X²' 버튼을 붙입니다.
     글자를 드래그해 선택하고 누르면 _{글자} / ^{글자} 로 감싸지고, 사이트에서는 첨자로 나옵니다. */
  (function () {
    const findEditor = btn => { let n = btn; for (let k = 0; k < 8 && n; k++, n = n.parentElement) { const e = n.querySelector && n.querySelector('[contenteditable="true"]'); if (e) return e; } return null; };
    const make = (src, title, label, mark) => {
      const b = src.cloneNode(false); b.type = 'button'; b.title = title;
      b.setAttribute('data-script-btn', mark);
      b.innerHTML = '<span style="display:inline-block;min-width:22px;font:600 14px/20px sans-serif;color:#7a8291">' + label + '</span>';
      b.addEventListener('mousedown', e => e.preventDefault());
      b.addEventListener('click', e => {
        e.preventDefault();
        const ed = findEditor(b); if (!ed) return;
        const sel = window.getSelection(); const txt = sel ? sel.toString() : '';
        // 붙여넣기 이벤트로 넣어야 편집기(Slate)가 변경을 인식합니다.
        const dt = new DataTransfer(); dt.setData('text/plain', mark + '{' + txt + '}');
        ed.dispatchEvent(new ClipboardEvent('paste', { clipboardData: dt, bubbles: true, cancelable: true }));
      });
      return b;
    };
    const scan = () => {
      document.querySelectorAll('button[title="기울임체"]').forEach(it => {
        const bar = it.parentElement; if (!bar || bar.querySelector('[data-script-btn]')) return;
        const next = it.nextSibling;
        bar.insertBefore(make(it, '아래첨자 (글자를 선택하고 누르세요)', 'X₂', '_'), next);
        bar.insertBefore(make(it, '위첨자 (글자를 선택하고 누르세요)', 'X²', '^'), next);
      });
    };
    new MutationObserver(scan).observe(document.body, { childList: true, subtree: true });
    scan();
  })();

  const imgResolver = getAsset => p => {
    if (!p) return '';
    let u = '';
    try { u = String(getAsset(p) || ''); } catch (e) { u = ''; }
    if (!u || u === 'undefined') u = p;
    return /^(blob:|https?:|data:|\/)/.test(u) ? u : '../' + u.replace(/^\.?\//, '');
  };
  const toJS = e => (e.get('data') && e.get('data').toJS) ? e.get('data').toJS() : {};

  const Page = props => {
    const data = toJS(props.entry), img = imgResolver(props.getAsset);
    return h('div', { dangerouslySetInnerHTML: { __html: PL.renderBlocks(data.blocks, { img }) } });
  };
  const Site = props => {
    const d = toJS(props.entry), img = imgResolver(props.getAsset);
    const header = Object.assign({}, d.header, { logo: d.header && d.header.logo ? img(d.header.logo) : '' });
    const footer = Object.assign({}, d.footer, {
      logo: d.footer && d.footer.logo ? img(d.footer.logo) : '',
      logo2: img(d.footer && d.footer.logo2 != null ? d.footer.logo2 : 'images/uploads/logo-kaist-white.webp')
    });
    return h('div', { className: 'pv', style: d.brand_color ? { '--brand': d.brand_color } : undefined, dangerouslySetInnerHTML: { __html: PL.renderHeader(header, 'index.html') + '<div class="empty-note">(본문 영역)</div>' + PL.renderFooter(footer, d.brand_color) } });
  };
  CMS.registerPreviewTemplate('home', Page);
  ['research', 'group', 'alumni', 'photos', 'publications'].forEach(n => CMS.registerPreviewTemplate(n, Page));
  const Banners = props => {
    const d = toJS(props.entry), img = imgResolver(props.getAsset);
    const hs = (d.pages || []).filter(x => x && x.image).map(x => '<p style="margin:12px 20px 4px;font:600 14px sans-serif">' + (x.page || '') + '</p>' + PL.renderBlocks([{ type: 'hero', image: x.image, kicker: x.kicker, title: x.title, height: x.height, focus_y: x.focus_y, overlay: x.overlay, banner: true, style: { text_color: x.title_color || '#ffffff', heading_color: x.title_color || '#ffffff', align: 'center', font_size: 22, heading_size: x.title_size || 56, pad_top: 0, pad_bottom: 0 } }], { img })).join('');
    return h('div', { dangerouslySetInnerHTML: { __html: hs || '<div class="empty-note">(대문 사진을 추가하면 여기에 보여요)</div>' } });
  };
  CMS.registerPreviewTemplate('banners', Banners);
  CMS.registerPreviewTemplate('site', Site);
})();
