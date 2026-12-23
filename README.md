# Minecraft India by Arshiya Sharma — v1.4 India Travel Network

## New connected destinations
- Delhi: India Gate, Red Fort and Chandni Chowk.
- Rajasthan: Jaipur Pink City, Hawa Mahal, Amber Fort and a Thar desert safari camp.
- Himachal Pradesh: pine forests, Shimla Ridge, a toy-train station/track and Manali market.
- Kashmir: Dal Lake, houseboats, shikara boats and a mountain backdrop.
- The new districts are connected by scenic road spurs. Drive your personal jeep to explore them.
- The location HUD updates as you move through the new districts.
- New destinations are added to the Explorer Journal.
- A national ticket counter network is available in all six regions.
- Book buses, trains or flights between Jammu, Punjab/Amritsar, Delhi, Rajasthan/Jaipur, Himachal/Shimla and Kashmir/Srinagar.
- Tickets include route-specific station names, fares, seats and PNRs.
- Passenger camera follows the route direction while procedural fields, trees and village homes move past the windows during each trip. The flight cabin rises into a higher cruising view.

## Existing features retained
Jammu, Mansar Lake boat ride, Punjab/Amritsar, Golden Temple complex, airport check-in/security/boarding pass, expanded multi-region simulated flight experience, weather, birds, clouds, construction sites and explorer journal.

## Run
Extract, open in VS Code, run `npm install`, then `npm run dev`.
Controls: WASD move/drive/sail; mouse look; E interact; Space jump; Shift sprint; J journal; R weather; Esc release mouse.

Travel is a game simulation, not a real booking system. Regional attractions are voxel-inspired interpretations.

## v1.5 — Home & scenic journeys
- Travel journey status is now a compact transparent HUD; it no longer blurs or covers the 3D world.
- Passenger camera follows the route direction, with moving roadside scenery placed along each route.
- Added a furnished personal Jammu home with an openable front door, living room, kitchen, fridge, stove/counter, bedroom and bed.
- Press E near the front door to open/close it; walk inside. Press E near the fridge to open/close it, near the kitchen counter to eat, and near the bed to sleep and restore health/hunger.
- Home is located west of the Jammu spawn area. Look for the home interaction prompt as you approach.

Note: This is a game simulation. The travel scenery and ticketing are stylized, not real-world navigation or live transport services.


## v1.6 — India Atlas & visual refresh
- Added an India Atlas panel, opened with the 🇮🇳 button or M key.
- Six currently playable regions can be selected from the atlas and sent to the existing travel booking flow.
- Added a national state/UT catalogue: 28 states plus Delhi, Jammu & Kashmir and Ladakh. Regions not yet built are clearly marked Coming Soon.
- Added regional identity cards with food, festival and landscape highlights for the six playable destinations.
- Refreshed the atlas with a warm heritage-inspired green, ivory and gold visual theme and responsive layouts.
- The atlas illustration is a decorative preview, not an accurate geographic state-boundary map. Detailed state borders and additional playable regions remain future work.


## v1.7 — Flight camera & quick home
- Flight passenger camera now stays anchored to the aircraft while mouse-look changes the view direction independently. Look left/right/up/down during flight.
- Added procedural 3D cloud clusters around the flight route, plus moving aerial scenery below.
- Kept the travel HUD transparent and non-blocking so it does not cover the world.
- Added a persistent GO HOME button and H keyboard shortcut to return directly to the player's Jammu home spawn.
- Flight camera look-around is designed for mouse pointer lock; click the game canvas if the browser has released mouse capture.


## v1.8 — Jammu food stop & flight cabin polish
- Added a stylized, walk-up Sharma Ji Baggar Wale rajma-chawal stall inspired by the real Jammu eatery listed at Main Jewel Chowk / Prem Nagar, Jammu.
- Added a serving counter, steaming-pot props, menu sign, seller NPC and three customer NPCs. Press E near the stall to order a plate and restore hunger.
- Added an aircraft passenger-window frame, visible wing section, cloud layers at varied heights and city blocks that appear during the landing approach.
- Repositioned Atlas and Go Home controls to the bottom corners so they no longer cover the region/time/discovery HUD.
- This is an in-game interpretation of a real place; it is not an exact architectural replica.


