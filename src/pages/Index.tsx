import { useState, useEffect, useRef } from "react";
import { Settings, Bell, UserCircle, X, ThumbsUp, ThumbsDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetDescription } from "@/components/ui/sheet";
import { SignalRefineUI } from "@/components/SignalRefineUI";
import { AIAssistant } from "@/components/AIAssistant";

interface Signal {
  id: string;
  title: string;
  description: string;
  company?: string;
  timestamp: string;
  color: 'green' | 'red' | 'blue' | 'yellow';
  details: string;
  recommendedActions: string[];
}

const initialSignals: Signal[] = [
  {
    id: '1',
    title: 'Pricing Negotiation Update',
    description: 'Response from Cloud Ventures regarding Q3 renewal pricing',
    company: 'Cloud Ventures',
    timestamp: '2 hours ago',
    color: 'green',
    details: 'Cloud Ventures has responded positively to our Q3 renewal pricing proposal. They are requesting a 15% discount on the annual contract and would like to discuss adding 20 more seats. The decision maker, Sarah Johnson (CFO), mentioned budget approval is pending but looks favorable. Next steps: Schedule follow-up call within 48 hours to finalize terms.',
    recommendedActions: [
      'Schedule follow-up call with Sarah Johnson (CFO) within 48 hours',
      'Build proposal with 15% discount and 20 additional seats',
      'Draft contract amendment for legal review'
    ]
  },
  {
    id: '2',
    title: 'Usage Alert',
    description: 'Critical feature adoption decline detected',
    timestamp: '5 hours ago',
    color: 'red',
    details: 'Analytics show a 40% decline in API usage over the past 14 days for DataCorp. The core analytics dashboard has not been accessed by any users in the last week. Previous contact attempts via email have gone unanswered. Risk level: HIGH. Recommended action: Immediate outreach to technical champion and schedule health check call. Consider offering training session to re-engage the team.',
    recommendedActions: [
      'Immediate phone call to technical champion (John Smith)',
      'Schedule urgent health check meeting with stakeholders',
      'Build proposal for complimentary training session',
      'Review recent support tickets for any unresolved issues'
    ]
  },
  {
    id: '3',
    title: 'Internal Finance Approval',
    description: 'Discount approval for renewal terms',
    company: 'DataCorp',
    timestamp: '1 day ago',
    color: 'blue',
    details: 'Internal finance team has approved a 10% discount for DataCorp\'s renewal. Contract value: $85K ARR. Terms approved for 2-year commitment with quarterly payment schedule. Legal review completed. Ready to send final proposal to customer. Finance contact: Mike Chen (Finance Director). Approval code: FIN-2024-0847.',
    recommendedActions: [
      'Build final proposal to DataCorp contact immediately',
      'Schedule call to walk through proposal terms',
      'Include approval code FIN-2024-0847 in proposal'
    ]
  },
  {
    id: '4',
    title: 'CSM Quarterly Review',
    description: 'Q2 Health Check with Customer Success',
    company: 'Acme Corp',
    timestamp: '2 days ago',
    color: 'blue',
    details: 'Q2 business review completed with Acme Corp. Overall health score: 92/100. Key highlights: 3 new departments onboarded, 45% increase in daily active users, NPS score of 85. Account expansion opportunity identified in marketing department (est. $120K). Customer success manager notes strong relationship with technical team. Schedule expansion discussion for next month.',
    recommendedActions: [
      'Schedule expansion discussion with marketing department head',
      'Build expansion proposal for marketing team ($120K opportunity)',
      'Arrange product demo for marketing department stakeholders'
    ]
  },
  {
    id: '5',
    title: 'Security Review Completed',
    description: 'Annual security assessment results',
    company: 'TechCorp Inc.',
    timestamp: '3 days ago',
    color: 'blue',
    details: 'Annual security audit for TechCorp Inc. completed successfully. All compliance requirements met (SOC 2, ISO 27001, GDPR). No critical issues identified. 2 minor recommendations provided for enhanced data encryption. Security team approved renewal. Certificate of compliance issued. Next review scheduled for Q3 2025.',
    recommendedActions: [
      'Send compliance certificate to TechCorp security team',
      'Share audit results with procurement department',
      'Schedule renewal discussion highlighting security commitment'
    ]
  },
  {
    id: '6',
    title: 'Contract Expiration Notice',
    description: '90-day renewal notification triggered',
    company: 'GlobalTech Solutions',
    timestamp: '4 days ago',
    color: 'red',
    details: 'Contract for GlobalTech Solutions expires in 90 days (July 15, 2025). Current ARR: $250K. Renewal risk: MEDIUM. Recent support ticket volume increased by 30%. Last executive contact was 45 days ago. Recommended actions: 1) Schedule executive business review, 2) Address outstanding support issues, 3) Prepare renewal proposal with success metrics. Primary contact: Jennifer Lee (VP Operations).',
    recommendedActions: [
      'Schedule executive business review with Jennifer Lee (VP Operations)',
      'Review and resolve all outstanding support tickets',
      'Prepare renewal proposal with success metrics and ROI data',
      'Conduct internal team sync to align on renewal strategy'
    ]
  }
];

