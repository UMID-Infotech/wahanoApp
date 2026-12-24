import { serviceGrid } from "../../../../packages/theme/cards";

// true  = Home shows the static sample content from src/testing/fixtures.
// false = Home loads the hero and services from the backend.
// Fixtures prove layout only. Set this to false (and remove the fixtures)
// before any QA or release build.
export const USE_HOME_FIXTURES = true;
export const HOME_FIXTURE_LABEL = "STATIC SAMPLE CONTENT - not live data";

// Hero slider
export const HERO_AUTOPLAY_INTERVAL_MS = 5000;
export const HERO_ASPECT_RATIO = 16 / 9;

// Services grid ("Everything for your drive")
export const SERVICE_GRID_COLUMNS = serviceGrid.columns;
export const SERVICE_GRID_GAP = serviceGrid.gap;

// Language used for Admin content until the language selector exists.
export const DEFAULT_CONTENT_LOCALE = "en";

// Texts. Kept here so they can move to the translation files later.
export const HOME_SERVICES_TITLE = "Everything for your drive";
export const HOME_EMPTY_TITLE = "No services available right now";
export const HOME_EMPTY_MESSAGE = "Pull down to refresh, or check back soon.";
export const HOME_ERROR_MESSAGE_NETWORK =
  "We couldn't reach the server. Check your connection and try again.";
export const HOME_ERROR_MESSAGE_SERVER =
  "Something went wrong on our side. Please try again.";
export const HOME_STALE_NOTICE = "Couldn't refresh. Showing the last loaded data.";
export const HERO_PLAY_LABEL = "Play tutorial";
export const VIDEO_OPEN_ERROR_TITLE = "Unable to open the video";
export const VIDEO_OPEN_ERROR_MESSAGE = "Please try again.";
export const RETRY_LABEL = "Try again";
