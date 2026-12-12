class Device {
  constructor(id, name, room, watts) {
    this.id = id;
    this.name = name;
    this.room = room;
    this.watts = watts;
    this.on = false;
    this.kwh = 0;
    this.restricted = false;
  }
  turnOn() { this.on = true; }
  turnOff() { this.on = false; }
  power() { return this.on ? this.watts : 0; }
  snapshot() { return { on: this.on }; }
  restore(s) { Object.assign(this, s); }
  status() { return this.on ? 'On' : 'Off'; }
  detail() { return ''; }
  get type() { return this.constructor.name; }
}

class Light extends Device {
  constructor(id, name, room) { super(id, name, room, 12); this.brightness = 70; }
  setValue(v) { this.brightness = v; this.on = v > 0; }
  power() { return this.on ? this.watts * this.brightness / 100 : 0; }
  snapshot() { return { on: this.on, brightness: this.brightness }; }
  status() { return this.on ? this.brightness + '%' : 'Off'; }
  detail() { return 'Brightness'; }
}

class Fan extends Device {
  constructor(id, name, room) { super(id, name, room, 60); this.speed = 0; }
  turnOn() { this.on = true; if (!this.speed) this.speed = 2; }
  turnOff() { this.on = false; this.speed = 0; }
  setValue(v) { this.speed = v; this.on = v > 0; }
  power() { return this.on ? this.watts * this.speed / 3 : 0; }
  snapshot() { return { on: this.on, speed: this.speed }; }
  status() { return this.on ? 'Speed ' + this.speed : 'Off'; }
  detail() { return this.on ? Math.round(this.speed / 3 * 100) + '% airflow' : 'Speed 0'; }
}

class AirConditioner extends Device {
  constructor(id, name, room) { super(id, name, room, 1500); this.temp = 24; }
  setValue(v) { this.temp = Math.min(30, Math.max(16, v)); this.on = true; }
  snapshot() { return { on: this.on, temp: this.temp }; }
  status() { return this.on ? this.temp + '°' : 'Off'; }
  detail() { return this.on ? 'Cooling' : 'Standby'; }
}

class DoorLock extends Device {
  constructor(id, name, room) { super(id, name, room, 4); this.restricted = true; }
  power() { return this.watts; }
  status() { return this.on ? 'Locked' : 'Unlocked'; }
  detail() { return 'Guests can’t change'; }
}

class Camera extends Device {
  constructor(id, name, room) { super(id, name, room, 8); this.restricted = true; }
  status() { return this.on ? 'Rec' : 'Off'; }
  detail() { return this.on ? 'Recording' : 'Paused'; }
}

class Room {
  constructor(name) { this.name = name; this.children = []; }
  add(d) { this.children.push(d); return this; }
  turnOff() { this.children.forEach(d => d.turnOff()); }
  devices() { return this.children.flatMap(c => c instanceof Room ? c.devices() : [c]); }
}

class Command {
  constructor(device, label) { this.device = device; this.label = label; }
  run() {}
  execute() { this.before = this.device.snapshot(); this.run(); }
  undo() { this.device.restore(this.before); }
}
class PowerCommand extends Command {
  constructor(device, on) { super(device, `${device.name} ${on ? (device instanceof DoorLock ? 'LOCKED' : 'ON') : (device instanceof DoorLock ? 'UNLOCKED' : 'OFF')}`); this.on = on; }
  run() { this.on ? this.device.turnOn() : this.device.turnOff(); }
}
class SetValueCommand extends Command {
  constructor(device, value, text) { super(device, `${device.name} → ${text}`); this.value = value; }
  run() { this.device.setValue(this.value); }
}
class MacroCommand {
  constructor(label, commands) { this.label = label; this.commands = commands; }
  execute() { this.commands.forEach(c => c.execute()); }
  undo() { [...this.commands].reverse().forEach(c => c.undo()); }
}

class MotionSensor {
  constructor(room) { this.room = room; this.listeners = []; }
  subscribe(l) { this.listeners.push(l); }
  trigger(minute) { this.listeners.forEach(l => l.onMotion(this, minute)); }
}

class RuleEngine {
  constructor(home) { this.home = home; this.rules = []; }
  addRule(name, when, then) { this.rules.push({ name, when, then }); }
  onMotion(sensor, minute) {
    const hit = this.rules.filter(r => r.when(sensor, minute));
    if (!hit.length) return this.home.emit('rule', `Motion in ${sensor.room} → no rule matched (before 23:00)`);
    hit.forEach(r => { r.then(); this.home.emit('rule', `Motion in ${sensor.room} → Rule "${r.name}" fired`); });
  }
}

