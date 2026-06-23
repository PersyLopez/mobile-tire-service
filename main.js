// Import Vercel Analytics
// import { inject } from '@vercel/analytics';
// inject();

// Import Vercel Speed Insights
// import { injectSpeedInsights } from '@vercel/speed-insights';
// injectSpeedInsights();

(function () {
  // Tabbed Interface Functionality
  function initTabs() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabPanels = document.querySelectorAll('.tab-panel');

    function switchTab(targetTab) {
      // Remove active class from all buttons and panels
      tabButtons.forEach(btn => {
        btn.classList.remove('active');
        btn.setAttribute('aria-selected', 'false');
      });
      tabPanels.forEach(panel => {
        panel.classList.remove('active');
        panel.style.display = 'none';
        panel.style.opacity = '0';
        panel.style.visibility = 'hidden';
      });

      // Add active class to selected button and panel
      const targetButton = document.querySelector(`[data-tab="${targetTab}"]`);
      const targetPanel = document.getElementById(`tab-${targetTab}`);

      if (targetButton && targetPanel) {
        targetButton.classList.add('active');
        targetButton.setAttribute('aria-selected', 'true');
        targetPanel.classList.add('active');
        // Force display block to ensure visibility
        targetPanel.style.display = 'block';
        targetPanel.style.opacity = '1';
        targetPanel.style.visibility = 'visible';
      }
    }

    // Scroll to tabbed section helper
    function scrollToTabbedSection() {
      const tabbedSection = document.getElementById('tabbed-content');
      if (tabbedSection) {
        requestAnimationFrame(() => {
          setTimeout(() => {
            const headerOffset = 80; // Account for fixed header
            const elementPosition = tabbedSection.getBoundingClientRect().top;
            const offsetPosition = elementPosition + window.pageYOffset - headerOffset;

            window.scrollTo({
              top: offsetPosition,
              behavior: 'smooth'
            });
          }, 100);
        });
      }
    }

    // Add click handlers to tab buttons
    tabButtons.forEach(button => {
      button.addEventListener('click', (e) => {
        e.preventDefault();
        const targetTab = button.getAttribute('data-tab');
        if (targetTab) {
          switchTab(targetTab);
          // Update URL hash
          window.history.pushState(null, '', `#${targetTab}`);
          // Scroll to section
          scrollToTabbedSection();
        }
      });

      // Keyboard navigation
      button.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          const targetTab = button.getAttribute('data-tab');
          if (targetTab) {
            switchTab(targetTab);
            window.history.pushState(null, '', `#${targetTab}`);
            scrollToTabbedSection();
          }
        }
      });
    });

    // Handle hash navigation (e.g., #services, #reviews)
    function handleHashNavigation() {
      const hash = window.location.hash.substring(1);
      const validTabs = ['services', 'reviews', 'faq', 'about', 'contact'];

      if (validTabs.includes(hash)) {
        switchTab(hash);
        // Scroll to tabbed section
        scrollToTabbedSection();
      } else if (hash === '' || hash === 'main') {
        // Scroll to top for home
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    }

    // Listen for hash changes
    window.addEventListener('hashchange', handleHashNavigation);

    // Handle initial hash on page load (with slight delay to ensure DOM is ready)
    setTimeout(() => {
      if (window.location.hash) {
        handleHashNavigation();
      }
    }, 50);
  }

  // Initialize tabs when DOM is ready
  function ensureTabsVisible() {
    const firstTab = document.querySelector('.tab-panel.active');
    if (firstTab) {
      firstTab.style.display = 'block';
      firstTab.style.opacity = '1';
      firstTab.style.visibility = 'visible';
      // Also ensure content inside is visible
      const servicesGrid = firstTab.querySelector('.services-grid');
      const reviewsGrid = firstTab.querySelector('.reviews-grid');
      if (servicesGrid) {
        servicesGrid.style.display = 'grid';
        servicesGrid.style.visibility = 'visible';
        servicesGrid.style.opacity = '1';
      }
      if (reviewsGrid) {
        reviewsGrid.style.display = 'grid';
        reviewsGrid.style.visibility = 'visible';
        reviewsGrid.style.opacity = '1';
      }
    }
    // Ensure tabbed section is visible
    const tabbedSection = document.getElementById('tabbed-content');
    if (tabbedSection) {
      tabbedSection.style.display = 'block';
      tabbedSection.style.visibility = 'visible';
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
      initTabs();
      ensureTabsVisible();
      // Double check after a short delay
      setTimeout(ensureTabsVisible, 100);
    });
  } else {
    initTabs();
    ensureTabsVisible();
    setTimeout(ensureTabsVisible, 100);
  }
  const SELECTORS = {
    serviceOptions: '.service-option',
    serviceSelection: '#serviceSelection',
    contactSection: '#contactInfoSection',
    progressSteps: '.progress-step',
    progressLines: '.progress-line',
    backButton: '#backToServices',
    continueButton: '#proceedToSchedule',
    contactForm: '#contactForm'
  };

  const STORAGE_KEYS = {
    selectedService: 'fg_selected_service',
    contact: 'fg_contact',
    location: 'fg_location'
  };

  /** State */
  let selectedService = null;
  let currentLocation = null;
  let locationPermission = null;
  // Optional map integration (only if a map library is present).
  // These MUST be declared to avoid ReferenceError in code paths.
  let map = null;
  let mapMarker = null;
  let mapLibraryAvailable = false;

  function qs(selector, root = document) {
    return root.querySelector(selector);
  }
  function qsa(selector, root = document) {
    return Array.from(root.querySelectorAll(selector));
  }

  function show(el) { el.hidden = false; }
  function hide(el) { el.hidden = true; }

  // Geolocation Functions
  function isSecureContextForGeo() {
    // Geolocation generally requires HTTPS or localhost.
    // `window.isSecureContext` is the most reliable check.
    return window.isSecureContext || location.hostname === 'localhost' || location.hostname === '127.0.0.1';
  }

  async function getGeolocationPermissionState() {
    try {
      if (!navigator.permissions || !navigator.permissions.query) return null;
      const status = await navigator.permissions.query({ name: 'geolocation' });
      return status.state; // 'granted' | 'prompt' | 'denied'
    } catch {
      return null;
    }
  }

  function normalizePosition(position) {
    return {
      lat: position.coords.latitude,
      lng: position.coords.longitude,
      accuracy: position.coords.accuracy,
      altitude: position.coords.altitude,
      heading: position.coords.heading,
      speed: position.coords.speed,
      timestamp: Date.now(),
    };
  }

  function getCurrentPosition(options) {
    return new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, options);
    });
  }

  function watchBestPosition({ enableHighAccuracy, timeoutMs, maximumAgeMs, desiredAccuracyM }) {
    return new Promise((resolve, reject) => {
      let best = null;
      let done = false;

      const timer = setTimeout(() => {
        if (done) return;
        done = true;
        try { navigator.geolocation.clearWatch(watchId); } catch {}
        if (best) resolve(best);
        else reject(Object.assign(new Error('Location request timed out'), { code: 3 })); // mimic TIMEOUT
      }, timeoutMs);

      const watchId = navigator.geolocation.watchPosition(
        (pos) => {
          const loc = normalizePosition(pos);
          if (!best || (typeof loc.accuracy === 'number' && loc.accuracy < best.accuracy)) best = loc;
          if (typeof loc.accuracy === 'number' && loc.accuracy <= desiredAccuracyM) {
            if (done) return;
            done = true;
            clearTimeout(timer);
            try { navigator.geolocation.clearWatch(watchId); } catch {}
            resolve(loc);
          }
        },
        (err) => {
          if (done) return;
          done = true;
          clearTimeout(timer);
          try { navigator.geolocation.clearWatch(watchId); } catch {}
          reject(err);
        },
        {
          enableHighAccuracy,
          timeout: timeoutMs,
          maximumAge: maximumAgeMs,
        }
      );
    });
  }

  async function getCurrentLocation({
    desiredAccuracyM = 50,
    overallTimeoutMs = 20000,
  } = {}) {
    if (!navigator.geolocation) throw new Error('Geolocation not supported by this browser');
    if (!isSecureContextForGeo()) {
      throw new Error('Location requires HTTPS (or localhost). Please enter your address manually.');
    }

    const perm = await getGeolocationPermissionState();
    locationPermission = perm || locationPermission;

    // Fast attempt: allow cached / network-based location quickly.
    // If it’s accurate enough, we’re done. Otherwise, refine.
    const fastTimeoutMs = Math.min(4000, Math.max(1500, Math.floor(overallTimeoutMs * 0.25)));
    const refineTimeoutMs = Math.max(6000, overallTimeoutMs - fastTimeoutMs);

    let loc = null;
    try {
      const pos = await getCurrentPosition({
        enableHighAccuracy: false,
        timeout: fastTimeoutMs,
        maximumAge: 5 * 60 * 1000,
      });
      loc = normalizePosition(pos);
      if (typeof loc.accuracy === 'number' && loc.accuracy <= desiredAccuracyM) {
        currentLocation = loc;
        sessionStorage.setItem(STORAGE_KEYS.location, JSON.stringify(loc));
        console.log(`📍 Location (fast): ${loc.lat.toFixed(6)}, ${loc.lng.toFixed(6)} (accuracy: ${Math.round(loc.accuracy)}m)`);
        return loc;
      }
    } catch (e) {
      // Ignore fast failure and try refine path.
      console.log('Fast location attempt failed; trying high accuracy...', e && e.message ? e.message : e);
    }

    // Refine attempt: watch until we get a better fix or timeout.
    const refined = await watchBestPosition({
      enableHighAccuracy: true,
      timeoutMs: refineTimeoutMs,
      maximumAgeMs: 0,
      desiredAccuracyM,
    });

    if (typeof refined.accuracy === 'number' && refined.accuracy > 100) {
      console.warn(`Location accuracy is ${refined.accuracy}m - may not be precise enough`);
    }

    currentLocation = refined;
    sessionStorage.setItem(STORAGE_KEYS.location, JSON.stringify(refined));
    console.log(`📍 Location (refined): ${refined.lat.toFixed(6)}, ${refined.lng.toFixed(6)} (accuracy: ${Math.round(refined.accuracy)}m)`);
    return refined;
  }

  async function fetchJSONWithTimeout(url, { timeoutMs = 8000, headers = {} } = {}) {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { headers, signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(t);
    }
  }

  async function reverseGeocode(lat, lng) {
    try {
      // Prefer server-side proxy (more reliable than calling providers directly from browser).
      // Falls back to client-side calls if the API isn’t available.
      try {
        const api = await fetchJSONWithTimeout(`/api/reverse-geocode?lat=${encodeURIComponent(lat)}&lng=${encodeURIComponent(lng)}`, { timeoutMs: 9000 });
        if (api && api.fullAddress) return api;
      } catch {
        // ignore and fall back
      }

      // Try multiple geocoding services for maximum accuracy (client-side fallback)
      const geocodingServices = [
        {
          name: 'OpenStreetMap',
          url: `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&addressdetails=1&zoom=18`,
          headers: { 'Accept': 'application/json' }
        },
        {
          name: 'BigDataCloud',
          url: `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`,
          headers: { 'Accept': 'application/json' }
        },
      ];

      for (const service of geocodingServices) {
        try {
          console.log(`Trying ${service.name} geocoding...`);
          const data = await fetchJSONWithTimeout(service.url, { timeoutMs: 8000, headers: service.headers });

          if (service.name === 'OpenStreetMap' && data && data.display_name) {
            const address = data.address || {};
            const streetNumber = address.house_number || '';
            const streetName = address.road || address.street || '';
            const city = address.city || address.town || address.village || address.hamlet || '';
            const state = address.state || address.region || '';
            const postalCode = address.postcode || '';

            // Check if we have good street-level data
            if (streetNumber && streetName) {
              let fullAddress = `${streetNumber} ${streetName}`;
              if (city && city !== fullAddress) {
                fullAddress += `, ${city}`;
              }
              if (state) {
                fullAddress += `, ${state}`;
              }
              if (postalCode) {
                fullAddress += ` ${postalCode}`;
              }

              console.log(`✅ ${service.name} found precise address: ${fullAddress}`);
              return {
                address: streetName,
                city: city || 'Unknown',
                state: state || 'Unknown',
                country: address.country || 'Unknown',
                postalCode: postalCode || '',
                fullAddress: fullAddress,
                confidence: 'high',
                coordinates: { lat: parseFloat(lat.toFixed(8)), lng: parseFloat(lng.toFixed(8)) }
              };
            }
          }

          if (service.name === 'BigDataCloud' && data && data.city) {
            const streetNumber = data.streetNumber || '';
            const streetName = data.streetName || data.localityInfo?.administrative?.[0]?.name || '';
            const city = data.city || data.localityInfo?.administrative?.[1]?.name || '';
            const state = data.principalSubdivision || data.localityInfo?.administrative?.[2]?.name || '';
            const postalCode = data.postcode || '';

            // Clean up street name
            const cleanStreetName = streetName.replace(/^United States of America \(the\),?\s*/i, '').trim();

            if (cleanStreetName && city) {
              let fullAddress = '';
              if (streetNumber && cleanStreetName) {
                fullAddress = `${streetNumber} ${cleanStreetName}`;
              } else if (cleanStreetName) {
                fullAddress = cleanStreetName;
              } else {
                fullAddress = city;
              }

              if (city && city !== fullAddress) {
                fullAddress += `, ${city}`;
              }
              if (state) {
                fullAddress += `, ${state}`;
              }
              if (postalCode) {
                fullAddress += ` ${postalCode}`;
              }

              console.log(`✅ ${service.name} found address: ${fullAddress}`);
              return {
                address: cleanStreetName || city || 'Unknown',
                city: city || 'Unknown',
                state: state || 'Unknown',
                country: data.countryName || 'Unknown',
                postalCode: postalCode || '',
                fullAddress: fullAddress,
                confidence: 'medium'
              };
            }
          }
        } catch (error) {
          console.log(`❌ ${service.name} failed: ${error.message}`);
        }
      }

      // Fallback to BigDataCloud
      try {
        const data = await fetchJSONWithTimeout(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`, { timeoutMs: 8000 });

        if (data && data.city) {
          // Build precise address from BigDataCloud
          const streetNumber = data.streetNumber || '';
          const streetName = data.streetName || data.localityInfo?.administrative?.[0]?.name || '';
          const city = data.city || data.localityInfo?.administrative?.[1]?.name || '';
          const state = data.principalSubdivision || data.localityInfo?.administrative?.[2]?.name || '';
          const postalCode = data.postcode || '';

          // Clean up street name (remove country prefix if present)
          const cleanStreetName = streetName.replace(/^United States of America \(the\),?\s*/i, '').trim();

          let fullAddress = '';
          if (streetNumber && cleanStreetName) {
            fullAddress = `${streetNumber} ${cleanStreetName}`;
          } else if (cleanStreetName) {
            fullAddress = cleanStreetName;
          } else {
            fullAddress = city;
          }

          if (city && city !== fullAddress) {
            fullAddress += `, ${city}`;
          }
          if (state) {
            fullAddress += `, ${state}`;
          }
          if (postalCode) {
            fullAddress += ` ${postalCode}`;
          }

          return {
            address: cleanStreetName || city || 'Unknown',
            city: city || 'Unknown',
            state: state || 'Unknown',
            country: data.countryName || 'Unknown',
            postalCode: postalCode || '',
            fullAddress: fullAddress || 'Location not available'
          };
        }
      } catch (error) {
        console.log('BigDataCloud failed, using coordinates...');
      }

      // Final fallback: Use coordinates
      return {
        address: 'GPS Location',
        city: 'Unknown',
        state: 'Unknown',
        country: 'Unknown',
        postalCode: '',
        fullAddress: `${lat.toFixed(6)}, ${lng.toFixed(6)}`
      };

    } catch (error) {
      console.error('All reverse geocoding failed:', error);
      return {
        address: 'Unknown Location',
        city: 'Unknown',
        state: 'Unknown',
        country: 'Unknown',
        postalCode: '',
        fullAddress: 'Location not available'
      };
    }
  }

  async function geocodeAddress(address) {
    try {
      // Prefer server-side proxy (avoids CORS/rate-limit issues and centralizes provider logic)
      try {
        const api = await fetchJSONWithTimeout(`/api/forward-geocode?query=${encodeURIComponent(address)}`, { timeoutMs: 9000 });
        if (api && api.lat && api.lng) return api;
      } catch {
        // ignore and fall back
      }

      // Try BigDataCloud directly as a fallback
      const data = await fetchJSONWithTimeout(`https://api.bigdatacloud.net/data/forward-geocode-client?query=${encodeURIComponent(address)}&localityLanguage=en&limit=5`, { timeoutMs: 8000 });

      if (data.results && data.results.length > 0) {
        // Return the best result with highest confidence
        const bestResult = data.results.reduce((best, current) =>
          (current.confidence || 0) > (best.confidence || 0) ? current : best
        );

        // Build precise address
        const streetNumber = bestResult.streetNumber || '';
        const streetName = bestResult.streetName || '';
        const city = bestResult.city || '';
        const state = bestResult.principalSubdivision || '';
        const postalCode = bestResult.postcode || '';

        let formattedAddress = '';
        if (streetNumber && streetName) {
          formattedAddress = `${streetNumber} ${streetName}`;
        } else if (streetName) {
          formattedAddress = streetName;
        } else {
          formattedAddress = bestResult.formattedAddress || address;
        }

        if (city && city !== formattedAddress) {
          formattedAddress += `, ${city}`;
        }
        if (state) {
          formattedAddress += `, ${state}`;
        }
        if (postalCode) {
          formattedAddress += ` ${postalCode}`;
        }

        return {
          lat: bestResult.latitude,
          lng: bestResult.longitude,
          address: formattedAddress,
          confidence: bestResult.confidence || 0,
          streetNumber: streetNumber,
          streetName: streetName,
          city: city,
          state: state,
          postalCode: postalCode
        };
      }
      return null;
    } catch (error) {
      console.error('Geocoding failed:', error);
      return null;
    }
  }

  function setupAddressAutocomplete() {
    const locationField = qs('#serviceLocation');
    if (!locationField) return;

    let autocompleteTimeout;
    let autocompleteResults = [];
    let selectedIndex = -1;

    // Create autocomplete dropdown
    const autocompleteDropdown = document.createElement('div');
    autocompleteDropdown.className = 'autocomplete-dropdown';
    autocompleteDropdown.style.display = 'none';
    locationField.parentNode.appendChild(autocompleteDropdown);

    function showAutocomplete() {
      if (autocompleteResults.length > 0) {
        autocompleteDropdown.style.display = 'block';
        autocompleteDropdown.innerHTML = autocompleteResults.map((result, index) =>
          `<div class="autocomplete-item ${index === selectedIndex ? 'selected' : ''}" data-index="${index}">
            <div class="autocomplete-address">${result.address}</div>
            <div class="autocomplete-confidence">${Math.round(result.confidence * 100)}% match</div>
          </div>`
        ).join('');
      } else {
        autocompleteDropdown.style.display = 'none';
      }
    }

    function hideAutocomplete() {
      autocompleteDropdown.style.display = 'none';
      selectedIndex = -1;
    }

    function selectResult(index) {
      if (index >= 0 && index < autocompleteResults.length) {
        const result = autocompleteResults[index];
        locationField.value = result.address;

        // Update map
        if (mapLibraryAvailable && map) {
          map.setView([result.lat, result.lng], 15);
          if (mapMarker) {
            map.removeLayer(mapMarker);
          }
          mapMarker = window.L.marker([result.lat, result.lng]).addTo(map);
        }

        // Update location data
        currentLocation = { lat: result.lat, lng: result.lng, timestamp: Date.now() };
        sessionStorage.setItem(STORAGE_KEYS.location, JSON.stringify(currentLocation));

        hideAutocomplete();
      }
    }

    // Handle input
    locationField.addEventListener('input', () => {
      const query = locationField.value.trim();

      if (query.length < 3) {
        hideAutocomplete();
        return;
      }

      clearTimeout(autocompleteTimeout);
      autocompleteTimeout = setTimeout(async () => {
        const result = await geocodeAddress(query);
        if (result) {
          autocompleteResults = [result];
          selectedIndex = 0;
          showAutocomplete();
        } else {
          hideAutocomplete();
        }
      }, 300);
    });

    // Handle keyboard navigation
    locationField.addEventListener('keydown', (e) => {
      if (autocompleteDropdown.style.display === 'none') return;

      switch (e.key) {
        case 'ArrowDown':
          e.preventDefault();
          selectedIndex = Math.min(selectedIndex + 1, autocompleteResults.length - 1);
          showAutocomplete();
          break;
        case 'ArrowUp':
          e.preventDefault();
          selectedIndex = Math.max(selectedIndex - 1, -1);
          showAutocomplete();
          break;
        case 'Enter':
          e.preventDefault();
          if (selectedIndex >= 0) {
            selectResult(selectedIndex);
          }
          break;
        case 'Escape':
          hideAutocomplete();
          break;
      }
    });

    // Handle clicks on autocomplete items
    autocompleteDropdown.addEventListener('click', (e) => {
      const item = e.target.closest('.autocomplete-item');
      if (item) {
        const index = parseInt(item.dataset.index);
        selectResult(index);
      }
    });

    // Hide autocomplete when clicking outside
    document.addEventListener('click', (e) => {
      if (!locationField.contains(e.target) && !autocompleteDropdown.contains(e.target)) {
        hideAutocomplete();
      }
    });
  }

  function showLocationPermissionRequest() {
    const locationField = qs('#serviceLocation');
    if (!locationField) return;

    // Create location permission UI
    const permissionDiv = document.createElement('div');
    permissionDiv.className = 'location-permission';
    permissionDiv.innerHTML = `
      <div class="location-permission-content">
        <div class="location-icon">📍</div>
        <div class="location-text">
          <h4>Allow Location Access</h4>
          <p>We can automatically detect your current location to make service requests faster and more accurate.</p>
          <div class="location-buttons">
            <button type="button" class="btn btn-primary" id="allowLocation">Use My Location</button>
            <button type="button" class="btn btn-secondary" id="manualLocation">Enter Manually</button>
          </div>
        </div>
      </div>
    `;

    locationField.parentNode.insertBefore(permissionDiv, locationField);
    hide(locationField);

    // Add event listeners
    qs('#allowLocation').addEventListener('click', async () => {
      try {
        const location = await getCurrentLocation();
        const address = await reverseGeocode(location.lat, location.lng);
        locationField.value = address.fullAddress;
        permissionDiv.remove();
        show(locationField);
        // Location detected successfully - no need to show success message here
      } catch (error) {
        console.error('Location access failed:', error);
        showErrorMessage('Could not access your location. Please enter your address manually.');
        permissionDiv.remove();
        show(locationField);
      }
    });

    qs('#manualLocation').addEventListener('click', () => {
      permissionDiv.remove();
      show(locationField);
    });
  }

  function setupLocationControls() {
    const useCurrentBtn = qs('#useCurrentLocation');

    if (useCurrentBtn) {
      useCurrentBtn.addEventListener('click', async () => {
        const originalText = useCurrentBtn.textContent;
        const locationField = qs('#serviceLocation');
        const helpEl = qs('.location-help');

        try {
          // Show loading state
          useCurrentBtn.textContent = '📍 Detecting Location...';
          useCurrentBtn.disabled = true;
          if (helpEl) helpEl.textContent = 'Requesting location permission and getting your best GPS fix...';

          const location = await getCurrentLocation({ desiredAccuracyM: 50, overallTimeoutMs: 20000 });

          // Validate location accuracy
          if (location.accuracy > 50) {
            console.warn(`Location accuracy is ${location.accuracy}m - may not be precise enough for street-level geocoding`);
          }

          // Show geocoding state
          useCurrentBtn.textContent = '📍 Getting Address...';
          if (helpEl) helpEl.textContent = 'Converting coordinates into an address...';

          const address = await reverseGeocode(location.lat, location.lng);

          if (locationField && address.fullAddress !== 'Location not available') {
            locationField.value = address.fullAddress;
            if (helpEl) {
              const accuracyInfo = location.accuracy <= 10 ? 'very precise' :
                location.accuracy <= 50 ? 'precise' :
                location.accuracy <= 100 ? 'good' : 'approximate';
              helpEl.textContent = `Location detected (${accuracyInfo}, ~${Math.round(location.accuracy)}m). You can edit the address if needed.`;
            }
          } else {
            showErrorMessage('Could not determine your address. Please enter it manually.');
            if (helpEl) helpEl.textContent = 'Could not determine an address from your location. Please type it in.';
          }
        } catch (error) {
          console.error('Location detection failed:', error);
          showErrorMessage('Could not access your location. Please enter your address manually.');
          if (helpEl) helpEl.textContent = 'Location access failed. Please type your address manually.';
        } finally {
          // Reset button state
          useCurrentBtn.textContent = originalText;
          useCurrentBtn.disabled = false;
        }
      });
    }
  }

  function initializeLocationFeatures() {
    // Check if we're on the contact form page
    const locationField = qs('#serviceLocation');
    if (!locationField) return;

    // Setup location controls
    setupLocationControls();

    // Setup address autocomplete only if not already set up
    const existingAutocomplete = qs('.autocomplete-dropdown');
    if (!existingAutocomplete) {
      setupAddressAutocomplete();
    }

    // Detect optional map library presence safely
    mapLibraryAvailable = typeof window !== 'undefined' && !!window.L;

    // Check if location permission was previously denied
    const savedLocation = sessionStorage.getItem(STORAGE_KEYS.location);
    if (savedLocation) {
      try {
        currentLocation = JSON.parse(savedLocation);
        // Auto-fill if we have a recent location
        if (currentLocation && Date.now() - currentLocation.timestamp < 300000) { // 5 minutes
          reverseGeocode(currentLocation.lat, currentLocation.lng).then(address => {
            if (address.fullAddress !== 'Location not available') {
              locationField.value = address.fullAddress;
            }
          });

          // Center map on saved location
          if (mapLibraryAvailable && map) {
            map.setView([currentLocation.lat, currentLocation.lng], 15);
            if (mapMarker) {
              map.removeLayer(mapMarker);
            }
            mapMarker = window.L.marker([currentLocation.lat, currentLocation.lng]).addTo(map);
          }
        }
      } catch (error) {
        console.error('Error parsing saved location:', error);
      }
    }

    // Show location permission request if no location data
    if (!currentLocation && !locationField.value) {
      // If permission is already denied, don’t show a “Use My Location” prompt that can’t succeed.
      getGeolocationPermissionState().then((state) => {
        locationPermission = state || locationPermission;
        if (state === 'denied') return;
        showLocationPermissionRequest();
      });
    }
  }

  function updateProgress(step) {
    const steps = qsa(SELECTORS.progressSteps);
    const lines = qsa(SELECTORS.progressLines);

    steps.forEach((el, idx) => {
      el.classList.remove('active', 'completed');
      el.removeAttribute('aria-current');
      const number = idx + 1;
      if (number < step) {
        el.classList.add('completed');
      } else if (number === step) {
        el.classList.add('active');
        el.setAttribute('aria-current', 'step');
      }
    });

    lines.forEach((line, idx) => {
      if (idx < step - 1) {
        line.classList.add('completed');
      } else {
        line.classList.remove('completed');
      }
    });
  }

  // Helper for smooth transitions
  function transitionToSection(hideEl, showEl, callback) {
    if (!hideEl || !showEl) return;

    // Start transition out
    hideEl.classList.add('fade-transition', 'fade-out');

    // Wait for animation to finish
    setTimeout(() => {
      hideEl.hidden = true;
      hideEl.classList.remove('fade-transition', 'fade-out');

      // Prepare enter state
      showEl.hidden = false;
      showEl.classList.add('fade-transition', 'fade-in');

      // Trigger reflow
      void showEl.offsetWidth;

      // Animate in
      showEl.classList.add('active');

      // Cleanup after animation
      setTimeout(() => {
        showEl.classList.remove('fade-transition', 'fade-in', 'active');
        if (callback) callback();
      }, 300);
    }, 300);
  }

  function selectService(el) {
    // Visual selection
    qsa(SELECTORS.serviceOptions).forEach(opt => {
      opt.classList.remove('selected');
      opt.setAttribute('aria-pressed', 'false');
    });
    el.classList.add('selected');
    el.setAttribute('aria-pressed', 'true');

    // Store selection
    selectedService = el.getAttribute('data-service');
    sessionStorage.setItem(STORAGE_KEYS.selectedService, selectedService);

    // Update UI text
    const title = el.querySelector('h4').innerText; // Using innerText to get text without hidden elements if any
    const desc = el.querySelector('p').innerText;

    // Clean up emojis for display if needed
    const cleanTitle = title.replace(/^[^\w\s]+/, '').trim(); // Remove leading emoji

    const nameEl = qs(SELECTORS.selectedServiceName);
    const descEl = qs(SELECTORS.selectedServiceDescription);

    if (nameEl) nameEl.textContent = cleanTitle;
    if (descEl) descEl.textContent = desc;

    // Add haptic feedback for mobile
    if (navigator.vibrate) {
      navigator.vibrate(50);
    }

    // Smooth transition to contact section
    const serviceSection = qs(SELECTORS.serviceSelection);
    const contactSection = qs(SELECTORS.contactSection);

    transitionToSection(serviceSection, contactSection, () => {
      // Initialize location features when transitioning to contact form
      initializeLocationFeatures();

      // Focus on first input for better accessibility
      const firstInput = qs('#customerName');
      if (firstInput) {
        firstInput.focus();
      }
    }, 300);
  }

  function backToServices() {
    const serviceSection = qs(SELECTORS.serviceSelection);
    const contactSection = qs(SELECTORS.contactSection);

    // Check if we are already transitioning
    if (serviceSection.classList.contains('fade-transition') || contactSection.classList.contains('fade-transition')) return;

    transitionToSection(contactSection, serviceSection, () => {
      updateProgress(1);

      // Remove autocomplete dropdown if it exists
      const autocompleteDropdown = qs('.autocomplete-dropdown');
      if (autocompleteDropdown) {
        autocompleteDropdown.remove();
      }
    });
  }

  // Sanitize input to prevent XSS
  function sanitizeInput(input) {
    if (typeof input !== 'string') return '';
    // Remove potentially dangerous characters and HTML tags
    return input
      .trim()
      .replace(/[<>]/g, '') // Remove < and >
      .replace(/javascript:/gi, '') // Remove javascript: protocol
      .replace(/on\w+=/gi, '') // Remove event handlers
      .substring(0, 1000); // Limit length
  }

  function readFormData() {
    const form = qs(SELECTORS.contactForm);
    const data = new FormData(form);
    return {
      name: sanitizeInput((data.get('name') || '').toString()),
      phone: sanitizeInput((data.get('phone') || '').toString().replace(/\D/g, '')), // Numbers only
      email: sanitizeInput((data.get('email') || '').toString().toLowerCase()),
      serviceLocation: sanitizeInput((data.get('serviceLocation') || '').toString()),
      preferredDate: sanitizeInput((data.get('preferredDate') || '').toString()),
      preferredTime: sanitizeInput((data.get('preferredTime') || '').toString()),
      vehicleYear: sanitizeInput((data.get('vehicleYear') || '').toString()),
      vehicleMake: sanitizeInput((data.get('vehicleMake') || '').toString()),
      vehicleModel: sanitizeInput((data.get('vehicleModel') || '').toString()),
      problemDescription: sanitizeInput((data.get('problemDescription') || '').toString()),
    };
  }

  function setError(id, message) {
    const el = document.getElementById(id);
    if (el) el.textContent = message || '';
  }

  function validateForm() {
    const { name, phone, email, serviceLocation, preferredDate, preferredTime, problemDescription } = readFormData();
    let valid = true;

    // Clear all errors
    setError('error-name', '');
    setError('error-phone', '');
    setError('error-email', '');
    setError('error-location', '');
    setError('error-date', '');
    setError('error-time', '');
    setError('error-description', '');

    if (!name || name.trim().length < 2) {
      setError('error-name', 'Please enter your full name (at least 2 characters).');
      valid = false;
    }

    if (!phone || phone.trim().length < 10) {
      setError('error-phone', 'Please enter a valid phone number (at least 10 digits).');
      valid = false;
    }

    if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      setError('error-email', 'Please enter a valid email address.');
      valid = false;
    }

    if (!serviceLocation || serviceLocation.trim().length < 5) {
      setError('error-location', 'Please enter the service location address.');
      valid = false;
    }

    if (!preferredDate) {
      setError('error-date', 'Please select a preferred date.');
      valid = false;
    }

    if (!preferredTime) {
      setError('error-time', 'Please select a preferred time.');
      valid = false;
    }

    if (!problemDescription || problemDescription.trim().length < 10) {
      setError('error-description', 'Please describe the problem or service needed (at least 10 characters).');
      valid = false;
    }

    return valid;
  }

  function validateLocation(address) {
    // Basic address validation - should contain street number, street name, and city/state
    const addressPattern = /^\d+\s+[a-zA-Z\s]+,\s*[a-zA-Z\s]+,\s*[A-Z]{2}/;
    return addressPattern.test(address) || (address.includes(',') && address.length > 10);
  }

  function validateServiceArea(lat, lng) {
    // Define service area bounds (New Jersey and Pennsylvania)
    const serviceBounds = {
      north: 42.0,
      south: 38.0,
      east: -73.0,
      west: -80.0
    };

    return lat >= serviceBounds.south &&
      lat <= serviceBounds.north &&
      lng >= serviceBounds.west &&
      lng <= serviceBounds.east;
  }

  function handleLocationError(error) {
    console.error('Location error:', error);

    let errorMessage = 'Location access failed. ';

    switch (error.code) {
      case error.PERMISSION_DENIED:
        locationPermission = 'denied';
        errorMessage += 'Location access was denied. Please enter your address manually.';
        break;
      case error.POSITION_UNAVAILABLE:
        errorMessage += 'Location information is unavailable. Please enter your address manually.';
        break;
      case error.TIMEOUT:
        errorMessage += 'Location request timed out. Please enter your address manually.';
        break;
      default:
        errorMessage += 'An unknown error occurred. Please enter your address manually.';
        break;
    }

    showErrorMessage(errorMessage);
  }

  async function proceedToSchedule() {
    if (!selectedService) {
      // pull from storage if available
      selectedService = sessionStorage.getItem(STORAGE_KEYS.selectedService) || '';
    }

    if (!selectedService) {
      // no service chosen
      backToServices();
      return;
    }

    if (!validateForm()) return;

    const contact = readFormData();
    sessionStorage.setItem(STORAGE_KEYS.contact, JSON.stringify(contact));

    // Show loading state
    const continueBtn = qs(SELECTORS.continueButton);
    if (continueBtn) {
      continueBtn.textContent = 'Submitting...';
      continueBtn.disabled = true;
      continueBtn.classList.add('loading');
    }

    try {
      // Validate service area if location is available
      if (currentLocation && !validateServiceArea(currentLocation.lat, currentLocation.lng)) {
        showErrorMessage('Sorry, we currently only provide service in New Jersey and Pennsylvania. Please contact us for service in other areas.');
        return;
      }

      // Submit service request to backend
      const serviceRequest = {
        service: selectedService,
        ...contact,
        location: currentLocation,
        timestamp: new Date().toISOString()
      };

      const response = await fetch('/api/service-request', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(serviceRequest)
      });

      const text = await response.text();
      let result = null;
      try {
        result = text ? JSON.parse(text) : null;
      } catch {
        throw new Error(
          'The server returned an unexpected response. Please try again or call (609) 349-0879.'
        );
      }

      if (!response.ok) {
        throw new Error(
          (result && result.message) ||
            `Request failed (${response.status}). Please try again or call (609) 349-0879.`
        );
      }

      if (result.success === true || result.requestId) {
        showSuccessMessage(
          result.message || 'Service request submitted successfully',
          result.requestId
        );
        updateProgress(3);

        sessionStorage.removeItem(STORAGE_KEYS.selectedService);
        sessionStorage.removeItem(STORAGE_KEYS.contact);
      } else {
        throw new Error(result.message || 'Failed to submit service request');
      }

    } catch (error) {
      console.error('Error submitting service request:', error);
      showErrorMessage(
        error && error.message
          ? error.message
          : 'Failed to submit service request. Please try again or call us directly at (609) 349-0879'
      );
    } finally {
      if (continueBtn) {
        continueBtn.textContent = 'Continue to Schedule →';
        continueBtn.disabled = false;
        continueBtn.classList.remove('loading');
      }
    }
  }

  function showSuccessMessage(message, requestId) {
    // Create success message element
    const successDiv = document.createElement('div');
    successDiv.className = 'success-message';
    successDiv.innerHTML = `
      <div style="background: #d4edda; color: #155724; padding: 1rem; border-radius: 0.5rem; margin: 1rem 0; border: 1px solid #c3e6cb;">
        <h4>✅ Service Request Submitted Successfully!</h4>
        <p>${message}</p>
        <p><strong>Request ID:</strong> ${requestId}</p>
        <p>We'll contact you shortly to confirm your service appointment.</p>
        <p><strong>Emergency Line:</strong> <a href="tel:6093490879">(609) 349-0879</a></p>
      </div>
    `;

    // Insert after the contact form
    const contactSection = qs(SELECTORS.contactSection);
    if (contactSection) {
      contactSection.appendChild(successDiv);
    }
  }

  function showErrorMessage(message) {
    // Reuse a single error banner to avoid stacking duplicates.
    let errorDiv = qs('.error-message');
    if (!errorDiv) {
      errorDiv = document.createElement('div');
      errorDiv.className = 'error-message';
    }
    errorDiv.innerHTML = `
      <div style="background: #f8d7da; color: #721c24; padding: 1rem; border-radius: 0.5rem; margin: 1rem 0; border: 1px solid #f5c6cb;">
        <h4>❌ Error</h4>
        <p>${message}</p>
      </div>
    `;

    // Insert after the contact form
    const contactSection = qs(SELECTORS.contactSection);
    if (contactSection) {
      contactSection.appendChild(errorDiv);
    }
  }

  function restoreFromStorage() {
    try {
      const saved = sessionStorage.getItem(STORAGE_KEYS.contact);
      if (!saved) return;
      const contact = JSON.parse(saved);
      const form = qs(SELECTORS.contactForm);
      if (!form) return;
      ['name', 'phone', 'email', 'vehicleYear', 'vehicleMake', 'vehicleModel', 'problemDescription']
        .forEach((key) => {
          const input = form.elements.namedItem(key);
          if (input && typeof input === 'object') {
            input.value = contact[key] || '';
          }
        });
    } catch { }
  }

  // Hamburger menu functionality
  function toggleHamburger() {
    const hamburger = qs('.hamburger');
    const navMenu = qs('#navMenu');

    if (hamburger && navMenu) {
      const isExpanded = hamburger.getAttribute('aria-expanded') === 'true';
      hamburger.setAttribute('aria-expanded', !isExpanded);
      navMenu.classList.toggle('active');

      // Prevent body scroll when menu is open
      document.body.style.overflow = !isExpanded ? 'hidden' : '';
    }
  }

  function closeHamburger() {
    const hamburger = qs('.hamburger');
    const navMenu = qs('#navMenu');

    if (hamburger && navMenu) {
      hamburger.setAttribute('aria-expanded', 'false');
      navMenu.classList.remove('active');
      document.body.style.overflow = '';
    }
  }

  // Set minimum date to today
  function setMinDate() {
    const dateInput = qs('#preferredDate');
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.setAttribute('min', today);
    }
  }

  function initApp() {
    // Set minimum date for date picker
    setMinDate();

    // Hamburger menu
    const hamburger = qs('.hamburger');

    if (hamburger) {
      hamburger.addEventListener('click', toggleHamburger);
    }

    // Handle navigation link clicks
    qsa('#navMenu a.nav-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.preventDefault();
        const section = link.getAttribute('data-section');

        // Close hamburger menu
        closeHamburger();

        // Handle navigation
        if (section === 'main') {
          window.scrollTo({ top: 0, behavior: 'smooth' });
          // Clear hash
          if (window.location.hash) {
            window.history.pushState(null, '', window.location.pathname);
          }
        } else {
          // Set hash to trigger tab switching (this will trigger hashchange event)
          window.location.hash = section;
        }
      });
    });

    // Close menu when clicking outside
    document.addEventListener('click', (e) => {
      const navMenu = qs('#navMenu');
      const hamburger = qs('.hamburger');
      if (navMenu && hamburger && !navMenu.contains(e.target) && !hamburger.contains(e.target)) {
        closeHamburger();
      }
    });

    // Close menu on escape key
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeHamburger();
      }
    });

    // Attach handlers for service options
    qsa(SELECTORS.serviceOptions).forEach((el) => {
      el.addEventListener('click', () => selectService(el));
      el.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter' || ev.key === ' ') {
          ev.preventDefault();
          selectService(el);
        }
      });
    });

    // Back and continue buttons
    const backBtn = qs(SELECTORS.backButton);
    const contBtn = qs(SELECTORS.continueButton);
    if (backBtn) backBtn.addEventListener('click', backToServices);
    if (contBtn) {
      contBtn.addEventListener('click', proceedToSchedule);
    }

    // Initial progress
    updateProgress(1);

    // Restore from session if present
    restoreFromStorage();

    // Initialize smart form features
    autoSaveForm();
    formatPhoneNumber();

    // Initialize address autocomplete (requires Google Places API key)
    // Uncomment when you have Google Places API key:
    // if (typeof google !== 'undefined' && google.maps) {
    //   initAddressAutocomplete();
    // }

    // Initialize exit intent popup (shows after 3 seconds of engagement)
    setTimeout(initExitIntent, 3000);

    // Highlight emergency option subtly (CSS handles reduced motion)
    // No JS needed beyond initial layout

    // Initialize TikTok Carousel
    initTikTokCarousel();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initApp);
  } else {
    initApp();
  }

  // TikTok Carousel Functionality
  function initTikTokCarousel() {
    const carousel = qs('#tiktokCarousel');
    if (!carousel) return;

    const track = qs('#carouselTrack');
    const slides = qsa('.carousel-slide');
    const prevBtn = qs('#carouselPrev');
    const nextBtn = qs('#carouselNext');
    const indicators = qsa('.carousel-indicator');

    if (!track || !slides.length) return;

    // Init Facades
    qsa('.tiktok-facade').forEach(facade => {
      facade.addEventListener('click', function () {
        const videoId = this.dataset.videoId;
        const wrapper = this.parentElement;

        // Create iframe
        const iframe = document.createElement('iframe');
        iframe.src = `https://www.tiktok.com/embed/v2/${videoId}?autoplay=1`;
        iframe.width = "325";
        iframe.height = "578";
        iframe.frameBorder = "0";
        iframe.className = "tiktok-iframe";
        iframe.allow = "encrypted-media; autoplay; fullscreen";
        iframe.title = "Fix&Go Mobile Tire Service TikTok Video";

        // Replace facade
        wrapper.innerHTML = '';
        wrapper.appendChild(iframe);
      });
    });

    let currentSlide = 0;
    const totalSlides = slides.length;

    function updateCarousel() {
      // Update slides
      slides.forEach((slide, index) => {
        const isActive = index === currentSlide;
        slide.classList.toggle('active', isActive);
      });

      // Update indicators
      indicators.forEach((indicator, index) => {
        const isActive = index === currentSlide;
        indicator.classList.toggle('active', isActive);
        indicator.setAttribute('aria-selected', isActive);
      });

      // Move track
      track.style.transform = `translateX(-${currentSlide * 100}%)`;
    }

    function nextSlide() {
      currentSlide = (currentSlide + 1) % totalSlides;
      updateCarousel();
    }

    function prevSlide() {
      currentSlide = (currentSlide - 1 + totalSlides) % totalSlides;
      updateCarousel();
    }

    function goToSlide(index) {
      currentSlide = index;
      updateCarousel();
    }

    // Button events
    if (nextBtn) nextBtn.addEventListener('click', nextSlide);
    if (prevBtn) prevBtn.addEventListener('click', prevSlide);

    // Indicator events
    indicators.forEach((indicator, index) => {
      indicator.addEventListener('click', () => goToSlide(index));
    });

    // Keyboard navigation
    carousel.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSlide();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextSlide();
      }
    });

    // Make carousel focusable for keyboard navigation
    carousel.setAttribute('tabindex', '0');

    // Initialize
    updateCarousel();
  }

  // Feedback Modal Functions
  window.openFeedbackModal = function () {
    const modal = qs('#feedbackModal');
    if (modal) {
      modal.style.display = 'flex';
      document.body.style.overflow = 'hidden';
    }
  };

  window.closeFeedbackModal = function () {
    const modal = qs('#feedbackModal');
    if (modal) {
      modal.style.display = 'none';
      document.body.style.overflow = '';
      const form = qs('#feedbackForm');
      if (form) form.reset();
    }
  };

  window.submitFeedback = async function (event) {
    event.preventDefault();
    const form = event.target;
    const formData = new FormData(form);
    const feedback = {
      rating: formData.get('rating'),
      name: formData.get('name') || 'Anonymous',
      message: formData.get('message'),
      email: formData.get('email') || '',
      timestamp: new Date().toISOString()
    };

    const submitBtn = form.querySelector('.btn-feedback-submit');
    const originalText = submitBtn.textContent;
    submitBtn.textContent = 'Submitting...';
    submitBtn.disabled = true;

    try {
      // Send feedback (you can create a separate API endpoint for this)
      const response = await fetch('/api/feedback', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(feedback)
      });

      if (response.ok || response.status === 404) {
        // Show success message
        alert('Thank you for your feedback! We appreciate your input.');
        closeFeedbackModal();

        // Optionally redirect to Google Reviews
        if (feedback.rating >= 4) {
          if (confirm('Would you like to also leave a review on Google?')) {
            window.open('https://www.google.com/maps/place/Fix+and+go+mobile+tire+service+LLC', '_blank');
          }
        }
      } else {
        throw new Error('Failed to submit feedback');
      }
    } catch (error) {
      // Feedback logged only in development mode
      if (process.env.NODE_ENV === 'development') {
        console.log('Feedback submission (local):', feedback);
      }
      // Fallback: just show success message locally
      alert('Thank you for your feedback! We appreciate your input.');
      closeFeedbackModal();
    } finally {
      submitBtn.textContent = originalText;
      submitBtn.disabled = false;
    }
  };

  // Close modal on outside click
  document.addEventListener('click', (e) => {
    const modal = qs('#feedbackModal');
    if (modal && e.target === modal) {
      closeFeedbackModal();
    }
  });

  // Close modal on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      const modal = qs('#feedbackModal');
      if (modal && modal.style.display === 'flex') {
        closeFeedbackModal();
      }
    }
  });

  // Phone Click Tracking (for analytics - no sensitive data logged)
  window.trackPhoneClick = function (source) {
    // Track phone clicks for analytics (source only, no customer data)
    // Only log in development mode
    if (process.env.NODE_ENV === 'development') {
      console.log('Phone clicked from:', source);
    }
  };

  // Auto-save form progress
  function autoSaveForm() {
    const form = qs('#contactForm');
    if (!form) return;

    const formFields = ['name', 'phone', 'email', 'serviceLocation', 'problemDescription', 'vehicleYear', 'vehicleMake', 'vehicleModel'];

    formFields.forEach(fieldName => {
      const field = form.querySelector(`#${fieldName}`);
      if (field) {
        // Load saved value
        const saved = sessionStorage.getItem(`fg_form_${fieldName}`);
        if (saved && !field.value) {
          field.value = saved;
        }

        // Save on input
        field.addEventListener('input', () => {
          sessionStorage.setItem(`fg_form_${fieldName}`, field.value);
        });
      }
    });
  }

  // Phone number formatting
  function formatPhoneNumber(input) {
    const phoneInput = qs('#phone');
    if (!phoneInput) return;

    phoneInput.addEventListener('input', (e) => {
      let value = e.target.value.replace(/\D/g, '');
      if (value.length >= 6) {
        value = value.replace(/(\d{3})(\d{3})(\d{4})/, '($1) $2-$3');
      } else if (value.length >= 3) {
        value = value.replace(/(\d{3})(\d{0,3})/, '($1) $2');
      }
      e.target.value = value;
    });
  }

  // Address autocomplete (Google Places API)
  function initAddressAutocomplete() {
    const addressInput = qs('#serviceLocation');
    if (!addressInput || typeof google === 'undefined') return;

    const autocomplete = new google.maps.places.Autocomplete(addressInput, {
      types: ['address'],
      componentRestrictions: { country: ['us'] },
      fields: ['formatted_address', 'geometry', 'address_components']
    });

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      if (place.geometry) {
        // Store coordinates for service area validation
        const location = {
          lat: place.geometry.location.lat(),
          lng: place.geometry.location.lng(),
          address: place.formatted_address
        };
        sessionStorage.setItem(STORAGE_KEYS.location, JSON.stringify(location));
        currentLocation = location;
      }
    });
  }

  // Loading state improvements
  function showLoadingState(element, message = 'Loading...') {
    if (!element) return;
    const originalContent = element.innerHTML;
    element.disabled = true;
    element.classList.add('loading');
    element.dataset.originalContent = originalContent;
    element.innerHTML = `<span class="spinner"></span> ${message}`;
  }

  function hideLoadingState(element) {
    if (!element) return;
    element.disabled = false;
    element.classList.remove('loading');
    if (element.dataset.originalContent) {
      element.innerHTML = element.dataset.originalContent;
      delete element.dataset.originalContent;
    }
  }

  // Exit intent detection
  function initExitIntent() {
    let exitIntentShown = sessionStorage.getItem('exit_intent_shown');
    if (exitIntentShown) return;

    document.addEventListener('mouseout', (e) => {
      if (!e.toElement && !e.relatedTarget && e.clientY < 10) {
        showExitIntentPopup();
        sessionStorage.setItem('exit_intent_shown', 'true');
      }
    });
  }

  function showExitIntentPopup() {
    const popup = document.createElement('div');
    popup.className = 'exit-intent-popup';
    popup.innerHTML = `
      <div class="exit-intent-content">
        <button class="exit-intent-close" onclick="this.closest('.exit-intent-popup').remove()">&times;</button>
        <h3>Wait! Need Emergency Service?</h3>
        <p>Call us now for immediate roadside assistance</p>
        <a href="tel:6093490879" class="exit-intent-phone" onclick="trackPhoneClick('exit-intent')">
          📞 (609) 349-0879
        </a>
        <p style="font-size: 0.9rem; margin-top: 1rem; opacity: 0.8;">
          Available 24/7 • We come to you
        </p>
      </div>
    `;
    document.body.appendChild(popup);
    setTimeout(() => popup.classList.add('show'), 100);
  }

  // Schedule Type Switcher
  window.switchScheduleType = function (type) {
    // Update tabs
    qsa('.schedule-tab').forEach(tab => {
      tab.classList.toggle('active', tab.dataset.schedule === type);
    });

    // Update content
    const calendlyContent = qs('#calendly-schedule');
    const manualContent = qs('#manual-schedule');

    if (type === 'calendly') {
      if (calendlyContent) calendlyContent.classList.add('active');
      if (manualContent) manualContent.style.display = 'none';
    } else {
      if (calendlyContent) calendlyContent.classList.remove('active');
      if (manualContent) {
        manualContent.style.display = 'block';
        manualContent.classList.add('active');
      }
    }
  };

  // Google Calendar Event Creator
  window.createGoogleCalendarEvent = function () {
    const dateInput = qs('#appointmentDate');
    const timeInput = qs('#appointmentTime');
    const durationSelect = qs('#appointmentDuration');

    if (!dateInput || !timeInput || !durationSelect) {
      alert('Please fill in all required fields');
      return;
    }

    const date = dateInput.value;
    const time = timeInput.value;
    const duration = parseInt(durationSelect.value);

    if (!date || !time) {
      alert('Please select both date and time');
      return;
    }

    // Get form data for event details
    const contactForm = qs('#contactForm');
    const name = contactForm?.querySelector('#name')?.value || 'Customer';
    const phone = contactForm?.querySelector('#phone')?.value || '';
    const email = contactForm?.querySelector('#email')?.value || '';
    const serviceLocation = contactForm?.querySelector('#serviceLocation')?.value || '';
    const service = sessionStorage.getItem('selectedService') || 'Mobile Tire Service';
    const problemDescription = contactForm?.querySelector('#problemDescription')?.value || '';

    // Parse date and time
    const appointmentDate = new Date(`${date}T${time}`);
    const endDate = new Date(appointmentDate.getTime() + duration * 60000);

    // Format dates for Google Calendar (YYYYMMDDTHHmmss)
    const formatGoogleDate = (date) => {
      const year = date.getFullYear();
      const month = String(date.getMonth() + 1).padStart(2, '0');
      const day = String(date.getDate()).padStart(2, '0');
      const hours = String(date.getHours()).padStart(2, '0');
      const minutes = String(date.getMinutes()).padStart(2, '0');
      const seconds = String(date.getSeconds()).padStart(2, '0');
      return `${year}${month}${day}T${hours}${minutes}${seconds}`;
    };

    const startDateStr = formatGoogleDate(appointmentDate);
    const endDateStr = formatGoogleDate(endDate);

    // Create event details
    const eventTitle = encodeURIComponent(`Fix&Go Mobile Tire Service - ${service}`);

    let eventDetails = `Service: ${service}\n`;
    if (serviceLocation) eventDetails += `Location: ${serviceLocation}\n`;
    if (problemDescription) eventDetails += `Issue: ${problemDescription}\n`;
    eventDetails += `\nCustomer Information:\n`;
    eventDetails += `Name: ${name}\n`;
    if (phone) eventDetails += `Phone: ${phone}\n`;
    if (email) eventDetails += `Email: ${email}\n`;
    eventDetails += `\nEmergency Contact: (609) 349-0879`;

    const eventDescription = encodeURIComponent(eventDetails);
    const eventLocation = encodeURIComponent(serviceLocation || 'Mobile Service - Location TBD');

    // Create Google Calendar URL
    const googleCalendarUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${eventTitle}&dates=${startDateStr}/${endDateStr}&details=${eventDescription}&location=${eventLocation}`;

    // Open in new window
    window.open(googleCalendarUrl, '_blank');

    // Show confirmation
    alert('Google Calendar is opening with your appointment details. Please save the event to confirm your appointment.');
  };
})();