## v1.9 — Jammu map, food waypoints and rupee wallet
- Added a Jammu schematic map (K key / JAMMU MAP button) with pins for the home, food shops, Raghunath Temple, Bahu Fort, Mansar Lake and ticket counter.
- Added waypoint selection and distance estimates to help players find specific places.
- Added a wallet starting at ₹1,500 and a visible rupee balance.
- Added purchase menus for Sharma Hotel Baggar Wale, Pandit Kaladi Kulcha and a chai/snack counter. Buying deducts rupees, adds the item to the food bag and restores hunger where applicable.
- Real-world shop names and neighbourhood cues are based on public listings; in-game coordinates, menu items and prices are fictionalized for gameplay and the map is schematic, not a surveyed navigation map.


## v1.10 — Live waypoint tracking
- Selected Jammu map waypoints now recalculate every game frame using the player's current camera position.
- Distance updates continuously while walking, running, driving, and after teleporting; no need to reopen the map.
- Waypoint HUD now shows approximate compass direction and switches to YOU'RE HERE within three blocks.
- Tracking runs even when the mouse pointer is temporarily unlocked.


## v1.11 — Jammu Lifestyle & Café
- Added original procedural ambient soundtrack using Web Audio, with a MUSIC ON/OFF control. Audio begins only after the player presses the control.
- Starting wallet increased to ₹2,500; balance remains visible.
- Added thirst meter and drink purchases (water, lassi, nimbu pani) that restore thirst; food restores hunger.
- Added one-time vendor-help shifts at each food stall, earning ₹100 per stall.
- Added café benches, tables, decorative planters and warm lantern lighting near the food counters.
- Press E near seats to sit; press E again to stand. Nearby shop and seating prompts now show the E interaction.
- Expanded menu styling with a warmer heritage café palette and updated interaction hint.
- The soundtrack is original procedural ambient audio, not a recording of a copyrighted song.


## v1.12 — Jammu Daily Life & Spacious Market
- Focused this release on Jammu only; no additional states or destinations were added.
- Expanded the food district with a broad paved pedestrian promenade, separate main road, curbs, sidewalks, road markings and tree-lined open space.
- Added three moving traffic cars with visible wheels, cabins and headlights.
- Added market pedestrians and two café customers; some tables are occupied while other seats remain available.
- Added a meal picker in the home kitchen: select Rajma Chawal, Kaladi Kulcha, Paneer Paratha or Vegetable Pulao.
- Added visible player-character cooking and eating sequences with a short cinematic camera view, food/plate visuals and hunger restoration.
- Bed interaction now visibly places the character lying on the bed for a sleep sequence; the camera frames the character, and E can wake the character early.
- Buying prepared food at stalls triggers a visible steam/food preparation effect.
- Interactions continue to use E for nearby usable objects. The market road, traffic and people are stylized game simulations, not real traffic/navigation data.


## v1.13 — Jammu Market Life & HUD Spacing
- Fixed the top-right HUD collision shown in the user screenshot. Wallet, Jammu Map and Music controls now occupy separate vertical positions with compact mobile/small-height breakpoints.
- Added shopkeeper conversation panels for the rajma, kaladi kulcha, chai, grocery and clothing stores. Press E near a shopkeeper to talk, then browse the shop.
- Added Dogra Daily Needs grocery store with milk, apples, atta, rice, tea leaves and household soap.
- Added Pahadi Threads Boutique with cotton kurtas, phulkari dupattas, winter shawls, sneakers and jackets.
- Store purchases deduct rupees and add items to the player's general shopping inventory; food purchases also remain in the food bag.
- Added both new shops to the Jammu map as selectable waypoints.
- Existing food stall purchase steam/food visuals remain in place. Store prices and goods are fictional gameplay content.


## v1.14 — Enter World Fix & Jammu Shopping Street
- Added an early, robust start-screen activation handler for the ENTER THE WORLD button, with click, touch and keyboard activation. The handler is registered immediately after DOM references, before the rest of world initialization.
- Raised the start-screen stacking order and explicitly enabled pointer events on the panel and button so HUD controls cannot cover the start action.
- Constrained the app to the viewport and added responsive right-edge bounds for the wallet, Jammu map and music controls.
- Added visible grocery produce shelves and colourful clothing display rails in the Jammu market.
- Added three animated shoppers carrying visible shopping bags.
- Added a fitting-room cubicle with curtain and sign beside the clothing boutique. Press E nearby to open the fitting-room panel and wear clothing items already purchased.
- Clothing changes update the player avatar's outfit material for visible third-person scenes.


