import { STUDIO_MANIFEST } from './manifest.js';

export function resolveStudioRoute(route = 'editor') {
  const routes = {
    editor: 'anthocode_studio_lab.html',
    database: 'anthocode_studio_lab_fileDatebase.html',
    settings: 'anthocode_studio_lab_settings.html',
    studioSettings: 'studio-settings.html',
    explore: '../explore_public_projects/explore_all_projects.html',
    terms: '../terms%20%26%20conditions.html'
  };
  return routes[route] || STUDIO_MANIFEST.modules[0];
}
