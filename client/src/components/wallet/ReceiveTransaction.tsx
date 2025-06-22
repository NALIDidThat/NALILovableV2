import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useWallet } from './WalletProvider';
import { transactionService } from './TransactionService';
import { QrCode, Copy, Share } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface ReceiveTransactionProps {
  isOpen: boolean;
  onClose: () => void;
}

export function ReceiveTransaction({ isOpen, onClose }: ReceiveTransactionProps) {
  const { wallet, connected, publicKey } = useWallet();
  const { toast } = useToast();
  const [amount, setAmount] = useState('');
  const [memo, setMemo] = useState('');

  const generateQRCode = () => {
    if (!publicKey) return '';
    return transactionService.generateReceiveQR(
      publicKey,
      amount ? parseFloat(amount) : undefined,
      memo || undefined
    );
  };

  const copyAddress = async () => {
    if (!publicKey) return;
    
    try {
      await navigator.clipboard.writeText(publicKey);
      toast({
        title: "Address Copied",
        description: "Wallet address copied to clipboard",
      });
    } catch (error) {
      console.error('Failed to copy address:', error);
    }
  };

  const shareAddress = async () => {
    if (!publicKey) return;

    const shareData = {
      title: 'My NALI Wallet Address',
      text: `Send SOL to my wallet: ${publicKey}`,
      url: generateQRCode()
    };

    try {
      if (navigator.share && navigator.canShare(shareData)) {
        await navigator.share(shareData);
      } else {
        // Fallback to copying
        await copyAddress();
      }
    } catch (error) {
      console.error('Failed to share:', error);
    }
  };

  const generateQRCodeSVG = (data: string) => {
    // Simple QR code placeholder - in production would use a QR library
    return `data:image/svg+xml;base64,${btoa(`
      <svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" fill="white"/>
        <rect x="20" y="20" width="160" height="160" fill="black" opacity="0.1"/>
        <text x="100" y="100" text-anchor="middle" dominant-baseline="middle" font-size="12" fill="black">
          QR Code
        </text>
        <text x="100" y="120" text-anchor="middle" dominant-baseline="middle" font-size="8" fill="gray">
          ${data.substring(0, 20)}...
        </text>
      </svg>
    `)}`;
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md bg-white border-0 shadow-xl">
        <DialogHeader className="text-center pb-4">
          <div className="w-16 h-16 bg-gradient-to-r from-blue-500 to-cyan-600 rounded-full flex items-center justify-center mx-auto mb-3">
            <QrCode className="w-8 h-8 text-white" />
          </div>
          <DialogTitle className="text-xl font-bold text-gray-900">Receive SOL</DialogTitle>
          <p className="text-sm text-gray-600 mt-2">Share your address or QR code to receive payments</p>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* Wallet Address */}
          <div className="text-center">
            <Label className="text-sm font-medium text-gray-700 mb-3 block">Your Wallet Address</Label>
            <div className="p-4 bg-gradient-to-r from-blue-50 to-cyan-50 rounded-lg border-2 border-blue-200">
              <p className="text-sm font-mono break-all text-gray-900 leading-relaxed">
                {publicKey || 'Not connected'}
              </p>
            </div>
          </div>

          {/* Optional Amount and Memo */}
          <div className="space-y-4">
            <div>
              <Label htmlFor="receive-amount" className="text-sm font-medium text-gray-700 mb-2 block">Requested Amount (Optional)</Label>
              <Input
                id="receive-amount"
                type="number"
                step="0.000000001"
                placeholder="0.00 SOL"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="border-2 border-gray-200 focus:border-blue-500 rounded-lg px-4 py-3 text-sm transition-colors bg-white"
              />
            </div>

            <div>
              <Label htmlFor="receive-memo" className="text-sm font-medium text-gray-700 mb-2 block">Memo (Optional)</Label>
              <Input
                id="receive-memo"
                placeholder="Payment for..."
                value={memo}
                onChange={(e) => setMemo(e.target.value)}
                className="border-2 border-gray-200 focus:border-blue-500 rounded-lg px-4 py-3 text-sm transition-colors bg-white"
              />
            </div>
          </div>

          {/* QR Code Display */}
          {connected && publicKey && (
            <div className="text-center">
              <div className="inline-block p-6 bg-white border-2 border-blue-200 rounded-xl shadow-lg">
                <img
                  src={generateQRCodeSVG(generateQRCode())}
                  alt="Wallet QR Code"
                  className="w-40 h-40 mx-auto rounded-lg"
                />
              </div>
              <p className="text-xs text-gray-600 mt-3 font-medium">
                Scan this QR code to send SOL to your wallet
              </p>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={copyAddress}
              className="flex-1 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg py-3 font-medium"
              disabled={!connected}
            >
              <Copy className="w-4 h-4 mr-2" />
              Copy Address
            </Button>
            <Button
              variant="outline"
              onClick={shareAddress}
              className="flex-1 border-2 border-gray-300 text-gray-700 hover:bg-gray-50 rounded-lg py-3 font-medium"
              disabled={!connected}
            >
              <Share className="w-4 h-4 mr-2" />
              Share
            </Button>
          </div>

          <Button
            onClick={onClose}
            className="w-full bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white rounded-lg py-3 font-medium shadow-lg hover:shadow-xl transition-all duration-200"
          >
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}