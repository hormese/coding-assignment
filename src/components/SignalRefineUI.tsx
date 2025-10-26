import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Bell, Mail, Settings2, CheckCircle2 } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/components/ui/use-toast";

interface SignalRefineUIProps {
  signal: {
    title: string;
    description: string;
    color: 'green' | 'red' | 'blue' | 'yellow';
    details: string;
  };
}

export const SignalRefineUI = ({ signal }: SignalRefineUIProps) => {
  const { toast } = useToast();
  const [inAppNotification, setInAppNotification] = useState(true);
  const [emailNotification, setEmailNotification] = useState(false);
  const [priority, setPriority] = useState<'low' | 'medium' | 'high'>(
    signal.color === 'red' ? 'high' : signal.color === 'yellow' ? 'medium' : 'low'
  );

  const handleSaveChanges = () => {
    toast({
      title: "Changes saved",
      description: "Your alert preferences have been updated.",
    });
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-2">
          Understanding the "{signal.title}" Alert
        </h3>
        <p className="text-sm text-muted-foreground">
          Configure how this alert works and when you receive notifications
        </p>
      </div>

      {/* How Alert is Triggered */}
      <Card className="p-4 space-y-3">
        <div className="flex items-center gap-2">
          <Settings2 className="w-4 h-4 text-primary" />
          <h4 className="font-semibold text-foreground">How the alert is triggered</h4>
        </div>
        <div className="pl-6 space-y-2">
          <p className="text-sm text-muted-foreground">
            This alert triggers when specific conditions are detected:
          </p>
          <div className="space-y-1.5">
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-foreground">Based on account activity changes</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-foreground">Monitors usage patterns and trends</span>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
              <span className="text-sm text-foreground">Tracks customer engagement metrics</span>
            </div>
          </div>
        </div>
      </Card>

      {/* Notification Settings */}
      <Card className="p-4 space-y-4">
        <div className="flex items-center gap-2">
          <Bell className="w-4 h-4 text-primary" />
          <h4 className="font-semibold text-foreground">Notification preferences</h4>
        </div>
        
        <div className="space-y-3 pl-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Bell className="w-4 h-4 text-muted-foreground" />
              <div>
                <Label htmlFor="in-app" className="text-sm font-medium cursor-pointer">
                  In-app notification
                </Label>
                <p className="text-xs text-muted-foreground">
                  Show alerts directly in the application
                </p>
              </div>
            </div>
            <Switch
              id="in-app"
              checked={inAppNotification}
              onCheckedChange={setInAppNotification}
            />
          </div>

          <Separator />

          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Mail className="w-4 h-4 text-muted-foreground" />
              <div>
                <Label htmlFor="email" className="text-sm font-medium cursor-pointer">
                  Email notification
                </Label>
                <p className="text-xs text-muted-foreground">
                  Receive alerts via email
                </p>
              </div>
            </div>
            <Switch
              id="email"
              checked={emailNotification}
              onCheckedChange={setEmailNotification}
            />
          </div>
        </div>
      </Card>

      {/* Alert Criteria */}
      <Card className="p-4 space-y-3">
        <h4 className="font-semibold text-foreground">Alert criteria summary</h4>
        <div className="pl-6 space-y-3">
          <p className="text-sm text-muted-foreground">
            You'll receive an alert when the system detects significant activity, changes in 
            how the customer is using the product, or shifts in their engagement level.
          </p>
          
          <div className="flex items-center gap-2">
            <Label className="text-sm font-medium">Priority level:</Label>
            <div className="flex gap-2">
              <Badge
                variant="outline"
                className={`cursor-pointer ${
                  priority === 'low'
                    ? 'bg-green-500/10 text-green-600 border-green-600'
                    : 'hover:bg-accent'
                }`}
                onClick={() => setPriority('low')}
              >
                Low
              </Badge>
              <Badge
                variant="outline"
                className={`cursor-pointer ${
                  priority === 'medium'
                    ? 'bg-yellow-500/10 text-yellow-600 border-yellow-600'
                    : 'hover:bg-accent'
                }`}
                onClick={() => setPriority('medium')}
              >
                Medium
              </Badge>
              <Badge
                variant="outline"
                className={`cursor-pointer ${
                  priority === 'high'
                    ? 'bg-red-500/10 text-red-600 border-red-600'
                    : 'hover:bg-accent'
                }`}
                onClick={() => setPriority('high')}
              >
                High
              </Badge>
            </div>
          </div>
        </div>
      </Card>

      {/* Action Buttons */}
      <div className="flex gap-2 pt-2">
        <Button onClick={handleSaveChanges} className="flex-1">
          Save Changes
        </Button>
        <Button variant="outline" className="flex-1">
          Reset to Default
        </Button>
      </div>

      {/* Help Text */}
      <div className="bg-muted/50 rounded-lg p-3 text-sm text-muted-foreground">
        <p className="font-medium mb-1">Need more specific criteria?</p>
        <p>
          Ask me in the chat below to adjust specific conditions like "only alert me for accounts 
          over $100K ARR" or "notify me when usage drops by more than 30%"
        </p>
      </div>
    </div>
  );
};
