/* =====================================================
   script.js — PetJoy Subscription & Appointment System
   All JavaScript logic: booking, subscriptions, admin.

   Concepts used (easy for 1st semester students):
   1. Variables  → let appointments = []
   2. Arrays     → store a list of appointments
   3. Objects    → { petName: 'Max', fee: 699, ... }
   4. Functions  → function bookAppointment() { ... }
   5. getElementById → read/write values on the HTML page
   6. innerHTML  → dynamically build and show HTML cards
   7. Template Literals → `Hello ${name}!`
   8. Math       → discountAmount = subtotal * rate / 100
   ===================================================== */


/* =====================================================
   PART 1: DATA STORAGE
   Two arrays store all our data while the page is open.
   ===================================================== */

let appointments  = [];   // Every booked appointment goes here
let subscriptions = [];   // Every subscription box goes here

let aptCounter = 100;     // Auto-number for appointment IDs (APT-101, APT-102 ...)
let subCounter = 800;     // Auto-number for subscription IDs (SUB-801, SUB-802 ...)


/* =====================================================
   PART 2: PAGE NAVIGATION
   showPage(name) hides all pages and shows only the one asked for.
   ===================================================== */

function showPage(name) {

  // Step 1 — Hide every page section
  document.querySelectorAll('.page').forEach(function(page) {
    page.classList.remove('active');
  });

  // Step 2 — Show only the requested page
  document.getElementById('page-' + name).classList.add('active');

  // Step 3 — Mark the matching nav button as active (highlighted)
  document.querySelectorAll('.navbar button').forEach(function(btn) {
    btn.classList.remove('active');
  });
  const activeBtn = document.getElementById('nb-' + name);
  if (activeBtn) activeBtn.classList.add('active');

  // Step 4 — Refresh data on certain pages when opened
  if (name === 'admin')        refreshAdmin();
  if (name === 'appointments') renderAppointments();
  if (name === 'mysubs')       renderSubscriptions();
}


/* =====================================================
   PART 3: APPOINTMENT BOOKING
   ===================================================== */

// Set tomorrow as the default date when the page loads
window.addEventListener('load', function() {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);           // Add 1 day

  const dateInput = document.getElementById('bkDate');
  if (dateInput) {
    dateInput.value = tomorrow.toISOString().split('T')[0]; // Format: YYYY-MM-DD
    dateInput.min   = new Date().toISOString().split('T')[0]; // Block past dates
  }

  calcBill(); // Calculate subscription bill when page first loads
});

// Update the fee preview when user changes the service dropdown
function updateFee() {
  const selectedValue = document.getElementById('bkService').value; // e.g. "Vaccination|899"
  const fee = selectedValue.split('|')[1];                           // Get the number after |
  document.getElementById('feeDisplay').textContent = '₹' + Number(fee).toLocaleString('en-IN');
}

// Called from "Book Now" buttons on the Services page
// Pre-fills the booking form and jumps to the Book page
function quickBook(serviceName, fee) {
  showPage('book');

  const select = document.getElementById('bkService');
  for (let i = 0; i < select.options.length; i++) {
    if (select.options[i].value.startsWith(serviceName)) {
      select.selectedIndex = i;
      break;
    }
  }
  document.getElementById('feeDisplay').textContent = '₹' + fee.toLocaleString('en-IN');
}

