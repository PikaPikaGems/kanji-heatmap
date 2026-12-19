import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { EngineAPI, ReviewSettings } from "engine-contract";
import { expect, it, vi } from "vitest";
import { FsrsSettingsForm } from "./FsrsSettingsForm";

const defaults: ReviewSettings = {
  requestRetention: 0.9,
  maximumIntervalDays: 420,
  enableFuzz: true,
  learningStepsMinutes: [1, 10],
  relearningStepsMinutes: [10],
  modelWeights: Array(34).fill(1),
  allowModelOverride: false,
};

it("preserves the hidden step policy when resetting and saving visible settings", async () => {
  const user = userEvent.setup();
  const update = vi.fn(async (settings: ReviewSettings) => ({
    ok: true,
    value: settings,
  }));
  const api = {
    reviews: { settings: { defaultSettings: defaults, update } },
    sync: { catchUp: vi.fn() },
  } as unknown as EngineAPI;
  render(
    <FsrsSettingsForm
      api={api}
      initial={{ ...defaults, requestRetention: 0.8, allowModelOverride: true }}
      blocker={null}
      notice={null}
    />
  );

  await user.click(
    screen.getByRole("button", { name: "Restore all defaults" })
  );
  await user.click(screen.getByRole("switch", { name: "Enable fuzz" }));
  await user.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() =>
    expect(update).toHaveBeenCalledWith({
      ...defaults,
      enableFuzz: false,
      allowModelOverride: true,
    })
  );
});
