let LitElement, html, css;

{
  const HaLitBase =
    window.LitElement ||
    (customElements.get("ha-panel-lovelace")
      ? Object.getPrototypeOf(customElements.get("ha-panel-lovelace"))
      : null);

  if (!HaLitBase || !HaLitBase.prototype || !HaLitBase.prototype.html || !HaLitBase.prototype.css) {
    const msg =
      "tradingview-widget-card: Lit not found. This card must run inside Home Assistant.";
    console.error(msg);
    throw new Error(msg);
  }

  LitElement = HaLitBase;
  html = HaLitBase.prototype.html;
  css = HaLitBase.prototype.css;
}

// --- WIDGET YAPILANDIRMALARI ---
const WIDGET_CONFIGS = {
  'ticker-tape': { baseUrl: 'https://s.tradingview.com/embed-widget/ticker-tape/' },
  'tickers': { baseUrl: 'https://www.tradingview-widget.com/embed-widget/tickers/' },
  'single-quote': { baseUrl: 'https://www.tradingview-widget.com/embed-widget/single-quote/' },
  'stock-heatmap': { baseUrl: 'https://www.tradingview-widget.com/embed-widget/stock-heatmap/' },
  'etf-heatmap': { baseUrl: 'https://www.tradingview-widget.com/embed-widget/etf-heatmap/' },
  'forex-heat-map': { baseUrl: 'https://www.tradingview-widget.com/embed-widget/forex-heat-map/' },
  'forex-cross-rates': { baseUrl: 'https://www.tradingview-widget.com/embed-widget/forex-cross-rates/' },
  'technical-analysis': { baseUrl: 'https://www.tradingview-widget.com/embed-widget/technical-analysis/' },
  'economic-calendar': { baseUrl: 'https://www.tradingview-widget.com/embed-widget/events/' },
  // Aşağıdaki 4 widget eskiden TradingView embed script'iyle data: URL'li bir iframe içinde yükleniyordu.
  // Android Companion uygulaması (2026.11) data: iframe'lerini harici bağlantı sayıp açamadığı için
  // artık embed script'inin kendi oluşturduğu iframe adresi doğrudan kullanılıyor.
  'news': { baseUrl: 'https://www.tradingview-widget.com/embed-widget/timeline/' },
  'market-overview': { baseUrl: 'https://www.tradingview-widget.com/embed-widget/market-overview/' },
  'stock-market-hotlists': { baseUrl: 'https://www.tradingview-widget.com/embed-widget/hotlists/' },
  // YENİ EKLENDİ: Market Quotes
  'market-quotes': { baseUrl: 'https://www.tradingview-widget.com/embed-widget/market-quotes/' },
};

// --- DATA LISTELERİ (TAMAMI KORUNDU) ---
const HOTLIST_EXCHANGES = [
  { l: 'USA (US Exchanges)', v: 'US Exchanges' }, { l: 'USA (NASDAQ)', v: 'NASDAQ' }, { l: 'USA (NYSE)', v: 'NYSE' }, { l: 'USA (NYSE ARCA)', v: 'NYSE ARCA' }, { l: 'USA (OTC)', v: 'OTC' },
  { l: 'Turkey (BIST)', v: 'BIST' },
  { l: 'Argentina (BYMA)', v: 'BYMA' }, { l: 'Australia (ASX)', v: 'ASX' }, { l: 'Austria (VIE)', v: 'VIE' }, { l: 'Brazil (BMFBOVESPA)', v: 'BMFBOVESPA' },
  { l: 'Canada (CSE)', v: 'CSE' }, { l: 'Canada (NEO)', v: 'NEO' }, { l: 'Canada (TSX)', v: 'TSX' }, { l: 'Canada (TSXV)', v: 'TSXV' },
  { l: 'Chile (BCS)', v: 'BCS' }, { l: 'Colombia (BVC)', v: 'BVC' }, { l: 'Cyprus (CSECY)', v: 'CSECY' }, { l: 'Czech Republic (PSECZ)', v: 'PSECZ' },
  { l: 'Denmark (OMXCOP)', v: 'OMXCOP' }, { l: 'Egypt (EGX)', v: 'EGX' }, { l: 'Estonia (OMXTSE)', v: 'OMXTSE' }, { l: 'Finland (OMXHEX)', v: 'OMXHEX' },
  { l: 'Germany (BER)', v: 'BER' }, { l: 'Germany (DUS)', v: 'DUS' }, { l: 'Germany (FWB)', v: 'FWB' }, { l: 'Germany (HAM)', v: 'HAM' },
  { l: 'Germany (HAN)', v: 'HAN' }, { l: 'Germany (LS)', v: 'LS' }, { l: 'Germany (LSX)', v: 'LSX' }, { l: 'Germany (MUN)', v: 'MUN' },
  { l: 'Germany (SWB)', v: 'SWB' }, { l: 'Germany (TRADEGATE)', v: 'TRADEGATE' }, { l: 'Germany (XETR)', v: 'XETR' },
  { l: 'Greece (ATHEX)', v: 'ATHEX' }, { l: 'Hungary (BET)', v: 'BET' }, { l: 'Iceland (OMXICE)', v: 'OMXICE' }, { l: 'India (BSE)', v: 'BSE' },
  { l: 'Indonesia (IDX)', v: 'IDX' }, { l: 'Israel (TASE)', v: 'TASE' }, { l: 'Italy (EUROTLX)', v: 'EUROTLX' }, { l: 'Italy (MIL)', v: 'MIL' },
  { l: 'Kuwait (KSE)', v: 'KSE' }, { l: 'Latvia (OMXRSE)', v: 'OMXRSE' }, { l: 'Lithuania (OMXVSE)', v: 'OMXVSE' }, { l: 'Mainland China (SSE)', v: 'SSE' },
  { l: 'Mexico (BIVA)', v: 'BIVA' }, { l: 'Morocco (CSEMA)', v: 'CSEMA' }, { l: 'Poland (GPW)', v: 'GPW' }, { l: 'Poland (NEWCONNECT)', v: 'NEWCONNECT' },
  { l: 'Russia (RUS)', v: 'RUS' }, { l: 'South Korea (KRX)', v: 'KRX' }, { l: 'Spain (BME)', v: 'BME' }, { l: 'Sri Lanka (CSELK)', v: 'CSELK' },
  { l: 'Sweden (OMXSTO)', v: 'OMXSTO' }, { l: 'Switzerland (BX)', v: 'BX' }, { l: 'Switzerland (SIX)', v: 'SIX' }, { l: 'Taiwan, China (TPEX)', v: 'TPEX' },
  { l: 'UAE (ADX)', v: 'ADX' }, { l: 'United Kingdom (AQUIS)', v: 'AQUIS' }, { l: 'Venezuela (BVCV)', v: 'BVCV' }, { l: 'Vietnam (HNX)', v: 'HNX' }, { l: 'Vietnam (UPCOM)', v: 'UPCOM' }
];

const FOREX_CURRENCIES = [
  'EUR', 'USD', 'JPY', 'GBP', 'CHF', 'AUD', 'CAD', 'NZD', 'CNY', 'TRY',
  'NOK', 'SEK', 'DKK', 'ZAR', 'HKD', 'SGD', 'MXN', 'THB', 'IDR', 'KRW',
  'PLN', 'ISK', 'AED', 'KWD', 'RUB', 'ILS', 'ARS', 'COP', 'CLP', 'PEN', 'UYU'
];

