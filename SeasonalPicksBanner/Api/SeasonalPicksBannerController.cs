using System.Net.Mime;
using System.Reflection;
using SeasonalPicksBanner.Configuration;
using Jellyfin.Data.Enums;
using Jellyfin.Database.Implementations.Enums;
using Jellyfin.Extensions;
using MediaBrowser.Controller.Entities;
using MediaBrowser.Controller.Library;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Http;
using Microsoft.AspNetCore.Mvc;
using Microsoft.Extensions.Logging;

namespace SeasonalPicksBanner.Api;

[ApiController]
[Route("seasonalpicksbanner")]
public class SeasonalPicksBannerController : ControllerBase
{

    private readonly PluginConfiguration _config;
    private readonly IUserManager _userManager;
    private readonly ILibraryManager _libraryManager;
    private readonly ILogger<SeasonalPicksBannerController> _logger;
    private readonly string _scriptPath;

    public SeasonalPicksBannerController(IUserManager userManager, ILibraryManager libraryManager, ILogger<SeasonalPicksBannerController> logger)
    {
        _userManager = userManager;
        _libraryManager = libraryManager;
        _logger = logger;

        _config = Plugin.Instance!.Configuration;

        _scriptPath = GetType().Namespace + ".client.js";

        _logger.LogInformation("SeasonalPicksBannerController loaded.");
    }

