/* Seasonal Picks Banner client. Based on Editor's Choice by lachlandcp (MIT). */
(function () {

const container = `
<div class="verticalSection section-1 seasonalPicksBannerContainer">
  <div class="splide cardScalable">
    <div class="seasonalPicksBannerScrollButtonsContainer">
      <div class="emby-scrollbuttons splide__arrows">
        <button type="button" is="paper-icon-button-light" data-ripple="false" data-direction="left" title="Previous"
          class="emby-scrollbuttons-button paper-icon-button-light splide__arrow splide__arrow--prev">
          <span class="material-icons chevron_left" aria-hidden="true"></span>
        </button>

        <button class="seasonalPicksBannerPlayPause splide__toggle emby-scrollbuttons-button paper-icon-button-light" type="button">
          <span class="splide__toggle__play material-icons play_arrow" aria-hidden="true"></span>
          <span class="splide__toggle__pause material-icons pause" aria-hidden="true"></span>
        </button>

        <button type="button" is="paper-icon-button-light" data-ripple="false" data-direction="right" title="Next"
          class="emby-scrollbuttons-button paper-icon-button-light splide__arrow splide__arrow--next">
          <span class="material-icons chevron_right" aria-hidden="true"></span>
        </button>
      </div>
    </div>

    <div class="splide__track">
      <div is="emby-itemscontainer" class="seasonalPicksBannerItemsContainer splide__list animatedScrollX"></div>
    </div>
  </div>
</div>

<style>
  /* ===== Layout / spacing ===== */
  .homeSectionsContainer.seasonalPicksBannerAdded { padding-top: 0 !important; }

  .homeSectionsContainer .seasonalPicksBannerContainer {
    padding-left: 3.3%;
    padding-left: max(env(safe-area-inset-left), 3.3%);
    padding-right: 3.3%;
    padding-right: max(env(safe-area-inset-right), 3.3%);
    margin-top: 1.25em;
    margin-bottom: 1.8em;
  }

  .seasonalPicksBannerContainer .sectionTitle-cards { padding-bottom: 0.35em; }
  .seasonalPicksBannerItemsContainer { column-gap: normal !important; }

  @media screen and (max-width: 1600px) {
    .homeSectionsContainer.seasonalPicksBannerAdded { margin-top: 30px; }
  }

  /* ===== Controls ===== */
  .seasonalPicksBannerScrollButtonsContainer,
  .seasonalPicksBannerPlayPauseContainer {
    position: absolute;
    z-index: 99;
    right: 0.15em;
    mix-blend-mode: difference;
  }

  .seasonalPicksBannerScrollButtonsContainer { width: 7em; }
  .seasonalPicksBannerPlayPauseContainer { width: 4em; display: none; bottom: 0.83em; }

  .seasonalPicksBannerScrollButtonsContainer > .splide__arrows,
  .seasonalPicksBannerPlayPauseContainer > .splide__toggle {
    float: right;
  }

  @media screen and (max-width: 500px) {
    .seasonalPicksBannerScrollButtonsContainer,
    .seasonalPicksBannerPlayPauseContainer { display: none; }
  }

  .splide__track { border-radius: 0.2em; }

  .splide__arrow,
  .splide__toggle {
    position: relative;
    display: inline-block;
    opacity: 1;
    top: auto;
    transform: none;
    width: auto;
    height: auto;
    padding: .556em;
    background: transparent;
  }

  .splide__arrow--next { right: auto; }
  .splide__arrow--prev { left: auto; }

  .splide__toggle.is-active .splide__toggle__play,
  .emby-scrollbuttons-button > .splide__toggle__pause {
    display: none;
  }

  /* ===== Banner ===== */
  .seasonalPicksBannerItemBanner {
    position: relative;
    overflow: hidden;
    width: 100%;
    height: 360px;
    flex: none;
    cursor: pointer;
    color: rgba(255, 255, 255, 0.9);
    text-decoration: none;
  }

  .seasonalPicksBannerItemBanner .seasonalPicksBannerBackdrop {
    position: absolute;
    /* Not the inset shorthand: older TV / desktop-app browsers don't support it. */
    top: 0; right: 0; bottom: 0; left: 0;
    z-index: 0;
    background-size: cover;
    background-repeat: no-repeat;
    background-position: center 50%;
    transform: scale(1);
    transform-origin: 30% 40%;
    transition: transform 1.5s ease-out;
  }

  .seasonalPicksBannerItemBanner:nth-child(even) .seasonalPicksBannerBackdrop { transform-origin: 70% 60%; }

  /* Ken Burns: zooms in over the slide's time on screen (the duration is set from the autoplay
     interval), then, if the slide stays (paused, hovered, autoplay off), back out, and so on. */
  @keyframes seasonalPicksBannerKenBurnsZoom {
    from { transform: scale(1); }
    to { transform: scale(1.12); }
  }
  .seasonalPicksBannerKenBurns .seasonalPicksBannerItemBanner.seasonalPicksBannerZoom .seasonalPicksBannerBackdrop {
    animation: seasonalPicksBannerKenBurnsZoom var(--seasonalPicksBannerZoomDuration, 25s) ease-in-out infinite alternate;
  }

  /* When a slide arrives, its text and buttons fade in, one after another.
     "backwards" only applies the start state during the delay, so later opacity changes
     (the overview fading out under a trailer) still work. */
  @keyframes seasonalPicksBannerFadeIn {
    from { opacity: 0; }
    to { opacity: 1; }
  }
  .seasonalPicksBannerItemBanner.seasonalPicksBannerArriving .seasonalPicksBannerContent > * {
    animation: seasonalPicksBannerFadeIn 0.9s ease-out backwards;
  }
  .seasonalPicksBannerItemBanner.seasonalPicksBannerArriving .seasonalPicksBannerContent > :nth-child(2) { animation-delay: 0.08s; }
  .seasonalPicksBannerItemBanner.seasonalPicksBannerArriving .seasonalPicksBannerContent > :nth-child(3) { animation-delay: 0.16s; }
  .seasonalPicksBannerItemBanner.seasonalPicksBannerArriving .seasonalPicksBannerContent > :nth-child(4) { animation-delay: 0.24s; }
  .seasonalPicksBannerItemBanner.seasonalPicksBannerArriving .seasonalPicksBannerContent > :nth-child(5) { animation-delay: 0.32s; }

  /* No zoom while a trailer plays: the backdrop holds still under it (no jump as the trailer fades in). */
  .seasonalPicksBannerKenBurns .seasonalPicksBannerItemBanner.seasonalPicksBannerTrailerVisible .seasonalPicksBannerBackdrop {
    animation-play-state: paused;
  }

  /* The "Slow zoom on backdrops" setting decides this, not the device's reduced-motion
     preference (on Windows that's just "Animation effects" off). */

  /* Content is a column: title, details and overview, centred in the room above the
     buttons, which are pinned to the bottom. Nothing is absolutely positioned, so text
     can't run under the buttons; fitSlideContent() trims content if it doesn't fit. */
  .seasonalPicksBannerItemBanner .seasonalPicksBannerContent {
    position: relative;
    z-index: 2;
    display: flex;
    flex-direction: column;
    align-items: flex-start;
    overflow: hidden;
    width: 100%;
    height: 100%;
    padding: 30px;
    box-sizing: border-box;
    background:
      linear-gradient(90deg, rgba(0,0,0,0.92) 0%, rgba(0,0,0,0.65) 30%, rgba(0,0,0,0.15) 60%, rgba(0,0,0,0) 75%),
      linear-gradient(0deg, rgba(0,0,0,0.55) 0%, rgba(0,0,0,0) 45%);
  }

  /* ===== Trailer ===== */
  .seasonalPicksBannerTrailer {
    position: absolute;
    /* Not the inset shorthand: older TV / desktop-app browsers don't support it. */
    top: 0; right: 0; bottom: 0; left: 0;
    z-index: 0;
    overflow: hidden;
    opacity: 0;
    transition: opacity 1s ease;
    pointer-events: none;
    container-type: size;
    background: #000;
  }

  .seasonalPicksBannerTrailerVisible .seasonalPicksBannerTrailer { opacity: 1; }

  .seasonalPicksBannerTrailer video {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  /* Cover-fit a 16:9 iframe, slightly oversized to hide YouTube's edge chrome. */
  .seasonalPicksBannerTrailer iframe {
    position: absolute;
    top: 50%;
    left: 50%;
    /* Older browsers: fill the area (they skip the container-unit lines below). */
    width: 100%;
    height: 100%;
    width: max(100cqw, 177.78cqh);
    height: max(100cqh, 56.25cqw);
    transform: translate(-50%, -50%) scale(1.15);
    border: 0;
  }

  /* ===== Content ===== */
  .seasonalPicksBannerItemLogo {
    display: block;
    /* Wider for wide, thin logos: see sizeLogo(). */
    max-width: 300px;
    max-width: var(--seasonalPicksBannerLogoWidth, 300px);
    max-height: calc(50% - 45px);
    margin: 0.4em 0 1em;
    filter: drop-shadow(0 2px 12px rgba(0,0,0,0.6));
  }

  .seasonalPicksBannerContent > * { flex-shrink: 0; }

  /* Shares the spare room with the buttons' auto margin: half above the text, half below.
     Auto margins rather than justify-content: overflow then goes downwards, where
     fitSlideContent() can detect it. */
  .seasonalPicksBannerContent::before {
    content: "";
    flex: none;
    margin-top: auto;
  }

  /* Keep clear of the arrow buttons in the top-right corner; at most 2 lines. */
  .seasonalPicksBannerItemTitle {
    max-width: calc(100% - 8em);
    margin: 0;
    font-weight: 600;
    line-height: 1.15;
    overflow: hidden;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 2;
    line-clamp: 2;
    text-shadow: 0 2px 8px rgba(0,0,0,0.6);
  }

  .layout-tv .seasonalPicksBannerItemTitle { max-width: 75%; }

  /* No corner controls to avoid: use the full width. */
  .seasonalPicksBannerNoCornerControls .seasonalPicksBannerItemTitle { max-width: 100%; }
  @media screen and (max-width: 500px) {
    .seasonalPicksBannerItemTitle { max-width: 100%; font-size: 1.6em; }
  }

  /* Progressive trimming, applied by fitSlideContent() only when needed. */
  .seasonalPicksBannerFit-1 .seasonalPicksBannerItemOverview { -webkit-line-clamp: 2; line-clamp: 2; }
  .seasonalPicksBannerFit-2 .seasonalPicksBannerItemOverview { -webkit-line-clamp: 1; line-clamp: 1; }
  .seasonalPicksBannerFit-3 .seasonalPicksBannerItemOverview,
  .seasonalPicksBannerFit-4 .seasonalPicksBannerItemOverview,
  .seasonalPicksBannerFit-5 .seasonalPicksBannerItemOverview,
  .seasonalPicksBannerFit-6 .seasonalPicksBannerItemOverview { display: none; }
  .seasonalPicksBannerFit-4 .seasonalPicksBannerMetaGenres,
  .seasonalPicksBannerFit-5 .seasonalPicksBannerMetaGenres,
  .seasonalPicksBannerFit-6 .seasonalPicksBannerMetaGenres { display: none; }
  .seasonalPicksBannerFit-5 .seasonalPicksBannerItemLogo,
  .seasonalPicksBannerFit-6 .seasonalPicksBannerItemLogo { max-height: 60px; margin: 0 0 0.3em; }
  .seasonalPicksBannerFit-5 .seasonalPicksBannerItemTitle,
  .seasonalPicksBannerFit-6 .seasonalPicksBannerItemTitle { -webkit-line-clamp: 1; line-clamp: 1; font-size: 1.4em; }
  .seasonalPicksBannerFit-6 .seasonalPicksBannerMeta { display: none; }

  /* "Why it's here" label from Seasonal Picks. */
  .seasonalPicksBannerBadge {
    margin-bottom: 0.6em;
    padding: 0.2em 0.6em;
    border-radius: 2px;
    background: rgba(229, 9, 20, 0.92);
    color: #fff;
    font-size: 0.8em;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
    box-shadow: 0 1px 6px rgba(0,0,0,0.4);
  }

  .seasonalPicksBannerBadge-unwatched { background: rgba(255,255,255,0.2); }
  .seasonalPicksBannerBadge-seasonal { background: rgba(0, 128, 72, 0.92); }
  .seasonalPicksBannerBadge-recentlyadded { background: rgba(30, 110, 200, 0.92); }
  .seasonalPicksBannerFit-6 .seasonalPicksBannerBadge { display: none; }

  /* Label style "netflix": no box; an accent bar and spaced-out caps. */
  /* Sits under the title, so it spaces itself from the title rather than the details line. */
  .seasonalPicksBannerBadgeStyle-netflix .seasonalPicksBannerBadge {
    display: flex;
    align-items: center;
    margin: 0.55em 0 0;
    padding: 0;
    background: none !important;
    box-shadow: none;
    font-size: 0.85em;
    letter-spacing: 0.28em;
    text-shadow: 0 1px 6px rgba(0,0,0,0.8);
  }
  .seasonalPicksBannerBadgeStyle-netflix .seasonalPicksBannerBadge::before {
    content: "";
    flex: none;
    margin-right: 0.6em;
    width: 4px;
    height: 1.3em;
    border-radius: 1px;
    background: #e50914;
  }
  .seasonalPicksBannerBadgeStyle-netflix .seasonalPicksBannerBadge-seasonal::before { background: #1db954; }
  .seasonalPicksBannerBadgeStyle-netflix .seasonalPicksBannerBadge-unwatched::before { background: rgba(255,255,255,0.7); }
  .seasonalPicksBannerBadgeStyle-netflix .seasonalPicksBannerBadge-recentlyadded::before { background: #3fa9f5; }

  /* Label style "pill": frosted glass, normal case, an icon per reason. */
  .seasonalPicksBannerBadgeStyle-pill .seasonalPicksBannerBadge {
    padding: 0.3em 0.9em;
    border-radius: 999px;
    background: rgba(255,255,255,0.16) !important;
    border: 1px solid rgba(255,255,255,0.35);
    -webkit-backdrop-filter: blur(8px);
    backdrop-filter: blur(8px);
    text-transform: none;
    letter-spacing: 0.02em;
    font-size: 0.85em;
    font-weight: 600;
  }
  .seasonalPicksBannerBadgeStyle-pill .seasonalPicksBannerBadge::before { content: "\\2726"; margin-right: 0.45em; color: #ffd166; }
  .seasonalPicksBannerBadgeStyle-pill .seasonalPicksBannerBadge-seasonal::before { content: "\\2744"; color: #9be7c4; }
  .seasonalPicksBannerBadgeStyle-pill .seasonalPicksBannerBadge-newrelease::before { content: "\\25CF"; color: #ff5a5f; }
  .seasonalPicksBannerBadgeStyle-pill .seasonalPicksBannerBadge-unwatched::before { content: "\\25CC"; color: #ccc; }
  .seasonalPicksBannerBadgeStyle-pill .seasonalPicksBannerBadge-recentlyadded::before { content: "+"; color: #7cc4ff; font-weight: 800; }

  /* Label style "ribbon": a corner ribbon on the banner, away from the text. */
  .seasonalPicksBannerBadgeStyle-ribbon .seasonalPicksBannerBadge {
    position: absolute;
    top: 0;
    left: 0;
    z-index: 3;
    margin: 0;
    padding: 0.45em 2.2em 0.45em 1.4em;
    border-radius: 0;
    clip-path: polygon(0 0, 100% 0, calc(100% - 1.4em) 100%, 0 100%);
    box-shadow: none;
  }
  .seasonalPicksBannerHeroMode .seasonalPicksBannerBadgeStyle-ribbon .seasonalPicksBannerBadge { top: 56px; }

  /* Label style "inline": part of the details line, in an accent colour (moved there in JS). */
  .seasonalPicksBannerMeta .seasonalPicksBannerBadge {
    margin: 0;
    padding: 0;
    background: none !important;
    box-shadow: none;
    color: #46d369;
    font-size: 1em;
    letter-spacing: 0;
    text-transform: none;
  }
  .seasonalPicksBannerMeta .seasonalPicksBannerBadge-newseason,
  .seasonalPicksBannerMeta .seasonalPicksBannerBadge-newrelease { color: #ff4d55; }
  .seasonalPicksBannerMeta .seasonalPicksBannerBadge-recentlyadded { color: #5fb3ff; }

  .seasonalPicksBannerMeta {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    margin-top: 0.65em;
    font-weight: 500;
    text-shadow: 0 1px 4px rgba(0,0,0,0.7);
  }

  /* Spacing between the details (margins rather than flex gap, for older browsers). */
  .seasonalPicksBannerMeta > * { margin: 0.35em 0.75em 0 0; }

  .seasonalPicksBannerMetaRating {
    border: 1px solid rgba(255,255,255,0.6);
    border-radius: 2px;
    padding: 0 0.4em;
    font-size: 0.85em;
    line-height: 1.5;
  }

  .seasonalPicksBannerMetaGenres { opacity: 0.85; }

  .seasonalPicksBannerItemOverview {
    white-space: normal;
    width: 650px;
    min-width: 40%;
    max-width: 100%;
    margin: 0.75em 0 0;
    line-height: 1.45;
    text-overflow: ellipsis;
    display: -webkit-box;
    -webkit-box-orient: vertical;
    -webkit-line-clamp: 3;
    line-clamp: 3;
    overflow: hidden;
    text-shadow: 0 1px 4px rgba(0,0,0,0.8);
    max-height: 4.5em; /* 3 lines; a set height so it can be animated. */
    transition: opacity 0.6s ease, max-height 0.6s ease, margin-top 0.6s ease;
  }

  /* Like Netflix, let the trailer take over after a few seconds: the overview fades,
     then gives up its space so the title and details settle in the middle again. */
  .seasonalPicksBannerTrailerVisible .seasonalPicksBannerItemOverview {
    opacity: 0;
    max-height: 0;
    margin-top: 0;
    transition: opacity 1s ease 6s, max-height 0.8s ease 7s, margin-top 0.8s ease 7s;
  }

  /* fitSlideContent() measures with the overview at full size, also during a trailer. */
  .seasonalPicksBannerMeasuring .seasonalPicksBannerItemOverview {
    max-height: 4.5em;
    margin-top: 0.75em;
    transition: none;
  }

  .layout-tv .seasonalPicksBannerItemOverview {
    min-width: 55%;
    -webkit-line-clamp: 2;
    line-clamp: 2;
  }

  .seasonalPicksBannerButtons {
    display: flex;
    flex-wrap: nowrap;
    align-items: center;
    margin-top: auto;
    padding-top: 1.2em;
  }

  /* TV: the remote drives the slider, so hide the mouse controls, and make
     the focused button unmistakable. */
  .layout-tv .seasonalPicksBannerScrollButtonsContainer { display: none; }
  .layout-tv .seasonalPicksBannerItemButton:focus,
  .layout-tv .seasonalPicksBannerMute:focus {
    outline: 3px solid rgba(255,255,255,0.9);
    outline-offset: 2px;
  }

  .seasonalPicksBannerItemButton {
    width: fit-content !important;
    display: inline-flex !important;
    align-items: center;
    margin: 0 !important;
  }

  .seasonalPicksBannerButtons > * + * { margin-left: 0.6em !important; }
  .seasonalPicksBannerItemButton .material-icons { margin-right: 0.35em; }

  .seasonalPicksBannerItemButton .material-icons { font-size: 1.4em; }

  .seasonalPicksBannerInfoButton {
    background: rgba(109,109,110,0.7) !important;
    color: #fff !important;
  }

  .seasonalPicksBannerMute {
    display: none !important;
    border: 1px solid rgba(255,255,255,0.7) !important;
    border-radius: 50%;
    background: rgba(0,0,0,0.3) !important;
    color: #fff;
  }

  .seasonalPicksBannerTrailerVisible .seasonalPicksBannerMute { display: inline-flex !important; }

  /* Only with a mouse: phones and tablets use their own volume buttons (iOS ignores a page's). */
  .seasonalPicksBannerVolume {
    display: none;
    width: 100px;
    height: 24px;
    padding: 0;
    accent-color: #fff;
    cursor: pointer;
  }
  @media (hover: hover) and (min-width: 501px) {
    .seasonalPicksBannerTrailerVisible .seasonalPicksBannerVolume { display: block; }
  }

  .seasonalPicksBannerItemRating {
    display: inline-flex !important;
    align-items: center;
  }

  .starIcon {
    color: #f2b01e;
    font-size: 1.4em;
    margin-right: 0.125em;
    vertical-align: bottom;
  }

  @media screen and (max-width: 500px) {
    .seasonalPicksBannerItemLogo {
      max-width: 100%;
      max-height: 100px;
      height: auto;
      filter: drop-shadow(3px 3px 15px black);
    }

    .seasonalPicksBannerMetaGenres { display: none; }
  }

  /* ===== Hero mode ===== */
  .seasonalPicksBannerHeroMode .seasonalPicksBannerContainer { padding: 0 !important; margin-top: 0; }
  #homeTab.seasonalPicksBannerHeroMode { transform: translateY(-120px); }

  .seasonalPicksBannerHeroMode .splide.cardScalable {
    border-radius: unset !important;
    border: 0 !important;
    background: transparent;
    box-shadow: none !important;
    margin-bottom: calc(-1 * var(--ec-overlap));
  }

  /* How far the home rows below overlap the bottom of the hero banner.
     Hero content is padded by the same amount so it never sits under them. */
  .seasonalPicksBannerHeroMode .seasonalPicksBannerContainer { --ec-overlap: 170px; }
  .seasonalPicksBannerHeroMode .seasonalPicksBannerHeight-250 { --ec-overlap: 20px; }
  .seasonalPicksBannerHeroMode .seasonalPicksBannerHeight-300 { --ec-overlap: 45px; }
  .seasonalPicksBannerHeroMode .seasonalPicksBannerHeight-360 { --ec-overlap: 75px; }
  .seasonalPicksBannerHeroMode .seasonalPicksBannerHeight-400 { --ec-overlap: 105px; }
  .seasonalPicksBannerHeroMode .seasonalPicksBannerHeight-500 { --ec-overlap: 150px; }

  .seasonalPicksBannerHeroMode .seasonalPicksBannerScrollButtonsContainer { margin-right: 3.3%; margin-right: max(env(safe-area-inset-left), 3.3%); }
  .seasonalPicksBannerHeroMode .seasonalPicksBannerScrollButtonsContainer .emby-scrollbuttons { padding-top: 120px; }


  .seasonalPicksBannerHeroMode .seasonalPicksBannerItemBanner .seasonalPicksBannerBackdrop {
    -webkit-mask-image: linear-gradient(
      to bottom,
      rgba(0,0,0,1) 40%,
      rgba(0,0,0,0.9) 55%,
      rgba(0,0,0,0.4) 70%,
      rgba(0,0,0,0) 100%
    );
    mask-image: linear-gradient(
      to bottom,
      rgba(0,0,0,1) 40%,
      rgba(0,0,0,0.9) 55%,
      rgba(0,0,0,0.4) 70%,
      rgba(0,0,0,0) 100%
    );
  }

  .seasonalPicksBannerHeroMode .seasonalPicksBannerItemBanner .seasonalPicksBannerBackdrop::after {
    content: "";
    position: absolute;
    /* Not the inset shorthand: older TV / desktop-app browsers don't support it. */
    top: 0; right: 0; bottom: 0; left: 0;
    z-index: 1;
    background: linear-gradient(
      135deg,
      rgba(0,0,0,0.95) 0%,
      rgba(0,0,0,0.85) 15%,
      rgba(0,0,0,0.6) 30%,
      rgba(0,0,0,0.3) 50%,
      rgba(0,0,0,0.1) 65%,
      rgba(0,0,0,0) 80%
    );
  }

  .seasonalPicksBannerHeroMode .seasonalPicksBannerItemBanner .seasonalPicksBannerContent {
    padding: 90px 3.3% calc(var(--ec-overlap) + 16px);
    padding: 90px max(env(safe-area-inset-right), 3.3%) calc(var(--ec-overlap) + 16px);
    background: none !important;
  }
</style>
`;

const GUID = "7733fe85-0346-42aa-b1f3-0f09c14f0c3d";
const HOME_CONTAINER_SELECTOR = "#indexPage:not(.hide) #homeTab.is-active .homeSectionsContainer";
const BANNER_ADDED_CLASS = "seasonalPicksBannerAdded";
const BANNER_LOADING_CLASS = "seasonalPicksBannerLoading";
const TRAILER_START_TIMEOUT = 10000; // Give up if a trailer hasn't started playing by then.
const TRAILER_MAX_DURATION = 360000; // Safety cap (a trailer whose end is never reported).
const TRAILER_WAIT_MAX = 40000; // A trailer gets this long, from when it starts loading, to start playing.
const YOUTUBE_ORIGIN = "https://www.youtube-nocookie.com";
const initializingContainers = new WeakSet();
const initializedContainers = new WeakSet();
const sliderControllers = new Set();
let trailersMuted = true;

/* ===== Trailer sound, remembered on this device ===== */
const SOUND_STORAGE_KEY = "seasonalPicksBanner-trailerSound";
let trailerSoundWanted = loadTrailerSound();
let userHasInteracted = false;
["pointerdown", "mousedown", "touchend", "keydown"].forEach((type) =>
    window.addEventListener(type, () => { userHasInteracted = true; }, { capture: true, passive: true }));

// Storage can be unavailable (private windows, some TV apps): the choice then lasts until a reload.
function loadTrailerSound() {
    try { return localStorage.getItem(SOUND_STORAGE_KEY) === "on"; } catch { return false; }
}

function saveTrailerSound(on) {
    trailerSoundWanted = on;
    try { localStorage.setItem(SOUND_STORAGE_KEY, on ? "on" : "off"); } catch { /* See above. */ }
}

// The volume (1-100) sound comes back at. Never 0: that's saved as "off" instead.
const VOLUME_STORAGE_KEY = "seasonalPicksBanner-trailerVolume";
let savedTrailerVolume = loadTrailerVolume();
let trailerVolume = savedTrailerVolume; // Follows the slider while it's dragged.

function loadTrailerVolume() {
    try {
        const volume = Math.round(Number(localStorage.getItem(VOLUME_STORAGE_KEY)));
        return volume >= 1 && volume <= 100 ? volume : 100;
    } catch { return 100; }
}

function saveTrailerVolume(volume) {
    savedTrailerVolume = volume;
    try { localStorage.setItem(VOLUME_STORAGE_KEY, String(volume)); } catch { /* See above. */ }
}

// Browsers block sound (and may pause the video) until the page has been clicked or a key pressed.
function canPlaySound() {
    return navigator.userActivation ? navigator.userActivation.hasBeenActive : userHasInteracted;
}

/* ===== Utils ===== */
function shuffle(input) {
    const array = input.slice(); // don't mutate original
    for (let i = array.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
}

// While a season is on, the banner opens on one of its titles (a random one; the server marks them).
function seasonalFirst(items) {
    const seasonal = items.filter((item) => item.seasonal);
    if (!seasonal.length || items[0].seasonal) return items;
    const lead = seasonal[Math.floor(Math.random() * seasonal.length)];
    return [lead].concat(items.filter((item) => item !== lead));
}

// Chromium 76 (Samsung TV app) cannot parse optional chaining or nullish coalescing, so this file avoids both
// and older-browser code paths stay plain.
function playSafely(media) {
    const promise = media.play();
    return promise && promise.catch ? promise : Promise.resolve();
}

function activeSlideElement(splide) {
    const slide = splide.Components.Slides.getAt(splide.index);
    return slide ? slide.slide : null;
}

function escapeHtml(value) {
    return String(value == null ? "" : value).replace(/[&<>"']/g, (c) => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
    })[c]);
}

// Overviews from some metadata providers contain HTML; keep only the text.
function toPlainText(value) {
    if (typeof value !== "string" || !value) return "";
    return new DOMParser().parseFromString(value, "text/html").body.textContent || "";
}

const LOCALIZATION = {
    play: { en: "Play", fr: "Lecture", es: "Reproducir", de: "Abspielen", it: "Riproduci", pt: "Reproduzir", zh: "播放", ja: "再生", ru: "Смотреть" },
    moreInfo: { en: "More Info", fr: "Plus d'infos", es: "Más información", de: "Mehr Infos", it: "Altre info", pt: "Mais informações", zh: "更多信息", ja: "詳細情報", ru: "Подробнее" },
    mute: { en: "Mute", fr: "Couper le son", es: "Silenciar", de: "Stumm", it: "Disattiva audio", pt: "Silenciar", zh: "静音", ja: "ミュート", ru: "Выключить звук" },
    volume: { en: "Volume", fr: "Volume", es: "Volumen", de: "Lautstärke", it: "Volume", pt: "Volume", zh: "音量", ja: "音量", ru: "Громкость" },
    unmute: { en: "Unmute", fr: "Activer le son", es: "Activar sonido", de: "Ton an", it: "Attiva audio", pt: "Ativar som", zh: "取消静音", ja: "ミュート解除", ru: "Включить звук" },
};

// Season labels by plural category (Intl.PluralRules).
const SEASON_LABELS = {
    en: { one: "Season", other: "Seasons" },
    fr: { one: "saison", other: "saisons" },
    es: { one: "temporada", other: "temporadas" },
    de: { one: "Staffel", other: "Staffeln" },
    it: { one: "stagione", other: "stagioni" },
    pt: { one: "temporada", other: "temporadas" },
    zh: { other: "季" },
    ja: { other: "シーズン" },
    ru: { one: "сезон", few: "сезона", many: "сезонов", other: "сезона" },
};

function getLanguage() {
    return (navigator.language || "en").slice(0, 2);
}

function getLocalizedString(key) {
    const lang = getLanguage();
    return (LOCALIZATION[key] && (LOCALIZATION[key][lang] || LOCALIZATION[key].en)) || "";
}

function formatSeasons(count) {
    let lang = getLanguage();
    if (!SEASON_LABELS[lang]) lang = "en";
    const labels = SEASON_LABELS[lang];
    let category = "other";
    try { category = new Intl.PluralRules(lang).select(count); } catch { /* keep "other" */ }
    return `${count} ${labels[category] || labels.other}`;
}

function formatRuntime(minutes) {
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (!h) return `${m}m`;
    return m ? `${h}h ${m}m` : `${h}h`;
}

function getBaseUrl() {
    let baseUrl = Emby.Page.baseUrl() + "/";
    if (window.location.href.includes("/index.html")) baseUrl += "index.html";
    return baseUrl;
}

function isTvLayout() {
    return document.documentElement.classList.contains("layout-tv");
}

// A TV's own browser (Samsung Tizen, LG webOS, other smart TVs), whatever layout Jellyfin
// is in: TV apps that run the desktop layout are still on TV hardware.
function isTvDevice() {
    return /Tizen|Web0S|webOS|SMART-TV|SmartTV|HbbTV/i.test(navigator.userAgent || "");
}

function isMobileLayout() {
    return document.documentElement.classList.contains("layout-mobile");
}

const AUTO_HEIGHT = -1;

// Per-device height setting, falling back to the desktop one. -1 means "auto".
function getBannerHeightSetting(data) {
    const fallback = parseInt(data.bannerHeight, 10) || 360;
    if (isTvLayout()) return parseInt(data.bannerHeightTv, 10) || fallback;
    if (isMobileLayout()) return parseInt(data.bannerHeightMobile, 10) || fallback;
    return fallback;
}

// Auto: a share of the screen height, so the banner looks the same on a
// laptop and a 4K monitor.
function getBannerHeight(data) {
    const setting = getBannerHeightSetting(data);
    if (setting !== AUTO_HEIGHT) return setting;
    const share = data.useHeroLayout ? 0.6 : 0.42;
    return Math.max(250, Math.round(window.innerHeight * share));
}

// How far the home rows overlap the bottom of a hero banner of this height
// (matches the fixed sizes: 360 -> ~75px, 600 -> 170px).
function getHeroOverlap(height) {
    return Math.min(170, Math.max(20, Math.round((height - 230) * 0.55)));
}

function applyBannerHeight(containerElem, data, height) {
    for (const c of [...containerElem.classList]) {
        if (c.startsWith("seasonalPicksBannerHeight-")) containerElem.classList.remove(c);
    }
    containerElem.classList.add(`seasonalPicksBannerHeight-${height}`);
    // Auto heights don't match a fixed size class, so set the overlap directly.
    if (getBannerHeightSetting(data) === AUTO_HEIGHT) {
        containerElem.style.setProperty("--ec-overlap", `${getHeroOverlap(height)}px`);
    }
}

function splideHeight(data, height) {
    // Add 180px in hero mode to compensate for the navbar overlay.
    return `${height + (data.useHeroLayout ? 180 : 0)}px`;
}

function isSliderVisible(containerElem) {
    return !document.hidden && containerElem.isConnected && !!containerElem.closest(HOME_CONTAINER_SELECTOR);
}

/* ===== Slide parts ===== */
function buildRating(item) {
    const rating = typeof item.community_rating === "number" ? Number(item.community_rating.toFixed(1)) : 0;
    if (rating === 0) return "";
    return `<span class="seasonalPicksBannerItemRating starRatingContainer">
            <span class="material-icons starIcon star" aria-hidden="true"></span>${rating}
          </span>`;
}

function buildMeta(item, data) {
    // Label style "inline": the reason leads the details line.
    const parts = [data.badgeStyle === "inline" ? badgeHtml(item) : "", buildRating(item)];

    if (data.showMetadata) {
        if (item.year) parts.push(`<span>${escapeHtml(item.year)}</span>`);
        if (item.official_rating) parts.push(`<span class="seasonalPicksBannerMetaRating">${escapeHtml(item.official_rating)}</span>`);
        if (item.season_count) parts.push(`<span>${escapeHtml(formatSeasons(item.season_count))}</span>`);
        else if (item.runtime_minutes) parts.push(`<span>${escapeHtml(formatRuntime(item.runtime_minutes))}</span>`);
        if (Array.isArray(item.genres) && item.genres.length) {
            parts.push(`<span class="seasonalPicksBannerMetaGenres">${item.genres.map(escapeHtml).join(" · ")}</span>`);
        }
    }

    const html = parts.filter(Boolean).join("");
    return html ? `<div class="seasonalPicksBannerMeta">${html}</div>` : "";
}

function buildLogoOrTitle(item, reduceImageSizes) {
    if (!item.hasLogo) return `<h1 class="seasonalPicksBannerItemTitle">${escapeHtml(item.name)}</h1>`;
    const logoSize = reduceImageSizes ? `?width=${LOGO_MAX_WIDTH}` : "";
    return `<img class="seasonalPicksBannerItemLogo" src="../Items/${encodeURIComponent(item.id)}/Images/Logo/0${logoSize}" alt="${escapeHtml(item.name)}"/>`;
}

function buildOverview(item) {
    const overview = toPlainText(item && item.overview);
    return overview ? `<p class="seasonalPicksBannerItemOverview">${escapeHtml(overview)}</p>` : "";
}

function buildButtons(data, hasTrailer) {
    const buttons = [];

    if (data.showPlayButton) {
        // Custom text overrides the localized default.
        const label = data.playButtonText || getLocalizedString("play");
        // On TV the submit style reads as "focused", so it is only applied while the slide has focus.
        const submitClass = isTvLayout() ? "" : " button-submit";
        buttons.push(`<button is="emby-button" type="button" data-ec-action="play"
                        class="seasonalPicksBannerItemButton seasonalPicksBannerPlayButton raised${submitClass} emby-button">
                        <span class="material-icons play_arrow" aria-hidden="true"></span><span>${escapeHtml(label)}</span>
                      </button>`);
    }

    if (data.showInfoButton) {
        buttons.push(`<button is="emby-button" type="button" data-ec-action="info"
                        class="seasonalPicksBannerItemButton seasonalPicksBannerInfoButton raised emby-button">
                        <span class="material-icons info" aria-hidden="true"></span><span>${escapeHtml(getLocalizedString("moreInfo"))}</span>
                      </button>`);
    }

    if (hasTrailer && data.showMuteButton !== false) {
        buttons.push(`<button is="paper-icon-button-light" type="button" data-ec-action="mute"
                        class="seasonalPicksBannerMute paper-icon-button-light" title="${escapeHtml(getLocalizedString("unmute"))}">
                        <span class="material-icons volume_off" aria-hidden="true"></span>
                      </button>`);
        // TVs: the remote has volume buttons, and its left/right moves between the banner's buttons.
        if (!isTvLayout() && !isTvDevice()) {
            const label = escapeHtml(getLocalizedString("volume"));
            buttons.push(`<input type="range" min="0" max="100" step="1" value="0" class="seasonalPicksBannerVolume" title="${label}" aria-label="${label}"/>`);
        }
    }

    return buttons.length ? `<div class="seasonalPicksBannerButtons">${buttons.join("")}</div>` : "";
}

function buildBannerSizeParam(reduceImageSizes) {
    if (!reduceImageSizes) return "";
    const w = Math.max(window.screen.width, window.screen.height);
    return `?width=${w}`;
}

/* ===== Logo size ===== */
const LOGO_MIN_WIDTH = 300;
const LOGO_MAX_WIDTH = 440;
const LOGO_AREA = 31500; // 300 x 105, a typical logo.

// Give wide, thin logos more width, so they look about as big as the others.
function sizeLogo(img) {
    if (!img.naturalWidth || !img.naturalHeight) return;
    const width = Math.sqrt(LOGO_AREA * img.naturalWidth / img.naturalHeight);
    const clamped = Math.round(Math.min(LOGO_MAX_WIDTH, Math.max(LOGO_MIN_WIDTH, width)));
    img.style.setProperty("--seasonalPicksBannerLogoWidth", `${clamped}px`);
}

/* ===== Line the banner up with whole screen pixels ===== */
// The side padding is a percentage, so the banner's edges usually fall part way through a pixel.
// The browser then blends the backdrop and the dark gradient there separately, which leaves a
// bright line down the edge. Returns whether the banner's size or position changed.
function snapToPixels(splideElem) {
    const before = `${splideElem.style.marginLeft}|${splideElem.style.marginRight}`;
    splideElem.style.marginLeft = splideElem.style.marginRight = "";
    const rect = splideElem.querySelector(".splide__track").getBoundingClientRect();
    if (rect.width) {
        const dpr = window.devicePixelRatio || 1;
        // Less than a hundredth of a pixel off counts as lined up.
        const left = Math.ceil(rect.left * dpr - 0.01) / dpr - rect.left;
        const right = rect.right - Math.floor(rect.right * dpr + 0.01) / dpr;
        splideElem.style.marginLeft = `${left.toFixed(4)}px`;
        splideElem.style.marginRight = `${right.toFixed(4)}px`;
    }
    return before !== `${splideElem.style.marginLeft}|${splideElem.style.marginRight}`;
}

/* ===== Fit text to the banner ===== */
const FIT_LEVELS = 6;

// Trim a slide's content step by step until nothing overflows (and so nothing
// can sit under the buttons or outside the banner).
function fitSlideContent(content) {
    for (let level = 1; level <= FIT_LEVELS; level++) content.classList.remove(`seasonalPicksBannerFit-${level}`);
    if (!content.clientHeight) return; // Not laid out (e.g. page hidden); refit later.

    content.classList.add("seasonalPicksBannerMeasuring");
    for (let level = 1; level <= FIT_LEVELS && content.scrollHeight > content.clientHeight + 1; level++) {
        if (level > 1) content.classList.remove(`seasonalPicksBannerFit-${level - 1}`);
        content.classList.add(`seasonalPicksBannerFit-${level}`);
    }
    content.classList.remove("seasonalPicksBannerMeasuring");
}

function fitAllSlides(containerElem) {
    containerElem.querySelectorAll(".seasonalPicksBannerContent").forEach(fitSlideContent);
}

/* ===== Splide (bundled with the plugin) ===== */
function ensureSplideLoaded() {
    return new Promise((resolve, reject) => {
        if (!document.querySelector('link[data-seasonalpicksbanner-splide="1"]')) {
            const l = document.createElement("link");
            l.rel = "stylesheet";
            l.href = ApiClient.getUrl("seasonalpicksbanner/splide.css");
            l.setAttribute("data-seasonalpicksbanner-splide", "1");
            document.head.appendChild(l);
        }

        if (window.Splide) return resolve();

        const existing = document.querySelector('script[data-seasonalpicksbanner-splide="1"]');
        if (existing) {
            existing.addEventListener("load", resolve, { once: true });
            existing.addEventListener("error", reject, { once: true });
            return;
        }

        const s = document.createElement("script");
        s.type = "text/javascript";
        s.src = ApiClient.getUrl("seasonalpicksbanner/splide.js");
        s.setAttribute("data-seasonalpicksbanner-splide", "1");
        s.addEventListener("load", resolve, { once: true });
        s.addEventListener("error", reject, { once: true });
        document.head.appendChild(s);
    });
}

/* ===== Render ===== */
// Which part of the backdrop stays in view when it's cropped to the banner (any layout).
const BACKDROP_POSITIONS = { top: "0%", upper: "25%", center: "50%", lower: "75%", bottom: "100%" };

function renderSlide(item, data, baseUrl, hasTrailer) {
    // On TV the remote should land on the buttons, not the slide link around them.
    const tvSkipLink = isTvLayout() && (data.showPlayButton || data.showInfoButton) ? ' tabindex="-1"' : "";
    const backdropUrl = `../Items/${encodeURIComponent(item.id)}/Images/Backdrop/0${buildBannerSizeParam(data.reduceImageSizes)}`;
    const positionY = BACKDROP_POSITIONS[data.heroBackdropPosition] || BACKDROP_POSITIONS.center;

    return `
  <a href="${baseUrl}#/details?id=${encodeURIComponent(item.id)}"
     data-ec-id="${escapeHtml(item.id)}"${tvSkipLink}
     class="seasonalPicksBannerItemBanner splide__slide">
    <div class="seasonalPicksBannerBackdrop" style="background-image:url('${backdropUrl}');background-position:center ${positionY};"></div>
    <div class="seasonalPicksBannerContent">
      ${buildBadge(item, data, "above")}
      ${buildLogoOrTitle(item, data.reduceImageSizes)}
      ${buildBadge(item, data, "below")}
      ${buildMeta(item, data)}
      ${buildOverview(item)}
      ${buildButtons(data, hasTrailer)}
    </div>
  </a>`;
}

/* ===== Seasonal Picks badges ===== */
const SEASONAL_PICKS_BADGE_TIMEOUT = 1500; // Don't hold the banner up for long.

const normalizeId = (id) => String(id || "").replace(/-/g, "").toLowerCase();
const NEW_SEASON_LABEL = "New Season Added";

// Seasonal Picks' reason wins; otherwise the banner's own "New Season Added" check.
function getBadge(item) {
    if (item.badge) return item.badge;
    if (item.new_season) return { label: NEW_SEASON_LABEL, kind: "NewSeason", reason: `Season ${item.new_season}` };
    return null;
}

// Short "why it's here" label, from Seasonal Picks' kind and reason.
function badgeLabel(pick, activeSeasons) {
    switch (pick.kind) {
        // Same wording as the banner's own label; the reason ("New season: Season 3 (2026)") is the tooltip.
        case "NewSeason": return NEW_SEASON_LABEL;
        case "NewRelease": return "New release";
        case "Seasonal": return activeSeasons && activeSeasons.length ? `${activeSeasons[0]} pick` : "Seasonal pick";
        case "RecentlyAdded": return "Recently added";
        case "Unwatched": return "Not watched yet";
        default: return "";
    }
}

// Asks Seasonal Picks why each title is in its Editor's Choice collection.
// Optional: if Seasonal Picks doesn't offer this, the banner just has no badges.
async function attachSeasonalPicksBadges(data) {
    if (!data || !data.seasonalPicksBadges) return data;
    let timer = null;
    try {
        const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new Error("timeout")), SEASONAL_PICKS_BADGE_TIMEOUT); });
        const response = await Promise.race([
            ApiClient.fetch({ url: ApiClient.getUrl("SeasonalPicks/EditorsChoice"), type: "GET" }),
            timeout,
        ]);
        const info = await response.json();
        const byId = new Map(((info && info.items) || []).map((pick) => [normalizeId(pick.id), pick]));
        for (const item of data.favourites || []) {
            const pick = byId.get(normalizeId(item.id));
            const label = pick && badgeLabel(pick, info.activeSeasons);
            if (label) item.badge = { label, kind: pick.kind, reason: pick.reason || "" };
        }
    } catch (e) {
        console.log("Seasonal Picks Banner: Seasonal Picks' EditorsChoice API isn't available; using the collection's reasons.", (e && e.message) || e);
    } finally {
        clearTimeout(timer);
    }

    // Fallback: the reason Seasonal Picks wrote into the collection's description (sent by our server).
    for (const item of data.favourites || []) {
        if (!item.badge && item.pick_reason) item.badge = badgeFromReason(item.pick_reason);
    }
    return data;
}

