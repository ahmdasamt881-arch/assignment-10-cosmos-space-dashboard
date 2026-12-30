var NASA_API_KEY = "DEMO_KEY";
var NASA_URL = "https://api.nasa.gov/planetary/apod?api_key=";
var LAUNCHES_URL = "https://ll.thespacedevs.com/2.3.0/launches/upcoming/?limit=10";
var PLANETS_URL = "https://solar-system-opendata-proxy.vercel.app/api/planets";

var AU_IN_KM = 149597870.7;
var EARTH_MASS = 5.97237;

var MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
var MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

var apodFullUrl = "";
var launches = [];
var planets = [];
var currentPlanet = null;
var launchModal = null;

window.onload = function () {
  launchModal = new bootstrap.Modal(document.getElementById("launch-modal"));
  document.getElementById("apod-date-input").value = todayString();
  document.getElementById("apod-date-input").max = todayString();
  document.getElementById("sidebar-toggle").onclick = toggleSidebar;
  document.getElementById("load-date-btn").onclick = loadApodFromInput;
  document.getElementById("today-apod-btn").onclick = loadTodayApod;
  document.getElementById("apod-full-btn").onclick = openFullImage;
  document.getElementById("planet-learn-btn").onclick = openPlanetPage;
  setSidebarLinks();
  loadApod("");
  loadLaunches();
  loadPlanets();
};

function twoDigits(number) {
  if (number < 10) {
    return "0" + number;
  }
  return "" + number;
}

function todayString() {
  var date = new Date();
  return date.getFullYear() + "-" + twoDigits(date.getMonth() + 1) + "-" + twoDigits(date.getDate());
}

function formatLongDate(text) {
  var parts = text.split("-");
  var month = MONTHS[parseInt(parts[1], 10) - 1];
  return month + " " + parseInt(parts[2], 10) + ", " + parts[0];
}

function toggleSidebar() {
  document.getElementById("sidebar").classList.toggle("show");
}

function setSidebarLinks() {
  var links = document.getElementsByClassName("sidebar-link");
  for (var i = 0; i < links.length; i++) {
    links[i].onclick = function () {
      for (var j = 0; j < links.length; j++) {
        links[j].classList.remove("active");
      }
      this.classList.add("active");
      document.getElementById("sidebar").classList.remove("show");
    };
  }
}

function loadApodFromInput() {
  var date = document.getElementById("apod-date-input").value;
  if (date === "") {
    return;
  }
  loadApod(date);
}

function loadTodayApod() {
  document.getElementById("apod-date-input").value = todayString();
  loadApod("");
}

function loadApod(date) {
  var url = NASA_URL + NASA_API_KEY;
  if (date !== "") {
    url = url + "&date=" + date;
  }
  showApodLoading();
  fetch(url)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      showApod(data);
    })
    .catch(function () {
      showApodError();
    });
}

function showApodLoading() {
  document.getElementById("apod-loading").style.display = "block";
  document.getElementById("apod-loading").innerHTML = '<i class="fas fa-spinner fa-spin"></i><p>Loading today\'s image...</p>';
  document.getElementById("apod-image").style.display = "none";
  document.getElementById("apod-video").classList.add("d-none");
}

function showApodError() {
  document.getElementById("apod-loading").style.display = "block";
  document.getElementById("apod-loading").innerHTML = '<i class="fas fa-satellite-dish"></i><p>Could not load the image right now. Press Today to try again.</p>';
  document.getElementById("apod-image").style.display = "none";
  document.getElementById("apod-video").classList.add("d-none");
}

function showApod(data) {
  document.getElementById("apod-loading").style.display = "none";
  document.getElementById("apod-title").innerHTML = data.title;
  document.getElementById("apod-date").innerHTML = "Astronomy Picture of the Day - " + formatLongDate(data.date);
  document.getElementById("apod-date-detail").innerHTML = data.date;
  document.getElementById("apod-date-info").innerHTML = data.date;
  document.getElementById("apod-explanation").innerHTML = data.explanation;

  if (data.copyright) {
    document.getElementById("apod-copyright").innerHTML = "© " + data.copyright;
  } else {
    document.getElementById("apod-copyright").innerHTML = "© NASA";
  }

  if (data.media_type === "video") {
    document.getElementById("apod-media-type").innerHTML = "Video";
    document.getElementById("apod-image").style.display = "none";
    document.getElementById("apod-video").classList.remove("d-none");
    document.getElementById("apod-video").src = videoLink(data.url);
    apodFullUrl = data.url;
  } else {
    document.getElementById("apod-media-type").innerHTML = "Image";
    document.getElementById("apod-video").classList.add("d-none");
    document.getElementById("apod-image").style.display = "block";
    document.getElementById("apod-image").src = data.url;
    apodFullUrl = data.hdurl ? data.hdurl : data.url;
  }
}

