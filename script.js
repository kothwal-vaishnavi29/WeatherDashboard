
// Sample weather (initial display)
const sampleWeather = {
    city: "Pune",
    current: {
        temperature: 30,
        condition: "sunny",
        humidity: 45,
        wind: 12
    },
    daily: [
        { date: "2026-12-30", temp: 31, condition: "sunny" },
        { date: "2026-12-31", temp: 28, condition: "cloudy" },
        { date: "2027-01-01", temp: 27, condition: "rain" },
        { date: "2027-01-02", temp: 29, condition: "sunny" },
        { date: "2027-01-03", temp: 26, condition: "cloudy" },
        { date: "2027-01-04", temp: 30, condition: "sunny" },
        { date: "2027-01-05", temp: 25, condition: "rain" }
    ]
};

let unit = "C";
let weatherData = sampleWeather;

// Temperature conversion
function toFahrenheit(c) {
    return Math.round((c * 9 / 5) + 32);
}

function formatTemp(c) {
    let temp = unit === "C" ? Math.round(c) : toFahrenheit(c);
    return temp + "°" + unit;
}

// Convert Open-Meteo weather codes into conditions
function getWeatherCondition(code) {
    if (code === 0) return "Clear sky";
    if (code === 1) return "Mainly clear";
    if (code === 2) return "Partly cloudy";
    if (code === 3) return "Overcast";
    if (code === 45 || code === 48) return "Fog";
    if (code >= 51 && code <= 57) return "Drizzle";
    if (code >= 61 && code <= 67) return "Rain";
    if (code >= 71 && code <= 77) return "Snow";
    if (code >= 80 && code <= 82) return "Rain showers";
    if (code === 85 || code === 86) return "Snow showers";
    if (code >= 95 && code <= 99) return "Thunderstorm";

    return "Unknown";
}

// Weather emoji using Open-Meteo weather codes
function getWeatherEmoji(condition) {
    if (typeof condition === "number") {
        if (condition === 0) return "☀️";
        if (condition === 1 || condition === 2) return "🌤️";
        if (condition === 3) return "☁️";
        if (condition === 45 || condition === 48) return "🌫️";
        if (condition >= 51 && condition <= 67) return "🌧️";
        if (condition >= 71 && condition <= 77) return "❄️";
        if (condition >= 80 && condition <= 82) return "🌦️";
        if (condition === 85 || condition === 86) return "🌨️";
        if (condition >= 95 && condition <= 99) return "⛈️";
    }

    // Sample weather conditions
    const emojis = {
        sunny: "☀️",
        cloudy: "☁️",
        rain: "🌧️"
    };

    return emojis[condition] || "🌤️";
}

// Get city coordinates
async function getCoordinates(city) {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to find city information.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        return null;
    }

    return data.results[0];
}

// Get live weather
async function getWeather(lat, lon) {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,weather_code,wind_speed_10m,relative_humidity_2m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather data.");
    }

    return await response.json();
}

// Render current weather
function renderCurrent(data) {
    document.getElementById("currentCard").innerHTML = `
        <h2>${data.city}</h2>
        <h1>${getWeatherEmoji(data.current.weatherCode ?? data.current.condition)}</h1>
        <h2>${formatTemp(data.current.temperature)}</h2>
        <p>Condition: ${data.current.conditionText || data.current.condition}</p>
        <p>Humidity: ${data.current.humidity}%</p>
        <p>Wind: ${data.current.wind} km/h</p>
    `;
}

// Render 7-day forecast
function renderForecast(days) {
    const forecast = document.getElementById("forecast");

    forecast.innerHTML = days.map(day => `
        <div class="weather-card">
            <h3>${new Date(day.date + "T12:00:00")
                .toLocaleDateString("en-IN", {
                    weekday: "short"
                })}</h3>

            <p>${getWeatherEmoji(day.weatherCode ?? day.condition)}</p>

            <p>Max: ${formatTemp(day.maxTemp ?? day.temp)}</p>
            <p>Min: ${day.minTemp !== undefined
                ? formatTemp(day.minTemp)
                : ""}</p>

            <p>${day.conditionText || day.condition}</p>
        </div>
    `).join("");
}

// Render dashboard
function renderDashboard() {
    renderCurrent(weatherData);
    renderForecast(weatherData.daily);

    document.getElementById("unitToggle").textContent =
        unit === "C" ? "Switch to °F" : "Switch to °C";
}

// Convert API response into dashboard data
function convertWeatherData(city, data) {
    return {
        city: city,

        current: {
            temperature: data.current.temperature_2m,
            weatherCode: data.current.weather_code,
            conditionText: getWeatherCondition(data.current.weather_code),
            humidity: data.current.relative_humidity_2m,
            wind: data.current.wind_speed_10m
        },

        daily: data.daily.time.map((date, index) => ({
            date: date,
            weatherCode: data.daily.weather_code[index],
            conditionText: getWeatherCondition(data.daily.weather_code[index]),
            maxTemp: data.daily.temperature_2m_max[index],
            minTemp: data.daily.temperature_2m_min[index]
        }))
    };
}

// Search city and fetch live weather
async function searchWeather(city) {
    const message = document.getElementById("message");
    const searchButton = document.querySelector(
        '#searchForm button[type="submit"]'
    );

    message.textContent = "Loading...";

    if (searchButton) {
        searchButton.disabled = true;
    }

    try {
        const location = await getCoordinates(city);

        if (!location) {
            message.textContent = "City not found. Please try another city.";
            return;
        }

        const data = await getWeather(
            location.latitude,
            location.longitude
        );

        weatherData = convertWeatherData(location.name, data);

        renderDashboard();

        message.textContent = "Weather updated successfully!";

    } catch (error) {
        console.error("Weather error:", error);

        message.textContent =
            "Unable to load weather. Please check your internet connection and try again.";

    } finally {
        if (searchButton) {
            searchButton.disabled = false;
        }
    }
}

// Celsius / Fahrenheit toggle
document.getElementById("unitToggle")
    .addEventListener("click", function() {
        unit = unit === "C" ? "F" : "C";
        renderDashboard();
    });

// Search form
document.getElementById("searchForm")
    .addEventListener("submit", function(event) {
        event.preventDefault();

        const city = document.getElementById("cityInput")
            .value.trim();

        const message = document.getElementById("message");

        if (city === "") {
            message.textContent = "Please enter a city name!";
            return;
        }

        searchWeather(city);
    });

// Initial display
renderDashboard();
