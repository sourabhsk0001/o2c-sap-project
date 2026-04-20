/* ─── State ──────────────────────────────────────────────────── */
const STATE = {
  current: 0,
  completed: [],
  docs: {},
  d: {
    custId: 'CUST001',
    custName: 'Rajesh Enterprises',
    custCity: 'Mumbai',
    payTerms: 'ZB01 – Net 30 days',
    matId: 'MAT001',
    matDesc: 'Laptop 15-inch Pro',
    matGroup: 'ELECTRONICS',
    qty: 10,
    unitPrice: 55000,
    plant: 'PL01',
    salesOrg: 'SO01',
    distCh: 'DC01',
    division: 'DV01',
    compCode: 'ABC1',
    inqNum: '', qtNum: '', soNum: '',
    dlNum: '', giNum: '', invNum: '', payNum: ''
  }
};

const STEPS = [
  { id: 0, label: 'Master data',   icon: 'MD', tcode: 'XD01 / MM01 / VK11', optional: false },
  { id: 1, label: 'Inquiry',       icon: 'IN', tcode: 'VA11',                optional: true  },
  { id: 2, label: 'Quotation',     icon: 'QT', tcode: 'VA21',                optional: true  },
  { id: 3, label: 'Sales order',   icon: 'SO', tcode: 'VA01',                optional: false },
  { id: 4, label: 'Delivery',      icon: 'DL', tcode: 'VL01N',               optional: false },
  { id: 5, label: 'Goods issue',   icon: 'GI', tcode: 'VL02N',               optional: false },
  { id: 6, label: 'Invoice',       icon: 'IV', tcode: 'VF01',                optional: false },
  { id: 7, label: 'Payment',       icon: 'PY', tcode: 'F-28',                optional: false }
];

/* ─── Utilities ──────────────────────────────────────────────── */
function rand(prefix) {
  return prefix + Math.floor(10000000 + Math.random() * 89999999);
}
function fmt(n) {
  return Math.round(n).toLocaleString('en-IN');
}
function qs(id) { return document.getElementById(id); }
function val(id) { const el = qs(id); return el ? el.value : ''; }
function numVal(id, fallback) { const v = parseInt(val(id)); return isNaN(v) ? fallback : v; }

function showToast(msg, duration = 3000) {
  const t = qs('toast');
  t.innerHTML = msg;
  t.classList.add('show');
  clearTimeout(t._timer);
  t._timer = setTimeout(() => t.classList.remove('show'), duration);
}

/* ─── Sidebar Nav ────────────────────────────────────────────── */
function renderSidebarNav() {
  const nav = qs('step-nav');
  if (!nav) return;
  nav.innerHTML = STEPS.map(s => {
    const done = STATE.completed.includes(s.id);
    const active = STATE.current === s.id;
    const locked = !done && !active;
    const cls = done ? 'done' : active ? 'active' : locked ? 'locked' : '';
    const icon = done
      ? `<svg width="12" height="12" viewBox="0 0 12 12"><polyline points="2,6 5,9 10,3" fill="none" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`
      : s.icon;
    return `<div class="snav-item ${cls}" onclick="jumpTo(${s.id})">
      <div class="snav-circle">${icon}</div>
      <div class="snav-info">
        <div class="snav-name">${s.label}</div>
        <div class="snav-tcode">${s.tcode}</div>
      </div>
      ${s.optional ? '<span class="snav-opt">OPT</span>' : ''}
    </div>`;
  }).join('');
}

/* ─── Document Trail ─────────────────────────────────────────── */
const TRAIL_MAP = [
  { key: 'Inquiry',    label: 'Inquiry'            },
  { key: 'Quotation',  label: 'Quotation'           },
  { key: 'SalesOrder', label: 'Sales order'         },
  { key: 'Delivery',   label: 'Delivery'            },
  { key: 'GI',         label: 'Goods issue doc'     },
  { key: 'Invoice',    label: 'Invoice'             },
  { key: 'Payment',    label: 'Payment doc'         }
];

function renderTrail() {
  const el = qs('doc-trail');
  if (!el) return;
  const entries = TRAIL_MAP.filter(t => STATE.docs[t.key]);
  if (!entries.length) {
    el.innerHTML = '<div class="trail-empty">No documents yet</div>';
    return;
  }
  el.innerHTML = entries.map(t => {
    const doc = STATE.docs[t.key];
    return `<div class="trail-doc">
      <div class="trail-dot"></div>
      <div class="trail-info">
        <div class="trail-type">${t.label}</div>
        <div class="trail-num">${doc.num}</div>
      </div>
    </div>`;
  }).join('');
}

