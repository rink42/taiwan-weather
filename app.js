// ── 填入您的中央氣象署 API Key ──────────────────────────────────────
const API_KEY = 'CWA-DB0FD5AA-748A-401C-8ED2-AB6312E8FEAD';
// 申請網址：https://opendata.cwa.gov.tw/user/authkey
// ─────────────────────────────────────────────────────────────────────

// ── 填入您的 Google Maps API Key（選填）────────────────────────────
// 設定後定位將顯示詳細地址（路名）；留空則僅顯示縣市行政區
// 申請：https://console.cloud.google.com → Geocoding API → 建立金鑰
// 建議限制：HTTP referrers → 填入您的 GitHub Pages 網址
const GMAPS_KEY = ''; // 填入金鑰（選用，不填則純用 Nominatim）
// ─────────────────────────────────────────────────────────────────────

const API_BASE = 'https://opendata.cwa.gov.tw/api/v1/rest/datastore';
const APP_VER  = 'v59';

// 各縣市對應的鄉鎮市區天氣預報 dataset ID（每 4 個 ID 一組，取第一個有效 ID）
const COUNTY_DATASET = {
  // 北部
  '基隆市': 'F-D0047-049', '臺北市': 'F-D0047-061', '新北市': 'F-D0047-069',
  '桃園市': 'F-D0047-005', '新竹市': 'F-D0047-053', '新竹縣': 'F-D0047-009',
  // 中部
  '苗栗縣': 'F-D0047-013', '臺中市': 'F-D0047-073', '彰化縣': 'F-D0047-017',
  '南投縣': 'F-D0047-021', '雲林縣': 'F-D0047-025',
  // 南部
  '嘉義縣': 'F-D0047-029', '嘉義市': 'F-D0047-057', '臺南市': 'F-D0047-077',
  '高雄市': 'F-D0047-065', '屏東縣': 'F-D0047-033',
  // 東部
  '宜蘭縣': 'F-D0047-001', '花蓮縣': 'F-D0047-041', '臺東縣': 'F-D0047-037',
  // 離島
  '澎湖縣': 'F-D0047-045', '金門縣': 'F-D0047-085', '連江縣': 'F-D0047-081',
};

const COUNTIES = Object.keys(COUNTY_DATASET);

// 各縣市中心座標，供 Open-Meteo 查詢
const COUNTY_COORDS = {
  '基隆市': [25.13, 121.74], '臺北市': [25.05, 121.55], '新北市': [25.01, 121.46],
  '桃園市': [24.99, 121.30], '新竹市': [24.80, 120.97], '新竹縣': [24.84, 121.02],
  '苗栗縣': [24.56, 120.82], '臺中市': [24.15, 120.68], '彰化縣': [24.07, 120.54],
  '南投縣': [23.96, 120.97], '雲林縣': [23.71, 120.43], '嘉義縣': [23.46, 120.57],
  '嘉義市': [23.48, 120.45], '臺南市': [23.00, 120.21], '高雄市': [22.63, 120.31],
  '屏東縣': [22.55, 120.55], '宜蘭縣': [24.70, 121.74], '花蓮縣': [23.99, 121.60],
  '臺東縣': [22.80, 121.15], '澎湖縣': [23.57, 119.58], '金門縣': [24.43, 118.32],
  '連江縣': [26.16, 119.96],
};

// WMO 天氣代碼 → 中文描述（對應 wi() 圖示判斷）
const WMO_DESC = {
  0:'晴天', 1:'晴時多雲', 2:'多雲', 3:'陰天',
  45:'多雲', 48:'多雲',
  51:'小雨', 53:'小雨', 55:'小雨', 56:'小雨', 57:'小雨',
  61:'小雨', 63:'陣雨', 65:'大雨', 66:'小雨', 67:'大雨',
  71:'雪', 73:'雪', 75:'雪', 77:'陰天',
  80:'陣雨', 81:'陣雨', 82:'大雨',
  85:'雪', 86:'雪',
  95:'雷陣雨', 96:'雷陣雨', 99:'雷陣雨',
};

const DOW = ['日','一','二','三','四','五','六'];

// 國家代碼 → 中文名稱（Open-Meteo country_code）
const COUNTRY_ZH = {
  JP:'日本', CN:'中國', KR:'韓國', US:'美國', GB:'英國', FR:'法國',
  DE:'德國', IT:'義大利', ES:'西班牙', NL:'荷蘭', BE:'比利時', CH:'瑞士',
  AT:'奧地利', CZ:'捷克', PL:'波蘭', HU:'匈牙利', SK:'斯洛伐克', RO:'羅馬尼亞',
  GR:'希臘', PT:'葡萄牙', SE:'瑞典', NO:'挪威', DK:'丹麥', FI:'芬蘭',
  HR:'克羅埃西亞', SI:'斯洛維尼亞', RS:'塞爾維亞', BG:'保加利亞', UA:'烏克蘭',
  TR:'土耳其', RU:'俄羅斯', AU:'澳洲', NZ:'紐西蘭', CA:'加拿大', MX:'墨西哥',
  BR:'巴西', AR:'阿根廷', ZA:'南非', IN:'印度', TH:'泰國', VN:'越南',
  SG:'新加坡', MY:'馬來西亞', ID:'印尼', PH:'菲律賓', HK:'香港', MO:'澳門',
};

// ── Badge 選取 & 格式狀態 ─────────────────────────────────────────────
let selectedBadge = null;

function selectBadge(el) {
  if (selectedBadge && selectedBadge !== el) selectedBadge.classList.remove('selected');
  selectedBadge = el;
  el.classList.add('selected');
  syncToolbar(el);
  $('badgeToolbar').classList.remove('hidden');
}

function deselectAll() {
  if (selectedBadge) selectedBadge.classList.remove('selected');
  selectedBadge = null;
  $('badgeToolbar').classList.add('hidden');
  $('badgeEditRow').classList.add('hidden');
}

function syncToolbar(el) {
  const color = el.dataset.color || '#ffffff';
  $('badgeToolbar').querySelectorAll('.badge-color-btn').forEach(btn =>
    btn.classList.toggle('active', btn.dataset.color === color)
  );
  $('badgeColorPicker').value = color;
  const bg = el.dataset.bg || 'none';
  $('badgeToolbar').querySelectorAll('.badge-bg-btn').forEach(btn =>
    btn.classList.toggle('active', btn.dataset.bg === bg)
  );
  $('boldBtn').classList.toggle('active',   el.dataset.bold   === '1');
  $('italicBtn').classList.toggle('active', el.dataset.italic === '1');
  $('shadowBtn').classList.toggle('active', el.dataset.shadow === '1');
  $('editTextBtn').style.display = el.id === 'badgeIcon' ? 'none' : '';
  if (el.id === 'badgeIcon') $('badgeEditRow').classList.add('hidden');
}

const TEAL = '#5BC8DC'; // 天青色描邊
function applyOutlineStyle(el) {
  if (el.dataset.shadow !== '1') { el.style.textShadow = ''; return; }
  const isDarkText = (el.dataset.color || '#000000') === '#000000';
  const inner = isDarkText ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.85)';
  const outer = isDarkText ? TEAL : '#000';
  el.style.textShadow = [
    `-1px -1px 0 ${inner}`, `1px -1px 0 ${inner}`,
    `-1px  1px 0 ${inner}`, `1px  1px 0 ${inner}`,
    `-3px -3px 0 ${outer}`, `3px -3px 0 ${outer}`,
    `-3px  3px 0 ${outer}`, `3px  3px 0 ${outer}`,
    `0 -3px 0 ${outer}`,    `0  3px 0 ${outer}`,
    `-3px 0 0 ${outer}`,    `3px  0 0 ${outer}`,
  ].join(', ');
}

function applyBadgeColor(el, color) {
  el.dataset.color = color;
  el.style.color   = color;
  applyOutlineStyle(el);
  syncToolbar(el);
}

function applyBadgeBg(el, bg) {
  el.dataset.bg      = bg;
  el.style.background = bg === 'none' ? 'transparent' : bg;
  syncToolbar(el);
}

function applyBadgeFmt(el, fmt) {
  const toggle = key => { el.dataset[key] = el.dataset[key] === '1' ? '0' : '1'; };
  if (fmt === 'bold') {
    toggle('bold');
    el.style.fontWeight = el.dataset.bold === '1' ? 'bold' : '';
  } else if (fmt === 'italic') {
    toggle('italic');
    el.style.fontStyle = el.dataset.italic === '1' ? 'italic' : '';
  } else if (fmt === 'shadow') {
    toggle('shadow');
    applyOutlineStyle(el);
  }
  syncToolbar(el);
}

