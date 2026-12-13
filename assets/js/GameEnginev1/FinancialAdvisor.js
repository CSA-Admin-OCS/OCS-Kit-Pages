import Npc from "../GameEngine/Npc.js";

class FinancialAdvisor extends Npc {
    constructor(data = null, gameEnv = null) {
        super(data, gameEnv);
        
        this.apiKey = 'demo';
        this.apiEndpoints = {
            news: `https://www.alphavantage.co/query?function=NEWS_SENTIMENT&tickers=AAPL,MSFT,GOOGL,AMZN,TSLA&apikey=${this.apiKey}`,
            quotes: `https://www.alphavantage.co/query?function=GLOBAL_QUOTE&apikey=${this.apiKey}&symbol=`
        };
        
        this.financialNews = [];
        this.stockData = {};
        
        this.financialTips = [
            "Start an emergency fund before focusing on investments - aim for 3-6 months of expenses.",
            "Pay off high-interest debt before investing aggressively.",
            "Take advantage of employer 401(k) matching - it's free money!",
            "Diversification is key - spread investments across different asset classes.",
            "Dollar-cost averaging helps reduce the impact of market volatility.",
            "Compound interest works best with time - start investing early!",
            "Low-cost index funds are often better for beginners than picking individual stocks.",
            "Rebalance your portfolio periodically to maintain your target asset allocation.",
            "Tax-advantaged accounts like IRAs and 401(k)s can significantly boost long-term returns.",
            "Consider inflation in your financial planning - your money loses purchasing power over time.",
            "Review your insurance coverage to protect your financial assets.",
            "Create a will and estate plan to protect your financial legacy.",
            "Regularly check your credit score and report for errors.",
            "Use budgeting tools to track spending and identify areas for improvement.",
            "Financial goals should be specific, measurable, achievable, relevant, and time-bound (SMART)."
        ];

        this.symbols = ['AAPL', 'MSFT', 'GOOGL', 'AMZN', 'TSLA'];
        this.isAdvicePanelOpen = false;
        
        if (!this.interact) {
            this.interact = this.provideFinancialAdvice.bind(this);
        }
        
        this.injectCustomStyles();
        this.fetchFinancialData();
        
        setInterval(() => this.fetchFinancialData(), 60000);
        
        console.log('[FinancialAdvisor] Initialized with API endpoints:', {
            news: this.apiEndpoints.news,
            quotes: `${this.apiEndpoints.quotes}[SYMBOL]`
        });
    }

    injectCustomStyles() {
        if (document.getElementById('financial-advisor-styles')) return;
        
    }