const COUNTRIES_FOR_ECONOMIC_CALENDAR = [
  { name: 'Top 20 Economies', code: 'ar,au,br,ca,cn,fr,de,in,id,it,jp,kr,mx,ru,sa,za,tr,gb,us,eu' },
  { name: 'USA', code: 'us' }, { name: 'Canada', code: 'ca' }, { name: 'Austria', code: 'at' },
  { name: 'Belgium', code: 'be' }, { name: 'Cyprus', code: 'cy' }, { name: 'Czech Republic', code: 'cz' },
  { name: 'Denmark', code: 'dk' }, { name: 'Estonia', code: 'ee' }, { name: 'European Union', code: 'eu' },
  { name: 'Finland', code: 'fi' }, { name: 'France', code: 'fr' }, { name: 'Germany', code: 'de' },
  { name: 'Greece', code: 'gr' }, { name: 'Hungary', code: 'hu' }, { name: 'Iceland', code: 'is' },
  { name: 'Ireland', code: 'ie' }, { name: 'Italy', code: 'it' }, { name: 'Latvia', code: 'lv' },
  { name: 'Lithuania', code: 'lt' }, { name: 'Luxembourg', code: 'lu' }, { name: 'Netherlands', code: 'nl' },
  { name: 'Norway', code: 'no' }, { name: 'Poland', code: 'pl' }, { name: 'Portugal', code: 'pt' },
  { name: 'Romania', code: 'ro' }, { name: 'Russia', code: 'ru' }, { name: 'Serbia', code: 'rs' },
  { name: 'Slovakia', code: 'sk' }, { name: 'Spain', code: 'es' }, { name: 'Sweden', code: 'se' },
  { name: 'Switzerland', code: 'ch' }, { name: 'Ukraine', code: 'ua' }, { name: 'United Kingdom', code: 'gb' },
  { name: 'Angola', code: 'ao' }, { name: 'Bahrain', code: 'bh' }, { name: 'Botswana', code: 'bw' },
  { name: 'Egypt', code: 'eg' }, { name: 'Ethiopia', code: 'et' }, { name: 'Ghana', code: 'gh' },
  { name: 'Israel', code: 'il' }, { name: 'Kenya', code: 'ke' }, { name: 'Kuwait', code: 'kw' },
  { name: 'Malawi', code: 'mw' }, { name: 'Mauritius', code: 'mu' }, { name: 'Morocco', code: 'ma' },
  { name: 'Mozambique', code: 'mz' }, { name: 'Namibia', code: 'na' }, { name: 'Nigeria', code: 'ng' },
  { name: 'Oman', code: 'om' }, { name: 'Qatar', code: 'qa' }, { name: 'Rwanda', code: 'rw' },
  { name: 'Saudi Arabia', code: 'sa' }, { name: 'Seychelles', code: 'sc' }, { name: 'South Africa', code: 'za' },
  { name: 'Tanzania', code: 'tz' }, { name: 'Tunisia', code: 'tn' }, { name: 'Turkey', code: 'tr' },
  { name: 'Uganda', code: 'ug' }, { name: 'United Arab Emirates', code: 'ae' }, { name: 'Zambia', code: 'zm' },
  { name: 'Zimbabwe', code: 'zw' }, { name: 'Argentina', code: 'ar' }, { name: 'Australia', code: 'au' },
  { name: 'Bangladesh', code: 'bd' }, { name: 'Brazil', code: 'br' }, { name: 'Chile', code: 'cl' },
  { name: 'Colombia', code: 'co' }, { name: 'Mainland China', code: 'cn' }, { name: 'Hong Kong, China', code: 'hk' },
  { name: 'India', code: 'in' }, { name: 'Indonesia', code: 'id' }, { name: 'Japan', code: 'jp' },
  { name: 'South Korea', code: 'kr' }, { name: 'Sri Lanka', code: 'lk' }, { name: 'Malaysia', code: 'my' },
  { name: 'Mexico', code: 'mx' }, { name: 'New Zealand', code: 'nz' }, { name: 'Pakistan', code: 'pk' },
  { name: 'Peru', code: 'pe' }, { name: 'Philippines', code: 'ph' }, { name: 'Singapore', code: 'sg' },
  { name: 'Taiwan, China', code: 'tw' }, { name: 'Thailand', code: 'th' }, { name: 'Venezuela', code: 've' },
  { name: 'Vietnam', code: 'vn' },
];

// TradingView bu widget'ları artık iframe yüksekliğini doldurmuyor (single-quote Ekim 2026'da sabit
// ~69px'lik web bileşenine geçti); gerçek yüksekliği "tv-widget-resize-iframe" postMessage'ı ile bildiriyor.
// auto_height bu widget'larda varsayılan olarak açık; diğerlerinde YAML'da auto_height: true ile açılabilir.
const AUTO_HEIGHT_WIDGETS = ['single-quote'];

// YAML'da sembol düz metin ya da {proName, title} nesnesi olabilir
const pairSymbol = (p) => (p && typeof p === 'object' ? String(p.proName || '') : String(p ?? '')).trim();

// color-scheme: light -> TradingView sayfaları renk şeması bildirmiyor (light sayılıyor). HA karanlık modda
// iframe'e "dark" miras kalınca tarayıcı iframe'in boş/şeffaf kısmını opak beyaz boyuyor.
const CARD_STYLES = `
  :host { display: block; }
  ha-card { overflow: hidden; }
  iframe { display: block; border: 0; color-scheme: light; }
`;

class TradingViewWidgetCard extends HTMLElement {
  constructor() {
    super();
    this.attachShadow({ mode: 'open' });
    this._onMessage = this._onMessage.bind(this);
  }

  connectedCallback() {
    window.addEventListener('message', this._onMessage);
  }

  disconnectedCallback() {
    window.removeEventListener('message', this._onMessage);
  }

  // Widget'ın bildirdiği içerik yüksekliğini iframe'e uygula (boşluk kalmasın)
  _onMessage(ev) {
    const iframe = this._iframe;
    if (!this._autoHeight || !iframe || ev.source !== iframe.contentWindow) return;
    let data = ev.data;
    if (typeof data === 'string') {
      try { data = JSON.parse(data); } catch (e) { return; }
    }
    if (!data || data.name !== 'tv-widget-resize-iframe') return;
    const height = Number(data.data && data.data.height);
    if (height > 0) iframe.style.height = `${Math.ceil(height)}px`;
  }

