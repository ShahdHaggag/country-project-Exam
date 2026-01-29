
const countrySelect = document.getElementById("global-country");
const displayFlagImg = document.getElementById("selected-country-flag");
const displayNameSpan = document.getElementById("selected-country-name");
const countryDisplay = document.getElementById("country-display");
const exploreBtn = document.getElementById("global-search-btn");
const navLinks = document.querySelectorAll('.nav-item');
const views = document.querySelectorAll('.view');


navLinks.forEach(link => {
    link.addEventListener('click', async (e) => {
        e.preventDefault();
        
        const sectionTitle = link.querySelector('span')?.textContent || "Adventure";
        const viewName = link.getAttribute('data-view');
        
        toggleLoader(true, sectionTitle);

        setTimeout(async () => {
            navLinks.forEach(item => item.classList.remove('active'));
            link.classList.add('active');
            views.forEach(view => view.classList.remove('active'));

            const viewId = viewName + "-view";
            const targetView = document.getElementById(viewId);
            if (targetView) targetView.classList.add('active');

            const code = countrySelect.value;
            if (code) {
                const countryInfo = await getCountryInfo(code);
                
                if (viewName === "holidays") {
                    await startHolidays();
                    updateHolidayHeader();
                }
                else if (viewName === "events") await startEvents();
                else if (viewName === "weather") await startWeather(countryInfo);
                else if (viewName === "long-weekends") await startLongWeekends();
                else if (viewName === "sun-times") await startSunTimes(countryInfo);
                else if (viewName === "currency") await convertCurrency();
                else if (viewName === "my-plans") showPlans();
            }

            toggleLoader(false);
            
        }, 500); 
    });
});

const loaderHTML = `
<div id="page-loader" style="position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(15, 23, 42, 0.7); backdrop-filter: blur(8px); display: none; flex-direction: column; align-items: center; justify-content: center; z-index: 9999; transition: opacity 0.3s ease;">
    <div class="loader-container" style="position: relative; width: 100px; height: 100px;">
        <div class="spinner" style="width: 100%; height: 100%; border-radius: 50%; border: 4px solid transparent; border-top-color: #3b82f6; border-right-color: #10b981; border-bottom-color: #a855f7; animation: spin 1s linear infinite;"></div>
        <div style="position: absolute; top: 50%; left: 50%; transform: translate(-50%, -50%); background: white; width: 50px; height: 50px; border-radius: 50%; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.1);">
            <i class="fa-solid fa-paper-plane" style="color: #004a87; font-size: 20px;"></i>
        </div>
    </div>
    <p style="color: white; margin-top: 20px; font-weight: 600; font-family: sans-serif; letter-spacing: 0.5px;">Loading adventure...</p>
</div>

<style>
@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
</style>
`;

const loader = document.createElement("div");
loader.id = "page-loader";
loader.style.cssText = `
  position: fixed; top: 0; left: 0; width: 100%; height: 100%; 
  background: rgba(15, 23, 42, 0.7); display: none; 
  flex-direction: column; align-items: center; justify-content: center;
  z-index: 9999;
`;
loader.innerHTML = `
  <div class="spinner" style="width: 80px; height: 80px; border: 4px solid #fff; border-top-color: #3b82f6; border-radius: 50%; animation: spin 1s linear infinite;"></div>
  <p style="color:white; font-family:sans-serif; margin-top: 10px;">Loading...</p>
`;
document.body.appendChild(loader);

const style = document.createElement("style");
style.textContent = `@keyframes spin {0%{transform:rotate(0deg);}100%{transform:rotate(360deg);}}`;
document.head.appendChild(style);

function toggleLoader(show) {
    const loader = document.getElementById('page-loader');
    if (loader) {
        const loaderText = loader.querySelector('p');
        if (loaderText) {
            loaderText.textContent = `Loading ...`;
        }
        
        loader.style.display = show ? 'flex' : 'none';
    }
}





async function getCountries() {
  try {
    const response = await fetch("https://date.nager.at/api/v3/AvailableCountries");
    const countries = await response.json();

    countries.forEach(country => {
      countrySelect.innerHTML += `
                <option value="${country.countryCode}">
                    ${country.name}
                </option>
            `;
    });

  } catch (error) {
    console.error("Error loading countries:", error);
  }
}
getCountries();



