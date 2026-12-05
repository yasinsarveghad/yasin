const assert = require('node:assert/strict');
const test = require('node:test');

const inference = import('../locales/locale-detection.mjs');
const registry = import('../locales/markets.mjs');

test('a supported IP country takes precedence over conflicting browser signals', async () => {
  const {detectMarket} = await inference;
  const cases = [
    ['us', 'Asia/Shanghai', ['de-DE'], 'en-US'],
    [' DE ', 'Europe/Vienna', ['de-AT'], 'de-DE'],
    ['TW', 'Asia/Shanghai', ['zh-Hans-CN'], 'zh-TW'],
    ['CN', 'Asia/Taipei', ['zh-Hant-TW'], 'zh-CN'],
    ['CL', 'America/Bogota', ['es-CO'], 'es-CL'],
    ['SA', 'Asia/Dubai', ['en-AE'], 'ar-SA'],
    ['AE', 'Europe/London', ['fr-FR', 'ar-SA', 'en-GB'], 'ar-AE'],
    ['AE', 'Asia/Riyadh', ['en-US', 'ar-AE'], 'en-AE'],
    ['AE', 'Asia/Riyadh', ['zh-TW'], 'en-AE'],
    ['AE', 'Asia/Riyadh', [], 'en-AE'],
  ];
  for (const [country, timeZone, languages, expected] of cases) {
    assert.equal(detectMarket({country, timeZone, languages}), expected, country + ' ' + languages.join(','));
  }
});

test('named canonical zones and common aliases supply a country fallback', async () => {
  const {detectMarket} = await inference;
  const cases = [
    ['US/Pacific', 'en-US'], ['America/North_Dakota/Beulah', 'en-US'], ['Pacific/Honolulu', 'en-US'],
    ['America/St_Johns', 'en-CA'], ['America/Coral_Harbour', 'en-CA'], ['Canada/Yukon', 'en-CA'],
    ['Europe/Belfast', 'en-GB'], ['AUSTRALIA/ACT', 'en-AU'], ['Antarctica/Macquarie', 'en-AU'],
    ['Atlantic/Canary', 'es-ES'], ['Africa/Ceuta', 'es-ES'], ['Mexico/BajaNorte', 'es-MX'],
    ['America/Ciudad_Juarez', 'es-MX'], ['America/Bogota', 'es-CO'], ['Pacific/Easter', 'es-CL'],
    ['America/Coyhaique', 'es-CL'], ['America/Argentina/San_Luis', 'es-AR'], ['America/Rosario', 'es-AR'],
    ['Europe/Busingen', 'de-DE'], ['Europe/Vienna', 'de-AT'], ['Europe/Zurich', 'de-CH'],
    ['Asia/Chungking', 'zh-CN'], ['Asia/Urumqi', 'zh-CN'], ['ROC', 'zh-TW'],
    ['Iran', 'fa-IR'], ['Asia/Qatar', 'ar-QA'], ['Asia/Kuwait', 'ar-KW'], ['Asia/Riyadh', 'ar-SA'],
    ['Asia/Dubai', 'en-AE'],
  ];
  for (const [timeZone, expected] of cases) {
    assert.equal(detectMarket({country: 'XX', timeZone, languages: ['en-US']}), expected, timeZone);
  }
  assert.equal(detectMarket({country: 'FR', timeZone: 'Asia/Dubai', languages: ['ar-AE', 'en']}), 'ar-AE');
});

test('fallback respects browser language order and uses an exact edition when available', async () => {
  const {detectMarket} = await inference;
  const cases = [
    [['fr-FR', 'es-MX', 'en-US'], 'es-MX'],
    [['en-Latn-GB'], 'en-GB'],
    [['de-CH-u-nu-latn'], 'de-CH'],
    [['es-UY', 'en-GB'], 'es-ES'],
    [['es-UY', 'en'], 'es-ES'],
    [['ar-EG'], 'ar-AE'],
    [['zh-Hant'], 'zh-TW'],
    [['zh-HK'], 'zh-TW'],
    [['zh-Hans-HK'], 'zh-CN'],
    [['zh-SG'], 'zh-CN'],
    [['fa'], 'fa-IR'],
    [['de'], 'de-DE'],
    [['it-IT', 'fr'], 'en-US'],
    [[null, '????'], 'en-US'],
    [[], 'en-US'],
  ];
  for (const [languages, expected] of cases) {
    assert.equal(detectMarket({country: 'ZZ', timeZone: 'UTC', languages}), expected, JSON.stringify(languages));
  }
  assert.equal(detectMarket({timeZone: '+03:00', languages: ['es-MX']}), 'es-MX');
  assert.equal(detectMarket({timeZone: 'America/Argentina/Unknown', languages: ['en']}), 'en-US');
});

test('all registered countries and primary time zones resolve to their marketed edition', async () => {
  const {detectMarket} = await inference;
  const {markets} = await registry;
  for (const {region, timeZone, code} of markets) {
    assert.equal(detectMarket({country: region, languages: [code]}), code);
    assert.equal(detectMarket({timeZone, languages: [code]}), code);
  }
});

test('Cloudflare trace country extraction ignores all unrelated trace fields', async () => {
  const {detectedCountry} = await inference;
  const cases = [
    ['loc=DE\ncolo=IAD\n', 'DE'],
    ['h=yasin.example\r\nloc=tw\r\ntls=TLSv1.3\r\n', 'TW'],
    ['xloc=DE\ncolo=FRA\n', ''],
    ['loc=XX\n', ''], ['loc=ZZ\n', ''], ['loc=T1\n', ''], ['loc=UAE\n', ''],
    ['loc=A-\n', ''], ['loc=AE&foo=bar\n', ''], ['loc=\nTZ=US\n', ''], ['<html>loc=IR</html>', ''],
    [null, ''],
  ];
  for (const [trace, expected] of cases) assert.equal(detectedCountry(trace), expected);
});