    getFormattedDate(dayOffset = 0) {
        const date = new Date();
        date.setDate(date.getDate() + dayOffset);
        return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});
    }

    async fetchFinancialData() {
        console.log('[FinancialAdvisor] Fetching financial data...');
        try {
            await this.fetchNewsData();
            for (const symbol of this.symbols) {
                await this.fetchStockQuote(symbol);
            }
            this.updatePanelIfOpen();
            console.log('[FinancialAdvisor] Financial data fetch complete');
        } catch (error) {
            console.error("[FinancialAdvisor] Error fetching financial data:", error);
            this.generateFallbackData();
        }
    }
    
    async fetchNewsData() {
        console.log('[FinancialAdvisor] Fetching news data from:', this.apiEndpoints.news);
        try {
            const response = await fetch(this.apiEndpoints.news);
            console.log('[FinancialAdvisor] News API response status:', response.status);
            
            if (!response.ok) {
                throw new Error(`News API returned status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log('[FinancialAdvisor] News API data structure:', Object.keys(data));
            
            if (data && data.feed && data.feed.length > 0) {
                this.financialNews = data.feed.slice(0, 10).map(item => ({
                    headline: item.title,
                    details: item.summary || item.title,
                    source: item.source,
                    date: new Date(item.time_published).toLocaleString(),
                    symbols: item.ticker_sentiment.map(t => t.ticker)
                }));
                console.log(`[FinancialAdvisor] Successfully processed ${this.financialNews.length} news items`);
            } else {
                console.warn('[FinancialAdvisor] No news data found in API response, using fallback data');
                this.generateFallbackData();
            }
        } catch (error) {
            console.error("[FinancialAdvisor] Error fetching news data:", error);
            this.generateFallbackData();
        }
    }
    
    async fetchStockQuote(symbol) {
        const endpoint = `${this.apiEndpoints.quotes}${symbol}`;
        console.log(`[FinancialAdvisor] Fetching stock data for ${symbol} from:`, endpoint);
        
        try {
            const response = await fetch(endpoint);
            console.log(`[FinancialAdvisor] Stock API response for ${symbol} - status:`, response.status);
            
            if (!response.ok) {
                throw new Error(`Stock API for ${symbol} returned status: ${response.status}`);
            }
            
            const data = await response.json();
            console.log(`[FinancialAdvisor] Stock data structure for ${symbol}:`, Object.keys(data));
            
            if (data && data['Global Quote'] && Object.keys(data['Global Quote']).length > 0) {
                const quote = data['Global Quote'];
                const price = parseFloat(quote['05. price']).toFixed(2);
                const change = parseFloat(quote['09. change']).toFixed(2);
                const changePercent = quote['10. change percent'].replace('%', '');
                const isPositive = parseFloat(change) >= 0;
                const direction = isPositive ? '▲' : '▼';
                
                this.stockData[symbol] = {
                    symbol: symbol,
                    name: this.getCompanyName(symbol),
                    price: `$${price}`,
                    change: `${direction} ${Math.abs(change)}`,
                    changePercent: `${Math.abs(parseFloat(changePercent).toFixed(2))}%`,
                    isPositive: isPositive,
                    updated: new Date().toLocaleTimeString()
                };
                console.log(`[FinancialAdvisor] Successfully processed stock data for ${symbol}`);
            } else {
                console.warn(`[FinancialAdvisor] No quote data found for ${symbol}, using fallback`);
                this.generateFallbackStockData(symbol);
            }
        } catch (error) {
            console.error(`[FinancialAdvisor] Error fetching stock data for ${symbol}:`, error);
            this.generateFallbackStockData(symbol);
        }
    }
    
    getCompanyName(symbol) {
        const companies = {
            'AAPL': 'Apple Inc.',
            'MSFT': 'Microsoft Corp.',
            'GOOGL': 'Alphabet Inc.',
            'AMZN': 'Amazon.com Inc.',
            'TSLA': 'Tesla Inc.'
        };
        return companies[symbol] || symbol;
    }
    
    generateFallbackData() {
        console.log('[FinancialAdvisor] Generating fallback data');
        if (this.financialNews.length === 0) {
            this.financialNews = [
                {
                    headline: "Markets Rally on Strong Economic Data",
                    details: "Stock markets reached new highs today as economic data showed stronger than expected growth.",
                    source: "Market Watch",
                    date: this.getFormattedDate(-1),
                    symbols: ['AAPL', 'MSFT']
                },
                {
                    headline: "Fed Signals Interest Rate Changes",
                    details: "The Federal Reserve indicated potential interest rate adjustments.",
                    source: "Financial Times",
                    date: this.getFormattedDate(0),
                    symbols: ['GOOGL', 'AMZN']
                },
                {
                    headline: "Tech Sector Leads Market Gains",
                    details: "Technology stocks outperformed broader markets.",
                    source: "Bloomberg",
                    date: this.getFormattedDate(-2),
                    symbols: ['MSFT', 'GOOGL']
                }
            ];
        }
        
        for (const symbol of this.symbols) {
            if (!this.stockData[symbol]) {
                this.generateFallbackStockData(symbol);
            }
        }
    }
    
    generateFallbackStockData(symbol) {
        console.log(`[FinancialAdvisor] Generating fallback stock data for ${symbol}`);
        const price = (Math.random() * 400 + 100).toFixed(2);
        const priceChange = (Math.random() * 6 - 3).toFixed(2);
        const direction = parseFloat(priceChange) >= 0 ? '▲' : '▼';
        
        this.stockData[symbol] = {
            symbol: symbol,
            name: this.getCompanyName(symbol),
            price: `$${price}`,
            change: `${direction} ${Math.abs(priceChange)}`,
            changePercent: `${Math.abs(parseFloat(priceChange)).toFixed(2)}%`,
            isPositive: parseFloat(priceChange) >= 0,
            updated: new Date().toLocaleTimeString()
        };
    }
    
    updatePanelIfOpen() {
        if (!this.isAdvicePanelOpen) return;
        
        const panel = document.getElementById("financial-advice-panel");
        if (!panel) return;
        
        const priceElement = panel.querySelector('.stock-price');
        const changeElement = panel.querySelector('.stock-change');
        const timeElement = panel.querySelector('.last-updated');
        
        if (priceElement && changeElement && timeElement) {
            const headlineText = panel.querySelector('.news-headline').textContent;
            const news = this.financialNews.find(n => n.headline === headlineText);
            
            if (news && news.symbols && news.symbols.length > 0) {
                const symbol = news.symbols[0];
                const stock = this.stockData[symbol] || this.stockData[this.symbols[0]];
                
                if (stock) {
                    priceElement.textContent = stock.price;
                    
                    changeElement.textContent = `${stock.change} (${stock.changePercent})`;
                    changeElement.className = stock.isPositive ? 'stock-change stock-up' : 'stock-change stock-down';
                    
                    changeElement.style.transition = 'none';
                    changeElement.style.opacity = '0.7';
                    setTimeout(() => {
                        changeElement.style.transition = 'all 0.5s ease';
                        changeElement.style.opacity = '1';
                        changeElement.classList.add('financial-highlight');
                        setTimeout(() => changeElement.classList.remove('financial-highlight'), 1000);
                    }, 50);
                    
                    timeElement.textContent = stock.updated;
                    
                    const marketDataSection = panel.querySelector('.market-data-section');
                    marketDataSection.classList.add('shimmer-effect');
                    setTimeout(() => marketDataSection.classList.remove('shimmer-effect'), 2000);
                }
            }
        }
    }

    createBackgroundDim() {
        const dimDiv = document.createElement("div");
        dimDiv.id = "financial-dim";
        dimDiv.classList.add('financialadvisor-dim-div');
        
        dimDiv.addEventListener("click", () => this.closeAdvicePanel());
        
        document.body.appendChild(dimDiv);
        
        setTimeout(() => {
            dimDiv.classList.add('financialadvisor-dim-div-surface');
        }, 10);
    }

    closeAdvicePanel() {
        const panel = document.getElementById("financial-advice-panel");
        const dim = document.getElementById("financial-dim");
        
        if (panel) {
            panel.classList.add('financial-panel-exit');
            panel.classList.remove('financial-panel-enter');
            
            if (dim) {
                dim.classList.add('financialadvisor-dim');
            }
            
            setTimeout(() => {
                if (panel) panel.remove();
                if (dim) dim.remove();
            }, 500);
        } else {
            if (dim) dim.remove();
        }
        
        this.isAdvicePanelOpen = false;
    }

    provideFinancialAdvice() {
        if (this.isAdvicePanelOpen) return;
        
        this.isAdvicePanelOpen = true;
        
        if (this.financialNews.length === 0 || Object.keys(this.stockData).length === 0) {
            console.log('[FinancialAdvisor] No financial data available, generating fallback data');
            this.generateFallbackData();
        }
        
        const randomNewsIndex = Math.floor(Math.random() * this.financialNews.length);
        const randomNews = this.financialNews[randomNewsIndex];
        
        const randomTipIndex = Math.floor(Math.random() * this.financialTips.length);
        const randomTip = this.financialTips[randomTipIndex];
        
        let stockSymbol;
        if (randomNews.symbols && randomNews.symbols.length > 0) {
            stockSymbol = randomNews.symbols[0];
        } else {
            stockSymbol = this.symbols[0];
        }
        
        if (!this.stockData[stockSymbol]) {
            console.log(`[FinancialAdvisor] Stock data for ${stockSymbol} not found, generating fallback`);
            this.generateFallbackStockData(stockSymbol);
        }
        
        const selectedStock = this.stockData[stockSymbol];
        console.log(`[FinancialAdvisor] Selected stock: ${selectedStock.symbol} at ${selectedStock.price}`);
        
        this.createBackgroundDim();
        
        const panel = document.createElement("div");
        panel.id = "financial-advice-panel";
        panel.className = "financial-panel-enter";
        panel.classList.add('financialadvisor-panel');
        
        panel.innerHTML = `
            
            <div class="panel-header financialadvisor-panel-header">
                <h2 class="financialadvisor-row-text-9">
                    <span class="financialadvisor-row-text-8">📊</span>
                    Financial Intelligence Center
                </h2>
                
                <button id="close-financial-panel" class="financialadvisor-close-financial-panel">X</button>
            </div>
            
            <div class="panel-content financialadvisor-panel-content">
                <div class="panel-section financial-panel-heading financialadvisor-panel-section-spaced">
                    <div class="financialadvisor-row-2">
                        <div class="financialadvisor-text-surface">Breaking News</div>
                        
                        <div class="financialadvisor-muted-text-2">
                            <span class="financialadvisor-spaced-4">
                                <i class="financialadvisor-spaced-3">📅</i>${randomNews.date}
                            </span>
                        </div>
                    </div>
                </div>
                
                <div class="panel-section financial-panel-content financialadvisor-panel-section-surface">
                    <h3 class="news-headline financialadvisor-news-headline">${randomNews.headline}</h3>
                    
                    <p class="financialadvisor-plain-text-3">${randomNews.details}</p>
                    
                    <div class="financialadvisor-row-text-7">
                        <div class="financialadvisor-row">
                            <span class="financialadvisor-row-surface">
                                <i class="financialadvisor-spaced-2">📰</i>
                                Source: <strong class="financialadvisor-spaced">${randomNews.source}</strong>
                            </span>
                        </div>
                    </div>
                </div>
                
                <div class="panel-section market-data-section financial-panel-market financialadvisor-panel-section-surface">
                    <div class="financialadvisor-row-between-2">
                        <h3 class="financialadvisor-row-text-6">
                            <span class="financialadvisor-row-text">📈</span>
                            Live Market Data
                        </h3>
                        
                        <div class="financialadvisor-row-text-5">
                            <span class="financialadvisor-surface-3"></span>
                            Live Updates
                        </div>
                    </div>
                    
                    <div class="financialadvisor-stack-surface">
                        <div class="financialadvisor-row-between">
                            <div class="financialadvisor-plain-text-2">
                                <span class="financialadvisor-surface-2">${selectedStock.symbol}</span>
                                <strong>${selectedStock.name}</strong>
                            </div>
                            
                            <div class="financialadvisor-row-text-4">
                                <span class="stock-price financialadvisor-stock-price">${selectedStock.price}</span>
                                <span class="stock-change fa-stock-change ${selectedStock.isPositive ? 'stock-up' : 'stock-down'}">${selectedStock.change} (${selectedStock.changePercent})</span>
                            </div>
                        </div>
                        
                        <div class="financialadvisor-surface">
                            <div class="fa-stock-fill ocs__pct-${Math.round(50 + Math.random() * 35)}"></div>
                            
                            <svg width="100%" height="30" viewBox="0 0 400 30" preserveAspectRatio="none">
                                <path d="M0,15 ${this.generateRandomChartPath(400, 30, selectedStock.isPositive)}" 
                                      stroke="${selectedStock.isPositive ? '#ff6b6b' : '#ff6b6b'}" 
                                      stroke-width="2" 
                                      fill="none" />
                            </svg>
                        </div>
                        
                        <div class="financialadvisor-row-text-3">
                            <span>Trading Volume: ${Math.floor(Math.random() * 10000) + 1000}K</span>
                            <span class="last-updated">Last updated: ${selectedStock.updated}</span>
                        </div>
                    </div>
                </div>
                
                <div class="panel-section financial-panel-tip financialadvisor-panel-section">
                    <h3 class="financialadvisor-row-text-2">
                        <span class="financialadvisor-row-text">💡</span>
                        Financial Insight
                    </h3>
                    
                    <p class="financialadvisor-plain-text">${randomTip}</p>
                </div>
                
                <div class="financialadvisor-muted-text">
                    Press ESC key or click outside to close
                </div>
                
                <div id="api-debug" class="financialadvisor-api-debug">
                    API Key: ${this.apiKey.substring(0, 2)}***${this.apiKey.substring(this.apiKey.length-2)}
                    <br>Using: ${this.financialNews.length === 0 ? 'Fallback Data' : 'Live Data'}
                </div>
            </div>
        `;
        
        document.body.appendChild(panel);
        
        document.getElementById("close-financial-panel").addEventListener("click", (e) => {
            e.stopPropagation();
            this.closeAdvicePanel();
        });
        
        const escKeyHandler = (e) => {
            if (e.key === 'Escape') {
                this.closeAdvicePanel();
                document.removeEventListener('keydown', escKeyHandler);
            }
        };
        document.addEventListener('keydown', escKeyHandler);
        
        const closeButton = document.getElementById("close-financial-panel");
        closeButton.addEventListener('mouseover', () => {
            closeButton.classList.add('financialadvisor-close-button');
            closeButton.style.transform = 'scale(1.1)';
        });
        closeButton.addEventListener('mouseout', () => {
            closeButton.classList.add('financialadvisor-close-button-surface');
            closeButton.style.transform = 'scale(1)';
        });
    }

    generateRandomChartPath(width, height, isPositive) {
        let path = '';
        const points = 20;
        const center = height / 2;
        const step = width / points;
        
        const trend = isPositive ? 0.6 : -0.6;
        let lastY = center;
        
        for (let i = 1; i <= points; i++) {
            const x = i * step;
            
            const randomFactor = Math.random() * 8 - 4;
            const trendFactor = trend * i / 3;
            const continuityFactor = (center - lastY) * 0.3;
            
            let y = center - randomFactor - trendFactor + continuityFactor;
            
            y = Math.max(5, Math.min(height - 5, y));
            
            lastY = y;
            
            path += ` L${x},${y}`;
        }
        
        return path;
    }
}

export default FinancialAdvisor;
