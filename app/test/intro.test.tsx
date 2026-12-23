import { INTRO_VERSION, TOUR_VERSION } from "../src/core/tour";
import { fireEvent, render, screen, waitFor } from "@testing-library/preact";
import { beforeEach, expect, test, vi } from "vitest";
import { DEFAULT_SETTINGS, loadSettings, saveSettings } from "../src/core/settings";
import { putMeta, resetDb } from "../src/data/db";
import { IntroVideo, markIntroSeen, shouldShowIntro } from "../src/ui/screens/Intro";

beforeEach(async () => { await resetDb(); });

test("intro only on the very first start", async () => {
  expect(await shouldShowIntro()).toBe(true);
  await markIntroSeen();
  expect(await shouldShowIntro()).toBe(false);
});

test("people who saw the old intro see the new one once more; their progress stays", async () => {
  await putMeta("introSeen", INTRO_VERSION - 1);                      // ältere Fassung gesehen
  await saveSettings({ ...DEFAULT_SETTINGS, entries: ["italian-game-white"] });
  expect(await shouldShowIntro()).toBe(true);
  await markIntroSeen();
  expect(await shouldShowIntro()).toBe(false);
  expect((await loadSettings()).entries).toEqual(["italian-game-white"]);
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

test("blocked autoplay shows a big play button that starts the video with sound", async () => {
  const play = vi.spyOn(HTMLMediaElement.prototype, "play")
    .mockImplementationOnce(() => Promise.reject(new DOMException("blocked", "NotAllowedError")))
    .mockImplementation(() => Promise.resolve());
  render(<IntroVideo src="intro/vorstellung.mp4" onDone={() => {}} />);
  const start = await screen.findByRole("button", { name: "Video abspielen" });
  fireEvent.click(start);
  expect(play).toHaveBeenCalledTimes(2);
  expect(video().muted).toBe(false);
  await waitFor(() => expect(screen.queryByRole("button", { name: "Video abspielen" })).toBeNull());
  play.mockRestore();
});

test("video that has not started after a moment shows the play button", async () => {
  vi.useFakeTimers();
  const play = vi.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(() => new Promise<void>(() => {}));
  render(<IntroVideo src="intro/vorstellung.mp4" onDone={() => {}} />);
  expect(screen.queryByRole("button", { name: "Video abspielen" })).toBeNull();
  await vi.advanceTimersByTimeAsync(2600);
  vi.useRealTimers();
  expect(await screen.findByRole("button", { name: "Video abspielen" })).toBeTruthy();
  play.mockRestore();
});

test("the old 'seen' flag counts as version 1", async () => {
  await putMeta("introSeen", true);
  expect(await shouldShowIntro()).toBe(INTRO_VERSION > 1);
});

test("new video (version 3) shows once for people who saw video 2, without repeating the onboarding", async () => {
  await putMeta("introSeen", 2);
  await putMeta("onboarded", TOUR_VERSION);
  await saveSettings({ ...DEFAULT_SETTINGS, entries: ["italian-game-white"] });
  expect(INTRO_VERSION).toBe(3);
  expect(await shouldShowIntro()).toBe(true);
  const { shouldOnboard } = await import("../src/ui/screens/Onboarding");
  expect(await shouldOnboard()).toBe(false);
});
