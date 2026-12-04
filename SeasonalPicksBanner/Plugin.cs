using MediaBrowser.Common.Plugins;
using SeasonalPicksBanner.Configuration;
using MediaBrowser.Model.Plugins;
using MediaBrowser.Common.Configuration;
using MediaBrowser.Model.Serialization;
using System.Globalization;
using Microsoft.Extensions.Logging;
using MediaBrowser.Model.Configuration;
using MediaBrowser.Controller.Configuration;

namespace SeasonalPicksBanner;

public class Plugin : BasePlugin<PluginConfiguration>, IHasWebPages
{
    private readonly ILogger _logger;
    public IServiceProvider ServiceProvider { get; }

    public IServerConfigurationManager ServerConfigurationManager { get; }

    public Plugin(IApplicationPaths applicationPaths, IXmlSerializer xmlSerializer, ILogger<Plugin> logger, IServiceProvider serviceProvider, IServerConfigurationManager serverConfigurationManager) : base(applicationPaths, xmlSerializer)
    {
        Instance = this;
        _logger = logger;
        ServiceProvider = serviceProvider;
        ServerConfigurationManager = serverConfigurationManager;
    }
    public override string Name => "Seasonal Picks Banner";

    // A new id (not Editor's Choice's), so both plugins can be installed side by side.
    public override Guid Id => Guid.Parse("7733fe85-0346-42aa-b1f3-0f09c14f0c3d");

    public override string Description => "A Netflix-style featured banner for the Jellyfin home screen, with Seasonal Picks' Editor's Choice collection built in.";

    public static Plugin? Instance { get; private set; } = null!;

    public IEnumerable<PluginPageInfo> GetPages()
    {
        return new[] {
            new PluginPageInfo {
                Name = "SeasonalPicksBanner",
                DisplayName = this.Name,
                EmbeddedResourcePath = string.Format(CultureInfo.InvariantCulture, "{0}.Configuration.configPage.html", GetType().Namespace)
            }
        };
    }
}