  setConfig(config) {
    if (!config || !config.widget_type) {
      throw new Error("Widget type must be specified.");
    }
    if (!WIDGET_CONFIGS[config.widget_type]) {
      throw new Error(`Unknown widget type: ${config.widget_type}`);
    }
    this._config = config;
    const root = this.shadowRoot;
    root.innerHTML = '';

    const style = document.createElement('style');
    style.textContent = CARD_STYLES;
    root.appendChild(style);

    const widgetType = config.widget_type;
    const pairs = (Array.isArray(config.pairs) ? config.pairs : (config.pairs ? String(config.pairs).split(',') : []))
      .filter(p => pairSymbol(p));
    const card = document.createElement('ha-card');
    if (config.title) card.header = config.title;

    const iframe = document.createElement('iframe');
    iframe.style.width = config.width || '100%';
    // Height handling for large widgets
    const isLargeWidget = ['news', 'market-overview', 'stock-market-hotlists', 'market-quotes'].includes(widgetType);
    iframe.style.height = config.height || (isLargeWidget ? '550px' : '100%');
    iframe.style.border = '0';
    iframe.setAttribute('scrolling', 'no');
    iframe.setAttribute('allowtransparency', 'true');
    iframe.setAttribute('frameborder', '0');
    this._iframe = iframe;
    this._autoHeight = config.auto_height !== undefined
      ? config.auto_height === true
      : AUTO_HEIGHT_WIDGETS.includes(widgetType);

    // ✅ Special handling for the (formerly script-based) widgets
    if (['news', 'market-overview', 'stock-market-hotlists', 'market-quotes'].includes(widgetType)) {
      let widgetOptions = {
        "colorTheme": config.color_theme || 'dark',
        "isTransparent": config.is_transparent || false,
        "width": "100%",
        "height": "100%"
      };
      // TradingView'ın embed script'i dili sorguya koyuyor; timeline'da ise dil yerine market/symbol gidiyor
      const query = new URLSearchParams();

      if (widgetType === 'news') {
          widgetOptions.displayMode = config.display_mode || 'adaptive';
          if (config.feed_mode === 'market') {
            widgetOptions.market = config.market || 'crypto';
            query.set('market', widgetOptions.market);
          } else if (config.feed_mode === 'symbol' && config.symbol) {
            widgetOptions.symbol = config.symbol;
            query.set('symbol', widgetOptions.symbol);
          }
      }
      else {
        query.set('locale', config.locale || 'en');
      }

      if (widgetType === 'market-overview') {
        widgetOptions.dateRange = config.date_range || "12M";
        widgetOptions.showChart = config.show_chart !== false;
        widgetOptions.showFloatingTooltip = config.show_floating_tooltip !== false;
        widgetOptions.plotLineColorGrowing = "rgba(41, 98, 255, 1)";
        widgetOptions.plotLineColorFalling = "rgba(41, 98, 255, 1)";
        widgetOptions.gridLineColor = "rgba(240, 243, 250, 0)";
        widgetOptions.scaleFontColor = "rgba(120, 123, 134, 1)";
        widgetOptions.belowLineFillColorGrowing = "rgba(41, 98, 255, 0.12)";
        widgetOptions.belowLineFillColorFalling = "rgba(41, 98, 255, 0.12)";
        widgetOptions.belowLineFillColorGrowingBottom = "rgba(41, 98, 255, 0)";
        widgetOptions.belowLineFillColorFallingBottom = "rgba(41, 98, 255, 0)";
        widgetOptions.symbolActiveColor = "rgba(41, 98, 255, 0.12)";
        
        if (config.tab_config) {
            widgetOptions.tabs = this._parseTabsConfig(config.tab_config);
        } else {
            // Varsayılan
            widgetOptions.tabs = [
                { title: "Indices", symbols: [{s: "FOREXCOM:SPXUSD", d: "S&P 500"}, {s: "FOREXCOM:NSXUSD", d: "US 100"}, {s: "FOREXCOM:DJI", d: "Dow 30"}, {s: "INDEX:NKY", d: "Nikkei 225"}, {s: "INDEX:DEU40", d: "DAX Index"}, {s: "FOREXCOM:UKXGBP", d: "FTSE 100"}] },
                { title: "Futures", symbols: [{s: "BMFBOVESPA:ISP1!", d: "S&P 500"}, {s: "BMFBOVESPA:EUR1!", d: "Euro"}, {s: "CMCMARKETS:GOLD", d: "Gold"}, {s: "PYTH:WTI3!", d: "WTI Crude Oil"}] },
                { title: "Forex", symbols: [{s: "FX:EURUSD", d: "EUR/USD"}, {s: "FX:GBPUSD", d: "GBP/USD"}, {s: "FX:USDJPY", d: "USD/JPY"}, {s: "FX:USDCHF", d: "USD/CHF"}, {s: "FX:AUDUSD", d: "AUD/USD"}, {s: "FX:USDCAD", d: "USD/CAD"}] }
            ];
        }
      }
      else if (widgetType === 'stock-market-hotlists') {
        widgetOptions.exchange = config.exchange || "US Exchanges";
        widgetOptions.dateRange = config.date_range || "12M";
        widgetOptions.showChart = config.show_chart !== false;
        widgetOptions.showFloatingTooltip = config.show_floating_tooltip !== false;
        widgetOptions.plotLineColorGrowing = "rgba(41, 98, 255, 1)";
        widgetOptions.plotLineColorFalling = "rgba(41, 98, 255, 1)";
        widgetOptions.gridLineColor = "rgba(240, 243, 250, 0)";
        widgetOptions.scaleFontColor = "rgba(120, 123, 134, 1)";
        widgetOptions.belowLineFillColorGrowing = "rgba(41, 98, 255, 0.12)";
        widgetOptions.belowLineFillColorFalling = "rgba(41, 98, 255, 0.12)";
        widgetOptions.belowLineFillColorGrowingBottom = "rgba(41, 98, 255, 0)";
        widgetOptions.belowLineFillColorFallingBottom = "rgba(41, 98, 255, 0)";
        widgetOptions.symbolActiveColor = "rgba(41, 98, 255, 0.12)";
        widgetOptions.showSymbolLogo = false;
        widgetOptions.largeChartUrl = "";
      }
      // YENİ EKLENDİ: Market Quotes
      else if (widgetType === 'market-quotes') {
        widgetOptions.showSymbolLogo = config.show_symbol_logo !== false;
        
        // Tab parser'ı symbolsGroups için uyarlama
        if (config.tab_config) {
            const parsedTabs = this._parseTabsConfig(config.tab_config);
            if (parsedTabs) {
                // symbolsGroups yapısına çevir: [{name: "Title", symbols: [{name: "SYM"}]}]
                widgetOptions.symbolsGroups = parsedTabs.map(tab => ({
                    name: tab.title,
                    symbols: tab.symbols.map(sym => ({ name: sym.s }))
                }));
            }
        } else {
            // Varsayılan
            widgetOptions.symbolsGroups = [
                { name: "Indices", symbols: [{name: "FOREXCOM:SPXUSD", displayName: "S&P 500 Index"}, {name: "FOREXCOM:NSXUSD", displayName: "US 100 Cash CFD"}, {name: "FOREXCOM:DJI", displayName: "Dow Jones Industrial Average Index"}, {name: "INDEX:NKY", displayName: "Japan 225"}, {name: "INDEX:DEU40", displayName: "DAX Index"}, {name: "FOREXCOM:UKXGBP", displayName: "FTSE 100 Index"}] },
                { name: "Futures", symbols: [{name: "BMFBOVESPA:ISP1!", displayName: "S&P 500"}, {name: "BMFBOVESPA:EUR1!", displayName: "Euro"}, {name: "CMCMARKETS:GOLD", displayName: "Gold"}, {name: "PYTH:WTI3!", displayName: "WTI Crude Oil"}, {name: "BMFBOVESPA:CCM1!", displayName: "Corn"}] },
                { name: "Bonds", symbols: [{name: "EUREX:FGBL1!", displayName: "Euro Bund"}, {name: "EUREX:FBTP1!", displayName: "Euro BTP"}, {name: "EUREX:FGBM1!", displayName: "Euro BOBL"}] },
                { name: "Forex", symbols: [{name: "FX:EURUSD", displayName: "EUR to USD"}, {name: "FX:GBPUSD", displayName: "GBP to USD"}, {name: "FX:USDJPY", displayName: "USD to JPY"}, {name: "FX:USDCHF", displayName: "USD to CHF"}, {name: "FX:AUDUSD", displayName: "AUD to USD"}, {name: "FX:USDCAD", displayName: "USD to CAD"}] }
            ];
        }
      }

      const queryString = query.toString();
      iframe.src = `${WIDGET_CONFIGS[widgetType].baseUrl}${queryString ? `?${queryString}` : ''}#${encodeURIComponent(JSON.stringify(widgetOptions))}`;
      card.appendChild(iframe);
      root.appendChild(card);
      return;
    }

    // --- Generic iframe handling for all OTHER widgets ---
    const activeWidgetConfig = WIDGET_CONFIGS[widgetType];
    const widgetOptions = {
      colorTheme: config.color_theme || "dark",
      width: config.width || "100%",
      height: config.height || '100%',
      isTransparent: config.is_transparent || false,
    };
    
    switch (widgetType) {
        case 'forex-cross-rates':
        case 'forex-heat-map':
            widgetOptions.currencies = config.currencies;
            widgetOptions.backgroundColor = config.background_color;
            widgetOptions.isMonoSize = config.is_mono_size || false;
            break;
        case 'stock-heatmap':
        case 'etf-heatmap':
            widgetOptions.dataSource = config.data_source;
            widgetOptions.blockSize = config.block_size || (widgetType === 'stock-heatmap' ? "market_cap_basic" : "volume");
            widgetOptions.blockColor = config.block_color || "change";
            widgetOptions.grouping = config.grouping || (widgetType === 'stock-heatmap' ? "sector" : "asset_class");
            widgetOptions.isMonoSize = config.is_mono_size || false;
            if (widgetType === 'stock-heatmap') widgetOptions.exchange = config.exchange || "";
            // Restore functionality: Map boolean options that were available in eski.js
            widgetOptions.hasTopBar = config.has_top_bar;
            widgetOptions.isZoomEnabled = config.is_zoom_enabled;
            widgetOptions.hasSymbolTooltip = config.has_symbol_tooltip;
            widgetOptions.isDataSetEnabled = config.is_data_set_enabled;
            break;
        case 'single-quote':
        case 'technical-analysis':
            widgetOptions.symbol = pairs.length ? pairSymbol(pairs[0]) : undefined;
            if (widgetType === 'technical-analysis') {
            widgetOptions.interval = config.interval || "1D";
            widgetOptions.showIntervalTabs = config.show_interval_tabs !== false;
            widgetOptions.displayMode = config.display_mode || "single";
            }
            break;
        case 'economic-calendar':
            widgetOptions.countryFilter = config.country_filter || undefined;
            widgetOptions.importanceFilter = config.importance_filter || "-1,0,1";
            break;
        case 'tickers':
        case 'ticker-tape':
            widgetOptions.symbols = pairs.map(p => {
                const symbol = pairSymbol(p);
                return { proName: symbol, title: (p && typeof p === 'object' && p.title) || symbol.split(':').pop() };
            });
            widgetOptions.showSymbolLogo = config.show_symbol_logo !== false;
            widgetOptions.largeChartUrl = config.large_chart_url || "";
            if (widgetType === 'ticker-tape') widgetOptions.displayMode = config.display_mode || "adaptive";
            break;
    }

    Object.keys(widgetOptions).forEach(key => {
        if (widgetOptions[key] === undefined) delete widgetOptions[key];
    });

    iframe.src = `${activeWidgetConfig.baseUrl}?locale=${config.locale || 'en'}#${encodeURIComponent(JSON.stringify(widgetOptions))}`;
    card.appendChild(iframe);
    root.appendChild(card);
  }