// Label from a reason line such as "New season: Season 3 (2026)", "Christmas pick" or "Not watched yet".
function badgeFromReason(reason) {
    const text = String(reason).trim();
    if (/^new season/i.test(text)) return { label: NEW_SEASON_LABEL, kind: "NewSeason", reason: text };
    if (/^new release/i.test(text)) return { label: "New release", kind: "NewRelease", reason: text };
    if (/^recently added/i.test(text)) return { label: "Recently added", kind: "RecentlyAdded", reason: text };
    if (/ (pick|rewatch)$/i.test(text)) return { label: text, kind: "Seasonal", reason: text };
    if (/not watched yet/i.test(text)) return { label: "Not watched yet", kind: "Unwatched", reason: text };
    return text.length <= 32 ? { label: text, kind: "Other", reason: text } : null;
}

const BADGE_STYLES = ["netflix", "tag", "pill", "ribbon", "inline"];

function getBadgeStyle(data) {
    return BADGE_STYLES.includes(data.badgeStyle) ? data.badgeStyle : "netflix";
}

// Where the label goes: under the title for the Netflix style, in the details line for
// "inline" (see buildMeta), above the title otherwise.
function buildBadge(item, data, position) {
    const style = getBadgeStyle(data);
    if (style === "inline") return "";
    const wanted = style === "netflix" ? "below" : "above";
    return position === wanted ? badgeHtml(item) : "";
}