countrySelect.addEventListener("change", async () => {
    const code = countrySelect.value;
    const name = countrySelect.options[countrySelect.selectedIndex].text;
    const citySelect = document.getElementById("global-city");

    if (!code || code === "") {
        if (countryDisplay) countryDisplay.innerHTML = "";
        citySelect.innerHTML = '<option value="" selected disabled>Select City..</option>';
        return;
    }

    const smallCode = code.toLowerCase();
    if (countryDisplay) {
        countryDisplay.innerHTML = `
            <img src="https://flagcdn.com/w40/${smallCode}.png" alt="${name} flag" style="vertical-align:middle; margin-right:8px;">
            <span>${name}</span>
        `;
    }

    try {
        const countryData = await getCountryInfo(code);
        
        if (countryData && countryData.capital && countryData.capital.length > 0) {
            const capital = countryData.capital[0];
            
            citySelect.innerHTML = `<option value="${capital}" selected>${capital} (Capital)</option>`;
        } else {
            citySelect.innerHTML = '<option value="" selected disabled>Select City..</option>';
        }
    } catch (error) {
        console.error("Error updating city dropdown:", error);
        citySelect.innerHTML = '<option value="" selected disabled>Error loading city</option>';
    }
});




async function getCountryInfo(code) {
  try {
    const response = await fetch(`https://restcountries.com/v3.1/alpha/${code}`);
    if (!response.ok) throw new Error("Country not found");
    const data = await response.json();
    return data[0];
  } catch (error) {
    console.error("Error fetching country info:", error);
    return null;
  }
}





function updateCountryInfo(country, city) {
  if (!country) return;


  const flagImg = document.querySelector(".dashboard-country-flag");
  flagImg.src = country.flags.svg;
  flagImg.alt = country.name.common;

  document.querySelector(".dashboard-country-title h3").textContent = country.name.common;
  document.querySelector(".official-name").textContent = country.name.official;
  document.querySelector(".region").innerHTML = `<i class="fa-solid fa-location-dot"></i> ${country.region} • ${country.subregion}`;

  const details = document.querySelectorAll(".dashboard-country-detail");
  details[0].querySelector(".value").textContent = country.capital ? country.capital[0] : "N/A";
  details[1].querySelector(".value").textContent = country.population.toLocaleString();
  details[2].querySelector(".value").textContent = `${country.area.toLocaleString()} km²`;
  details[3].querySelector(".value").textContent = country.region;
  details[4].querySelector(".value").textContent = country.idd.root + (country.idd.suffixes ? country.idd.suffixes[0] : "");
  details[5].querySelector(".value").textContent = "Right";
  details[6].querySelector(".value").textContent = "Monday";

  const currency = Object.values(country.currencies || {})[0];
  document.querySelector(".dashboard-country-extra .extra-tags .extra-tag").textContent = currency
    ? `${currency.name} (${currency.symbol})`
    : "N/A";

  const languages = Object.values(country.languages || {}).join(", ");
  document.querySelectorAll(".dashboard-country-extra .extra-tags")[1].textContent = languages || "N/A";

  const neighbors = country.borders ? country.borders.join(", ") : "None";
  const neighborContainer = document.querySelectorAll(".dashboard-country-extra .extra-tags")[2];
  neighborContainer.innerHTML = "";
  if (country.borders) {
    country.borders.forEach(border => {
      neighborContainer.innerHTML += `<span class="extra-tag border-tag">${border}</span>`;
    });
  } else {
    neighborContainer.innerHTML = "None";
  }

  document.getElementById("selected-country-flag").src = country.flags.svg;
  document.getElementById("selected-country-flag").alt = country.name.common;
  document.getElementById("selected-country-name").textContent = country.name.common;
  document.getElementById("selected-city-name").textContent = `• ${city}`;
}








