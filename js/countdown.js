/**
 * Live Countdown Timer anchored to Indian Standard Time (Asia/Kolkata, +05:30)
 */

export class WeddingCountdown {
  constructor(config, i18n) {
    this.targetMs = new Date(config.date.istTargetIso).getTime();
    this.endOfWeddingDayMs = new Date(config.date.istEndIso).getTime();
    this.i18n = i18n;

    this.gridEl = document.getElementById('countdownGrid');
    this.bannerEl = document.getElementById('countdownBanner');
    this.bannerTitleEl = document.getElementById('countdownBannerTitle');
    this.bannerSubEl = document.getElementById('countdownBannerSubtitle');

    this.daysEl = document.getElementById('cdDays');
    this.hoursEl = document.getElementById('cdHours');
    this.minutesEl = document.getElementById('cdMinutes');
    this.secondsEl = document.getElementById('cdSeconds');

    this.intervalId = null;
    this.currentState = 'counting';
  }

  start() {
    this.update();
    this.intervalId = window.setInterval(() => this.update(), 1000);
    this.i18n.onChange(() => this.updateBannerText());
  }

  pad(value) {
    return String(Math.max(0, value)).padStart(2, '0');
  }

  update() {
    const nowMs = Date.now();
    const diffMs = this.targetMs - nowMs;

    if (diffMs > 0) {
      this.currentState = 'counting';
      if (this.gridEl) this.gridEl.hidden = false;
      if (this.bannerEl) this.bannerEl.hidden = true;

      const totalSeconds = Math.floor(diffMs / 1000);
      const days = Math.floor(totalSeconds / 86400);
      const hours = Math.floor((totalSeconds % 86400) / 3600);
      const minutes = Math.floor((totalSeconds % 3600) / 60);
      const seconds = totalSeconds % 60;

      if (this.daysEl) this.daysEl.textContent = String(days).padStart(2, '0');
      if (this.hoursEl) this.hoursEl.textContent = this.pad(hours);
      if (this.minutesEl) this.minutesEl.textContent = this.pad(minutes);
      if (this.secondsEl) this.secondsEl.textContent = this.pad(seconds);
      return;
    }

    // Reached 3 February 2027 (IST)
    this.currentState = nowMs < this.endOfWeddingDayMs ? 'wedding-day' : 'post-wedding';
    if (this.gridEl) this.gridEl.hidden = true;
    if (this.bannerEl) this.bannerEl.hidden = false;
    this.updateBannerText();
  }

  updateBannerText() {
    if (this.currentState === 'counting') return;
    if (!this.bannerTitleEl || !this.bannerSubEl) return;

    if (this.currentState === 'wedding-day') {
      this.bannerTitleEl.textContent = this.i18n.t('weddingDayTitle');
      this.bannerSubEl.textContent = this.i18n.t('weddingDaySubtitle');
    } else {
      this.bannerTitleEl.textContent = this.i18n.t('postWeddingTitle');
      this.bannerSubEl.textContent = this.i18n.t('postWeddingSubtitle');
    }
  }
}
