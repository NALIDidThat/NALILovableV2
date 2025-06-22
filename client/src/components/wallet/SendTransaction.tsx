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
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Send className="w-5 h-5" />
            Send SOL
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          <div>
            <Label htmlFor="recipient">Recipient Address</Label>
            <Input
              id="recipient"
              placeholder="Enter Solana address"
              value={formData.recipient}
              onChange={(e) => handleInputChange('recipient', e.target.value)}
              className={errors.recipient ? 'border-red-500' : ''}
            />
            {errors.recipient && (
              <p className="text-sm text-red-500 mt-1">{errors.recipient}</p>
            )}
          </div>

          <div>
            <Label htmlFor="amount">Amount (SOL)</Label>
            <Input
              id="amount"
              type="number"
              step="0.000000001"
              placeholder="0.00"
              value={formData.amount}
              onChange={(e) => handleInputChange('amount', e.target.value)}
              className={errors.amount ? 'border-red-500' : ''}
            />
            {errors.amount && (
              <p className="text-sm text-red-500 mt-1">{errors.amount}</p>
            )}
          </div>

          <div>
            <Label htmlFor="memo">Memo (Optional)</Label>
            <Textarea
              id="memo"
              placeholder="Add a note for this transaction"
              value={formData.memo}
              onChange={(e) => handleInputChange('memo', e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex gap-3 pt-4">
            <Button
              variant="outline"
              onClick={onClose}
              className="flex-1"
              disabled={isLoading}
            >
              Cancel
            </Button>
            <Button
              onClick={handleSend}
              className="flex-1"
              disabled={isLoading || !connected}
              style={{ background: 'linear-gradient(135deg, #f20789 0%, #8e44ad 100%)' }}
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