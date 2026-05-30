'use strict';

(function initPaymentReveal() {
  document.querySelectorAll('.payment-page .reveal').forEach((el, i) => {
    window.setTimeout(() => el.classList.add('visible'), 80 + i * 100);
  });
})();

(function initPaymentPortal() {
  const MAX_FILE_SIZE = 5 * 1024 * 1024;
  const ACCEPTED_TYPES = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];

  const courseTitleEl = document.getElementById('payment-course-title');
  const successDescEl = document.getElementById('payment-success-desc');

  // Make payment portal reusable for multiple programs:
  // Example: payment.html?course=gen-ai
  //          payment.html?course=data-analytics
  const params = new URLSearchParams(window.location.search);
  const courseSlug = params.get('course') || 'gen-ai';
  const courseSlugToTitle = {
    'gen-ai': 'Web & App Development Using Gen AI',
    'data-analytics': 'Data Analytics Using Gen AI',
  };
  const courseTitle = courseSlugToTitle[courseSlug] || courseSlugToTitle['gen-ai'];

  if (courseTitleEl) courseTitleEl.textContent = courseTitle;
  if (successDescEl) {
    successDescEl.innerHTML = `Thank you for registering. Join the <strong>AI COURSE</strong> WhatsApp group for <strong>${courseTitle}</strong> to access live sessions, resources, and community support.`;
  }

  const copyBtn = document.getElementById('copy-upi');
  const upiIdEl = document.getElementById('upi-id');
  const copyStatus = document.getElementById('copy-upi-status');
  const form = document.getElementById('payment-proof-form');
  const fileInput = document.getElementById('payment-file');
  const dropzone = document.getElementById('payment-dropzone');
  const dropzoneText = document.getElementById('dropzone-text');
  const previewWrap = document.getElementById('payment-preview');
  const previewImg = document.getElementById('payment-preview-img');
  const previewRemove = document.getElementById('payment-preview-remove');
  const submitBtn = document.getElementById('payment-submit');
  const formStatus = document.getElementById('payment-form-status');
  const paymentFlow = document.getElementById('payment-flow');
  const paymentSuccess = document.getElementById('payment-success');
  const steps = document.querySelectorAll('.payment-step');

  if (!form || !fileInput) return;

  let selectedFile = null;

  const setStep = (activeStep) => {
    steps.forEach((step) => {
      const num = Number(step.dataset.step);
      step.classList.toggle('is-active', num === activeStep);
      step.classList.toggle('is-done', num < activeStep);
    });
  };

  const setFormStatus = (message, type) => {
    if (!formStatus) return;
    formStatus.textContent = message || '';
    formStatus.classList.remove('error', 'success');
    if (type) formStatus.classList.add(type);
  };

  const updateSubmitState = () => {
    if (submitBtn) submitBtn.disabled = !selectedFile;
  };

  const showPreview = (file) => {
    if (!previewWrap || !previewImg) return;
    const url = URL.createObjectURL(file);
    previewImg.src = url;
    previewWrap.hidden = false;
    dropzone.classList.add('has-file');
    dropzoneText.textContent = file.name;
  };

  const clearPreview = () => {
    selectedFile = null;
    fileInput.value = '';
    if (previewImg && previewImg.src) {
      URL.revokeObjectURL(previewImg.src);
      previewImg.src = '';
    }
    if (previewWrap) previewWrap.hidden = true;
    dropzone.classList.remove('has-file');
    dropzoneText.textContent = 'Drag & drop your screenshot here';
    updateSubmitState();
    setFormStatus('', null);
  };

  const validateFile = (file) => {
    if (!file) return 'Please select a payment screenshot.';
    if (!ACCEPTED_TYPES.includes(file.type)) {
      return 'Please upload a PNG, JPG, or WEBP image.';
    }
    if (file.size > MAX_FILE_SIZE) return 'Image must be 5 MB or smaller.';
    return null;
  };

  const handleFile = (file) => {
    const error = validateFile(file);
    if (error) {
      setFormStatus(error, 'error');
      clearPreview();
      return;
    }
    selectedFile = file;
    showPreview(file);
    setFormStatus('', null);
    updateSubmitState();
    setStep(2);
  };

  if (copyBtn && upiIdEl) {
    copyBtn.addEventListener('click', async () => {
      const upi = upiIdEl.textContent.trim();
      try {
        await navigator.clipboard.writeText(upi);
        if (copyStatus) {
          copyStatus.textContent = 'UPI ID copied to clipboard';
          setTimeout(() => { copyStatus.textContent = ''; }, 2500);
        }
      } catch {
        if (copyStatus) copyStatus.textContent = 'Copy failed — select the UPI ID manually';
      }
    });
  }

  fileInput.addEventListener('change', () => {
    const file = fileInput.files && fileInput.files[0];
    if (file) handleFile(file);
  });

  if (previewRemove) {
    previewRemove.addEventListener('click', () => {
      clearPreview();
      setStep(1);
    });
  }

  ['dragenter', 'dragover'].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.add('is-dragover');
    });
  });

  ['dragleave', 'drop'].forEach((evt) => {
    dropzone.addEventListener(evt, (e) => {
      e.preventDefault();
      dropzone.classList.remove('is-dragover');
    });
  });

  dropzone.addEventListener('drop', (e) => {
    const file = e.dataTransfer && e.dataTransfer.files && e.dataTransfer.files[0];
    if (file) handleFile(file);
  });

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const error = validateFile(selectedFile);
    if (error) {
      setFormStatus(error, 'error');
      return;
    }

    submitBtn.disabled = true;
    setFormStatus('Verifying…', null);

    window.setTimeout(() => {
      paymentFlow.hidden = true;
      paymentSuccess.hidden = false;
      setStep(3);
      paymentSuccess.scrollIntoView({ behavior: 'smooth', block: 'start' });
      setFormStatus('', null);
    }, 600);
  });

  updateSubmitState();
})();
