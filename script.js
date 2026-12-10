const services = [
  { name: "Learning Portal", url: "service-1.json" },
  { name: "Library Catalogue", url: "service-2.json" },
  { name: "Wi-Fi Login", url: "service-3.json" },
  { name: "Student Dashboard", url: "service-4.json" },
  { name: "Email Service", url: "service-5.json" },
  { name: "Payment Service", url: "service-6.json" }
];

const serviceList = document.getElementById("serviceList");
const checkButton = document.getElementById("checkNow");
let checking = false;

function makeCards() {
  serviceList.innerHTML = "";

  services.forEach((service, index) => {
    serviceList.innerHTML += `
      <article class="service-card" id="card-${index}">
        <div class="card-top">
          <h3>${service.name}</h3>
          <span class="status" id="status-${index}">Waiting</span>
        </div>
        <div class="card-details">
          <span id="time-${index}">Response: --</span>
          <span id="attempt-${index}">Not checked</span>
        </div>
        <p class="card-message" id="message-${index}">Waiting for check...</p>
      </article>
    `;
  });
}

function updateCard(index, status, time, message, attemptText) {
  const card = document.getElementById("card-" + index);
  card.className = "service-card " + status;
  document.getElementById("status-" + index).textContent = status;
  document.getElementById("time-" + index).textContent =
    time === null ? "Response: --" : "Response: " + time + " ms";
  document.getElementById("message-" + index).textContent = message;
  document.getElementById("attempt-" + index).textContent = attemptText;
}

function wait(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function checkService(url) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 3000);
  const start = performance.now();

  try {
    const response = await fetch(url + "?time=" + Date.now(), {
      cache: "no-store",
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error("Service address not found");
    }

    const data = await response.json();
    const measuredTime = Math.round(performance.now() - start);
    const responseTime = Math.max(measuredTime, data.responseTime || 0);

    if (data.status === "down") {
      throw new Error("Service reported that it is down");
    }

    return {
      status: responseTime > 800 ? "slow" : "up",
      time: responseTime
    };
  } finally {
    clearTimeout(timer);
  }
}

async function checkWithRetry(service, index) {
  const delays = [1000, 2000, 4000];

  for (let attempt = 0; attempt <= 3; attempt++) {
    try {
      if (attempt > 0) {
        updateCard(index, "down", null, "Retrying service...", 
          "Retrying (" + attempt + "/3)");
      }

      const result = await checkService(service.url);
      updateCard(index, result.status, result.time,
        result.status === "slow" ? "Service is responding slowly." : "Service is working.",
        "Checked");
      return result;
    } catch (error) {
      if (attempt === 3) {
        updateCard(index, "down", null, error.name === "AbortError" ?
          "Request timed out after 3 seconds." : error.message, "Failed");
        throw error;
      }

      updateCard(index, "down", null, error.name === "AbortError" ?
        "Request timed out. Trying again..." : "Check failed. Trying again...",
        "Retrying (" + (attempt + 1) + "/3)");
      await wait(delays[attempt]);
    }
  }
}

function updateOverall(results) {
  let up = 0;
  let slow = 0;
  let down = 0;

  results.forEach(result => {
    if (result.status === "fulfilled") {
      if (result.value.status === "up") up++;
      else if (result.value.status === "slow") slow++;
      else down++;
    } else {
      down++;
    }
  });

  const total = services.length;
  const overall = document.getElementById("overallStatus");
  const message = document.getElementById("statusMessage");

  document.getElementById("upCount").textContent = up + " Up";
  document.getElementById("slowCount").textContent = slow + " Slow";
  document.getElementById("downCount").textContent = down + " Down";

  if (down === 0 && slow === 0) {
    overall.textContent = "All Systems Operational";
    message.textContent = "All " + total + " services are working.";
  } else if (down === total) {
    overall.textContent = "Major Outage";
    message.textContent = "All services need attention.";
  } else if (down > 0) {
    overall.textContent = "Partial Outage";
    message.textContent = "Some services are not working.";
  } else {
    overall.textContent = "Some Services Are Slow";
    message.textContent = "All services are responding, but some are slow.";
  }
}

async function checkAllServices() {
  if (checking) return;

  checking = true;
  checkButton.disabled = true;
  checkButton.textContent = "Checking...";

  services.forEach((service, index) => {
    updateCard(index, "", null, "Checking service...", "Checking");
  });

  const checks = services.map((service, index) =>
    checkWithRetry(service, index)
  );

  const results = await Promise.allSettled(checks);
  updateOverall(results);

  document.getElementById("lastChecked").textContent =
    "Last checked: " + new Date().toLocaleTimeString();

  checking = false;
  checkButton.disabled = false;
  checkButton.textContent = "Check now";
}

makeCards();
checkAllServices();
document.getElementById("checkNow").addEventListener("click", checkAllServices);

setInterval(() => {
  if (!checking) checkAllServices();
}, 30000);