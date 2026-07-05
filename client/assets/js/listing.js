/* ─────────────────────────────────────────
   listing.js  —  VoyageIQ listing detail
   ───────────────────────────────────────── */
$(function () {

  /* ── helpers ── */
  function safeJSON(s) { try { return JSON.parse(s); } catch(e) { return null; } }
  function fmtISO(d) {
    return d.getFullYear() + '-'
      + String(d.getMonth() + 1).padStart(2, '0') + '-'
      + String(d.getDate()).padStart(2, '0');
  }
  function showToast(msg, type) {
    var $t = $('#toast');
    $t.text(msg).removeClass('success error').addClass(type || '').addClass('show');
    setTimeout(function () { $t.removeClass('show'); }, 3000);
  }

  /* ── auth nav ── */
  var token = localStorage.getItem('token');
  var user  = safeJSON(localStorage.getItem('user'));
  var $na   = $('#navAuth');
  if (token && user) {
    $na.html(
      '<span class="nav-user-greeting">Hi, ' + (user.name || '') + '</span>'
      + '<button class="nav-logout-btn" id="logoutBtn">Log out</button>'
    );
    $('#logoutBtn').on('click', function () {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/';
    });
  } else {
    $na.html('<a href="/login.html" class="nav-btn">Sign In</a>');
  }

  /* ── get listing id from URL ── */
  var params    = new URLSearchParams(window.location.search);
  var listingId = params.get('id');

  if (!listingId) {
    $('#title').text('No listing selected.');
    return;
  }

  /* ── pre-fill dates from session or defaults ── */
  var savedCin  = sessionStorage.getItem('viq_checkin');
  var savedCout = sessionStorage.getItem('viq_checkout');
  if (!savedCin)  { var d1 = new Date(); d1.setDate(d1.getDate() + 3);  savedCin  = fmtISO(d1); }
  if (!savedCout) { var d2 = new Date(); d2.setDate(d2.getDate() + 10); savedCout = fmtISO(d2); }
  $('#bc-checkin').val(savedCin);
  $('#bc-checkout').val(savedCout);

  /* ── listing data ── */
  var listingData = null;

  /* ── live sidebar recalc on date change ── */
  $('#bc-checkin, #bc-checkout').on('change', function () {
    if (listingData) calcSidebar(listingData);
  });

  /* ── fetch listing ── */
  $.getJSON('/api/listings/' + encodeURIComponent(listingId))
    .done(function (data) {
      listingData = data;
      renderHeader(data);
      renderAmenities(data);
      renderBreakdown(data);
      calcSidebar(data);
      renderReviews();
    })
    .fail(function (xhr) {
      var errMsg = (xhr.responseJSON && xhr.responseJSON.error)
                 ? xhr.responseJSON.error : 'Could not load this property.';
      $('#title').text('Error: ' + errMsg);
      showToast(errMsg, 'error');
    });

  /* ─────────────────── render functions ─────────────────── */

  function renderHeader(l) {
    var name = l.name || l.title || 'Property';
    document.title = name + ' — VoyageIQ';

    /* badges */
    var badges = '';
    if (l.verified)      badges += '<span class="badge badge-verified">✓ Verified</span>';
    if (l.eco_certified) badges += '<span class="badge badge-eco">🌿 ' + l.eco_certified + '</span>';
    if (l.type)          badges += '<span class="badge badge-type">' + l.type.replace(/_/g, ' ') + '</span>';
    $('#metaRow').html(badges);

    /* title */
    $('#title').text(name);

    /* rating */
    if (l.rating && l.rating.score) {
      $('#ratingMeta').html(
        '<span class="star">★</span> <strong>' + l.rating.score + '</strong>'
        + ' <span style="color:var(--text-3)">(' + l.rating.count + ' reviews)</span>'
      );
    }

    /* location */
    var locStr = '';
    if (l.locationStr) {
      locStr = l.locationStr;
    } else if (typeof l.location === 'string') {
      locStr = l.location;
    } else if (l.location && typeof l.location === 'object') {
      locStr = [l.location.neighborhood, l.location.city, l.location.country]
               .filter(Boolean).join(', ');
    }
    if (locStr) $('#locationMeta').text('📍 ' + locStr);

    /* cancellation */
    var isFree = l.cancellation === 'free_until_48h' || l.cancellation === 'flexible';
    $('#cancelMeta').html(
      isFree
        ? '<span style="color:var(--success)">✅ Free cancellation</span>'
        : '<span style="color:var(--warn)">⚠️ ' + (l.cancellation || 'Check policy') + '</span>'
    );

    /* photos */
    var imgs = (l.images && l.images.length) ? l.images : [];
    if (!imgs.length && l.image) imgs = [l.image];
    $('#photo1').attr('src', imgs[0] || 'https://picsum.photos/seed/' + listingId + 'a/900/500');
    $('#photo2').attr('src', imgs[1] || 'https://picsum.photos/seed/' + listingId + 'b/450/250');
    $('#photo3').attr('src', imgs[2] || 'https://picsum.photos/seed/' + listingId + 'c/450/250');

    /* description */
    $('#about').text(l.description || 'No description available.');

    /* booking card price + rating */
    var pn = getPricePerNight(l);
    $('#bc-price').html('$' + pn + ' <span>/ night</span>');
    if (l.rating && l.rating.score) {
      $('#bc-rating').html(
        '<span class="star">★</span> <strong>' + l.rating.score + '</strong>'
        + ' · ' + l.rating.count + ' reviews'
      );
    }

    /* Reserve button */
    $('#bookNowBtn').on('click', function () {
      var cin  = $('#bc-checkin').val();
      var cout = $('#bc-checkout').val();
      if (!cin || !cout) {
        showToast('Please select check-in and check-out dates', 'error'); return;
      }
      if (cin >= cout) {
        showToast('Check-out must be after check-in', 'error'); return;
      }
      sessionStorage.setItem('viq_checkin',  cin);
      sessionStorage.setItem('viq_checkout', cout);
      sessionStorage.setItem('viq_guests',   $('#bc-guests').val());
      window.location.href = '/booking.html?id=' + encodeURIComponent(listingId);
    });
  }

  function renderAmenities(l) {
    if (!l.amenities || !l.amenities.length) return;
    var iconMap = {
      'wi-fi':'📶', 'wifi':'📶', 'breakfast':'🍳', 'air':'❄️',
      'pool':'🏊', 'hot tub':'🛁', 'parking':'🅿️', 'solar':'☀️',
      'gym':'🏋️', 'spa':'💆', 'bar':'🍸', 'laundry':'🧺',
      'kitchen':'🍴', 'washer':'🧺', 'view':'🌄', 'garden':'🌿',
      'beach':'🏖️', 'hiking':'🥾', 'stargazing':'🔭', 'bike':'🚲',
      'concierge':'🛎️', 'restaurants':'🍽️', 'yoga':'🧘'
    };
    function getIcon(str) {
      var s = str.toLowerCase();
      for (var k in iconMap) { if (s.indexOf(k) !== -1) return iconMap[k]; }
      return '✓';
    }
    var html = l.amenities.map(function (a) {
      return '<span class="amenity-tag">' + getIcon(a) + ' ' + a + '</span>';
    }).join('');
    $('#amenities').html(html);
  }

  function renderBreakdown(l) {
    var pn = getPricePerNight(l);
    var p  = l.price;
    if (p && typeof p === 'object' && p.breakdown) {
      $('#pb-base').text('$' + p.breakdown.base);
      $('#pb-tax').text('$'  + p.breakdown.taxes);
      $('#pb-fee').text('$'  + p.breakdown.fees);
      $('#pb-total').text('$' + (p.total_inc_taxes || (p.breakdown.base + p.breakdown.taxes + p.breakdown.fees)));
    } else {
      var base  = pn * 7;
      var tax   = Math.round(base * 0.12);
      var fee   = Math.round(base * 0.08);
      $('#pb-base').text('$' + base);
      $('#pb-tax').text('$'  + tax);
      $('#pb-fee').text('$'  + fee);
      $('#pb-total').text('$' + (base + tax + fee));
    }
  }

  function calcSidebar(l) {
    var pn    = getPricePerNight(l);
    var cin   = new Date($('#bc-checkin').val());
    var cout  = new Date($('#bc-checkout').val());
    var nights = (!isNaN(cin) && !isNaN(cout) && cout > cin)
                 ? Math.round((cout - cin) / 86400000) : 7;
    var base  = pn * nights;
    var tax   = Math.round(base * 0.12);
    var fee   = Math.round(base * 0.08);
    $('#bk-nights-label').text(nights + ' night' + (nights !== 1 ? 's' : '') + ' × $' + pn);
    $('#bk-base').text('$' + base);
    $('#bk-tax').text('$' + tax);
    $('#bk-fee').text('$' + fee);
    $('#bk-total').text('$' + (base + tax + fee));
  }

  function renderReviews() {
    var reviews = [
      { name: 'Priya S.',   date: 'March 2026',    score: 5, text: 'Absolutely wonderful — exactly as pictured, spotlessly clean, and the host was incredibly responsive.' },
      { name: 'Marcus T.',  date: 'February 2026', score: 4, text: 'Great location and value. Breakfast was a pleasant surprise. Wi-Fi a bit slow but nothing that spoiled the trip.' },
      { name: 'Aiko R.',    date: 'January 2026',  score: 5, text: 'One of the best stays I\'ve had. The neighbourhood is perfect — quiet but walkable to everything.' }
    ];
    var html = reviews.map(function (r) {
      var initials = r.name.split(' ').map(function (w) { return w[0]; }).join('');
      var stars    = '★'.repeat(r.score) + '☆'.repeat(5 - r.score);
      return (
        '<div class="review-card">'
        + '<div class="review-header">'
          + '<div class="reviewer-avatar">' + initials + '</div>'
          + '<div>'
            + '<div class="reviewer-name">' + r.name + '</div>'
            + '<div class="review-date">' + r.date + '</div>'
          + '</div>'
        + '</div>'
        + '<div style="color:#f59e0b;margin-bottom:6px;font-size:14px">' + stars + '</div>'
        + '<div class="review-text">' + r.text + '</div>'
        + '</div>'
      );
    }).join('');
    $('#reviewsContainer').html(html);
  }

  /* ── price helper ── */
  function getPricePerNight(l) {
    if (!l || !l.price) return 0;
    if (typeof l.price === 'number') return l.price;
    if (typeof l.price === 'object') return l.price.per_night || 0;
    return 0;
  }

});
