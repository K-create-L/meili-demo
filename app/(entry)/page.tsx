import { basePath, href, htmlLang, localeName, locales } from "@/lib/i18n";

// 记住的语言（访客同意了偏好存储时才有）优先，其次看浏览器语言：中文→zh，马来文→ms，其他→en。
const pick = `(function(){var b=${JSON.stringify(basePath)};var l='';try{var c=JSON.parse(localStorage.getItem('meili-consent')||'null');if(c&&c.prefs)l=localStorage.getItem('meili-lang')||'';}catch(e){}if(!/^(zh|en|ms)$/.test(l)){var n=((navigator.languages&&navigator.languages[0])||navigator.language||'').toLowerCase();l=n.indexOf('zh')===0?'zh':(n.indexOf('ms')===0||n.indexOf('id')===0)?'ms':'en';}location.replace(b+'/'+l+'/'+location.hash);})();`;

export default function Entry() {
  return (
    <main className="entry">
      <script dangerouslySetInnerHTML={{ __html: pick }} />
      <p className="entry__mark">MEILI</p>
      <ul className="entry__langs">
        {locales.map((l) => (
          <li key={l}>
            <a href={`${basePath}${href(l)}`} hrefLang={htmlLang[l]} lang={htmlLang[l]}>
              {localeName[l]}
            </a>
          </li>
        ))}
      </ul>
    </main>
  );
}
