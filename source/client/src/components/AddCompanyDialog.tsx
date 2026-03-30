import { useState } from "react";
import { X, Search, Building2 } from "lucide-react";

interface Props {
  onAdd: (name: string, ticker: string) => void;
  onClose: () => void;
}

const EXAMPLES = [
  { name: "Apple Inc.", ticker: "AAPL" },
  { name: "Microsoft Corporation", ticker: "MSFT" },
  { name: "Alphabet Inc.", ticker: "GOOGL" },
  { name: "Tesla Inc.", ticker: "TSLA" },
  { name: "JPMorgan Chase", ticker: "JPM" },
  { name: "Berkshire Hathaway", ticker: "BRK.B" },
  { name: "Amazon.com Inc.", ticker: "AMZN" },
  { name: "NVIDIA Corporation", ticker: "NVDA" },
];

export function AddCompanyDialog({ onAdd, onClose }: Props) {
  const [name, setName] = useState("");
  const [ticker, setTicker] = useState("");

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onAdd(name.trim(), ticker.trim());
    onClose();
  }

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50">
      <div className="drawer-overlay open" onClick={onClose} />
      <div className="relative z-50 bg-card border border-border rounded-xl shadow-raised w-full max-w-md mx-4 p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h2 className="text-md font-bold text-foreground">Evaluate a Company</h2>
            <p className="text-xs text-muted-foreground mt-0.5">AI will research and score the management team</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded hover:bg-muted text-muted-foreground">
            <X size={15} />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="text-xs font-semibold text-foreground block mb-1.5">
              Company Name <span className="text-danger">*</span>
            </label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              placeholder="e.g. Apple Inc."
              className="w-full px-3 py-2 rounded border border-border bg-background text-foreground text-sm focus:outline-none focus:ring-1 focus:ring-ring"
              autoFocus
              data-testid="input-company-name"
            />
          </div>
          <div>
            <label className="text-xs font-semibold text-foreground block mb-1.5">
              Ticker Symbol <span className="text-muted-foreground font-normal">(optional)</span>
            </label>
            <input
              value={ticker}
              onChange={e => setTicker(e.target.value.toUpperCase())}
              placeholder="e.g. AAPL"
              className="w-full px-3 py-2 rounded border border-border bg-background text-foreground text-sm font-mono focus:outline-none focus:ring-1 focus:ring-ring"
              data-testid="input-ticker"
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button
              type="submit"
              disabled={!name.trim()}
              className="flex-1 py-2 rounded bg-primary text-primary-foreground text-sm font-semibold hover:bg-primary/90 disabled:opacity-50 transition-colors"
              data-testid="button-add-company"
            >
              Start Evaluation
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded border border-border text-sm text-muted-foreground hover:bg-muted transition-colors"
            >
              Cancel
            </button>
          </div>
        </form>

        {/* Quick examples */}
        <div className="mt-5 pt-4 border-t border-border">
          <div className="text-xs text-muted-foreground font-semibold mb-2">Quick Examples</div>
          <div className="flex flex-wrap gap-1.5">
            {EXAMPLES.map(ex => (
              <button
                key={ex.ticker}
                onClick={() => { setName(ex.name); setTicker(ex.ticker); }}
                className="text-xs px-2 py-1 rounded border border-border bg-muted hover:bg-muted/80 text-muted-foreground hover:text-foreground transition-colors"
              >
                {ex.ticker}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
