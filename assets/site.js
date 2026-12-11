(() => {
  const toggle = document.querySelector('.nav-toggle');
  const nav = document.querySelector('.nav-links');
  const closeMenu = () => { nav.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); };
  toggle?.addEventListener('click', () => { const open = nav.classList.toggle('open'); toggle.setAttribute('aria-expanded', String(open)); });
  nav?.querySelectorAll('a').forEach(a => a.addEventListener('click', closeMenu));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeMenu(); });
  const toast = message => { const el = document.querySelector('.toast'); el.textContent = message; el.classList.add('visible'); setTimeout(() => el.classList.remove('visible'), 2300); };
  document.querySelector('[data-copy-email]')?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('annieway27@gmail.com'); toast('邮箱已复制'); }
    catch { toast('邮箱：annieway27@gmail.com'); }
  });
  function selectTab(button, selector, panel) {
    document.querySelectorAll(selector).forEach(b => { const active = b === button; b.setAttribute('aria-selected', String(active)); b.tabIndex = active ? 0 : -1; });
    panel.setAttribute('aria-labelledby', button.id);
  }
  document.querySelectorAll('[role="tablist"]').forEach(list => {
    const tabs = [...list.querySelectorAll('[role="tab"]')];
    tabs.forEach(t => t.tabIndex = t.getAttribute('aria-selected') === 'true' ? 0 : -1);
    list.addEventListener('keydown', e => {
      const current = tabs.indexOf(document.activeElement); if (current < 0) return;
      let next;
      if (e.key === 'ArrowRight') next = (current + 1) % tabs.length;
      if (e.key === 'ArrowLeft') next = (current - 1 + tabs.length) % tabs.length;
      if (e.key === 'Home') next = 0;
      if (e.key === 'End') next = tabs.length - 1;
      if (next !== undefined) { e.preventDefault(); tabs[next].focus(); tabs[next].click(); }
    });
  });
  const info = {
    baseline: ['输出训练集死亡比例；所有记录使用相同的预测值。', '准确率 94.4%，但未识别任何死亡记录，因此需要结合敏感度和排序指标评价。'],
    logistic: ['标准化后拟合；C=1；使用 balanced 类别权重。', '敏感度较高：识别 112 条死亡记录、漏报 36 条，同时误报 610 条存活记录。'],
    random_forest: ['100 棵树；最大深度 10；叶节点最少 5 条记录。', '识别 83 条死亡记录、漏报 65 条，误报 223 条存活记录。精确率为 27.1%。']
  };
  const format = (v, percent) => percent ? `${(v * 100).toFixed(1)}%` : v.toFixed(3);
  document.querySelectorAll('[data-model]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.model;
    const m = window.PIC_RESULTS?.models.find(m => m.model === key); if (!m) return;
    selectTab(button, '[data-model]', document.querySelector('#model-panel'));
    document.querySelector('#model-name').textContent = m['模型'];
    document.querySelector('#model-description').textContent = info[key][0];
    document.querySelector('#model-explanation').textContent = info[key][1];
    const fields = [['ROC-AUC','ROC_AUC',false],['AP','AP',false],['敏感度','Sensitivity',true],['特异度','Specificity',true],['精确率','Precision',true],['Brier 分数','Brier',false]];
    document.querySelector('#metric-grid').replaceChildren(...fields.map(([label, field, percentage]) => {
      const div = document.createElement('div'), span = document.createElement('span'), value = document.createElement('strong');
      span.textContent = label; value.textContent = format(m[field], percentage); div.append(span, value); return div;
    }));
  }));
  const charts = {
    roc: ['ROC 曲线','评价对死亡与存活记录的排序能力。随机森林测试集 AUC 为 0.863，逻辑回归为 0.801。','测试集三个模型的ROC曲线'],
    pr: ['PR 曲线','关注死亡病例的识别和阳性预测值。随机森林 AP 为 0.239，逻辑回归为 0.200；测试集死亡比例约为 0.056。','测试集三个模型的精确率与召回率曲线'],
    confusion: ['混淆矩阵','行表示真实结局，列表示预测结局。比较正确识别、漏报和误报的实际记录数。','阈值0.5时三个模型的测试集混淆矩阵'],
    calibration: ['概率校准','点越接近对角线越好。两个模型存在风险高估；Brier 分数分别为逻辑回归 0.167、随机森林 0.092。','测试集校准曲线与Brier分数'],
    cv: ['交叉验证','训练集 5 折按患者分组验证。随机森林 ROC-AUC 为 0.810±0.012；误差线是折间标准差，不是置信区间。','训练集5折交叉验证ROC-AUC和AP均值及标准差']
  };
  document.querySelectorAll('[data-chart]').forEach(button => button.addEventListener('click', () => {
    const key = button.dataset.chart;
    selectTab(button, '[data-chart]', document.querySelector('#chart-panel'));
    document.querySelector('#chart-title').textContent = charts[key][0];
    document.querySelector('#chart-description').textContent = charts[key][1];
    const image = document.querySelector('#evaluation-chart'); image.src = `assets/${key}.png`; image.alt = charts[key][2];
    document.querySelector('#chart-original').href = `assets/${key}.png`;
  }));
})();