function videoLink(url) {
  if (url.indexOf("youtube.com/watch?v=") !== -1) {
    return url.replace("watch?v=", "embed/");
  }
  return url;
}

function openFullImage() {
  if (apodFullUrl !== "") {
    window.open(apodFullUrl, "_blank");
  }
}

function loadLaunches() {
  fetch(LAUNCHES_URL)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      showLaunches(data);
    })
    .catch(function () {
      document.getElementById("featured-launch").innerHTML = '<div class="card-space p-4">Could not load the launches right now.</div>';
    });
}

function showLaunches(data) {
  launches = data.results;
  document.getElementById("launches-count").innerHTML = data.count + " Launches";
  document.getElementById("launches-count-mobile").innerHTML = data.count;

  if (launches.length === 0) {
    return;
  }

  document.getElementById("featured-launch").innerHTML = buildFeaturedLaunch(launches[0]);

  var grid = document.getElementById("launches-grid");
  var html = "";
  for (var i = 1; i < launches.length; i++) {
    html = html + buildLaunchCard(launches[i], i);
  }
  grid.innerHTML = html;

  var buttons = document.getElementsByClassName("launch-details-btn");
  for (var j = 0; j < buttons.length; j++) {
    buttons[j].onclick = openLaunchDetails;
  }

  var hearts = document.getElementsByClassName("launch-heart-btn");
  for (var k = 0; k < hearts.length; k++) {
    hearts[k].onclick = toggleHeart;
  }
}

function buildFeaturedLaunch(launch) {
  var image = "imgs/launch-placeholder.jpg";
  if (launch.image && launch.image.image_url) {
    image = launch.image.image_url;
  }
  var statusClass = getStatusClass(launch.status.abbrev);
  var country = launch.pad.country ? launch.pad.country.name : "Unknown";

  return '<div class="featured-card">' +
      '<div class="featured-glow"></div>' +
      '<div class="row g-0">' +
        '<div class="col-lg-7 p-4 p-lg-5">' +
          '<div class="d-flex align-items-center gap-2 mb-3">' +
            '<span class="badge-soft badge-featured"><i class="fas fa-star"></i>Featured Launch</span>' +
            '<span class="badge-soft ' + statusClass + '">' + launch.status.abbrev + '</span>' +
          '</div>' +
          '<h3 class="featured-title">' + launch.name + '</h3>' +
          '<div class="d-flex flex-wrap align-items-center gap-4 mb-3">' +
            '<span class="launch-line mb-0"><i class="fas fa-building"></i>' + launch.launch_service_provider.name + '</span>' +
            '<span class="launch-line mb-0"><i class="fas fa-rocket"></i>' + launch.rocket.configuration.name + '</span>' +
          '</div>' +
          '<div class="countdown-box">' +
            '<i class="fas fa-clock fa-lg icon-blue"></i>' +
            '<div>' +
              '<p class="countdown-number">' + daysUntil(launch.net) + '</p>' +
              '<p class="countdown-label">Days Until Launch</p>' +
            '</div>' +
          '</div>' +
          '<div class="row g-3">' +
            buildFeaturedInfo("calendar", "Launch Date", formatLaunchDate(launch.net)) +
            buildFeaturedInfo("clock", "Launch Time", formatLaunchTime(launch)) +
            buildFeaturedInfo("map-marker-alt", "Location", launch.pad.name) +
            buildFeaturedInfo("globe", "Country", country) +
          '</div>' +
          '<p class="featured-text">' + launch.mission.description + '</p>' +
          '<button class="btn btn-primary launch-details-btn" data-index="0"><i class="fas fa-info-circle me-2"></i>View Full Details</button>' +
        '</div>' +
        '<div class="col-lg-5">' +
          '<img src="' + image + '" alt="' + launch.name + '" class="featured-image">' +
        '</div>' +
      '</div>' +
    '</div>';
}