function resetBadgeStyle(el) {
  el.dataset.color = '#000000'; el.dataset.bold = '0';
  el.dataset.italic = '0';      el.dataset.shadow = '1'; el.dataset.bg = 'none';
  el.style.cssText = el.style.cssText; // keep position; reset only format below
  el.style.color = '#000000'; el.style.fontWeight = ''; el.style.fontStyle = '';
  el.style.background = 'transparent'; el.style.fontSize = '';
  el.style.visibility = '';  // 還原被刪除的 badge
  applyOutlineStyle(el);
}

// ── State ────────────────────────────────────────────────────────────
let allHourly = [];
let allDaily  = [];
let selectedDayIndex = 0;
let cachedCountyLocations = null;
let cachedOpenMeteoDaily  = null;  // Open-Meteo 10天日預報
let isOfflineMode = false;
let savedLocations  = JSON.parse(localStorage.getItem('tw-weather-saved') || '[]');
let lastLocation    = JSON.parse(localStorage.getItem('tw-weather-last')  || 'null');
let lastIntlLocation = null;  // { name, country, lat, lon }
let lastGpsText      = null;  // 最後一次 GPS 解析出的地點文字（拍照用）
let intlSearchTimer  = null;

// ── localStorage 快取輔助 ────────────────────────────────────────────
function saveDistrictList(countyName, names) {
  try { localStorage.setItem(`tw-districts-${countyName}`, JSON.stringify(names)); } catch {}
}

function getDistrictList(countyName) {
  try {
    const raw = localStorage.getItem(`tw-districts-${countyName}`);
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function saveWeatherCache(countyName, districtName, hourlyList, dailyList) {
  try {
    localStorage.setItem(
      `tw-data-${countyName}-${districtName}`,
      JSON.stringify({ hourlyList, dailyList, cachedAt: new Date().toISOString() })
    );
  } catch {}
}

function getWeatherCache(countyName, districtName) {
  try {
    const raw = localStorage.getItem(`tw-data-${countyName}-${districtName}`);
    if (!raw) return null;
    const data = JSON.parse(raw);
    if (!data?.hourlyList?.length) return null;
    // 快取的最新 slot 必須在 24 小時以內，否則視為過期
    const currSlot = findCurrentSlot(data.hourlyList);
    if (!currSlot) return null;
    const slotTime = new Date(currSlot.startTime.replace(' ', 'T'));
    if (Date.now() - slotTime > 24 * 60 * 60 * 1000) return null;
    return data;
  } catch { return null; }
}

// ── Open-Meteo 日預報解析 ─────────────────────────────────────────────
function parseOpenMeteoDaily(json) {
  try {
    const d = json?.daily;
    if (!d?.time?.length) return null;
    return d.time.map((date, i) => ({
      date,
      high: d.temperature_2m_max[i]            != null ? Math.round(d.temperature_2m_max[i])            : '—',
      low:  d.temperature_2m_min[i]            != null ? Math.round(d.temperature_2m_min[i])            : '—',
      pop:  d.precipitation_probability_max[i] != null ? d.precipitation_probability_max[i]             : '—',
      wind: d.wind_speed_10m_max[i]            != null ? Math.round(d.wind_speed_10m_max[i])            : '—',
      wx:   WMO_DESC[d.weather_code[i]] ?? '多雲',
    }));
  } catch { return null; }
}

// ── DOM refs ─────────────────────────────────────────────────────────
const $ = id => document.getElementById(id);
const countySelect   = $('countySelect');
const districtSelect = $('districtSelect');
const savedSelect    = $('savedSelect');
const geoBtn         = $('geoBtn');
const saveBtn        = $('saveBtn');
const apiKeyNotice   = $('apiKeyNotice');
const loadingEl      = $('loading');
const errorEl        = $('errorMsg');
const currentSection = $('currentWeather');
const hourlySection  = $('hourlySection');
const dailySection   = $('dailySection');
const hourlyTitle    = $('hourlyTitle');

// ── Init ─────────────────────────────────────────────────────────────
function init() {
  $('appVer').textContent = ' ' + APP_VER;
  COUNTIES.forEach(name => {
    const opt = document.createElement('option');
    opt.value = name;
    opt.textContent = name;
    countySelect.appendChild(opt);
  });

  countySelect.addEventListener('change', () => loadCounty(countySelect.value));
  districtSelect.addEventListener('change', () => {
    if (isOfflineMode) {
      renderDistrictFromCache(districtSelect.value, countySelect.value);
    } else {
      renderDistrict(districtSelect.value);
    }
  });

  // 定位按鈕（手動觸發，失敗時顯示錯誤）
  geoBtn.addEventListener('click', () => geoLocate({ silent: false, highAccuracy: true }));

  // 儲存按鈕
  saveBtn.addEventListener('click', () => {
    const county   = countySelect.value;
    const district = districtSelect.value;
    if (!district) return;

    if (isSaved(county, district)) {
      savedLocations = savedLocations.filter(
        l => !(l.county === county && l.district === district)
      );
    } else {
      savedLocations.push({ county, district });
    }
    localStorage.setItem('tw-weather-saved', JSON.stringify(savedLocations));
    updateSaveBtn();
    renderSavedSelect();
  });

  // 記憶位置下拉
  savedSelect.addEventListener('change', () => {
    const val = savedSelect.value;
    if (!val) return;
    const { county, district } = JSON.parse(val);
    savedSelect.value = '';           // 重置回 placeholder
    countySelect.value = county;
    loadCounty(county, district);     // 載入縣市並跳到指定行政區
  });

  renderSavedSelect();

  // 國際城市搜尋
  const intlSearchEl = $('intlSearch');
  intlSearchEl.addEventListener('input', () => {
    clearTimeout(intlSearchTimer);
    const q = intlSearchEl.value.trim();
    $('intlClear').classList.toggle('hidden', q.length === 0);
    if (q.length < 2) { $('intlSuggestions').classList.add('hidden'); return; }
    intlSearchTimer = setTimeout(async () => {
      const results = await searchCity(q);
      renderIntlSuggestions(results);
    }, 400);
  });
  intlSearchEl.addEventListener('blur', () => {
    setTimeout(() => $('intlSuggestions').classList.add('hidden'), 200);
  });
  $('intlClear').addEventListener('click', () => {
    intlSearchEl.value = '';
    $('intlClear').classList.add('hidden');
    $('intlSuggestions').classList.add('hidden');
    intlSearchEl.focus();
  });

  // 相機按鈕
  $('cameraBtn').addEventListener('click', openCamera);
  $('closeCameraBtn').addEventListener('click', closeCamera);
  $('captureBtn').addEventListener('click', capturePhoto);
  $('albumInput').addEventListener('change', loadAlbumPhoto);
  $('retakeBtn').addEventListener('click', () => {
    $('photoEditorModal').classList.add('hidden');
    openCamera();
  });
  $('exportBtn').addEventListener('click', exportPhoto);
  ['badgeLocation', 'badgeIcon', 'badgeTemp', 'badgeDesc', 'badgeDate', 'badgeTime'].forEach(id => {
    makeDraggable($(id));
    makeResizable($(id));
  });

  // 點底圖空白處取消選取
  $('canvasWrap').addEventListener('pointerdown', e => {
    if (!e.target.closest('.badge')) deselectAll();
  });

  // Badge 格式工具列
  $('badgeToolbar').querySelectorAll('.badge-color-btn').forEach(btn => {
    btn.addEventListener('click', () => { if (selectedBadge) applyBadgeColor(selectedBadge, btn.dataset.color); });
  });
  $('badgeColorPicker').addEventListener('input', () => {
    if (selectedBadge) applyBadgeColor(selectedBadge, $('badgeColorPicker').value);
  });
  $('badgeColorPicker').parentElement.addEventListener('click', () => $('badgeColorPicker').click());
  $('badgeToolbar').querySelectorAll('.badge-bg-btn').forEach(btn => {
    btn.addEventListener('click', () => { if (selectedBadge) applyBadgeBg(selectedBadge, btn.dataset.bg); });
  });
  $('badgeBgPicker').addEventListener('input', () => {
    if (selectedBadge) applyBadgeBg(selectedBadge, $('badgeBgPicker').value);
  });
  $('badgeBgPicker').parentElement.addEventListener('click', () => $('badgeBgPicker').click());
  $('boldBtn').addEventListener('click',   () => { if (selectedBadge) applyBadgeFmt(selectedBadge, 'bold'); });
  $('italicBtn').addEventListener('click', () => { if (selectedBadge) applyBadgeFmt(selectedBadge, 'italic'); });
  $('shadowBtn').addEventListener('click', () => { if (selectedBadge) applyBadgeFmt(selectedBadge, 'shadow'); });
  $('editTextBtn').addEventListener('click', () => { if (selectedBadge) openBadgeEdit(selectedBadge); });
  $('badgeEditConfirm').addEventListener('click', commitBadgeEdit);
  $('badgeEditInput').addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); commitBadgeEdit(); } });
  ['badgeLocation', 'badgeIcon', 'badgeTemp', 'badgeDesc', 'badgeDate', 'badgeTime'].forEach(id => {
    $(id).addEventListener('dblclick', e => {
      e.stopPropagation();
      if (id === 'badgeIcon') { showIconPicker(); return; }
      selectBadge($(id));
      openBadgeEdit($(id));
    });
  });

  if (API_KEY === 'YOUR_API_KEY') {
    apiKeyNotice.classList.remove('hidden');
    return;
  }

  // 還原上次瀏覽地點；初次使用才自動定位
  if (lastLocation) {
    countySelect.value = lastLocation.county;
    loadCounty(lastLocation.county, lastLocation.district);
  } else {
    geoLocate({ silent: true });
  }
}

