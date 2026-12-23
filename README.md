<div align="center">

# 🪷 Minecraft India 🪷

### *Explore. Travel. Farm. Build. Live.*

A voxel-inspired Indian exploration, travel and everyday-life sandbox

![Version](https://img.shields.io/badge/version-v1.33-FF9933?style=for-the-badge)
![Three.js](https://img.shields.io/badge/Three.js-WebGL-2E7D32?style=for-the-badge&logo=threedotjs&logoColor=white)
![Status](https://img.shields.io/badge/status-prototype-1A237E?style=for-the-badge)

[About](#-about) • [Features](#-features) • [Get Started](#-getting-started) • [Controls](#-controls) • [Regions](#-travel-and-regions) • [Farming](#-farming-and-animal-care) • [History](#-version-history)

</div>

---

## 🌄 About

**Minecraft India** is a personal game-development project by **Arshiya Sharma**. It blends block-style world building with Indian places, local markets, travel and daily life.

The goal is a world where you can do more than walk around: meet NPCs, shop, earn in-game rupees, travel between regions, craft, grow crops and complete missions.

<!-- Add screenshots here, for example:
<div align="center">
  <img src="screenshots/jammu.png" width="45%" alt="Jammu market">
  <img src="screenshots/kashmir.png" width="45%" alt="Dal Lake">
</div>
-->

## ✨ Features

| | |
|---|---|
| 🏛️ **Explore** | Heritage landmarks, markets, riverside viewpoints, Explorer Journal and map waypoints |
| 🚆 **Travel** | Simulated bus, train and flight booking with fares, seats and PNR-style tickets |
| 🏡 **Home life** | Cook, eat, sleep and use the fridge and wardrobe in your Jammu home |
| 🛍️ **Shopping** | Food, groceries and clothes, with a rupee wallet and fitting room |
| ⛏️ **Craft** | Mine blocks and make bundles, farm kits and supply packs |
| 🌾 **Farm** | Plant, water and harvest crops; care for cows and chickens |
| 🎯 **Missions** | Task Board and Journal challenges with in-game rewards |
| 🎨 **Customise** | Skin tone, hair, outfits, shoes and accessories |

## 🚀 Getting Started

**You need:** Node.js, npm and a modern browser with WebGL. VS Code is recommended.

1. Download or clone this repository.
2. Open a terminal in the folder that contains `package.json`.
3. Run:

```bash
npm install
npm run dev
```

4. Open the `localhost` URL shown in the terminal.

> 💡 If npm can't find `package.json`, move into the inner `minecraft-india` folder and run the commands again.

## 🎮 Controls

| Movement and building | Action |
|---|---|
| <kbd>W</kbd> <kbd>A</kbd> <kbd>S</kbd> <kbd>D</kbd> | Move, drive or sail |
| Mouse | Look around |
| Left / right click | Mine / place block |
| <kbd>1</kbd> to <kbd>5</kbd> | Select hotbar slot |
| <kbd>Space</kbd> / <kbd>Shift</kbd> | Jump / sprint |
| <kbd>V</kbd> | Toggle camera view |
| <kbd>Esc</kbd> | Release mouse or pause |

| World and panels | Action |
|---|---|
| <kbd>E</kbd> | Interact |
| <kbd>J</kbd> / <kbd>T</kbd> | Explorer Journal / Task Board |
| <kbd>M</kbd> or <kbd>K</kbd> | India Map |
| <kbd>C</kbd> | Character styling or Crafting Bench |
| <kbd>R</kbd> | Change weather |

| Farming | Action |
|---|---|
| <kbd>F</kbd> | Farm panel |
| <kbd>P</kbd> / <kbd>K</kbd> | Plant / water |
| <kbd>H</kbd> | Harvest, or return home |
| <kbd>G</kbd> / <kbd>N</kbd> | Feed animal / talk to farmer |

> Some keys are shared between systems. Follow the on-screen prompt.

## 🗺️ Travel and Regions

Open the map, search by state, capital or city, choose **TRAVEL HERE**, then pick bus, train or flight.

| Region | Highlights |
|---|---|
| 🏔️ **Jammu** | Raghunath Temple, Bahu Fort, Mansar Lake, Tawi riverside, food district |
| 🛕 **Punjab / Amritsar** | Golden Temple-inspired complex |
| 🏛️ **Delhi** | India Gate, Red Fort, Chandni Chowk-inspired district |
| 🏜️ **Rajasthan / Jaipur** | Hawa Mahal, Amber Fort, Pink City, desert safari |
| 🌲 **Himachal Pradesh** | Shimla Ridge, toy train, Manali market |
| 🛶 **Kashmir / Srinagar** | Dal Lake, houseboats, shikaras |
| 🌊 **Mumbai** | Marine Drive-inspired promenade, Gateway-style arch, street food |

Other states and union territories have named arrival hubs, with detailed environments planned.

## 🌾 Farming and Animal Care

1. Press <kbd>F</kbd> and buy seed packets.
2. Find open ground and press <kbd>P</kbd> to plant.
3. Press <kbd>K</kbd> to water when prompted.
4. Harvest mature crops nearby with <kbd>H</kbd>.
5. Visit the paddock: <kbd>N</kbd> for farmer tips, <kbd>G</kbd> to feed animals.
6. Collect milk and eggs, and sell eligible goods for rupees.

## 🧩 Known Limitations

- This is an evolving prototype, not a finished commercial game.
- Places are stylised interpretations, and the atlas is not an accurate boundary map.
- Travel, tickets and fares are simulated and connect to no real service.
- NPCs, farming and the economy are simplified.
- Some progress may not survive a browser reload.
- Not every feature has been fully playtested in the browser.

## 📜 Version History

<details>
<summary><b>v1.27 to v1.33: Crafting, farming and village life</b></summary>

- **v1.33:** Fixed train window camera clipping
- **v1.31:** Village paddock, farmer, cows, chickens and animal goods
- **v1.29:** Physical soil patches and visible crop growth
- **v1.27:** Crafting Bench and resource loop

</details>

<details>
<summary><b>v1.20 to v1.26: City glow-up, missions and Mumbai</b></summary>

- **v1.26:** HUD and world polish
- **v1.25:** Mumbai coastal adventure
- **v1.24:** New welcome screen
- **v1.23:** Visual polish, first-person default
- **v1.22:** Task Board
- **v1.21:** Claimable Journal missions
- **v1.20:** Jammu heritage bazaar and Tawi riverside

</details>

<details>
<summary><b>v1.12 to v1.19: Daily life, avatar and India Map</b></summary>

- **v1.19:** Searchable national map and destinations
- **v1.18:** Home, wardrobe and avatar polish
- **v1.17:** Visible avatar and customisation
- **v1.16:** Cozy bedroom and sleep animation
- **v1.15:** Startup crash fix
- **v1.14:** Shopping street, fitting room and entry fix
- **v1.13:** Grocery, boutique and shopkeeper chats
- **v1.12:** Traffic, pedestrians, cooking and sleeping

</details>

<details>
<summary><b>v1.4 to v1.11: Travel network, home and food</b></summary>

- **v1.11:** Soundtrack, thirst meter, café and vendor shifts
- **v1.10:** Live waypoint tracking
- **v1.9:** Jammu map and rupee wallet
- **v1.8:** Rajma-chawal stall and flight cabin polish
- **v1.7:** Flight camera and Go Home
- **v1.6:** India Atlas and visual refresh
- **v1.5:** Jammu home and scenic journeys
- **v1.4:** India travel network

</details>

## 🤝 Contributing and Updates

This is a personal, evolving project, tracked through versioned releases and Git commits.

```bash
git status
git add .
git commit -m "Describe the feature or fix"
git push
```

Keep the `.git` folder when replacing project files, so your history is preserved.

---

<div align="center">

**Made with curiosity, creativity and a love for exploring India 🇮🇳**

*by Arshiya Sharma*

<sub>An independent fan-inspired project. Not affiliated with or endorsed by Mojang or Microsoft.</sub>

</div>
