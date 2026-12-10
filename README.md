# StatusPulse – Service Health Monitor

A simple HTML, CSS and JavaScript project for checking university IT services.

## Features

- Checks six services in parallel using `Promise.allSettled()`.
- Reads five service JSON files.
- Uses one intentionally missing address (`service-6.json`) to show an outage.
- Stops each request after 3 seconds with `AbortController`.
- Retries failed checks after 1, 2 and 4 seconds.
- Shows green (Up), amber (Slow) and red (Down) service cards.
- Shows the overall status and last-checked time.
- Refreshes every 30 seconds without overlapping check rounds.
- Includes a manual **Check now** button.

## Run the project

1. Download or clone this repository.
2. Open the folder in Visual Studio Code.
3. Install the Live Server extension if needed.
4. Right-click `index.html` and choose **Open with Live Server**.

Use a local web server because browsers may block JSON fetch requests when the page is opened directly as a file.

## Test services

- `service-1.json`, `service-2.json` and `service-4.json`: Up.
- `service-3.json`: Down (test outage).
- `service-5.json`: Slow (1200 ms).
- `service-6.json`: Intentionally missing address (test outage).

To make Wi-Fi Login available, change its JSON status from `down` to `up`.
To remove the missing-service test, add a valid `service-6.json` file.

## Technologies

HTML, CSS, JavaScript, Fetch API, Promises, AbortController and Performance API.
