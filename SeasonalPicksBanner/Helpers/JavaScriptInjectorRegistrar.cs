using System.Reflection;
using System.Runtime.Loader;
using Microsoft.Extensions.Logging;
using Newtonsoft.Json;
using Newtonsoft.Json.Linq;

namespace SeasonalPicksBanner.Helpers;

public static class JavaScriptInjectorRegistrar
{
    private const string AssemblyName = "Jellyfin.Plugin.JavaScriptInjector";
    private const string PluginInterfaceTypeName = "Jellyfin.Plugin.JavaScriptInjector.PluginInterface";
    private const string ScriptId = "7733fe85-0346-42aa-b1f3-0f09c14f0c3d-seasonal-picks-banner";

    public static bool TryRegister(string basePath, ILogger logger)
    {
        try
        {
            Plugin? plugin = Plugin.Instance;
            if (plugin is null)
            {
                logger.LogWarning("Seasonal Picks Banner plugin instance was not available for JavaScript Injector registration.");
                return false;
            }

            Assembly? assembly = AssemblyLoadContext.All
                .SelectMany(context => context.Assemblies)
                .FirstOrDefault(candidate =>
                    candidate.FullName?.Contains(AssemblyName, StringComparison.OrdinalIgnoreCase) ?? false);

            if (assembly is null)
            {
                logger.LogDebug("JavaScript Injector plugin was not found.");
                return false;
            }

            Type? pluginInterfaceType = assembly.GetType(PluginInterfaceTypeName);
            MethodInfo? registerMethod = pluginInterfaceType?.GetMethod("RegisterScript");
            if (registerMethod is null)
            {
                logger.LogWarning("JavaScript Injector registration interface was not found.");
                return false;
            }

            JObject payload = new JObject
            {
                { "id", ScriptId },
                { "name", "Seasonal Picks Banner loader" },
                { "script", BuildLoaderScript(basePath) },
                { "enabled", true },
                { "requiresAuthentication", false },
                { "pluginId", plugin.Id.ToString() },
                { "pluginName", plugin.Name },
                { "pluginVersion", typeof(JavaScriptInjectorRegistrar).Assembly.GetName().Version?.ToString() ?? string.Empty }
            };

            object? result = registerMethod.Invoke(null, new object?[] { payload });
            if (result is not true)
            {
                logger.LogWarning("JavaScript Injector rejected the Seasonal Picks Banner registration.");
                return false;
            }

            logger.LogInformation("Seasonal Picks Banner registered with JavaScript Injector.");
            return true;
        }
        catch (Exception ex)
        {
            logger.LogError(ex, "Failed to register Seasonal Picks Banner with JavaScript Injector.");
            return false;
        }
    }

    public static string BuildLoaderScript(string basePath)
    {
        string scriptUrl = JsonConvert.SerializeObject($"{basePath}/SeasonalPicksBanner/script");

        return $$"""
            (() => {
                'use strict';

                if (document.querySelector('script[plugin="SeasonalPicksBanner"], script[data-plugin="SeasonalPicksBanner"]')) {
                    return;
                }

                const script = document.createElement('script');
                script.defer = true;
                script.dataset.plugin = 'SeasonalPicksBanner';
                script.src = {{scriptUrl}};
                (document.head || document.documentElement).appendChild(script);
            })();
            """;
    }
}