/* ─── Progress Bar ───────────────────────────────────────────── */
function renderProgress() {
  const pct = Math.round((STATE.completed.length / 8) * 100);
  const bar = qs('prog-bar');
  const lbl = qs('prog-label');
  if (bar) bar.style.width = pct + '%';
  if (lbl) lbl.textContent = `Step ${STATE.current + 1} of 8 · ${pct}% complete`;
}

/* ─── Master Render ──────────────────────────────────────────── */
function render() {
  renderSidebarNav();
  renderProgress();
  renderTrail();
  renderStep();
}

function jumpTo(id) {
  if (STATE.completed.includes(id) || STATE.current === id) {
    STATE.current = id;
    render();
  }
}

/* ─── Step Panels ────────────────────────────────────────────── */
function renderStep() {
  const panel = qs('step-panel');
  if (!panel) return;
  const d = STATE.d;

  const panels = {
    0: renderMasterData,
    1: renderInquiry,
    2: renderQuotation,
    3: renderSalesOrder,
    4: renderDelivery,
    5: renderGoodsIssue,
    6: renderInvoice,
    7: renderPayment
  };

  panel.innerHTML = panels[STATE.current] ? panels[STATE.current]() : '';

  // Live net value update on sales order
  if (STATE.current === 3) {
    const qEl = qs('f-qty');
    if (qEl) qEl.addEventListener('input', () => {
      const nv = qs('nv-live');
      if (nv) nv.textContent = 'INR ' + fmt((parseInt(qEl.value) || 0) * d.unitPrice);
    });
  }
}

/* ─── Panel builders ─────────────────────────────────────────── */
function cardWrap(titleHTML, bodyHTML) {
  return `<div class="card">
    <div class="card-header">${titleHTML}</div>
    <div class="card-body">${bodyHTML}</div>
  </div>`;
}

function field(label, inputHTML) {
  return `<div class="field">
    <div class="field-label">${label}</div>
    ${inputHTML}
  </div>`;
}
function fieldInput(label, id, value, type, extra) {
  return field(label, `<input class="field-input" id="${id}" value="${value}" type="${type || 'text'}" ${extra || ''}>`);
}
function fieldRO(label, id, value, type) {
  return field(label, `<input class="field-input" id="${id}" value="${value}" type="${type || 'text'}" readonly>`);
}
function fieldVal(label, content) {
  return field(label, `<div class="field-value">${content}</div>`);
}

function badges(...items) {
  return `<div class="card-badges">${items.join('')}</div>`;
}
function tcode(code) { return `<span class="badge badge-tcode">${code}</span>`; }
function badgeOpt() { return `<span class="badge badge-opt">Optional</span>`; }
function badgeMain() { return `<span class="badge badge-main">Main step</span>`; }

function checks(...items) {
  return `<div class="check-list">${items.map(i => `<div class="check-item"><span class="check-icon">✓</span>${i}</div>`).join('')}</div>`;
}

function alert_(type, html) {
  return `<div class="alert alert-${type}">${html}</div>`;
}

function fiBox(title, entries, note) {
  const rows = entries.map(([dr, account, amount]) =>
    `<div class="fi-entry"><strong>${dr}</strong><span class="fi-account">${account}</span><span class="fi-amount">INR ${fmt(amount)}</span></div>`
  ).join('');
  return `<div class="fi-box">
    <div class="fi-title">${title}</div>
    ${rows}
    ${note ? `<hr class="fi-divider"><div class="fi-note">${note}</div>` : ''}
  </div>`;
}

function btnRow(html) {
  return `<div class="btn-row">${html}</div>`;
}

