import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuItem,
  SidebarMenuButton
} from './ui/sidebar';
import { Badge } from './ui/badge';
import { CheckCircle2, Circle, LucideIcon } from 'lucide-react';
import { cn } from './ui/utils';

interface WorkflowStage {
  id: string;
  name: string;
  icon: LucideIcon;
  description: string;
}

interface WorkflowSidebarProps {
  stages: WorkflowStage[];
  currentStage: string;
  completedStages: string[];
  onStageSelect: (stageId: string) => void;
}

export function WorkflowSidebar({
  stages,
  currentStage,
  completedStages,
  onStageSelect
}: WorkflowSidebarProps) {
  return (
    <Sidebar className="border-green-200 bg-gradient-to-b from-green-50 to-white">
      <SidebarHeader className="p-6 border-b border-green-200">
        {/* Algoleap Logo */}
        <div className="flex justify-center mb-4">
          <img
            src="/src/assets/Algoleap.png"
            alt="Algoleap"
            className="h-12 w-auto"
          />
        </div>
        <h2 className="text-lg font-medium text-green-800">Analysis Workflow</h2>
        <p className="custom-font-size text-green-600">Follow the structured data journey</p>
      </SidebarHeader>

      <SidebarContent className="p-4">
        <SidebarMenu className="space-y-2">
          {stages.map((stage, index) => {
            const isCompleted = completedStages.includes(stage.id);
            const isCurrent = currentStage === stage.id;
            const isAccessible = index === 0 || completedStages.includes(stages[index - 1].id);

            return (
              <SidebarMenuItem key={stage.id}>
                <SidebarMenuButton
                  onClick={() => isAccessible && onStageSelect(stage.id)}
                  className={cn(
                    "h-auto p-4 rounded-lg transition-all duration-200",
                    isCurrent && "bg-green-100 border border-green-300 shadow-sm",
                    isCompleted && !isCurrent && "bg-green-50 hover:bg-green-100",
                    !isAccessible && "opacity-50 cursor-not-allowed",
                    isAccessible && !isCurrent && !isCompleted && "hover:bg-green-50"
                  )}
                  disabled={!isAccessible}
                >
                  <div className="flex items-start gap-3 w-full">
                    <div className="flex-shrink-0 mt-1">
                      {isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-green-600" />
                      ) : isCurrent ? (
                        <stage.icon className="w-5 h-5 text-green-600" />
                      ) : (
                        <Circle className="w-5 h-5 text-gray-400" />
                      )}
                    </div>

                    <div className="flex-1 text-left">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={cn(
                          "font-medium text-sm",
                          isCurrent ? "text-green-800" : "text-gray-700"
                        )}>
                          {stage.name}
                        </span>
                        {isCompleted && (
                          <Badge variant="secondary" className="bg-green-100 text-green-700 text-xs">
                            Done
                          </Badge>
                        )}
                      </div>
                      <p className="text-xs text-gray-600 leading-relaxed">
                        {stage.description}
                      </p>
                    </div>
                  </div>
                </SidebarMenuButton>
              </SidebarMenuItem>
            );
          })}
        </SidebarMenu>

        <div className="mt-8 p-4 bg-green-50 rounded-lg border border-green-200">
          <h3 className="font-medium text-green-800 mb-2">Smart Guidance</h3>
          <p className="text-sm text-green-700">
            Each stage provides intelligent prompts and recommendations to guide your analysis journey.
          </p>
        </div>
      </SidebarContent>
    </Sidebar>
  );
}