## v1.15 — Startup Runtime Crash Fix
- Fixed the ReferenceError from the ENTER THE WORLD handler by moving `started` and `locked` state declarations above the handler.
- Fixed a separate startup crash in the café customer builder: it referenced `avatarHair` and `homeMats` before those later-declared constants were initialized. Café customers now use local materials created inside their builder.
- This second startup crash prevented the Three.js world from finishing initialization, which explains the blank dark-green scene after the start button was clicked.
- Kept the start screen activation handlers and all v1.14 Jammu shopping content.


## v1.16 — Cozy Bedroom & Natural Sleep Pose
- Rebuilt the sleep animation so the avatar lies lengthwise along the bed instead of being rotated awkwardly sideways.
- Aligned the character's head with the pillow, relaxed the arms beside the body, and positioned the legs naturally on the mattress.
- Added a soft blue quilt and folded cream blanket edge so the sleeping pose reads clearly.
- Added subtle breathing animation and floating sleep lettering during the sleep sequence.
- Improved the sleep camera framing and added a reusable avatar-pose reset for waking early or after the sleep timer.
- Added a soft bedroom rug and small bedside book/clock details for a warmer room.


## v1.17 — Visible Avatar & Character Customization
- Added a visible third-person block avatar while exploring on foot.
- Press V to toggle between third-person and first-person camera modes.
- Added a Character button and C shortcut to open the avatar customization panel.
- Added instant skin tone, hair, top and bottom colour controls.
- Added Classic, Sunshine, Lavender and Forest outfit presets.
- Avatar visibility is suppressed during vehicle, boat, flight/train/bus travel and seated states so it does not appear detached from the player.
- The character remains visible for normal walking exploration and uses the existing block-style body model.


## v1.18 — Jammu Home, Wardrobe & Avatar Polish
- Added hairstyle choices: classic crop, long hair, bun and side fringe.
- Added shoe choices: sneakers, boots and sandals.
- Added accessories: glasses, scarf and cap.
- Added simple facial details to make the block avatar more expressive.
- Added a wardrobe cabinet and mirror in the bedroom; interact nearby with E, or press C anywhere.
- Improved the bedroom sleep pose, bed framing, blanket placement and wake-up restoration. Interact near the bed with E; press E again to wake early.
- Improved third-person avatar ground placement by sampling terrain at the avatar's own position, reducing hillside clipping/sinking.
- Added subtle walking arm/leg movement when moving on foot.
- Made kitchen interaction more forgiving: approach the fridge and press E to open it; approach the counter/stove and press E to choose a meal and cook.
- Added kitchen details including burners, jars, shelf and warm light.
- Added home interaction guidance for bed, wardrobe and kitchen.

## Controls for this update
- H: teleport to your home
- E near the bed: sleep / wake
- E near wardrobe: open avatar styling
- C: open avatar styling anywhere
- E near fridge: open / close fridge
- E near kitchen counter: choose a meal and cook


## v1.19 — India Map & National Destinations
- Replaced the Jammu-only map action with a national India Map.
- Added a searchable destination atlas listing all 28 states and 8 union territories, plus Jammu as the starting city.
- Every state/UT can be selected with its capital and a featured city.
- Expanded the national travel network so the existing ticket system supports routes to every listed destination by bus, train or flight.
- Added named arrival plazas with signboards for the 31 additional state/UT destinations.
- The six existing regions (Jammu, Punjab, Delhi, Rajasthan, Himachal and Kashmir) retain their custom environments; other states/UTs currently have their own named arrival hubs and are planned for deeper regional environments in later updates.
- Added search by state, capital or featured city.
- Changed the HUD map control to MAP; M and K both open the national map.
- Improved avatar framing: reduced its on-screen scale and moved it farther ahead so more of the full block character is visible while exploring.

## v1.19 controls
- M or K / MAP button: open the national India Map
- Search a state, capital or city, select it, then choose TRAVEL HERE
- Select bus, train or flight, buy a ticket and board


## v1.20 — Jammu City Glow-up
- Added a Dogra-inspired heritage bazaar gateway and illuminated pedestrian promenade.
- Added warm street lanterns, flower planters, a central chowk fountain and shaded tea pergola.
- Added a Tawi riverside viewpoint with stepped ghat, railings and warm evening lighting.
- Added extra market pedestrians and shoppers along the wider walking routes.
- Added new Jammu map waypoints and journal challenges for the new places.
- Refined the Jammu map, food-shop and toast UI styling with warmer heritage colours.
- Kept the national India map and existing ticket travel system intact.