exploreBtn.addEventListener("click", async (e) => {
    if (e) e.preventDefault(); 

    const code = countrySelect.value;
    const countryNameText = countrySelect.options[countrySelect.selectedIndex].text;
    const cityInput = document.getElementById("global-city");
    let cityValue = cityInput ? cityInput.value : "";

    if (!code) {
        Swal.fire({
            icon: 'error',
            title: 'Wait!',
            text: 'Please select a country first.',
            confirmButtonColor: '#28a745'
        });
        return;
    }

    let cleanCityName = cityValue.replace(" (Capital)", "").trim();

    Swal.fire({
        title: `Exploring ${countryNameText} • ${cleanCityName || 'Loading...'}`,
        icon: 'success', 
        timer: 2000,
        showConfirmButton: false,
        toast: true,
        position: 'bottom-end', 
        background: '#28a745',   
        color: '#ffffff',        
        iconColor: '#ffffff'     
    });

    toggleLoader(true, "Destination");

    try {
        const countryInfo = await getCountryInfo(code);
        
        if (countryInfo) {
            if (!cleanCityName && countryInfo.capital) {
                cleanCityName = countryInfo.capital[0];
            }

            updateCountryInfo(countryInfo, cleanCityName);
            
            const selectedDest = document.getElementById("selected-destination");
            if (selectedDest) {
                selectedDest.style.setProperty("display", "flex", "important");
                
                const flagImg = document.getElementById("selected-country-flag");
                const countryName = document.getElementById("selected-country-name");
                const cityName = document.getElementById("selected-city-name");

                if (flagImg) flagImg.src = countryInfo.flags.svg;
                if (countryName) countryName.textContent = countryInfo.name.common;
                if (cityName) cityName.textContent = `• ${cleanCityName}`;
            }

            if (countryInfo.timezones && countryInfo.timezones.length > 0) {
                startLocalTime(countryInfo.timezones[0]);
            }

            const activeView = document.querySelector('.view.active')?.id;
            if (activeView === "holidays-view") { 
                await startHolidays(); 
                if (typeof updateHolidayHeader === "function") updateHolidayHeader(); 
            }
            else if (activeView === "weather-view") await startWeather(countryInfo);
            else if (activeView === "sun-times-view") await startSunTimes(countryInfo);
            else if (activeView === "currency-view") await convertCurrency();
            else if (activeView === "events-view") await startEvents();
            else if (activeView === "long-weekends-view") await startLongWeekends();
        }
    } catch (err) {
        console.error("Explore Error:", err);
    } finally {
        toggleLoader(false);
    }
});



let timeInterval = null;

function startLocalTime(timezone) {
  const timeElement = document.getElementById("country-local-time");
  const zoneElement = document.querySelector(".local-time-zone");

  if (timeInterval) clearInterval(timeInterval);

  function updateTime() {
    const now = new Date();

    const utcTime = now.getTime() + now.getTimezoneOffset() * 60000;

    const sign = timezone.includes("+") ? 1 : -1;
    const offset = timezone.split("UTC")[1];
    const [hours, minutes] = offset.split(":").map(Number);

    const countryOffsetMs =
      sign * (hours * 60 + minutes) * 60 * 1000;

    const localTime = new Date(utcTime + countryOffsetMs);

    timeElement.textContent = localTime.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: true
    });

    zoneElement.textContent = timezone;
  }

  updateTime();
  timeInterval = setInterval(updateTime, 1000);
}














const holidayBtn = document.querySelector('[data-view="holidays"]');
const dashboardSection = document.getElementById('dashboard-view');
const holidaySection = document.getElementById('holidays-view');

holidayBtn.onclick = () => {
  dashboardSection.classList.remove('active');
  holidaySection.classList.add('active');

  startHolidays();
  updateHolidayHeader();
};



