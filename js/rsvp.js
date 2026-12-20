/**
 * RSVP Submission Handler
 * - Supports Netlify Forms ('netlify') and custom JSON endpoints ('endpoint', e.g., Formspree / Web3Forms).
 * - Strictly verifies a genuine HTTP 2xx success response before showing confirmation.
 */

export class RsvpManager {
  constructor(config, i18n) {
    this.config = config.rsvp;
    this.i18n = i18n;

    this.form = document.getElementById('rsvpForm');
    this.nameInput = document.getElementById('rsvpName');
    this.guestsSelect = document.getElementById('rsvpGuests');
    this.guestCountGroup = document.getElementById('guestCountGroup');
    this.messageInput = document.getElementById('rsvpMessage');
    this.submitBtn = document.getElementById('rsvpSubmitBtn');
    this.feedbackEl = document.getElementById('rsvpFeedback');

    this.lastFeedbackState = null; // { type: 'success'|'error', titleKey, bodyKey, detail? }
  }

  init() {
    if (!this.form) return;

    const rsvpSection = document.getElementById('rsvp');
    if (this.config.enabled === false) {
      if (rsvpSection) rsvpSection.hidden = true;
      document.querySelectorAll('a[href="#rsvp"]').forEach((link) => {
        link.hidden = true;
      });
      return;
    }

    if (this.guestsSelect && Number(this.config.maxAttendees) > 0) {
      const max = Math.floor(Number(this.config.maxAttendees));
      this.guestsSelect.innerHTML = '';
      for (let i = 1; i <= max; i += 1) {
        const opt = document.createElement('option');
        opt.value = String(i);
        opt.textContent = String(i);
        if (i === Math.min(2, max)) opt.selected = true;
        this.guestsSelect.appendChild(opt);
      }
    }

    const deadlineEl = document.getElementById('rsvpDeadlineNote');
    if (deadlineEl && this.config.deadline) {
      const updateDeadline = () => {
        deadlineEl.textContent = `${this.i18n.t('rsvpDeadlinePrefix')} ${this.config.deadline}`;
        deadlineEl.hidden = false;
      };
      updateDeadline();
      this.i18n.onChange(updateDeadline);
    }

    // Toggle guest count relevance based on Yes / No attendance
    const radios = this.form.querySelectorAll('input[name="attendance"]');
    radios.forEach((radio) => {
      radio.addEventListener('change', () => {
        const isAttending = radio.value === 'Yes' && radio.checked;
        if (this.guestsSelect) {
          this.guestsSelect.disabled = !isAttending && radio.value === 'No';
        }
        if (this.guestCountGroup) {
          this.guestCountGroup.style.opacity = radio.value === 'No' && radio.checked ? '0.55' : '1';
        }
      });
    });

    this.form.addEventListener('submit', (event) => {
      event.preventDefault();
      this.handleSubmit();
    });

    this.i18n.onChange(() => {
      if (this.lastFeedbackState && !this.feedbackEl.hidden) {
        this.renderFeedback(this.lastFeedbackState);
      }
    });
  }

  setSubmitting(isSubmitting) {
    if (!this.submitBtn) return;
    this.submitBtn.disabled = isSubmitting;
    const span = this.submitBtn.querySelector('span');
    if (span) {
      span.textContent = isSubmitting
        ? this.i18n.t('rsvpSubmittingBtn')
        : this.i18n.t('rsvpSubmitBtn');
    }
  }

  renderFeedback(state) {
    if (!this.feedbackEl) return;
    this.lastFeedbackState = state;
    this.feedbackEl.hidden = false;
    this.feedbackEl.className = `rsvp-feedback ${state.type === 'success' ? 'is-success' : 'is-error'}`;

    const title = state.titleKey ? this.i18n.t(state.titleKey) : '';
    const body = state.bodyKey ? this.i18n.t(state.bodyKey) : state.rawMessage || '';

    this.feedbackEl.innerHTML = title
      ? `<strong>${title}</strong><span>${body}</span>`
      : `<span>${body}</span>`;
  }