// ── Fetch county → populate district dropdown ────────────────────────
async function loadCounty(countyName, targetDistrict) {
  // 切回台灣模式，清除國際狀態
  lastIntlLocation = null;
  $('intlSearch').value = '';
  $('intlSuggestions').classList.add('hidden');
  $('appTitle').textContent = '🌤 台灣天氣';

  showLoading(true);
  hideError();
  hideSections();
  districtSelect.classList.add('hidden');
  saveBtn.classList.add('hidden');

  try {
    const datasetId = COUNTY_DATASET[countyName];
    const coords    = COUNTY_COORDS[countyName];
    const omUrl = coords
      ? `https://api.open-meteo.com/v1/forecast?latitude=${coords[0]}&longitude=${coords[1]}` +
        `&daily=weather_code,temperature_2m_max,temperature_2m_min,` +
        `precipitation_probability_max,wind_speed_10m_max` +
        `&timezone=Asia%2FTaipei&forecast_days=10`
      : null;

    const [res, resOM] = await Promise.all([
      fetch(`${API_BASE}/${datasetId}?Authorization=${API_KEY}&format=JSON`),
      omUrl ? fetch(omUrl) : Promise.resolve(null),
    ]);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const json   = await res.json();
    const jsonOM = (resOM?.ok) ? await resOM.json() : null;

    const locations = json?.records?.Locations?.[0]?.Location;
    if (!locations?.length) throw new Error('找不到行政區資料');

    cachedCountyLocations = locations;
    cachedOpenMeteoDaily  = parseOpenMeteoDaily(jsonOM);
    isOfflineMode = false;

    // 將行政區名稱列表存入快取，供離線時還原下拉選單
    saveDistrictList(countyName, locations.map(l => l.LocationName));

    districtSelect.innerHTML = '';
    locations.forEach(loc => {
      const opt = document.createElement('option');
      opt.value = loc.LocationName;
      opt.textContent = loc.LocationName;
      districtSelect.appendChild(opt);
    });
    districtSelect.classList.remove('hidden');

    // 若有指定行政區（來自記憶位置或定位），切換過去（支援模糊匹配）
    if (targetDistrict) {
      const exact = locations.find(l => l.LocationName === targetDistrict);
      if (exact) {
        districtSelect.value = exact.LocationName;
      } else {
        const fuzzy = locations.find(l =>
          l.LocationName.includes(targetDistrict) || targetDistrict.includes(l.LocationName)
        );
        if (fuzzy) districtSelect.value = fuzzy.LocationName;
      }
    }

    renderDistrict(districtSelect.value);
  } catch (err) {
    // CWA API 失敗 → 嘗試 localStorage 快取
    const cachedNames = getDistrictList(countyName);
    const fallbackDistrict =
      targetDistrict ||
      (lastLocation?.county === countyName ? lastLocation.district : null);

    if (cachedNames) {
      isOfflineMode = true;
      cachedCountyLocations = null;
      cachedOpenMeteoDaily  = null;
      districtSelect.innerHTML = '';
      cachedNames.forEach(name => {
        const opt = document.createElement('option');
        opt.value = name;
        opt.textContent = name;
        districtSelect.appendChild(opt);
      });
      districtSelect.classList.remove('hidden');

      if (fallbackDistrict) {
        const match = cachedNames.find(n => n === fallbackDistrict) ||
                      cachedNames.find(n => n.includes(fallbackDistrict) || fallbackDistrict.includes(n));
        if (match) districtSelect.value = match;
      }

      renderDistrictFromCache(districtSelect.value, countyName);
    } else {
      showError('CWA API 伺服器目前無法連線，且無可用的快取資料');
      showLoading(false);
    }
  }
}

// ── Render weather for selected district ────────────────────────────
function renderDistrict(districtName) {
  if (!cachedCountyLocations) return;
  const location = cachedCountyLocations.find(l => l.LocationName === districtName);
  if (!location) return;

  const parsed = parseLocation(location);
  if (!parsed) { showError('資料解析失敗'); return; }

  allHourly = parsed.hourlyList;
  // CWA 前 3 天與當前天氣同源 → 優先採用，Open-Meteo 補第 4 天後（含風速）
  // 過濾掉今天以前的日期（cache 跨日後不顯示舊資料）
  allDaily  = mergeDailyForecasts(parsed.dailyList, cachedOpenMeteoDaily).filter(d => d.date >= localToday());
  selectedDayIndex = 0;

  // 存入快取供下次 API 失敗時備用
  saveWeatherCache(countySelect.value, districtName, allHourly, allDaily);

  renderCurrentWeather(findCurrentSlot(allHourly));
  renderHourlyForecast(getNext24Hours(), '未來 24 小時預報');
  renderDailyForecast(allDaily);

  $('updateTime').textContent = '更新：' + new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' });
  showSections();
  showLoading(false);
  saveBtn.classList.remove('hidden');
  updateSaveBtn();
  // 記憶最後瀏覽的地點
  lastLocation = { county: countySelect.value, district: districtName };
  localStorage.setItem('tw-weather-last', JSON.stringify(lastLocation));
}

// ── 從 localStorage 快取渲染行政區天氣（API 不可用時） ───────────────
function renderDistrictFromCache(districtName, countyName, cachedData) {
  const data = cachedData ?? getWeatherCache(countyName, districtName);
  if (!data) {
    showError('CWA API 伺服器目前無法連線，且此行政區無可用的快取資料');
    showLoading(false);
    return;
  }

  allHourly = data.hourlyList;
  // 同樣過濾掉今天以前的日期
  allDaily  = data.dailyList.filter(d => d.date >= localToday());
  selectedDayIndex = 0;

  renderCurrentWeather(findCurrentSlot(allHourly));
  renderHourlyForecast(getNext24Hours(), '未來 24 小時預報');
  renderDailyForecast(allDaily);

  const t = new Date(data.cachedAt);
  const hhmm = `${String(t.getHours()).padStart(2,'0')}:${String(t.getMinutes()).padStart(2,'0')}`;
  $('updateTime').textContent = `快取：${hhmm}`;
  showSections();
  showLoading(false);
  saveBtn.classList.remove('hidden');
  updateSaveBtn();

  lastLocation = { county: countyName, district: districtName };
  localStorage.setItem('tw-weather-last', JSON.stringify(lastLocation));
}

