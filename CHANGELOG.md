# Changelog

The newest version goes first.

## 1.0.13 - 2026-12-30
- New: a volume slider next to the mute button while a trailer plays. Each device remembers its volume. It shows when you use a mouse; phones, tablets and TVs have their own volume buttons. The "Show sound controls on trailers" setting (was "Show mute button on trailers") turns both off.

## 1.0.12 - 2026-12-30
- Fixed: a thin bright line down the left edge of the banner, where the backdrop showed past the dark gradient. The banner now lines up with whole screen pixels.

## 1.0.11 - 2026-12-30
- The logo, label and details sit midway between the top of the banner and the buttons, instead of leaving a big gap under short logos. The buttons stay in the same place on every slide, in hero mode too.
- Wide, thin logos are shown larger, and every logo has more space above and below it.
- When the description fades out during a trailer, the logo and details move to stay centred.
- Trailer sound on or off is remembered on each device. Browsers block sound until you click or press a key, so the first trailer after a reload can still start muted.

## 1.0.10 - 2026-12-30
- Security: library names are shown as plain text on the settings page, so a name can no longer add code to it.

## 1.0.9 - 2026-12-22
- Trailers no longer play on TV apps that use the desktop or mobile layout (such as Samsung and LG TV apps) unless "Play trailers on TVs" is on. Before, that setting only covered Jellyfin's TV layout, so these TVs always played trailers, the heaviest part of the banner. They now show backdrops, which keeps the home screen quick.

## 1.0.8 - 2026-12-06
- Coming back to Home (or to the app) after 20 minutes gets a fresh set of titles in a new order, instead of the same slides until the app is reloaded.
- While a season is on, the banner opens on one of its seasonal titles.
- New "Recently added" label for Seasonal Picks' new Recently added titles.
- The slow zoom lasts as long as the slide is shown, so it doesn't stop part way or jump when the slide leaves. A slide that stays (paused, or autoplay off) zooms back out, then in again. During a trailer the backdrop holds still.

## 1.0.7 - 2026-12-02
- Fixed: on TV, pressing up from any card but the first in the row under the banner didn't reach the banner. It now goes to the banner's Play button.
- Fixed: trailers on TVs were given up too soon. A trailer now gets 40 s from when it starts loading (it was 20 s from when the slide appeared), so the server's converted copy has time to start after the original file fails.

## 1.0.6 - 2026-11-30
- Fixed: after using the arrows, the next trailer stayed paused on its first frame (the pointer was still over the banner) while the backdrop zoomed.
- With trailers on, pointing at or focusing the banner no longer pauses the trailer or holds the slide: the banner keeps going, and only the pause button stops it. With trailers off, pointing at the banner still pauses it.
- The slow zoom stops while a trailer plays, easing the backdrop back to its normal size.

## 1.0.5 - 2026-11-30
- New: theme videos (the clip Jellyfin plays behind a details page) are used as trailers too, after a title's local trailer and before YouTube. They are files on your server, so they play well on TVs. On by default; see Trailers > Also use theme videos.
- New: Play trailers in TV layout (off by default). Local trailers and theme videos work best there. On TV, the remote's left and right also reach the mute button while a trailer plays.
- The console now says why a trailer couldn't play: YouTube's error in plain words (for example, the owner doesn't allow it on other sites), a YouTube player that stayed idle (usually its "confirm you're not a bot" check, or an ad blocker), or a local file the browser or server couldn't play.

## 1.0.4 - 2026-11-30
- Slower, smoother slide changes: a slide glides across in 0.9 seconds (a fade takes 1.4 seconds).
- A slide's text and buttons now fade in as it arrives, instead of rising into place.
- The banner stays at the top of Home when another plugin adds a row "at the top" (such as the Seasonal Picks home row).
- The browser console (and the TV app's Diagnostics) says why no trailer is playing: trailers off, no trailers known for these titles, or which trailer couldn't be played.

## 1.0.3 - 2026-11-30
- Faster first start on Samsung TVs running the Jellyfin Desktop app: the banner no longer needs rewriting for the TV's older browser (Chromium 76), so it runs straight away after an update.
- A slide with a trailer now stays until the trailer has finished, then moves on. If the trailer is still loading when the slide's time is up, the slide waits for it, for up to 20 seconds after it appeared. Slides without a trailer, or whose trailer fails, keep their normal time.

## 1.0.2 - 2026-11-30
- Fixed: on Samsung TVs and the Jellyfin desktop app (older built-in browsers) the backdrop picture didn't show, and the details line and the label had no spacing.
- Fixed: slides didn't animate on computers with animations turned off, and some slides stayed longer than the set time. A slide now keeps its time even while a trailer loads or fails, and a pause carries on where it left off.
- Trailers: each title now tries its local trailer, a converted copy, then up to three YouTube trailers, skipping ones YouTube won't let other sites play. YouTube players that are ready but idle are told to start.
- Trailers pause while you point at the banner and carry on when you move away (unless you've turned the sound on).
- New: Image position also offers Upper quarter and Lower quarter, and works in every layout, not just hero mode.
- New: when a slide arrives, its text and buttons rise gently into place.

## 1.0.1 - 2026-11-29
- Fixed: the banner didn't move on by itself on computers with animations turned off (Windows "Animation effects", or "reduce motion"). It now does, with an instant change instead of a slide.
- Fixed: on TVs, autoplay stopped as soon as the banner had focus, which is right away on the home screen. It now keeps going, and the focus moves along with it.
- Fixed: background trailers were switched off on computers with animations turned off.
- Fixed: local trailers in a format the browser can't play (often .mkv) now play, converted by your server.
- Fixed: the reason a title was picked now shows with any Seasonal Picks 1.10 build, and also when the Seasonal Picks collection is ticked in Collections mode.
- New: Label style setting. The default is now Netflix style: a thin coloured bar and spaced capitals under the title. A coloured tag, a frosted pill, a corner ribbon, or words in the details line are also available.
- A little more space above the banner.

## 1.0.0 - 2026-11-29
- First release of Seasonal Picks Banner, a Netflix-style featured banner for the Jellyfin home screen, based on Editor's Choice by lachlandcp. It can be installed alongside Editor's Choice.
- Seasonal Picks mode shows the Seasonal Picks Editor's Choice collection: new titles, titles nobody has watched, and titles for the season. It's found automatically, even when hidden, and labels each title with why it's there.
- "New Season Added" label on shows whose newest season was added recently.
- Play starts playback straight away, resuming where you left off or playing the next episode of a series. More Info opens the details page.
- A details line under the title: rating, year, age rating, runtime or seasons, and genres.
- Optional background trailers (local files, or YouTube too) with a mute button, and a slow zoom on backdrops.
- Text is fitted to the banner so it never runs under the buttons. Heights can be set for desktop, phones and tablets, and TVs, or to Auto to scale with the screen, including 4K.
- Works with a TV remote: left and right move between the buttons and on to the next slide.
- The slider library is bundled, so the banner works on servers without internet access.
