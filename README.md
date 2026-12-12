<div align="center">

# ✦ HomeSync

### Smart Home Automation System

**OOP Hackathon · Problem 29**

An interactive website for our Java smart home project. Control devices, run scenes,
undo any action and watch the energy meter update as you go.

[![Live site](https://img.shields.io/badge/Live_site-Open_HomeSync-1a1a1a?style=for-the-badge)](https://sudeep03042008.github.io/smart-home-website/)
[![Slides](https://img.shields.io/badge/Slides-PPT_repo-e7b77a?style=for-the-badge)](https://github.com/sudeep03042008/smart-home-ppt)

![HTML](https://img.shields.io/badge/HTML5-E34F26?logo=html5&logoColor=white)
![CSS](https://img.shields.io/badge/CSS3-1572B6?logo=css3&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-F7DF1E?logo=javascript&logoColor=black)
![No build step](https://img.shields.io/badge/build-none_needed-4f8c78)
![GitHub Pages](https://img.shields.io/badge/hosted_on-GitHub_Pages-222?logo=github)

<img src="docs/hero.jpg" alt="HomeSync home screen" width="100%">

</div>

---

## Contents

- [What it does](#what-it-does)
- [Try it in 60 seconds](#try-it-in-60-seconds)
- [Screenshots](#screenshots)
- [OOP design](#oop-design)
- [How the code is organised](#how-the-code-is-organised)
- [Design details](#design-details)
- [Run it locally](#run-it-locally)
- [Team](#team)

## What it does

HomeSync is the same smart home as our Java program, rebuilt as a website so anyone can try it
without installing anything.

| | Feature | What happens |
|---|---|---|
| 💡 | **Devices in rooms** | Lights, fan, AC, door lock and camera, grouped into Living room, Hallway and Entrance |
| 🎬 | **Scenes** | *Movie Night* and *Good Night* run several commands with one tap |
| ↩️ | **Undo** | Every action, even a whole scene, can be undone step by step |
| 🌙 | **Rules** | Motion after 11 PM turns the hallway light on automatically |
| 👤 | **Guest mode** | Guests can't unlock the door or switch off the camera |
| ⚡ | **Energy tracking** | Live kWh use per device and for the whole house |

## Try it in 60 seconds

1. Open the **[live site](https://sudeep03042008.github.io/smart-home-website/)** and press **Open the dashboard**.
2. Switch on the **Ceiling fan** and change its speed, then press **Undo**.
3. Scroll to **Scenes** and run **Movie Night**. Undo walks it back one command at a time.
4. Press **Jump to 23:05**, then **Simulate motion**. The hallway light turns on by itself.
5. Turn on **Guest mode** and try to unlock the front door. It's blocked.

## Screenshots

<table>
  <tr>
    <td colspan="2"><img src="docs/dashboard.jpg" alt="Dashboard with device cards and energy meter"></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><sub><b>Dashboard</b>: device cards, home clock, guest mode, activity log and energy meter</sub></td>
  </tr>
  <tr>
    <td colspan="2"><img src="docs/scenes.jpg" alt="Scenes section"></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><sub><b>Scenes</b>: each scene is a list of commands, so it can be undone</sub></td>
  </tr>
</table>

## OOP design

The website uses the same classes and design patterns as the Java version.

| Concept | Where it is in `js/home.js` |
|---|---|
| **Inheritance & polymorphism** | `Device` is the base class; `Light`, `Fan`, `AirConditioner`, `DoorLock` and `Camera` each override `status()` and `detail()`, and most override `power()` |
| **Composite** | A `Room` holds devices or other rooms, so the whole house is one `Room` of rooms |
| **Command** | `PowerCommand`, `SetValueCommand` and `MacroCommand` each have `execute()` and `undo()` |
| **Observer** | `MotionSensor` notifies the `RuleEngine` whenever motion is detected |
| **Encapsulation** | `HomeController` is the single entry point the dashboard talks to |

```mermaid
classDiagram
    class Device {
        +id
        +name
        +watts
        +status()
        +power()
    }
    Device <|-- Light
    Device <|-- Fan
    Device <|-- AirConditioner
    Device <|-- DoorLock
    Device <|-- Camera

    class Room {
        +children
        +add()
    }
    Room o-- Device
    Room o-- Room

    class Command {
        +execute()
        +undo()
    }
    Command <|-- PowerCommand
    Command <|-- SetValueCommand
    MacroCommand o-- Command

    MotionSensor --> RuleEngine : notifies
    HomeController --> Room
    HomeController --> Command : history for undo
    HomeController --> RuleEngine
```

## How the code is organised

```
smart-home-website/
├── index.html          page structure
├── css/
│   └── style.css       layout, theme and animations
├── js/
│   ├── home.js         smart home classes (the model)
│   ├── dashboard.js    connects the dashboard UI to the model
│   ├── animations.js   scroll reveals and hover effects
│   └── glass.js        liquid-glass effect on the hero cards
├── assets/img/         photos
└── docs/               README screenshots
```

The model (`home.js`) knows nothing about the page. `dashboard.js` only calls the model and
redraws the cards, so the logic stays the same as in the Java program.

## Design details

- **Liquid glass hero cards**: an SVG displacement map, generated on a canvas, bends the photo behind each card. It needs Chrome or Edge; Safari shows frosted glass instead.
- **Glowing button**: a rotating conic-gradient light runs around the *Open the dashboard* button. It pauses when the button is off screen.
- **Scroll animations**: sections fade and slide in as you scroll, with parallax on the article images.
- **Responsive**: the layout adapts down to phone width.

## Run it locally

No install or build step is needed.

```bash
git clone https://github.com/sudeep03042008/smart-home-website.git
cd smart-home-website
open index.html
```

Or serve it, so it behaves exactly like the live site:

```bash
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Team

<table>
  <tr>
    <td align="center" width="50%">
      <img src="assets/img/team-sudeep.jpg" width="160" alt="Sudeep"><br>
      <b>Sudeep</b><br>
      <sub>Java core &amp; patterns</sub>
    </td>
    <td align="center" width="50%">
      <img src="assets/img/team-shusanth.jpg" width="160" alt="Shusanth"><br>
      <b>Shusanth</b><br>
      <sub>Front-end &amp; slides</sub>
    </td>
  </tr>
</table>

---

<div align="center">
<sub>Room and device photos from <a href="https://unsplash.com">Unsplash</a> (Unsplash licence).</sub>
</div>