  _parseTabsConfig(textConfig) {
    const tabs = [];
    let currentTab = null;
    const lines = textConfig.split('\n');
    lines.forEach(line => {
        const trimmedLine = line.trim();
        if (!trimmedLine) return;
        if (trimmedLine.endsWith(':')) {
            const title = trimmedLine.slice(0, -1);
            currentTab = { title: title, originalTitle: title, symbols: [] };
            tabs.push(currentTab);
        }
        else if (trimmedLine.startsWith('-') && currentTab) {
            let symbolStr = trimmedLine.substring(1).trim(); 
            if(symbolStr) currentTab.symbols.push({ s: symbolStr });
        }
    });
    return tabs.length > 0 ? tabs : null;
  }

  getCardSize() {
    if (!this._config) return 1;
    const config = this._config;
    if (['news', 'market-overview', 'stock-market-hotlists', 'market-quotes'].includes(config.widget_type)) {
        return 10; 
    }
    const configuredHeight = config.height;
    const isHeatmap = ['stock-heatmap', 'etf-heatmap'].includes(config.widget_type);
    let heightInPx = 0;

    if (typeof configuredHeight === 'string' && configuredHeight.endsWith('px')) {
      heightInPx = parseFloat(configuredHeight);
    } else if (typeof configuredHeight === 'string' && configuredHeight.endsWith('%')) {
      heightInPx = isHeatmap ? 400 : 500;
    } else {
      heightInPx = parseFloat(configuredHeight) || (isHeatmap ? 400 : 50);
    }
    return Math.max(1, Math.ceil(heightInPx / 50));
  }

  set hass(hass) { }

  static async getConfigElement() {
    return document.createElement("tradingview-widget-card-editor");
  }

  static getStubConfig() {
    return {
      type: "custom:tradingview-widget-card",
      widget_type: "ticker-tape",
      title: '',
      pairs: ['OANDA:USDTRY', 'OANDA:EURTRY', 'BINANCE:BTCUSDTPERP', 'BIST:XU100'],
      show_symbol_logo: true,
      display_mode: 'regular',
      is_transparent: false,
      height: '50px',
      width: '100%',
      color_theme: 'dark',
      locale: 'en'
    };
  }
}

customElements.define('tradingview-widget-card', TradingViewWidgetCard);