// MAIN BOOKING FUNCTION — runs when user clicks "Confirm Booking"
function bookAppointment() {

  // Step 1: Read values from the form inputs
  const petName  = document.getElementById('bkPetName').value.trim();
  const service  = document.getElementById('bkService').value;    // e.g. "Vaccination|899"
  const provider = document.getElementById('bkProvider').value;
  const date     = document.getElementById('bkDate').value;
  const time     = document.getElementById('bkTime').value;
  const notes    = document.getElementById('bkNotes').value.trim();

  // Step 2: Validate — check required fields are not empty
  if (!petName) { alert('Please enter your pet\'s name!'); return; }
  if (!date)    { alert('Please choose a date!'); return; }

  // Step 3: Split "Vaccination|899" into name and price
  const serviceName = service.split('|')[0]; // "Vaccination"
  const fee         = Number(service.split('|')[1]); // 899

  // Step 4: Create a new appointment object
  const newAppointment = {
    id:       'APT-' + (++aptCounter),   // Unique ID, e.g. APT-101
    petName:  petName,
    service:  serviceName,
    provider: provider,
    date:     date,
    time:     time,
    notes:    notes || 'General consultation',
    fee:      fee,
    status:   'Confirmed'               // Automatically confirmed!
  };

  // Step 5: Add this new object to our appointments array
  appointments.unshift(newAppointment); // unshift = add at the front (newest first)

  // Step 6: Show success message and go to appointments list
  alert(
    '✅ Appointment Booked!\n\n' +
    'Pet: '     + petName      + '\n' +
    'Service: ' + serviceName  + '\n' +
    'With: '    + provider     + '\n' +
    'Date: '    + date + ' at ' + time + '\n' +
    'Fee: ₹'   + fee.toLocaleString('en-IN')
  );

  showPage('appointments');
}


/* =====================================================
   PART 4: RENDER (DISPLAY) APPOINTMENTS LIST
   Builds HTML cards from the appointments array and
   puts them on the My Appointments page.
   ===================================================== */