async function startHolidays() {
  const country = countrySelect.value;
  const year = document.getElementById('global-year').value;
  const list = document.getElementById('holidays-content');

  if (!country) return;

  try {
    const response = await fetch(`https://date.nager.at/api/v3/PublicHolidays/${year}/${country}`);
    const data = await response.json();

    list.innerHTML = "";

    data.forEach(h => {
      const dateObj = new Date(h.date);
      const day = dateObj.getDate();
      const month = dateObj.toLocaleString('default', { month: 'short' }).toUpperCase();
      const weekday = dateObj.toLocaleString('default', { weekday: 'long' });

      list.innerHTML += `
                <div class="holiday-card">
                    <div class="holiday-card-header">
                        <div class="holiday-date-box">
                            <span class="day">${day}</span>
                            <span class="month">${month}</span>
                        </div>
                        <button class="holiday-action-btn" onclick="savePlan(
  'holiday',
  '${h.localName}',
  '${h.date}'
)">
  <i class="fa-regular fa-heart"></i>
</button>

                    </div>
                    
                    <h3>${h.localName}</h3>
                    <p class="holiday-name">${h.name}</p>
                    
                    <div class="holiday-card-footer">
                        <span class="holiday-day-badge">
                            <i class="fa-regular fa-calendar"></i> ${weekday}
                        </span>
                        <span class="holiday-type-badge">Public</span>
                    </div>
                </div>`;
    });
  } catch (error) {
    console.error("Error fetching holidays:", error);
  }
}



function updateHolidayHeader() {
  const code = countrySelect.value;
  const name = countrySelect.options[countrySelect.selectedIndex].text;
  const year = document.getElementById("global-year").value || "2026";

  const subtitle = document.querySelector(".view-header-content p");
  if (subtitle) {
    subtitle.textContent = `Browse public holidays for ${name} and plan your trips around them`;
  }

  const selectionContainer = document.getElementById("holidays-selection");

  if (selectionContainer) {
    selectionContainer.innerHTML = `
            <div class="current-selection-badge">
                <img src="https://flagcdn.com/w40/${code.toLowerCase()}.png" alt="${name}" class="selection-flag">
                <span>${name}</span>
                <span class="selection-year">${year}</span>
            </div>
        `;
  } else {
    console.error("Could not find the 'holidays-selection' container in your HTML!");
  }
}









async function startEvents() {
  const code = countrySelect.value; 
  const list = document.getElementById("events-content");
  const apiKey = "VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y";

  if (!code) return;

  try {
    const proxy = "https://corsproxy.io/?";
    const url = `https://app.ticketmaster.com/discovery/v2/events.json?apikey=${apiKey}&countryCode=${code}&size=10`;

    const response = await fetch(proxy + encodeURIComponent(url));
    const data = await response.json();

    list.innerHTML = ""; 

    if (data._embedded && data._embedded.events) {
      data._embedded.events.forEach(event => {
        list.innerHTML += `
          <div class="event-card">
            <div style="position: relative;">
                <img src="${event.images[0].url}" style="width:100%; height:150px; object-fit:cover; border-radius:10px;">
                <button class="holiday-action-btn" style="position: absolute; top: 10px; right: 10px; background: white; border-radius: 50%; width: 30px; height: 30px; display: flex; align-items: center; justify-content: center; border: none; cursor: pointer;" onclick="savePlan('event', '${event.name.replace(/'/g, "\\'")}', '${event.dates.start.localDate}')">
                    <i class="fa-regular fa-heart"></i>
                </button>
            </div>
            <h3>${event.name}</h3>
            <p><i class="fa-solid fa-calendar"></i> ${event.dates.start.localDate}</p>
            <a href="${event.url}" target="_blank" class="event-link">View Details</a>
          </div>`;
      });
    } else {
      list.innerHTML = "<p>No upcoming events found for this country.</p>";
    }
  } catch (error) {
    console.error("Error loading events:", error);
  }
}







const weatherCity = document.querySelector(".weather-location span");
const weatherDate = document.querySelector(".weather-time");

const tempValue = document.querySelector(".temp-value");
const weatherCondition = document.querySelector(".weather-condition");
const feelsLike = document.querySelector(".weather-feels");

const humidityValue = document.querySelector(".detail-icon.humidity").nextElementSibling.querySelector(".detail-value");
const windValue = document.querySelector(".detail-icon.wind").nextElementSibling.querySelector(".detail-value");