function badgeHtml(item) {
    const badge = getBadge(item);
    if (!badge) return "";
    const kind = String(badge.kind).toLowerCase().replace(/[^a-z]/g, "");
    return `<div class="seasonalPicksBannerBadge seasonalPicksBannerBadge-${kind}" title="${escapeHtml(badge.reason)}">${escapeHtml(badge.label)}</div>`;
}

/* ===== Playback ===== */
async function resolvePlayback(item) {
    const userId = ApiClient.getCurrentUserId();

    if (item.type === "series") {
        // Next Up covers both "resume the episode in progress" and "start the next one".
        const nextUp = await ApiClient.getJSON(ApiClient.getUrl("Shows/NextUp", {
            SeriesId: item.id, UserId: userId, Limit: 1, EnableResumable: true,
        }));
        let episode = nextUp && nextUp.Items ? nextUp.Items[0] : null;
        if (!episode) {
            // Nothing up next (e.g. all watched): start from S1E1. Skip missing (placeholder)
            // episodes, and specials, which sort first as season 0.
            const episodes = await ApiClient.getJSON(ApiClient.getUrl(`Shows/${encodeURIComponent(item.id)}/Episodes`, {
                UserId: userId, IsMissing: false, Limit: 50,
            }));
            const list = (episodes && episodes.Items) || [];
            episode = list.find((e) => e.ParentIndexNumber !== 0) || list[0];
        }
        if (!episode) return null;
        return { id: episode.Id, startTicks: (episode.UserData && episode.UserData.PlaybackPositionTicks) || 0 };
    }

    const full = await ApiClient.getItem(userId, item.id);
    return { id: item.id, startTicks: (full && full.UserData && full.UserData.PlaybackPositionTicks) || 0 };
}

