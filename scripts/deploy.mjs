import { copyFileSync, mkdirSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const configDir = process.platform === 'win32'
  ? join(process.env.APPDATA || join(homedir(), 'AppData', 'Roaming'), 'spicetify')
  : join(process.env.XDG_CONFIG_HOME || join(homedir(), '.config'), 'spicetify');

const themeDir = join(configDir, 'Themes', 'Liquify');
mkdirSync(themeDir, { recursive: true });

copyFileSync('dist/theme.js', join(themeDir, 'theme.js'));
copyFileSync('user.css', join(themeDir, 'user.css'));
copyFileSync('color.ini', join(themeDir, 'color.ini'));

console.log(`Deployed to ${themeDir}`);
console.log('Select once with: spicetify config current_theme Liquify color_scheme Base && spicetify apply');
