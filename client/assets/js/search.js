/* ─────────────────────────────────────────
   search.js  —  VoyageIQ homepage
   ───────────────────────────────────────── */
$(function () {

  /* ── shared helpers ── */
  function safeJSON(s) { try { return JSON.parse(s); } catch(e) { return null; } }
  function fmtISO(d) {
    return d.getFullYear() + '-'
      + String(d.getMonth() + 1).padStart(2, '0') + '-'
      + String(d.getDate()).padStart(2, '0');
  }
  function showToast(msg, type) {
    var $t = $('#toast');
    $t.text(msg).removeClass('success error').addClass(type || '').addClass('show');
    setTimeout(function () { $t.removeClass('show'); }, 2800);
  }

  /* ── auth nav ── */
  var token = localStorage.getItem('token');
  var user  = safeJSON(localStorage.getItem('user'));
  var $ua   = $('#userArea');
  if (token && user) {
    $ua.html(
      '<span class="nav-user-greeting">Hi, ' + (user.name || 'traveller') + '</span>' +
      '<button class="nav-logout-btn" id="logoutBtn">Log out</button>'
    );
    $('#logoutBtn').on('click', function () {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      location.reload();
    });
  } else {
    $ua.html('<a href="/login.html" class="nav-btn">Sign In</a>');
  }

  /* ── state ── */
  var allResults  = [];
  var activeFilter = 'all';
  var savedIds    = safeJSON(localStorage.getItem('viq_wishlist')) || [];

  /* ── default dates: +3 and +10 days ── */
  (function setDefaultDates() {
    var today = new Date();
    var cin   = new Date(today); cin.setDate(today.getDate() + 3);
    var cout  = new Date(today); cout.setDate(today.getDate() + 10);
    $('#checkin').val(fmtISO(cin));
    $('#checkout').val(fmtISO(cout));
  })();

  /* ── initial load ── */
  renderSkeletons(6);
  $.getJSON('/api/listings')
    .done(function (data) {
      allResults = Array.isArray(data) ? data : [];
      renderCards(applyFilter(allResults));
      $('#sectionTitle').text('Featured stays');
      $('#sectionCount').text(allResults.length + ' properties');
    })
    .fail(function () {
      showError('Could not connect to server. Make sure the server is running on port 5000.');
    });

  /* ── events ── */
  $('#searchBtn').on('click', doSearch);
  $('#destInput').on('keypress', function (e) { if (e.key === 'Enter') doSearch(); });

  $(document).on('click', '.dest-pill', function () {
    $('#destInput').val($(this).data('dest'));
    doSearch();
  });

  $(document).on('click', '.filter-chip', function () {
    $('.filter-chip').removeClass('active');
    $(this).addClass('active');
    activeFilter = $(this).data('filter');
    renderCards(applyFilter(allResults));
    updateCounts(applyFilter(allResults).length);
  });

  $(document).on('click', '.wishlist-btn', function (e) {
    e.preventDefault();
    e.stopPropagation();
    var id = String($(this).data('id'));
    var idx = savedIds.indexOf(id);
    if (idx !== -1) {
      savedIds.splice(idx, 1);
      $(this).removeClass('saved').text('♡');
      showToast('Removed from wishlist');
    } else {
      savedIds.push(id);
      $(this).addClass('saved').text('♥');
      showToast('Saved to wishlist ♥', 'success');
    }
    localStorage.setItem('viq_wishlist', JSON.stringify(savedIds));
  });

  /* ── search ── */
  function doSearch() {
    var dest = $('#destInput').val().trim();
    $('#sectionTitle').text(dest ? 'Results for "' + dest + '"' : 'Featured stays');
    $('#sectionCount').text('');
    $('#resultsMeta').text('');
    renderSkeletons(6);

    $.ajax({
      url: '/api/search',
      method: 'GET',
      dataType: 'json',
      data: {
        dest:     dest,
        checkin:  $('#checkin').val(),
        checkout: $('#checkout').val(),
        guests:   $('#guests').val(),
        maxPrice: $('#maxPrice').val()
      },
      success: function (data) {
        allResults = (data && data.results) ? data.results : [];
        var filtered = applyFilter(allResults);
        renderCards(filtered);
        updateCounts(filtered.length);
        $('#resultsMeta').text(allResults.length + ' total');
      },
      error: function () {
        showError('Search failed. Please make sure the server is running.');
      }
    });
  }

  /* ── filter ── */
  function applyFilter(list) {
    if (!list) return [];
    switch (activeFilter) {
      case 'verified': return list.filter(function (l) { return l.verified; });
      case 'eco':      return list.filter(function (l) { return !!l.eco_certified; });
      case 'all':      return list;
      default:         return list.filter(function (l) { return l.type === activeFilter; });
    }
  }

  function updateCounts(n) {
    $('#sectionCount').text(n + ' propert' + (n === 1 ? 'y' : 'ies'));
  }

  /* ── render cards ── */
  function renderCards(listings) {
    if (!listings || listings.length === 0) {
      $('#resultsContainer').html(
        '<div class="empty-state">' +
          '<div class="icon">🔍</div>' +
          '<h3>No properties found</h3>' +
          '<p>Try a different destination or clear your filters.</p>' +
        '</div>'
      );
      return;
    }

    var html = listings.map(function (l, i) {
      var id   = String(l._id || l.id || i);
      var name = l.name || l.title || 'Unnamed property';

      /* image */
      var img = (l.images && l.images.length && l.images[0])
              || l.image
              || ('https://picsum.photos/seed/' + id + '/600/350');

      /* location string */
      var loc = '';
      if (l.locationStr) {
        loc = l.locationStr;
      } else if (typeof l.location === 'string') {
        loc = l.location;
      } else if (l.location && typeof l.location === 'object') {
        loc = [l.location.neighborhood, l.location.city, l.location.country]
              .filter(Boolean).join(', ');
      }

      /* price */
      var pn     = (l.price && typeof l.price === 'object') ? l.price.per_night : (l.price || 0);
      var ptotal = (l.price && typeof l.price === 'object') ? l.price.total_inc_taxes
                  : Math.round((pn || 0) * 7 * 1.20);

      /* rating */
      var score = l.rating ? l.rating.score : null;
      var cnt   = l.rating ? l.rating.count : 0;

      /* cancellation */
      var isFree = l.cancellation === 'free_until_48h' || l.cancellation === 'flexible';

      /* badges */
      var badges = '';
      if (l.verified)      badges += '<span class="badge badge-verified">✓ Verified</span>';
      if (l.eco_certified) badges += '<span class="badge badge-eco">🌿 ' + l.eco_certified + '</span>';
      if (l.type)          badges += '<span class="badge badge-type">' + l.type.replace(/_/g, ' ') + '</span>';

      var isSaved = savedIds.indexOf(id) !== -1;
      var delay   = (i * 55) + 'ms';

      return (
        '<a class="listing-card" href="/listing.html?id=' + encodeURIComponent(id) + '"'
          + ' style="animation-delay:' + delay + '">'
          + '<div class="card-img-wrap">'
            + '<img src="' + img + '" alt="' + name + '" loading="lazy"/>'
            + '<div class="card-badges">' + badges + '</div>'
            + '<button class="wishlist-btn' + (isSaved ? ' saved' : '') + '"'
              + ' data-id="' + id + '">' + (isSaved ? '♥' : '♡') + '</button>'
          + '</div>'
          + '<div class="card-body">'
            + '<div class="card-location">' + loc + '</div>'
            + '<div class="card-name">' + name + '</div>'
            + (score !== null
                ? '<div class="card-rating"><span class="star">★</span>'
                  + '<span class="rating-score">' + score + '</span>'
                  + '<span style="color:var(--text-3)"> (' + cnt + ' reviews)</span></div>'
                : '')
            + '<div class="card-price">'
              + '<span class="price-main">$' + pn + '</span>'
              + '<span class="price-night"> / night</span>'
              + (ptotal
                  ? '<div class="price-total-line">Total inc. taxes &amp; fees: '
                    + '<strong>$' + ptotal + '</strong></div>'
                  : '')
              + '<div class="cancel-pill ' + (isFree ? 'cancel-free' : 'cancel-paid') + '">'
                + (isFree ? '✅ Free cancellation' : '⚠️ Non-refundable')
              + '</div>'
            + '</div>'
          + '</div>'
        + '</a>'
      );
    }).join('');

    $('#resultsContainer').html(html);
  }

  /* ── skeleton loader ── */
  function renderSkeletons(n) {
    var h = '';
    for (var i = 0; i < n; i++) {
      h += '<div class="skeleton">'
         +   '<div class="sk-img"></div>'
         +   '<div class="sk-body">'
         +     '<div class="sk-line s"></div>'
         +     '<div class="sk-line"></div>'
         +     '<div class="sk-line xs"></div>'
         +     '<div class="sk-line p"></div>'
         +   '</div>'
         + '</div>';
    }
    $('#resultsContainer').html(h);
  }

  function showError(msg) {
    $('#resultsContainer').html(
      '<div class="empty-state">'
      + '<div class="icon">⚠️</div>'
      + '<h3>Connection error</h3>'
      + '<p>' + msg + '</p>'
      + '</div>'
    );
    $('#sectionTitle').text('Something went wrong');
  }

});
