import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useWallet } from './WalletProvider';
import { transactionService } from './TransactionService';
import { TrendingUp, ArrowDownUp, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SwapTransactionProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (signature: string) => void;
}

const supportedTokens = [
  { symbol: 'SOL', name: 'Solana', icon: '◎' },
  { symbol: 'NALI', name: 'NALI Token', icon: 'N' },
  { symbol: 'USDC', name: 'USD Coin', icon: '$' },
  { symbol: 'USDT', name: 'Tether USD', icon: '$' },
];

export function SwapTransaction({ isOpen, onClose, onSuccess }: SwapTransactionProps) {
  const { wallet, connected } = useWallet();
  const { toast } = useToast();
  const [fromToken, setFromToken] = useState('SOL');
  const [toToken, setToToken] = useState('NALI');
  const [amount, setAmount] = useState('');
  const [slippage, setSlippage] = useState('0.5');
  const [isLoading, setIsLoading] = useState(false);
  const [estimatedOutput, setEstimatedOutput] = useState('');

  // Mock exchange rates
  const exchangeRates: Record<string, Record<string, number>> = {
    SOL: { NALI: 100, USDC: 122, USDT: 122 },
    NALI: { SOL: 0.01, USDC: 0.1, USDT: 0.1 },
    USDC: { SOL: 0.0082, NALI: 10, USDT: 1 },
    USDT: { SOL: 0.0082, NALI: 10, USDC: 1 },
  };

  const calculateEstimate = (inputAmount: string, from: string, to: string) => {
    if (!inputAmount || from === to) return '';
    
    const rate = exchangeRates[from]?.[to] || 0;
    const output = parseFloat(inputAmount) * rate;
    return output.toFixed(6);
  };

  const handleAmountChange = (value: string) => {
    setAmount(value);
    const estimate = calculateEstimate(value, fromToken, toToken);
    setEstimatedOutput(estimate);
  };

  const handleTokenSwap = () => {
    const tempFrom = fromToken;
    setFromToken(toToken);
    setToToken(tempFrom);
    
    if (amount) {
      const estimate = calculateEstimate(amount, toToken, tempFrom);
      setEstimatedOutput(estimate);
    }
  };

  const handleSwap = async () => {
    if (!amount || !connected || !wallet || fromToken === toToken) {
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await transactionService.swapTokens(wallet, {
        fromToken,
        toToken,
        amount: parseFloat(amount),
        slippage: parseFloat(slippage)
      });

      if (result.success) {
        toast({
          title: "Swap Successful",
          description: `Swapped ${amount} ${fromToken} for ${estimatedOutput} ${toToken}`,
        });
        
        onSuccess?.(result.signature);
        setAmount('');
        setEstimatedOutput('');
        onClose();
      } else {
        toast({
          title: "Swap Failed",
          description: result.error || "Failed to execute swap",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Swap Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const getTokenIcon = (symbol: string) => {
    return supportedTokens.find(t => t.symbol === symbol)?.icon || '?';
  };

  const getTokenName = (symbol: string) => {
    return supportedTokens.find(t => t.symbol === symbol)?.name || symbol;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white border-0 shadow-xl">
        <DialogHeader className="text-center pb-4">
          <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <TrendingUp className="w-8 h-8 text-white" />
          </div>
          <DialogTitle className="text-xl font-bold text-gray-900">Swap Tokens</DialogTitle>
          <p className="text-sm text-gray-600 mt-2">Exchange one token for another instantly</p>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* From Token */}
          <div className="space-y-2">
            <Label>From</Label>
            <div className="flex gap-2">
              <Select value={fromToken} onValueChange={setFromToken}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {supportedTokens.map((token) => (
                    <SelectItem key={token.symbol} value={token.symbol}>
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 text-center text-xs font-bold">
                          {token.icon}
                        </span>
                        {token.symbol}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                type="number"
                step="0.000001"
                placeholder="0.00"
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                className="flex-1"
              />
            </div>
            <p className="text-xs text-gray-500">
              Balance: 12.45 {fromToken}
            </p>
          </div>

          {/* Swap Direction Button */}
          <div className="flex justify-center">
            <Button
              variant="outline"
              size="sm"
              onClick={handleTokenSwap}
              className="rounded-full w-10 h-10 p-0"
            >
              <ArrowDownUp className="w-4 h-4" />
            </Button>
          </div>

          {/* To Token */}
          <div className="space-y-2">
            <Label>To</Label>
            <div className="flex gap-2">
              <Select value={toToken} onValueChange={setToToken}>
                <SelectTrigger className="w-32">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {supportedTokens.map((token) => (
                    <SelectItem key={token.symbol} value={token.symbol}>
                      <div className="flex items-center gap-2">
                        <span className="w-4 h-4 text-center text-xs font-bold">
                          {token.icon}
                        </span>
                        {token.symbol}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex-1 px-3 py-2 bg-gray-50 border rounded-md">
                <span className="text-gray-900">
                  {estimatedOutput || '0.00'}
                </span>
              </div>
            </div>
            <p className="text-xs text-gray-500">
              Estimated output
            </p>
          </div>

          {/* Slippage Settings */}
          <div className="space-y-2">
            <Label htmlFor="slippage">Slippage Tolerance (%)</Label>
            <div className="flex gap-2">
              {['0.1', '0.5', '1.0'].map((value) => (
                <Button
                  key={value}
                  variant={slippage === value ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setSlippage(value)}
                  className="flex-1"
                >
                  {value}%
                </Button>
              ))}
              <Input
                id="slippage"
                type="number"
                step="0.1"
                min="0.1"
                max="50"
                value={slippage}
                onChange={(e) => setSlippage(e.target.value)}
                className="w-20"
              />
            </div>
          </div>

          {/* Swap Summary */}
          {amount && estimatedOutput && (
            <div className="p-3 bg-gray-50 rounded-lg space-y-1">
              <div className="flex justify-between text-sm">
                <span>Rate</span>
                <span>1 {fromToken} = {calculateEstimate('1', fromToken, toToken)} {toToken}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Network Fee</span>
                <span>~0.0025 SOL</span>
              </div>
              <div className="flex justify-between text-sm">
                <span>Route</span>
                <span>{fromToken} → {toToken}</span>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg py-3 font-medium"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSwap}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white rounded-lg py-3 font-medium shadow-lg hover:shadow-xl transition-all duration-200"
              disabled={isLoading || !connected || !amount || fromToken === toToken}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Swapping...
                </>
              ) : (
                'Swap Tokens'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}