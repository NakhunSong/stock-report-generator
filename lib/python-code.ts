export function getPythonCode(ticker: string): string {
  return `
import yfinance as yf
import matplotlib.pyplot as plt
import matplotlib
matplotlib.use('Agg')
from fpdf import FPDF
import base64
from datetime import datetime, timedelta
import io

# Fetch stock data
ticker_symbol = "${ticker.toUpperCase()}"
stock = yf.Ticker(ticker_symbol)
end_date = datetime.now()
start_date = end_date - timedelta(days=365)
hist = stock.history(start=start_date, end=end_date)

# Get basic info
info = stock.info
company_name = info.get('longName', ticker_symbol)
current_price = info.get('currentPrice') or info.get('regularMarketPrice') or (hist['Close'].iloc[-1] if len(hist) > 0 else 'N/A')
market_cap = info.get('marketCap', 'N/A')
pe_ratio = info.get('trailingPE', 'N/A')
fifty_two_week_high = info.get('fiftyTwoWeekHigh', 'N/A')
fifty_two_week_low = info.get('fiftyTwoWeekLow', 'N/A')

# Calculate basic stats
if len(hist) > 0:
    price_change_1y = ((hist['Close'].iloc[-1] - hist['Close'].iloc[0]) / hist['Close'].iloc[0] * 100)
    avg_volume = hist['Volume'].mean()
else:
    price_change_1y = 'N/A'
    avg_volume = 'N/A'

# Create price chart
fig, ax = plt.subplots(figsize=(10, 4))
ax.plot(hist.index, hist['Close'], color='#2563eb', linewidth=1.5)
ax.fill_between(hist.index, hist['Close'], alpha=0.1, color='#2563eb')
ax.set_title(f'{ticker_symbol} - 1 Year Price Chart', fontsize=14, fontweight='bold')
ax.set_xlabel('Date')
ax.set_ylabel('Price (USD)')
ax.grid(True, alpha=0.3)
plt.tight_layout()

# Save chart to file
plt.savefig('/tmp/chart.png', format='png', dpi=150, bbox_inches='tight')
plt.close()

# Helper function for formatting
def format_number(val):
    if val == 'N/A' or val is None:
        return 'N/A'
    if isinstance(val, (int, float)):
        if val >= 1e12:
            return f'\${val/1e12:.2f}T'
        elif val >= 1e9:
            return f'\${val/1e9:.2f}B'
        elif val >= 1e6:
            return f'\${val/1e6:.2f}M'
        else:
            return f'\${val:,.2f}'
    return str(val)

# Create PDF
pdf = FPDF()
pdf.add_page()

# Title
pdf.set_font('Helvetica', 'B', 24)
pdf.cell(0, 15, f'{company_name}', ln=True, align='C')
pdf.set_font('Helvetica', '', 12)
pdf.cell(0, 8, f'Stock Analysis Report - {ticker_symbol}', ln=True, align='C')
pdf.cell(0, 8, f'Generated: {datetime.now().strftime("%Y-%m-%d %H:%M")}', ln=True, align='C')
pdf.ln(10)

# Key Statistics
pdf.set_font('Helvetica', 'B', 16)
pdf.cell(0, 10, 'Key Statistics', ln=True)
pdf.set_font('Helvetica', '', 11)

stats = [
    ('Current Price', f'\${current_price:.2f}' if isinstance(current_price, (int, float)) else str(current_price)),
    ('Market Cap', format_number(market_cap)),
    ('P/E Ratio', f'{pe_ratio:.2f}' if isinstance(pe_ratio, (int, float)) else str(pe_ratio)),
    ('52-Week High', f'\${fifty_two_week_high:.2f}' if isinstance(fifty_two_week_high, (int, float)) else str(fifty_two_week_high)),
    ('52-Week Low', f'\${fifty_two_week_low:.2f}' if isinstance(fifty_two_week_low, (int, float)) else str(fifty_two_week_low)),
    ('1-Year Change', f'{price_change_1y:.2f}%' if isinstance(price_change_1y, (int, float)) else str(price_change_1y)),
    ('Avg Daily Volume', f'{avg_volume:,.0f}' if isinstance(avg_volume, (int, float)) else str(avg_volume)),
]

for label, value in stats:
    pdf.cell(80, 8, label + ':', 0)
    pdf.cell(0, 8, str(value), ln=True)

pdf.ln(10)

# Price Chart
pdf.set_font('Helvetica', 'B', 16)
pdf.cell(0, 10, '1-Year Price Chart', ln=True)
pdf.image('/tmp/chart.png', x=10, w=190)

# Output PDF as base64
pdf_output = pdf.output()
pdf_base64 = base64.b64encode(pdf_output).decode('utf-8')
print(f"PDF_BASE64_START{pdf_base64}PDF_BASE64_END")
`;
}