// Starts playback in this browser by sending a "play now" command to our own session.
async function playItem(item) {
    try {
        const target = await resolvePlayback(item);
        if (!target) throw new Error("Nothing to play");

        const deviceId = ApiClient.deviceId();
        const sessions = await ApiClient.getSessions({ DeviceId: deviceId });
        const session = (sessions || []).find((s) => s.DeviceId === deviceId && s.SupportsRemoteControl);
        if (!session) throw new Error("Current session not found");

        await ApiClient.fetch({
            url: ApiClient.getUrl(`Sessions/${encodeURIComponent(session.Id)}/Playing`, {
                PlayCommand: "PlayNow",
                ItemIds: target.id,
                StartPositionTicks: target.startTicks,
            }),
            type: "POST",
        });
    } catch (e) {
        console.warn("Seasonal Picks Banner: could not start playback, opening details instead.", e);
        Emby.Page.showItem(item.id);
    }
}

/* ===== Background trailers ===== */
// Diagnostics for "why is no trailer playing?" (browser console, Settings > Diagnostics on the TV app).
function logTrailerSetup(data, items, useTrailers) {
    const prefix = "Seasonal Picks Banner: ";
    const withTrailer = items.filter((item) => item.trailer).length;
    if (data.trailerMode === "off") {
        console.info(prefix + "trailers are off (settings > Trailers).");
    } else if (!withTrailer) {
        console.info(prefix + "none of the " + items.length + " titles has a trailer Jellyfin knows about (local trailer file, or a YouTube trailer from TMDb metadata).");
    } else if (!useTrailers) {
        console.info(prefix + withTrailer + " titles have trailers, but they aren't played here (" + (isTvLayout() ? "TV layout: see Trailers > Play trailers in TV layout" : "data saver is on") + ").");
    } else {
        console.info(prefix + withTrailer + " of " + items.length + " titles have trailers.");
    }
}

