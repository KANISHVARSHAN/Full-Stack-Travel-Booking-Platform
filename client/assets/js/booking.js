/* ─────────────────────────────────────────
   booking.js  —  VoyageIQ checkout
   ───────────────────────────────────────── */
$(function () {

  /* ── helpers ── */
  function safeJSON(s) { try { return JSON.parse(s); } catch(e) { return null; } }
  function fmtISO(d) {
    return d.getFullYear() + '-'
      + String(d.getMonth() + 1).padStart(2, '0') + '-'
      + String(d.getDate()).padStart(2, '0');
  }
  function fmtDisplay(iso) {
    if (!iso) return '—';
    var d = new Date(iso + 'T00:00:00');
    return d.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  }
  function calcNights() {
    var a = new Date($('#checkin').val());
    var b = new Date($('#checkout').val());
    if (isNaN(a) || isNaN(b) || b <= a) return 1;
    return Math.round((b - a) / 86400000);
  }
  function showMsg(html, type) {
    var $m = $('#formMessage');
    $m.html('<div class="alert alert-' + type + '">' + html + '</div>');
    $m.get(0).scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }

  /* ── auth ── */
  var token = localStorage.getItem('token');
  var user  = safeJSON(localStorage.getItem('user'));
  var $ua   = $('#userArea');

  if (token && user) {
    $ua.html(
      '<div class="alert alert-info" style="margin-bottom:16px">'
      + '👤 Booking as <strong>' + (user.name || user.email) + '</strong></div>'
    );
    /* pre-fill fields from stored user */
    if (user.name) {
      var parts = user.name.trim().split(' ');
      $('#firstName').val(parts[0] || '');
      $('#lastName').val(parts.slice(1).join(' ') || '');
    }
    if (user.email) $('#email').val(user.email);
  } else {
    $ua.html(
      '<div class="alert alert-info" style="margin-bottom:16px">'
      + 'ℹ️ <a href="/login.html" style="font-weight:600">Sign in</a> to save your booking, '
      + 'or continue as a guest below.</div>'
    );
  }

  /* ── listing id from URL ── */
  var params    = new URLSearchParams(window.location.search);
  var listingId = params.get('id');
  var listingData = null;

  /* ── load listing for sidebar ── */
  if (listingId) {
    $.getJSON('/api/listings/' + encodeURIComponent(listingId))
      .done(function (data) {
        listingData = data;
        var name   = data.name || data.title || 'Property';
        var locStr = data.locationStr
                  || (typeof data.location === 'string' ? data.location
                  : (data.location && data.location.city) || '');
        var img    = (data.images && data.images.length && data.images[0])
                  || data.image
                  || 'https://picsum.photos/seed/' + listingId + '/600/300';
        document.title = 'Book ' + name + ' — VoyageIQ';
        $('#summaryName').text(name);
        $('#summaryLoc').text(locStr ? '📍 ' + locStr : '');
        $('#summaryImg').attr('src', img);
        updatePricing();
      })
      .fail(function () {
        $('#summaryName').text('Property details unavailable');
      });
  }

  /* ── pre-fill dates ── */
  var cin  = sessionStorage.getItem('viq_checkin');
  var cout = sessionStorage.getItem('viq_checkout');
  var gs   = sessionStorage.getItem('viq_guests') || '2';
  if (!cin)  { var d1 = new Date(); d1.setDate(d1.getDate() + 3);  cin  = fmtISO(d1); }
  if (!cout) { var d2 = new Date(); d2.setDate(d2.getDate() + 10); cout = fmtISO(d2); }
  $('#checkin').val(cin);
  $('#checkout').val(cout);
  $('#guests').val(gs);
  $('#sumCheckin').text(fmtDisplay(cin));
  $('#sumCheckout').text(fmtDisplay(cout));

  /* ── live date → sidebar ── */
  $('#checkin, #checkout').on('change', function () {
    $('#sumCheckin').text(fmtDisplay($('#checkin').val()));
    $('#sumCheckout').text(fmtDisplay($('#checkout').val()));
    updatePricing();
  });

  /* ── pricing calc ── */
  function updatePricing() {
    var pn = 0;
    if (listingData && listingData.price) {
      pn = (typeof listingData.price === 'object')
         ? (listingData.price.per_night || 0)
         : listingData.price;
    }
    var nights = calcNights();
    var base   = pn * nights;
    var tax    = Math.round(base * 0.12);
    var fee    = Math.round(base * 0.08);
    var total  = base + tax + fee;
    $('#sumNightsLabel').text(nights + ' night' + (nights !== 1 ? 's' : '') + ' × $' + pn);
    $('#sumBase').text('$' + base);
    $('#sumTax').text('$' + tax);
    $('#sumFee').text('$' + fee);
    $('#sumTotal').text('$' + total);
  }

  /* ── confirm booking ── */
  window.confirmBooking = function () {
    var first    = $('#firstName').val().trim();
    var last     = $('#lastName').val().trim();
    var email    = $('#email').val().trim();
    var checkin  = $('#checkin').val();
    var checkout = $('#checkout').val();

    /* validation */
    if (!first || !last)               { showMsg('Please enter your first and last name.', 'danger'); return; }
    if (!email || email.indexOf('@') === -1) { showMsg('Please enter a valid email address.', 'danger'); return; }
    if (!checkin || !checkout)         { showMsg('Please select check-in and check-out dates.', 'danger'); return; }
    if (checkin >= checkout)           { showMsg('Check-out date must be after check-in date.', 'danger'); return; }

    var $btn = $('#confirmBookingBtn');
    $btn.prop('disabled', true).text('Confirming…');
    $('#formMessage').html('');

    fetch('/api/bookings', {
      method:  'POST',
      headers: {
        'Content-Type':  'application/json',
        'Authorization': token ? 'Bearer ' + token : ''
      },
      body: JSON.stringify({
        listingId: listingId,
        checkin:   checkin,
        checkout:  checkout,
        guests:    parseInt($('#guests').val()) || 2,
        guestName: first + ' ' + last,
        email:     email
      })
    })
    .then(function (r) { return r.json(); })
    .then(function (data) {
      if (data.error) {
        showMsg('⚠️ ' + data.error, 'danger');
        $btn.prop('disabled', false).text('Confirm booking');
        return;
      }
      /* ── success ── */
      var code = 'VIQ-' + Math.random().toString(36).substr(2, 8).toUpperCase();
      $('#step1').hide();
      $('#bookingSuccess').show();
      $('#confirmCode').text(code);
      sessionStorage.removeItem('viq_checkin');
      sessionStorage.removeItem('viq_checkout');
      sessionStorage.removeItem('viq_guests');
    })
    .catch(function (err) {
      console.error('Booking error:', err);
      showMsg('⚠️ Network error — please check the server is running.', 'danger');
      $btn.prop('disabled', false).text('Confirm booking');
    });
  };

});
