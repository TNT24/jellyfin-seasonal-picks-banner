using MediaBrowser.Model.Plugins;

namespace SeasonalPicksBanner.Configuration;

public class PluginConfiguration : BasePluginConfiguration
{
    public PluginConfiguration() { }

    public string EditorUserId { get; set; } = "";

    public string FrontendInjectionMethod { get; set; } = FrontendInjectionMethods.Automatic;

    // Retained for configuration compatibility with older plugin releases.
    public bool DoScriptInject { get; set; } = true;

    // Retained for configuration compatibility with older plugin releases.
    public bool FileTransformation { get; set; } = false;

    public bool ShowRandomMedia { get; set; } = true;

    public string Mode { get; set; } = "";

    public int RandomMediaCount { get; set; } = 5;

    public float MinimumRating { get; set; } = 0.0f;

    public int MinimumCriticRating { get; set; } = 0;

    public int MaximumParentRating { get; set; } = -2;
    public int MaximumParentRatingSubscore { get; set; } = 0;

    public string[] FilteredLibraries { get; set; } = [];

    public string[] SelectedCollections { get; set; } = [];

    public bool EnableAutoplay { get; set; } = true;

    public bool ShowAutoplayButton { get; set; } = true;

    public int AutoplayInterval { get; set; } = 10;

    public bool ShowPlayButton { get; set; } = true;

    public bool ShowNavigationArrows { get; set; } = true;

    public string NewTimeLimit { get; set; } = "1month";

    public bool ShowRating { get; set; } = true;

    public bool ShowDescription { get; set; } = true;

    // Netflix-style "More Info" button next to the Play button.
    public bool ShowInfoButton { get; set; } = true;

    // Seasonal Picks mode: show why each title was picked ("New season", "Christmas pick", …)
    // when Seasonal Picks provides that (GET /SeasonalPicks/EditorsChoice).
    public bool ShowSeasonalPicksBadges { get; set; } = true;

    // "New Season Added" label on shows whose newest season arrived recently (any mode).
    public bool ShowNewSeasonBadge { get; set; } = true;

    // How recently, in days, the season must have been added.
    public int NewSeasonDays { get; set; } = 30;

    // How "why it's here" / "New Season Added" labels look: tag, netflix, pill, ribbon or inline.
    public string BadgeStyle { get; set; } = "netflix";

    // Mute/unmute button shown while a background trailer plays.
    public bool ShowMuteButton { get; set; } = true;

    // Year, maturity rating, runtime / season count and genres under the title.
    public bool ShowMetadata { get; set; } = true;

    // Background trailers: "off", "local" (local trailer files only) or "all" (local, then YouTube).
    public string TrailerMode { get; set; } = "off";

    // Also play a title's theme video (the clip Jellyfin plays behind details pages) when it has one.
    public bool UseThemeVideos { get; set; } = true;

    // Also play trailers on TVs: Jellyfin's TV layout, or a TV's own browser in any layout (off: backdrops only).
    public bool TrailersOnTvLayout { get; set; } = false;

    // Seconds to show the backdrop before the trailer starts.
    public int TrailerDelay { get; set; } = 3;

    // Slow zoom on backdrop images.
    public bool EnableKenBurns { get; set; } = true;

    public bool HideOnTvLayout { get; set; } = false;

    public bool UseHeroLayout { get; set; } = false;

    public string TransitionEffect { get; set; } = "loop";

    public string HeroBackdropPosition { get; set; } = "center";

    public bool ReduceImageSize { get; set; } = false;

    public int BannerHeight { get; set; } = 360;

    // Per-device overrides; 0 means "same as BannerHeight".
    public int BannerHeightMobile { get; set; } = 0;
    public int BannerHeightTv { get; set; } = 0;

    public bool ShowPlayed { get; set; } = true;

    public string? Heading { get; set; }
    public string? PlayButtonText { get; set; }
}
