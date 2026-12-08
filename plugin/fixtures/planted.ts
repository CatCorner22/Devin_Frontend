// Planted defects for the M7 exit test. Each takes the text of a faithful page and returns the page with one defect.
// `ruleId` is the rule the Fitter must report as failing; `blocker` marks a defect that breaks a floor.
export interface Planted { name: string; ruleId: string; blocker?: boolean; page?: 'mockup.html' | 'contact.html'; plant: (html: string) => string }
const style = (css: string) => (html: string): string => html.replace('</head>', `<style>${css}</style></head>`);
const afterMain = (markup: string) => (html: string): string => html.replace(/(<main\b[^>]*>)/, `$1${markup}`);

export const PLANTED: readonly Planted[] = [
  // The design: colors, typefaces, corners.
  { name: 'a color from outside the design', ruleId: 'fit-colors', plant: style('h1 { color: #ff00aa !important; }') },
  { name: 'a typeface from outside the design', ruleId: 'fit-fonts', plant: style('h2 { font-family: "Courier New", monospace !important; }') },
  { name: 'a corner radius from outside the design', ruleId: 'fit-radii', plant: style('.btn { border-radius: 13px !important; }') },
  // The reference: parts missing, added, moved.
  { name: 'the main heading removed', ruleId: 'fit-reference', plant: (html) => html.replace(/<h1\b[\s\S]*?<\/h1>/, '') },
  { name: 'a button the reference does not have', ruleId: 'fit-reference', plant: afterMain('<p><button type="button" class="btn">Subscribe now</button></p>') },
  { name: 'the main action drawn as plain text, no longer a link', ruleId: 'fit-reference', plant: (html) => html.replace(/<a class="btn btn-primary" href="[^"]*">([^<]*)<\/a>/g, '<span class="btn btn-primary">$1</span>') },
  { name: 'the page pushed down by 80 px', ruleId: 'fit-reference', plant: style('main { margin-top: 80px !important; }') },
  // Floors.
  { name: 'text too faint to read (axe)', ruleId: 'fit-axe', blocker: true, plant: style('h1 { color: color-mix(in srgb, var(--bg) 92%, var(--text)) !important; }') },
  { name: 'a picture without a description', ruleId: 'craft-picture-alt', blocker: true, plant: afterMain('<img src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" width="40" height="40">') },
  { name: 'a part wider than a narrow screen', ruleId: 'neuro-reflow', blocker: true, plant: afterMain('<div style="width: 700px; height: 8px"></div>') },
  { name: 'two buttons too small and too close to press', ruleId: 'behavior-target-size', blocker: true, plant: afterMain('<p><button type="button" style="width: 12px; height: 12px; padding: 0; min-height: 0; min-width: 0; border: 0" aria-label="Back"></button><button type="button" style="width: 12px; height: 12px; padding: 0; min-height: 0; min-width: 0; border: 0" aria-label="Forward"></button></p>') },
  { name: 'a button without a name', ruleId: 'behavior-control-name', blocker: true, plant: afterMain('<p><button type="button" style="min-width: 48px; min-height: 48px"></button></p>') },
  { name: 'the focus ring removed', ruleId: 'behavior-focus-visible', blocker: true, plant: style('*:focus, *:focus-visible { outline: none !important; box-shadow: none !important; }') },
  { name: 'a control the keyboard cannot reach', ruleId: 'behavior-keyboard-reach', blocker: true, plant: afterMain('<p><span onclick="void 0" style="cursor: pointer; display: inline-block; min-width: 48px; min-height: 48px">Open the list</span></p>') },
  { name: 'motion that never stops', ruleId: 'neuro-motion-can-stop', blocker: true, plant: style('@keyframes planted-spin { to { transform: rotate(360deg); } } h1 { animation: planted-spin 2s linear infinite !important; }') },
  { name: 'sound that starts by itself', ruleId: 'neuro-no-autoplay', blocker: true, plant: afterMain('<audio autoplay src="data:audio/wav;base64,UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQAAAAA="></audio>') },
  { name: 'a page that reloads itself', ruleId: 'neuro-no-time-limit', blocker: true, plant: (html) => html.replace('<head>', '<head><meta http-equiv="refresh" content="600">') },
  { name: 'a field whose only label is its placeholder', ruleId: 'neuro-visible-label', blocker: true, page: 'contact.html', plant: afterMain('<p><input type="text" placeholder="Your town" style="min-height: 48px"></p>') },
  { name: 'text cut off when a reader widens the spacing', ruleId: 'neuro-text-spacing', blocker: true, plant: afterMain('<p style="height: 1.3em; overflow: hidden; width: 12em">These words need more room than one short line when a reader widens the spacing of letters and lines.</p>') },
  // Rules.
  { name: 'justified text', ruleId: 'neuro-no-justified-text', plant: style('main p { text-align: justify !important; }') },
  { name: 'text too small', ruleId: 'neuro-text-size', plant: style('main p { font-size: 10px !important; }') },
  { name: 'a slow transition', ruleId: 'craft-short-transitions', plant: style('.btn { transition: background-color 2s linear !important; }') },
  { name: 'a stretched picture', ruleId: 'craft-picture-not-stretched', plant: afterMain('<img alt="A red dot" src="data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'100\' height=\'100\'%3E%3Ccircle cx=\'50\' cy=\'50\' r=\'40\' fill=\'%23c00\'/%3E%3C/svg%3E" width="300" height="60" style="width: 300px; height: 60px">') },
  { name: 'words that cannot break, so a long word widens the page', ruleId: 'fit-long-words', plant: style('body, body * { overflow-wrap: normal !important; word-break: normal !important; }') },
  { name: 'a heading of fixed height that hides a second line', ruleId: 'fit-long-words', plant: style('h2 { height: 1.3em !important; overflow: hidden !important; }') },
  { name: 'a one-line heading whose words all sit in a mark', ruleId: 'fit-long-words', plant: afterMain('<h2><em style="display: inline-block; white-space: nowrap; overflow: hidden; max-width: 10rem">Opening hours</em></h2>') },
  { name: 'a one-line heading that ends in words that are not drawn', ruleId: 'fit-long-words', plant: afterMain('<h2 style="white-space: nowrap; overflow: hidden; width: 10rem">Opening hours<span style="display: none"> today</span></h2>') },
  { name: 'a focus ring drawn as a shadow, which forced colors remove', ruleId: 'fit-forced-colors-focus', plant: style(':focus-visible { outline: none !important; box-shadow: 0 0 0 3px currentColor !important; }') },
  // Warnings.
  { name: 'placeholder words', ruleId: 'tell-placeholder-copy', plant: afterMain('<p>Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>') },
  { name: 'an emoji used as an icon', ruleId: 'tell-emoji-icons', plant: afterMain('<p><button type="button" class="btn">🚀 Start</button></p>') },
  { name: 'a spacing from outside the design', ruleId: 'fit-spacing', plant: style('.lede { padding-left: 13px !important; }') },
];
