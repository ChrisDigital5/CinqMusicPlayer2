import { Dialog, DialogContent, DialogHeader, DialogTitle } from "./ui/dialog";
import { Button } from "./ui/button";

interface PaymentDialogProps {
  isOpen: boolean;
  onClose: () => void;
  paymentLink: string;
  userId: string;
}

export function PaymentDialog({ isOpen, onClose, paymentLink, userId }: PaymentDialogProps) {
  const handlePayment = () => {
    // Append client_reference_id to the payment link
    const paymentUrl = new URL(paymentLink);
    paymentUrl.searchParams.append('client_reference_id', userId);
    window.open(paymentUrl.toString(), '_blank');
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Upgrade to Premium</DialogTitle>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Premium Features</h3>
            <ul className="list-disc pl-5 space-y-2">
              <li>Ad-free listening</li>
              <li>Unlimited skips</li>
              <li>High-quality audio</li>
              <li>Offline mode</li>
              <li>Custom playlists</li>
            </ul>
          </div>
          <Button onClick={handlePayment} className="w-full">
            Upgrade Now
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