/* ── Step 0: Master Data ─── */
function renderMasterData() {
  const d = STATE.d;
  return cardWrap(
    `<span class="card-title">Master data setup</span>
     ${badges(tcode('XD01'), tcode('MM01'), tcode('VK11'))}`,
    `<div class="form-grid">
      <div>
        <div class="form-section-title">Customer master — XD01</div>
        ${fieldInput('Customer ID', 'f-cust', d.custId)}
        ${fieldInput('Customer name', 'f-custname', d.custName)}
        ${fieldInput('City', 'f-city', d.custCity)}
        ${fieldRO('Payment terms', '', d.payTerms)}
        ${fieldRO('Sales area', '', `${d.salesOrg} / ${d.distCh} / ${d.division}`)}
      </div>
      <div>
        <div class="form-section-title">Material master &amp; pricing — MM01 / VK11</div>
        ${fieldInput('Material ID', 'f-mat', d.matId)}
        ${fieldInput('Description', 'f-matdesc', d.matDesc)}
        ${fieldInput('Unit price (INR)', 'f-price', d.unitPrice, 'number')}
        ${fieldRO('Material group', '', d.matGroup)}
        ${fieldRO('Plant', '', `${d.plant} – Mumbai`)}
      </div>
    </div>
    ${checks(
      'Credit control area: CCA1',
      'Reconciliation account: 140000',
      'Item category group: NORM',
      'Pricing procedure: RVAA01',
      'Availability check: 01',
      'Valuation class: 7920'
    )}
    ${btnRow(`<button class="btn btn-primary" onclick="saveMaster()">Save master data</button>`)}`
  );
}

/* ── Step 1: Inquiry ─── */
function renderInquiry() {
  const d = STATE.d;
  return cardWrap(
    `<span class="card-title">Create inquiry</span>
     ${badges(tcode('VA11'), badgeOpt())}`,
    `${alert_('info', 'An inquiry is a <strong>pre-sales document</strong> where the customer requests product and pricing information. No financial posting or commitment is created.')}
    ${fieldRO('Inquiry type', '', 'IN – Standard Inquiry')}
    ${fieldVal('Sold-to party', `<span class="field-value mono">${d.custId}</span><span class="field-sub">${d.custName}</span>`)}
    ${fieldVal('Material', `<span class="field-value mono">${d.matId}</span><span class="field-sub">${d.matDesc}</span>`)}
    ${fieldInput('Request quantity', 'f-qty-inq', d.qty, 'number')}
    ${fieldRO('Validity from', '', new Date().toLocaleDateString('en-IN'))}
    ${btnRow(`
      <button class="btn btn-primary" onclick="createInquiry()">Create inquiry</button>
      <button class="btn btn-secondary" onclick="skipStep()">Skip (optional)</button>
    `)}`
  );
}

/* ── Step 2: Quotation ─── */
function renderQuotation() {
  const d = STATE.d;
  const refHtml = d.inqNum
    ? alert_('info', `Copying from inquiry <strong>${d.inqNum}</strong>. Pricing and material data are carried forward.`)
    : alert_('info', 'Creating quotation without reference to inquiry.');
  return cardWrap(
    `<span class="card-title">Create quotation</span>
     ${badges(tcode('VA21'), badgeOpt())}`,
    `${refHtml}
    ${fieldRO('Quotation type', '', 'QT – Quotation')}
    ${fieldVal('Sold-to party', `<span class="field-value mono">${d.custId}</span>`)}
    ${fieldVal('Material / quantity', `${d.matId} × ${d.qty} EA`)}
    ${fieldVal('Net value', `<span class="field-value" style="color:var(--navy);font-weight:600">INR ${fmt(d.unitPrice * d.qty)}</span>`)}
    ${fieldRO('Valid to', '', '31-Dec-2026')}
    ${fieldRO('Price condition type', '', 'PR00 – Base Price')}
    ${btnRow(`
      <button class="btn btn-primary" onclick="createQuotation()">Create quotation</button>
      <button class="btn btn-secondary" onclick="skipStep()">Skip (optional)</button>
    `)}`
  );
}

/* ── Step 3: Sales Order ─── */
function renderSalesOrder() {
  const d = STATE.d;
  const refHtml = d.qtNum
    ? alert_('info', `Copying from quotation <strong>${d.qtNum}</strong>. All pricing conditions are carried forward.`)
    : '';
  return cardWrap(
    `<span class="card-title">Create sales order</span>
     ${badges(tcode('VA01'), badgeMain())}`,
    `${refHtml}
    ${fieldRO('Order type', '', 'OR – Standard Order')}
    ${fieldRO('Sales area', '', `${d.salesOrg} / ${d.distCh} / ${d.division}`)}
    ${fieldVal('Sold-to party', `<span class="field-value mono">${d.custId}</span><span class="field-sub">${d.custName}</span>`)}
    ${fieldVal('Material', `<span class="field-value mono">${d.matId}</span><span class="field-sub">${d.matDesc}</span>`)}
    ${fieldInput('Order quantity', 'f-qty', d.qty, 'number')}
    <div class="field">
      <div class="field-label">Net value</div>
      <div class="field-value highlight" id="nv-live">INR ${fmt(d.unitPrice * d.qty)}</div>
    </div>
    ${fieldRO('Item category', '', 'TAN – Standard Item')}
    ${fieldRO('Schedule line category', '', 'CP – MRP / Backorders')}
    ${fieldRO('Req. delivery date', '', '30-Apr-2026 (system proposed)')}
    ${checks(
      'Credit limit check passed',
      'Material availability confirmed',
      'Pricing determination complete',
      'Output type determined: RD00'
    )}
    ${btnRow(`<button class="btn btn-primary" onclick="createSalesOrder()">Save sales order</button>`)}`
  );
}