const newSignalQueue: Signal[] = [
  {
    id: '7',
    title: 'Expansion Opportunity Identified',
    description: 'DataFlow Industries cross-sell potential detected',
    company: 'DataFlow Industries',
    timestamp: 'Just now',
    color: 'green',
    details: 'High potential detected: Account currently using Analytics module only. Recent hiring data shows 15 new data engineers joining their team next quarter. Perfect timing to introduce our Advanced ML Features and Real-time Processing add-ons. Estimated expansion value: $200K ARR. Decision maker recently engaged with our enterprise features webinar.',
    recommendedActions: [
      'Build proposal for ML Features and Real-time Processing',
      'Request demo with decision maker',
      'Schedule call to discuss expansion needs'
    ]
  },
  {
    id: '8',
    title: 'Competitor Activity Alert',
    description: 'Acme Corp researching competitor solutions',
    company: 'Acme Corp',
    timestamp: 'Just now',
    color: 'yellow',
    details: 'Alert: Acme Corp has been researching competitor solutions based on web activity analysis. Their procurement team attended CompetitorX webinar yesterday. However, our solution maintains strong differentiation in AI capabilities and integration depth. Recommend proactive outreach to reinforce value proposition and address any potential concerns before competitor engagement deepens.',
    recommendedActions: [
      'Draft response highlighting competitive advantages',
      'Prepare competitive analysis document',
      'Schedule strategic call with stakeholder'
    ]
  },
  {
    id: '9',
    title: 'Renewal Approaching',
    description: 'TechStart Inc renewal due in 60 days',
    company: 'TechStart Inc',
    timestamp: 'Just now',
    color: 'blue',
    details: 'Renewal in 60 days ($120K ARR). Customer health score: 85/100. Product usage stable with consistent month-over-month engagement. Finance team has requested ROI documentation. Suggest preparing comprehensive value report highlighting 40% reduction in operational costs and 3x productivity gains achieved.',
    recommendedActions: [
      'Generate ROI Report with cost savings analysis',
      'Schedule renewal discussion call',
      'Prepare success metrics presentation'
    ]
  },
  {
    id: '10',
    title: 'Usage Decline Warning',
    description: 'GlobalTech Solutions showing concerning metrics',
    company: 'GlobalTech Solutions',
    timestamp: 'Just now',
    color: 'red',
    details: 'Warning: 45% decrease in platform usage over the past 30 days. Key stakeholder (CTO) departed 3 weeks ago. Support tickets increased by 60% indicating potential onboarding challenges with new team. Immediate action recommended to prevent churn risk. Suggest executive business review and dedicated success manager assignment.',
    recommendedActions: [
      'Create comprehensive action plan to address usage decline',
      'Alert customer success team for immediate intervention',
      'Schedule executive business review'
    ]
  }
];