function logTrailer(what, source, reason) {
    const localName = source.theme ? "theme video" : "local trailer";
    const name = source.kind === "youtube" ? "YouTube trailer " + source.key : (source.converted ? "converted " + localName : localName + " file");
    console.info("Seasonal Picks Banner: " + what + ": " + name + (reason ? " (" + reason + ")" : "") + ".");
}

// What YouTube's player error codes mean, in plain words.
function youTubeErrorText(code) {
    switch (Number(code)) {
        case 2: return "YouTube error 2: bad video id";
        case 5: return "YouTube error 5: the browser can't play it";
        case 100: return "YouTube error 100: removed or private";
        case 101:
        case 150: return "YouTube error " + code + ": the owner doesn't allow it on other sites";
        case 152: return "YouTube error 152: not available here";
        case 153: return "YouTube error 153: YouTube wants to know which site it's on (referrer blocked, e.g. by an extension or proxy)";
        default: return "YouTube error " + code;
    }
}

// Trailers are opt-in (Trailers setting), so a device's "reduce motion" preference doesn't
// switch them off: on Windows that's simply "Animation effects" off, and it hid them entirely.
// On TVs (Jellyfin's TV layout, or a TV's own browser in any layout) only when the
// "Play trailers on TVs" setting is on: trailers are the heaviest thing on the home screen.
function trailersAllowed(data) {
    if ((isTvLayout() || isTvDevice()) && !(data && data.trailersOnTvLayout)) return false;
    if ((navigator.connection && navigator.connection.saveData)) return false;
    return true;
}

function postToYouTube(iframe, func, args = []) {
    if (iframe.contentWindow) iframe.contentWindow.postMessage(JSON.stringify({ event: "command", func, args }), YOUTUBE_ORIGIN);
}

