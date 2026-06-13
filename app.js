// 1. Grab DOM Elements
const cityInput = document.getElementById('city-input');
const searchBtn = document.getElementById('search-btn');
const weatherDisplay = document.getElementById('weather-display');
const errorMessage = document.getElementById('error-message');

const cityNameEl = document.getElementById('city-name');
const tempEl = document.getElementById('temp');
const humidityEl = document.getElementById('humidity');
const windEl = document.getElementById('wind');

// 2. Main Async Function to Fetch Data
async function fetchWeather(city) {
  try {
    // Hide previous results/errors and show loading state
    weatherDisplay.classList.add('hidden');
    errorMessage.classList.add('hidden');
    searchBtn.textContent = 'Searching...';
    searchBtn.disabled = true;

    // --- API CALL 1: Geocoding (City Name -> Coordinates) ---
    const geoResponse = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
    
    // Check if network request failed
    if (!geoResponse.ok) {
      throw new Error(`Network error! Status: ${geoResponse.status}`);
    }
    
    // Parse nested JSON
    const geoData = await geoResponse.json();

    // Handle case where city doesn't exist
    if (!geoData.results || geoData.results.length === 0) {
      throw new Error(`City "${city}" not found. Please try again.`);
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    // --- API CALL 2: Weather (Coordinates -> Weather Data) ---
    const weatherResponse = await fetch(`https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,wind_speed_10m`);
    
    if (!weatherResponse.ok) {
      throw new Error('Failed to fetch weather data.');
    }

    const weatherData = await weatherResponse.json();

    // 3. Render the Data
    renderDashboard(name, country, weatherData.current);

  } catch (error) {
    // 4. Comprehensive Error Handling
    showError(error.message);
  } finally {
    // Reset button state regardless of success or failure
    searchBtn.textContent = 'Search';
    searchBtn.disabled = false;
  }
}

// Helper function to update the DOM
function renderDashboard(city, country, currentMetrics) {
  // Populate the HTML with parsed JSON data
  cityNameEl.textContent = `${city}, ${country}`;
  tempEl.textContent = `${currentMetrics.temperature_2m} °C`;
  humidityEl.textContent = `${currentMetrics.relative_humidity_2m} %`;
  windEl.textContent = `${currentMetrics.wind_speed_10m} km/h`;

  // Reveal the dashboard
  weatherDisplay.classList.remove('hidden');
}

// Helper function to show errors
function showError(message) {
  errorMessage.textContent = message;
  errorMessage.classList.remove('hidden');
}

// 5. Event Listeners for Search Functionality
searchBtn.addEventListener('click', () => {
  const city = cityInput.value.trim();
  if (city) {
    fetchWeather(city);
  } else {
    showError('Please enter a city name.');
  }
});

// Allow triggering search with the "Enter" key
cityInput.addEventListener('keypress', (event) => {
  if (event.key === 'Enter') {
    searchBtn.click();
  }
});