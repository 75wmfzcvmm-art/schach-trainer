import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { beforeEach, expect, test, vi } from "vitest";
import { DEFAULT_SETTINGS, saveSettings } from "../src/core/settings";
import { resetDb } from "../src/data/db";
import { IntroVideo, markIntroSeen, shouldShowIntro } from "../src/ui/screens/Intro";
import { markOnboarded } from "../src/ui/screens/Onboarding";

beforeEach(async () => { await resetDb(); });

test("intro only on the very first start", async () => {
  expect(await shouldShowIntro()).toBe(true);
  await markIntroSeen();
  expect(await shouldShowIntro()).toBe(false);
});

test("no intro for people who already use the app", async () => {
  await markOnboarded();
  expect(await shouldShowIntro()).toBe(false);
  await resetDb();
  await saveSettings({ ...DEFAULT_SETTINGS, entries: ["italian-game-white"] });
  expect(await shouldShowIntro()).toBe(false);
});

const video = () => document.querySelector("video") as HTMLVideoElement;

test("video starts muted inline and can be skipped", async () => {
  const onDone = vi.fn();
  render(<IntroVideo src="intro/vorstellung.mp4" poster="intro/vorstellung.jpg" onDone={onDone} />);
  const v = video();
  expect(v.muted).toBe(true);
  expect(v.hasAttribute("playsinline")).toBe(true);
  expect(v.getAttribute("poster")).toBe("intro/vorstellung.jpg");
  fireEvent.click(screen.getByRole("button", { name: "Überspringen" }));
  expect(onDone).toHaveBeenCalledTimes(1);
});

test("sound button restarts the video with sound", async () => {
  render(<IntroVideo src="intro/vorstellung.mp4" onDone={() => {}} />);
  const v = video();
  v.currentTime = 12;
  fireEvent.click(screen.getByRole("button", { name: /Mit Ton ansehen/ }));
  expect(v.muted).toBe(false);
  expect(v.currentTime).toBe(0);
  await waitFor(() => expect(screen.queryByRole("button", { name: /Mit Ton ansehen/ })).toBeNull());
});

test("video end or load error continues to the app", async () => {
  const onDone = vi.fn();
  render(<IntroVideo src="intro/vorstellung.mp4" onDone={onDone} />);
  fireEvent(video(), new Event("ended"));
  expect(onDone).toHaveBeenCalledTimes(1);
  const onError = vi.fn();
  render(<IntroVideo src="fehlt.mp4" onDone={onError} />);
  fireEvent(document.querySelectorAll("video")[1], new Event("error"));
  expect(onError).toHaveBeenCalledTimes(1);
});