const WIDGET_DEFAULTS = {
  'ticker-tape': { widget_type: 'ticker-tape', title: '', pairs: ['OANDA:USDTRY', 'OANDA:EURTRY', 'BINANCE:BTCUSDTPERP', 'BIST:XU100'], show_symbol_logo: true, is_transparent: false, display_mode: 'regular', height: '50px', width: '100%', color_theme: 'dark', locale: 'en' },
  'tickers': { widget_type: 'tickers', title: '', pairs: ['NASDAQ:AAPL', 'NASDAQ:GOOGL', 'NASDAQ:MSFT'], height: '75px', width: '100%', show_symbol_logo: true, color_theme: 'dark', locale: 'en', is_transparent: false },
  'single-quote': { widget_type: 'single-quote', title: '', pairs: ['OANDA:USDTRY'], is_transparent: false, height: '100px', width: '100%', color_theme: 'dark', locale: 'en' },
  'stock-heatmap': { widget_type: 'stock-heatmap', title: '', data_source: 'SPX500', height: '500px', width: '100%', exchange: '', grouping: 'sector', block_size: 'market_cap_basic', block_color: 'change', has_top_bar: false, is_zoom_enabled: true, has_symbol_tooltip: true, is_data_set_enabled: false, is_mono_size: true, color_theme: 'dark', locale: 'en' },
  'etf-heatmap': { widget_type: 'etf-heatmap', title: "", data_source: 'AllUSEtf', height: '500px', grouping: 'asset_class', block_size: 'volume', block_color: 'change', has_top_bar: false, is_zoom_enabled: true, has_symbol_tooltip: true, is_data_set_enabled: false, is_mono_size: false, locale: "en", color_theme: "dark", width: "100%" },
  'forex-cross-rates': { widget_type: 'forex-cross-rates', title: "", currencies: ['EUR', 'USD', 'GBP', 'JPY', 'CHF', 'CAD', 'TRY'], color_theme: 'dark', locale: 'en', background_color: '#000000', width: '100%', height: '100%' },
  'forex-heat-map': { widget_type: 'forex-heat-map', currencies: ['EUR', 'USD', 'JPY', 'GBP', 'CHF', 'AUD', 'CAD'], title: "", color_theme: "dark", locale: "en", is_transparent: false, background_color: "#000000", width: '100%', height: '300px' },
  'technical-analysis': { widget_type: 'technical-analysis', title: "", pairs: ['BINANCE:BTCUSDT'], interval: '1D', height: '100%', width: '100%', show_interval_tabs: true, is_transparent: false, display_mode: "single", locale: 'en', color_theme: "dark" },
  'economic-calendar': { widget_type: 'economic-calendar', height: '600px', country_filter: undefined, title: "", color_theme: "dark", locale: "en", width: "100%", is_transparent: false },
  'news': { widget_type: 'news', title: "", display_mode: 'adaptive', feed_mode: 'all_symbols', height: '450px', color_theme: "dark", locale: "en", width: "100%", is_transparent: false },
  'market-overview': { 
      widget_type: 'market-overview', 
      title: "", 
      height: '550px', 
      width: '100%', 
      color_theme: "dark", 
      locale: "en", 
      date_range: "12M", 
      show_chart: true, 
      show_floating_tooltip: true,
      is_transparent: true,
      tab_config: "Crypto:\n - BINANCE:BTCUSDT\n - BINANCE:ETHUSDT\nStock:\n - NASDAQ:AAPL\n - NASDAQ:TSLA\nIndices:\n- INDEX:NKY" 
  },
  'stock-market-hotlists': {
      widget_type: 'stock-market-hotlists',
      title: "",
      height: '550px',
      width: '100%',
      exchange: "US Exchanges",
      date_range: "12M",
      show_chart: true,
      show_floating_tooltip: true,
      is_transparent: true,
      color_theme: "dark", 
      locale: "en",
  },
  // YENİ EKLENDİ
  'market-quotes': {
      widget_type: 'market-quotes',
      title: "",
      height: '550px',
      width: '100%',
      show_symbol_logo: true,
      is_transparent: true,
      color_theme: "dark", 
      locale: "en",
      tab_config: "Indices:\n - FOREXCOM:SPXUSD\n - FOREXCOM:NSXUSD\nFutures:\n - BMFBOVESPA:ISP1!\n - CMCMARKETS:GOLD"
  },
};

// --- EDITOR ---
// HA 2026.x ile ha-textfield kaldırıldı ve ha-select yeniden yazıldı (artık değeri ev.detail.value ile
// gönderiyor, <mwc-list-item> çocuklarını desteklemiyor). Editör bu yüzden HA'nın kendi bakımını yaptığı
// <ha-form> + selector şeması üzerine kuruldu; iç bileşen değişikliklerinden etkilenmez.

const SINGLE_SYMBOL_WIDGETS = ['single-quote', 'technical-analysis'];
const LAYOUT_KEYS = ['view_layout', 'layout_options', 'grid_options', 'visibility', 'card_mod'];
const TOP20_OPTION = '__top20__';

const toOptions = (list) => list.map(o => (typeof o === 'string' ? { value: o, label: o } : o));
const selectField = (name, options, extra = {}) => ({ name, selector: { select: { mode: 'dropdown', options: toOptions(options) } }, ...extra });
const multiSelectField = (name, options, extra = {}) => ({ name, selector: { select: { mode: 'dropdown', multiple: true, options: toOptions(options) } }, ...extra });
const textField = (name, extra = {}) => ({ name, selector: { text: {} }, ...extra });
const boolField = (name, extra = {}) => ({ name, selector: { boolean: {} }, ...extra });
const gridField = (...schema) => ({ type: 'grid', name: '', schema });

const WIDGET_TYPE_OPTIONS = Object.keys(WIDGET_CONFIGS).map(type => ({
  value: type,
  label: type.replace(/-/g, ' ').replace(/\b\w/g, l => l.toUpperCase()),
}));

const LANGUAGE_OPTIONS = [
  { value: 'en', label: 'English' }, { value: 'tr', label: 'Türkçe' }, { value: 'de', label: 'Deutsch' }, { value: 'fr', label: 'Français' },
  { value: 'in', label: 'English (India)' }, { value: 'ca_ES', label: 'Català' }, { value: 'es', label: 'Español' }, { value: 'it', label: 'Italiano' },
  { value: 'pl', label: 'Polski' }, { value: 'hu_HU', label: 'Magyar' }, { value: 'sv_SE', label: 'Svenska' }, { value: 'ru', label: 'Русский' },
  { value: 'br', label: 'Português' }, { value: 'id', label: 'Bahasa Indonesia' }, { value: 'ms_MY', label: 'Bahasa Melayu' }, { value: 'th_TH', label: 'ภาษาไทย' },
  { value: 'vi_VN', label: 'Tiếng Việt' }, { value: 'ja', label: '日本語' }, { value: 'kr', label: '한국어' }, { value: 'zh_CN', label: '简体中文' },
  { value: 'zh_TW', label: '繁體中文' }, { value: 'ar_AE', label: 'العربية' }, { value: 'he_IL', label: 'עברית' },
];

const COLOR_THEME_OPTIONS = [{ value: 'dark', label: 'Dark' }, { value: 'light', label: 'Light' }];

const DATE_RANGE_OPTIONS = [
  { value: '1D', label: '1 Day' }, { value: '1M', label: '1 Month' }, { value: '3M', label: '3 Months' },
  { value: '12M', label: '1 Year' }, { value: '60M', label: '5 Years' }, { value: 'ALL', label: 'All' },
];