## v1.21 — Jammu Explorer Missions & Rewards
- Explorer Journal challenges can now be claimed after completion.
- Each completed mission awards ₹175 in-game money once.
- Claim buttons prevent duplicate payouts and update the displayed money balance.
- Existing v1.20 Jammu environment, national map, travel, home and gameplay preserved.

## Commit this update
`git add .`
`git commit -m "Add explorer mission rewards"`
`git push`


## v1.22 — Task Board & First-Person Cleanup

- Added a dedicated Task Board (press **T** or use the 📋 Task Board HUD button).
- Added five mission goals with live completion checks and one-time cash rewards: Jammu heritage, shopkeeper job, Mansar Lake boat ride, Punjab/Golden Temple trip, and landmark collection.
- Claiming a completed task adds its reward to the wallet and updates the task board.
- Removed the visible player avatar from the game view to avoid character-rendering glitches; the game now stays in first-person.
- Kept the existing Explorer Journal and mission rewards.

Suggested Git commit: `Add task board missions and hide glitchy player avatar`


## v1.23 — Visual polish & first-person default

- Refined the HUD, hotbar, toast messages, start screen and panels with a calmer premium glass/heritage palette, softer borders, spacing and shadows.
- First-person view is now the default so the glitch-prone avatar is not visible while exploring. Press V if you want to switch view later.
- Existing task board, mission rewards and gameplay remain in place.

Run `npm install` then `npm run dev`.


## v1.24 — Welcome screen visual polish
- Reworked the opening screen into a clean, responsive four-card feature layout with clear Explore, Adventure, Travel and Local Life sections.
- Added richer card surfaces, restrained heritage colors, better spacing and a full-width enter button.
- This update focuses on the front-end welcome/menu presentation; existing gameplay systems are retained.

## v1.25 — Mumbai Coastal Adventure
- Added Maharashtra/Mumbai as a detailed destination in the national travel network (Mumbai Central arrival).
- Built a new coastal Mumbai-inspired district with Marine Drive promenade, blue sea edge, waterfront lamps, skyline towers, street-front shops and a Gateway of India-inspired arch landmark.
- Added discoverable landmarks and Explorer Journal missions for the Gateway of India, Marine Drive and Mumbai Street Food Lane.
- Maharashtra is now marked as a playable featured world in the India Atlas.
- Jaipur's existing Hawa Mahal, Amber Fort, Pink City Bazaar and desert safari environments remain in place.
- This is a stylized voxel-inspired game environment, not an exact geographic or architectural replica.

Suggested Git commit: `Add playable Mumbai coastal district and missions`

## v1.26 — Authentic World & HUD Polish
- Refined the in-game HUD with a consistent glass-panel style, improved spacing, smaller visual footprint and more readable hierarchy.
- Tightened region, clock, discoveries and travel hint badges so they feel like one interface instead of scattered boxes.
- Refined hotbar slots, crosshair, toast and game panels for a more polished adventure-game presentation.
- Added responsive layout refinements for smaller screens while preserving existing gameplay, maps, travel, missions and the Mumbai expansion.
- Based on v1.25 Mumbai Adventure Expansion.

## v1.27 — Sandbox Crafting & Resource Loop
- Added a Crafting Bench panel (press `C`) with resource-based recipes.
- Mine existing world blocks and use collected wood, stone, grass and brick to craft Plank Bundles, Brick Bundles, a Farm Starter Kit, Crafting Bench and Explorer Supply Pack.
- Crafting consumes materials, adds crafted items to the player's inventory, updates the hotbar/material display and shows a crafting confirmation.
- Keeps existing world, travel, missions, HUD polish and game interactions intact.
- Validation: JavaScript syntax and ZIP archive integrity checked; no live browser playtest performed.

## v1.29 — Physical Farming in the World
- Added visible soil patches as Three.js world objects placed a few blocks in front of the player.
- Buy 3 seed packets for ₹150 from the Farm panel (`F`), then press `P` while looking toward a clear spot to plant a visible patch in the world.
- Planted crops visually progress through seedling, growing and mature stages over time.
- Walk within 4 blocks of a mature patch and press `H` to harvest 5 crops and earn 100 XP.
- Farm panel now explains the physical farming controls. Existing panel-based goals and crop selling remain available.
- Validation: JavaScript syntax and ZIP archive integrity checked; no live browser playtest performed.

