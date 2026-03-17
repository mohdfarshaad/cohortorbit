import { Label } from "../ui/label";
import { Switch } from "../ui/switch";

interface PublishSwitchProps {
  initialPublish: boolean;
  handleToggle: (checked: boolean) => void;
}
export function PublishSwitch({
  initialPublish,
  handleToggle,
}: PublishSwitchProps) {
  return (
    <div className="flex items-center space-x-2">
      <Switch
        id="publish-switch"
        checked={initialPublish}
        onCheckedChange={handleToggle}
      />
      <Label htmlFor="publish-switch">
        {initialPublish ? "Unpublish" : "Publish"}
      </Label>
    </div>
  );
}