const ETF_DATA_SOURCE_OPTIONS = [{ value: 'AllAUEtf', label: 'Australia' }, { value: 'AllCAEtf', label: 'Canada' }, { value: 'AllFREtf', label: 'France' }, { value: 'AllDEEtf', label: 'Germany' }, { value: 'AllHKEtf', label: 'Hong Kong, China' }, { value: 'AllINEtf', label: 'India' }, { value: 'AllILEtf', label: 'Israel' }, { value: 'AllITEtf', label: 'Italy' }, { value: 'AllJPEtf', label: 'Japan' }, { value: 'AllLUEtf', label: 'Luxembourg' }, { value: 'AllMYEtf', label: 'Malaysia' }, { value: 'AllNLEtf', label: 'Netherlands' }, { value: 'AllNZEtf', label: 'New Zealand' }, { value: 'AllROEtf', label: 'Romania' }, { value: 'AllSGPEtf', label: 'Singapore' }, { value: 'AllESEtf', label: 'Spain' }, { value: 'AllCHEEtf', label: 'Switzerland' }, { value: 'AllTWEtf', label: 'Taiwan, China' }, { value: 'AllTHEtf', label: 'Thailand' }, { value: 'AllTREtf', label: 'Turkey' }, { value: 'AllAREEtf', label: 'UAE' }, { value: 'AllUKEtf', label: 'UK' }, { value: 'AllUSEtf', label: 'USA' }, { value: 'AllVNEtf', label: 'Vietnam' }];

const STOCK_BLOCK_SIZE_OPTIONS = [{ value: 'market_cap_basic', label: 'Market cap' }, { value: 'volume', label: 'Volume 1D' }, { value: 'volume|1W', label: 'Volume 1W' }, { value: 'volume|1M', label: 'Volume 1M' }, { value: 'Value.Traded', label: 'Price * Volume (Turnover) 1D' }, { value: 'Value.Traded|1W', label: 'Price * Volume (Turnover) 1W' }, { value: 'Value.Traded|1M', label: 'Price * Volume (Turnover) 1M' }, { value: 'monoSize', label: 'Mono size' }];
const ETF_BLOCK_SIZE_OPTIONS = STOCK_BLOCK_SIZE_OPTIONS.filter(o => o.value !== 'market_cap_basic');

const STOCK_BLOCK_COLOR_OPTIONS = [{ value: 'change|60', label: 'Change 1h, %' }, { value: 'change|240', label: 'Change 4h, %' }, { value: 'change', label: 'Change D' }, { value: 'Perf.W', label: 'Performance W' }, { value: 'Perf.1M', label: 'Performance M' }, { value: 'Perf.3M', label: 'Performance 3M, %' }, { value: 'Perf.6M', label: 'Performance 6M, %' }, { value: 'Perf.Y', label: 'Performance Y, %' }, { value: 'Perf.YTD', label: 'Year-to-Date' }, { value: 'premarket_change', label: 'Pre-market Change, %' }, { value: 'postmarket_change', label: 'Post-market Change, %' }, { value: 'relative_volume_10d_calc', label: 'Relative Volume' }, { value: 'Volatility.D', label: 'Volatility D, %' }, { value: 'gap', label: 'Gap, %' }];
const ETF_BLOCK_COLOR_OPTIONS = [{ value: 'change', label: 'Change D, %' }, { value: 'Perf.W', label: 'Performance W, %' }, { value: 'Perf.1M', label: 'Performance M, %' }, { value: 'Perf.3M', label: 'Performance 3M, %' }, { value: 'Perf.6M', label: 'Performance 6M, %' }, { value: 'Perf.YTD', label: 'Performance YTD, %' }, { value: 'Perf.Y', label: 'Performance Y, %' }, { value: 'nav_total_return.1M', label: 'NAV total return M' }, { value: 'nav_total_return.3M', label: 'NAV total return 3M' }, { value: 'nav_total_return.YTD', label: 'NAV total return YTD' }, { value: 'nav_total_return.1Y', label: 'NAV total return Y' }, { value: 'nav_total_return.3Y', label: 'NAV total return 3Y' }, { value: 'weight_top_10', label: 'Top 10 weight (% in top)' }, { value: 'weight_top_25', label: 'Top 25 weight (% in top)' }, { value: 'Volatility.D', label: 'Volatility D, %' }, { value: 'Volatility.M', label: 'Volatility M, %' }, { value: 'beta_1_year', label: 'Beta 1Y' }, { value: 'beta_3_year', label: 'Beta 3Y' }, { value: 'beta_5_year', label: 'Beta 5Y' }];

const GROUPING_LABELS = { sector: 'Sector', asset_class: 'Asset Class', no_group: 'No Group' };

const MARKET_TYPE_OPTIONS = [
  { value: 'crypto', label: 'Cryptocurrencies' }, { value: 'forex', label: 'Currencies' }, { value: 'stock', label: 'Stocks' },
  { value: 'index', label: 'Indices' }, { value: 'futures', label: 'Futures' }, { value: 'cfd', label: 'Bonds' },
];

const IMPORTANCE_OPTIONS = [
  { value: '-1,0,1', label: 'All (No Filter)' }, { value: '1', label: 'Low' }, { value: '0', label: 'Medium' },
  { value: '-1', label: 'High' }, { value: '-1,0', label: 'High & Medium' }, { value: '0,1', label: 'Medium & Low' },
];

const TOP20_CODES = COUNTRIES_FOR_ECONOMIC_CALENDAR.find(c => c.code.includes(',')).code.split(',');
const COUNTRY_OPTIONS = COUNTRIES_FOR_ECONOMIC_CALENDAR.map(c => ({ value: c.code.includes(',') ? TOP20_OPTION : c.code, label: c.name }));

const HOTLIST_EXCHANGE_OPTIONS = HOTLIST_EXCHANGES.map(e => ({ value: e.v, label: e.l }));

const FIELD_LABELS = {
  title: 'Title (Optional)',
  widget_type: 'Widget Type',
  color_theme: 'Color Theme',
  locale: 'Language',
  height: 'Height (e.g. 50px, 100%)',
  width: 'Width (e.g. 500px, 100%)',
  is_transparent: 'Transparent Background',
  show_symbol_logo: 'Show Symbol Logo',
  auto_height: 'Auto Height (fit widget content)',
  display_mode: 'Display Mode',
  interval: 'Time Interval',
  show_interval_tabs: 'Show Interval Tabs',
  data_source: 'Data Source',
  exchange: 'Exchange',
  grouping: 'Grouping',
  block_color: 'Block Color',
  block_size: 'Block Size',
  has_top_bar: 'Show Top Bar',
  is_zoom_enabled: 'Zoom Enabled',
  has_symbol_tooltip: 'Has Symbol Tooltip',
  is_data_set_enabled: 'Data Set Enabled',
  is_mono_size: 'Mono Size',
  currencies: 'Currencies',
  background_color: 'Background Color (Hex)',
  country_filter: 'Country Filter',
  importance_filter: 'Importance Filter',
  feed_mode: 'Feed Mode',
  symbol: 'Symbol',
  market: 'Market Type',
  tab_config: 'Tabs & Symbols Configuration',
  date_range: 'Date Range',
  show_chart: 'Show Chart',
  show_floating_tooltip: 'Floating Tooltip',
};

const computeLabel = (schema) => schema.label || FIELD_LABELS[schema.name] || schema.name;
const computeHelper = (schema) => schema.helper;

const flattenSchema = (schema) => schema.flatMap(item => (item.schema ? flattenSchema(item.schema) : [item]));
const toPairList = (pairs) => (Array.isArray(pairs)
  ? pairs
  : (pairs ? String(pairs).split(',').map(p => p.trim()).filter(Boolean) : []));
const pairName = pairSymbol;
const parsePairsText = (text) => String(text || '').split(',').map(s => s.trim()).filter(Boolean);

class TradingViewWidgetCardEditor extends LitElement {
  static get properties() {
    return {
      hass: { attribute: false },
      _config: { state: true },
    };
  }