function parseLocation(location) {
  if (!location) return null;
  const elements = location.WeatherElement || [];
  const byName = {};
  elements.forEach(el => { byName[el.ElementName] = el.Time; });

  // 溫度的 DataTime 作為基準時間軸（每 3 小時一筆）
  const tempTimes = byName['溫度'] || [];
  if (!tempTimes.length) return null;

  const hourlyList = tempTimes.map(slot => {
    const dt = slot.DataTime; // "2026-05-06 15:00:00"

    // DataTime-based 元素：完全匹配
    const getPoint = (elemName, fieldName) => {
      const found = (byName[elemName] || []).find(t => t.DataTime === dt);
      return found?.ElementValue?.[0]?.[fieldName] ?? '—';
    };

    // StartTime/EndTime-based 元素：找包含此時間點的區間
    const getInterval = (elemName, fieldName) => {
      const found = (byName[elemName] || []).find(t => t.StartTime <= dt && dt < t.EndTime);
      return found?.ElementValue?.[0]?.[fieldName] ?? '—';
    };

    return {
      startTime: dt,
      wx:  getInterval('天氣現象', 'Weather'),
      t:   getPoint('溫度', 'Temperature'),
      at:  getPoint('體感溫度', 'ApparentTemperature'),
      pop: getInterval('3小時降雨機率', 'ProbabilityOfPrecipitation'),
      rh:  getPoint('相對濕度', 'RelativeHumidity'),
      ws:  getPoint('風速', 'WindSpeed'),
      wd:  getPoint('風向', 'WindDirection'),
    };
  });

  // ── 日預報：依日期分組（與逐時資料同範圍，所有天皆有完整溫度與降雨機率）──
  // 從 Date 物件取本地 YYYY-MM-DD，避免 ISO offset 干擾 slice(0,10)
  const isoDate = d => {
    const p = n => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${p(d.getMonth()+1)}-${p(d.getDate())}`;
  };

  // 依日期分組 → dailyList
  const dayMap = new Map();
  hourlyList.forEach(h => {
    const dateKey = isoDate(new Date(h.startTime));
    if (!dayMap.has(dateKey)) dayMap.set(dateKey, []);
    dayMap.get(dateKey).push(h);
  });
  const dailyList = Array.from(dayMap.entries()).map(([date, hours]) => {
    const temps  = hours.map(h => Number(h.t)).filter(v => !isNaN(v));
    const pops   = hours.map(h => Number(h.pop)).filter(v => !isNaN(v));
    // 取白天（09:00~18:00）最惡劣天氣現象，退回全天中間點
    const daytime = hours.filter(h => { const hr = new Date(h.startTime).getHours(); return hr >= 9 && hr <= 18; });
    const wxSource = daytime.length ? daytime : hours;
    const wxPriority = ['雷陣雨', '大雨', '豪雨', '陣雨', '雨', '多雲時陰', '陰', '多雲', '晴時多雲', '晴'];
    const wxValues = wxSource.map(h => h.wx).filter(Boolean);
    const mainWx = wxValues.sort((a, b) => {
      const ai = wxPriority.findIndex(p => a.includes(p));
      const bi = wxPriority.findIndex(p => b.includes(p));
      return (ai === -1 ? 99 : ai) - (bi === -1 ? 99 : bi);
    })[0] || wxSource[0]?.wx || hours[0]?.wx || '';
    return {
      date,
      high: temps.length ? Math.max(...temps) : '—',
      low:  temps.length ? Math.min(...temps) : '—',
      pop:  pops.length  ? Math.max(...pops)  : '—',
      wx:   mainWx,
    };
  });

  return { hourlyList, dailyList };
}

// ── 合併 CWA（前 3 天）與 Open-Meteo（第 4 天以後）日預報 ────────────
// CWA 資料與當前天氣同源，前幾天用它避免「現在晴/今天雷陣雨」矛盾
function mergeDailyForecasts(cwaDays, omDays) {
  if (!omDays?.length) return cwaDays ?? [];
  if (!cwaDays?.length) return omDays;
  const cwaDateSet = new Set(cwaDays.map(d => d.date));
  const omExtra = omDays.filter(d => !cwaDateSet.has(d.date));
  return [...cwaDays, ...omExtra];
}

// ── 台灣邊界判斷 ─────────────────────────────────────────────────────
function isTaiwan(lat, lon) {
  return lat >= 21.9 && lat <= 25.3 && lon >= 119.9 && lon <= 122.1;
}

// ── 繁體中文城市名對照表（中文→英文，供 Open-Meteo 查詢）────────────
const ZH_CITY_MAP = {
  // 日本
  '東京':'Tokyo','大阪':'Osaka','京都':'Kyoto','名古屋':'Nagoya',
  '橫濱':'Yokohama','神戶':'Kobe','福岡':'Fukuoka','札幌':'Sapporo',
  '仙台':'Sendai','廣島':'Hiroshima','金澤':'Kanazawa','奈良':'Nara',
  '長崎':'Nagasaki','熊本':'Kumamoto','那霸':'Naha','沖繩':'Naha',
  '鹿兒島':'Kagoshima','宮崎':'Miyazaki','高松':'Takamatsu',
  '松山':'Matsuyama','高知':'Kochi','德島':'Tokushima','佐賀':'Saga',
  '大分':'Oita','山口':'Yamaguchi','岡山':'Okayama','富山':'Toyama',
  '福井':'Fukui','靜岡':'Shizuoka','岐阜':'Gifu','和歌山':'Wakayama',
  '旭川':'Asahikawa','函館':'Hakodate','小樽':'Otaru','釧路':'Kushiro',
  '日光':'Nikko','箱根':'Hakone','鐮倉':'Kamakura','輕井澤':'Karuizawa',
  '九州':'Fukuoka','北海道':'Sapporo','四國':'Matsuyama',
  // 韓國
  '首爾':'Seoul','釜山':'Busan','仁川':'Incheon','光州':'Gwangju',
  '大邱':'Daegu','大田':'Daejeon','濟州':'Jeju','水原':'Suwon',
  '全州':'Jeonju','慶州':'Gyeongju',
  // 中國（Nominatim 有時不準的城市）
  '上海':'Shanghai','北京':'Beijing','廣州':'Guangzhou','深圳':'Shenzhen',
  '成都':'Chengdu','杭州':'Hangzhou','南京':'Nanjing','武漢':'Wuhan',
  '西安':'Xian','重慶':'Chongqing','天津':'Tianjin','青島':'Qingdao',
  '廈門':'Xiamen','珠海':'Zhuhai','蘇州':'Suzhou','昆明':'Kunming',
};

// ── 國際城市搜尋（Open-Meteo + Nominatim，支援中文對照）────────────
async function searchCity(query) {
  if (query.length < 2) return [];
  const q = query.trim();
  const enAlias = ZH_CITY_MAP[q] ?? null;

  // Open-Meteo：有別名就用英文查，結果更精準
  const omFetch = fetch(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(enAlias ?? q)}&count=6&language=en`
  ).then(r => r.ok ? r.json() : null).catch(() => null);

  // Nominatim：僅在沒有別名時使用（有別名時中文查詢會帶出無關地名）
  const nmFetch = enAlias ? Promise.resolve(null) : fetch(
    `https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(q)}&format=json&limit=8&accept-language=zh-TW,zh,en&namedetails=1`,
    { headers: { 'User-Agent': 'TaiwanWeatherApp/1.0' } }
  ).then(r => r.ok ? r.json() : null).catch(() => null);

  const [omJson, nmJson] = await Promise.all([omFetch, nmFetch]);

  // Open-Meteo 結果：有中文別名時，把名稱換回使用者輸入的中文
  const omResults = (omJson?.results ?? []).map(r => ({
    name: enAlias ? q : r.name,
    country: r.country, country_code: r.country_code,
    admin1: r.admin1 ?? '', latitude: r.latitude, longitude: r.longitude,
    _src: 'om',
  }));

  // Nominatim 結果（僅無別名時才有）
  const nmResults = (nmJson ?? [])
    .filter(r => ['city','town','village','administrative','suburb','county','state','municipality'].includes(r.type))
    .map(r => {
      const nd = r.namedetails ?? {};
      const zhName = nd['name:zh-TW'] ?? nd['name:zh-Hant'] ?? nd['name:zh'] ?? null;
      return {
        name: zhName || r.name || r.display_name.split(',')[0].trim(),
        country: r.address?.country ?? r.display_name.split(',').at(-1)?.trim() ?? '',
        country_code: (r.address?.country_code ?? '').toUpperCase(),
        admin1: r.address?.state ?? r.address?.region ?? '',
        latitude: parseFloat(r.lat),
        longitude: parseFloat(r.lon),
        _src: 'nm',
      };
    });

  // 合併：OM 優先，Nominatim 補充（座標差 0.3° 去重）
  const merged = [...omResults];
  for (const nm of nmResults) {
    const dup = merged.some(
      m => Math.abs(m.latitude - nm.latitude) < 0.3 && Math.abs(m.longitude - nm.longitude) < 0.3
    );
    if (!dup) merged.push(nm);
  }
  return merged.slice(0, 6);
}

