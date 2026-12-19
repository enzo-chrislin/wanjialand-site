/* ==========================================================================
   萬甲代書地政士事務所 — Interactive Logic
   ========================================================================== */

(function () {
  'use strict';

  /* 1. Theme Toggle (Light / Dark Mode) */
  const themeToggle = document.getElementById('themeToggle');
  const root = document.documentElement;

  function applyTheme(theme) {
    root.setAttribute('data-theme', theme);
    try {
      localStorage.setItem('wanjia-theme', theme);
    } catch (e) {}
    if (themeToggle) {
      const isDark = theme === 'dark';
      themeToggle.textContent = isDark ? '☀' : '☾';
      themeToggle.setAttribute('aria-label', isDark ? '切換為日間模式' : '切換為夜間模式');
      themeToggle.setAttribute('aria-pressed', String(isDark));
    }
  }

  const initialTheme = root.getAttribute('data-theme') || 'light';
  applyTheme(initialTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const current = root.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      applyTheme(current === 'dark' ? 'light' : 'dark');
    });
  }

  /* 2. Sticky Header Shadow & Mobile Menu */
  const header = document.getElementById('siteHeader');
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');
  const backToTop = document.getElementById('backToTop');

  window.addEventListener('scroll', () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 24);
    if (backToTop) backToTop.classList.toggle('visible', y > 480);
  }, { passive: true });

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.setAttribute('aria-expanded', String(isOpen));
      menuToggle.textContent = isOpen ? '✕' : '☰';
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
        menuToggle.textContent = '☰';
      });
    });
  }

  if (backToTop) {
    backToTop.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  /* 3. Service Category Filters */
  const filterPills = document.querySelectorAll('.filter-pill');
  const serviceCards = document.querySelectorAll('.service-card');

  filterPills.forEach((pill) => {
    pill.addEventListener('click', () => {
      filterPills.forEach((p) => p.classList.remove('active'));
      pill.classList.add('active');
      const category = pill.getAttribute('data-filter');
      serviceCards.forEach((card) => {
        const match = category === 'all' || card.getAttribute('data-category') === category;
        card.classList.toggle('is-hidden', !match);
      });
    });
  });

  /* 4. Pre-fill Contact Form from URL Query Params or In-Page Triggers */
  const serviceSelect = document.getElementById('inquiryService');
  const messageField = document.getElementById('inquiryMessage');
  const urlParams = new URLSearchParams(window.location.search);

  if (serviceSelect) {
    const paramService = urlParams.get('service');
    if (paramService) {
      const hasOption = Array.from(serviceSelect.options).some((opt) => opt.value === paramService);
      if (hasOption) serviceSelect.value = paramService;
    }
  }

  if (messageField && !messageField.value.trim()) {
    const paramNote = urlParams.get('note');
    if (paramNote) messageField.value = paramNote;
  }

  document.querySelectorAll('[data-prefill-service]').forEach((trigger) => {
    trigger.addEventListener('click', () => {
      const targetService = trigger.getAttribute('data-prefill-service');
      const targetNote = trigger.getAttribute('data-prefill-note');
      if (serviceSelect && targetService) {
        serviceSelect.value = targetService;
      }
      if (messageField && targetNote && !messageField.value.trim()) {
        messageField.value = targetNote;
      }
    });
  });

  /* 5. Interactive Mortgage Calculator */
  const priceInput = document.getElementById('calcPrice');
  const ltvInput = document.getElementById('calcLtv');
  const ltvDisplay = document.getElementById('calcLtvVal');
  const rateInput = document.getElementById('calcRate');
  const yearsSelect = document.getElementById('calcYears');

  if (priceInput && urlParams.get('price')) {
    priceInput.value = urlParams.get('price');
  }
  if (ltvInput && urlParams.get('ltv')) {
    ltvInput.value = urlParams.get('ltv');
  }

  const monthlyEl = document.getElementById('resMonthly');
  const downEl = document.getElementById('resDown');
  const loanEl = document.getElementById('resLoan');
  const interestEl = document.getElementById('resInterest');
  const totalEl = document.getElementById('resTotal');
  const barDown = document.getElementById('barDown');
  const barLoan = document.getElementById('barLoan');
  const legendDown = document.getElementById('legendDown');
  const legendLoan = document.getElementById('legendLoan');

  function formatTWD(num) {
    return Math.round(num).toLocaleString('zh-TW');
  }

  function updateCalculator() {
    if (!priceInput || !ltvInput || !rateInput || !yearsSelect) return;

    const priceWan = Math.max(50, Number(priceInput.value) || 0);
    const ltv = Math.min(90, Math.max(10, Number(ltvInput.value) || 80));
    const annualRate = Math.max(0.1, Number(rateInput.value) || 2.185);
    const years = Math.max(5, Number(yearsSelect.value) || 30);

    if (ltvDisplay) ltvDisplay.textContent = `${ltv}%`;

    const totalPrice = priceWan * 10000;
    const loanAmount = totalPrice * (ltv / 100);
    const downPayment = totalPrice - loanAmount;

    const monthlyRate = annualRate / 100 / 12;
    const months = years * 12;
    const factor = Math.pow(1 + monthlyRate, months);
    const monthlyPayment = (loanAmount * monthlyRate * factor) / (factor - 1);
    const totalPayment = monthlyPayment * months;
    const totalInterest = Math.max(0, totalPayment - loanAmount);

    if (monthlyEl) monthlyEl.textContent = `NT$ ${formatTWD(monthlyPayment)}`;
    if (downEl) downEl.textContent = `${(downPayment / 10000).toFixed(1).replace(/\.0$/, '')} 萬元`;
    if (loanEl) loanEl.textContent = `${(loanAmount / 10000).toFixed(1).replace(/\.0$/, '')} 萬元`;
    if (interestEl) interestEl.textContent = `${(totalInterest / 10000).toFixed(1)} 萬元`;
    if (totalEl) totalEl.textContent = `${(totalPayment / 10000).toFixed(1)} 萬元`;

    const downPct = 100 - ltv;
    if (barDown) barDown.style.width = `${downPct}%`;
    if (barLoan) barLoan.style.width = `${ltv}%`;
    if (legendDown) legendDown.textContent = `自備款 ${downPct}%`;
    if (legendLoan) legendLoan.textContent = `銀行貸款 ${ltv}%`;
  }

  [priceInput, ltvInput, rateInput, yearsSelect].forEach((el) => {
    if (el) el.addEventListener('input', updateCalculator);
    if (el) el.addEventListener('change', updateCalculator);
  });

  const presetBtns = document.querySelectorAll('.preset-btn');
  function applyPreset(price, ltv, rate, years) {
    if (priceInput) priceInput.value = price;
    if (ltvInput) ltvInput.value = ltv;
    if (rateInput) rateInput.value = rate;
    if (yearsSelect) yearsSelect.value = years;
    updateCalculator();
  }

  presetBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      presetBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');
      applyPreset(
        btn.getAttribute('data-price'),
        btn.getAttribute('data-ltv'),
        btn.getAttribute('data-rate'),
        btn.getAttribute('data-years')
      );
    });
  });

  // Property card one-click calc link
  const propCalcBtn = document.getElementById('calcPropertyBtn');
  if (propCalcBtn) {
    propCalcBtn.addEventListener('click', () => {
      presetBtns.forEach((b) => b.classList.remove('active'));
      const firstPreset = document.querySelector('.preset-btn[data-price="480"]');
      if (firstPreset) firstPreset.classList.add('active');
      applyPreset(480, 80, 2.185, 30);
    });
  }

  updateCalculator();

  /* 6. FAQ Accordion */
  const faqItems = document.querySelectorAll('.faq-item');
  faqItems.forEach((item) => {
    const btn = item.querySelector('.faq-question');
    const answer = item.querySelector('.faq-answer');
    if (!btn || !answer) return;

    btn.addEventListener('click', () => {
      const isOpen = item.classList.contains('open');
      faqItems.forEach((other) => {
        other.classList.remove('open');
        const otherBtn = other.querySelector('.faq-question');
        const otherAns = other.querySelector('.faq-answer');
        if (otherBtn) otherBtn.setAttribute('aria-expanded', 'false');
        if (otherAns) otherAns.style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
        answer.style.maxHeight = `${answer.scrollHeight}px`;
      }
    });
  });

  /* 7. Consultation Form Handler (Direct Web Submit via Web3Forms + 12s Timeout + Fallback) */
  const WEB3FORMS_ENDPOINT = 'https://api.web3forms.com/submit';
  const WEB3FORMS_ACCESS_KEY = '38ee3ce1-c61d-4dcd-a0e1-091fc3f5c768';
  const contactForm = document.getElementById('contactForm');
  const submitBtn = document.getElementById('submitBtn');
  const formFeedback = document.getElementById('formFeedback');
  const feedbackTitle = document.getElementById('feedbackTitle');
  const feedbackText = document.getElementById('feedbackText');
  const mailtoBtn = document.getElementById('mailtoSendBtn');
  const copyInquiryBtn = document.getElementById('copyInquiryBtn');
  let lastFormattedSummary = '';

  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', async (e) => {
      e.preventDefault();

      const honeyEl = document.getElementById('inquiryHoney');
      if (honeyEl && (honeyEl.checked || (honeyEl.type !== 'checkbox' && honeyEl.value.trim()))) {
        return; // Ignore bot submissions
      }

      const name = (document.getElementById('inquiryName')?.value || '').trim();
      const phone = (document.getElementById('inquiryPhone')?.value || '').trim();
      const email = (document.getElementById('inquiryEmail')?.value || '').trim();
      const service = (document.getElementById('inquiryService')?.value || '').trim();
      const message = (document.getElementById('inquiryMessage')?.value || '').trim();

      lastFormattedSummary = [
        '【萬甲代書地政士事務所｜線上諮詢單】',
        `姓名：${name}`,
        `聯絡電話：${phone}`,
        `電子信箱：${email || '未填寫'}`,
        `諮詢項目：${service}`,
        `案件說明：${message}`
      ].join('\n');

      const subjectText = `【萬甲代書官網諮詢】${service} - ${name}`;
      if (mailtoBtn) {
        mailtoBtn.setAttribute(
          'href',
          `mailto:sales@enzo.com.tw?subject=${encodeURIComponent(subjectText)}&body=${encodeURIComponent(lastFormattedSummary)}`
        );
      }

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = '正在送出諮詢，請稍候...';
      }
      formFeedback.classList.remove('show', 'is-error', 'is-success');

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 12000);

      try {
        const formData = new FormData();
        formData.append('access_key', WEB3FORMS_ACCESS_KEY);
        formData.append('subject', subjectText);
        formData.append('from_name', '萬甲代書地政士事務所官網');
        formData.append('姓名', name);
        formData.append('聯絡電話', phone);
        formData.append('電子信箱', email || '未填寫');
        formData.append('諮詢服務項目', service);
        formData.append('案件簡述', message);
        if (email) {
          formData.append('replyto', email);
        }

        const res = await fetch(WEB3FORMS_ENDPOINT, {
          method: 'POST',
          body: formData,
          signal: controller.signal
        });

        const data = await res.json().catch(() => ({}));
        const isOk = res.ok && data.success === true;

        if (!isOk) {
          throw new Error(data.message || '送出時發生暫時性錯誤');
        }

        if (feedbackTitle) feedbackTitle.textContent = '已成功送出線上諮詢！';
        if (feedbackText) {
          feedbackText.textContent =
            '感謝您的填寫！系統已將諮詢單送交萬甲代書地政士事務所，專人將儘速與您聯繫。如有急件歡迎直接來電。';
        }
        if (mailtoBtn) mailtoBtn.style.display = 'none';
        if (copyInquiryBtn) copyInquiryBtn.style.display = 'none';
        formFeedback.classList.add('show', 'is-success');
        contactForm.reset();
      } catch (err) {
        if (feedbackTitle) feedbackTitle.textContent = '線上傳送暫時受阻，請使用備用方式聯繫';
        if (feedbackText) {
          feedbackText.textContent =
            err && err.name === 'AbortError'
              ? '連線逾時，您可直接點擊下方按鈕開啟郵件、複製已填內容，或致電 02-2303-8801 由專人為您服務。'
              : '目前網路或郵件閘道暫時無法連線，您可直接點擊下方按鈕開啟郵件、複製已填內容，或致電 02-2303-8801 由專人為您服務。';
        }
        if (mailtoBtn) mailtoBtn.style.display = 'inline-flex';
        if (copyInquiryBtn) copyInquiryBtn.style.display = 'inline-flex';
        formFeedback.classList.add('show', 'is-error');
      } finally {
        clearTimeout(timeoutId);
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = '送出線上諮詢';
        }
        formFeedback.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
    });
  }

  if (copyInquiryBtn) {
    copyInquiryBtn.addEventListener('click', async () => {
      if (!lastFormattedSummary) return;
      try {
        await navigator.clipboard.writeText(lastFormattedSummary);
        const orig = copyInquiryBtn.textContent;
        copyInquiryBtn.textContent = '已複製諮詢內容 ✓';
        setTimeout(() => {
          copyInquiryBtn.textContent = orig;
        }, 2200);
      } catch (err) {
        copyInquiryBtn.textContent = '請手動複製或直接寄信';
      }
    });
  }
})();
