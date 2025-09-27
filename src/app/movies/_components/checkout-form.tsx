import React from "react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { AddressElement, PaymentElement, useElements, useStripe } from "@stripe/react-stripe-js";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";

interface CheckoutFormProps {
  openCheckout: boolean;
  setOpenCheckout: React.Dispatch<React.SetStateAction<boolean>>;
  onPaymentSuccess?: (paymentId: string) => void;
}

function CheckoutForm({ openCheckout, setOpenCheckout, onPaymentSuccess }: CheckoutFormProps) {
  const stripe = useStripe();
  const elements = useElements();
  const [loading, setLoading] = React.useState(false);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setLoading(true);

    if (!stripe || !elements) {
      setLoading(false);
      return;
    }

    const result = await stripe.confirmPayment({
      elements,
      confirmParams: {
        return_url: "https://example.com/order/123/complete",
      },
      redirect: "if_required",
    });

    setLoading(false);

    if (result.error) {
      toast.error(result.error.message || "Payment failed");
    } else {
      toast.success("Payment successful");
      setOpenCheckout(false);
      if (onPaymentSuccess) {
        onPaymentSuccess(result.paymentIntent?.id || "");
      }
    }
  };

  return (
    <Dialog open={openCheckout} onOpenChange={setOpenCheckout}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Complete Payment</DialogTitle>
          <DialogDescription>
            Complete your payment to book the selected movie tickets.
          </DialogDescription>
        </DialogHeader>

        {/* form tunggal */}
        <form onSubmit={handleSubmit} className="h-[450px] overflow-y-auto overflow-x-hidden">
          <PaymentElement />
          <AddressElement
            options={{
              mode: "billing",
              allowedCountries: ["us"],
            }}
          />
          <div className="flex justify-end gap-5 mt-5">
            <Button
              type="button"
              variant="outline"
              disabled={loading}
              onClick={() => setOpenCheckout(false)}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={!stripe || loading} className="mt-4 w-full">
              {loading ? "Processing..." : "Pay"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export default CheckoutForm;
