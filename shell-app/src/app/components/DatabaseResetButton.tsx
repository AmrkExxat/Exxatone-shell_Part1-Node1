import { FontAwesomeIcon } from "./font-awesome-icon";
import { Button } from "./ui/button";
import { useState } from "react";
import { resetSiteProfilesD } from "../data/SiteProfileDContext";

export function DatabaseResetButton() {
  const [isResetting, setIsResetting] = useState(false);

  const handleReset = () => {
    setIsResetting(true);
    resetSiteProfilesD();
    window.location.reload();
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleReset}
      disabled={isResetting}
      className="w-full font-['Roboto']"
    >
      {isResetting ? (
        <FontAwesomeIcon name="spinner" spin className="w-4 h-4 mr-2" />
      ) : (
        <FontAwesomeIcon name="database" className="w-4 h-4 mr-2" />
      )}
      {isResetting ? "Resetting..." : "Reset Database"}
    </Button>
  );
}