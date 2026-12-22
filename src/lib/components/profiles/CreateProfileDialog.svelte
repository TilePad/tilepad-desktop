<script lang="ts">
  import type { ProfileId } from "#lib/api/types/profiles.ts";

  import { toast } from "svelte-sonner";
  import { createProfile } from "#lib/api/profiles/index.ts";
  import { i18nContext } from "#lib/i18n/i18n.svelte.ts";
  import { toastErrorMessage } from "#lib/api/utils/error.ts";
  import SolarUserPlusBold from "~icons/solar/user-plus-bold";

  import type { DialogProps } from "../dialog/Dialog.svelte";

  import Tooltip from "../Tooltip.svelte";
  import Button from "../input/Button.svelte";
  import Dialog from "../dialog/Dialog.svelte";
  import DialogCloseButton from "../dialog/DialogCloseButton.svelte";

  type Props = DialogProps & {
    order: number;
    onCreated: (profileId: ProfileId) => void;
  };

  const { order, onCreated, ...restProps }: Props = $props();
  const i18n = i18nContext.get();

  let open = $state(false);
  let name = $state("");

  async function onCreate(event: Event) {
    event.preventDefault();
    if (name.length < 1) return;

    const createPromise = createProfile({
      name,
      default: false,
      config: {},
      order,
    });

    toast.promise(createPromise, {
      loading: i18n.f("profile_creating"),
      success: i18n.f("profile_created"),
      error: toastErrorMessage(i18n.f("profile_create_error")),
    });

    const promise = await createPromise;

    open = false;
    reset();

    onCreated(promise.id);
  }

  function reset() {
    name = "";
  }
</script>

<Tooltip title={i18n.f("create_profile")}>
  {#snippet trigger({ props: triggerProps })}
    <Dialog {triggerProps} {...restProps} bind:open>
      {#snippet button({ props })}
        <div class="wrapper">
          <Button variant="secondary" {...props} class="button">
            <SolarUserPlusBold width="1.5rem" height="1.5rem" />
          </Button>
        </div>
      {/snippet}

      {#snippet title()}
        {i18n.f("create_profile")}
      {/snippet}

      <form onsubmit={onCreate}>
        <div class="content">
          <input
            required
            minlength="1"
            class="input"
            bind:value={name}
            placeholder={i18n.f("name")}
          />
        </div>

        <div class="actions">
          <DialogCloseButton buttonLabel={{ text: i18n.f("close") }} />
          <DialogCloseButton
            buttonLabel={{ text: i18n.f("create") }}
            onclick={onCreate}
            type="submit"
          />
        </div>
      </form>
    </Dialog>
  {/snippet}
</Tooltip>

<style>
  .content {
    max-width: 100%;
    width: 30rem;
    max-height: 90vh;
    display: flex;
    flex-flow: column;
    padding: 1rem;
    padding-bottom: 0;
  }

  .actions {
    display: flex;
    flex-flow: row;
    gap: 1rem;
    padding: 1rem;
    justify-content: flex-end;
  }

  .input {
    padding: 0.5rem;
    background-color: #000;
    border: 1px solid #666;
    color: #fff;
    border-radius: 0.25rem;
    align-items: center;
    display: flex;
    gap: 0.5rem;
  }

  .wrapper:global(> .button) {
    border-top-left-radius: 0;
    border-bottom-left-radius: 0;
  }
</style>