  setConfig(config) {
    this._config = config;
    // YAML'da {proName, title} ile verilen başlıkları hatırla; sembol alanı düzenlenirken kaybolmasınlar
    this._pairObjects = this._pairObjects || new Map();
    toPairList(config && config.pairs).forEach(p => {
      if (p && typeof p === 'object' && p.proName) this._pairObjects.set(p.proName, p);
    });
  }

  connectedCallback() {
    super.connectedCallback();
    this._loadFormComponents();
  }

  // ha-form tembel yüklenir; tanımlı değilse HA'nın kendi kart editörlerinden birini yükleterek tanımlat.
  // (hui-button-card editörü ha-form'u HA 2024.1'den beri her sürümde import ediyor.)
  async _loadFormComponents() {
    if (customElements.get('ha-form')) return;
    try {
      const helpers = await window.loadCardHelpers();
      const buttonCard = customElements.get('hui-button-card');
      if (buttonCard && buttonCard.getConfigElement) await buttonCard.getConfigElement();
      if (!customElements.get('ha-form')) {
        const card = await helpers.createCardElement({ type: 'entities', entities: [] });
        if (card && card.constructor.getConfigElement) await card.constructor.getConfigElement();
      }
    } catch (e) {
      // ha-form daha sonra tanımlanırsa Lit elemanı otomatik olarak yükseltir
    }
    this.requestUpdate();
  }

  // Kart config'ini ha-form verisine çevir (varsayılanlar kartın çalışma zamanı davranışıyla aynı)
  _formData(config) {
    const type = config.widget_type || 'ticker-tape';
    const isStock = type === 'stock-heatmap';
    const pairs = toPairList(config.pairs);
    const data = {
      ...config,
      widget_type: type,
      title: config.title || '',
      color_theme: config.color_theme || 'dark',
      locale: config.locale || 'en',
      is_transparent: config.is_transparent || false,
      show_symbol_logo: config.show_symbol_logo !== false,
      auto_height: config.auto_height !== undefined ? config.auto_height === true : AUTO_HEIGHT_WIDGETS.includes(type),
    };

    if (SINGLE_SYMBOL_WIDGETS.includes(type)) {
      data.pairs = pairs.length ? pairName(pairs[0]) : '';
    } else {
      const text = pairs.map(pairName).join(', ');
      // Yazarken "A," gibi ara değerler kaybolmasın diye ham metni koru
      const raw = this._pairsRaw;
      data.pairs = raw !== undefined && parsePairsText(raw).join(', ') === text ? raw : text;
    }

    switch (type) {
      case 'ticker-tape':
        data.display_mode = config.display_mode || 'adaptive';
        break;
      case 'technical-analysis':
        data.interval = config.interval || '1D';
        data.show_interval_tabs = config.show_interval_tabs !== false;
        data.display_mode = config.display_mode || 'single';
        break;
      case 'stock-heatmap':
      case 'etf-heatmap':
        if (!isStock) data.data_source = config.data_source || 'AllUSEtf';
        data.grouping = config.grouping || (isStock ? 'sector' : 'asset_class');
        data.block_color = config.block_color || 'change';
        data.block_size = config.block_size || (isStock ? 'market_cap_basic' : 'volume');
        data.has_top_bar = config.has_top_bar || false;
        data.is_zoom_enabled = config.is_zoom_enabled !== false;
        data.has_symbol_tooltip = config.has_symbol_tooltip !== false;
        data.is_data_set_enabled = config.is_data_set_enabled || false;
        data.is_mono_size = config.is_mono_size || false;
        break;
      case 'forex-heat-map':
      case 'forex-cross-rates':
        data.currencies = Array.isArray(config.currencies) ? config.currencies : [];
        break;
      case 'economic-calendar':
        data.country_filter = config.country_filter ? String(config.country_filter).split(',').map(c => c.trim()).filter(Boolean) : [];
        data.importance_filter = config.importance_filter || '-1,0,1';
        break;
      case 'news':
        data.display_mode = config.display_mode || 'adaptive';
        data.feed_mode = config.feed_mode || 'all_symbols';
        if (data.feed_mode === 'market') data.market = config.market || 'crypto';
        break;
      case 'market-overview':
      case 'stock-market-hotlists':
        data.date_range = config.date_range || '12M';
        data.show_chart = config.show_chart !== false;
        data.show_floating_tooltip = config.show_floating_tooltip !== false;
        if (type === 'stock-market-hotlists') data.exchange = config.exchange || 'US Exchanges';
        break;
    }
    return data;
  }

  _schema(type, data) {
    const key = `${type}|${data.feed_mode || ''}`;
    if (this._schemaCache && this._schemaCache.key === key) return this._schemaCache.schema;

    const appearance = [
      gridField(
        selectField('color_theme', COLOR_THEME_OPTIONS, { required: true }),
        selectField('locale', LANGUAGE_OPTIONS, { required: true }),
      ),
      gridField(
        textField('height', { helper: 'Default (widget specific)' }),
        textField('width', { helper: 'Default (100%)' }),
      ),
    ];
    const switches = [];
    if (type !== 'forex-cross-rates') switches.push(boolField('is_transparent'));
    if (['ticker-tape', 'tickers', 'market-quotes'].includes(type)) switches.push(boolField('show_symbol_logo'));
    if (AUTO_HEIGHT_WIDGETS.includes(type)) switches.push(boolField('auto_height'));

    const schema = [
      textField('title'),
      selectField('widget_type', WIDGET_TYPE_OPTIONS, { required: true }),
      ...this._typeSchema(type, data),
      ...appearance,
      ...(switches.length ? [gridField(...switches)] : []),
    ];
    this._schemaCache = { key, schema };
    return schema;
  }

