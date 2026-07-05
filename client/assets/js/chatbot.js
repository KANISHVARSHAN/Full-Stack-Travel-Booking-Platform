/* ─────────────────────────────────────────
   chatbot.js  —  Voya AI Travel Assistant
   ───────────────────────────────────────── */
$(function(){

  var isOpen = false;
  var badgeHidden = false;

  /* ── Toggle chatbot window ── */
  $('#chatbotBubble').on('click', function(){
    isOpen = !isOpen;
    if (isOpen) {
      $('#chatbotWindow').removeClass('hidden').addClass('open');
      $('#cbBadge').hide();
      badgeHidden = true;
      setTimeout(function(){ $('#cbInput').focus(); }, 300);
    } else {
      $('#chatbotWindow').addClass('hidden').removeClass('open');
    }
  });

  $('#closeChatbot').on('click', function(){
    isOpen = false;
    $('#chatbotWindow').addClass('hidden').removeClass('open');
  });

  /* ── Quick replies ── */
  $(document).on('click', '.cb-quick', function(){
    var text = $(this).text().replace(/^[^\s]+\s/, ''); // strip emoji
    addUserMessage($(this).text());
    $('#cbQuickReplies').remove();
    processMessage($(this).text());
  });

  /* ── Send button & Enter key ── */
  $('#cbSend').on('click', sendMessage);
  $('#cbInput').on('keypress', function(e){ if(e.key==='Enter') sendMessage(); });

  function sendMessage() {
    var msg = $('#cbInput').val().trim();
    if (!msg) return;
    $('#cbInput').val('');
    addUserMessage(msg);
    processMessage(msg);
  }

  /* ── Add messages ── */
  function addUserMessage(text) {
    var $m = $('<div class="cb-msg user"><div class="cb-msg-bubble">'+escHtml(text)+'</div></div>');
    $('#cbMessages').append($m);
    scrollBottom();
  }

  function addBotMessage(html, delay) {
    delay = delay || 600;
    // Show typing indicator
    var $typing = $('<div class="cb-msg bot cb-typing"><div class="cb-msg-bubble"><span></span><span></span><span></span></div></div>');
    setTimeout(function(){
      $('#cbMessages').append($typing);
      scrollBottom();
      setTimeout(function(){
        $typing.remove();
        var $m = $('<div class="cb-msg bot"><div class="cb-msg-bubble">'+html+'</div></div>');
        $('#cbMessages').append($m);
        scrollBottom();
      }, delay);
    }, 200);
  }

  function addQuickReplies(options) {
    setTimeout(function(){
      var html = '<div class="cb-quick-replies">';
      options.forEach(function(o){ html += '<button class="cb-quick">'+o+'</button>'; });
      html += '</div>';
      $('#cbMessages').append(html);
      scrollBottom();
    }, 1000);
  }

  function scrollBottom() {
    var $m = $('#cbMessages');
    $m.scrollTop($m[0].scrollHeight);
  }

  function escHtml(s) {
    return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  }

  /* ════════════════════════════════════════
     RESPONSE ENGINE
  ════════════════════════════════════════ */
  var conversationState = {};

  function processMessage(msg) {
    var lower = msg.toLowerCase();

    /* ── GREETINGS ── */
    if (/^(hi|hello|hey|hola|namaste|bonjour|konnichiwa|yo)\b/.test(lower)) {
      addBotMessage("👋 Hey there! I'm <strong>Voya</strong> — your personal travel AI.<br><br>Ready to plan your next adventure? Just tell me where you want to go, or ask me anything! 🌍");
      addQuickReplies(['🇫🇷 France trip', '🇯🇵 Japan ideas', '✈️ Book transport', '💰 Budget tips']);
      return;
    }

    /* ── TRANSPORT / TRAVEL BOOKING ── */
    if (/\b(flight|fly|plane|air|transport|bus|train|ticket|travel system|book.*transport)\b/.test(lower)) {
      addBotMessage('✈️ You can book all types of transport on VoyageIQ!<br><br>🚌 <strong>Bus</strong> — Affordable inter-city routes<br>🚆 <strong>Train</strong> — Comfortable & scenic<br>✈️ <strong>Flight</strong> — Fastest option<br><br>Our Travel System lets you:<br>• Choose transport type<br>• Select from/to destinations<br>• Pick your seat<br>• Pay securely<br><br>Ready to book?');
      addBotMessage('<a href="/travel.html" style="display:inline-block;background:var(--accent);color:#fff;padding:10px 20px;border-radius:8px;font-weight:600;text-decoration:none;margin-top:4px">🚀 Open Travel System →</a>', 400);
      return;
    }

    /* ── COUNTRY/DESTINATION QUERIES ── */
    var countryMap = {
      'france':'france','french':'france','paris':'france','eiffel':'france',
      'japan':'japan','japanese':'japan','tokyo':'japan','kyoto':'japan',
      'usa':'usa','america':'usa','american':'usa','new york':'usa','nyc':'usa',
      'india':'india','indian':'india','delhi':'india','mumbai':'india','taj mahal':'india',
      'italy':'italy','italian':'italy','rome':'italy','venice':'italy',
      'spain':'spain','spanish':'spain','barcelona':'spain','madrid':'spain',
      'brazil':'brazil','brazilian':'brazil','rio':'brazil','amazon':'brazil',
      'germany':'germany','german':'germany','berlin':'germany','munich':'germany',
      'china':'china','chinese':'china','beijing':'china','shanghai':'china',
      'thailand':'thailand','thai':'thailand','bangkok':'thailand','phuket':'thailand',
      'dubai':'uae','uae':'uae','abu dhabi':'uae',
      'uk':'uk','england':'uk','britain':'uk','london':'uk',
      'australia':'australia','sydney':'australia','melbourne':'australia',
      'switzerland':'switzerland','swiss':'switzerland','zurich':'switzerland',
      'russia':'russia','moscow':'russia','russian':'russia',
      'argentina':'argentina','buenos aires':'argentina',
    };

    var matchedCountry = null;
    Object.keys(countryMap).forEach(function(key){
      if (lower.indexOf(key) !== -1) matchedCountry = countryMap[key];
    });

    if (matchedCountry && PLACES[matchedCountry]) {
      var cdata = PLACES[matchedCountry];
      var country = COUNTRIES.find(function(c){ return c.id === matchedCountry; });
      var lm = cdata.landmarks.slice(0,3).map(function(p){ return '🏛️ '+p.name+' ('+p.loc+')'; }).join('<br>');
      var fd = cdata.food.slice(0,3).map(function(p){ return '🍜 '+p.name; }).join('<br>');

      addBotMessage(country.flag+' <strong>'+country.name+'</strong> — '+country.tagline+'<br><br><strong>Top Landmarks:</strong><br>'+lm+'<br><br><strong>Must-Try Food:</strong><br>'+fd+'<br><br>Want me to help you plan your full trip? 🗺️');
      addQuickReplies(['📅 Plan itinerary', '🏨 Find hotels', '✈️ Book transport', '💰 What\'s the budget?']);

      // Store for follow-up
      conversationState.lastCountry = matchedCountry;
      return;
    }

    /* ── BUDGET QUERIES ── */
    if (/\b(budget|cheap|affordable|cost|price|expensive|money|save)\b/.test(lower)) {
      addBotMessage('💰 <strong>Budget Travel Tips from Voya:</strong><br><br>✅ <strong>Flights:</strong> Book 6-8 weeks in advance & fly mid-week<br>✅ <strong>Stays:</strong> Use our Eco-certified hostels from $25/night<br>✅ <strong>Food:</strong> Always eat where locals eat — half the price!<br>✅ <strong>Transport:</strong> Train/bus over taxi — 60-80% savings<br>✅ <strong>Timing:</strong> Avoid peak seasons (June-August for Europe)<br><br>Which country are you budgeting for?');
      addQuickReplies(['🇹🇭 Thailand budget', '🇮🇳 India budget', '🇧🇷 Brazil budget', '📊 Compare costs']);
      return;
    }

    /* ── FOOD QUERIES ── */
    if (/\b(food|eat|restaurant|cuisine|dish|meal|hungry)\b/.test(lower)) {
      if (conversationState.lastCountry && PLACES[conversationState.lastCountry]) {
        var foods = PLACES[conversationState.lastCountry].food;
        var fl = foods.map(function(f){ return '🍜 <strong>'+f.name+'</strong> — '+f.desc; }).join('<br>');
        addBotMessage('🍽️ <strong>Best food in '+COUNTRIES.find(function(c){return c.id===conversationState.lastCountry;}).name+':</strong><br><br>'+fl);
      } else {
        addBotMessage('🍜 Food is one of the best parts of travel! Which country\'s food are you curious about?<br><br>I can recommend must-try dishes for any country in our list! 🌍');
        addQuickReplies(['🇯🇵 Japanese food', '🇮🇹 Italian food', '🇹🇭 Thai food', '🇮🇳 Indian food']);
      }
      return;
    }

    /* ── ITINERARY / PLANNING ── */
    if (/\b(plan|itinerary|schedule|days|trip|visit|suggest)\b/.test(lower)) {
      var c = conversationState.lastCountry;
      if (c) {
        var plan = TRIP_PLANS[c] || getGenericPlan(COUNTRIES.find(function(x){return x.id===c;}).name);
        var days = plan.itinerary.slice(0,3).map(function(d){
          return '<strong>Day '+d.day+':</strong> '+d.visit+' → Eat: '+d.eat;
        }).join('<br>');
        addBotMessage('📅 <strong>Smart Itinerary Preview:</strong><br><br>'+days+'<br><br>...and more! Click "Plan My Trip" on the country page for the full itinerary with budget and tips. 🗺️');
        addBotMessage('<button onclick="$(\'#openTripPlanner\').click()" style="background:var(--accent);color:#fff;border:none;padding:10px 20px;border-radius:8px;cursor:pointer;font-weight:600">📅 View Full Itinerary →</button>', 400);
      } else {
        addBotMessage('📅 I\'d love to plan your trip! Which country are you visiting?');
        addQuickReplies(['🇫🇷 France', '🇯🇵 Japan', '🇺🇸 USA', '🇮🇹 Italy']);
      }
      return;
    }

    /* ── HOTEL / STAY QUERIES ── */
    if (/\b(hotel|stay|hostel|villa|accommodation|book|room|sleep)\b/.test(lower)) {
      addBotMessage('🏨 <strong>Finding you the perfect stay!</strong><br><br>On VoyageIQ you can filter by:<br>✅ Verified properties<br>🌿 Eco-certified<br>🏨 Hotels, Hostels, Villas, Boutique<br>💲 Price per night<br><br>To search hotels, first <strong>select a country</strong> on the explore page, then choose a landmark or place — hotels near that location will appear!');
      addQuickReplies(['🌍 Pick a country', '🔍 Search now', '💰 Budget stays', '🌿 Eco hotels']);
      return;
    }

    /* ── HELP / NAVIGATION ── */
    if (/\b(help|how|guide|navigate|use|start|begin|new|first time)\b/.test(lower)) {
      addBotMessage('🗺️ <strong>How VoyageIQ works:</strong><br><br><strong>Step 1</strong> 🌍 Pick a country from the homepage<br><strong>Step 2</strong> 🏛️ Explore landmarks, food &amp; shopping<br><strong>Step 3</strong> 🏨 Browse &amp; book hotels near your chosen place<br><br>Also try our <strong>🚌 Travel System</strong> to book bus/train/flight tickets!<br><br>What would you like to explore?');
      addQuickReplies(['🌍 Explore countries', '✈️ Book transport', '🗓️ Plan a trip', '💰 Budget tips']);
      return;
    }

    /* ── THANKS ── */
    if (/\b(thanks|thank|thx|appreciate|great|awesome|perfect)\b/.test(lower)) {
      addBotMessage("😊 You're very welcome! Happy to help you plan an amazing trip. Anything else you'd like to know? 🌍✈️");
      return;
    }

    /* ── DEFAULT / FALLBACK ── */
    addBotMessage("🤔 I'm not sure about that, but I'm always learning!<br><br>Here's what I can definitely help with:<br>🌍 Exploring countries &amp; places<br>🏨 Finding hotels &amp; stays<br>✈️ Booking transport<br>🍜 Discovering local food<br>💰 Budget planning<br><br>What would you like?");
    addQuickReplies(['🌍 Explore countries', '✈️ Book transport', '💰 Budget tips', '🏨 Find hotels']);
  }

  /* Auto-greet after 3 seconds */
  setTimeout(function(){
    if (!isOpen && !badgeHidden) {
      $('#cbBadge').addClass('pulse');
    }
  }, 3000);

});
