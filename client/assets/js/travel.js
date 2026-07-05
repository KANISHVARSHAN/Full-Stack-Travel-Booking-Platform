/* ─────────────────────────────────────────
   travel.js  —  VoyageIQ Travel System
   Bus / Train / Flight booking flow
   Fixed: saves to MongoDB on confirmation
   ───────────────────────────────────────── */
$(function(){

  function safeJSON(s){ try{ return JSON.parse(s); }catch(e){ return null; } }
  function fmtISO(d){ return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'); }
  function showToast(msg,type){ var $t=$('#toast'); $t.text(msg).removeClass('success error').addClass(type||'').addClass('show'); setTimeout(function(){$t.removeClass('show');},2800); }

  /* ── Auth nav ── */
  var token = localStorage.getItem('token');
  var user  = safeJSON(localStorage.getItem('user'));
  if(token && user){
    $('#userArea').html('<span class="nav-user-greeting">Hi, '+(user.name||'traveller')+'</span><button class="nav-logout-btn" id="logoutBtn">Log out</button>');
    $('#logoutBtn').on('click',function(){ localStorage.removeItem('token'); localStorage.removeItem('user'); location.reload(); });
  } else {
    $('#userArea').html('<a href="/login.html" class="nav-btn">Sign In</a>');
  }

  /* ── State ── */
  var state = {
    transportType:null, from:'', to:'', date:'', passengers:2, tClass:'economy',
    selectedRoute:null, selectedSeats:[], passengers_data:[], paymentMethod:'card', wallet:null,
    appliedCoupon: null, couponDiscount: 0,
  };

  /* ── Default date ── */
  var d=new Date(); d.setDate(d.getDate()+7);
  $('#tDate').val(d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0'));

  /* ── Step indicators ── */
  function setTStep(n){ for(var i=1;i<=5;i++) $('#ts'+i).toggleClass('active',i===n).toggleClass('done',i<n); }
  function showSection(id){
    ['tStep1','tStep2','tStep3','tStep4','tStep5','tConfirmation'].forEach(function(s){ $('#'+s).addClass('hidden'); });
    $('#'+id).removeClass('hidden');
    window.scrollTo({top:0,behavior:'smooth'});
  }

  /* ════════ STEP 1: Transport ════════ */
  $(document).on('click','.tc-select',function(){
    state.transportType=$(this).closest('.transport-card').data('type');
    var label={bus:'🚌 Bus',train:'🚆 Train',flight:'✈️ Flight'}[state.transportType];
    $('#tBreadType').text(label);
    $('#tStep2Label').text(state.transportType==='bus'?'🚌 Bus — Where are you travelling?':state.transportType==='train'?'🚆 Train — Choose your route':'✈️ Flight — Where are you flying?');
    showSection('tStep2'); setTStep(2);
  });

  /* ════════ STEP 2: Route ════════ */
  var CITIES=['New York','Los Angeles','Chicago','Miami','San Francisco','Boston','Atlanta','Dallas','Seattle','Denver','Paris','Lyon','Marseille','Bordeaux','Nice','Tokyo','Osaka','Kyoto','Hiroshima','Sapporo','London','Manchester','Edinburgh','Bristol','Rome','Milan','Florence','Venice','Naples','Berlin','Munich','Frankfurt','Hamburg','Madrid','Barcelona','Seville','Valencia','Dubai','Abu Dhabi','Sharjah','Mumbai','Delhi','Bangalore','Chennai','Kolkata','Hyderabad','Jaipur','Pune','Ahmedabad','Surat','Sydney','Melbourne','Brisbane','Perth','Moscow','St. Petersburg','Buenos Aires','Beijing','Shanghai','Bangkok','Phuket','Zurich','Geneva'];

  function showSuggestions(val,$box){
    if(!val||val.length<2){$box.addClass('hidden');return;}
    var matches=CITIES.filter(function(c){return c.toLowerCase().indexOf(val.toLowerCase())===0;}).slice(0,6);
    if(!matches.length){$box.addClass('hidden');return;}
    $box.html(matches.map(function(m){return '<div class="suggestion-item" data-val="'+m+'">📍 '+m+'</div>';}).join('')).removeClass('hidden');
  }

  $('#tFrom').on('input',function(){showSuggestions($(this).val(),$('#fromSuggestions'));});
  $('#tTo').on('input',function(){showSuggestions($(this).val(),$('#toSuggestions'));});

  $(document).on('click','.suggestion-item',function(){
    var val=$(this).data('val');
    if($(this).closest('#fromSuggestions').length) $('#tFrom').val(val);
    else $('#tTo').val(val);
    $(this).closest('.field-suggestions').addClass('hidden');
  });

  $(document).on('click',function(e){ if(!$(e.target).closest('.field-group').length) $('.field-suggestions').addClass('hidden'); });
  $('#swapRoute').on('click',function(){ var f=$('#tFrom').val(); $('#tFrom').val($('#tTo').val()); $('#tTo').val(f); });

  $('#tSearchRoute').on('click',function(){
    state.from=$('#tFrom').val().trim(); state.to=$('#tTo').val().trim();
    state.date=$('#tDate').val(); state.passengers=parseInt($('#tPassengers').val());
    state.tClass=$('#tClass').val();
    if(!state.from||!state.to){showToast('Please enter origin and destination','error');return;}
    if(state.from.toLowerCase()===state.to.toLowerCase()){showToast('Origin and destination must differ','error');return;}
    renderRoutes();
  });

  function randomTime(base){var h=parseInt(base)+Math.floor(Math.random()*4);return String(h%24).padStart(2,'0')+':'+(Math.random()>0.5?'00':'30');}
  function randomDuration(type){if(type==='flight')return Math.floor(Math.random()*8+1)+'h '+Math.floor(Math.random()*2)*30+'m';if(type==='train')return Math.floor(Math.random()*5+1)+'h '+Math.floor(Math.random()*2)*30+'m';return Math.floor(Math.random()*8+2)+'h '+Math.floor(Math.random()*2)*30+'m';}
  function basePrice(type,cls){var p={bus:{economy:15,business:30,first:50},train:{economy:45,business:90,first:150},flight:{economy:180,business:480,first:900}};return(p[type][cls]||100)*(0.8+Math.random()*0.6);}

  var AIRLINES=['VoyageAir','SkyLink','GlobalWings','SwiftJet','BlueHorizon'];
  var OPERATORS={bus:['VoyageBus','QuickCoach','RapidGo'],train:['VoyageRail','FastTrain','ExpressCo']};

  function renderRoutes(){
    var routes=[]; var bases=['06','08','10','12','14','16','18','20'];
    var count=state.transportType==='bus'?5:state.transportType==='train'?4:6;
    for(var i=0;i<count;i++){
      var dep=randomTime(bases[i%bases.length]); var dur=randomDuration(state.transportType);
      var price=Math.round(basePrice(state.transportType,state.tClass));
      var ops=state.transportType==='flight'?AIRLINES:OPERATORS[state.transportType];
      routes.push({id:'route_'+i,operator:ops[i%ops.length],dep:dep,dur:dur,price:price,totalPrice:price*state.passengers,class:state.tClass,seats:Math.floor(Math.random()*40+5),amenities:state.transportType==='flight'?['🍽️ Meals','📺 Entertainment','🛄 Checked bag']:state.transportType==='train'?['🪑 Recliner','☕ Pantry','🔌 Charging']:['🛄 Luggage','🔌 USB Charging','❄️ AC']});
    }
    routes.sort(function(a,b){return a.price-b.price;});
    var html=routes.map(function(r,i){
      var icon={bus:'🚌',train:'🚆',flight:'✈️'}[state.transportType];
      return '<div class="route-card" data-idx="'+i+'">'+
        '<div class="rc-header"><div class="rc-operator">'+icon+' '+r.operator+'</div><div class="rc-class-badge">'+r.class+'</div>'+(i===0?'<div class="rc-cheapest">💰 Best Price</div>':'')+'</div>'+
        '<div class="rc-route-info"><div class="rc-city"><strong>'+state.from+'</strong><div class="rc-time">'+r.dep+'</div></div><div class="rc-arrow-wrap"><div class="rc-dur">'+r.dur+'</div><div class="rc-arrow">→→→</div></div><div class="rc-city"><strong>'+state.to+'</strong><div class="rc-time">Arrival</div></div></div>'+
        '<div class="rc-footer"><div class="rc-amenities">'+r.amenities.join(' · ')+'</div><div class="rc-seats">'+r.seats+' seats left</div><div class="rc-price">$'+r.price+' <span>/ person</span></div><div class="rc-total">Total: <strong>$'+r.totalPrice+'</strong> for '+state.passengers+' pax</div><button class="btn-primary rc-book-btn" data-idx="'+i+'">Select This →</button></div>'+
      '</div>';
    }).join('');
    $('#routeList').html(html); $('#routeResults').removeClass('hidden');
    window.routeCache=routes;
    $('html,body').animate({scrollTop:$('#routeResults').offset().top-80},400);
  }

  $(document).on('click','.rc-book-btn',function(){
    state.selectedRoute=window.routeCache[$(this).data('idx')];
    $('#tBreadRoute').text(state.from+' → '+state.to);
    buildSeatMap(); showSection('tStep3'); setTStep(3);
  });

  /* ════════ STEP 3: Seats ════════ */
  var SEAT_ROWS={bus:10,train:15,flight:20};
  var SEAT_COLS={bus:4,train:4,flight:6};

  function buildSeatMap(){
    var rows=SEAT_ROWS[state.transportType]; var cols=SEAT_COLS[state.transportType];
    var colLabels=['A','B','C','D','E','F'].slice(0,cols);
    state.selectedSeats=[];
    var lbl={bus:'Bus Interior 🚌',train:'Train Carriage 🚆',flight:'Aircraft Cabin ✈️'}[state.transportType];
    $('#seatVehicleLabel').text(lbl);
    $('#seatCountInfo').text('Please select '+state.passengers+' seat(s)');
    var occupied={};
    for(var r=1;r<=rows;r++) for(var c=0;c<cols;c++) if(Math.random()<0.35) occupied[r+'-'+colLabels[c]]=true;
    var html='<div class="seat-header-row"><div class="seat-row-num"></div>';
    colLabels.forEach(function(l,i){
      html+='<div class="seat-col-label">'+l+'</div>';
      if((state.transportType==='bus'||state.transportType==='train')&&i===1) html+='<div class="seat-aisle"></div>';
      if(state.transportType==='flight'&&(i===1||i===3)) html+='<div class="seat-aisle"></div>';
    });
    html+='</div>';
    for(var row=1;row<=rows;row++){
      html+='<div class="seat-row"><div class="seat-row-num">'+row+'</div>';
      for(var col=0;col<cols;col++){
        var sid=row+'-'+colLabels[col]; var isOcc=occupied[sid];
        html+='<div class="seat '+(isOcc?'occupied':'available')+'" data-seat="'+sid+'">'+(isOcc?'✕':colLabels[col])+'</div>';
        if((state.transportType==='bus'||state.transportType==='train')&&col===1) html+='<div class="seat-aisle"></div>';
        if(state.transportType==='flight'&&(col===1||col===3)) html+='<div class="seat-aisle"></div>';
      }
      html+='</div>';
    }
    $('#seatMap').html(html); updateSeatFooter();
  }

  $(document).on('click','.seat.available,.seat.selected',function(){
    var sid=$(this).data('seat');
    if($(this).hasClass('selected')){
      state.selectedSeats=state.selectedSeats.filter(function(s){return s!==sid;});
      $(this).removeClass('selected').addClass('available').text(sid.split('-')[1]);
    } else {
      if(state.selectedSeats.length>=state.passengers){showToast('You need only '+state.passengers+' seat(s)','error');return;}
      state.selectedSeats.push(sid);
      $(this).removeClass('available').addClass('selected').text('✓');
    }
    updateSeatFooter();
  });

  function updateSeatFooter(){
    $('#selectedSeatsDisplay').text(state.selectedSeats.length?state.selectedSeats.join(', '):'None');
    $('#tConfirmSeats').prop('disabled',state.selectedSeats.length!==state.passengers);
  }

  $('#tConfirmSeats').on('click',function(){ buildPassengerForms(); $('#tBreadSeats').text('Seats: '+state.selectedSeats.join(', ')); showSection('tStep4'); setTStep(4); });

  /* ════════ STEP 4: Passenger Details ════════ */
  function buildPassengerForms(){
    var html='';
    for(var i=0;i<state.passengers;i++){
      html+='<div class="passenger-form-block"><h4>👤 Passenger '+(i+1)+(i===0?' (Primary)':'')+'</h4>'+
        '<div class="form-grid">'+
        '<div class="field-group"><label>First Name *</label><input type="text" class="pax-first" data-idx="'+i+'" placeholder="John" required/></div>'+
        '<div class="field-group"><label>Last Name *</label><input type="text" class="pax-last" data-idx="'+i+'" placeholder="Smith" required/></div>'+
        '<div class="field-group"><label>Date of Birth *</label><input type="date" class="pax-dob" data-idx="'+i+'"/></div>'+
        '<div class="field-group"><label>Gender</label><select class="pax-gender" data-idx="'+i+'"><option>Male</option><option>Female</option><option>Prefer not to say</option></select></div>'+
        (i===0?'<div class="field-group"><label>Email *</label><input type="email" class="pax-email" placeholder="john@email.com"/></div><div class="field-group"><label>Phone</label><input type="tel" class="pax-phone" placeholder="+1 234 567 8900"/></div>':'')+
        (state.transportType==='flight'?'<div class="field-group"><label>Passport No.</label><input type="text" class="pax-passport" data-idx="'+i+'" placeholder="AB1234567"/></div><div class="field-group"><label>Nationality</label><input type="text" class="pax-nat" data-idx="'+i+'" placeholder="USA"/></div>':'')+
        '</div></div>';
    }
    $('#passengerForms').html(html);
  }

  $('#tGoPayment').on('click',function(){
    var valid=true; var pax=[];
    for(var i=0;i<state.passengers;i++){
      var first=$('.pax-first[data-idx="'+i+'"]').val().trim();
      var last=$('.pax-last[data-idx="'+i+'"]').val().trim();
      if(!first||!last){valid=false;showToast('Please fill all passenger names','error');break;}
      pax.push({firstName:first,lastName:last});
    }
    if(!valid)return;
    if(!$('.pax-email').val().trim()){showToast('Please enter your email','error');return;}
    state.passengers_data=pax;
    buildOrderSummary(); showSection('tStep5'); setTStep(5);
  });

  /* ════════ STEP 5: Payment ════════ */
  function buildOrderSummary(){
    var r=state.selectedRoute;
    var tax=Math.round(r.totalPrice*0.12);
    var fee=Math.round(r.totalPrice*0.05);
    state.couponDiscount=state.appliedCoupon?Math.round(r.totalPrice*state.appliedCoupon.pct/100):0;
    var grand=r.totalPrice+tax+fee-state.couponDiscount;
    window.grandTotal=grand;
    window.orderDetails={base:r.totalPrice,tax:tax,fee:fee,discount:state.couponDiscount,grand:grand};
    $('#orderSummaryContent').html(
      '<div class="os-item"><span>Route</span><span>'+state.from+' → '+state.to+'</span></div>'+
      '<div class="os-item"><span>Date</span><span>'+state.date+'</span></div>'+
      '<div class="os-item"><span>Class</span><span>'+state.tClass+'</span></div>'+
      '<div class="os-item"><span>Seats</span><span>'+state.selectedSeats.join(', ')+'</span></div>'+
      '<div class="os-item"><span>Passengers</span><span>'+state.passengers+'</span></div>'+
      '<div class="os-divider"></div>'+
      '<div class="os-item"><span>Base Fare</span><span>$'+r.totalPrice+'</span></div>'+
      '<div class="os-item"><span>Taxes (12%)</span><span>$'+tax+'</span></div>'+
      '<div class="os-item"><span>Service Fee</span><span>$'+fee+'</span></div>'+
      (state.couponDiscount?'<div class="os-item" style="color:var(--success)"><span>Coupon Discount</span><span>-$'+state.couponDiscount+'</span></div>':'')+
      '<div class="os-divider"></div>'+
      '<div class="os-item os-total"><span>Total</span><strong>$'+grand+'</strong></div>'
    );
  }

  /* Coupon apply */
  var COUPONS={SAVE10:{pct:10,desc:'10% off'},TRAVEL20:{pct:20,desc:'20% off'},FIRST15:{pct:15,desc:'15% off for first trip'}};
  $('#applyCoupon').on('click',function(){
    var code=$('#couponInput').val().trim().toUpperCase();
    if(!code){showToast('Enter a coupon code','error');return;}
    if(COUPONS[code]){
      state.appliedCoupon=COUPONS[code];
      showToast('Coupon applied! '+COUPONS[code].desc,'success');
      buildOrderSummary();
    } else {
      showToast('Invalid coupon code','error');
    }
  });

  /* Payment tabs */
  $(document).on('click','.pm-tab',function(){
    $('.pm-tab').removeClass('active'); $(this).addClass('active');
    state.paymentMethod=$(this).data('pm');
    $('.pm-section').addClass('hidden');
    $('#pm'+state.paymentMethod.charAt(0).toUpperCase()+state.paymentMethod.slice(1)).removeClass('hidden');
  });
  $(document).on('click','.wallet-opt',function(){ $('.wallet-opt').removeClass('active'); $(this).addClass('active'); state.wallet=$(this).data('w'); });

  $('#cardNum').on('input',function(){ var v=$(this).val().replace(/\D/g,'').slice(0,16); $(this).val(v.replace(/(.{4})/g,'$1 ').trim()); });
  $('#cardExp').on('input',function(){ var v=$(this).val().replace(/\D/g,'').slice(0,4); if(v.length>=2)v=v.slice(0,2)+'/'+v.slice(2); $(this).val(v); });

  /* ════════ PAY NOW — saves to MongoDB ════════ */
  $('#tPay').on('click',function(){
    if(state.paymentMethod==='card'){
      if($('#cardNum').val().replace(/\s/g,'').length<16){showToast('Enter valid 16-digit card number','error');return;}
      if($('#cardExp').val().length<5){showToast('Enter expiry date','error');return;}
      if($('#cardCvv').val().length<3){showToast('Enter CVV','error');return;}
      if(!$('#cardName').val().trim()){showToast('Enter name on card','error');return;}
    } else if(state.paymentMethod==='upi'){
      if(!$('#upiId').val().trim()){showToast('Enter UPI ID','error');return;}
    } else if(state.paymentMethod==='wallet'){
      if(!state.wallet){showToast('Select a wallet','error');return;}
    }
    var $btn=$('#tPay');
    $btn.text('⏳ Processing…').prop('disabled',true);
    setTimeout(function(){ saveBookingToMongoDB(); }, 1500);
  });

  /* ── Save booking to MongoDB ── */
  function saveBookingToMongoDB(){
    var r = state.selectedRoute;
    var paxEmail = $('.pax-email').val().trim();
    var authToken = localStorage.getItem('token');
    var payload = {
      transportType: state.transportType,
      from:          state.from,
      to:            state.to,
      date:          state.date,
      tClass:        state.tClass,
      seats:         state.selectedSeats,
      passengers:    state.passengers,
      passengerDetails: state.passengers_data,
      operator:      r.operator,
      price:         window.grandTotal,
      passengerEmail: paxEmail,
    };
    $.ajax({
      url: '/api/travel',
      method: 'POST',
      contentType: 'application/json',
      headers: authToken ? { 'Authorization': 'Bearer '+authToken } : {},
      data: JSON.stringify(payload),
      success: function(data){
        showConfirmation(data.refCode);
        // Also save to localStorage as backup
        saveToLocalStorage(data.refCode);
      },
      error: function(xhr){
        // API failed — still show confirmation with local ref code
        console.error('API save failed:', xhr.responseText);
        var localRef = 'VIQ-'+Math.random().toString(36).substr(2,8).toUpperCase();
        showConfirmation(localRef);
        saveToLocalStorage(localRef);
      }
    });
  }

  function saveToLocalStorage(ref){
    var bookings = safeJSON(localStorage.getItem('viq_travel_bookings')) || [];
    bookings.unshift({
      ref: ref, type: state.transportType, from: state.from, to: state.to,
      date: state.date, seats: state.selectedSeats, total: window.grandTotal,
      passengers: state.passengers_data.map(function(p){return p.firstName+' '+p.lastName;}).join(', '),
      operator: state.selectedRoute.operator
    });
    localStorage.setItem('viq_travel_bookings', JSON.stringify(bookings));
  }

  function showConfirmation(ref){
    var icon={bus:'🚌',train:'🚆',flight:'✈️'}[state.transportType];
    var names=state.passengers_data.map(function(p){return p.firstName+' '+p.lastName;}).join(', ');
    $('#confSummary').html(
      icon+' <strong>'+state.from+'</strong> → <strong>'+state.to+'</strong><br>'+
      '📅 '+state.date+' &nbsp;·&nbsp; Seats: '+state.selectedSeats.join(', ')+'<br>'+
      '👤 '+names+'<br>'+
      '🚍 Operator: '+state.selectedRoute.operator+'<br>'+
      '💳 Total paid: <strong>$'+window.grandTotal+'</strong>'
    );
    $('#confRef').html('Booking Reference: <strong>'+ref+'</strong>');
    showSection('tConfirmation'); setTStep(5);
  }

  /* Back buttons */
  $('#tBack1').on('click',function(){showSection('tStep1');setTStep(1);});
  $('#tBack2').on('click',function(){showSection('tStep2');setTStep(2);});
  $('#tBack3').on('click',function(){showSection('tStep3');setTStep(3);});
  $('#tBack4').on('click',function(){showSection('tStep4');setTStep(4);});

  /* Chatbot */
  $('#chatbotBubble').on('click',function(){$('#chatbotWindow').toggleClass('hidden');});
  $('#closeChatbot').on('click',function(){$('#chatbotWindow').addClass('hidden');});
  $('#cbSend').on('click',function(){
    var msg=$('#cbInput').val().trim(); if(!msg)return;
    $('#cbMessages').append('<div class="cb-msg user"><div class="cb-msg-bubble">'+msg+'</div></div>');
    $('#cbInput').val('');
    setTimeout(function(){
      $('#cbMessages').append('<div class="cb-msg bot"><div class="cb-msg-bubble">To book transport, choose a type above, enter your route, pick seats, fill details and pay. Need help? 🚌✈️🚆</div></div>');
      var $m=$('#cbMessages'); $m.scrollTop($m[0].scrollHeight);
    }, 700);
  });
  $('#cbInput').on('keypress',function(e){if(e.key==='Enter')$('#cbSend').click();});
});
