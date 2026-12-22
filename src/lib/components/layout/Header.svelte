<script lang="ts">
  import { resolve } from "$app/paths";
  import { i18nContext } from "#lib/i18n/i18n.svelte.ts";
  import tilepadLogo from "#lib/assets/tilepad-logo.svg";
  import NavButton from "#lib/components/layout/NavButton.svelte";
  import SolarDevicesBoldDuotone from "~icons/solar/devices-bold-duotone";
  import SolarSettingsBoldDuotone from "~icons/solar/settings-bold-duotone";
  import SolarPlugCircleBoldDuotone from "~icons/solar/plug-circle-bold-duotone";
  import SolarGalleryWideBoldDuotone from "~icons/solar/gallery-wide-bold-duotone";
  import SolarLayersMinimalisticBoldDuotone from "~icons/solar/layers-minimalistic-bold-duotone";

  const i18n = i18nContext.get();
</script>

<header class="header">
  <img class="logo" src={tilepadLogo} alt="Logo" />
  <nav class="nav">
    <NavButton
      icon={SolarLayersMinimalisticBoldDuotone}
      href={resolve("/(home)")}
      title={i18n.f("profiles")}
    />
    <NavButton
      icon={SolarDevicesBoldDuotone}
      href={resolve("devices")}
      title={i18n.f("devices")}
    />
    <NavButton
      icon={SolarPlugCircleBoldDuotone}
      href={resolve("plugins")}
      title={i18n.f("plugins")}
    />
    <NavButton
      icon={SolarGalleryWideBoldDuotone}
      href={resolve("icons")}
      title={i18n.f("icon_packs")}
    />
    <NavButton
      icon={SolarSettingsBoldDuotone}
      href={resolve("settings")}
      title={i18n.f("settings")}
    />
  </nav>
</header>

<style>
  .header {
    display: flex;
    gap: 1rem;
    width: 100%;
    background-color: #322e38;
    padding: 0.5rem;
    align-items: center;
  }

  .logo {
    max-height: 2rem;
  }

  .nav {
    display: flex;
    gap: 0.5rem;
  }
</style>