## v1.31 — Living Village & Animal Life
- Added a small Jammu village farm paddock with a farmhouse/shed, fenced enclosure and water trough.
- Added visible roaming cows and chickens with simple wandering movement.
- Added a farmer NPC; press N nearby for a welcome reward and farming guidance.
- Feed nearby animals with G using one crop or seed; cows provide milk goods and chickens provide egg goods.
- Farm panel tracks animal goods, and the existing sell-harvest action also sells animal goods for rupees.
- Controls: F farm panel, P plant, K water, H harvest, G feed nearby animal, N talk to farmer.
- Note: These are stylized prototype game systems; persistence across browser reloads and full animal care simulation are not implemented yet.

## v1.33 — Train window camera clipping fix
- Hides the opaque train mesh during the simulated passenger journey so the camera cannot get trapped inside dark interior geometry.
- Moves the train passenger camera to a side-window viewpoint, slightly elevated and angled forward across the scenery.
- Restores the train model after arrival.
- JavaScript syntax checked; live browser playtest not performed.


## v1.34 — Dedicated Railway Corridor
- Train journey temporarily hides the normal city scene and uses a separate railway corridor.
- Continuous rails, sleepers, ballast and a green land corridor remain fixed along the route.
- Trackside fields, small village houses and trees add countryside scenery.
- Only the train advances along the track; the track no longer moves with the train.
- The normal world visibility is restored after arrival.

## v1.35 — Living Village Farming Guide
- Reworked the Farm panel into a clear step-by-step in-game tutorial explaining where to get seeds, how to plant, water, grow, harvest and sell crops.
- Explains the Jammu village farmer NPC: press N near the turbaned farmer beside the fenced farm for starter rupees and seed packets.
- Added a visible seed-packet prop effect when planting in the world, plus a confirmation message that points players to watering and harvesting controls.
- Added a warm, readable tutorial panel style that matches the game's village-life theme.
- Preserves the existing physical crop beds, growth stages, animals, crafting, travel and railway systems.
- Validation: JavaScript syntax and ZIP archive integrity checked; no live browser playtest performed.

Suggested Git commit: `Add living village farming guide and planting feedback`


## v1.36 — Jammu Village Jobs & Economy

- Added a styled Village Cooperative work board, opened with **B** during gameplay.
- Three local delivery contracts: bazaar produce, dairy goods, and a larger mixed farm order.
- Contracts require the right farm inventory, consume delivered stock, and pay in-game rupees plus farming XP.
- The board shows stock requirements, ready/in-progress state, completed orders, and rewards. Use **F** for farm inventory and **B** for the job board.
- This is a compact gameplay prototype; orders are managed through the board UI rather than a fully voiced/animated shopkeeper scene. Progress may reset on reload.


## v1.37 — Live Jammu Explorer Map & Paddock Finder

- Added a live top-down Jammu Valley map overlay, toggled with **M**.
- Blue marker shows your current position; golden cow marker points to the animal paddock/farm shed at world coordinates X 82, Z 28.
- Live distance and compass bearing update while you move, with a stylized route and visual map legend.
- Paddock landmarks: small farmhouse/shed, wooden fenced enclosure, and blue water trough. Use **G** while close to a cow or chicken to feed it (requires a crop or seed in stock).
- Map is a schematic navigation aid for this prototype—not a full rendered satellite/road map.

## v1.38 — Live Map M-Key Hotfix
- Fixed the M-key action so it opens a dedicated Jammu live wayfinder overlay instead of the India travel atlas.
- Map overlay is toggled by M or the close button and does not pause the Three.js render loop.
- Live blue player marker, gold paddock/cow marker, approximate block distance and compass direction update during gameplay.
- Schematic map is a guide rather than a GPS-accurate street map.


## v1.39 — Permanent Paddock Waypoint HUD
- Added an always-visible live waypoint panel in normal gameplay so you do not need to repeatedly open the M map.
- Direction arrow, compass bearing and distance to village paddock (world target X 82, Z 28) refresh continuously.
- Panel changes styling when you are within five blocks of the paddock.
- Press M for the full schematic live map when needed.
- Validation: JavaScript syntax and ZIP integrity checked; browser gameplay not independently play-tested.


## v1.41 — World Rendering Recovery
- Restored the known-good v1.39 world rendering/gameplay source after the v1.40 animal-model replacement caused a blank-looking world in the user's screenshot.
- Preserves the permanent paddock waypoint HUD and full M live map from v1.39.
- Reverts the experimental v1.40 cow/chicken model code for stability; this release prioritizes restoring the world over new animal visuals.
- Validation: ZIP integrity checked. Browser playtest not available here.
