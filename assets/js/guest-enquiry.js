/* One clear enquiry entry point; existing destination forms remain authoritative. */
(() => {
  'use strict';
  const dialog = () => document.getElementById('guest-enquiry-choices');
  function close() { dialog()?.close(); }
  function open() { const sheet = dialog(); if (sheet && !sheet.open) sheet.showModal(); }
  function choose(kind) {
    close();
    // Restore the page scroll lock before opening the destination form.
    requestAnimationFrame(() => {
      const app = window.app;
      if (!app) return;
      if (kind === 'room') { app.openConciergeBookingModal(); return; }
      app.switchSection('section-celebrate');
      if (kind === 'event') app.prepareRestaurantEnquiry('Special Occasion / Other');
      else document.getElementById('group-stay-enquiry')?.scrollIntoView({block:'start', behavior:window.HotelGuestScroll?.behavior() || 'smooth'});
    });
  }
  const sheet = dialog();
  sheet?.addEventListener('click', event => {
    const choice = event.target.closest('[data-enquiry-kind]');
    if (choice) choose(choice.dataset.enquiryKind);
    else if (event.target === sheet) { const r = sheet.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) close(); }
  });
  window.HotelEnquiry = Object.freeze({open, close, choose});
})();
