/* ─────────────────────────────────────────
   explore.js  —  VoyageIQ Main Flow
   Multi-select: landmarks + food + malls
   ───────────────────────────────────────── */
$(function () {

  /* ── Helpers ── */
  function safeJSON(s) { try { return JSON.parse(s); } catch(e) { return null; } }
  function fmtISO(d) {
    return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  }
  function showToast(msg, type) {
    var $t = $('#toast');
    $t.text(msg).removeClass('success error').addClass(type||'').addClass('show');
    setTimeout(function(){ $t.removeClass('show'); }, 2800);
  }

  /* ── Auth nav ── */
  var token = localStorage.getItem('token');
  var user  = safeJSON(localStorage.getItem('user'));
  if (token && user) {
    $('#userArea').html(
      '<span class="nav-user-greeting">Hi, '+(user.name||'traveller')+'</span>'+
      '<button class="nav-logout-btn" id="logoutBtn">Log out</button>'
    );
    $('#logoutBtn').on('click', function(){
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      location.reload();
    });
  } else {
    $('#userArea').html('<a href="/login.html" class="nav-btn">Sign In</a>');
  }

  /* ── State ── */
  var selectedCountry = null;
  var selectedItems   = {};   // { 'landmarks': ['Eiffel Tower', ...], 'food': [...], 'malls': [...] }
  var activeTab       = 'landmarks';
  var activeFilter    = 'all';
  var allResults      = [];
  var savedIds        = safeJSON(localStorage.getItem('viq_wishlist')) || [];

  /* ── Default dates ── */
  (function() {
    var today = new Date();
    var cin  = new Date(today); cin.setDate(today.getDate()+3);
    var cout = new Date(today); cout.setDate(today.getDate()+10);
    $('#checkin').val(fmtISO(cin));
    $('#checkout').val(fmtISO(cout));
  })();

  /* ── Reset selection state for a new country ── */
  function resetSelections() {
    selectedItems = { landmarks: [], food: [], malls: [] };
    updateSelectionBar();
  }

  /* ── Count total selected across all tabs ── */
  function totalSelected() {
    return selectedItems.landmarks.length + selectedItems.food.length + selectedItems.malls.length;
  }

  /* ════════════════════════════════════════
     STEP 1 — COUNTRY GRID
  ════════════════════════════════════════ */
  function renderCountries() {
    var html = COUNTRIES.map(function(c){
      return '<div class="country-card" data-id="'+c.id+'" data-name="'+c.name+'">'+
        '<div class="cc-img-wrap"><img src="'+c.img+'" alt="'+c.name+'" loading="lazy" onerror="this.src=\'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=600&q=80\'"/>'+
        '</div>'+
        '<div class="cc-body">'+
          '<div class="cc-flag">'+c.flag+'</div>'+
          '<div class="cc-name">'+c.name+'</div>'+
          '<div class="cc-tagline">'+c.tagline+'</div>'+
          '<div class="cc-cta">Explore →</div>'+
        '</div>'+
      '</div>';
    }).join('');
    $('#countriesGrid').html(html);
  }

  renderCountries();

  $(document).on('click', '.country-card', function(){
    selectedCountry = $(this).data('id');
    var name = $(this).data('name');
    showStep2(selectedCountry, name);
  });

  /* ════════════════════════════════════════
     STEP 2 — PLACES / FOOD / MALLS  (multi-select)
  ════════════════════════════════════════ */
  function showStep2(countryId, countryName) {
    $('#step1Section').addClass('hidden');
    $('#step3Section').addClass('hidden');
    $('#step2Section').removeClass('hidden');
    $('#bcCountry').text(countryName);
    $('#tpCountryName').text(countryName);
    $('#tpModalCountry').text('Your smart itinerary for '+countryName);
    activeTab = 'landmarks';
    $('.place-tab').removeClass('active');
    $('[data-tab="landmarks"]').addClass('active');
    resetSelections();
    renderPlaces(countryId, 'landmarks');
    setStep(2);
    window.scrollTo({top:0, behavior:'smooth'});
  }

  function renderPlaces(countryId, tab) {
    var data = PLACES[countryId];
    if (!data) {
      $('#placesGrid').html('<div class="empty-state"><div class="icon">🗺️</div><h3>Coming soon!</h3><p>We\'re adding places for this country.</p></div>');
      return;
    }
    var items = data[tab] || [];
    if (!items.length) {
      $('#placesGrid').html('<div class="empty-state"><div class="icon">🔍</div><h3>No items yet</h3></div>');
      return;
    }
    var selected = selectedItems[tab] || [];
    var html = items.map(function(p, i){
      var isSelected = selected.indexOf(p.name) !== -1;
      return '<div class="place-card'+(isSelected?' selected':'')+'" data-name="'+escAttr(p.name)+'" data-tab="'+tab+'" style="animation-delay:'+(i*60)+'ms">'+
        '<div class="pc-img-wrap">'+
          '<img src="'+p.img+'" alt="'+escAttr(p.name)+'" loading="lazy" onerror="this.src=\'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=600&q=80\'"/>'+
          (isSelected ? '<div class="pc-check">✓</div>' : '')+
        '</div>'+
        '<div class="pc-body">'+
          '<div class="pc-loc">📍 '+p.loc+'</div>'+
          '<div class="pc-name">'+p.name+'</div>'+
          '<div class="pc-desc">'+p.desc+'</div>'+
          '<button class="pc-select-btn'+(isSelected?' pc-selected':'')+'">'+
            (isSelected ? '✓ Selected' : '+ Add to Trip')+
          '</button>'+
        '</div>'+
      '</div>';
    }).join('');
    $('#placesGrid').html(html);
  }

  function escAttr(s) {
    return String(s).replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  /* ── Click on place card or its button ── */
  $(document).on('click', '.pc-select-btn', function(e){
    e.stopPropagation();
    var $card = $(this).closest('.place-card');
    togglePlaceCard($card);
  });

  $(document).on('click', '.place-card', function(){
    togglePlaceCard($(this));
  });

  function togglePlaceCard($card) {
    var name = $card.data('name');
    var tab  = $card.data('tab') || activeTab;
    var arr  = selectedItems[tab];
    var idx  = arr.indexOf(name);

    if (idx !== -1) {
      /* Deselect */
      arr.splice(idx, 1);
      $card.removeClass('selected');
      $card.find('.pc-check').remove();
      $card.find('.pc-select-btn').text('+ Add to Trip').removeClass('pc-selected');
    } else {
      /* Select */
      arr.push(name);
      $card.addClass('selected');
      if (!$card.find('.pc-check').length) {
        $card.find('.pc-img-wrap').append('<div class="pc-check">✓</div>');
      }
      $card.find('.pc-select-btn').text('✓ Selected').addClass('pc-selected');
      showToast(name+' added!', 'success');
    }
    updateSelectionBar();
  }

  /* ── Tab switching ── */
  $(document).on('click', '.place-tab', function(){
    $('.place-tab').removeClass('active');
    $(this).addClass('active');
    activeTab = $(this).data('tab');
    renderPlaces(selectedCountry, activeTab);
  });

  /* ── Selection summary bar ── */
  function updateSelectionBar() {
    var total = totalSelected();
    var $bar  = $('#placeSelectedBar');

    if (total === 0) {
      $bar.addClass('hidden');
      return;
    }

    /* Build chips */
    var chips = '';
    var tabLabels = { landmarks:'🏛️', food:'🍜', malls:'🛍️' };
    ['landmarks','food','malls'].forEach(function(tab){
      selectedItems[tab].forEach(function(name){
        chips += '<span class="sel-chip" data-name="'+escAttr(name)+'" data-tab="'+tab+'">'+
          tabLabels[tab]+' '+name+
          '<button class="sel-chip-remove" title="Remove">✕</button>'+
        '</span>';
      });
    });

    $('#psbChips').html(chips);
    $('#psbCount').text(total+' place'+(total>1?'s':'')+' selected');
    $bar.removeClass('hidden');
  }

  /* ── Remove chip ── */
  $(document).on('click', '.sel-chip-remove', function(e){
    e.stopPropagation();
    var $chip = $(this).closest('.sel-chip');
    var name  = $chip.data('name');
    var tab   = $chip.data('tab');
    var arr   = selectedItems[tab];
    var idx   = arr.indexOf(name);
    if (idx !== -1) arr.splice(idx, 1);
    /* Deselect card if visible */
    $('.place-card[data-name="'+escAttr(name)+'"]').each(function(){
      $(this).removeClass('selected');
      $(this).find('.pc-check').remove();
      $(this).find('.pc-select-btn').text('+ Add to Trip').removeClass('pc-selected');
    });
    updateSelectionBar();
    showToast(name+' removed');
  });

  /* ── Clear all ── */
  $(document).on('click', '#clearAllSelections', function(){
    resetSelections();
    /* deselect all visible cards */
    $('.place-card').removeClass('selected');
    $('.pc-check').remove();
    $('.pc-select-btn').text('+ Add to Trip').removeClass('pc-selected');
    showToast('All selections cleared');
  });

  /* ── Back to countries ── */
  $('#backToCountries').on('click', function(){
    $('#step2Section').addClass('hidden');
    $('#step1Section').removeClass('hidden');
    setStep(1);
  });

  /* ── Go to hotels ── */
  $('#goToHotels').on('click', function(){
    if (totalSelected() === 0) { showToast('Please select at least one place', 'error'); return; }
    showStep3();
  });

  /* ── Trip Planner Modal ── */
  $('#openTripPlanner').on('click', showTripPlanner);
  $('#closeTripPlanner').on('click', function(){ $('#tripPlannerModal').addClass('hidden'); });
  $('#tripPlannerModal').on('click', function(e){ if ($(e.target).is('#tripPlannerModal')) $(this).addClass('hidden'); });

  function showTripPlanner() {
    var plan = TRIP_PLANS[selectedCountry] || getGenericPlan(
      COUNTRIES.find(function(c){ return c.id===selectedCountry; }).name
    );
    var rows = plan.itinerary.map(function(d){
      return '<tr>'+
        '<td class="tp-day">Day '+d.day+'</td>'+
        '<td>'+d.visit+'</td>'+
        '<td>'+d.eat+'</td>'+
        '<td class="tp-tip">💡 '+d.tip+'</td>'+
      '</tr>';
    }).join('');
    $('#tripPlannerContent').html(
      '<div class="tp-summary">'+
        '<div class="tp-s-item"><span>📅</span><strong>'+plan.days+' Days</strong></div>'+
        '<div class="tp-s-item"><span>💰</span><strong>'+plan.budget+'</strong><small>estimated total</small></div>'+
        '<div class="tp-s-item"><span>🏨</span><strong>Suggested Stay</strong><small>'+plan.stay+'</small></div>'+
      '</div>'+
      '<div class="tp-table-wrap"><table class="tp-table">'+
        '<thead><tr><th>Day</th><th>🏛️ Visit</th><th>🍜 Eat</th><th>💡 Tip</th></tr></thead>'+
        '<tbody>'+rows+'</tbody>'+
      '</table></div>'+
      '<div class="tp-actions">'+
        '<button class="btn-primary" id="tpBookHotel">Book Hotel Now →</button>'+
        '<a href="/travel.html" class="btn-secondary">Book Transport →</a>'+
      '</div>'
    );
    $('#tripPlannerModal').removeClass('hidden');
  }

  $(document).on('click', '#tpBookHotel', function(){
    $('#tripPlannerModal').addClass('hidden');
    showStep3();
  });

  /* ════════════════════════════════════════
     STEP 3 — HOTELS
  ════════════════════════════════════════ */
  function showStep3() {
    $('#step2Section').addClass('hidden');
    $('#step3Section').removeClass('hidden');
    var cname = COUNTRIES.find(function(c){ return c.id===selectedCountry; }).name;
    var allNames = [].concat(selectedItems.landmarks, selectedItems.food, selectedItems.malls);
    $('#bcCountry2').text(cname);
    $('#bcPlace').text(allNames.slice(0,2).join(', ')+(allNames.length>2?' +more':''));
    $('#hotelsTitle').text('Hotels & Stays in '+cname);
    setStep(3);
    loadHotels(cname);
    window.scrollTo({top:0, behavior:'smooth'});
  }

  function loadHotels(destination) {
    renderSkeletons(6);
    $('#sectionTitle').text('Searching hotels…');
    $('#sectionCount').text('');
    $.ajax({
      url:'/api/search', method:'GET', dataType:'json',
      data:{ dest:destination, checkin:$('#checkin').val(), checkout:$('#checkout').val(), guests:$('#guests').val()||2, maxPrice:$('#maxPrice').val()||'' },
      success: function(data){
        allResults = (data&&data.results)?data.results:[];
        if (!allResults.length) {
          $.getJSON('/api/listings', function(list){
            allResults = Array.isArray(list)?list:[];
            renderCards(applyFilter(allResults));
            updateCounts(applyFilter(allResults).length);
          });
        } else {
          renderCards(applyFilter(allResults));
          updateCounts(applyFilter(allResults).length);
        }
        $('#sectionTitle').text('Hotels & Stays');
      },
      error: function(){
        $.getJSON('/api/listings', function(list){
          allResults = Array.isArray(list)?list:[];
          renderCards(applyFilter(allResults));
          updateCounts(applyFilter(allResults).length);
          $('#sectionTitle').text('Featured Stays');
        }).fail(function(){
          $('#resultsContainer').html('<div class="empty-state"><div class="icon">⚠️</div><h3>Server not connected</h3><p>Run <code>npm start</code> in project folder.</p></div>');
        });
      }
    });
  }

  $('#backToPlaces').on('click', function(){
    $('#step3Section').addClass('hidden');
    $('#step2Section').removeClass('hidden');
    setStep(2);
  });

  $('#searchBtn').on('click', function(){
    var cname = COUNTRIES.find(function(c){ return c.id===selectedCountry; }).name;
    loadHotels(cname);
  });

  $(document).on('click', '.filter-chip', function(){
    $('.filter-chip').removeClass('active');
    $(this).addClass('active');
    activeFilter = $(this).data('filter');
    renderCards(applyFilter(allResults));
    updateCounts(applyFilter(allResults).length);
  });

  /* ── Wishlist ── */
  $(document).on('click', '.wishlist-btn', function(e){
    e.preventDefault(); e.stopPropagation();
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

  /* ── Filter ── */
  function applyFilter(list) {
    if (!list) return [];
    switch(activeFilter) {
      case 'verified': return list.filter(function(l){ return l.verified; });
      case 'eco':      return list.filter(function(l){ return !!l.eco_certified; });
      case 'all':      return list;
      default:         return list.filter(function(l){ return l.type===activeFilter; });
    }
  }
  function updateCounts(n) { $('#sectionCount').text(n+' propert'+(n===1?'y':'ies')); }

  /* ── Render hotel cards ── */
  function renderCards(listings) {
    if (!listings||!listings.length) {
      $('#resultsContainer').html('<div class="empty-state"><div class="icon">🔍</div><h3>No properties found</h3><p>Try adjusting your filters.</p></div>');
      return;
    }
    var html = listings.map(function(l,i){
      var id   = String(l._id||l.id||i);
      var name = l.name||l.title||'Unnamed property';
      var img  = (l.images&&l.images.length&&l.images[0])||l.image||('https://images.unsplash.com/photo-1488085061387-422e29b40080?w=600&q=80');
      var loc  = '';
      if (l.locationStr) loc=l.locationStr;
      else if (typeof l.location==='string') loc=l.location;
      else if (l.location&&typeof l.location==='object') loc=[l.location.neighborhood,l.location.city,l.location.country].filter(Boolean).join(', ');
      var pn     = (l.price&&typeof l.price==='object')?l.price.per_night:(l.price||0);
      var ptotal = (l.price&&typeof l.price==='object')?l.price.total_inc_taxes:Math.round((pn||0)*7*1.20);
      var score  = l.rating?l.rating.score:null;
      var cnt    = l.rating?l.rating.count:0;
      var isFree = l.cancellation==='free_until_48h'||l.cancellation==='flexible';
      var badges = '';
      if (l.verified)      badges+='<span class="badge badge-verified">✓ Verified</span>';
      if (l.eco_certified) badges+='<span class="badge badge-eco">🌿 '+l.eco_certified+'</span>';
      if (l.type)          badges+='<span class="badge badge-type">'+l.type.replace(/_/g,' ')+'</span>';
      var isSaved = savedIds.indexOf(id)!==-1;
      return (
        '<a class="listing-card" href="/listing.html?id='+encodeURIComponent(id)+'" style="animation-delay:'+(i*55)+'ms">'+
          '<div class="card-img-wrap">'+
            '<img src="'+img+'" alt="'+name+'" loading="lazy" onerror="this.src=\'https://images.unsplash.com/photo-1488085061387-422e29b40080?w=600&q=80\'"/>'+
            '<div class="card-badges">'+badges+'</div>'+
            '<button class="wishlist-btn'+(isSaved?' saved':'')+'\" data-id=\"'+id+'\">'+(isSaved?'♥':'♡')+'</button>'+
          '</div>'+
          '<div class="card-body">'+
            '<div class="card-location">'+loc+'</div>'+
            '<div class="card-name">'+name+'</div>'+
            (score!==null?'<div class="card-rating"><span class="star">★</span><span class="rating-score">'+score+'</span><span style="color:var(--text-3)"> ('+cnt+' reviews)</span></div>':'')+
            '<div class="card-price">'+
              '<span class="price-main">$'+pn+'</span><span class="price-night"> / night</span>'+
              (ptotal?'<div class="price-total-line">Total inc. taxes: <strong>$'+ptotal+'</strong></div>':'')+
              '<div class="cancel-pill '+(isFree?'cancel-free':'cancel-paid')+'">'+
                (isFree?'✅ Free cancellation':'⚠️ Non-refundable')+
              '</div>'+
            '</div>'+
          '</div>'+
        '</a>'
      );
    }).join('');
    $('#resultsContainer').html(html);
  }

  /* ── Skeletons ── */
  function renderSkeletons(n) {
    var h='';
    for(var i=0;i<n;i++){
      h+='<div class="skeleton"><div class="sk-img"></div><div class="sk-body">'+
         '<div class="sk-line s"></div><div class="sk-line"></div>'+
         '<div class="sk-line xs"></div><div class="sk-line p"></div>'+
         '</div></div>';
    }
    $('#resultsContainer').html(h);
  }

  /* ── Step indicators ── */
  function setStep(n) {
    for(var i=1;i<=3;i++){
      $('#stepIndicator'+i).toggleClass('active',i===n).toggleClass('done',i<n);
    }
  }

  /* ── Hamburger ── */
  $('#hamburger').on('click', function(){ $('#navLinks').toggleClass('open'); });

});