/* ── Step 4: Delivery ─── */
function renderDelivery() {
  const d = STATE.d;
  return cardWrap(
    `<span class="card-title">Create outbound delivery</span>
     ${badges(tcode('VL01N'))}`,
    `${alert_('info', `Outbound delivery created with reference to sales order <strong>${d.soNum}</strong>. Picking and packing are performed here before goods issue.`)}
    ${fieldRO('Delivery type', '', 'LF – Outbound Delivery')}
    ${fieldRO('Shipping point', '', 'SP01 – Mumbai Hub')}
    ${fieldVal('Delivery quantity', `${d.qty} EA`)}
    ${fieldRO('Storage location', '', 'SL01 – Main Warehouse')}
    ${fieldRO('Route', '', 'R00001 – Mumbai Local')}
    ${fieldVal('Picking status', `<span class="field-value green">✓ ${d.qty} EA picked and confirmed</span>`)}
    ${btnRow(`<button class="btn btn-primary" onclick="createDelivery()">Create delivery</button>`)}`
  );
}

/* ── Step 5: Goods Issue ─── */
function renderGoodsIssue() {
  const d = STATE.d;
  const before = 500, after = before - d.qty;
  const pct = Math.round((after / before) * 100);
  return cardWrap(
    `<span class="card-title">Post goods issue (PGI)</span>
     ${badges(tcode('VL02N'))}`,
    `${alert_('warn', '<strong>Legal transfer of ownership.</strong> Once PGI is posted, inventory is permanently reduced and a COGS entry is made in Financial Accounting. This action cannot be reversed — only a return delivery can reverse it.')}
    ${fieldRO('Movement type', '', '601 – GI for delivery order')}
    ${fieldVal('Stock before PGI', `${before} EA`)}
    ${fieldVal('Issue quantity', `<span class="field-value red">– ${d.qty} EA</span>`)}
    ${fieldVal('Stock after PGI', `<span class="field-value green">${after} EA</span>`)}
    <div class="stock-viz">
      <div class="stock-label"><span>Warehouse stock level</span><span>${pct}%</span></div>
      <div class="stock-bar"><div class="stock-fill danger" style="width:${pct}%"></div></div>
    </div>
    ${fiBox(
      'FI accounting document (auto-generated)',
      [
        ['DR', 'Cost of goods sold (COGS) – 500000', d.unitPrice * d.qty * 0.7],
        ['CR', 'Finished goods inventory – 300000',   d.unitPrice * d.qty * 0.7]
      ],
      'Delivery document status → Goods movement: Complete'
    )}
    ${btnRow(`<button class="btn btn-primary" onclick="postGoodsIssue()">Post goods issue</button>`)}`
  );
}

/* ── Step 6: Invoice ─── */
function renderInvoice() {
  const d = STATE.d;
  const net = d.unitPrice * d.qty;
  const gst = net * 0.18;
  const total = net + gst;
  return cardWrap(
    `<span class="card-title">Create billing document (invoice)</span>
     ${badges(tcode('VF01'))}`,
    `${alert_('info', `Invoice created with reference to delivery <strong>${d.dlNum}</strong>. Pricing, quantities, and customer data are automatically copied from the sales order.`)}
    ${fieldRO('Billing type', '', 'F2 – Invoice')}
    ${fieldVal('Payer', `<span class="field-value mono">${d.custId}</span><span class="field-sub">${d.custName}</span>`)}
    ${fieldVal('Net value', `INR ${fmt(net)}`)}
    ${fieldVal('GST @ 18% (MWST)', `INR ${fmt(gst)}`)}
    <div class="field">
      <div class="field-label">Invoice total</div>
      <div class="field-value highlight">INR ${fmt(total)}</div>
    </div>
    ${fieldRO('Payment terms', '', d.payTerms)}
    ${fiBox(
      'FI accounting document (posted on save)',
      [
        ['DR', `Accounts receivable – ${d.custId} (Reconciliation: 140000)`, total],
        ['CR', 'Revenue account – 800000', net],
        ['CR', 'GST output tax – 175000', gst]
      ],
      'Customer open item created. Dunning will trigger after 30 days if unpaid.'
    )}
    ${btnRow(`<button class="btn btn-primary" onclick="createInvoice()">Post invoice</button>`)}`
  );
}