async function startWeather(countryInfo) {
  if (!countryInfo || !countryInfo.latlng) return;

  const city = document.getElementById("global-city").value || countryInfo.name.common || "Capital";
  const lat = countryInfo.latlng[0];
  const lon = countryInfo.latlng[1];

  const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,relative_humidity_2m,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

  try {
    const response = await fetch(url);
    const data = await response.json();

    weatherCity.textContent = city;
    tempValue.textContent = Math.round(data.current.temperature_2m);
    humidityValue.textContent = data.current.relative_humidity_2m + "%";
    windValue.textContent = Math.round(data.current.wind_speed_10m) + " km/h";

    const forecastList = document.querySelector(".forecast-list");
    forecastList.innerHTML = "";

    for (let i = 0; i < 7; i++) {
      const date = data.daily.time[i];
      const maxTemp = Math.round(data.daily.temperature_2m_max[i]);
      const minTemp = Math.round(data.daily.temperature_2m_min[i]);

      forecastList.innerHTML += `
                <div class="forecast-day">
                    <div class="forecast-day-name">
                        <span class="day-label">${date}</span>
                    </div>
                    <div class="forecast-icon"><i class="fa-solid fa-cloud"></i></div>
                    <div class="forecast-temps">
                        <span class="temp-max">${maxTemp}°</span>
                        <span class="temp-min">${minTemp}°</span>
                    </div>
                </div>`;
    }

  } catch (error) {
    console.error("Weather didn't work:", error);
  }
}



async function startLongWeekends() {
  const code = countrySelect.value;
  const year = document.getElementById("global-year").value || "2026";
  const container = document.getElementById("lw-content");

  if (!code) return;

  try {
    const response = await fetch(`https://date.nager.at/api/v3/LongWeekend/${year}/${code}`);
    const data = await response.json();

    container.innerHTML = "";

    data.forEach((weekend, index) => {
      const boxClass = weekend.needBridgeDay ? "warning" : "success";
      const boxText = weekend.needBridgeDay ? "Requires a bridge day" : "No extra days off needed!";
      const icon = weekend.needBridgeDay ? "fa-info-circle" : "fa-check-circle";

      container.innerHTML += `
                <div class="lw-card">
                    <div class="lw-card-header">
                        <span class="lw-badge"><i class="fa-solid fa-calendar-days"></i> ${weekend.dayCount} Days</span>
<button class="holiday-action-btn" onclick="savePlan(
  'longweekend',
  'Long Weekend (${weekend.dayCount} days)',
  '${weekend.startDate} → ${weekend.endDate}'
)">
  <i class="fa-regular fa-heart"></i>
</button>
                    </div>
                    <h3>Long Weekend #${index + 1}</h3>
                    <div class="lw-dates"><i class="fa-regular fa-calendar"></i> ${weekend.startDate} - ${weekend.endDate}</div>
                    <div class="lw-info-box ${boxClass}">
                        <i class="fa-solid ${icon}"></i> ${boxText}
                    </div>
                </div>`;
    });
  } catch (error) {
    console.error("Error finding long weekends:", error);
  }
}



document.getElementById("swap-currencies-btn").addEventListener("click", () => {
  const fromSelect = document.getElementById("currency-from");
  const toSelect = document.getElementById("currency-to");

  const temp = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = temp;

  convertCurrency();
});

document.getElementById("convert-btn").addEventListener("click", convertCurrency);

async function convertCurrency() {
  const amount = parseFloat(document.getElementById("currency-amount").value);
  const from = document.getElementById("currency-from").value;
  const to = document.getElementById("currency-to").value;

  if (isNaN(amount) || amount <= 0) {
    alert("Please enter a valid amount");
    return;
  }

  const resultFrom = document.querySelector(".conversion-from .amount");
  const resultTo = document.querySelector(".conversion-to .amount");
  const rateText = document.querySelector(".exchange-rate-info p");

  try {
    const response = await fetch(`https://v6.exchangerate-api.com/v6/YOUR_REAL_API_KEY/latest/${from}`);
    if (!response.ok) throw new Error("Failed to fetch currency rates");

    const data = await response.json();
    if (!data.conversion_rates || !data.conversion_rates[to]) {
      throw new Error(`Currency "${to}" not found`);
    }

    const rate = parseFloat(data.conversion_rates[to]);
    const total = (amount * rate).toFixed(2);

    resultFrom.textContent = amount;
    resultTo.textContent = total;
    rateText.textContent = `1 ${from} = ${rate} ${to}`;

  } catch (error) {
    console.error("Currency error:", error);
    alert("Something went wrong with the currency conversion. Try again later.");
  }
}





