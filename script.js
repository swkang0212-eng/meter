const form = document.getElementById("routeForm");
const originInput = document.getElementById("origin");
const destinationInput = document.getElementById("destination");
const resultSection = document.getElementById("result");
const originName = document.getElementById("originName");
const destinationName = document.getElementById("destinationName");
const distanceText = document.getElementById("distanceText");
const mapLink = document.getElementById("mapLink");
const message = document.getElementById("message");

const NOMINATIM_BASE = "https://nominatim.openstreetmap.org/search";

async function geocode(query) {
  const url = new URL(NOMINATIM_BASE);
  url.searchParams.set("q", query);
  url.searchParams.set("format", "json");
  url.searchParams.set("addressdetails", "0");
  url.searchParams.set("limit", "1");
  url.searchParams.set("countrycodes", "kr");

  const response = await fetch(url.toString(), {
    headers: {
      "Accept-Language": "ko"
    }
  });

  if (!response.ok) {
    throw new Error("위치 조회에 실패했습니다.");
  }

  const results = await response.json();
  if (!results.length) {
    return null;
  }

  return {
    name: results[0].display_name,
    lat: Number(results[0].lat),
    lon: Number(results[0].lon)
  };
}

function getDistanceKm(from, to) {
  const rad = Math.PI / 180;
  const dLat = (to.lat - from.lat) * rad;
  const dLon = (to.lon - from.lon) * rad;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(from.lat * rad) * Math.cos(to.lat * rad) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const earthRadius = 6371;
  return earthRadius * c;
}

function updateResult(origin, destination, km) {
  originName.textContent = origin.name;
  destinationName.textContent = destination.name;
  distanceText.textContent = `${km.toFixed(2)} km`;
  mapLink.href = `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${origin.lat}%2C${origin.lon}%3B${destination.lat}%2C${destination.lon}`;
  resultSection.classList.remove("hidden");
}

function showMessage(text, isError = true) {
  message.textContent = text;
  message.style.color = isError ? "#b91c1c" : "#065f46";
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const originQuery = originInput.value.trim();
  const destinationQuery = destinationInput.value.trim();
  if (!originQuery || !destinationQuery) {
    showMessage("출발지와 도착지를 모두 입력해주세요.");
    return;
  }

  resultSection.classList.add("hidden");
  showMessage("위치 조회 중입니다...", false);

  try {
    const [origin, destination] = await Promise.all([
      geocode(originQuery),
      geocode(destinationQuery)
    ]);

    if (!origin) {
      throw new Error("출발지를 찾을 수 없습니다. 다른 이름으로 다시 시도해주세요.");
    }
    if (!destination) {
      throw new Error("도착지를 찾을 수 없습니다. 다른 이름으로 다시 시도해주세요.");
    }

    const distanceKm = getDistanceKm(origin, destination);
    updateResult(origin, destination, distanceKm);
    showMessage("거리 계산이 완료되었습니다.", false);
  } catch (error) {
    resultSection.classList.add("hidden");
    showMessage(error.message || "실행 중 오류가 발생했습니다.");
  }
});