function createTrailerController(containerElem, splide, data, itemsById) {
    let delayTimer = null;
    let startTimer = null;
    let capTimer = null;
    let current = null; // { slide, wrapper, media, kind, onMessage }

    const autoplayOn = () => !!data.autoplay;
    const Autoplay = () => splide.Components.Autoplay;
    // The Splide toggle carries is-active unless the user has stopped autoplay.
    const userStopped = () => {
        const toggle = containerElem.querySelector(".splide__toggle");
        return !(toggle && toggle.classList.contains("is-active"));
    };

    function holdSlide() {
        if (autoplayOn()) Autoplay().pause(false);
    }

    function releaseSlide(advance) {
        if (!autoplayOn() || userStopped()) return;
        Autoplay().play();
        if (advance) splide.go(">");
    }

    // Hover/focus can restart autoplay mid-trailer; keep the slide held.
    splide.on("autoplay:play", () => {
        if ((current && current.started) || heldForTrailer) holdSlide();
    });

    // The slide's time is nearly up but its trailer is still on the way (waiting for the
    // delay, or loading): hold the slide so the trailer isn't lost. Slides without a trailer
    // are never held. Released when the trailer has finished, or when it fails or doesn't
    // start within TRAILER_WAIT_MAX.
    let heldForTrailer = false;
    let waitTimer = null;
    splide.on("autoplay:playing", (rate) => {
        if (rate < 0.97 || heldForTrailer) return;
        const trailerOnTheWay = (current && !current.started) || delayTimer;
        if (!trailerOnTheWay) return;
        heldForTrailer = true;
        holdSlide();
    });

    function clearTimers() {
        clearTimeout(delayTimer);
        clearTimeout(startTimer);
        clearTimeout(capTimer);
        clearTimeout(waitTimer);
        delayTimer = startTimer = capTimer = waitTimer = null;
    }

    // advance: move on to the next slide (the trailer finished, or the slide's time is up).
    function stop({ advance = false, release = true } = {}) {
        clearTimers();
        const wasHeld = heldForTrailer;
        heldForTrailer = false;

        let started = false;
        if (current) {
            const { slide, wrapper, media, onMessage } = current;
            started = current.started;
            current = null;

            if (onMessage) window.removeEventListener("message", onMessage);
            if (media instanceof HTMLVideoElement) {
                media.pause();
                media.removeAttribute("src");
                media.load();
            }
            slide.classList.remove("seasonalPicksBannerTrailerVisible");
            // Let the fade-out finish before removing the element.
            setTimeout(() => wrapper.remove(), 1000);
        }

        // Only a slide that was held (playing trailer, or waiting for one) has anything to release.
        if (release && (started || wasHeld)) releaseSlide(advance);
    }

    // The trailer failed or never started: if the slide was held waiting for it, its time is
    // up, so move on; otherwise it just carries on with its normal time.
    function giveUp() {
        if (current && !current.started) console.info("Seasonal Picks Banner: no trailer could be played for this title; showing the backdrop.");
        stop({ advance: heldForTrailer });
    }

    // The sources to try for a trailer, best first: the local file as it is, the local file
    // converted by the server to H.264/AAC MP4 (most trailers are .mkv, which browsers often
    // can't play as-is), then each YouTube trailer (many don't allow embedding).
    function trailerSources(trailer) {
        const sources = [];
        // A local file: as it is, then converted by the server.
        const addLocal = (id, theme) => {
            sources.push({ kind: "local", theme, url: ApiClient.getUrl(`Videos/${encodeURIComponent(id)}/stream`, {
                static: true,
                // "ApiKey" is the current query parameter; the legacy "api_key" is
                // rejected by newer servers unless legacy authorization is on.
                ApiKey: ApiClient.accessToken(),
            }) });
            sources.push({ kind: "local", theme, converted: true, url: ApiClient.getUrl(`Videos/${encodeURIComponent(id)}/stream.mp4`, {
                Container: "mp4",
                VideoCodec: "h264",
                AudioCodec: "aac",
                MaxWidth: 1920,
                VideoBitrate: 8000000,
                AudioBitrate: 192000,
                DeviceId: ApiClient.deviceId(),
                ApiKey: ApiClient.accessToken(),
            }) });
        };
        if (trailer.id) addLocal(trailer.id, false);
        // The theme video (the clip Jellyfin plays behind details pages): local, so it plays on TVs too.
        if (trailer.themeId) addLocal(trailer.themeId, true);
        for (const key of trailer.youtube || []) sources.push({ kind: "youtube", key });
        return sources;
    }

    // The current source failed or never started: move on to the next one, or give up.
    function retryOrStop() {
        if (!current) return;
        if (current.started) {
            // Broke off mid-play: it held the slide, so move on.
            stop({ advance: true });
            return;
        }
        playNextSource();
    }

    function onStarted() {
        if (!current) return;
        clearTimeout(startTimer);
        clearTimeout(waitTimer);
        current.started = true;
        holdSlide();
        current.slide.classList.add("seasonalPicksBannerTrailerVisible");
        updateMuteButtons();
        capTimer = setTimeout(() => stop({ advance: true }), TRAILER_MAX_DURATION);
        // Not paused just because the pointer is already over the banner (e.g. after clicking
        // an arrow): only moving onto the banner pauses a trailer that is playing.
    }

    function clearMedia() {
        if (!current) return;
        if (current.onMessage) window.removeEventListener("message", current.onMessage);
        current.onMessage = null;
        if (current.media instanceof HTMLVideoElement) {
            current.media.pause();
            current.media.removeAttribute("src");
            current.media.load();
        }
        if (current.media) current.media.remove();
        current.media = null;
    }

    function playNextSource() {
        clearTimeout(startTimer);
        if (current.source) logTrailer("couldn't play", current.source, current.failReason);
        current.failReason = null;
        current.lastState = null;
        clearMedia();
        const source = current.sources.shift();
        current.source = source;
        if (!source) {
            giveUp();
            return;
        }

        // Without a mute button there'd be no way to turn remembered sound off again.
        trailersMuted = !(trailerSoundWanted && data.showMuteButton !== false && canPlaySound());
        updateMuteButtons();

        if (source.kind === "local") {
            const video = document.createElement("video");
            video.muted = trailersMuted;
            video.volume = trailerVolume / 100;
            video.playsInline = true;
            video.autoplay = true;
            video.preload = "auto";
            video.setAttribute("disablepictureinpicture", "");
            video.addEventListener("playing", onStarted, { once: true });
            video.addEventListener("ended", () => stop({ advance: true }), { once: true });
            video.addEventListener("error", () => {
                if ((current && current.media) !== video) return;
                current.failReason = source.converted ? "the server couldn't convert it" : "the browser can't play this file as it is";
                retryOrStop();
            });
            video.src = source.url;
            current.media = video;
            current.wrapper.appendChild(video);
            // Unmuted autoplay can be blocked by the browser; fall back to muted
            // (for this trailer only: the remembered choice stays).
            playSafely(video).catch(() => {
                if ((current && current.media) !== video || video.muted) return;
                video.muted = true;
                trailersMuted = true;
                updateMuteButtons();
                playSafely(video).catch(() => {});
            });
        } else {
            const params = new URLSearchParams({
                autoplay: "1", mute: "1", controls: "0", disablekb: "1", fs: "0", rel: "0",
                modestbranding: "1", playsinline: "1", iv_load_policy: "3", enablejsapi: "1",
                origin: window.location.origin,
            });
            const iframe = document.createElement("iframe");
            iframe.src = `${YOUTUBE_ORIGIN}/embed/${encodeURIComponent(source.key)}?${params}`;
            iframe.allow = "autoplay; encrypted-media";
            // YouTube refuses embeds that don't say which site they're on (error 153), and
            // Jellyfin pages or proxies may send no referrer at all.
            iframe.referrerPolicy = "strict-origin-when-cross-origin";
            iframe.tabIndex = -1;
            iframe.setAttribute("aria-hidden", "true");
            // Subscribe to player state updates. The player may not be ready on
            // iframe load, so repeat until it answers (as YouTube's own API does).
            let listenTimer = null;
            iframe.addEventListener("load", () => {
                let attempts = 0;
                const listen = () => {
                    if ((current && current.media) !== iframe || attempts++ > 40) return;
                    if (iframe.contentWindow) iframe.contentWindow.postMessage(JSON.stringify({ event: "listening", id: 1, channel: "widget" }), YOUTUBE_ORIGIN);
                    listenTimer = setTimeout(listen, 250);
                };
                listen();
            }, { once: true });

            const onMessage = (event) => {
                if (event.origin !== YOUTUBE_ORIGIN || event.source !== iframe.contentWindow) return;
                let msg;
                try { msg = typeof event.data === "string" ? JSON.parse(event.data) : event.data; } catch { return; }
                if (!msg || !current || current.media !== iframe) return;
                clearTimeout(listenTimer);

                // Embedding not allowed, video removed, etc.: try the next trailer.
                if (msg.event === "onError") {
                    current.failReason = youTubeErrorText(msg.info);
                    return retryOrStop();
                }
                if (msg.info && msg.info.playerState !== undefined) current.lastState = msg.info.playerState;
                const state = msg.info ? msg.info.playerState : undefined;
                // The autoplay=1 in the address isn't always honoured (seen for a player that
                // replaced a failed one), so ask a ready-but-idle player to play, muted.
                if (!current.started && (msg.event === "onReady" || state === -1 || state === 5)) {
                    postToYouTube(iframe, "mute");
                    postToYouTube(iframe, "playVideo");
                }
                if (state === 1 && !current.started) {
                    postToYouTube(iframe, "setVolume", [trailerVolume]);
                    if (!trailersMuted) postToYouTube(iframe, "unMute");
                    onStarted();
                } else if (state === 0) {
                    stop({ advance: true });
                }
            };
            window.addEventListener("message", onMessage);
            current.onMessage = onMessage;
            current.media = iframe;
            current.wrapper.appendChild(iframe);
        }

        // Converting takes a moment to start, so it gets longer.
        const waitMs = TRAILER_START_TIMEOUT * (source.converted ? 2 : 1);
        startTimer = setTimeout(() => {
            if (!current) return;
            current.failReason = source.kind === "youtube"
                ? (current.lastState === null
                    ? "the YouTube player never answered: an ad blocker or privacy extension may be blocking it"
                    : "the YouTube player loaded but stayed idle for " + waitMs / 1000 + " s: usually YouTube's 'confirm you're not a bot' check, or an ad blocker")
                : "didn't start within " + waitMs / 1000 + " s";
            retryOrStop();
        }, waitMs);
    }

    // Pointing at (or focusing) the banner pauses the trailer, like the slide timer; moving
    // away carries on.
    function pauseForInteraction(paused) {
        if (!(current && current.started) || current.hoverPaused === paused) return;
        if (paused && current.keepPlaying) return;
        current.hoverPaused = paused;
        if (current.media instanceof HTMLVideoElement) {
            if (paused) current.media.pause();
            else playSafely(current.media).catch(() => {});
        } else if (current.media instanceof HTMLIFrameElement) {
            postToYouTube(current.media, paused ? "pauseVideo" : "playVideo");
        }
        clearTimeout(capTimer);
        if (!paused) capTimer = setTimeout(() => stop({ advance: true }), TRAILER_MAX_DURATION);
    }

    function start(slide, trailer) {
        const backdrop = slide.querySelector(".seasonalPicksBannerBackdrop");
        if (!backdrop) return;
        const sources = trailerSources(trailer);
        if (!sources.length) return;

        const wrapper = document.createElement("div");
        wrapper.className = "seasonalPicksBannerTrailer";
        current = { slide, wrapper, media: null, onMessage: null, sources, started: false, hoverPaused: false };
        backdrop.appendChild(wrapper);
        // Counted from when it starts loading, not from when the slide appeared: on a TV the
        // file as it is can use its whole start time before failing, and the server's
        // converted copy then needs time to start. Cut short at 20 s, it never got to play.
        waitTimer = setTimeout(() => {
            if (current && !current.started) {
                if (current.source) logTrailer("gave up waiting for", current.source, "nothing played within " + TRAILER_WAIT_MAX / 1000 + " s");
                giveUp();
            }
        }, TRAILER_WAIT_MAX);
        // The slide is only held once the trailer is actually playing (onStarted), so a trailer
        // that is slow to load or fails doesn't stretch the slide's time.
        playNextSource();
    }

    function schedule() {
        stop({ release: false });
        if (!isSliderVisible(containerElem)) return;

        const slide = activeSlideElement(splide);
        const item = slide && itemsById.get(slide.getAttribute("data-ec-id"));
        if (!(item && item.trailer)) return;

        delayTimer = setTimeout(() => {
            delayTimer = null;
            if (isSliderVisible(containerElem)) start(slide, item.trailer);
        }, data.trailerDelay || 0);
    }

    function setMuted(muted) {
        trailersMuted = muted;
        if ((current && current.media) instanceof HTMLVideoElement) current.media.muted = muted;
        if ((current && current.media) instanceof HTMLIFrameElement) postToYouTube(current.media, muted ? "mute" : "unMute");
        updateMuteButtons();
        // Turning the sound on means "I want to watch this": play on, even with the pointer over the banner.
        if (!muted && (current && current.started)) {
            pauseForInteraction(false);
            current.keepPlaying = true;
        }
    }

    // From the slider. done: it was let go, so remember the result.
    function setVolume(volume, done) {
        if (volume > 0) {
            applyVolume(volume);
        }
        if (trailersMuted !== (volume === 0)) setMuted(volume === 0);
        else updateMuteButtons();
        if (!done) return;
        saveTrailerSound(volume > 0);
        if (volume > 0) saveTrailerVolume(volume);
        // Dragged down to 0: unmuting goes back to the volume from before.
        else applyVolume(savedTrailerVolume);
    }

    function applyVolume(volume) {
        trailerVolume = volume;
        if ((current && current.media) instanceof HTMLVideoElement) current.media.volume = trailerVolume / 100;
        if ((current && current.media) instanceof HTMLIFrameElement) postToYouTube(current.media, "setVolume", [trailerVolume]);
    }

    function updateMuteButtons() {
        containerElem.querySelectorAll(".seasonalPicksBannerVolume").forEach((slider) => {
            slider.value = trailersMuted ? 0 : trailerVolume;
        });
        containerElem.querySelectorAll(".seasonalPicksBannerMute").forEach((button) => {
            button.title = getLocalizedString(trailersMuted ? "unmute" : "mute");
            const icon = button.querySelector(".material-icons");
            if (icon) icon.className = `material-icons ${trailersMuted ? "volume_off" : "volume_up"}`;
        });
    }

    let wasVisible = isSliderVisible(containerElem);

    return {
        schedule,
        stop,
        toggleMute: () => {
            setMuted(!trailersMuted);
            saveTrailerSound(!trailersMuted);
        },
        setVolume,
        pauseForInteraction,
        // Called when the home page may have been hidden or shown.
        refresh() {
            const visible = isSliderVisible(containerElem);
            if (visible === wasVisible) return;
            wasVisible = visible;
            if (visible) schedule();
            else stop();
        },
    };
}

let refreshScheduled = false;

function refreshSliders() {
    if (refreshScheduled || !sliderControllers.size) return;
    refreshScheduled = true;
    window.requestAnimationFrame(() => {
        refreshScheduled = false;
        for (const controller of sliderControllers) {
            const node = controller.containerElem || controller.elem;
            if (!(node && node.isConnected)) {
                disposeController(controller);
                continue;
            }
            if (controller.trailers) controller.trailers.refresh();
        }
    });
}

// The banner belongs at the top of Home (in hero mode it has to be). Other plugins that add a
// row "at the top" (e.g. Seasonal Picks' home row) can land above it, so move it back up.
function keepFirst(containerElem) {
    const parent = containerElem && containerElem.parentElement;
    if (!parent || parent.firstElementChild === containerElem) return;
    // Its <style> sits right after it; keep them together.
    const style = containerElem.nextElementSibling && containerElem.nextElementSibling.tagName === "STYLE"
        ? containerElem.nextElementSibling : null;
    parent.prepend(containerElem);
    if (style) containerElem.after(style);
}

// Fully stop a slider: trailer, Splide (autoplay timer, key handlers) and observers.
// (A "hidden on TV" placeholder has none of these and is just forgotten.)
function disposeController(controller) {
    if (controller.trailers) controller.trailers.stop({ release: false });
    if (controller.resizeObserver) controller.resizeObserver.disconnect();
    try { if (controller.splide) controller.splide.destroy(true); } catch { /* already gone */ }
    if (controller.containerElem) controller.containerElem.remove();
    sliderControllers.delete(controller);
}

