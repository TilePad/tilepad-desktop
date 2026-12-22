<script lang="ts">
  import type { FolderId } from "#lib/api/types/folders.ts";
  import type { ProfileId } from "#lib/api/types/profiles.ts";

  import { toast } from "svelte-sonner";
  import Aside from "#lib/components/Aside.svelte";
  import { getConnectionInfo } from "#lib/api/serverActions.ts";
  import { i18nContext } from "#lib/i18n/i18n.svelte.ts";
  import { createProfilesQuery } from "#lib/api/profiles/index.ts";
  import DeviceCard from "#lib/components/devices/DeviceCard.svelte";
  import SkeletonList from "#lib/components/skeleton/SkeletonList.svelte";
  import FoldersLoader from "#lib/components/folders/FoldersLoader.svelte";
  import { getErrorMessage, toastErrorMessage } from "#lib/api/utils/error.ts";
  import DeviceConnectQR from "#lib/components/devices/DeviceConnectQR.svelte";
  import {
    devicesQuery,
    connectedDevicesQuery,
    createSetDeviceFolderMutation,
    createSetDeviceProfileMutation,
    createRevokeDeviceFolderMutation,
  } from "#lib/api/devices/index.ts";

  const i18n = i18nContext.get();

  const devices = devicesQuery();
  const connectedDevices = connectedDevicesQuery();

  const profilesQuery = createProfilesQuery();
  const profiles = $derived(profilesQuery.data ?? []);

  const connectInfoPromise = getConnectionInfo();

  const setDeviceProfileMutation = createSetDeviceProfileMutation();
  const setDeviceFolderMutation = createSetDeviceFolderMutation();
  const revokeDeviceMutation = createRevokeDeviceFolderMutation();

  const connectedDeviceIds = $derived.by(() => {
    const data = connectedDevices.data;
    if (data === undefined) return [];
    return data.map((data) => data.device_id);
  });

  function isDeviceConnected(deviceId: string) {
    return connectedDeviceIds.includes(deviceId);
  }

  function onRevoke(deviceId: string) {
    const revokePromise = revokeDeviceMutation.mutateAsync({
      deviceId,
    });

    toast.promise(revokePromise, {
      loading: i18n.f("device_revoking"),
      success: i18n.f("device_revoked"),
      error: toastErrorMessage(i18n.f("device_revoke_error")),
    });
  }

  function onChangeProfile(deviceId: string, profileId: ProfileId) {
    setDeviceProfileMutation.mutate({ deviceId, profileId });
  }

  function onChangeFolder(deviceId: string, folderId: FolderId) {
    setDeviceFolderMutation.mutate({ deviceId, folderId });
  }
</script>

<div class="layout">
  <div class="layout__devices">
    {#if devices.isLoading}
      <SkeletonList style="margin: 1rem" />
    {:else if devices.isError}
      <Aside severity="error" style="margin: 1rem">
        {i18n.f("devices_error", {
          values: { error: getErrorMessage(devices.error) },
        })}
      </Aside>
    {:else if devices.isSuccess}
      <div class="devices-wrapper">
        <div class="devices">
          {#each devices.data as device (device.id)}
            {const connected = $derived(isDeviceConnected(device.id))}
            <FoldersLoader profileId={device.profile_id}>
              {#snippet content({ folders })}
                <DeviceCard
                  id={device.id}
                  name={device.name}
                  publicKey={device.public_key}
                  profileId={device.profile_id}
                  folderId={device.folder_id}
                  {connected}
                  profiles={profiles.map((profile) => ({
                    value: profile.id,
                    name: profile.name,
                  }))}
                  folders={folders.map((folder) => ({
                    value: folder.id,
                    name: folder.name,
                  }))}
                  onRevoke={() => onRevoke(device.id)}
                  onChangeProfile={(profileId) =>
                    onChangeProfile(device.id, profileId)}
                  onChangeFolder={(folderId) =>
                    onChangeFolder(device.id, folderId)}
                />
              {/snippet}
            </FoldersLoader>
          {:else}
            {i18n.f("devices_none")}
          {/each}
        </div>
      </div>
    {/if}
  </div>

  <div class="layout__connect">
    {#await connectInfoPromise}
      <SkeletonList />
    {:then connectInfo}
      <DeviceConnectQR {connectInfo} />
    {/await}
  </div>
</div>

<style>
  .layout {
    display: flex;
    height: 100%;
  }

  .layout__devices {
    flex: auto;

    display: flex;
    flex-flow: column;
  }

  .layout__connect {
    max-width: 16rem;
    height: 100%;
    background-color: #232029;
    border-left: 2px solid #393444;
  }

  .devices-wrapper {
    flex: auto;
    overflow: auto;
  }

  .devices {
    width: 100%;
    display: grid;
    grid-template-rows: 1f;
    gap: var(--tp-space-4);
    padding: var(--tp-space-4);
  }
</style>