const Index = () => {
  const [selectedSignal, setSelectedSignal] = useState<Signal | null>(null);
  const [signalSheetOpen, setSignalSheetOpen] = useState(false);
  const [signalFeedback, setSignalFeedback] = useState<{ [key: string]: 'helpful' | 'not-helpful' | null }>({});
  const [signals, setSignals] = useState<Signal[]>(initialSignals);
  const [queueIndex, setQueueIndex] = useState(0);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [assistantOpen, setAssistantOpen] = useState(false);

  // Initialize audio
  useEffect(() => {
    const audio = new Audio();
    audio.src = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTUIGmi776tYEwE7k9fyw4KxA';
    audioRef.current = audio;
  }, []);

  // Add new signal every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      if (queueIndex < newSignalQueue.length) {
        const newSignal = newSignalQueue[queueIndex];
        setSignals(prev => [newSignal, ...prev]);
        setQueueIndex(prev => prev + 1);
        
        // Play notification sound
        if (audioRef.current) {
          audioRef.current.play().catch(err => console.log('Audio play failed:', err));
        }
      }
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, [queueIndex]);

  const handleSignalClick = (signal: Signal) => {
    setSelectedSignal(signal);
    setSignalSheetOpen(true);
  };

  const handleSignalFeedback = (signalId: string, feedback: 'helpful' | 'not-helpful') => {
    setSignalFeedback(prev => ({ ...prev, [signalId]: feedback }));
  };

  return (
    <div className="min-h-screen bg-gradient-subtle">
      {/* Header */}
      <header className="border-b border-border bg-card/80 backdrop-blur-sm">
        <div className="w-full px-6 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] bg-clip-text text-transparent">
                Customer Signals
              </h1>
              <p className="text-sm text-muted-foreground mt-1">Real-time intelligence about your customers</p>
            </div>
            <div className="flex items-center gap-3">
              <div className="px-4 py-2 ai-gradient rounded-lg text-white text-sm font-medium">
                Live Updates
              </div>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="w-5 h-5" />
                <span className="absolute top-1 right-1 w-2 h-2 bg-destructive rounded-full"></span>
              </Button>
              <Button variant="ghost" size="icon">
                <Settings className="w-5 h-5" />
              </Button>
              <Button variant="ghost" size="icon">
                <UserCircle className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="w-full max-w-[1920px] mx-auto px-6 py-8">
        {/* Signals Timeline */}
        <div>
          <h2 className="text-2xl font-bold text-foreground mb-4 bg-gradient-to-r from-[hsl(var(--primary))] to-[hsl(var(--accent))] bg-clip-text text-transparent">
            Customer Signals
          </h2>
          <div className="relative max-h-[700px] overflow-y-auto pr-2 scrollbar-thin scrollbar-thumb-border scrollbar-track-transparent">
            {/* Timeline vertical line */}
            <div className="absolute left-[11px] top-0 bottom-0 w-0.5 bg-border"></div>
            
            {/* Timeline items */}
            <div className="space-y-6">
              {signals.map((signal) => (
                <div 
                  key={signal.id}
                  className="relative pl-8 cursor-pointer group"
                  onClick={() => handleSignalClick(signal)}
                >
                  {/* Timeline dot */}
                  <div className={`absolute left-0 w-6 h-6 rounded-full border-4 border-background z-10 ${
                    signal.color === 'green' ? 'bg-green-500' :
                    signal.color === 'red' ? 'bg-red-500' :
                    signal.color === 'blue' ? 'bg-blue-500' :
                    'bg-yellow-500'
                  }`}></div>
                  
                  {/* Signal card */}
                  <div className="rounded-xl border border-border bg-card p-4 hover:border-primary/50 transition-colors">
                    <div className="flex items-start justify-between gap-4 mb-2">
                      <div className="flex-1">
                        <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors">
                          {signal.title}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-1">
                          {signal.description}
                        </p>
                      </div>
                      <Badge variant="secondary" className="text-xs">
                        {signal.timestamp}
                      </Badge>
                    </div>
                    
                    {signal.company && (
                      <div className="mt-3 pt-3 border-t border-border">
                        <p className="text-xs text-muted-foreground">
                          Company: <span className="text-foreground font-medium">{signal.company}</span>
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Signal Details Sheet */}
      <Sheet open={signalSheetOpen} onOpenChange={(open) => {
        setSignalSheetOpen(open);
        if (!open) {
          setAssistantOpen(false);
        }
      }}>
        <SheetContent className="w-full sm:max-w-4xl overflow-y-auto">
          {selectedSignal && (
            <>
              {!assistantOpen ? (
                <>
                  <SheetHeader>
                    <div className="flex items-start gap-3">
                      <div className={`w-3 h-3 rounded-full mt-1 ${
                        selectedSignal.color === 'green' ? 'bg-green-500' :
                        selectedSignal.color === 'red' ? 'bg-red-500' :
                        selectedSignal.color === 'blue' ? 'bg-blue-500' :
                        'bg-yellow-500'
                      }`}></div>
                      <div className="flex-1">
                        <SheetTitle className="text-xl">{selectedSignal.title}</SheetTitle>
                        <SheetDescription className="text-sm mt-1">
                          {selectedSignal.timestamp}
                        </SheetDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setSignalSheetOpen(false)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </SheetHeader>

                  <div className="mt-6 space-y-6">
                    {/* Company Info */}
                    {selectedSignal.company && (
                      <div className="p-4 rounded-lg bg-muted">
                        <p className="text-xs text-muted-foreground mb-1">Company</p>
                        <p className="font-semibold text-foreground">{selectedSignal.company}</p>
                      </div>
                    )}

                    {/* Description */}
                    <div>
                      <h3 className="text-sm font-semibold text-foreground mb-2">Overview</h3>
                      <p className="text-sm text-muted-foreground">
                        {selectedSignal.description}
                      </p>
                    </div>

                    {/* Detailed Information */}
                    <div>
                      <h3 className="text-sm font-semibold text-foreground mb-2">Details</h3>
                      <p className="text-sm text-muted-foreground leading-relaxed">
                        {selectedSignal.details}
                      </p>
                    </div>

                    {/* Priority Badge */}
                    <div>
                      <h3 className="text-sm font-semibold text-foreground mb-2">Priority</h3>
                      <Badge className={
                        selectedSignal.color === 'red' 
                          ? 'bg-red-500/10 text-red-600 hover:bg-red-500/20' 
                          : selectedSignal.color === 'yellow'
                          ? 'bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20'
                          : selectedSignal.color === 'green'
                          ? 'bg-green-500/10 text-green-600 hover:bg-green-500/20'
                          : 'bg-blue-500/10 text-blue-600 hover:bg-blue-500/20'
                      }>
                        {selectedSignal.color === 'red' ? 'High' : 
                         selectedSignal.color === 'yellow' ? 'Medium' : 
                         selectedSignal.color === 'green' ? 'Low' : 'Normal'}
                      </Badge>
                    </div>

                    {/* Recommended Actions */}
                    <div>
                      <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">
                        Recommended Actions
                      </h3>
                      <div className="space-y-2">
                        {selectedSignal.recommendedActions.map((action, index) => (
                          <div key={index} className="p-3 rounded-lg bg-muted text-sm text-foreground">
                            {action}
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Feedback Section */}
                    <div className="border-t pt-4">
                      <h3 className="text-sm font-semibold text-foreground mb-3">Was this signal helpful?</h3>
                      {signalFeedback[selectedSignal.id] ? (
                        <div className="p-4 rounded-lg bg-muted text-center">
                          <p className="text-sm text-muted-foreground">
                            Thank you for your feedback! We'll use this to improve future signals.
                          </p>
                        </div>
                      ) : (
                        <div className="flex gap-2">
                          <Button
                            variant="outline"
                            className="flex-1 gap-2"
                            onClick={() => handleSignalFeedback(selectedSignal.id, 'helpful')}
                          >
                            <ThumbsUp className="w-4 h-4" />
                            Yes, helpful
                          </Button>
                          <Button
                            variant="outline"
                            className="flex-1 gap-2"
                            onClick={() => handleSignalFeedback(selectedSignal.id, 'not-helpful')}
                          >
                            <ThumbsDown className="w-4 h-4" />
                            Not helpful
                          </Button>
                        </div>
                      )}
                      <Button
                        variant="ghost"
                        className="w-full mt-2 text-xs"
                        onClick={() => setAssistantOpen(true)}
                      >
                        Refine this signal's criteria
                      </Button>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <SheetHeader>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex-1">
                        <SheetTitle className="text-xl">Refine Signal</SheetTitle>
                        <SheetDescription className="text-sm mt-1">
                          Customize how this signal works
                        </SheetDescription>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => setAssistantOpen(false)}
                      >
                        <X className="w-4 h-4" />
                      </Button>
                    </div>
                  </SheetHeader>

                  <div className="mt-6">
                    <SignalRefineUI signal={selectedSignal} />
                  </div>
                </>
              )}
            </>
          )}
        </SheetContent>
      </Sheet>
    </div>
  );
};

export default Index;