/* ===== Main setup ===== */
async function setup() {
    console.log("Attempting creation of Seasonal Picks Banner slider.");

    // Claim each container synchronously. setup() can be scheduled again while
    // Splide is loading, so waiting before setting this marker can render the
    // same slider multiple times.
    const containers = Array.from(document.querySelectorAll(HOME_CONTAINER_SELECTOR)).filter((element) => {
        if (element.querySelector(":scope > .seasonalPicksBannerContainer")) {
            initializedContainers.add(element);
            element.classList.add(BANNER_ADDED_CLASS);
            return false;
        }

        if (initializingContainers.has(element) || initializedContainers.has(element)) return false;
        if (element.classList.contains(BANNER_LOADING_CLASS)) return false;

        initializingContainers.add(element);
        element.classList.add(BANNER_LOADING_CLASS);
        return true;
    });
    if (!containers.length) return;

    try {
        await ensureSplideLoaded();
    } catch (e) {
        for (const elem of containers) {
            initializingContainers.delete(elem);
            elem.classList.remove(BANNER_LOADING_CLASS);
        }
        console.warn("Seasonal Picks Banner: Splide failed to load.", e);
        return;
    }

    for (const elem of containers) {
        if (!elem.isConnected || !elem.matches(HOME_CONTAINER_SELECTOR)) {
            initializingContainers.delete(elem);
            elem.classList.remove(BANNER_LOADING_CLASS);
            continue;
        }

        console.log("Fetching favourites data from API...");
        let containerElem;

        ApiClient.fetch({ url: ApiClient.getUrl("/SeasonalPicksBanner/items"), type: "GET" })
            .then((response) => response.json())
            .then(attachSeasonalPicksBadges)
            .then((data) => {
                if (!elem.isConnected || !elem.matches(HOME_CONTAINER_SELECTOR)) return;

                const existingContainer = elem.querySelector(":scope > .seasonalPicksBannerContainer");
                if (existingContainer) {
                    initializedContainers.add(elem);
                    elem.classList.add(BANNER_ADDED_CLASS);
                    return;
                }

                if (data.hideOnTvLayout && isTvLayout()) {
                    console.log("Seasonal Picks Banner: hidden on TV layout by configuration.");
                    initializedContainers.add(elem);
                    elem.classList.add(BANNER_ADDED_CLASS);
                    // Remembered, so switching away from TV without a reload brings the banner back.
                    sliderControllers.add({ containerElem: null, elem, layout: getLayoutKey() });
                    return;
                }

                const favourites = seasonalFirst(shuffle(data.favourites || []));
                const itemsById = new Map(favourites.map((item) => [String(item.id), item]));
                const useTrailers = trailersAllowed(data) && favourites.some((item) => item.trailer);
                logTrailerSetup(data, favourites, useTrailers);

                const template = document.createElement("template");
                template.innerHTML = container.trim();
                const content = template.content.cloneNode(true);
                containerElem = content.querySelector(".seasonalPicksBannerContainer");
                const containerId = `seasonalPicksBanner-${Date.now()}-${Math.floor(Math.random() * 10000)}`;

                containerElem.id = containerId;
                let bannerHeight = getBannerHeight(data);
                applyBannerHeight(containerElem, data, bannerHeight);
                containerElem.classList.toggle("seasonalPicksBannerKenBurns", data.enableKenBurns !== false);
                containerElem.classList.add(`seasonalPicksBannerBadgeStyle-${getBadgeStyle(data)}`);
                elem.prepend(content);

                const homeTab = elem.closest("#homeTab");
                if (homeTab) homeTab.classList.toggle("seasonalPicksBannerHeroMode", !!data.useHeroLayout);

                if ("heading" in data && data.heading && !data.useHeroLayout) {
                    containerElem.insertAdjacentHTML("afterbegin", `<h2 class="sectionTitle sectionTitle-cards">${escapeHtml(data.heading)}</h2>`);
                }

                const baseUrl = getBaseUrl();
                const list = containerElem.querySelector(".seasonalPicksBannerItemsContainer");

                for (const item of favourites) {
                    list.insertAdjacentHTML("beforeend", renderSlide(item, data, baseUrl, useTrailers && !!item.trailer));
                }

                const tv = isTvLayout();

                // TV: the accent style reads as "focused", so it follows the focused button.
                if (tv) {
                    const setButtonFocus = (e, focused) => {
                        const button = e.target.closest ? e.target.closest(".seasonalPicksBannerItemButton") : null;
                        if (button) button.classList.toggle("button-submit", focused);
                    };
                    list.addEventListener("focusin", (e) => setButtonFocus(e, true));
                    list.addEventListener("focusout", (e) => setButtonFocus(e, false));
                }

                // Toggle slider controls independently from their behaviour.
                const playPauseBtn = containerElem.querySelector(".seasonalPicksBannerPlayPause");
                if (playPauseBtn) playPauseBtn.style.display = data.autoplay && data.showAutoplayButton ? "" : "none";
                containerElem.querySelectorAll(".splide__arrow").forEach((arrow) => {
                    arrow.style.display = data.showNavigationArrows ? "" : "none";
                });
                const hasCornerControls = !tv && (data.showNavigationArrows || (data.autoplay && data.showAutoplayButton));
                containerElem.classList.toggle("seasonalPicksBannerNoCornerControls", !hasCornerControls);

                const transition = data.transitionEffect || "loop";
                // Unhurried, like a billboard: a slide glides across in 0.9 s, a fade takes 1.4 s.
                const transitionSpeed = transition === "fade" ? 1400 : 900;
                // The zoom lasts as long as the slide is on screen (its time plus the move away), so it is
                // still gently moving as it leaves; a slide that stays (paused, hovered) zooms back out.
                const zoomMs = data.autoplay && data.autoplayInterval > 0 ? data.autoplayInterval + transitionSpeed : 25000;
                containerElem.style.setProperty("--seasonalPicksBannerZoomDuration", `${zoomMs}ms`);
                const splide = new Splide(containerElem.querySelector(".splide"), {
                    type: transition,
                    speed: transitionSpeed,
                    // Mark the incoming slide as current when it starts moving, so its text fades in
                    // while it arrives (not shown, hidden, then faded in after it has arrived).
                    updateOnMove: true,
                    autoplay: !!data.autoplay,
                    // Splide's default for devices asking for reduced motion (e.g. Windows "Animation
                    // effects" off) pauses autoplay and removes the slide animation. The banner's own
                    // settings decide both instead.
                    reducedMotion: { speed: transitionSpeed, rewindSpeed: transitionSpeed, autoplay: !!data.autoplay },
                    // After a pause (hover, a trailer) carry on with the time left, don't start over.
                    resetProgress: false,
                    rewind: true,
                    interval: data.autoplayInterval,
                    pagination: false,
                    // Dragging the volume slider mustn't drag the slides.
                    noDrag: ".seasonalPicksBannerVolume",
                    arrows: !!data.showNavigationArrows,
                    // On TV, left/right is handled below so it doesn't fight Jellyfin's focus navigation.
                    keyboard: !tv,
                    // On TV, Jellyfin puts focus on the first thing on the home screen, which is
                    // this banner's Play button, so pausing on focus would stop autoplay for good.
                    // With trailers on, pointing at or focusing the banner doesn't hold the slide:
                    // the banner keeps going, and only the pause button stops it.
                    pauseOnHover: !useTrailers,
                    pauseOnFocus: !tv && !useTrailers,
                    height: splideHeight(data, bannerHeight),
                });

                // Auto height follows the window (resizing, rotating a tablet, etc.).
                if (getBannerHeightSetting(data) === AUTO_HEIGHT) {
                    let resizeTimer = null;
                    const onResize = () => {
                        clearTimeout(resizeTimer);
                        resizeTimer = setTimeout(() => {
                            if (!containerElem.isConnected) return window.removeEventListener("resize", onResize);
                            const next = getBannerHeight(data);
                            if (next === bannerHeight) return;
                            bannerHeight = next;
                            applyBannerHeight(containerElem, data, next);
                            splide.options = { height: splideHeight(data, next) };
                        }, 150);
                    };
                    window.addEventListener("resize", onResize);
                }

                // Ken Burns zoom is driven by our own class so it starts with a transition.
                // The slide and its loop copies (Splide slides a copy in when wrapping round,
                // then swaps the real slide in), so the fade and zoom look the same either way.
                const sameSlides = (Slide) => list.querySelectorAll(
                    `.seasonalPicksBannerItemBanner[data-ec-id="${Slide.slide.getAttribute("data-ec-id")}"]`);
                splide.on("active", (Slide) => {
                    // Text fades in straight away, as the slide starts arriving.
                    sameSlides(Slide).forEach((el) => el.classList.add("seasonalPicksBannerArriving"));
                    // The zoom is a transition, so it needs a frame in its starting state first.
                    requestAnimationFrame(() => requestAnimationFrame(() => {
                        if (!Slide.slide.classList.contains("is-active")) return;
                        sameSlides(Slide).forEach((el) => el.classList.add("seasonalPicksBannerZoom"));
                    }));
                });
                splide.on("inactive", (Slide) => {
                    sameSlides(Slide).forEach((el) => el.classList.remove("seasonalPicksBannerArriving"));
                });
                // The leaving slide keeps zooming until it is off screen: stopping the zoom resets it to
                // full size, which would show as a jump while it is still moving away.
                splide.on("moved", () => {
                    const active = list.querySelector(".seasonalPicksBannerItemBanner.is-active");
                    const activeId = active && active.getAttribute("data-ec-id");
                    list.querySelectorAll(".seasonalPicksBannerItemBanner.seasonalPicksBannerZoom").forEach((el) => {
                        if (el.getAttribute("data-ec-id") !== activeId) el.classList.remove("seasonalPicksBannerZoom");
                    });
                });

                const controller = { containerElem, trailers: null };
                if (useTrailers) {
                    controller.trailers = createTrailerController(containerElem, splide, data, itemsById);
                    // A move (manual or automatic) ends the trailer and lets autoplay run again.
                    splide.on("move", () => controller.trailers.stop());
                    splide.on("moved", () => controller.trailers.schedule());
                    splide.on("mounted", () => controller.trailers.schedule());
                    // Trailers aren't paused by pointing at or focusing the banner: they play on.
                }

                // Volume slider. It sits inside the slide's link, so its drags, clicks and arrow
                // keys must not reach the link or the slider.
                const isVolume = (el) => !!(el && el.classList && el.classList.contains("seasonalPicksBannerVolume"));
                let volumePressed = false;
                ["input", "change"].forEach((type) => list.addEventListener(type, (e) => {
                    if (isVolume(e.target) && controller.trailers) controller.trailers.setVolume(Number(e.target.value), type === "change");
                }));
                list.addEventListener("pointerdown", (e) => { volumePressed = isVolume(e.target); });
                list.addEventListener("dragstart", (e) => { if (volumePressed) e.preventDefault(); });
                list.addEventListener("keydown", (e) => {
                    volumePressed = false;
                    if (isVolume(e.target) && e.key !== "Tab" && e.key !== "Escape") e.stopPropagation();
                });

                // One delegated handler for the slide link and its buttons.
                list.addEventListener("click", (e) => {
                    // Also when the volume slider was let go outside itself: that click lands on the link.
                    if (volumePressed || isVolume(e.target)) {
                        volumePressed = false;
                        e.preventDefault();
                        e.stopPropagation();
                        return;
                    }
                    const slide = e.target.closest(".seasonalPicksBannerItemBanner");
                    if (!slide) return;
                    const item = itemsById.get(slide.getAttribute("data-ec-id"));
                    if (!item) return;

                    // Let modified clicks open the details link in a new tab.
                    const actionEl = e.target.closest("[data-ec-action]");
                    const action = actionEl ? actionEl.getAttribute("data-ec-action") : null;
                    if (!action && (e.ctrlKey || e.metaKey || e.shiftKey || e.button === 1)) return;

                    e.preventDefault();
                    e.stopPropagation();

                    if (action === "mute") {
                        if (controller.trailers) controller.trailers.toggleMute();
                    } else if (action === "play") {
                        if (controller.trailers) controller.trailers.stop({ release: false });
                        playItem(item);
                    } else {
                        Emby.Page.showItem(item.id);
                    }
                });

                // TV remote: left/right moves between a slide's buttons (Jellyfin's own
                // focus navigation); past the first/last button it changes slide.
                if (tv) {
                    // The buttons the remote moves across: Play, More Info, and Mute while a trailer plays.
                    const remoteButtons = (row) => [...row.querySelectorAll(".seasonalPicksBannerItemButton, .seasonalPicksBannerMute")]
                        .filter((b) => b.offsetParent !== null);
                    let refocusAfterMove = null;
                    // Autoplay keeps going while a button has focus (see pauseOnFocus), so focus
                    // follows to the same button on the new slide instead of being left on a hidden one.
                    splide.on("move", () => {
                        if (refocusAfterMove) return;
                        const focusedEl = document.activeElement;
                        const focused = focusedEl && focusedEl.closest ? focusedEl.closest(".seasonalPicksBannerItemButton, .seasonalPicksBannerMute") : null;
                        if (!focused || !list.contains(focused)) return;
                        const siblings = remoteButtons(focused.parentElement);
                        refocusAfterMove = siblings.indexOf(focused);
                    });
                    splide.on("moved", () => {
                        if (refocusAfterMove === null) return;
                        const which = refocusAfterMove;
                        refocusAfterMove = null;
                        const active = activeSlideElement(splide);
                        const buttons = active ? [...active.querySelectorAll(".seasonalPicksBannerItemButton")] : [];
                        const target = which === "last" ? buttons[buttons.length - 1]
                            : which === "first" ? buttons[0]
                            : buttons[Math.min(which, buttons.length - 1)];
                        if (target) target.focus();
                    });

                    list.addEventListener("keydown", (e) => {
                        const dir = (e.key === "ArrowLeft" || e.keyCode === 37) ? "<"
                            : (e.key === "ArrowRight" || e.keyCode === 39) ? ">" : null;
                        const button = dir && e.target.closest ? e.target.closest(".seasonalPicksBannerItemButton, .seasonalPicksBannerMute") : null;
                        if (!button) return;

                        const buttons = remoteButtons(button.parentElement);
                        const index = buttons.indexOf(button);
                        if ((dir === "<" && index > 0) || (dir === ">" && index < buttons.length - 1)) return;

                        e.preventDefault();
                        e.stopPropagation();
                        if (splide.length < 2) return;
                        // Going left lands on the last button, like moving along a row.
                        refocusAfterMove = dir === "<" ? "last" : "first";
                        splide.go(dir);
                    });

                    // Up from the row under the banner. Jellyfin picks the nearest thing above,
                    // and the banner's buttons sit at the left, so from any card but the first
                    // one it found nothing visible (or a button of a hidden slide). Let Jellyfin
                    // move first; if focus didn't reach the banner or the row's own title, take
                    // it to the current slide's first button.
                    const rowBelowBanner = () => {
                        for (let el = containerElem.nextElementSibling; el; el = el.nextElementSibling) {
                            if (el.tagName !== "STYLE" && el.offsetParent !== null && el.offsetHeight > 0) return el;
                        }
                        return null;
                    };
                    const inActiveSlide = (el) => {
                        const active = activeSlideElement(splide);
                        return !!(active && el && active.contains(el) && el !== active);
                    };
                    elem.addEventListener("keydown", (e) => {
                        if (!(e.key === "ArrowUp" || e.keyCode === 38)) return;
                        if (!containerElem.isConnected) return;
                        const from = document.activeElement;
                        if (!from || containerElem.contains(from)) return;
                        let row = from;
                        while (row && row.parentElement !== elem) row = row.parentElement;
                        if (!row || row !== rowBelowBanner()) return;
                        setTimeout(() => {
                            const now = document.activeElement;
                            if (now !== from && (row.contains(now) || inActiveSlide(now))) return;
                            if (now !== from && containerElem.contains(now) && !now.closest(".splide__slide") && now.offsetParent !== null) return;
                            const active = activeSlideElement(splide);
                            if (!active) return;
                            const target = remoteButtons(active)[0];
                            if (target) target.focus();
                        }, 0);
                    });
                }

                // Refit text whenever the banner size or its images change.
                splide.on(["mounted", "resized"], () => fitAllSlides(containerElem));
                list.addEventListener("load", (e) => {
                    if (e.target.classList && e.target.classList.contains("seasonalPicksBannerItemLogo")) {
                        sizeLogo(e.target);
                        fitSlideContent(e.target.closest(".seasonalPicksBannerContent"));
                    }
                }, true);
                if (window.ResizeObserver) {
                    let fitFrame = 0;
                    controller.resizeObserver = new ResizeObserver(() => {
                        cancelAnimationFrame(fitFrame);
                        fitFrame = requestAnimationFrame(() => {
                            // The slider has to measure itself again after a change.
                            if (snapToPixels(splide.root)) splide.emit("resize");
                            fitAllSlides(containerElem);
                        });
                    });
                    controller.resizeObserver.observe(containerElem);
                }
                if (document.fonts) document.fonts.ready.then(() => fitAllSlides(containerElem));

                // TV: loop clones are copies of the slides, so one made while a button had
                // focus would keep its highlight for good. Clear it everywhere but the focused button.
                if (tv) {
                    const clearStaleHighlights = () => {
                        containerElem.querySelectorAll(".seasonalPicksBannerItemButton.button-submit").forEach((button) => {
                            if (button !== document.activeElement) button.classList.remove("button-submit");
                        });
                    };
                    splide.on(["mounted", "refresh", "updated"], clearStaleHighlights);
                }

                snapToPixels(splide.root);
                splide.mount();
                controller.splide = splide;
                controller.elem = elem;
                controller.layout = getLayoutKey();
                controller.builtAt = Date.now();
                sliderControllers.add(controller);

                initializedContainers.add(elem);
                elem.classList.add(BANNER_ADDED_CLASS);
            })
            .catch((e) => {
                if (containerElem) containerElem.remove();
                initializedContainers.delete(elem);
                elem.classList.remove(BANNER_ADDED_CLASS);
                console.warn("Seasonal Picks Banner: failed to fetch/render.", e);
            })
            .finally(() => {
                initializingContainers.delete(elem);
                elem.classList.remove(BANNER_LOADING_CLASS);
            });
    }
}

