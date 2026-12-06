// 세로 화면 전용 앱이라 안드로이드가 'screen.portrait' 기능을 필수로 적어 넣는데,
// 그러면 일부 기기(태블릿 등)에서 설치가 막힌다는 경고가 뜬다. 필수 아님으로 표시한다.
const { withAndroidManifest } = require('expo/config-plugins');

module.exports = function withPortraitOptional(config) {
  return withAndroidManifest(config, (c) => {
    const m = c.modResults.manifest;
    m.$ = m.$ || {};
    m.$['xmlns:tools'] = m.$['xmlns:tools'] || 'http://schemas.android.com/tools';
    const list = (m['uses-feature'] = m['uses-feature'] || []);
    const name = 'android.hardware.screen.portrait';
    const found = list.find((f) => f.$ && f.$['android:name'] === name);
    if (found) {
      found.$['android:required'] = 'false';
      found.$['tools:replace'] = 'android:required';
    } else {
      list.push({ $: { 'android:name': name, 'android:required': 'false', 'tools:replace': 'android:required' } });
    }
    return c;
  });
};