function buildFeaturedInfo(icon, label, value) {
  return '<div class="col-6">' +
      '<div class="featured-info">' +
        '<p class="featured-info-label"><i class="fas fa-' + icon + ' me-1"></i>' + label + '</p>' +
        '<p class="featured-info-value">' + value + '</p>' +
      '</div>' +
    '</div>';
}

function buildLaunchCard(launch, index) {
  var imageHtml = '<i class="fas fa-rocket launch-image-icon"></i>';
  if (launch.image && launch.image.image_url) {
    imageHtml = '<img src="' + launch.image.image_url + '" alt="' + launch.name + '" class="launch-image">';
  }

  return '<div class="col-md-6 col-xl-4">' +
      '<div class="launch-card">' +
        '<div class="launch-image-box">' +
          imageHtml +
          '<span class="launch-status ' + getStatusClass(launch.status.abbrev) + '">' + launch.status.abbrev + '</span>' +
        '</div>' +
        '<div class="launch-body">' +
          '<h4 class="launch-name">' + launch.name + '</h4>' +
          '<p class="launch-provider"><i class="fas fa-building me-1"></i>' + launch.launch_service_provider.name + '</p>' +
          '<div class="launch-line"><i class="fas fa-calendar"></i><span>' + formatLaunchDate(launch.net) + '</span></div>' +
          '<div class="launch-line"><i class="fas fa-clock"></i><span>' + formatLaunchTime(launch) + '</span></div>' +
          '<div class="launch-line"><i class="fas fa-rocket"></i><span>' + launch.rocket.configuration.name + '</span></div>' +
          '<div class="launch-line"><i class="fas fa-map-marker-alt"></i><span>' + launch.pad.location.name + '</span></div>' +
          '<div class="d-flex gap-2 mt-3">' +
            '<button class="btn btn-dark flex-grow-1 launch-details-btn" data-index="' + index + '">Details</button>' +
            '<button class="btn btn-icon launch-heart-btn"><i class="far fa-heart"></i></button>' +
          '</div>' +
        '</div>' +
      '</div>' +
    '</div>';
}

function getStatusClass(abbrev) {
  if (abbrev === "Go" || abbrev === "Success") {
    return "badge-go";
  }
  if (abbrev === "TBC") {
    return "badge-tbc";
  }
  return "badge-tbd";
}

function toggleHeart() {
  this.classList.toggle("active");
}

function openLaunchDetails() {
  var index = parseInt(this.getAttribute("data-index"), 10);
  var launch = launches[index];
  if (!launch) {
    return;
  }
  var country = launch.pad.country ? launch.pad.country.name : "Unknown";
  var missionType = launch.mission.type ? launch.mission.type : "Unknown";
  var orbit = launch.mission.orbit ? launch.mission.orbit.name : "Unknown";

  document.getElementById("launch-modal-title").innerHTML = launch.name;
  document.getElementById("launch-modal-body").innerHTML =
      '<p>' + launch.mission.description + '</p>' +
      '<div class="info-row"><span class="modal-label">Status</span><span class="info-value">' + launch.status.name + '</span></div>' +
      '<div class="info-row"><span class="modal-label">Provider</span><span class="info-value">' + launch.launch_service_provider.name + '</span></div>' +
      '<div class="info-row"><span class="modal-label">Rocket</span><span class="info-value">' + launch.rocket.configuration.full_name + '</span></div>' +
      '<div class="info-row"><span class="modal-label">Mission Type</span><span class="info-value">' + missionType + '</span></div>' +
      '<div class="info-row"><span class="modal-label">Orbit</span><span class="info-value">' + orbit + '</span></div>' +
      '<div class="info-row"><span class="modal-label">Launch Date</span><span class="info-value">' + formatLaunchDate(launch.net) + '</span></div>' +
      '<div class="info-row"><span class="modal-label">Launch Time</span><span class="info-value">' + formatLaunchTime(launch) + '</span></div>' +
      '<div class="info-row"><span class="modal-label">Pad</span><span class="info-value">' + launch.pad.name + '</span></div>' +
      '<div class="info-row"><span class="modal-label">Location</span><span class="info-value">' + launch.pad.location.name + '</span></div>' +
      '<div class="info-row"><span class="modal-label">Country</span><span class="info-value">' + country + '</span></div>';
  launchModal.show();
}