  _typeSchema(type, data) {
    switch (type) {
      case 'ticker-tape':
      case 'tickers':
        return [
          textField('pairs', { label: 'Symbols (comma-separated)', helper: 'e.g: BINANCE:BTCUSDT, BIST:XU100' }),
          ...(type === 'ticker-tape' ? [selectField('display_mode', [
            { value: 'regular', label: 'Regular' }, { value: 'adaptive', label: 'Adaptive' }, { value: 'compact', label: 'Compact' },
          ], { required: true })] : []),
        ];

      case 'single-quote':
        return [textField('pairs', { label: 'Symbol', helper: 'Just one symbol. e.g: NASDAQ:AAPL' })];

      case 'technical-analysis':
        return [
          textField('pairs', { label: 'Symbol', helper: 'Just one symbol. e.g: NASDAQ:AAPL' }),
          gridField(
            selectField('interval', ['1m', '5m', '15m', '1H', '4H', '1D', '1W', '1M'], { required: true }),
            boolField('show_interval_tabs'),
          ),
          selectField('display_mode', [{ value: 'single', label: 'Single' }, { value: 'multiple', label: 'Multiple' }], { required: true }),
        ];

      case 'stock-heatmap':
      case 'etf-heatmap': {
        const isStock = type === 'stock-heatmap';
        const groupingOptions = (isStock ? ['sector', 'no_group'] : ['asset_class', 'no_group'])
          .map(g => ({ value: g, label: GROUPING_LABELS[g] }));
        return [
          isStock
            ? textField('data_source', { helper: 'e.g: SPX500' })
            : selectField('data_source', ETF_DATA_SOURCE_OPTIONS, { required: true }),
          ...(isStock ? [textField('exchange', { label: 'Exchange (Optional)', helper: 'e.g: NASDAQ' })] : []),
          gridField(
            selectField('grouping', groupingOptions, { required: true }),
            selectField('block_color', isStock ? STOCK_BLOCK_COLOR_OPTIONS : ETF_BLOCK_COLOR_OPTIONS, { required: true }),
          ),
          selectField('block_size', isStock ? STOCK_BLOCK_SIZE_OPTIONS : ETF_BLOCK_SIZE_OPTIONS, { required: true }),
          gridField(
            boolField('has_top_bar'),
            boolField('is_zoom_enabled'),
            boolField('has_symbol_tooltip'),
            boolField('is_data_set_enabled'),
            boolField('is_mono_size'),
          ),
        ];
      }

      case 'forex-heat-map':
      case 'forex-cross-rates':
        return [
          multiSelectField('currencies', FOREX_CURRENCIES),
          textField('background_color', { helper: 'e.g: #0F0F0F' }),
        ];

      case 'economic-calendar':
        return [
          multiSelectField('country_filter', COUNTRY_OPTIONS),
          selectField('importance_filter', IMPORTANCE_OPTIONS, { required: true }),
        ];

      case 'news':
        return [
          selectField('display_mode', [
            { value: 'adaptive', label: 'Adaptive' }, { value: 'regular', label: 'Regular' }, { value: 'compact', label: 'Compact' },
          ], { required: true }),
          selectField('feed_mode', [
            { value: 'all_symbols', label: 'All Symbols' }, { value: 'symbol', label: 'Symbol' }, { value: 'market', label: 'Market' },
          ], { required: true }),
          ...(data.feed_mode === 'symbol' ? [textField('symbol')] : []),
          ...(data.feed_mode === 'market' ? [selectField('market', MARKET_TYPE_OPTIONS, { required: true })] : []),
        ];

      case 'market-overview':
      case 'market-quotes':
        return [
          { name: 'tab_config', selector: { text: { multiline: true } }, helper: 'Format: "TabName:" new line "- Symbol"' },
          ...(type === 'market-overview' ? [
            selectField('date_range', DATE_RANGE_OPTIONS, { required: true }),
            gridField(boolField('show_chart'), boolField('show_floating_tooltip')),
          ] : []),
        ];

      case 'stock-market-hotlists':
        return [
          selectField('exchange', HOTLIST_EXCHANGE_OPTIONS, { required: true }),
          selectField('date_range', DATE_RANGE_OPTIONS, { required: true }),
          gridField(boolField('show_chart'), boolField('show_floating_tooltip')),
        ];

      default:
        return [];
    }
  }

  _valueChanged(ev) {
    ev.stopPropagation();
    if (!this._config) return;
    const newData = ev.detail.value || {};
    const oldData = this._formData(this._config);
    // Zorunlu select'ler kullanıcı tarafından temizlenemez; eski (mwc tabanlı) ha-select'in widget tipi
    // değişiminde gönderdiği sahte boş değerler ayarları silmesin
    const required = new Set(flattenSchema(this._schema(oldData.widget_type, oldData))
      .filter(item => item.required).map(item => item.name));
    const changed = Object.keys({ ...oldData, ...newData })
      .filter(key => JSON.stringify(oldData[key]) !== JSON.stringify(newData[key]))
      .filter(key => !(required.has(key) && (newData[key] === undefined || newData[key] === '')));
    if (!changed.length) return;

    let config;
    if (changed.includes('widget_type')) {
      config = this._configForType(newData.widget_type);
    } else {
      config = { ...this._config };
      if (!config.widget_type) config.widget_type = oldData.widget_type;
      changed.forEach(key => this._applyValue(config, key, newData[key]));
    }
    this._dispatchConfigChanged(config);
  }

  // Widget tipi değişince o tipin varsayılanlarıyla başla; tema/dil/şeffaflık/başlık ve yerleşim ayarlarını koru
  _configForType(type) {
    const old = this._config;
    const defaults = WIDGET_DEFAULTS[type] || { widget_type: type };
    const config = {
      type: old.type || 'custom:tradingview-widget-card',
      ...defaults,
      color_theme: old.color_theme || 'dark',
      locale: old.locale || 'en',
      is_transparent: old.is_transparent !== undefined ? old.is_transparent : (defaults.is_transparent || false),
      title: old.title,
    };
    LAYOUT_KEYS.forEach(key => { if (old[key] !== undefined) config[key] = old[key]; });
    this._pairsRaw = undefined;
    return config;
  }

  _applyValue(config, key, value) {
    const type = config.widget_type;

    if (key === 'pairs') {
      if (SINGLE_SYMBOL_WIDGETS.includes(type)) {
        const symbol = String(value || '').trim();
        if (symbol) config.pairs = [symbol];
        else delete config.pairs;
        return;
      }
      this._pairsRaw = value || '';
      // {proName, title} şeklinde YAML ile girilmiş başlıkları koru
      const next = parsePairsText(value).map(name => (this._pairObjects && this._pairObjects.get(name)) || name);
      if (next.length) config.pairs = next;
      else delete config.pairs;
      return;
    }

    if (key === 'country_filter') {
      let codes = Array.isArray(value) ? value : [];
      if (codes.includes(TOP20_OPTION)) {
        codes = [...new Set([...codes.filter(c => c !== TOP20_OPTION), ...TOP20_CODES])];
      }
      if (codes.length) config.country_filter = [...codes].sort().join(',');
      else delete config.country_filter;
      return;
    }

    if (key === 'currencies') {
      if (Array.isArray(value) && value.length) config.currencies = value;
      else delete config.currencies;
      return;
    }

    if (value === undefined || value === null || value === '') delete config[key];
    else config[key] = value;

    if (key === 'feed_mode') {
      if (config.feed_mode !== 'symbol') delete config.symbol;
      if (config.feed_mode !== 'market') delete config.market;
      if (config.feed_mode === 'market' && !config.market) config.market = 'crypto';
    }
  }

  _dispatchConfigChanged(newConfig) {
    const config = { ...newConfig };
    Object.keys(config).forEach(key => { if (config[key] === undefined) delete config[key]; });
    this._config = config;
    this.dispatchEvent(new CustomEvent("config-changed", {
      detail: { config },
      bubbles: true,
      composed: true,
    }));
  }

  render() {
    if (!this.hass || !this._config) return html``;
    const type = this._config.widget_type || 'ticker-tape';
    const data = this._formData(this._config);
    return html`
      <ha-form
        .hass=${this.hass}
        .data=${data}
        .schema=${this._schema(type, data)}
        .computeLabel=${computeLabel}
        .computeHelper=${computeHelper}
        @value-changed=${this._valueChanged}
      ></ha-form>
    `;
  }

  static get styles() {
    return css`
      :host { display: block; }
    `;
  }
}

customElements.define("tradingview-widget-card-editor", TradingViewWidgetCardEditor);

window.customCards = window.customCards || [];
window.customCards.push({
  type: "tradingview-widget-card",
  name: "TradingView Widget Card",
  preview: true,
  description: "A versatile card that displays various financial widgets from TradingView."
});
