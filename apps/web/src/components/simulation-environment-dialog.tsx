import { useState } from "react";
import { WarningIcon } from "@phosphor-icons/react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

const ACKNOWLEDGMENT_KEY = "mockment:simulation-environment-acknowledged";

export function SimulationEnvironmentDialog() {
  const [open, setOpen] = useState(() => {
    try {
      return localStorage.getItem(ACKNOWLEDGMENT_KEY) !== "true";
    } catch {
      return true;
    }
  });

  function acknowledge() {
    try {
      localStorage.setItem(ACKNOWLEDGMENT_KEY, "true");
    } catch {
      // The notice will appear again if browser storage is unavailable.
    }
    setOpen(false);
  }

  return (
    <Dialog open={open}>
      <DialogContent
        role="alertdialog"
        showCloseButton={false}
        onEscapeKeyDown={(event) => event.preventDefault()}
        onPointerDownOutside={(event) => event.preventDefault()}
      >
        <DialogHeader>
          <DialogTitle>Simulation Environment</DialogTitle>
          <DialogDescription>
            Mockment is a mock payment gateway for local development, testing,
            and simulation. It does not process real financial transactions and
            is not intended for production.
          </DialogDescription>
        </DialogHeader>
        <Alert>
          <WarningIcon aria-hidden="true" />
          <AlertTitle>Do not use real customer data</AlertTitle>
          <AlertDescription>
            Use fictional or test data for all personal information, card
            numbers, and bank details.
          </AlertDescription>
        </Alert>
        <DialogFooter>
          <Button type="button" onClick={acknowledge}>
            I understand
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
