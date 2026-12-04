using System.Text.RegularExpressions;
using MediaBrowser.Common.Configuration;
using Microsoft.Extensions.Logging;

namespace SeasonalPicksBanner.Helpers;

public static class DirectScriptInjector
{
    public static bool TryInject(IApplicationPaths applicationPaths, string basePath, ILogger logger)
    {
        if (string.IsNullOrWhiteSpace(applicationPaths.WebPath))
        {
            logger.LogWarning("Jellyfin web path is unavailable; direct Seasonal Picks Banner injection cannot be used.");
            return false;
        }

        string indexFile = Path.Combine(applicationPaths.WebPath, "index.html");

        try
        {
            if (!File.Exists(indexFile))
            {
                logger.LogWarning("Jellyfin web index was not found at {IndexFile}.", indexFile);
                return false;
            }

            string scriptElement = ScriptMarkup.Build(basePath, "injection=\"true\"");
            string indexContents = File.ReadAllText(indexFile);
            if (indexContents.Contains(scriptElement, StringComparison.Ordinal))
            {
                logger.LogInformation("Found Seasonal Picks Banner client script in {IndexFile}.", indexFile);
                return true;
            }

            indexContents = ScriptMarkup.RemoveExisting(indexContents);
            int bodyClosing = indexContents.LastIndexOf("</body>", StringComparison.OrdinalIgnoreCase);
            if (bodyClosing < 0)
            {
                logger.LogWarning("Could not find a closing body tag in {IndexFile}.", indexFile);
                return false;
            }

            indexContents = indexContents.Insert(bodyClosing, scriptElement);
            File.WriteAllText(indexFile, indexContents);
            logger.LogInformation("Injected Seasonal Picks Banner client script into {IndexFile}.", indexFile);
            return true;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to inject Seasonal Picks Banner client script into {IndexFile}.", indexFile);
            return false;
        }
    }
}

public static partial class ScriptMarkup
{
    [GeneratedRegex("<script\\b(?=[^>]*\\bplugin=([\"'])SeasonalPicksBanner\\1)[^>]*>\\s*</script>", RegexOptions.IgnoreCase)]
    private static partial Regex ExistingScriptRegex();

    public static string Build(string basePath, string markerAttribute)
    {
        return $"<script {markerAttribute} plugin=\"SeasonalPicksBanner\" defer=\"defer\" src=\"{basePath}/SeasonalPicksBanner/script\"></script>";
    }

    public static string RemoveExisting(string contents)
    {
        return ExistingScriptRegex().Replace(contents, string.Empty);
    }
}
