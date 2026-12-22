<script lang="ts">
  import type { DisplayContext } from "#lib/api/types/plugin.ts";

  import { sendPluginDisplayMessage } from "#lib/api/plugins/index.ts";
  import { serverContext } from "#lib/contexts/serverContext.context.ts";
  import {
    TileIconType,
    type TileIcon,
    type TileIconOptions,
  } from "#lib/api/types/tiles.ts";
  import {
    getIconAssetPath,
    getPluginAssetPath,
    getUploadedIconAssetPath,
  } from "#lib/api/utils/url.ts";

  import Display from "../display/Display.svelte";

  type Props = {
    ctx: DisplayContext;
    icon: TileIcon;
    iconOptions: TileIconOptions;
  };

  const { ctx, icon, iconOptions }: Props = $props();

  const currentServerContext = serverContext.get();

  const src = $derived(getIconSrc(icon));
  const style = $derived(
    `padding: calc(${iconOptions.padding}px * var(--tile-size-adjustment)); background-color: ${iconOptions.background_color}`,
  );

  let error = $state(false);

  function onError() {
    error = true;
  }

  function getIconSrc(icon: TileIcon) {
    switch (icon.type) {
      case TileIconType.PluginIcon:
        return getPluginAssetPath(
          currentServerContext.serverURL,
          icon.plugin_id,
          icon.icon,
        );
      case TileIconType.IconPack:
        return getIconAssetPath(
          currentServerContext.serverURL,
          icon.pack_id,
          icon.path,
        );
      case TileIconType.Uploaded:
        return getUploadedIconAssetPath(
          currentServerContext.serverURL,
          icon.path,
        );
      case TileIconType.Url:
        return icon.src;
      default:
        return null;
    }
  }
</script>

{#if icon.type === TileIconType.Display}
  <Display
    {ctx}
    inspector={icon.path}
    {style}
    sendMessage={sendPluginDisplayMessage}
  />
{:else if src !== null}
  <img
    class={["tile__icon", { "tile__icon--error": error }]}
    {src}
    alt="Tile Icon"
    onerror={onError}
    {style}
  />
{:else}
  <div class="tile__icon" {style}></div>
{/if}

<style>
  .tile__icon {
    width: 100%;
    height: 100%;
    object-fit: contain;
  }

  .tile__icon--error {
    display: none;
  }
</style>