async function startSunTimes(countryInfo) {
  if (!countryInfo || !countryInfo.latlng) return;

  const cityInput = document.getElementById("global-city").value;
  const cityToShow = cityInput || (countryInfo.capital ? countryInfo.capital[0] : countryInfo.name.common);

  const mainHeader = document.getElementById("sun-location-display");
  if (mainHeader) {
    mainHeader.innerHTML = `<i class="fa-solid fa-location-dot"></i> ${cityToShow}`;
  }

  document.getElementById("sun-view-city").textContent = `• ${cityToShow}`;
  document.getElementById("sun-view-country").textContent = countryInfo.name.common;
  document.getElementById("sun-view-flag").src = countryInfo.flags.svg;

  const now = new Date();
  document.getElementById("sun-current-date").textContent = now.toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  document.getElementById("sun-current-day").textContent = now.toLocaleDateString('en-US', { weekday: 'long' });

  const [lat, lng] = countryInfo.latlng;
  const url = `https://api.sunrise-sunset.org/json?lat=${lat}&lng=${lng}&formatted=0`;

  try {
    const response = await fetch(url);
    const data = await response.json();
    const r = data.results;

    const formatTime = (isoStr) => new Date(isoStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    document.getElementById("dawn-time").textContent = formatTime(r.civil_twilight_begin);
    document.getElementById("sunrise-time").textContent = formatTime(r.sunrise);
    document.getElementById("noon-time").textContent = formatTime(r.solar_noon);
    document.getElementById("sunset-time").textContent = formatTime(r.sunset);
    document.getElementById("dusk-time").textContent = formatTime(r.civil_twilight_end);

    const totalSeconds = parseInt(r.day_length);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const dayPercent = ((totalSeconds / 86400) * 100).toFixed(1);

    document.getElementById("day-length-time").textContent = `${hours}h ${minutes}m`;
    document.getElementById("stat-daylight").textContent = `${hours}h ${minutes}m`;
    document.getElementById("stat-percent").textContent = `${dayPercent}%`;
    document.querySelector(".day-progress-fill").style.width = `${dayPercent}%`;

  } catch (error) {
    console.error("Sun API error:", error);
  }
}




const plansContent = document.getElementById("plans-content");
const clearAllBtn = document.getElementById("clear-all-plans-btn");
const filterButtons = document.querySelectorAll(".plan-filter");

let plans = JSON.parse(localStorage.getItem("plans")) || [];


function showPlans(filter = "all") {
  plansContent.innerHTML = "";
  let filteredPlans = plans;

  if (filter !== "all") {
    filteredPlans = plans.filter(plan => plan.type === filter);
  }

  if (filteredPlans.length === 0) {
    plansContent.innerHTML = `
      <div class="empty-state">
        <div class="empty-icon"><i class="fa-solid fa-heart-crack"></i></div>
        <h3>No Saved Plans Yet</h3>
        <p>Start exploring and save holidays, events, or long weekends you like!</p>
        <button class="explore-btn" onclick="document.querySelector('[data-view=\\'holidays\\']').click()">
          <i class="fa-solid fa-compass"></i> Start Exploring
        </button>
      </div>`;
    updateCounts();
    return;
  }

  filteredPlans.forEach(plan => {
    let typeLabel = plan.type.toUpperCase();
    let badgeColor = "#20c997"; 
    let icon = "fa-calendar";

    if (plan.type === "event") {
      badgeColor = "#a855f7"; 
      icon = "fa-location-dot";
    } else if (plan.type === "longweekend") {
      typeLabel = "LONG WEEKEND";
      badgeColor = "#f59e0b"; 
      icon = "fa-circle-info";
    }

    plansContent.innerHTML += `
      <div class="plan-card" style="background: white; border-radius: 15px; padding: 20px; box-shadow: 0 4px 15px rgba(0,0,0,0.05); position: relative; display: flex; flex-direction: column; gap: 10px; border: 1px solid #f0f0f0;">
        
        <span class="plan-type-badge" style="background: ${badgeColor}; color: white; padding: 4px 12px; border-radius: 6px; font-size: 11px; font-weight: bold; align-self: flex-start;">
          ${typeLabel}
        </span>

        <h3 style="margin: 5px 0; font-size: 18px; color: #1e293b;">${plan.title}</h3>
        
        <div style="display: flex; align-items: center; gap: 8px; color: #64748b; font-size: 14px;">
          <i class="fa-regular fa-calendar"></i>
          <span>${plan.date}</span>
        </div>

        <div style="display: flex; align-items: center; gap: 8px; color: #64748b; font-size: 14px; margin-bottom: 10px;">
          <i class="fa-solid ${icon}"></i>
          <span>${plan.type === 'holiday' ? 'Public Holiday' : plan.title}</span>
        </div>

        <button class="remove-btn" onclick="removePlan(${plan.id})" style="width: 100%; padding: 10px; border: none; background: #fff1f1; color: #ef4444; border-radius: 10px; cursor: pointer; font-weight: 600; display: flex; align-items: center; justify-content: center; gap: 8px; transition: 0.2s;">
          <i class="fa-solid fa-trash"></i> Remove
        </button>
      </div>
    `;
  });

  updateCounts();
}

function savePlan(type, title, date) {
    const isDuplicate = plans.some(plan => plan.title === title && plan.date === date);

    if (isDuplicate) {
        Swal.fire({
            title: 'Already in plans!',
            text: 'You have already saved this item.',
            icon: 'warning',
            timer: 2000,
            showConfirmButton: false,
            toast: true,
            position: 'bottom-end',
            background: '#f59e0b',
            color: '#ffffff',
            iconColor: '#ffffff'
        });
        return;
    }

    plans.push({ id: Date.now(), type, title, date });
    localStorage.setItem("plans", JSON.stringify(plans));

    Swal.fire({
        title: 'Saved to my plans',
        icon: 'success',
        timer: 2000,
        showConfirmButton: false,
        toast: true,
        position: 'bottom-end',
        background: '#28a745',
        color: '#ffffff',
        iconColor: '#ffffff'
    });

    showPlans();
}

function removePlan(id) {
  plans = plans.filter(plan => plan.id !== id);
  localStorage.setItem("plans", JSON.stringify(plans));
  showPlans();
}


clearAllBtn.addEventListener("click", () => {
  localStorage.removeItem("plans");
  plans = [];
  showPlans();
});



filterButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    filterButtons.forEach(b => b.classList.remove("active"));
    btn.classList.add("active");

    const filter = btn.dataset.filter;
    showPlans(filter);
  });
});


