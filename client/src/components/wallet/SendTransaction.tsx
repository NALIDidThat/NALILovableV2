import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useWallet } from './WalletProvider';
import { transactionService } from './TransactionService';
import { Send, Loader2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface SendTransactionProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: (signature: string) => void;
}

export function SendTransaction({ isOpen, onClose, onSuccess }: SendTransactionProps) {
  const { wallet, connected } = useWallet();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    recipient: '',
    amount: '',
    memo: ''
  });
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.recipient.trim()) {
      newErrors.recipient = 'Recipient address is required';
    } else if (formData.recipient.length < 32 || formData.recipient.length > 44) {
      newErrors.recipient = 'Invalid Solana address format';
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'Amount must be greater than 0';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSend = async () => {
    if (!validateForm() || !connected || !wallet) {
      return;
    }

    setIsLoading(true);
    
    try {
      const result = await transactionService.sendSOL(wallet, {
        to: formData.recipient,
        amount: parseFloat(formData.amount),
        memo: formData.memo || undefined
      });

      if (result.success) {
        toast({
          title: "Transaction Sent",
          description: `Successfully sent ${formData.amount} SOL`,
        });
        
        onSuccess?.(result.signature);
        setFormData({ recipient: '', amount: '', memo: '' });
        onClose();
      } else {
        toast({
          title: "Transaction Failed",
          description: result.error || "Failed to send transaction",
          variant: "destructive",
        });
      }
    } catch (error) {
      toast({
        title: "Transaction Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: '' }));
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white border-0 shadow-xl">
        <DialogHeader className="text-center pb-4">
          <div className="w-16 h-16 bg-gradient-to-r from-green-500 to-emerald-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <Send className="w-8 h-8 text-white" />
          </div>
          <DialogTitle className="text-xl font-bold text-gray-900">Send SOL</DialogTitle>
          <p className="text-sm text-gray-600 mt-2">Transfer SOL to another wallet address</p>
        </DialogHeader>
        
        <div className="space-y-6">
          <div className="space-y-4">
            <div>
              <Label htmlFor="recipient" className="text-sm font-medium text-gray-700 mb-2 block">Recipient Address</Label>
              <Input
                id="recipient"
                placeholder="Enter Solana address"
                value={formData.recipient}
                onChange={(e) => handleInputChange('recipient', e.target.value)}
                className={`border-2 rounded-lg px-4 py-3 text-sm transition-colors ${
                  errors.recipient 
                    ? 'border-red-500 focus:border-red-500' 
                    : 'border-gray-200 focus:border-green-500'
                } bg-white`}
              />
              {errors.recipient && (
                <p className="text-sm text-red-500 mt-2 flex items-center gap-1">
                  <span className="w-4 h-4 rounded-full bg-red-100 flex items-center justify-center text-xs">!</span>
                  {errors.recipient}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="amount" className="text-sm font-medium text-gray-700 mb-2 block">Amount (SOL)</Label>
              <Input
                id="amount"
                type="number"
                step="0.000000001"
                placeholder="0.00"
                value={formData.amount}
                onChange={(e) => handleInputChange('amount', e.target.value)}
                className={`border-2 rounded-lg px-4 py-3 text-sm transition-colors ${
                  errors.amount 
                    ? 'border-red-500 focus:border-red-500' 
                    : 'border-gray-200 focus:border-green-500'
                } bg-white`}
              />
              {errors.amount && (
                <p className="text-sm text-red-500 mt-2 flex items-center gap-1">
                  <span className="w-4 h-4 rounded-full bg-red-100 flex items-center justify-center text-xs">!</span>
                  {errors.amount}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="memo" className="text-sm font-medium text-gray-700 mb-2 block">Memo (Optional)</Label>
              <Textarea
                id="memo"
                placeholder="Add a note for this transaction"
                value={formData.memo}
                onChange={(e) => handleInputChange('memo', e.target.value)}
                rows={3}
                className="border-2 border-gray-200 focus:border-green-500 rounded-lg px-4 py-3 text-sm transition-colors bg-white resize-none"
              />
            </div>
          </div>

          <div className="flex gap-3 pt-2">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg py-3 font-medium"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSend}
              className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white rounded-lg py-3 font-medium shadow-lg hover:shadow-xl transition-all duration-200"
              disabled={isLoading || !connected}
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Sending...
                </>
              ) : (
                'Send Transaction'
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}