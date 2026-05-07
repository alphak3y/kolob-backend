/**
 * Inline boot script that sets <html data-theme="..."> before React hydrates.
 * Avoids a flash of wrong theme on first paint.
 */
export function ThemeScript() {
  const code = `(function(){try{var t=localStorage.getItem('kolob-theme');if(t!=='light'&&t!=='dark'){t='dark';}document.documentElement.setAttribute('data-theme',t);}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`;
  return <script dangerouslySetInnerHTML={{ __html: code }} />;
}
