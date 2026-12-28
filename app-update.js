export const ANTHOCODE_UPDATE = {
  version: '7.0.0',
  brand: 'AnthoCode Studio Lab',
  org: 'G-Tech AnthoFlock',
  logo: 'assets/AnthoCodeSL-brand-logo.jpg',
  secondaryLogo: 'assets/gomution-ai-brand-logo.jpg',
  entry: 'live_code_tools/anthocode_studio_lab_preview/anthocode_studio_lab.html',
  terms: 'live_code_tools/terms%20%26%20conditions.html'
};

export function verifyWorkspacePaths() {
  return {
    storageKey: 'anthocode_v7_files',
    settingsKey: 'anthocode_v7_settings',
    checkedAt: new Date().toISOString(),
    ...ANTHOCODE_UPDATE
  };
}
