import { world, system, EquipmentSlot, EntityDamageCause } from "@minecraft/server";

const FORMS = [
  { id: 0, name: "Warden (Base)", health: 40, speed: 0, attack: 3, resistance: 1 },
  { id: 1, name: "Echo Warden", health: 20, speed: 2, attack: 5, resistance: 2 },
  { id: 2, name: "Apex Warden", health: 20, speed: 3, attack: 8, resistance: 4 }
];
const MAX_FORM = 2;
const DAYS_FOR_FORM1 = 10;
const DAYS_FOR_FORM2 = 100;

function getPlayerData(player) {
  const dp = player.getDynamicProperty;
  if (dp === undefined) return null;
  return {
    isWarden: player.getDynamicProperty("warden100:isWarden") === true,
    form: player.getDynamicProperty("warden100:form") ?? 0,
    days: player.getDynamicProperty("warden100:days") ?? 0
  };
}

function savePlayerData(player, data) {
  player.setDynamicProperty("warden100:isWarden", data.isWarden);
  player.setDynamicProperty("warden100:form", data.form);
  player.setDynamicProperty("warden100:days", data.days);
}

function applyForm(player, form) {
  const f = FORMS[form];
  player.addEffect("health_boost", 200000000, { amplifier: Math.floor(f.health / 4), showParticles: false });
  player.addEffect("resistance", 200000000, { amplifier: f.resistance, showParticles: false });
  if (f.speed > 0) {
    player.addEffect("speed", 200000000, { amplifier: f.speed, showParticles: false });
  }
  player.addEffect("strength", 200000000, { amplifier: f.attack, showParticles: false });
  player.addEffect("night_vision", 200000000, { amplifier: 0, showParticles: false });
}

function becomeWarden(player) {
  const data = { isWarden: true, form: 0, days: 0 };
  savePlayerData(player, data);
  applyForm(player, 0);
  player.sendMessage("§aYou have become a Warden! Survive 100 days to unlock your true Apex form.");
  player.sendMessage("§7Use §fWarden Heart§7 again to evolve when you meet the day requirement.");
}

function tryEvolve(player) {
  const data = getPlayerData(player);
  if (!data || !data.isWarden) {
    becomeWarden(player);
    return;
  }
  if (data.form >= MAX_FORM) {
    player.sendMessage("§bYou are already an Apex Warden. Nothing more to unlock.");
    return;
  }
  const nextForm = data.form + 1;
  const requiredDays = nextForm === 1 ? DAYS_FOR_FORM1 : DAYS_FOR_FORM2;
  if (data.days < requiredDays) {
    player.sendMessage(`§cYou must survive §f${requiredDays - data.days}§c more days to evolve. (${data.days}/${requiredDays})`);
    return;
  }
  data.form = nextForm;
  savePlayerData(player, data);
  applyForm(player, nextForm);
  player.sendMessage(`§6Evolved into §e${FORMS[nextForm].name}§6! New powers unlocked.`);
}

function sonicBoom(player) {
  const data = getPlayerData(player);
  if (!data || !data.isWarden) {
    player.sendMessage("§cOnly a Warden can use Sonic Boom. Use a Warden Heart first.");
    return;
  }
  const minForm = 1;
  if (data.form < minForm) {
    player.sendMessage("§cSonic Boom requires at least Echo Warden form.");
    return;
  }
  const power = data.form === 2 ? 3 : 2;
  const range = data.form === 2 ? 16 : 10;
  player.sendMessage("§5* SONIC BOOM *");
  player.dimension.spawnParticle("minecraft:sonic_explosion", player.location);
  const targets = player.dimension.getEntities({
    location: player.location,
    maxDistance: range,
    excludeTypes: ["minecraft:player", "minecraft:item", "minecraft:xp_orb"]
  });
  for (const target of targets) {
    const dir = {
      x: target.location.x - player.location.x,
      y: target.location.y - player.location.y,
      z: target.location.z - player.location.z
    };
    const len = Math.sqrt(dir.x * dir.x + dir.y * dir.y + dir.z * dir.z) || 1;
    try {
      target.applyKnockback(dir.x / len * power, dir.z / len * power, power * 0.6, power * 0.5);
      target.applyDamage(power * 4, { cause: EntityDamageCause.magic, damagingEntity: player });
    } catch (e) { /* target may despawn mid-attack */ }
  }
}

// Items: custom components registered per-item-id so several stacks share the handler
world.beforeEvents.worldInitialize.subscribe((init) => {
  init.itemComponentRegistry.registerCustomComponent("warden100:use_warden_heart", {
    onUse(event) {
      system.run(() => tryEvolve(event.source));
    }
  });
  init.itemComponentRegistry.registerCustomComponent("warden100:use_sonic_boom", {
    onUse(event) {
      system.run(() => sonicBoom(event.source));
    }
  });
});

// Day counter: +1 day per 24000 world ticks, only for Wardens
let lastTickDay = Math.floor(world.getAbsoluteTime() / 24000);
system.runInterval(() => {
  const day = Math.floor(world.getAbsoluteTime() / 24000);
  if (day === lastTickDay) return;
  lastTickDay = day;
  for (const player of world.getAllPlayers()) {
    const data = getPlayerData(player);
    if (data && data.isWarden) {
      data.days += 1;
      savePlayerData(player, data);
      player.sendMessage(`§7[Day ${data.days}] §fA new day passes...`);
      if (data.days === DAYS_FOR_FORM1) player.sendMessage("§eYou can now evolve into Echo Warden! Use your Warden Heart.");
      if (data.days === DAYS_FOR_FORM2) player.sendMessage("§6§l100 DAYS SURVIVED!§r §eUse your Warden Heart to become the Apex Warden!");
    }
  }
}, 20);

// Keep effects refreshed every 30s (they are long but not infinite)
system.runInterval(() => {
  for (const player of world.getAllPlayers()) {
    const data = getPlayerData(player);
    if (data && data.isWarden) applyForm(player, data.form);
  }
}, 600);

// Death resets progression, as surviving the challenge should
world.afterEvents.entityDie.subscribe((event) => {
  const dead = event.deadEntity;
  if (dead?.typeId !== "minecraft:player") return;
  const data = getPlayerData(dead);
  if (data && data.isWarden) {
    dead.setDynamicProperty("warden100:isWarden", false);
    dead.setDynamicProperty("warden100:form", 0);
    dead.setDynamicProperty("warden100:days", 0);
    dead.sendMessage("§cYou died as a Warden. Your journey resets.");
  }
});

world.sendMessage("§a100 Days as a Warden loaded. Craft/obtain a Warden Heart to begin.");