function updateCounts() {
  document.getElementById("filter-all-count").textContent = plans.length;
  document.getElementById("filter-holiday-count").textContent =
    plans.filter(p => p.type === "holiday").length;
  document.getElementById("filter-event-count").textContent =
    plans.filter(p => p.type === "event").length;
  document.getElementById("filter-lw-count").textContent =
    plans.filter(p => p.type === "longweekend").length;
}


showPlans();






function updateCounts() {
  const sidebarBadge = document.getElementById("plans-count");
  if (sidebarBadge) {
    const totalPlans = plans.length;                                                                                                                                                                                                              
    sidebarBadge.textContent = totalPlans;

    if (totalPlans > 0) {
      sidebarBadge.classList.remove("hidden");
      sidebarBadge.style.display = "flex"; 
    } else {
      sidebarBadge.classList.add("hidden");
      sidebarBadge.style.display = "none";
    }
  }

  const dashStat = document.getElementById("stat-saved");
  if (dashStat) {
    dashStat.textContent = plans.length;
  }

  if (document.getElementById("filter-all-count")) {
    document.getElementById("filter-all-count").textContent = plans.length;
    document.getElementById("filter-holiday-count").textContent = plans.filter(p => p.type === "holiday").length;
    document.getElementById("filter-event-count").textContent = plans.filter(p => p.type === "event").length;
    document.getElementById("filter-lw-count").textContent = plans.filter(p => p.type === "longweekend").length;
  }
}