function renderAppointments() {
  const container = document.getElementById('aptList');

  // If no appointments yet, show a friendly message
  if (appointments.length === 0) {
    container.innerHTML = '<p style="color:#999;">No appointments yet. Click <strong>"Book Appointment"</strong> to get started!</p>';
    return;
  }

  // Build HTML for each appointment using a template literal
  let html = '';

  appointments.forEach(function(apt) {

    // Choose badge color: green for Confirmed, pink for Cancelled
    const badgeClass = (apt.status === 'Cancelled') ? 'pink' : 'green';

    html += `
      <div class="apt-card">
        <div class="apt-info">
          <h4>
            ${apt.service}
            <span class="badge ${badgeClass}">${apt.status}</span>
            <small style="color:#999;">#${apt.id}</small>
          </h4>
          <p>🐾 Pet: <strong>${apt.petName}</strong></p>
          <p>👨‍⚕️ Provider: ${apt.provider}</p>
          <p>📅 ${apt.date} &nbsp; ⏰ ${apt.time} &nbsp; 💰 ₹${apt.fee.toLocaleString('en-IN')}</p>
          <p>📝 Notes: ${apt.notes}</p>
        </div>
        <div>
          ${apt.status !== 'Cancelled'
            ? `<button class="btn btn-red" onclick="cancelApt('${apt.id}')">Cancel</button>`
            : ''}
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

// Cancel appointment: find it by ID and change its status
function cancelApt(id) {
  if (!confirm('Are you sure you want to cancel this appointment?')) return;

  const apt = appointments.find(function(a) { return a.id === id; });
  if (apt) apt.status = 'Cancelled';

  renderAppointments(); // Redraw the list to show the change
}


/* =====================================================
   PART 5: SUBSCRIPTION BOX BUILDER
   ===================================================== */

// Update food/toy/accessory dropdowns based on Dog or Cat
function updateBoxOptions() {
  const petType = document.getElementById('sbPetType').value; // "dog" or "cat"

  const foodEl = document.getElementById('sbFood');
  const toyEl  = document.getElementById('sbToy');
  const accEl  = document.getElementById('sbAcc');

  if (petType === 'dog') {
    foodEl.innerHTML = `
      <option value="Royal Canin Dog Food (4kg)|2450">Royal Canin Dog Food (4kg) – ₹2,450</option>
      <option value="Pedigree Puppy Kibble (3kg)|1350">Pedigree Puppy Kibble (3kg) – ₹1,350</option>
    `;
    toyEl.innerHTML = `
      <option value="KONG Rubber Chew Toy|899">KONG Rubber Chew Toy – ₹899</option>
      <option value="Cotton Rope Tug Toy|349">Cotton Rope Tug Toy – ₹349</option>
    `;
    accEl.innerHTML = `
      <option value="Heavy-Duty Dog Harness and Leash|799">Heavy-Duty Harness & Leash – ₹799</option>
      <option value="Deshedding Slicker Brush|499">Deshedding Slicker Brush – ₹499</option>
    `;
  } else {
    // Cat options
    foodEl.innerHTML = `
      <option value="Whiskas Ocean Fish Cat Food (3kg)|1050">Whiskas Ocean Fish (3kg) – ₹1,050</option>
      <option value="Sheba Wet Gravy Pouches x12|840">Sheba Wet Gravy Pouches x12 – ₹840</option>
    `;
    toyEl.innerHTML = `
      <option value="Feather Teaser Wand|299">Feather Teaser Wand – ₹299</option>
      <option value="Catnip Mice Toy Duo|249">Catnip Mice Toy Duo – ₹249</option>
    `;
    accEl.innerHTML = `
      <option value="Deshedding Slicker Brush|499">Deshedding Slicker Brush – ₹499</option>
      <option value="Stainless Steel Food Bowls|599">Stainless Steel Food Bowls – ₹599</option>
    `;
  }

  calcBill(); // Recalculate the bill after changing options
}

// LIVE BILL CALCULATOR — runs every time the user changes any dropdown
function calcBill() {

  // Helper: get price from a dropdown option (e.g. "Royal Canin|2450" → 2450)
  function getPrice(elementId) {
    const el = document.getElementById(elementId);
    if (!el || el.selectedIndex < 0) return 0;
    return Number(el.value.split('|')[1]); // Get number after the | symbol
  }

  // Read the three item prices
  const foodPrice = getPrice('sbFood');
  const toyPrice  = getPrice('sbToy');
  const accPrice  = getPrice('sbAcc');

  // Add them together
  const subtotal = foodPrice + toyPrice + accPrice;

  // Read frequency: e.g. "weekly|15" → freq = "weekly", discountRate = 15%
  const freqEl    = document.getElementById('sbFreq');
  const freqVal   = freqEl ? freqEl.value : 'monthly|5';
  const freqName  = freqVal.split('|')[0]; // "weekly"
  const discPct   = Number(freqVal.split('|')[1]); // 15

  // Calculate discount and final total
  const discountAmount = Math.round(subtotal * discPct / 100);
  const total          = subtotal - discountAmount;

  // Read pet name and type for the summary label
  const petNameEl = document.getElementById('sbPetName');
  const petTypeEl = document.getElementById('sbPetType');
  const petName   = petNameEl ? petNameEl.value || 'My Pet' : 'My Pet';
  const petType   = petTypeEl ? capitalize(petTypeEl.value) : 'Dog';

  // Write all values into the summary box on the right
  setText('sbPetLine', 'For: <strong>' + petName + ' (' + petType + ')</strong>');
  setText('s-food',  '₹' + foodPrice.toLocaleString('en-IN'));
  setText('s-toy',   '₹' + toyPrice.toLocaleString('en-IN'));
  setText('s-acc',   '₹' + accPrice.toLocaleString('en-IN'));
  setText('s-sub',   '₹' + subtotal.toLocaleString('en-IN'));
  setText('s-disc',  '-₹' + discountAmount.toLocaleString('en-IN') + ' (' + discPct + '% OFF)');
  setText('s-total', '₹' + total.toLocaleString('en-IN') + ' / ' + freqName);

  // Frequency description label
  const freqLabels = {
    weekly:   'Auto-billed every 7 days',
    biweekly: 'Auto-billed every 14 days',
    monthly:  'Auto-billed every 30 days'
  };
  setText('s-freq', freqLabels[freqName] || 'Auto-billed monthly');
}

// Save the subscription box — called when user clicks "Start Subscription"
function saveBox() {

  // Read form values
  const petName = document.getElementById('sbPetName').value.trim() || 'My Pet';
  const petType = document.getElementById('sbPetType').value;
  const food    = document.getElementById('sbFood').value.split('|'); // ["Royal Canin...", "2450"]
  const toy     = document.getElementById('sbToy').value.split('|');
  const acc     = document.getElementById('sbAcc').value.split('|');
  const freqVal = document.getElementById('sbFreq').value.split('|'); // ["weekly", "15"]
  const address = document.getElementById('sbAddress').value.trim();

  // Calculate prices
  const subtotal = Number(food[1]) + Number(toy[1]) + Number(acc[1]);
  const discPct  = Number(freqVal[1]);
  const discount = Math.round(subtotal * discPct / 100);
  const total    = subtotal - discount;
  const freqName = freqVal[0];

  // Calculate next delivery date based on frequency
  const nextDate = new Date();
  if (freqName === 'weekly')   nextDate.setDate(nextDate.getDate() + 7);
  else if (freqName === 'biweekly') nextDate.setDate(nextDate.getDate() + 14);
  else                         nextDate.setDate(nextDate.getDate() + 30);

  // Create subscription object
  const newSub = {
    id:       'SUB-' + (++subCounter),
    petName:  petName,
    petType:  petType,
    food:     food[0],       // Product name without price
    toy:      toy[0],
    acc:      acc[0],
    freq:     freqName,
    total:    total,
    status:   'Active',
    nextDate: nextDate.toISOString().split('T')[0], // Format: YYYY-MM-DD
    address:  address
  };

  // Add to subscriptions array
  subscriptions.unshift(newSub);

  // Show success message
  alert(
    '🎉 Subscription Activated!\n\n' +
    'ID: #' + newSub.id + '\n' +
    'For: ' + petName  + '\n' +
    'Recurring: ₹' + total.toLocaleString('en-IN') + ' / ' + freqName + '\n' +
    'Next Delivery: ' + newSub.nextDate
  );

  showPage('mysubs'); // Go to My Boxes page
}


/* =====================================================
   PART 6: RENDER (DISPLAY) SUBSCRIPTION BOXES
   ===================================================== */

function renderSubscriptions() {
  const container = document.getElementById('subList');

  if (subscriptions.length === 0) {
    container.innerHTML = '<p style="color:#999;">No subscriptions yet. Click <strong>"Subscribe Box"</strong> to build one!</p>';
    return;
  }

  let html = '';

  subscriptions.forEach(function(sub) {

    // Choose status text color
    let statusColor = '#16a34a'; // green for Active
    if (sub.status === 'Paused')    statusColor = '#a16207'; // yellow
    if (sub.status === 'Cancelled') statusColor = '#dc2626'; // red

    // Build action buttons depending on current status
    let actionButtons = '';
    if (sub.status === 'Active') {
      actionButtons = `
        <button class="btn btn-gray" onclick="pauseSub('${sub.id}')">⏸ Pause</button>
        <button class="btn btn-red"  onclick="cancelSub('${sub.id}')">Cancel</button>
      `;
    } else if (sub.status === 'Paused') {
      actionButtons = `
        <button class="btn btn-green" onclick="resumeSub('${sub.id}')">▶ Resume</button>
        <button class="btn btn-red"   onclick="cancelSub('${sub.id}')">Cancel</button>
      `;
    } else {
      actionButtons = `<button class="btn btn-blue" onclick="resumeSub('${sub.id}')">Reactivate</button>`;
    }

    html += `
      <div class="card" style="margin-bottom:16px;">
        <div style="display:flex; justify-content:space-between; align-items:center; flex-wrap:wrap; gap:10px;">
          <div>
            <span class="badge blue">#${sub.id}</span>
            <h3 style="margin:6px 0;">${sub.petName}'s ${capitalize(sub.freq)} Box</h3>
            <span style="color:${statusColor}; font-weight:bold;">● ${sub.status}</span>
          </div>
          <div style="text-align:right;">
            <div style="font-size:1.5rem; font-weight:bold; color:#0057d9;">₹${sub.total.toLocaleString('en-IN')}</div>
            <div style="font-size:0.82rem; color:#666;">per ${sub.freq}</div>
          </div>
        </div>

        <div style="background:#f8fafc; border-radius:8px; padding:12px; margin:12px 0; font-size:0.88rem;">
          <p>🍖 Food: ${sub.food}</p>
          <p>🧸 Toy:  ${sub.toy}</p>
          <p>🦺 Acc:  ${sub.acc}</p>
        </div>

        <p style="font-size:0.88rem; color:#0057d9;"><strong>Next Delivery:</strong> ${sub.nextDate}</p>
        <p style="font-size:0.85rem; color:#666;">📍 ${sub.address}</p>

        <div style="margin-top:12px; display:flex; gap:8px; flex-wrap:wrap;">
          ${actionButtons}
        </div>
      </div>
    `;
  });

  container.innerHTML = html;
}

// Pause, Resume, Cancel — each finds the subscription and updates its status
function pauseSub(id) {
  const sub = subscriptions.find(function(s) { return s.id === id; });
  if (sub) { sub.status = 'Paused'; renderSubscriptions(); }
}

function resumeSub(id) {
  const sub = subscriptions.find(function(s) { return s.id === id; });
  if (sub) { sub.status = 'Active'; renderSubscriptions(); }
}

function cancelSub(id) {
  if (!confirm('Cancel this subscription?')) return;
  const sub = subscriptions.find(function(s) { return s.id === id; });
  if (sub) { sub.status = 'Cancelled'; renderSubscriptions(); }
}


/* =====================================================
   PART 7: ADMIN DASHBOARD
   Shows KPI stats and runs the automated billing engine.
   ===================================================== */

function refreshAdmin() {

  // Count only active subscriptions
  const activeSubs = subscriptions.filter(function(s) { return s.status === 'Active'; });

  // Add up their totals to get Monthly Recurring Revenue (MRR)
  const totalMRR = activeSubs.reduce(function(sum, s) { return sum + s.total; }, 0);

  // Update the KPI numbers on the page
  setText('adMRR',  '₹' + totalMRR.toLocaleString('en-IN'));
  setText('adSubs', activeSubs.length);
  setText('adApts', appointments.length);

  // --- Appointments Table ---
  const aptBody = document.getElementById('adAptBody');
  if (appointments.length === 0) {
    aptBody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#999;padding:20px;">No appointments yet.</td></tr>';
  } else {
    aptBody.innerHTML = appointments.map(function(a) {
      const badge = a.status === 'Confirmed' ? 'green' : 'pink';
      return `<tr>
        <td>#${a.id}</td>
        <td>${a.petName}</td>
        <td>${a.service}</td>
        <td>${a.provider}</td>
        <td>${a.date}</td>
        <td>₹${a.fee.toLocaleString('en-IN')}</td>
        <td><span class="badge ${badge}">${a.status}</span></td>
      </tr>`;
    }).join('');
  }

  // --- Subscriptions Table ---
  const subBody = document.getElementById('adSubBody');
  if (subscriptions.length === 0) {
    subBody.innerHTML = '<tr><td colspan="7" style="text-align:center;color:#999;padding:20px;">No subscriptions yet.</td></tr>';
  } else {
    subBody.innerHTML = subscriptions.map(function(s) {
      const badge = s.status === 'Active' ? 'green' : (s.status === 'Paused' ? 'yellow' : 'pink');
      return `<tr>
        <td>#${s.id}</td>
        <td>${s.petName}</td>
        <td style="font-size:0.82rem;">${s.food}</td>
        <td>${capitalize(s.freq)}</td>
        <td><strong>₹${s.total.toLocaleString('en-IN')}</strong></td>
        <td><span class="badge ${badge}">${s.status}</span></td>
        <td>${s.nextDate}</td>
      </tr>`;
    }).join('');
  }
}

// Automated Billing Engine — simulates time passing for all active subscriptions
function runEngine() {
  let count = 0;

  subscriptions.forEach(function(sub) {
    if (sub.status === 'Active') {

      // Move the next delivery date forward by one cycle
      const d = new Date(sub.nextDate);
      if (sub.freq === 'weekly')        d.setDate(d.getDate() + 7);
      else if (sub.freq === 'biweekly') d.setDate(d.getDate() + 14);
      else                              d.setDate(d.getDate() + 30);

      sub.nextDate = d.toISOString().split('T')[0];
      count++;
    }
  });

  alert('⚡ Engine Ran!\n\n' + count + ' subscriptions billed. Delivery dates advanced!');
  refreshAdmin(); // Refresh admin page to show updated dates
}


/* =====================================================
   PART 8: HELPER FUNCTIONS
   Small reusable utilities used throughout the code.
   ===================================================== */

// Set the innerHTML of an element safely
function setText(id, html) {
  const el = document.getElementById(id);
  if (el) el.innerHTML = html;
}

// Capitalize first letter: "weekly" → "Weekly"
function capitalize(str) {
  if (!str) return '';
  return str.charAt(0).toUpperCase() + str.slice(1);
}
