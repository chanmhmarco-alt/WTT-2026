# Free City streets and Pocket

## Play

In LA28 Free City tap Map or press U. Use P for Phone. G still opens the garage, M still controls music and V opens the valley menu. Escape closes the active phone or map.

Drive west on Olympic Boulevard past NVIDIA and Apple Park. Cross Silicon Gate, turn left on Silicon Parkway and right onto Innovation Boulevard. The westbound signs lead to OpenAI, Anthropic, Google and the Hills in order. Pico Boulevard offers a second link from the south. Both roads use the original city coordinates to preserve the existing racing circuits and fast-travel stops.

Search a destination, tap View route, then Navigate. The solid purple line follows roads. Dashes connect a point to its nearest road. The walking distance is a straight-line estimate. It cannot route through buildings or around fences. Local roads changes routing costs, so some journeys still use a major road. Spoken cues need an installed local English voice.

## Phone

Tap **2048** beside the home screen page dots or choose **Arcade → Skyline 2048**. Swipe across the board or use the arrow buttons or keyboard. Each slide combines equal neighbours once. New tiles only appear after a valid move. Light all eleven towers by reaching 2048, then keep playing or start again. Undo restores the last move. Your round and the previous Number Fusion best score share the same browser profile. Clearing site data removes them.

Use the dots or swipe between two pages. The black pill opens settings. The lower white bar returns home. Camera saves frames and, where MediaRecorder is available, silent clips of up to 15 seconds in IndexedDB. Download keepers before clearing site storage. Notes, app preferences, local messages and chat history are stored in the browser profile. Simulated calls, receipts, purchases and mail do not contact real users or services.

The three assistant themes share the same local tools. Try the following queries.

- Directions to Google
- Which houses can I afford?
- Solve 2x^2-7x+3=0
- Differentiate x^3+2*x
- Integrate x^2
- Standard deviation 3 4 6 9
- Determinant 4 3 2 5
- What caused World War I?

The optional Install AI action fetches about 109 MB of static assets from the game host once. The language model runs on the device using WebAssembly and the Cache API on HTTPS or localhost. It generates short English text and may invent facts. It is not affiliated with any hosted assistant. Clearing site data removes the pack. Internet is needed to load the game itself. Browser storage and memory limits can prevent local inference. See assets/openworld_la/pocket/SOURCES.md.

## Development

- Run `python tools/check-skyline.py` for deterministic puzzle checks and touch input on the phone layout.

- Generate only the two new street assets with Blender 5.3.1 using `blender -b -t 4 -P tools/coast.py -- silicon address`.
- Street geometry and the navigation graph share coordinates in streets.js. The atlas, GPS overlay and local favourites live in navigator.js.
- Run `python tools/check-metro.py` with Playwright and Chromium installed. Pass --touch for a landscape touch context, --capture for screenshots or an https URL for a deployed test. Capture uses manually stepped game frames with post-processing off.
- Use `python tools/check-coast.py --touch` to check the earlier valley interactions and stored ownership. Both tests use disposable browser contexts. The road test applies throttle, steering and braking at fixed intervals against the static world collider. Other traffic is excluded.
