// What depends on the visitor's device. iPads report themselves as Macs, which is right here.
const platform = navigator.userAgentData?.platform ?? navigator.platform ?? '';
const isApple = /mac|iphone|ipad|ipod/i.test(platform);

/** Label of the palette shortcut. Both Ctrl+K and Cmd+K work everywhere (PaletteContext). */
export const shortcutLabel = isApple ? '⌘K' : 'Ctrl K';