function renderIntlSuggestions(results) {
  const el = $('intlSuggestions');
  if (!results.length) { el.classList.add('hidden'); return; }
  el.innerHTML = results.map((r, i) =>
    `<div class="intl-suggestion" data-idx="${i}">
      <span class="intl-city">${r.name}</span>
      <span class="intl-meta">${[r.admin1, r.country].filter(Boolean).join(', ')}</span>
    </div>`
  ).join('');
  el._results = results;
  el.querySelectorAll('.intl-suggestion').forEach(item => {
    item.addEventListener('mousedown', e => {
      e.preventDefault();
      selectIntlCity(el._results[Number(item.dataset.idx)]);
    });
  });
  el.classList.remove('hidden');
}

function selectIntlCity(city) {
  lastIntlLocation = { name: city.name, country: city.country ?? '', lat: city.latitude, lon: city.longitude };
  $('intlSearch').value = [city.name, city.admin1, city.country].filter(Boolean).join(', ');
  $('intlSuggestions').classList.add('hidden');
  const countryZh = COUNTRY_ZH[city.country_code] ?? city.country ?? '';
  $('appTitle').textContent = `🌤 ${countryZh}${city.name}天氣`;
  fetchIntlWeather(city.latitude, city.longitude);
}

// ── 詳細地址反解（Nominatim zoom=18，取路名；Google Maps 備用）───────
async function reverseGeocodeDetailed(lat, lon) {
  // 優先用 Nominatim（免費，支援中文）
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&zoom=18&accept-language=zh-TW`,
      { headers: { 'User-Agent': 'TaiwanWeatherApp/1.0' } }
    );
    if (res.ok) {
      const json = await res.json();
      const addr = json.address ?? {};
      const city     = addr.city || addr.county || '';
      const district = addr.city_district || addr.suburb || addr.town || '';
      const road     = addr.road || addr.pedestrian || addr.path || '';
      const result   = [city, district, road].filter(Boolean).join('');
      console.log('[NominatimDetailed]', result, addr);
      if (result) return result;
    }
  } catch { /* fall through */ }

  // 備用：Google Maps（需 GMAPS_KEY）
  if (!GMAPS_KEY) return null;
  try {
    const res = await fetch(
      `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lon}&key=${GMAPS_KEY}&language=zh-TW`
    );
    if (!res.ok) return null;
    const json = await res.json();
    if (json.status !== 'OK' || !json.results?.length) {
      console.warn('[GMaps]', json.status, json.error_message);
      return null;
    }
    const allComps = json.results.flatMap(r => r.address_components ?? []);
    const get = (...types) => allComps.find(c => types.some(t => c.types.includes(t)))?.long_name ?? '';
    const city     = get('administrative_area_level_1', 'locality');
    const district = get('sublocality_level_1', 'sublocality', 'administrative_area_level_2');
    const road     = get('route');
    const country  = get('country');
    const isTw = allComps.some(c => c.types.includes('country') && c.short_name === 'TW');
    return isTw
      ? ([city, district, road].filter(Boolean).join('') || null)
      : ([city || district, country].filter(Boolean).join(', ') || null);
  } catch { return null; }
}

// ── 國際 GPS 反解（Nominatim）────────────────────────────────────────
async function reverseGeocodeIntl(lat, lon) {
  const res  = await fetch(
    `https://nominatim.openstreetmap.org/reverse?lat=${lat}&lon=${lon}&format=json&accept-language=en`,
    { headers: { 'User-Agent': 'TaiwanWeatherApp/1.0' } }
  );
  if (!res.ok) throw new Error('Nominatim error');
  const json = await res.json();
  const addr = json.address ?? {};
  const name = addr.city || addr.town || addr.village || addr.county || json.display_name?.split(',')[0] || 'Unknown';
  return { name, country: addr.country ?? '', lat, lon };
}

// ── 國際天氣資料（Open-Meteo 全球）──────────────────────────────────
async function fetchIntlWeather(lat, lon) {
  showLoading(true);
  hideError();
  hideSections();

  const url = `https://api.open-meteo.com/v1/forecast` +
    `?latitude=${lat}&longitude=${lon}` +
    `&hourly=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,precipitation_probability,weather_code` +
    `&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max` +
    `&wind_speed_unit=ms&timezone=auto&forecast_days=7`;

  try {
    const res  = await fetch(url);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const json = await res.json();

    allHourly = parseIntlHourly(json);
    allDaily  = parseIntlDaily(json).filter(d => d.date >= localToday());
    selectedDayIndex = 0;

    renderCurrentWeather(findCurrentSlot(allHourly));
    renderHourlyForecast(getNext24Hours(), '未來 24 小時預報');
    renderDailyForecast(allDaily);
    $('updateTime').textContent = '更新：' + new Date().toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' });
    showSections();
    saveBtn.classList.add('hidden');
  } catch {
    showError('無法取得天氣資料，請稍後再試');
  } finally {
    showLoading(false);
  }
}

function parseIntlHourly(json) {
  const h = json?.hourly;
  if (!h?.time?.length) return [];
  return h.time.map((t, i) => {
    const code = h.weather_code?.[i];
    return {
      startTime: t.replace('T', ' ') + ':00',
      wx:  WMO_DESC[code] ?? '多雲',
      t:   h.temperature_2m?.[i]            != null ? Math.round(h.temperature_2m[i])         : '—',
      at:  h.apparent_temperature?.[i]      != null ? Math.round(h.apparent_temperature[i])   : '—',
      pop: h.precipitation_probability?.[i] != null ? h.precipitation_probability[i]          : '—',
      rh:  h.relative_humidity_2m?.[i]      != null ? h.relative_humidity_2m[i]               : '—',
      ws:  h.wind_speed_10m?.[i]            != null ? Math.round(h.wind_speed_10m[i])         : '—',
    };
  });
}

function parseIntlDaily(json) {
  const d = json?.daily;
  if (!d?.time?.length) return [];
  return d.time.map((date, i) => ({
    date,
    high: d.temperature_2m_max?.[i]            != null ? Math.round(d.temperature_2m_max[i])           : '—',
    low:  d.temperature_2m_min?.[i]            != null ? Math.round(d.temperature_2m_min[i])           : '—',
    pop:  d.precipitation_probability_max?.[i] != null ? d.precipitation_probability_max[i]            : '—',
    wind: d.wind_speed_10m_max?.[i]            != null ? Math.round(d.wind_speed_10m_max[i])           : '—',
    wx:   WMO_DESC[d.weather_code?.[i]] ?? '多雲',
  }));
}

// ── 找出最接近當前時間的逐時 slot ────────────────────────────────────
function findCurrentSlot(hourlyList) {
  const now = new Date();
  let best = hourlyList[0];
  for (const h of hourlyList) {
    if (new Date(h.startTime) <= now) best = h;
    else break;
  }
  return best;
}

// ── GPS 定位 ─────────────────────────────────────────────────────────
// silent: 失敗時不顯示錯誤（啟動自動定位用）
// highAccuracy: 啟用高精度 GPS（手動按鈕用）

// 定位失敗時 fallback：有記憶地點就還原，否則載入預設縣市
function _fallbackLoad() {
  if (lastLocation) {
    countySelect.value = lastLocation.county;
    loadCounty(lastLocation.county, lastLocation.district);
  } else {
    loadCounty(COUNTIES[0]);
  }
}