let setupScheduled = false;

function scheduleSetup() {
    if (setupScheduled) return;

    setupScheduled = true;
    window.requestAnimationFrame(() => {
        setupScheduled = false;
        setup();
    });
}

function nodeContainsHomeContainer(node) {
    if (!(node instanceof Element)) return false;

    return node.matches(HOME_CONTAINER_SELECTOR)
        || !!node.querySelector(HOME_CONTAINER_SELECTOR)
        || !!node.closest(HOME_CONTAINER_SELECTOR);
}

function getLayoutKey() {
    return isTvLayout() ? "tv" : isMobileLayout() ? "mobile" : "desktop";
}

// The banner is built for one layout (TV focus handling, per-device height). If the
// user switches Jellyfin's display mode without a reload, rebuild it for the new one.
function rebuildForLayoutChange() {
    const layout = getLayoutKey();
    let rebuilt = false;
    for (const controller of [...sliderControllers]) {
        if (controller.layout === layout) continue;
        disposeController(controller);
        if (controller.elem) {
            initializedContainers.delete(controller.elem);
            controller.elem.classList.remove(BANNER_ADDED_CLASS);
        }
        rebuilt = true;
    }
    if (rebuilt) scheduleSetup();
}

// Jellyfin keeps the home page around, so without this the banner would show the same slides in
// the same order until the app is reloaded (days, on a TV). Coming back to Home, or back to the
// app, after a while gets a fresh draw and order. Never while the banner is on screen.
const BANNER_REFRESH_AFTER = 20 * 60 * 1000;

function rebuildIfStale() {
    let rebuilt = false;
    for (const controller of [...sliderControllers]) {
        if (!controller.containerElem || !controller.builtAt) continue;
        if (Date.now() - controller.builtAt < BANNER_REFRESH_AFTER) continue;
        // Only while Home (or the app) is out of sight; it's built afresh when Home shows again.
        const onScreen = !document.hidden && controller.elem && controller.elem.isConnected && controller.elem.matches(HOME_CONTAINER_SELECTOR);
        if (onScreen) continue;
        disposeController(controller);
        if (controller.elem) {
            initializedContainers.delete(controller.elem);
            controller.elem.classList.remove(BANNER_ADDED_CLASS);
        }
        rebuilt = true;
    }
    if (rebuilt) scheduleSetup();
}

function initializeBanner() {
    new MutationObserver(rebuildForLayoutChange).observe(document.documentElement, {
        attributes: true,
        attributeFilter: ["class"],
    });

    // Jellyfin 12 mounts the legacy home tab as a nested React subtree. Observe
    // the React root when available and fall back to body for older web clients.
    const target = document.getElementById("reactRoot") || document.body;
    if (!target) {
        console.warn("Seasonal Picks Banner: page root not found.");
        return;
    }

    const observer = new MutationObserver((mutations) => {
        // Straight away (not on the next frame), so another plugin's row never shows above it.
        for (const controller of sliderControllers) keepFirst(controller.containerElem);
        // Stop trailers when the home page is hidden (e.g. playback started or the user navigated away).
        refreshSliders();
        rebuildIfStale();

        for (const mutation of mutations) {
            if (mutation.type === "attributes") {
                const element = mutation.target;
                if (element instanceof Element && element.matches("#indexPage, #homeTab")) {
                    scheduleSetup();
                    return;
                }
            }

            for (const node of mutation.addedNodes) {
                if (nodeContainsHomeContainer(node)) {
                    scheduleSetup();
                    return;
                }
            }
        }
    });

    observer.observe(target, {
        attributes: true,
        attributeFilter: ["class"],
        childList: true,
        subtree: true,
    });

    document.addEventListener("visibilitychange", () => {
        refreshSliders();
        rebuildIfStale();
    });

    // The script can be loaded after the home tab has already mounted.
    scheduleSetup();

    // Remind user that their favourites will be public when they add a new favourite.
    document.body.addEventListener("click", (event) => {
        const ratingButton = (event.target.closest ? event.target.closest('[is="emby-ratingbutton"]') : null);
        if (!ratingButton || ratingButton.classList.contains("ratingbutton-withrating")) return;

        ApiClient.getPluginConfiguration(GUID).then((data) => {
            if (ApiClient.getCurrentUserId() === data.EditorUserId) {
                Dashboard.confirm("You are the featured items editor! Your favourites will be displayed on the home page for all users, if enabled.");
            }
        });
    });
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initializeBanner, { once: true });
} else {
    initializeBanner();
}

})();