  clearFeedback() {
    if (!this.feedbackEl) return;
    this.feedbackEl.hidden = true;
    this.lastFeedbackState = null;
  }

  async handleSubmit() {
    this.clearFeedback();

    const guestName = (this.nameInput?.value || '').trim();
    const attendanceInput = this.form.querySelector('input[name="attendance"]:checked');
    const attendance = attendanceInput ? attendanceInput.value : '';
    const guestCount = attendance === 'Yes' ? (this.guestsSelect?.value || '1') : '0';
    const message = (this.messageInput?.value || '').trim();

    if (!guestName) {
      this.renderFeedback({ type: 'error', bodyKey: 'rsvpValidationName' });
      this.nameInput?.focus();
      return;
    }

    if (!attendance) {
      this.renderFeedback({ type: 'error', bodyKey: 'rsvpValidationAttendance' });
      return;
    }

    this.setSubmitting(true);

    try {
      const delivered = await this.deliverRsvp({
        guestName,
        attendance,
        guestCount,
        message,
      });

      if (delivered) {
        this.renderFeedback({
          type: 'success',
          titleKey: 'rsvpSuccessTitle',
          bodyKey: 'rsvpSuccessBody',
        });
        this.form.reset();
        if (this.guestsSelect) this.guestsSelect.disabled = false;
        if (this.guestCountGroup) this.guestCountGroup.style.opacity = '1';
      }
    } catch (err) {
      const isConfigIssue = err && err.code === 'NOT_CONFIGURED';
      this.renderFeedback({
        type: 'error',
        bodyKey: isConfigIssue ? 'rsvpErrorNotConfigured' : 'rsvpErrorNetwork',
      });
    } finally {
      this.setSubmitting(false);
    }
  }

  async deliverRsvp(payload) {
    const { provider, formName, endpointUrl, web3formsAccessKey } = this.config;

    // 1. Custom JSON Endpoint (Formspree, Web3Forms, Google Apps Script, or custom API)
    if (provider === 'endpoint') {
      if (!endpointUrl) {
        const err = new Error('RSVP endpoint URL is not configured.');
        err.code = 'NOT_CONFIGURED';
        throw err;
      }

      const bodyData = {
        ...payload,
        submittedAt: new Date().toISOString(),
      };
      if (web3formsAccessKey) {
        bodyData.access_key = web3formsAccessKey;
        bodyData.subject = `Wedding RSVP from ${payload.guestName}`;
      }

      // Google Apps Script Web Apps do not answer CORS preflight (OPTIONS) requests,
      // so use a CORS-safelisted Content-Type while still sending JSON and verifying the response.
      const isAppsScript = /script\.google(usercontent)?\.com/.test(endpointUrl);
      const response = await fetch(endpointUrl, {
        method: 'POST',
        headers: {
          'Content-Type': isAppsScript ? 'text/plain;charset=utf-8' : 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(bodyData),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      // Verify Web3Forms-style { success: false } payloads if JSON is returned
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const json = await response.json();
        if (json && json.success === false) {
          throw new Error(json.message || 'Endpoint rejected RSVP');
        }
      }
      return true;
    }

    // 2. Netlify Forms Submission (works natively when hosted on Netlify)
    if (provider === 'netlify') {
      const isLocalPreview =
        window.location.protocol === 'file:' ||
        window.location.hostname === 'localhost' ||
        window.location.hostname === '127.0.0.1';

      // Avoid false positives if a local static server handles POST / by returning 200 index.html
      if (isLocalPreview) {
        const err = new Error('Netlify Forms requires live Netlify hosting or a configured endpoint.');
        err.code = 'NOT_CONFIGURED';
        throw err;
      }

      const formData = new FormData(this.form);
      formData.set('form-name', formName || 'wedding-rsvp');
      formData.set('guestCount', payload.guestCount);
      const formParams = new URLSearchParams(formData);

      const response = await fetch('/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: formParams.toString(),
      });

      // Netlify returns 200/302; ensure non-Netlify static hosts returning 404/405/501 do not pass
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      return true;
    }

    const err = new Error('Unsupported RSVP provider.');
    err.code = 'NOT_CONFIGURED';
    throw err;
  }
}