    [HttpGet("script")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [Produces("application/javascript")]
    public ActionResult GetClientScript()
    {
        var scriptStream = Assembly.GetExecutingAssembly().GetManifestResourceStream(_scriptPath);

        if (scriptStream != null)
        {
            return File(scriptStream, "application/javascript");
        }

        return NotFound();
    }

    // Splide is bundled so the slider works on servers without internet access.
    [HttpGet("splide.js")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [Produces("application/javascript")]
    public ActionResult GetSplideScript() => GetVendorFile("splide.min.js", "application/javascript");

    [HttpGet("splide.css")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [Produces("text/css")]
    public ActionResult GetSplideStyles() => GetVendorFile("splide.min.css", "text/css");

    private ActionResult GetVendorFile(string fileName, string contentType)
    {
        var stream = Assembly.GetExecutingAssembly().GetManifestResourceStream(GetType().Namespace + ".Vendor." + fileName);
        if (stream == null) return NotFound();

        Response.Headers.CacheControl = "public, max-age=604800";
        return File(stream, contentType);
    }

    [HttpGet("items")]
    [Authorize]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status500InternalServerError)]
    [Produces(MediaTypeNames.Application.Json)]
    public ActionResult<Dictionary<string, object>> GetFavourites()
    {
        try
        {

            Dictionary<string, object> response;
            List<object> items;
            InternalItemsQuery query;
            List<BaseItem> initialResult = [];
            List<BaseItem> result = [];
            bool resultsEmpty = false;
            int? maximumParentRating = -2;
            int maximumParentRatingSubscore = 0;
            bool? mustHaveParentRating = null;

            // Don't have any minimum rating set if config is set to 0
            float? minimumRating = null;
            int? minimumCriticRating = null;

            if (_config.MinimumRating > 0) minimumRating = _config.MinimumRating;
            if (_config.MinimumCriticRating > 0) minimumCriticRating = _config.MinimumCriticRating;

            // Get active user - haven't found a better way than this
            string name = "";
            if (User.Identity != null)
            {
                if (User.Identity.Name != null)
                {
                    name = User.Identity.Name;
                }
            }

            Jellyfin.Database.Implementations.Entities.User? activeUser = _userManager.GetUserByName(name);
            if (activeUser == null) return NotFound();

            // If the config is set to be user profile specific, then we need to set the rating to the user's max age rating.
            if (_config.MaximumParentRating == -2)
            {
                maximumParentRating = activeUser.MaxParentalRatingScore;
                maximumParentRatingSubscore = 0;
                if (maximumParentRating >= 0)
                {
                    mustHaveParentRating = true; // we want to avoid showing unrated content when a user has a parental access limitation
                }
            }
            else
            {
                maximumParentRating = _config.MaximumParentRating;
                maximumParentRatingSubscore = _config.MaximumParentRatingSubscore;
                mustHaveParentRating = true; // we want to avoid showing unrated content when a user has a parental access limitation
            }

            // Convert simple parental rating score to ParentalRatingScore with score and subscore.
            MediaBrowser.Model.Entities.ParentalRatingScore? parentalRatingScore = null;
            if (maximumParentRating != null)
            {
                parentalRatingScore = new MediaBrowser.Model.Entities.ParentalRatingScore((int)maximumParentRating, maximumParentRatingSubscore);
            }

            // If not showing random media, collect the editor user's favourited items
            if (_config.Mode == "FAVOURITES")
            {

                // Use random fallback if no editor ID set
                if (_config.EditorUserId == null || _config.EditorUserId == "" || _config.EditorUserId.Length < 16)
                {
                    resultsEmpty = true;
                }
                else
                {
                    Jellyfin.Database.Implementations.Entities.User? editorUser = _userManager.GetUserById(Guid.Parse(_config.EditorUserId));

                    // Get the favourites list
                    query = new InternalItemsQuery(editorUser)
                    {
                        IsFavorite = true,
                        IncludeItemsByName = true,
                        IncludeItemTypes = [BaseItemKind.Series, BaseItemKind.Movie, BaseItemKind.Episode, BaseItemKind.Season], // Editor may have favourited individual episodes or seasons - we will handle this later
                        MinCommunityRating = minimumRating,
                        MinCriticRating = minimumCriticRating,
                        MaxParentalRating = parentalRatingScore,
                        HasParentalRating = mustHaveParentRating,
                        OrderBy = new[] { (ItemSortBy.Random, SortOrder.Ascending) }
                    };
                    query.Limit = _config.RandomMediaCount * 2;
                    initialResult = _libraryManager.GetItemList(query).ToList();

                    // Get ids of items in the favourites list
                    List<Guid> itemIds = new List<Guid>();
                    foreach (var item in initialResult)
                    {
                        if (!itemIds.Contains(item.Id))
                        {
                            // Only include if active user has parental access to this item
                            if (item.IsVisible(activeUser))
                            {
                                itemIds.Add(item.Id);
                            }
                        }
                    }

                    // Query items from the active user to ensure access
                    query = new InternalItemsQuery(activeUser)
                    {
                        ItemIds = [.. itemIds],
                        IncludeItemTypes = [BaseItemKind.Series, BaseItemKind.Movie, BaseItemKind.Episode, BaseItemKind.Season], // Editor may have favourited individual episodes or seasons - we will handle this later
                        IsPlayed = _config.ShowPlayed ? null : false
                    };
                    result = PrepareResult(query, activeUser);

                    // If the result is empty (i.e. the active user doesn't have access to any of the items), fallback to random mode.
                    resultsEmpty = result.Count == 0;
                }

            }

            // Set when the titles come from Seasonal Picks' Editor's Choice collection.
            Folder? seasonalPicksCollection = null;

            if (_config.Mode == "COLLECTIONS")
            {
                List<string> remainingCollections = _config.SelectedCollections.ToList();

                while (result.Count == 0 && remainingCollections.Count > 0)
                { // if a collection is totally inaccessible due to user visibility or excessive filters configured, we need to try another collection
                    int collectionR = new Random().Next(remainingCollections.Count);
                    string collectionId = remainingCollections[collectionR];
                    remainingCollections.RemoveAt(collectionR);

                    // A deleted or unknown collection is skipped, not fatal: GetParentItem throws on unknown ids.
                    Folder? f = GetFolderOrNull(collectionId);
                    if (f != null)
                    {
                        initialResult = f.GetChildren(activeUser, true).ToList();

                        // Get ids of items in the collection
                        List<Guid> itemIds = new List<Guid>();
                        foreach (var item in initialResult)
                        {
                            if (!itemIds.Contains(item.Id))
                            {
                                itemIds.Add(item.Id);
                            }
                        }

                        query = new InternalItemsQuery(activeUser)
                        {
                            ItemIds = [.. itemIds],
                            IncludeItemTypes = [BaseItemKind.Series, BaseItemKind.Movie],
                            MinCommunityRating = minimumRating,
                            MinCriticRating = minimumCriticRating,
                            MaxParentalRating = parentalRatingScore,
                            HasParentalRating = mustHaveParentRating,
                            OrderBy = new[] { (ItemSortBy.Random, SortOrder.Ascending) },
                            IsPlayed = _config.ShowPlayed ? null : false
                        };
                        query.Limit = _config.RandomMediaCount * 2;
                        result = PrepareResult(query, activeUser);
                        // The Seasonal Picks collection ticked here gets its "why it's here" labels too.
                        seasonalPicksCollection = f.Tags.Contains(SeasonalPicksTag, StringComparer.OrdinalIgnoreCase) ? f : null;
                    }

                    // If the result is empty (i.e. the active user doesn't have access to any of the items), fallback to random mode.
                    resultsEmpty = result.Count == 0;
                }

                // Also covers "no collections selected".
                resultsEmpty = result.Count == 0;
            }

            if (_config.Mode == "SEASONAL_PICKS")
            {
                // Seasonal Picks curates this collection (new titles, unwatched titles, seasonal
                // titles), so the banner's minimum community/critic ratings are not applied on top.
                // Parental limits always are, as in every other mode.
                Folder? collection = FindSeasonalPicksCollection();
                seasonalPicksCollection = collection;
                if (collection != null)
                {
                    // Only the titles this viewer may see (library access, parental rating).
                    Guid[] itemIds = collection.GetChildren(activeUser, true).Select(i => i.Id).Distinct().ToArray();
                    if (itemIds.Length > 0)
                    {
                        query = new InternalItemsQuery(activeUser)
                        {
                            ItemIds = itemIds,
                            IncludeItemTypes = [BaseItemKind.Series, BaseItemKind.Movie],
                            // Keeps unrated titles away from viewers with a parental limit.
                            MaxParentalRating = parentalRatingScore,
                            HasParentalRating = mustHaveParentRating,
                            OrderBy = new[] { (ItemSortBy.Random, SortOrder.Ascending) },
                            IsPlayed = _config.ShowPlayed ? null : false
                        };
                        result = PrepareResult(query, activeUser);
                    }
                }

                // Missing collection, or nothing in it this viewer may see (e.g. a kids' account): fall back to random.
                resultsEmpty = result.Count == 0;
            }

            // Titles came from the Seasonal Picks collection (its own mode, or ticked in Collections mode).
            bool fromSeasonalPicks = seasonalPicksCollection != null && result.Count > 0 && !(_config.Mode == "RANDOM");
            if (fromSeasonalPicks)
            {
                result = LeadWithSeasonalPick(seasonalPicksCollection!, result, activeUser);
            }
            Dictionary<Guid, string> pickReasons = fromSeasonalPicks
                ? ReadPickReasons(seasonalPicksCollection!, result)
                : new Dictionary<Guid, string>();

            if (_config.Mode == "NEW")
            {
                DateTime newEndDate = DateTime.Today.AddMonths(-1);

                switch (_config.NewTimeLimit)
                {
                    case "1month":
                        newEndDate = DateTime.Today.AddMonths(-1);
                        break;
                    case "2month":
                        newEndDate = DateTime.Today.AddMonths(-2);
                        break;
                    case "6month":
                        newEndDate = DateTime.Today.AddMonths(-6);
                        break;
                    case "1year":
                        newEndDate = DateTime.Today.AddYears(-1);
                        break;
                    case "2year":
                        newEndDate = DateTime.Today.AddYears(-2);
                        break;
                    case "5year":
                        newEndDate = DateTime.Today.AddYears(-5);
                        break;
                }

                // Query all series that meet user criteria
                InternalItemsQuery queryItems = new InternalItemsQuery(activeUser)
                {
                    IncludeItemTypes = [BaseItemKind.Series],
                    MinCommunityRating = minimumRating,
                    MinCriticRating = minimumCriticRating,
                    MaxParentalRating = parentalRatingScore,
                    HasParentalRating = mustHaveParentRating,
                    OrderBy = new[] { (ItemSortBy.Random, SortOrder.Descending) },
                    IsPlayed = _config.ShowPlayed ? null : false
                };
                initialResult = _libraryManager.GetItemList(queryItems).ToList();

                // Of TV series that meet those criteria, loop through to find items that are recent enough. These are already ordered by recency, so can quit on first item that is too old.
                List<Guid> itemIds = new List<Guid>();
                foreach (var item in initialResult)
                {
                    // Get the latest season of the TV show
                    InternalItemsQuery querySeasons = new InternalItemsQuery(activeUser)
                    {
                        IncludeItemTypes = [BaseItemKind.Season],
                        ParentId = item.Id,
                        OrderBy = new[] { (ItemSortBy.IndexNumber, SortOrder.Descending )}
                    };
                    List<BaseItem> seasons = _libraryManager.GetItemList(querySeasons).ToList();

                    if (seasons.Count > 0) {
                        Guid latestSeasonId = seasons[0].Id;
                        //_logger.LogInformation("Season of {0}: {1}", item.Name, latestSeasonId);

                        // Get the latest episode of the latest season
                        InternalItemsQuery queryEpisodes = new InternalItemsQuery(activeUser)
                        {
                            IncludeItemTypes = [BaseItemKind.Episode],
                            ParentId = latestSeasonId,
                            OrderBy = new[] { (ItemSortBy.IndexNumber, SortOrder.Descending) }
                        };
                        List<BaseItem> episodes = _libraryManager.GetItemList(queryEpisodes).ToList();
                        
                        //_logger.LogInformation("Contains {0} episodes.", episodes.Count);

                        // Check if the most recent episode was released within the user's time period
                        if (episodes.Count > 0) { // TODO: for some reason, some seasons come up with no episodes...
                            BaseItem episode = episodes[0];
                            if (episode.PremiereDate is not null) {
                                DateTime episodePremiere = (DateTime) episode.PremiereDate;
                                if (DateTime.Compare(episodePremiere, newEndDate) >= 0 )
                                {
                                    itemIds.Add(item.Id);
                                }
                            }
                        }
                    }

                    if (itemIds.Count == _config.RandomMediaCount ) break; // Stop looking once we have enough episodes

                }

                // Query movies that premiered within the user's time period
                InternalItemsQuery queryMovies = new InternalItemsQuery(activeUser)
                {
                    IncludeItemTypes = [BaseItemKind.Movie],
                    MinCommunityRating = minimumRating,
                    MinCriticRating = minimumCriticRating,
                    MaxParentalRating = parentalRatingScore,
                    HasParentalRating = mustHaveParentRating,
                    MinPremiereDate = newEndDate,
                    OrderBy = new[] { (ItemSortBy.Random, SortOrder.Ascending) },
                    IsPlayed = _config.ShowPlayed ? null : false
                };
                queryMovies.Limit = _config.RandomMediaCount;
                List<BaseItem> resultMovies = _libraryManager.GetItemList(queryMovies).ToList();

                // Join the lists of recent films and recent series
                foreach (BaseItem item in resultMovies) itemIds.Add(item.Id);

                InternalItemsQuery finalQuery = new InternalItemsQuery(activeUser)
                {
                    ItemIds = [.. itemIds],
                    OrderBy = new[] { (ItemSortBy.Random, SortOrder.Ascending) }
                };
                finalQuery.Limit = _config.RandomMediaCount;

                result = PrepareResult(finalQuery, activeUser);

                resultsEmpty = result.Count == 0;
            }

            // If showing random media is enabled OR the results list is currently empty, collect a random selection from the entire library
            if (_config.Mode == "RANDOM" || resultsEmpty)
            {

                // Get all shows and movies
                query = new InternalItemsQuery(activeUser)
                {
                    IncludeItemTypes = [BaseItemKind.Series, BaseItemKind.Movie],
                    MinCommunityRating = minimumRating,
                    MinCriticRating = minimumCriticRating,
                    MaxParentalRating = parentalRatingScore,
                    HasParentalRating = mustHaveParentRating,
                    OrderBy = new[] { (ItemSortBy.Random, SortOrder.Ascending) },
                    IsPlayed = _config.ShowPlayed ? null : false
                };
                query.Limit = _config.RandomMediaCount * 2;
                result = PrepareResult(query, activeUser);
            }

            // Build response
            response = new Dictionary<string, object>();
            items = new List<object>();

            foreach (BaseItem i in result)
            {
                BaseItem item = i;

                // Narrow down properties that are strictly necessary to pass through to frontend
                Dictionary<string, object> itemObject = new Dictionary<string, object>
                {
                    { "id", item.Id.ToString() },
                    { "name", item.Name },
                    { "tagline", item.Tagline },
                    { "official_rating", item.OfficialRating },
                    { "hasLogo", item.HasImage(MediaBrowser.Model.Entities.ImageType.Logo) }
                };

                if (_config.ShowDescription)
                {
                    itemObject.Add("overview", item.Overview);
                }
                if (item.CriticRating.HasValue && _config.ShowRating)
                {
                    itemObject.Add("critic_rating", item.CriticRating);
                }
                if (item.CommunityRating.HasValue && _config.ShowRating)
                {
                    itemObject.Add("community_rating", Math.Round(Convert.ToDecimal(item.CommunityRating), 2));
                }

                itemObject.Add("type", item.GetBaseItemKind() == BaseItemKind.Series ? "series" : "movie");

                if (_config.ShowSeasonalPicksBadges && pickReasons.TryGetValue(item.Id, out string? pickReason))
                {
                    itemObject.Add("pick_reason", pickReason);
                }

                // The client keeps a seasonal title in front when it shuffles (whether or not labels are shown).
                if (pickReasons.TryGetValue(item.Id, out string? reasonForOrder) && IsSeasonalReason(reasonForOrder))
                {
                    itemObject.Add("seasonal", true);
                }

                if (_config.ShowMetadata)
                {
                    AddMetadata(itemObject, item, activeUser);
                }

                if (_config.ShowNewSeasonBadge && item.GetBaseItemKind() == BaseItemKind.Series)
                {
                    int? newSeason = GetRecentlyAddedSeason(item, activeUser);
                    if (newSeason.HasValue) itemObject.Add("new_season", newSeason.Value);
                }

                if (_config.TrailerMode == "local" || _config.TrailerMode == "all")
                {
                    var trailer = GetTrailer(item, activeUser, _config.TrailerMode == "all", _config.UseThemeVideos);
                    if (trailer != null) itemObject.Add("trailer", trailer);
                }

                items.Add(itemObject);
            }

            response.Add("favourites", items);
            response.Add("autoplay", _config.EnableAutoplay);
            response.Add("showAutoplayButton", _config.ShowAutoplayButton);
            response.Add("autoplayInterval", _config.AutoplayInterval * 1000);
            response.Add("reduceImageSizes", _config.ReduceImageSize);
            response.Add("bannerHeight", _config.BannerHeight);
            response.Add("bannerHeightMobile", _config.BannerHeightMobile);
            response.Add("bannerHeightTv", _config.BannerHeightTv);
            response.Add("useHeroLayout", _config.UseHeroLayout);
            response.Add("transitionEffect", _config.TransitionEffect);
            response.Add("showPlayButton", _config.ShowPlayButton);
            response.Add("showNavigationArrows", _config.ShowNavigationArrows);
            response.Add("hideOnTvLayout", _config.HideOnTvLayout);
            response.Add("heroBackdropPosition", _config.HeroBackdropPosition);
            // Tells the client to ask Seasonal Picks why each title was picked.
            response.Add("seasonalPicksBadges", fromSeasonalPicks && _config.ShowSeasonalPicksBadges);
            response.Add("badgeStyle", _config.BadgeStyle ?? "netflix");
            response.Add("showInfoButton", _config.ShowInfoButton);
            response.Add("showMuteButton", _config.ShowMuteButton);
            response.Add("showMetadata", _config.ShowMetadata);
            response.Add("trailerDelay", Math.Max(0, _config.TrailerDelay) * 1000);
            // For the client's diagnostics ("trailers are off", "no trailers found").
            response.Add("trailerMode", _config.TrailerMode ?? "off");
            response.Add("trailersOnTvLayout", _config.TrailersOnTvLayout);
            response.Add("enableKenBurns", _config.EnableKenBurns);
            if (!string.IsNullOrEmpty(_config.Heading)) response.Add("heading", _config.Heading);

            // If ShowPlayButton is true and a PlayButtonText is set, include this in the response to allow custom play button text
            if (_config.ShowPlayButton && !string.IsNullOrEmpty(_config.PlayButtonText))
            {                response.Add("playButtonText", _config.PlayButtonText);
            }

            return Ok(response);

        }
        catch (Exception e)
        {
            _logger.LogError(e, "Failed to build the Seasonal Picks Banner response.");
            return StatusCode(StatusCodes.Status500InternalServerError);
        }

    }

    // Tag Seasonal Picks puts on its Editor's Choice collection. Looked up without a user,
    // so it is found even when the collection is hidden from everyone (blocked tag).
    private const string SeasonalPicksTag = "seasonal-picks-editors-choice";

    private Folder? FindSeasonalPicksCollection()
    {
        return _libraryManager.GetItemList(new InternalItemsQuery
        {
            IncludeItemTypes = [BaseItemKind.BoxSet],
            Tags = [SeasonalPicksTag],
            Recursive = true,
            Limit = 1
        }).FirstOrDefault() as Folder;
    }

    // Seasonal Picks labels its seasonal titles "<Season> pick" or "<Season> rewatch" (e.g. "Christmas pick").
    internal static bool IsSeasonalReason(string reason)
        => reason.EndsWith(" pick", StringComparison.Ordinal) || reason.EndsWith(" rewatch", StringComparison.Ordinal);

    // While a season is on, the banner leads with one of its titles. The slides are a random handful
    // of the collection, so when none of them is seasonal, a seasonal title this viewer may see takes
    // the last place, then moves to the front.
    private List<BaseItem> LeadWithSeasonalPick(BaseItem collection, List<BaseItem> result, Jellyfin.Database.Implementations.Entities.User activeUser)
    {
        var inResult = ReadPickReasons(collection, result);
        var seasonal = result.Where(i => inResult.TryGetValue(i.Id, out string? r) && IsSeasonalReason(r)).ToList();

        if (seasonal.Count == 0 && collection is Folder folder)
        {
            var shown = result.Select(i => i.Id).ToHashSet();
            var others = folder.GetChildren(activeUser, true)
                .Where(i => !shown.Contains(i.Id)
                    && (i.GetBaseItemKind() == BaseItemKind.Movie || i.GetBaseItemKind() == BaseItemKind.Series)
                    && i.HasImage(MediaBrowser.Model.Entities.ImageType.Backdrop)
                    && (_config.ShowPlayed || !i.IsPlayed(activeUser, null)))
                .ToList();
            var reasons = ReadPickReasons(collection, others);
            var extra = others.Where(i => reasons.TryGetValue(i.Id, out string? r) && IsSeasonalReason(r)).ToList();
            if (extra.Count == 0) return result;

            if (result.Count >= Math.Max(1, _config.RandomMediaCount)) result.RemoveAt(result.Count - 1);
            BaseItem added = extra[Random.Shared.Next(extra.Count)];
            result.Add(added);
            seasonal = [added];
        }

        if (seasonal.Count == 0) return result;
        BaseItem lead = seasonal[Random.Shared.Next(seasonal.Count)];
        result.Remove(lead);
        result.Insert(0, lead);
        return result;
    }

    // Seasonal Picks writes one line per title into the collection's overview:
    // "Title (Year): reason" (no year: "Title: reason"). Works with any Seasonal Picks build that
    // makes the collection, even one without the /SeasonalPicks/EditorsChoice API.
    internal static Dictionary<Guid, string> ReadPickReasons(BaseItem collection, IEnumerable<BaseItem> items)
    {
        var reasons = new Dictionary<Guid, string>();
        string[] lines = (collection.Overview ?? "").Split('\n', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries);
        if (lines.Length == 0) return reasons;

        foreach (BaseItem item in items)
        {
            string prefix = item.ProductionYear is int year ? $"{item.Name} ({year}): " : $"{item.Name}: ";
            string? line = lines.FirstOrDefault(l => l.StartsWith(prefix, StringComparison.Ordinal));
            string reason = line?[prefix.Length..].Trim() ?? "";
            if (reason.Length > 0) reasons[item.Id] = reason;
        }

        return reasons;
    }

    private Folder? GetFolderOrNull(string id)
    {
        if (!Guid.TryParse(id, out Guid guid)) return null;
        return _libraryManager.GetItemById(guid) as Folder;
    }

    // For the settings page: is the Seasonal Picks collection there, and how big is it?
    [HttpGet("seasonalpicks/status")]
    [Authorize(Policy = "RequiresElevation")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [Produces(MediaTypeNames.Application.Json)]
    public ActionResult<Dictionary<string, object>> GetSeasonalPicksStatus()
    {
        Folder? collection = FindSeasonalPicksCollection();
        var status = new Dictionary<string, object> { { "found", collection != null } };
        if (collection != null)
        {
            status.Add("name", collection.Name);
            status.Add("count", collection.GetLinkedChildren().Count);
        }
        return Ok(status);
    }

    // For the settings page: names of saved collection ids, so ones the admin can't see
    // (or that were deleted) are shown instead of silently dropped on save.
    [HttpGet("collections/names")]
    [Authorize(Policy = "RequiresElevation")]
    [ProducesResponseType(StatusCodes.Status200OK)]
    [Produces(MediaTypeNames.Application.Json)]
    public ActionResult<Dictionary<string, string?>> GetCollectionNames([FromQuery] string? ids)
    {
        // Comma-separated, as Jellyfin's ApiClient sends arrays.
        var names = new Dictionary<string, string?>();
        foreach (string id in (ids ?? "").Split(',', StringSplitOptions.RemoveEmptyEntries | StringSplitOptions.TrimEntries).Take(100))
        {
            names[id] = GetFolderOrNull(id)?.Name;
        }
        return Ok(names);
    }

    // The newest season's number if it arrived in the library recently ("New Season Added"):
    // its first episode was added within NewSeasonDays. Shows with a single season are new
    // shows, not new seasons, so they don't count.
    private int? GetRecentlyAddedSeason(BaseItem series, Jellyfin.Database.Implementations.Entities.User activeUser)
    {
        // Real seasons only: placeholder ("virtual") seasons from metadata have nothing to play.
        var seasons = GetRealSeasons(series, activeUser);
        if (seasons.Count < 2) return null;

        BaseItem latest = seasons.OrderByDescending(s => s.IndexNumber).First();
        var episodes = _libraryManager.GetItemList(new InternalItemsQuery(activeUser)
        {
            IncludeItemTypes = [BaseItemKind.Episode],
            ParentId = latest.Id,
            IsVirtualItem = false
        });
        if (episodes.Count == 0) return null;

        DateTime firstAdded = episodes.Min(e => e.DateCreated);
        DateTime cutoff = DateTime.UtcNow.AddDays(-Math.Max(1, _config.NewSeasonDays));
        return firstAdded >= cutoff ? latest.IndexNumber : null;
    }

    // Numbered seasons that exist on disk: no "Specials" (season 0), no unnumbered or
    // placeholder ("virtual") seasons created from metadata.
    private List<BaseItem> GetRealSeasons(BaseItem series, Jellyfin.Database.Implementations.Entities.User activeUser)
    {
        return _libraryManager.GetItemList(new InternalItemsQuery(activeUser)
        {
            IncludeItemTypes = [BaseItemKind.Season],
            ParentId = series.Id,
            IsVirtualItem = false
        }).Where(s => s.IndexNumber is > 0).ToList();
    }

    private void AddMetadata(Dictionary<string, object> itemObject, BaseItem item, Jellyfin.Database.Implementations.Entities.User activeUser)
    {
        if (item.ProductionYear.HasValue) itemObject.Add("year", item.ProductionYear.Value);

        if (item.Genres != null && item.Genres.Length > 0) itemObject.Add("genres", item.Genres.Take(3).ToArray());

        if (item.GetBaseItemKind() == BaseItemKind.Series)
        {
            int seasonCount = GetRealSeasons(item, activeUser).Count;
            if (seasonCount > 0) itemObject.Add("season_count", seasonCount);
        }
        else if (item.RunTimeTicks.HasValue && item.RunTimeTicks.Value > 0)
        {
            itemObject.Add("runtime_minutes", (int)Math.Round(TimeSpan.FromTicks(item.RunTimeTicks.Value).TotalMinutes));
        }
    }

    private static BaseItem? FirstExtra(BaseItem item, MediaBrowser.Model.Entities.ExtraType type, Jellyfin.Database.Implementations.Entities.User activeUser)
    {
#if JELLYFIN_10_11
        // 10.11 has no per-user overload; the extra's visibility follows its parent item.
        return item.GetExtras([type]).FirstOrDefault();
#else
        return item.GetExtras([type], activeUser).FirstOrDefault();
#endif
    }

    private static Dictionary<string, object>? GetTrailer(BaseItem item, Jellyfin.Database.Implementations.Entities.User activeUser, bool allowRemote, bool useThemeVideos)
    {
        // Local files stream from the server, so they come first (and are what plays well on TVs).
        var local = FirstExtra(item, MediaBrowser.Model.Entities.ExtraType.Trailer, activeUser);
        if (local == null && item is IHasTrailers hasTrailers) local = hasTrailers.LocalTrailers.FirstOrDefault();
        // The theme video: the clip Jellyfin plays behind the details page.
        var theme = useThemeVideos ? FirstExtra(item, MediaBrowser.Model.Entities.ExtraType.ThemeVideo, activeUser) : null;

        // Every source the client may try, best first: the local trailer, the theme video, then up
        // to three YouTube trailers (many studio trailers don't allow embedding, so the next is tried).
        var trailer = new Dictionary<string, object>();
        if (local != null) trailer["id"] = local.Id.ToString("N");
        if (theme != null) trailer["themeId"] = theme.Id.ToString("N");

        if (allowRemote && item.RemoteTrailers != null)
        {
            string[] keys = item.RemoteTrailers
                .Select(r => GetYouTubeKey(r.Url))
                .OfType<string>()
                .Distinct()
                .Take(3)
                .ToArray();
            if (keys.Length > 0) trailer["youtube"] = keys;
        }

        return trailer.Count > 0 ? trailer : null;
    }

    private static string? GetYouTubeKey(string? url)
    {
        if (string.IsNullOrEmpty(url) || !Uri.TryCreate(url, UriKind.Absolute, out var uri)) return null;

        string? key = null;
        string host = uri.Host.ToLowerInvariant();
        if (host == "youtu.be")
        {
            key = uri.AbsolutePath.Trim('/');
        }
        else if (host.EndsWith("youtube.com", StringComparison.Ordinal) || host.EndsWith("youtube-nocookie.com", StringComparison.Ordinal))
        {
            var query = Microsoft.AspNetCore.WebUtilities.QueryHelpers.ParseQuery(uri.Query);
            if (query.TryGetValue("v", out var v))
            {
                key = v.ToString();
            }
            else if (uri.AbsolutePath.StartsWith("/embed/", StringComparison.Ordinal))
            {
                key = uri.AbsolutePath["/embed/".Length..].Trim('/');
            }
        }

        // YouTube ids are 11 characters of [A-Za-z0-9_-]; reject anything else.
        if (key == null || key.Length != 11 || !key.All(c => char.IsAsciiLetterOrDigit(c) || c == '-' || c == '_')) return null;
        return key;
    }

    private List<BaseItem> PrepareResult(InternalItemsQuery query, Jellyfin.Database.Implementations.Entities.User? activeUser)
    {
        List<BaseItem> initialResult = _libraryManager.GetItemList(query).ToList();
        List<BaseItem> result = [];

        // Randomly add items until we run out or reach the admin-set cap
        var random = new Random();
        int max = initialResult.Count;

        for (int i = 0; i < _config.RandomMediaCount && i < max; i++)
        {
            BaseItem initItem = initialResult[random.Next(initialResult.Count)];
            var shiftItem = initItem;

            // Deal with episodes or seasons
            if (shiftItem.GetBaseItemKind() == BaseItemKind.Episode || shiftItem.GetBaseItemKind() == BaseItemKind.Season)
            {
                shiftItem = shiftItem.GetParent();

                // If the parent is a season (i.e. the favourited item was an episode) then we need to get the season's parent show
                if (shiftItem.GetBaseItemKind() == BaseItemKind.Season)
                {
                    shiftItem = shiftItem.GetParent();
                }
            }

            // Check is in an allowed library
            bool inFilteredLibrary = false;
            if (_config.FilteredLibraries.Length == 0)
            {
                inFilteredLibrary = true; // If no libraries are selected, then we default to all libraries
            }
            else
            {
                foreach (String filteredLibraryId in _config.FilteredLibraries)
                {
                    if (shiftItem.GetAncestorIds().Contains(Guid.Parse(filteredLibraryId)))
                    {
                        inFilteredLibrary = true;
                    }
                }
            }

            // Only include if active user has parental access to this item, not already in the results, if only unplayed items should be shown & this is unplayed, and if has a backdrop image
            if (shiftItem.IsVisible(activeUser) && !result.Contains(shiftItem) && inFilteredLibrary && !(shiftItem.IsPlayed(activeUser, null) && !_config.ShowPlayed) && shiftItem.HasImage(MediaBrowser.Model.Entities.ImageType.Backdrop))
            {
                result.Add(shiftItem);
            }
            else
            {
                i--; // reset increment so we make up for non-inclusion
                max--;
            }
            initialResult.Remove(initItem);
        }

        return result;
    }
}