class HomeController {
  constructor() {
    this.listeners = [];
    this.history = [];
    this.guest = false;
    this.minute = 21 * 60 + 30;
    const living = new Room('Living room'), hall = new Room('Hallway'), entrance = new Room('Entrance');
    this.house = new Room('House').add(living).add(hall).add(entrance);
    this.rooms = [living, hall, entrance];
    this.d = {
      livingLight: new Light('livingLight', 'Living light', 'Living room'),
      fan: new Fan('fan', 'Ceiling fan', 'Living room'),
      ac: new AirConditioner('ac', 'Air conditioner', 'Living room'),
      hallLight: new Light('hallLight', 'Hallway light', 'Hallway'),
      camera: new Camera('camera', 'Camera', 'Hallway'),
      door: new DoorLock('door', 'Front door', 'Entrance')
    };
    living.add(this.d.livingLight).add(this.d.fan).add(this.d.ac);
    hall.add(this.d.hallLight).add(this.d.camera);
    entrance.add(this.d.door);
    this.d.livingLight.turnOn();
    this.d.ac.setValue(22);
    this.d.camera.turnOn();
    this.d.door.turnOn();
    this.d.hallLight.brightness = 100;
    Object.assign(this.d.ac, { kwh: 3.0 });
    Object.assign(this.d.livingLight, { kwh: 0.08 });
    Object.assign(this.d.fan, { kwh: 0.06 });
    Object.assign(this.d.camera, { kwh: 0.03 });
    Object.assign(this.d.door, { kwh: 0.02 });
    this.motion = new MotionSensor('Hallway');
    this.rules = new RuleEngine(this);
    this.rules.addRule('Hallway light after 11 PM',
      (s, m) => s.room === 'Hallway' && (m >= 23 * 60 || m < 6 * 60),
      () => this.d.hallLight.setValue(100));
    this.motion.subscribe(this.rules);
  }
  devices() { return this.house.devices(); }
  on(fn) { this.listeners.push(fn); }
  emit(kind, text) { this.listeners.forEach(fn => fn(kind, text)); }
  allowed(device) {
    if (this.guest && device.restricted) { this.emit('deny', `Guest mode → ${device.name}: Access denied`); return false; }
    return true;
  }
  run(cmd) {
    const cmds = cmd instanceof MacroCommand ? cmd.commands : [cmd];
    if (!cmds.every(c => this.allowed(c.device))) {
      if (!(cmd instanceof MacroCommand)) return false;
      cmd.commands = cmds.filter(c => !(this.guest && c.device.restricted));
    }
    cmd.execute();
    this.history.push(cmd);
    this.emit('cmd', cmd.label);
    return true;
  }
  power(id, on) { return this.run(new PowerCommand(this.d[id], on)); }
  set(id, value, text) { return this.run(new SetValueCommand(this.d[id], value, text)); }
  undo() {
    const cmd = this.history.pop();
    if (!cmd) return this.emit('info', 'Nothing to undo');
    cmd.undo();
    this.emit('undo', `Undo → ${cmd.label}`);
  }
  scene(name) {
    const d = this.d;
    const list = name === 'Movie Night'
      ? [new SetValueCommand(d.livingLight, 20, '20%'), new SetValueCommand(d.ac, 22, '22°'), new PowerCommand(d.door, true)]
      : [new PowerCommand(d.livingLight, false), new PowerCommand(d.hallLight, false), new PowerCommand(d.fan, false), new PowerCommand(d.ac, false), new PowerCommand(d.door, true)];
    this.run(new MacroCommand(`Scene "${name}"`, list));
  }
  houseOff() {
    this.run(new MacroCommand('House OFF', this.devices().filter(x => !(x instanceof DoorLock)).map(x => new PowerCommand(x, false))));
  }
  triggerMotion() { this.motion.trigger(this.minute); }
  setGuest(v) { this.guest = v; this.emit('info', v ? 'Guest mode ON → locks and camera restricted' : 'Guest mode OFF'); }
  tick(minutes = 1) {
    this.devices().forEach(x => { x.kwh += x.power() * minutes / 60000; });
    this.minute = (this.minute + minutes) % 1440;
  }
  totalKwh() { return this.devices().reduce((a, x) => a + x.kwh, 0); }
  clock() { const h = Math.floor(this.minute / 60), m = this.minute % 60; return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`; }
}

window.HomeController = HomeController;