function formatLaunchDate(dateText) {
  if (!dateText) {
    return "TBD";
  }
  var date = new Date(dateText);
  return MONTHS_SHORT[date.getUTCMonth()] + " " + date.getUTCDate() + ", " + date.getUTCFullYear();
}

function formatLaunchTime(launch) {
  if (!launch.net) {
    return "TBD";
  }
  if (launch.net_precision && launch.net_precision.abbrev !== "MIN" && launch.net_precision.abbrev !== "SEC") {
    return "TBD";
  }
  var date = new Date(launch.net);
  return twoDigits(date.getUTCHours()) + ":" + twoDigits(date.getUTCMinutes()) + " UTC";
}

function daysUntil(dateText) {
  if (!dateText) {
    return 0;
  }
  var launchDate = new Date(dateText);
  var now = new Date();
  var days = Math.ceil((launchDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  if (days < 0) {
    days = 0;
  }
  return days;
}

function loadPlanets() {
  fetch(PLANETS_URL)
    .then(function (response) {
      return response.json();
    })
    .then(function (data) {
      var list = [];
      for (var i = 0; i < data.bodies.length; i++) {
        if (data.bodies[i].isPlanet) {
          list.push(data.bodies[i]);
        }
      }
      list.sort(function (first, second) {
        return first.semimajorAxis - second.semimajorAxis;
      });
      planets = list;
      showPlanets(list);
    })
    .catch(function () {
      document.getElementById("planet-facts").innerHTML = '<li>Could not load the planets right now.</li>';
    });
}

function showPlanets(list) {
  for (var i = 0; i < list.length; i++) {
    var planet = list[i];
    var card = document.getElementById(planet.englishName.toLowerCase());
    if (!card) {
      continue;
    }
    card.getElementsByClassName("planet-distance")[0].innerHTML = (planet.semimajorAxis / AU_IN_KM).toFixed(2) + " AU";
    card.onclick = makePlanetClick(planet);
  }
  buildComparisonTable(list);
  for (var k = 0; k < list.length; k++) {
    if (list[k].englishName === "Earth") {
      showPlanetDetail(list[k]);
    }
  }
}

function makePlanetClick(planet) {
  return function () {
    showPlanetDetail(planet);
  };
}

function showPlanetDetail(planet) {
  currentPlanet = planet;
  var moonCount = planet.moons ? planet.moons.length : 0;

  document.getElementById("planet-detail-image").src = "imgs/" + planet.englishName.toLowerCase() + ".png";
  document.getElementById("planet-detail-image").alt = planet.englishName;
  document.getElementById("planet-detail-name").innerHTML = planet.englishName;
  document.getElementById("planet-detail-description").innerHTML = planet.description;

  document.getElementById("planet-distance").innerHTML = formatMillionKm(planet.semimajorAxis);
  document.getElementById("planet-radius").innerHTML = formatNumber(Math.round(planet.meanRadius)) + " km";
  document.getElementById("planet-mass").innerHTML = formatExponent(planet.mass.massValue, planet.mass.massExponent) + " kg";
  document.getElementById("planet-density").innerHTML = Number(planet.density).toFixed(2) + " g/cm³";
  document.getElementById("planet-orbital-period").innerHTML = formatOrbitalPeriod(planet.sideralOrbit);
  document.getElementById("planet-rotation").innerHTML = formatRotation(planet.sideralRotation);
  document.getElementById("planet-moons").innerHTML = moonCount;
  document.getElementById("planet-gravity").innerHTML = planet.gravity.toFixed(2) + " m/s²";

  document.getElementById("planet-discoverer").innerHTML = planet.discoveredBy ? planet.discoveredBy : "Unknown";
  document.getElementById("planet-discovery-date").innerHTML = planet.discoveryDate ? planet.discoveryDate : "Unknown";
  document.getElementById("planet-body-type").innerHTML = planet.bodyType;
  document.getElementById("planet-volume").innerHTML = formatExponent(planet.vol.volValue, planet.vol.volExponent) + " km³";

  document.getElementById("planet-perihelion").innerHTML = formatMillionKm(planet.perihelion);
  document.getElementById("planet-aphelion").innerHTML = formatMillionKm(planet.aphelion);
  document.getElementById("planet-eccentricity").innerHTML = planet.eccentricity;
  document.getElementById("planet-inclination").innerHTML = Number(planet.inclination).toFixed(2) + "°";
  document.getElementById("planet-axial-tilt").innerHTML = Number(planet.axialTilt).toFixed(2) + "°";
  document.getElementById("planet-temp").innerHTML = formatTemperature(planet.avgTemp);
  document.getElementById("planet-escape").innerHTML = formatEscape(planet.escape);

  var facts = document.getElementById("planet-facts");
  facts.innerHTML = "";
  var factsList = [
    "Type: " + planet.type,
    "Moons: " + moonCount,
    "Gravity: " + planet.gravity.toFixed(2) + " m/s²",
    "Average temperature: " + formatTemperature(planet.avgTemp)
  ];
  for (var i = 0; i < factsList.length; i++) {
    facts.innerHTML = facts.innerHTML + '<li><i class="fas fa-check"></i><span>' + factsList[i] + '</span></li>';
  }

  var cards = document.getElementsByClassName("planet-card");
  for (var j = 0; j < cards.length; j++) {
    cards[j].classList.remove("selected");
  }
  var selected = document.getElementById(planet.englishName.toLowerCase());
  if (selected) {
    selected.classList.add("selected");
  }
}

function formatNumber(value) {
  return value.toLocaleString("en-US");
}

function formatMillionKm(km) {
  if (!km && km !== 0) {
    return "Unknown";
  }
  return (km / 1000000).toFixed(1) + "M km";
}

function formatExponent(value, exponent) {
  return Number(value.toPrecision(3)) + " × 10<sup>" + exponent + "</sup>";
}

function formatTemperature(kelvin) {
  if (!kelvin) {
    return "Unknown";
  }
  return Math.round(kelvin - 273.15) + "°C";
}

function formatEscape(meters) {
  if (!meters) {
    return "Unknown";
  }
  return (meters / 1000).toFixed(1) + " km/s";
}

function formatOrbitalPeriod(days) {
  if (!days) {
    return "Unknown";
  }
  if (days >= 365) {
    return (days / 365.25).toFixed(2) + " years";
  }
  return days.toFixed(1) + " days";
}

function formatRotation(hours) {
  if (!hours) {
    return "Unknown";
  }
  var value = Math.abs(hours);
  if (value >= 48) {
    return (value / 24).toFixed(1) + " days";
  }
  return value.toFixed(1) + " hours";
}

function buildComparisonTable(list) {
  var html = "";
  for (var i = 0; i < list.length; i++) {
    var planet = list[i];
    var moonCount = planet.moons ? planet.moons.length : 0;
    var mass = (planet.mass.massValue * Math.pow(10, planet.mass.massExponent)) / (EARTH_MASS * Math.pow(10, 24));
    html = html +
      '<tr>' +
        '<td><div class="table-planet"><img src="imgs/' + planet.englishName.toLowerCase() + '.png" alt="' + planet.englishName + '">' + planet.englishName + '</div></td>' +
        '<td>' + (planet.semimajorAxis / AU_IN_KM).toFixed(2) + '</td>' +
        '<td>' + formatNumber(Math.round(planet.meanRadius * 2)) + '</td>' +
        '<td>' + mass.toFixed(3) + '</td>' +
        '<td>' + formatOrbitalPeriod(planet.sideralOrbit) + '</td>' +
        '<td>' + moonCount + '</td>' +
        '<td><span class="type-tag">' + planet.type + '</span></td>' +
      '</tr>';
  }
  document.getElementById("planet-comparison-tbody").innerHTML = html;
}

function openPlanetPage() {
  if (currentPlanet) {
    window.open("https://en.wikipedia.org/wiki/" + currentPlanet.englishName, "_blank");
  }
}