/* ── Step 7: Payment ─── */
function renderPayment() {
  const d = STATE.d;
  const total = Math.round(d.unitPrice * d.qty * 1.18);
  return cardWrap(
    `<span class="card-title">Post incoming payment</span>
     ${badges(tcode('F-28'))}`,
    `${alert_('info', `Clearing the open AR item from invoice <strong>${d.invNum}</strong>. After posting, the customer's account balance will be INR 0.`)}
    ${fieldRO('Transaction type', '', 'DZ – Customer payment')}
    ${fieldVal('Customer account', `<span class="field-value mono">${d.custId}</span><span class="field-sub">${d.custName}</span>`)}
    ${fieldVal('Amount received', `<span class="field-value" style="color:var(--navy);font-size:16px;font-weight:600">INR ${fmt(total)}</span>`)}
    ${fieldRO('House bank', '', 'HDFC – Main Current Account')}
    ${fieldRO('Value date', '', new Date().toLocaleDateString('en-IN'))}
    ${fieldVal('Open item reference', `<span class="field-value mono">${d.invNum}</span>`)}
    ${fiBox(
      'FI posting on save',
      [
        ['DR', 'Bank account – HDFC Current – 113000', total],
        ['CR', `Accounts receivable – ${d.custId} – 140000`, total]
      ],
      '✓ Open item cleared. Customer AR balance = INR 0. O2C cycle complete.'
    )}
    ${btnRow(`<button class="btn btn-primary" onclick="postPayment()">Post payment &amp; complete cycle</button>`)}`
  );
}

/* ─── Action Handlers ────────────────────────────────────────── */
function advance() {
  STATE.completed.push(STATE.current);
  STATE.current = Math.min(STATE.current + 1, 7);
  render();
}

function skipStep() {
  STATE.completed.push(STATE.current);
  STATE.current = Math.min(STATE.current + 1, 7);
  render();
}

function saveMaster() {
  STATE.d.custId    = val('f-cust')     || STATE.d.custId;
  STATE.d.custName  = val('f-custname') || STATE.d.custName;
  STATE.d.custCity  = val('f-city')     || STATE.d.custCity;
  STATE.d.matId     = val('f-mat')      || STATE.d.matId;
  STATE.d.matDesc   = val('f-matdesc')  || STATE.d.matDesc;
  STATE.d.unitPrice = numVal('f-price', STATE.d.unitPrice);
  showToast(`✓ Customer ${STATE.d.custId} & Material ${STATE.d.matId} saved`);
  setTimeout(advance, 900);
}

function createInquiry() {
  STATE.d.qty = numVal('f-qty-inq', STATE.d.qty);
  STATE.d.inqNum = rand('IN');
  STATE.docs.Inquiry = { num: STATE.d.inqNum, detail: 'Pre-sales inquiry' };
  showToast(`✓ Inquiry ${STATE.d.inqNum} created`);
  setTimeout(advance, 900);
}

function createQuotation() {
  STATE.d.qtNum = rand('QT');
  STATE.docs.Quotation = { num: STATE.d.qtNum, detail: 'Price offer valid to 31-Dec-2026' };
  showToast(`✓ Quotation ${STATE.d.qtNum} created — INR ${fmt(STATE.d.unitPrice * STATE.d.qty)}`);
  setTimeout(advance, 900);
}

function createSalesOrder() {
  STATE.d.qty = numVal('f-qty', STATE.d.qty);
  STATE.d.soNum = rand('10');
  STATE.docs.SalesOrder = { num: STATE.d.soNum, detail: `${STATE.d.qty} × ${STATE.d.matId}` };
  showToast(`✓ Sales order ${STATE.d.soNum} saved — checks passed`);
  setTimeout(advance, 900);
}

function createDelivery() {
  STATE.d.dlNum = rand('80');
  STATE.docs.Delivery = { num: STATE.d.dlNum, detail: 'Outbound delivery — picking complete' };
  showToast(`✓ Delivery ${STATE.d.dlNum} created`);
  setTimeout(advance, 900);
}

function postGoodsIssue() {
  STATE.d.giNum = rand('49');
  STATE.docs.GI = { num: STATE.d.giNum, detail: `Stock –${STATE.d.qty} EA · COGS posted` };
  showToast(`✓ PGI posted — material doc ${STATE.d.giNum}`);
  setTimeout(advance, 900);
}

function createInvoice() {
  STATE.d.invNum = rand('90');
  STATE.docs.Invoice = { num: STATE.d.invNum, detail: `INR ${fmt(STATE.d.unitPrice * STATE.d.qty * 1.18)} incl. GST` };
  showToast(`✓ Invoice ${STATE.d.invNum} posted — AR debited`);
  setTimeout(advance, 900);
}

function postPayment() {
  STATE.d.payNum = rand('15');
  STATE.docs.Payment = { num: STATE.d.payNum, detail: 'AR cleared — balance INR 0' };
  showToast(`✓ Payment ${STATE.d.payNum} posted — cycle complete!`);
  setTimeout(renderSummary, 900);
}

function resetCycle() {
  const d = STATE.d;
  Object.assign(STATE, { current: 0, completed: [], docs: {} });
  Object.assign(STATE.d, {
    custId: 'CUST001', custName: 'Rajesh Enterprises', custCity: 'Mumbai',
    matId: 'MAT001', matDesc: 'Laptop 15-inch Pro', unitPrice: 55000, qty: 10,
    inqNum: '', qtNum: '', soNum: '', dlNum: '', giNum: '', invNum: '', payNum: ''
  });
  render();
}

/* ─── Summary Screen ─────────────────────────────────────────── */
function renderSummary() {
  STATE.completed.push(7);
  renderSidebarNav();
  renderProgress();
  renderTrail();

  const d = STATE.d;
  const net = d.unitPrice * d.qty;
  const total = Math.round(net * 1.18);
  const docCount = Object.keys(STATE.docs).length;

  const rows = [
    d.inqNum  ? ['Inquiry',              d.inqNum,  'VA11']   : null,
    d.qtNum   ? ['Quotation',            d.qtNum,   'VA21']   : null,
    ['Sales order',          d.soNum,   'VA01'],
    ['Delivery',             d.dlNum,   'VL01N'],
    ['Material doc (PGI)',   d.giNum,   'VL02N'],
    ['Invoice',              d.invNum,  'VF01'],
    ['Payment document',     d.payNum,  'F-28']
  ].filter(Boolean).map(([label, num, tc]) =>
    `<tr><td>${label}</td><td><span class="doc-num">${num}</span></td><td><span class="tc-pill">${tc}</span></td></tr>`
  ).join('');

  qs('step-panel').innerHTML = `
    <div class="complete-banner">
      <div class="complete-icon">✓</div>
      <div class="complete-text">
        <h2>O2C cycle complete — all steps done</h2>
        <p>Full document flow created for ${d.custName} · Sales area ${d.salesOrg}/${d.distCh}/${d.division}</p>
      </div>
    </div>

    <div class="card">
      <div class="card-header">
        <span class="card-title">Cycle summary</span>
        <span class="badge badge-success">100% complete</span>
      </div>
      <div class="card-body">
        <div class="metric-grid">
          <div class="metric-card">
            <div class="metric-label">Invoice total (incl. GST)</div>
            <div class="metric-value green">INR ${fmt(total)}</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">Units sold</div>
            <div class="metric-value blue">${d.qty} EA</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">Customer AR balance</div>
            <div class="metric-value green">INR 0</div>
          </div>
          <div class="metric-card">
            <div class="metric-label">Documents created</div>
            <div class="metric-value amber">${docCount}</div>
          </div>
        </div>

        <table class="doc-table">
          <thead><tr><th>Document type</th><th>Document number</th><th>T-code</th></tr></thead>
          <tbody>${rows}</tbody>
        </table>

        <div class="btn-row">
          <button class="btn btn-secondary" onclick="resetCycle()">Start new cycle</button>
          <button class="btn btn-outline-blue" onclick="window.open('docs/project-report.html','_blank')">View full report</button>
        </div>
      </div>
    </div>`;
}

/* ─── Boot ───────────────────────────────────────────────────── */
document.addEventListener('DOMContentLoaded', render);