function geoLocate({ silent = false, highAccuracy = false } = {}) {
  if (!navigator.geolocation) {
    if (!silent) showError('您的瀏覽器不支援定位功能，請手動選擇縣市');
    else _fallbackLoad();
    return;
  }

  geoBtn.textContent = '⏳';
  geoBtn.disabled = true;

  const restore = () => {
    geoBtn.textContent = '📍 定位';
    geoBtn.disabled = false;
  };

  navigator.geolocation.getCurrentPosition(
    async pos => {
      try {
        const { latitude: lat, longitude: lon } = pos.coords;

        if (!isTaiwan(lat, lon)) {
          // 台灣以外 → 國際定位
          const [loc, gmapsText] = await Promise.all([
            reverseGeocodeIntl(lat, lon),
            reverseGeocodeDetailed(lat, lon),
          ]);
          lastIntlLocation = loc;
          lastGpsText = gmapsText || [loc.name, loc.country].filter(Boolean).join(', ');
          $('intlSearch').value = [loc.name, loc.country].filter(Boolean).join(', ');
          $('appTitle').textContent = `🌤 ${loc.name}天氣`;
          await fetchIntlWeather(lat, lon);
          return;
        }

        // 台灣 → 使用內政部國土測繪中心官方 API（天氣路由）
        // 同步用 Google Maps 取得詳細地址（拍照標籤用）
        const nlscUrl = `https://api.nlsc.gov.tw/other/TownVillagePointQuery/${lon}/${lat}/4326`;
        const [nlscRes, gmapsText] = await Promise.all([
          fetch(nlscUrl),
          reverseGeocodeDetailed(lat, lon),
        ]);
        const text = await nlscRes.text();
        const xml  = new DOMParser().parseFromString(text, 'text/xml');

        const get      = tag => xml.querySelector(tag)?.textContent?.trim() || '';
        const county   = get('ctyName');
        const district = get('townName');

        if (!county || !COUNTY_DATASET[county]) {
          if (!silent) showError(`無法識別您的位置（${county || '未知縣市'}），請手動選擇`);
          else _fallbackLoad();
          return;
        }

        // Google Maps 有結果就用詳細地址，否則用縣市＋行政區
        console.log('[GMaps] gmapsText =', gmapsText);
        lastGpsText = gmapsText || (county + (district ? district : ''));
        countySelect.value = county;
        await loadCounty(county, district);
      } catch (err) {
        if (!silent) showError('定位解析失敗，請手動選擇縣市');
        else _fallbackLoad();
      } finally {
        restore();
      }
    },
    err => {
      if (!silent) {
        const msgs = {
          1: '位置權限被拒絕，請在瀏覽器設定中允許定位',
          2: '無法取得位置資訊',
          3: '定位逾時，請再試一次',
        };
        showError(msgs[err.code] || '定位失敗，請手動選擇縣市');
      } else {
        _fallbackLoad();
      }
      restore();
    },
    {
      enableHighAccuracy: highAccuracy,
      maximumAge:         highAccuracy ? 0      : 60000,
      timeout:            highAccuracy ? 15000  : 10000,
    }
  );
}

// ── Render helpers ───────────────────────────────────────────────────
function getDayHours(dayIdx) {
  const date = allDaily[dayIdx]?.date;  // 'YYYY-MM-DD'
  // startTime 可能是 ISO 格式 'YYYY-MM-DDT...'，比較前10字元日期部分
  return allHourly.filter(h => h.startTime.slice(0, 10) === date);
}

// 取現在之後的 24 筆（用 Date 物件比較，避免 ISO 字串格式問題）
function getNext24Hours() {
  const now = new Date();
  return allHourly.filter(h => new Date(h.startTime) > now).slice(0, 24);
}

