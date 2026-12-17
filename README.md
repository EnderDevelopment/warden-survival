# 100 Days as a Warden (Minecraft Bedrock Add-On)

100 Days as a Warden is a Minecraft Bedrock Edition add-on that lets you transform into a Warden and survive a 100-day challenge with progressive upgrades, forms, and abilities. Using the craftable Warden Heart item, you become a Warden with permanent buffs including extra health, resistance, strength, and night vision. Every in-game day survived as a Warden counts toward your goal, unlocking the faster Echo Warden form after 10 days and the powerful Apex Warden form after 100 days, complete with the signature Sonic Boom AoE attack. Dying resets your progress, making the 100-day survival a real challenge.

## Install

1. Obtain the packed `.mcaddon` file containing both packs (`Warden_BP` and `Warden_RP`).
2. Open the file on a device running Minecraft Bedrock Edition (double-click on Windows, or open with Minecraft on mobile/console).
3. Create or edit a world and enable both the behavior pack and the resource pack.
4. Ensure experimental toggle support is not required; the add-on targets recent Bedrock versions (min engine 1.26.40, script API `@minecraft/server` 2.9.0).

Note: item textures are not included. See below.

## Use

1. Craft a **Warden Heart**: shaped recipe of 4x Echo Shard + 4x Sculk Catalyst + 1x Heart of the Sea (Heart of the Sea in the center).
2. Use the Warden Heart to transform into the **Base Warden** form (health boost, resistance, strength, night vision).
3. Survive in-game days as a Warden. Progress is announced in chat each new day.
4. After **10 days**, use the Warden Heart again to evolve into the **Echo Warden** (extra speed, stronger attacks).
5. After **100 days**, use the Warden Heart a final time to become the **Apex Warden** (maximum health, resistance, strength, and speed).
6. Obtain the **Sonic Boom** item via `/give @s warden100:sonic_boom` (also available in the creative inventory). Use it while at least an Echo Warden to unleash a knockback + magic damage AoE blast (larger and stronger in Apex form). It has an 8-second cooldown.
7. If you die as a Warden, your form and day counter reset — start the challenge again.

## Manual texture setup

PNG textures cannot ship in this repository. Add these files to `Warden_RP/textures/items/`:
- `warden_heart.png` – Warden Heart item icon
- `sonic_boom.png` – Sonic Boom item icon

Then create `Warden_RP/textures/item_texture.json`:

```json
{
  "resource_pack_name": "warden100_rp",
  "texture_name": "atlas.items",
  "texture_data": {
    "warden_heart": { "textures": "textures/items/warden_heart" },
    "sonic_boom": { "textures": "textures/items/sonic_boom" }
  }
}
```

## Notes

- Balance numbers (health/speed/damage amplifiers) may need tuning for your world.
- The `warden100:warden_heart` entity exists for future use; it is invisible and does not spawn naturally.
- Progress is stored per player via dynamic properties and survives rejoining.

---

More Minecraft Bedrock add-on projects by EnderDevelopment: https://github.com/EnderDevelopment

Project page: https://dash.enderdevelopment.com/community/33493490-5d4d-43f4-bed7-317b151d9a1b?utm_source=github&utm_medium=readme&utm_campaign=auto_publish&utm_content=33493490-5d4d-43f4-bed7-317b151d9a1b
