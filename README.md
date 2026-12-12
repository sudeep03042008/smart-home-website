# HomeSync · Smart Home Automation System

Front-end website for our OOP Hackathon project, **Problem 29: Smart Home Automation System**.

**Live site:** https://sudeep03042008.github.io/smart-home-website/

It is an interactive version of our Java program: you can control devices, run scenes, undo actions,
trigger the late-night motion rule, switch on guest mode and watch energy use update live.

**Team:** Sudeep, Shusanth

## Features

| Feature | Where to try it |
|---|---|
| Devices in rooms (lights, fan, AC, door lock, camera) | Dashboard cards, room tabs |
| Scenes (Movie Night, Good Night) | Scenes section, "Run scene" |
| Undo any action | Dashboard, "Undo" button |
| Rule: motion after 11 PM turns on the hallway light | "Jump to 23:05", then "Simulate motion" |
| Guest mode (locks and camera are restricted) | Dashboard, "Guest mode" switch |
| Energy tracking per device | Dashboard, "Energy today" |

## OOP design (same as the Java version)

| Pattern | In the code (`js/home.js`) |
|---|---|
| Inheritance and polymorphism | `Device` → `Light`, `Fan`, `AirConditioner`, `DoorLock`, `Camera` each override `status()`, `power()` |
| Composite | `Room` holds devices or other rooms; the house is a `Room` of rooms |
| Command | `PowerCommand`, `SetValueCommand`, `MacroCommand` with `execute()` and `undo()` |
| Observer | `MotionSensor` notifies the `RuleEngine` when motion is detected |

## Run it

Open `index.html` in a browser. No build step or install is needed.

## Files

```
index.html          page structure
css/style.css       design and animations
js/home.js          smart home classes (model)
js/dashboard.js     connects the dashboard to the model
js/animations.js    scroll and hover animations
assets/img/         photos
```

Photos from [Unsplash](https://unsplash.com) (Unsplash licence).