// 取得本地今日日期字串（YYYY-MM-DD），避免 toISOString() 的 UTC 時差問題
function localToday() {
  const pad = n => String(n).padStart(2, '0');
  const d = new Date();
  return `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
}

function renderCurrentWeather(h) {
  if (!h) return;
  const nowHour = new Date().getHours();
  const isNight = nowHour >= 19 || nowHour < 6;
  $('currentIcon').innerHTML = wi(h.wx, 88, isNight);
  $('currentTemp').textContent = h.t !== '—' ? `${h.t}°C` : '—';
  $('currentDesc').textContent = h.wx;
  $('currentAT').textContent   = h.at !== '—' ? `${h.at}°C` : '—';
  $('currentRH').textContent   = h.rh !== '—' ? `${h.rh}%`  : '—';
  $('currentWS').textContent   = h.ws !== '—' ? `${h.ws} m/s` : '—';
  $('currentPoP').textContent  = h.pop !== '—' ? `${h.pop}%` : '—';
}

function renderHourlyForecast(hours, title) {
  hourlyTitle.textContent = title || '逐時預報';

  $('hourlyList').innerHTML = hours.map(h => {
    const time    = h.startTime.slice(11, 16);
    const dateObj = new Date(h.startTime.replace(' ', 'T'));
    const dow     = `(${DOW[dateObj.getDay()]})`;
    const isNight = dateObj.getHours() >= 19 || dateObj.getHours() < 6;
    return `
      <div class="hourly-item">
        <span class="hourly-dow">${dow}</span>
        <span class="hourly-time">${time}</span>
        <span class="hourly-icon">${wi(h.wx, 36, isNight)}</span>
        <span class="hourly-temp">${h.t !== '—' ? h.t + '°' : '—'}</span>
        <span class="hourly-pop">${h.pop !== '—' ? '☔' + h.pop + '%' : ''}</span>
        <span class="hourly-rh">${h.rh !== '—' ? '💧' + h.rh + '%' : ''}</span>
      </div>`;
  }).join('');
}

function renderDailyForecast(days) {
  const today = localToday();

  $('dailyList').innerHTML = days.map((d, i) => {
    const dateObj = new Date(d.date + 'T00:00:00');
    const isToday = d.date === today;
    const dow     = isToday ? '今天' : `週${DOW[dateObj.getDay()]}`;
    const mmdd    = `${dateObj.getMonth() + 1}/${dateObj.getDate()}`;
    const isActive = i === selectedDayIndex;

    return `
      <div class="daily-item${isToday ? ' today' : ''}${isActive ? ' active' : ''}" data-idx="${i}">
        <div>
          <div class="daily-dow">${dow}</div>
          <div class="daily-desc" style="font-size:0.7rem;color:var(--text-dim)">${mmdd}</div>
        </div>
        <div class="daily-icon">${wi(d.wx, 28)}</div>
        <div class="daily-desc">${d.wx}</div>
        <div class="daily-temp-range">
          <span class="temp-high">${d.high}°</span>
          <span class="temp-sep">/</span>
          <span class="temp-low">${d.low}°</span>
        </div>
        <div class="daily-extra">
          <span class="daily-pop">${d.pop !== '—' ? '💧' + d.pop + '%' : ''}</span>
          <span class="daily-wind">${d.wind != null && d.wind !== '—' ? '💨' + d.wind : ''}</span>
        </div>
      </div>`;
  }).join('');

  $('dailyList').querySelectorAll('.daily-item').forEach(el => {
    el.addEventListener('click', () => {
      const idx = Number(el.dataset.idx);
      selectedDayIndex = idx;
      const day     = allDaily[idx];
      const dateObj = new Date(day.date + 'T00:00:00');
      const isToday = day.date === localToday();
      const hours   = isToday ? getNext24Hours() : getDayHours(idx);
      const label   = isToday
        ? '未來 24 小時預報'
        : `週${DOW[dateObj.getDay()]} ${dateObj.getMonth()+1}/${dateObj.getDate()} 逐時預報`;

      renderHourlyForecast(hours, label);
      renderDailyForecast(allDaily);  // re-render to update active state

      hourlySection.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    });
  });
}

// ── UI state helpers ─────────────────────────────────────────────────
function showLoading(on) {
  loadingEl.classList.toggle('hidden', !on);
}

function showError(msg) {
  errorEl.textContent = `⚠️ ${msg}`;
  errorEl.classList.remove('hidden');
}

function hideError() {
  errorEl.classList.add('hidden');
}

function hideSections() {
  currentSection.classList.add('hidden');
  hourlySection.classList.add('hidden');
  dailySection.classList.add('hidden');
}

function showSections() {
  currentSection.classList.remove('hidden');
  hourlySection.classList.remove('hidden');
  dailySection.classList.remove('hidden');
}

// ── 記憶位置輔助函式 ──────────────────────────────────────────────────
function isSaved(county, district) {
  return savedLocations.some(l => l.county === county && l.district === district);
}

function updateSaveBtn() {
  const saved = isSaved(countySelect.value, districtSelect.value);
  saveBtn.textContent = saved ? '－' : '＋';
  saveBtn.classList.toggle('is-saved', saved);
}

function renderSavedSelect() {
  savedSelect.innerHTML = '<option value="">⭐ 記憶位置</option>';
  savedLocations.forEach(loc => {
    const opt = document.createElement('option');
    opt.value = JSON.stringify(loc);
    opt.textContent = `${loc.county} ${loc.district}`;
    savedSelect.appendChild(opt);
  });
  // 有記憶位置才顯示下拉
  savedSelect.classList.toggle('hidden', savedLocations.length === 0);
  savedSelect.value = '';
}

// ── 拍照時取得當下詳細 GPS 位置 ──────────────────────────────────────
function fetchGpsForPhoto() {
  if (!navigator.geolocation) return Promise.resolve();
  return new Promise(resolve => {
    const done = setTimeout(resolve, 5000); // 最多等 5 秒
    navigator.geolocation.getCurrentPosition(
      async pos => {
        clearTimeout(done);
        try {
          const { latitude: lat, longitude: lon } = pos.coords;
          const detailed = await reverseGeocodeDetailed(lat, lon);
          if (detailed) lastGpsText = detailed;
        } catch {}
        resolve();
      },
      () => { clearTimeout(done); resolve(); },
      { enableHighAccuracy: false, timeout: 4000, maximumAge: 30000 }
    );
  });
}

// ── 拍照天氣貼圖 ─────────────────────────────────────────────────────
let cameraStream = null;
let _gpsPhotoPromise = null; // 開啟相機時預取，快門時等它完成

function openCamera() {
  if (!allHourly.length) {
    showError('請先載入天氣資料，再使用拍照功能');
    return;
  }
  _gpsPhotoPromise = fetchGpsForPhoto(); // 背景預取，不 await
  navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' }, audio: false })
    .then(stream => {
      cameraStream = stream;
      $('cameraVideo').srcObject = stream;
      $('cameraModal').classList.remove('hidden');
    })
    .catch(() => showError('無法開啟相機，請確認已授予相機權限'));
}

function closeCamera() {
  if (cameraStream) {
    cameraStream.getTracks().forEach(t => t.stop());
    cameraStream = null;
  }
  $('cameraModal').classList.add('hidden');
}

async function capturePhoto() {
  const video  = $('cameraVideo');
  const canvas = $('photoCanvas');
  const w = video.videoWidth;
  const h = video.videoHeight;
  if (!w || !h) return;
  canvas.width  = w;
  canvas.height = h;
  canvas.getContext('2d').drawImage(video, 0, 0, w, h);
  closeCamera();
  deselectAll();
  await (_gpsPhotoPromise || Promise.resolve()); // 等開相機時預取的結果
  _gpsPhotoPromise = null;
  populateBadges();
  $('photoEditorModal').classList.remove('hidden');
  requestAnimationFrame(positionBadges);
}

function getBadgeEditText(badge) {
  if (badge.id === 'badgeLocation') return $('badgeLocationText').textContent;
  if (badge.id === 'badgeDesc')     return $('badgeDescText').textContent;
  if (badge.id === 'badgeDate')     return $('badgeDateText').textContent;
  if (badge.id === 'badgeTime')     return $('badgeTimeText').textContent;
  const tn = [...badge.childNodes].find(n => n.nodeType === Node.TEXT_NODE);
  return tn ? tn.nodeValue.trim() : badge.textContent.trim();
}

function setBadgeEditText(badge, text) {
  if (!text.trim()) return;
  if (badge.id === 'badgeLocation') { $('badgeLocationText').textContent = text; return; }
  if (badge.id === 'badgeDesc')     { $('badgeDescText').textContent = text; return; }
  if (badge.id === 'badgeDate')     { $('badgeDateText').textContent = text; return; }
  if (badge.id === 'badgeTime')     { $('badgeTimeText').textContent = text; return; }
  // badgeTemp: replace or create first text node
  const handle = badge.querySelector('.badge-handle');
  const tn = [...badge.childNodes].find(n => n.nodeType === Node.TEXT_NODE);
  if (tn) tn.nodeValue = text;
  else badge.insertBefore(document.createTextNode(text), handle || null);
}

function openBadgeEdit(badge) {
  const input = $('badgeEditInput');
  input.value = getBadgeEditText(badge);
  $('badgeEditRow').classList.remove('hidden');
  requestAnimationFrame(() => { input.focus(); input.select(); });
}

function commitBadgeEdit() {
  if (selectedBadge) setBadgeEditText(selectedBadge, $('badgeEditInput').value);
  $('badgeEditRow').classList.add('hidden');
}

function loadAlbumPhoto() {
  const file = $('albumInput').files[0];
  if (!file) return;
  if (!allHourly.length) { showError('請先載入天氣資料，再使用此功能'); $('albumInput').value = ''; return; }
  const reader = new FileReader();
  reader.onload = e => {
    const img = new Image();
    img.onload = async () => {
      const canvas = $('photoCanvas');
      canvas.width  = img.naturalWidth;
      canvas.height = img.naturalHeight;
      canvas.getContext('2d').drawImage(img, 0, 0);
      closeCamera();
      $('albumInput').value = '';
      deselectAll();
      await fetchGpsForPhoto();
      populateBadges();
      $('photoEditorModal').classList.remove('hidden');
      requestAnimationFrame(positionBadges);
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

function populateBadges() {
  ['badgeLocation', 'badgeIcon', 'badgeTemp', 'badgeDesc', 'badgeDate', 'badgeTime'].forEach(id => resetBadgeStyle($(id)));
  const slot = findCurrentSlot(allHourly);
  let locationText;
  if (lastGpsText) {
    locationText = lastGpsText;  // 實際 GPS 位置優先
  } else if (lastIntlLocation) {
    locationText = [lastIntlLocation.name, lastIntlLocation.country].filter(Boolean).join(', ');
  } else {
    const county = lastLocation?.county ?? countySelect.value;
    const dist   = lastLocation?.district ?? districtSelect.value;
    locationText = county + (dist ? ' ' + dist : '');
  }
  $('badgeLocationText').textContent = locationText;
  console.log('[Badge] lastGpsText =', lastGpsText);

  // 保留 resize handle & close btn（innerHTML/textContent 會清掉子元素）
  const iconClose  = $('badgeIcon').querySelector('.badge-close');
  const iconHandle = $('badgeIcon').querySelector('.badge-handle');
  const tempClose  = $('badgeTemp').querySelector('.badge-close');
  const tempHandle = $('badgeTemp').querySelector('.badge-handle');

  const nowHour = new Date().getHours();
  const isNight = nowHour >= 19 || nowHour < 6;
  $('badgeIcon').innerHTML = wi(slot.wx, 52, isNight);
  if (iconClose)  $('badgeIcon').appendChild(iconClose);
  if (iconHandle) $('badgeIcon').appendChild(iconHandle);

  $('badgeTemp').textContent = (slot.t !== '—' ? slot.t : '?') + '°C';
  if (tempClose)  $('badgeTemp').appendChild(tempClose);
  if (tempHandle) $('badgeTemp').appendChild(tempHandle);

  $('badgeDescText').textContent = slot.wx;
  const now = new Date();
  $('badgeDateText').textContent = now.toLocaleDateString('zh-TW', { year: 'numeric', month: '2-digit', day: '2-digit' });
  $('badgeTimeText').textContent = now.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit', hour12: false });
}

const WI_OPTIONS = [
  { type: 'sunny',               desc: '晴',  night: false, label: '晴天' },
  { type: 'partly-cloudy',       desc: '多雲', night: false, label: '多雲' },
  { type: 'cloudy',              desc: '陰',  night: false, label: '陰天' },
  { type: 'rain',                desc: '雨',  night: false, label: '雨天' },
  { type: 'heavy-rain',          desc: '大雨', night: false, label: '大雨' },
  { type: 'storm',               desc: '雷',  night: false, label: '雷雨' },
  { type: 'snow',                desc: '雪',  night: false, label: '雪' },
  { type: 'night',               desc: '晴',  night: true,  label: '晴夜' },
  { type: 'partly-cloudy-night', desc: '多雲', night: true,  label: '夜多雲' },
];

function dismissIconPicker() {
  const p = document.getElementById('iconPicker');
  if (p) p.remove();
}

function applyIconOption(opt) {
  const el = $('badgeIcon');
  const size = parseFloat(el.querySelector('svg')?.getAttribute('width') || 52);
  const closeBtn = el.querySelector('.badge-close');
  const handle   = el.querySelector('.badge-handle');
  el.innerHTML = wi(opt.desc, size, opt.night);
  el.dataset.iconType = opt.type;
  if (closeBtn) el.appendChild(closeBtn);
  if (handle)   el.appendChild(handle);
  dismissIconPicker();
}

function showIconPicker() {
  dismissIconPicker(); // 防止重複開啟
  const badge = $('badgeIcon');
  const wrap  = $('canvasWrap');
  const picker = document.createElement('div');
  picker.id = 'iconPicker';

  WI_OPTIONS.forEach(opt => {
    const btn = document.createElement('button');
    btn.className = 'icon-pick-btn';
    btn.innerHTML = wi(opt.desc, 44, opt.night);
    btn.title = opt.label;
    btn.addEventListener('pointerdown', e => { e.stopPropagation(); });
    btn.addEventListener('click', e => { e.stopPropagation(); applyIconOption(opt); });
    picker.appendChild(btn);
  });

  wrap.appendChild(picker);

  // 定位：以 badge 中心為基準，出現在正上方
  const bRect = badge.getBoundingClientRect();
  const wRect = wrap.getBoundingClientRect();
  const cx = bRect.left - wRect.left + bRect.width / 2;
  const cy = bRect.top  - wRect.top  + bRect.height / 2;
  picker.style.left = Math.round(cx - picker.offsetWidth / 2) + 'px';
  picker.style.top  = Math.round(cy - picker.offsetHeight - 10) + 'px';
  // 防止超出左右邊界
  const pw = picker.offsetWidth;
  const left = Math.max(4, Math.min(wrap.offsetWidth - pw - 4, cx - pw / 2));
  picker.style.left = Math.round(left) + 'px';

  // 點底圖其他地方關閉
  const outside = e => { if (!picker.contains(e.target)) { dismissIconPicker(); wrap.removeEventListener('pointerdown', outside, true); } };
  setTimeout(() => wrap.addEventListener('pointerdown', outside, true), 0);
}

function positionBadges() {
  const c = $('canvasWrap');
  const w = c.offsetWidth;
  const h = c.offsetHeight;
  [
    ['badgeLocation', 0.02, 0.04],
    ['badgeIcon',     0.55, 0.04],
    ['badgeTemp',     0.02, 0.24],
    ['badgeDesc',     0.42, 0.24],
    ['badgeDate',     0.02, 0.82],
    ['badgeTime',     0.60, 0.82],
  ].forEach(([id, rx, ry]) => {
    const el = $(id);
    el.style.left = Math.round(rx * w) + 'px';
    el.style.top  = Math.round(ry * h) + 'px';
  });
}

function makeDraggable(el) {
  let ox, oy, oleft, otop;
  el.addEventListener('pointerdown', e => {
    if (el.dataset.resizing === '1') return;
    if (e.target.classList.contains('badge-handle')) return;
    e.preventDefault();
    selectBadge(el);
    el.setPointerCapture(e.pointerId);
    ox = e.clientX; oy = e.clientY;
    oleft = el.offsetLeft; otop = el.offsetTop;
  });
  el.addEventListener('pointermove', e => {
    if (!(e.buttons & 1) || el.dataset.resizing === '1') return;
    const cont = $('canvasWrap');
    const maxL = cont.offsetWidth  - el.offsetWidth;
    const maxT = cont.offsetHeight - el.offsetHeight;
    el.style.left = Math.max(0, Math.min(maxL, oleft + e.clientX - ox)) + 'px';
    el.style.top  = Math.max(0, Math.min(maxT, otop  + e.clientY - oy)) + 'px';
  });
}

function makeResizable(badge) {
  const closeBtn = document.createElement('div');
  closeBtn.className = 'badge-close';
  closeBtn.textContent = '×';
  closeBtn.addEventListener('pointerdown', e => { e.stopPropagation(); });
  closeBtn.addEventListener('click', e => {
    e.stopPropagation();
    badge.style.visibility = 'hidden';
    deselectAll();
  });
  badge.appendChild(closeBtn);

  const handle = document.createElement('div');
  handle.className = 'badge-handle';
  badge.appendChild(handle);

  let startX, startY, startSize;
  const endResize = () => { delete badge.dataset.resizing; };
  handle.addEventListener('pointerdown', e => {
    e.preventDefault();
    e.stopPropagation();
    badge.dataset.resizing = '1';
    handle.setPointerCapture(e.pointerId);
    startX = e.clientX;
    startY = e.clientY;
    if (badge.id === 'badgeIcon') {
      const svg = badge.querySelector('svg');
      startSize = parseFloat(svg?.getAttribute('width') || 52);
    } else {
      startSize = parseFloat(window.getComputedStyle(badge).fontSize);
    }
  });
  handle.addEventListener('pointermove', e => {
    if (!(e.buttons & 1)) return;
    const delta = (e.clientX - startX + e.clientY - startY) / 2;
    if (badge.id === 'badgeIcon') {
      const svg = badge.querySelector('svg');
      if (!svg) return;
      const newSize = Math.max(24, Math.min(160, startSize + delta * 0.5));
      svg.setAttribute('width',  newSize);
      svg.setAttribute('height', newSize);
    } else {
      const newSize = Math.max(10, Math.min(80, startSize + delta * 0.3));
      badge.style.fontSize = newSize + 'px';
    }
  });
  handle.addEventListener('pointerup', endResize);
  handle.addEventListener('pointercancel', endResize);
}

function svgBlobToImage(svgStr) {
  return new Promise((resolve, reject) => {
    const blob = new Blob([svgStr], { type: 'image/svg+xml' });
    const url  = URL.createObjectURL(blob);
    const img  = new Image();
    img.onload  = () => { URL.revokeObjectURL(url); resolve(img); };
    img.onerror = reject;
    img.src = url;
  });
}

async function exportPhoto() {
  dismissIconPicker();
  const src  = $('photoCanvas');
  const cont = $('canvasWrap');
  const out  = document.createElement('canvas');
  out.width  = src.width;
  out.height = src.height;
  const ctx  = out.getContext('2d');
  ctx.drawImage(src, 0, 0);

  const sx = src.width  / cont.offsetWidth;
  const sy = src.height / cont.offsetHeight;

  for (const badge of cont.querySelectorAll('.badge')) {
    if (badge.style.visibility === 'hidden') continue;
    const bx = badge.offsetLeft * sx;
    const by = badge.offsetTop  * sy;
    const bw = badge.offsetWidth  * sx;
    const bh = badge.offsetHeight * sy;

    if (badge.id === 'badgeIcon') {
      const svgEl = badge.querySelector('svg');
      if (svgEl) {
        try {
          const img = await svgBlobToImage(svgEl.outerHTML);
          ctx.drawImage(img, bx, by, bw, bh);
        } catch {}
      }
      continue;
    }

    const text      = getBadgeEditText(badge);
    const rawFs     = parseFloat(window.getComputedStyle(badge).fontSize);
    const fs        = Math.round(rawFs * sx);
    const color     = badge.dataset.color || '#ffffff';
    const isBold    = badge.dataset.bold === '1' || badge.id === 'badgeTemp';
    const isItalic  = badge.dataset.italic === '1';
    const hasShadow = badge.dataset.shadow === '1';
    const bg        = badge.dataset.bg || 'none';

    ctx.save();
    if (bg !== 'none') {
      ctx.fillStyle = bg;
      ctx.beginPath();
      ctx.roundRect(bx, by, bw, bh, 10 * sx);
      ctx.fill();
    }
    ctx.font         = `${isItalic ? 'italic ' : ''}${isBold ? '700' : '600'} ${fs}px "PingFang TC","Microsoft JhengHei",sans-serif`;
    ctx.fillStyle    = color;
    ctx.textBaseline = 'middle';
    const tx = bx + 12 * sx, ty = by + bh / 2;
    if (hasShadow) {
      const isDarkText = color === '#000000';
      // 外框（較粗）
      ctx.strokeStyle = isDarkText ? TEAL : 'rgba(0,0,0,0.9)';
      ctx.lineWidth   = Math.round(6 * sx);
      ctx.lineJoin    = 'round';
      ctx.strokeText(text, tx, ty);
      // 內框（較細，蓋住外框中間部分，讓邊緣更銳利）
      ctx.strokeStyle = isDarkText ? 'rgba(255,255,255,0.6)' : 'rgba(255,255,255,0.6)';
      ctx.lineWidth   = Math.round(2 * sx);
      ctx.strokeText(text, tx, ty);
    }
    ctx.fillText(text, tx, ty);
    ctx.restore();
  }

  const now2 = new Date();
  const pad = n => String(n).padStart(2, '0');
  const ts = `${now2.getFullYear()}${pad(now2.getMonth()+1)}${pad(now2.getDate())}-${pad(now2.getHours())}${pad(now2.getMinutes())}${pad(now2.getSeconds())}`;
  const a = document.createElement('a');
  a.download = `${ts}.png`;
  a.href = out.toDataURL('image/png');
  a.click();
  $('photoEditorModal').classList.add('hidden');
}

// ── Bootstrap ────────────────────────────────────────────────────────
init();
