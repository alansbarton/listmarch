"use client";

import { useState } from "react";

import { Button } from "@/components/ui/button";

export function BreakButton() {
  const [isBroken, setIsBroken] = useState(false);

  if (isBroken) throw new Error("Test error from the browser");

  return (
    <Button
      size="lg"
      onClick={() => {
        setIsBroken(true);
      }}
    >
      Break in the browser
    </Button>
  );
}
